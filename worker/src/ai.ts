import type { AIResult, ChatMessage, Env } from './types.ts';
import {supportsReasoning} from './reasoning.ts';

export class AIError extends Error {
  readonly retryable: boolean;
  readonly retryAfter?: number;
  constructor(message: string, retryable = false, retryAfter?: number) {
    super(message);
    this.name = 'AIError';
    this.retryable = retryable;
    this.retryAfter = retryAfter;
  }
}

function parseRetryAfter(header: string | null): number | undefined {
  if (header === null) return undefined;
  const value = header.trim();
  if (/^\d+$/.test(value)) {
    const seconds = Number(value);
    return Number.isSafeInteger(seconds) ? seconds : undefined;
  }
  // Restrict date parsing to HTTP date syntax; Date.parse also accepts bare numbers.
  const httpDate = /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;
  if (!httpDate.test(value)) return undefined;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toUTCString() !== value) return undefined;
  return Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
}

function endpoint(base: string): string {
  try {
    const url = new URL(base);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error();
    url.pathname = url.pathname.replace(/\/+$/, '') + '/chat/completions';
    return url.href;
  } catch {
    throw new AIError('Invalid AI endpoint');
  }
}

function boundedMessages(messages: ChatMessage[]): ChatMessage[] {
  const result = messages.map(message => ({ ...message }));
  let length = result.reduce((sum, message) => sum + message.content.length, 0);
  while (length > 48000) {
    const first = result.findIndex(message => message.role !== 'system');
    const next = result.findIndex((message, index) => index > first && message.role === 'user');
    if (first < 0 || next < 0) throw new AIError('AI context exceeds character limit');
    // Keep system instructions; remove the oldest user turn and all its replies.
    for (let index = next - 1; index >= first; index--) {
      if (result[index].role !== 'system') {
        length -= result[index].content.length;
        result.splice(index, 1);
      }
    }
  }
  return result;
}

function tokenCount(value: unknown): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new AIError('Invalid AI usage');
  return value;
}

export async function generate(env: Env, messages: ChatMessage[], signal?: AbortSignal, model?: string, reasoning=false): Promise<AIResult> {
  const supported=supportsReasoning(env,model??env.DEFAULT_MODEL);
  if(reasoning&&!supported) throw new AIError('Reasoning unavailable for this model');
  const url = endpoint(env.OPENAI_BASE_URL);
  const context = boundedMessages(messages);
  if (signal?.aborted) throw new AIError('AI request cancelled');
  const controller = new AbortController();
  let rejectInterrupted: (reason: AIError) => void = () => {};
  const interrupted = new Promise<never>((_resolve, reject) => { rejectInterrupted = reject; });
  const cancel = () => {
    rejectInterrupted(new AIError('AI request cancelled'));
    controller.abort();
  };
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => {
    rejectInterrupted(new AIError('AI request timed out', true));
    controller.abort();
  }, 90000);
  try {
    return await Promise.race([interrupted, (async (): Promise<AIResult> => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.OPENAI_API_KEY}` },
        body: JSON.stringify({ model: model ?? env.DEFAULT_MODEL, messages: context, stream: false, max_tokens: reasoning?3000:1000, ...(supported?{thinking:{type:reasoning?'enabled':'disabled'}}:{}) }),
        signal: controller.signal,
        redirect: 'error',
      });
      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        throw new AIError(`AI request failed (HTTP ${response.status})`, retryable,
          retryable ? parseRetryAfter(response.headers.get('Retry-After')) : undefined);
      }
      let data: { choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: unknown; completion_tokens?: unknown } } | null;
      try { data = await response.json() as typeof data; } catch { throw new AIError('Invalid AI response'); }
      const text = data?.choices?.[0]?.message?.content;
      if (typeof text !== 'string' || !text.trim()) throw new AIError('AI response has no text');
      if (data?.usage != null && (typeof data.usage !== 'object' || Array.isArray(data.usage))) throw new AIError('Invalid AI usage');
      return { text, inputTokens: tokenCount(data?.usage?.prompt_tokens), outputTokens: tokenCount(data?.usage?.completion_tokens) };
    })()]);
  } catch (error) {
    if (signal?.aborted) throw new AIError('AI request cancelled');
    if (error instanceof AIError) throw error;
    throw new AIError('AI request failed', true);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
