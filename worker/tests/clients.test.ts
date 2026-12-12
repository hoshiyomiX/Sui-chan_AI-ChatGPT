import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, AIError } from '../src/ai.ts';
import { Telegram, TelegramError, splitText } from '../src/telegram.ts';
import type { Env, ChatMessage } from '../src/types.ts';

const env = { OPENAI_BASE_URL: 'https://ai.example/v1/', OPENAI_API_KEY: 'test-key', DEFAULT_MODEL: 'default-model', TELEGRAM_BOT_TOKEN: 'test-token' } as Env;
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
async function withFetch(fetcher: typeof fetch, run: () => Promise<void>) {
  const original = globalThis.fetch;
  globalThis.fetch = fetcher;
  try { await run(); } finally { globalThis.fetch = original; }
}
test('Telegram invokes fetch without binding it to the client instance', async () => {
  const workerFetch: typeof fetch = async function (this: unknown) {
    if (this !== undefined && this !== globalThis) throw new TypeError('Illegal invocation');
    return json({ ok: true, result: { message_id: 123 } });
  };
  await withFetch(workerFetch, async () => {
    assert.equal(await new Telegram(env).send(1, 'hello'), 123);
  });
});
test('generate posts the non-streaming contract and validates usage', async () => {
  await withFetch(async (url, init) => {
    assert.equal(String(url), 'https://ai.example/v1/chat/completions');
    assert.equal(init?.method, 'POST');
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer test-key');
    assert.deepEqual(JSON.parse(String(init?.body)), { model: 'chosen', messages: [{ role: 'user', content: 'hello' }], stream: false, max_tokens: 1000 });
    assert.ok(init?.signal instanceof AbortSignal);
    return json({ choices: [{ message: { content: 'answer' } }], usage: { prompt_tokens: 8, completion_tokens: 3 } });
  }, async () => assert.deepEqual(await generate(env, [{ role: 'user', content: 'hello' }], undefined, 'chosen'), { text: 'answer', inputTokens: 8, outputTokens: 3 }));
});
test('verified model enables reasoning per request and returns only final content',async()=>{
  await withFetch(async(_url,init)=>{
    assert.deepEqual(JSON.parse(String(init?.body)).thinking,{type:'enabled'});
    return json({choices:[{message:{content:'391',reasoning_content:'private'}}]});
  },async()=>assert.equal((await generate({...env,OPENAI_BASE_URL:'https://api.runcomputer.id/v1',DEFAULT_MODEL:'deepseek-v4.1-flash-1017'},[{role:'user',content:'17*23'}],undefined,undefined,true)).text,'391'));
});
test('verified model disables thinking for ordinary messages',async()=>{
  await withFetch(async(_url,init)=>{
    assert.deepEqual(JSON.parse(String(init?.body)).thinking,{type:'disabled'});
    return json({choices:[{message:{content:'hello'}}]});
  },async()=>{await generate({...env,OPENAI_BASE_URL:'https://api.runcomputer.id/v1',DEFAULT_MODEL:'deepseek-v4.1-flash-1017'},[{role:'user',content:'hello'}]);});
});
test('generate defaults model and missing usage, bounds complete turns without mutating input', async () => {
  const messages: ChatMessage[] = [{ role: 'system', content: 'rules' }, { role: 'user', content: 'a'.repeat(24000) }, { role: 'assistant', content: 'b'.repeat(24000) }, { role: 'user', content: 'latest' }];
  await withFetch(async (_url, init) => {
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, 'default-model');
    assert.deepEqual(body.messages, [messages[0], messages[3]]);
    return json({ choices: [{ message: { content: 'answer' } }] });
  }, async () => assert.deepEqual(await generate(env, messages), { text: 'answer', inputTokens: null, outputTokens: null }));
  assert.equal(messages.length, 4);
});
test('generate rejects unsafe URLs and oversized irreducible context before fetching', async () => {
  await withFetch(async () => { assert.fail('must not fetch'); }, async () => {
    for (const base of ['http://ai.example', 'https://user:password@ai.example', 'not a URL', 'https://ai.example/#fragment', 'https://ai.example/?key=value']) {
      await assert.rejects(generate({ ...env, OPENAI_BASE_URL: base }, []), (e: AIError) => e instanceof AIError && !e.retryable);
    }
    await assert.rejects(generate(env, [{ role: 'user', content: 'x'.repeat(48001) }]), AIError);
  });
});
test('generate rejects malformed text and token counts with sanitized errors', async () => {
  for (const body of [null, {}, { choices: [{ message: { content: ' ' } }] }, { choices: [{ message: { content: 3 } }] }, ...[-1, 1.5, '3'].map(n => ({ choices: [{ message: { content: 'ok' } }], usage: { prompt_tokens: n } }))]) {
    await withFetch(async () => json(body), async () => {
      await assert.rejects(generate(env, []), (e: AIError) => e instanceof AIError && !e.message.includes('test-key'));
    });
  }
});
test('generate classifies HTTP/network failures without exposing upstream content', async () => {
  for (const [status, retryable] of [[400, false], [401, false], [429, true], [503, true]] as const) {
    await withFetch(async () => new Response('private upstream text test-key', { status }), async () => {
      await assert.rejects(generate(env, []), (e: AIError) => e instanceof AIError && e.retryable === retryable && !/private|test-key/.test(e.message));
    });
  }
  await withFetch(async () => { throw new Error('private test-key'); }, async () => {
    await assert.rejects(generate(env, []), (e: AIError) => e instanceof AIError && e.retryable && !/private|test-key/.test(e.message));
  });
});
test('AIError preserves existing constructor arguments and accepts retryAfter seconds', () => {
  assert.equal(new AIError('failure').retryable, false);
  assert.equal(new AIError('failure', true).retryAfter, undefined);
  const error = new AIError('failure', true, 300);
  assert.equal(error.message, 'failure');
  assert.equal(error.retryable, true);
  assert.equal(error.retryAfter, 300);
});
test('generate preserves Retry-After seconds on retryable HTTP responses', async () => {
  for (const status of [429, 503, 500]) {
    await withFetch(async () => new Response('private upstream test-key', { status, headers: { 'Retry-After': '300' } }), async () => {
      await assert.rejects(generate(env, []), (error: AIError) => {
        assert.ok(error instanceof AIError);
        assert.equal(error.retryable, true);
        assert.equal(error.retryAfter, 300);
        assert.doesNotMatch(error.message, /private|test-key/);
        return true;
      });
    });
  }
});
test('generate converts Retry-After HTTP dates to nonnegative seconds', async (t) => {
  t.mock.method(Date, 'now', () => Date.parse('2026-12-12T12:00:00.500Z'));
  for (const [header, expected] of [['Sat, 12 Dec 2026 12:05:00 GMT', 300], ['Sat, 12 Dec 2026 11:59:00 GMT', 0]] as const) {
    await withFetch(async () => new Response(null, { status: 503, headers: { 'Retry-After': header } }), async () => {
      await assert.rejects(generate(env, []), (error: AIError) => {
        assert.ok(error instanceof AIError);
        assert.equal(error.retryable, true);
        assert.equal(error.retryAfter, expected);
        return true;
      });
    });
  }
});
test('generate ignores malformed or absent Retry-After and headers on terminal failures', async () => {
  for (const header of [undefined, '', 'private test-key', '-1', '1.5', 'Infinity', '9'.repeat(400)]) {
    await withFetch(async () => new Response(null, { status: 429, headers: header === undefined ? {} : { 'Retry-After': header } }), async () => {
      await assert.rejects(generate(env, []), (error: AIError) => error instanceof AIError && error.retryable && error.retryAfter === undefined && !/private|test-key/.test(error.message));
    });
  }
  await withFetch(async () => new Response(null, { status: 400, headers: { 'Retry-After': '300' } }), async () => {
    await assert.rejects(generate(env, []), (error: AIError) => error instanceof AIError && !error.retryable && error.retryAfter === undefined);
  });
});
test('generate propagates cancellation before and during a request', async () => {
  const controller = new AbortController();
  controller.abort();
  await withFetch(async () => assert.fail('already aborted'), async () => {
    await assert.rejects(generate(env, [], controller.signal), (e: AIError) => e instanceof AIError && !e.retryable);
  });
  const active = new AbortController();
  await withFetch(async (_url, init) => new Promise((_resolve, reject) => {
    init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason), { once: true });
    active.abort(new Error('private reason'));
  }), async () => await assert.rejects(generate(env, [], active.signal), (e: AIError) => e instanceof AIError && !e.retryable && !e.message.includes('private')));
});
test('Telegram sends plain text with markup and answers callbacks', async () => {
  const requests: { url: string; body: unknown }[] = [];
  const client = new Telegram(env, async (url, init) => {
    assert.equal(init?.method, 'POST');
    assert.equal(new Headers(init?.headers).get('content-type'), 'application/json');
    assert.ok(init?.signal instanceof AbortSignal);
    requests.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return json({ ok: true, result: requests.length === 1 ? { message_id: 42 } : true });
  });
  assert.equal(await client.send(7, '<plain>', { inline_keyboard: [] }), 42);
  await client.answerCallback('callback', 'done');
  assert.deepEqual(requests, [
    { url: 'https://api.telegram.org/bottest-token/sendMessage', body: { chat_id: 7, text: '<plain>', reply_markup: { inline_keyboard: [] } } },
    { url: 'https://api.telegram.org/bottest-token/answerCallbackQuery', body: { callback_query_id: 'callback', text: 'done' } },
  ]);
});
test('Telegram errors preserve delivery certainty, retry-after and never retry automatically', async () => {
  for (const [status, code, retryable, uncertain] of [[429, 429, true, false], [500, 500, true, true], [400, 400, false, false], [200, 400, false, false]] as const) {
    let calls = 0;
    const client = new Telegram(env, async () => { calls++; return json({ ok: false, error_code: code, description: 'private test-token', parameters: { retry_after: 12 } }, status); });
    await assert.rejects(client.send(1, 'hello'), (e: TelegramError) => e instanceof TelegramError && e.retryable === retryable && e.uncertain === uncertain && e.retryAfter === (code === 429 ? 12 : undefined) && !/private|test-token/.test(e.message));
    assert.equal(calls, 1);
  }
  const network = new Telegram(env, async () => { throw new Error('private test-token'); });
  await assert.rejects(network.send(1, 'hello'), (e: TelegramError) => e instanceof TelegramError && e.uncertain && e.retryable && !/private|test-token/.test(e.message));
  await assert.rejects(network.answerCallback('id'), (e: TelegramError) => e instanceof TelegramError && !e.uncertain);
});
test('Telegram treats invalid successful responses as uncertain sends', async () => {
  for (const response of [json({ ok: true, result: {} }), new Response('invalid json'), json({ ok: true, result: { message_id: -1 } })]) {
    const client = new Telegram(env, async () => response);
    await assert.rejects(client.send(1, 'text'), (e: TelegramError) => e instanceof TelegramError && e.uncertain);
  }
});
test('client deadlines abort pending requests including response bodies', async () => {
  const original = globalThis.setTimeout;
  const durations: number[] = [];
  globalThis.setTimeout = ((callback: () => void, ms: number) => {
    durations.push(ms);
    return original(callback, 5);
  }) as typeof setTimeout;
  const pending: typeof fetch = async (_url, init) => new Promise((_resolve, reject) => {
    init!.signal!.addEventListener('abort', () => reject(new Error('private timeout')), { once: true });
  });
  try {
    await withFetch(pending, async () => await assert.rejects(generate(env, []), (e: AIError) => e instanceof AIError && e.retryable));
    await assert.rejects(new Telegram(env, pending).send(1, 'text'), (e: TelegramError) => e instanceof TelegramError && e.uncertain && e.retryable);
    // Fetch may complete while its JSON body never finishes; the deadline still applies.
    const stalledBody: typeof fetch = async () => new Response(new ReadableStream({ start() {} }));
    await withFetch(stalledBody, async () => await assert.rejects(generate(env, []), (e: AIError) => e instanceof AIError && e.retryable));
    await assert.rejects(new Telegram(env, stalledBody).send(1, 'text'), (e: TelegramError) => e instanceof TelegramError && e.uncertain);
    assert.deepEqual(durations, [90000, 20000, 90000, 20000]);
  } finally { globalThis.setTimeout = original; }
});
test('splitText respects UTF-16 limits without splitting surrogate pairs and provides empty fallback', () => {
  assert.deepEqual(splitText(''), ['…']);
  assert.deepEqual(splitText('abc😀def', 4), ['abc', '😀de', 'f']);
  assert.deepEqual(splitText('abc', 1), ['a', 'b', 'c']);
  const text = 'a'.repeat(4095) + '😀end';
  assert.deepEqual(splitText(text).map(s => s.length), [4095, 5]);
  assert.equal(splitText(text).join(''), text);
  assert.ok(splitText('x'.repeat(5000), 9999).every(s => s.length <= 4096));
  for (const limit of [0, 1, -1, NaN, 2.5]) assert.throws(() => splitText('😀', limit), RangeError);
});
