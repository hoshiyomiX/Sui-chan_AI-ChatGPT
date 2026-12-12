import type { Env } from './types.ts';
import type { TextPayload } from './formatting.ts';

type TelegramResponse = { ok?: unknown; description?: unknown; error_code?: unknown; parameters?: { retry_after?: unknown }; result?: unknown };

export class TelegramError extends Error {
  readonly retryable: boolean;
  readonly uncertain: boolean;
  readonly retryAfter: number | undefined;
  readonly formatRejected: boolean;
  constructor(message: string, retryable = false, uncertain = false, retryAfter?: number, formatRejected = false) {
    super(message);
    this.name = 'TelegramError';
    this.retryable = retryable;
    this.uncertain = uncertain;
    this.retryAfter = retryAfter;
    this.formatRejected = formatRejected;
  }
}

export class Telegram {
  private readonly token: string;
  private readonly fetcher: typeof fetch;
  constructor(env: Pick<Env, 'TELEGRAM_BOT_TOKEN'>, fetcher: typeof fetch = fetch) {
    this.token = env.TELEGRAM_BOT_TOKEN;
    this.fetcher = fetcher;
  }

  async send(chatId: number, text: string, replyMarkup?: unknown): Promise<number> {
    const result = await this.request('sendMessage', { chat_id: chatId, text, ...(replyMarkup === undefined ? {} : { reply_markup: replyMarkup }) }, true);
    const id = result && typeof result === 'object' && 'message_id' in result ? result.message_id : undefined;
    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) throw new TelegramError('Invalid Telegram message result', true, true);
    return id;
  }

  async answerCallback(id: string, text?: string): Promise<void> {
    await this.request('answerCallbackQuery', { callback_query_id: id, ...(text === undefined ? {} : { text }) }, false);
  }

  async sendFormatted(chatId: number, payload: TextPayload): Promise<number> {
    return this.sendPayload('sendMessage', {chat_id:chatId,...payload});
  }

  async sendRich(chatId: number, html: string): Promise<number> {
    return this.sendPayload('sendRichMessage', {chat_id:chatId,rich_message:{html,skip_entity_detection:true}});
  }

  private async sendPayload(method:string, body:unknown):Promise<number> {
    const result=await this.request(method,body,true);
    const id=result&&typeof result==='object'&&'message_id' in result?result.message_id:undefined;
    if(typeof id!=='number'||!Number.isSafeInteger(id)||id<=0) throw new TelegramError('Invalid Telegram message result',true,true);
    return id;
  }

  async getMyCommands(scope:unknown={type:'default'},languageCode=''):Promise<{command:string;description:string}[]> {
    const result=await this.request('getMyCommands',{scope,language_code:languageCode},false);
    if(!Array.isArray(result)||!result.every(c=>typeof c?.command==='string'&&typeof c?.description==='string')) throw new TelegramError('Invalid command registry');
    return result;
  }

  async setMyCommands(commands:readonly {command:string;description:string}[],scope:unknown={type:'default'},languageCode=''):Promise<void> {
    if(await this.request('setMyCommands',{commands,scope,language_code:languageCode},false)!==true) throw new TelegramError('Command registration failed');
  }

  async deleteMyCommands(scope:unknown={type:'default'},languageCode=''):Promise<void> {
    if(await this.request('deleteMyCommands',{scope,language_code:languageCode},false)!==true) throw new TelegramError('Command deletion failed');
  }

  private async request(method: string, body: unknown, sending: boolean): Promise<unknown> {
    const controller = new AbortController();
    let rejectDeadline: (reason: TelegramError) => void = () => {};
    const deadline = new Promise<never>((_resolve, reject) => { rejectDeadline = reject; });
    const timer = setTimeout(() => {
      rejectDeadline(new TelegramError('Telegram request timed out', true, sending));
      controller.abort();
    }, 20000);
    try {
      return await Promise.race([deadline, (async () => {
        // Workers' native fetch rejects a client instance as its receiver.
        const fetcher = this.fetcher;
        const response = await fetcher(`https://api.telegram.org/bot${this.token}/${method}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal, redirect: 'error',
        });
        let data: TelegramResponse | null = null;
        try { data = await response.json() as TelegramResponse | null; } catch {
          if (response.ok) throw new TelegramError('Invalid Telegram response', true, sending);
        }
        if (!response.ok || data?.ok !== true) {
          const code = !response.ok ? response.status : data?.error_code;
          const rateLimited = code === 429;
          const serverError = typeof code === 'number' && code >= 500;
          const knownFailure = typeof code === 'number' && code >= 400 && code < 500;
          const retryAfter = data?.parameters?.retry_after;
          const description = typeof data?.description==='string'?data.description:'';
          const formatRejected = code===400 && /can't parse (?:entities|rich message)|unsupported (?:start tag|rich message)|entity (?:bounds|offset)|message is too long|wrong HTTP URL specified|URL host is empty/i.test(description)
            || method==='sendRichMessage' && code===404 && /method.*not found/i.test(description);
          throw new TelegramError('Telegram request rejected', rateLimited || serverError || !knownFailure, sending && !knownFailure,
            rateLimited && typeof retryAfter === 'number' && Number.isSafeInteger(retryAfter) && retryAfter >= 0 ? retryAfter : undefined, formatRejected);
        }
        return data.result;
      })()]);
    } catch (error) {
      if (error instanceof TelegramError) throw error;
      throw new TelegramError('Telegram request failed', true, sending);
    } finally {
      clearTimeout(timer);
    }
  }
}

export function splitText(text: string, limit = 4096): string[] {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('Text limit must be a positive integer');
  limit = Math.min(limit, 4096);
  if (!text) return ['…'];
  const chunks: string[] = [];
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + limit, text.length);
    const last = text.charCodeAt(end - 1);
    const next = text.charCodeAt(end);
    if (last >= 0xd800 && last <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) end--;
    if (end === start) throw new RangeError('Text limit cannot fit a surrogate pair');
    chunks.push(text.slice(start, end));
    start = end;
  }
  return chunks;
}
