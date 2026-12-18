import type { Env, DeliveryTarget } from './types.ts';
import type { TextPayload } from './formatting.ts';
import type { TelegramMethods } from './telegram-api.generated.ts';
import { TELEGRAM_METHODS } from './telegram-methods.generated.ts';

type TelegramResponse = { ok?: unknown; description?: unknown; error_code?: unknown; parameters?: { retry_after?: unknown; migrate_to_chat_id?: unknown }; result?: unknown };

export class TelegramError extends Error {
  readonly retryable: boolean;
  readonly uncertain: boolean;
  readonly retryAfter: number | undefined;
  readonly formatRejected: boolean;
  readonly migrateToChatId: number | undefined;
  readonly code: number | undefined;
  readonly description: string | undefined;
  constructor(message: string, retryable = false, uncertain = false, retryAfter?: number, formatRejected = false, migrateToChatId?: number, code?: number, description?: string) {
    super(message);
    this.name = 'TelegramError';
    this.retryable = retryable;
    this.uncertain = uncertain;
    this.retryAfter = retryAfter;
    this.formatRejected = formatRejected;
    this.migrateToChatId = migrateToChatId;
    this.code = code;
    this.description = description;
  }
}

export class Telegram {
  private readonly token: string;
  private readonly fetcher: typeof fetch;
  private readonly origin: string;
  constructor(env: Pick<Env, 'TELEGRAM_BOT_TOKEN' | 'TELEGRAM_API_BASE_URL'>, fetcher: typeof fetch = fetch) {
    this.token = env.TELEGRAM_BOT_TOKEN;
    this.fetcher = fetcher;
    const origin = new URL(env.TELEGRAM_API_BASE_URL || 'https://api.telegram.org');
    if (origin.protocol !== 'https:' || origin.username || origin.password || origin.search || origin.hash || origin.pathname !== '/') throw new Error('Invalid Telegram API origin');
    this.origin = origin.origin;
  }

  /** Server-side integration boundary. Never expose this as a public webhook proxy. */
  async call<M extends keyof TelegramMethods>(method:M, params:TelegramMethods[M]['params']):Promise<TelegramMethods[M]['result']> {
    if (!(TELEGRAM_METHODS as readonly string[]).includes(method)) throw new Error('Unknown Telegram method');
    // Mutations may succeed before a connection is lost; callers must not replay
    // them automatically. Read-only methods have no externally visible mutation.
    return this.request(method, params, !/^(get[A-Z])/.test(method));
  }

  async download(fileId:string, maxBytes=20*1024*1024):Promise<Blob> {
    if (!Number.isSafeInteger(maxBytes) || maxBytes<1 || maxBytes>20*1024*1024) throw new RangeError('Invalid download limit');
    const file=await this.call('getFile',{file_id:fileId}) as {file_path?:unknown;file_size?:unknown};
    const path=file?.file_path;
    if(typeof path!=='string'||!path||!path.split('/').every(p=>/^[a-zA-Z0-9_.-]+$/.test(p)&&p!=='.'&&p!=='..')) throw new Error('Invalid Telegram file path');
    if(typeof file.file_size==='number'&&file.file_size>maxBytes) throw new Error('Telegram file exceeds download limit');
    const fetcher=this.fetcher;
    try {
      const response=await fetcher(`${this.origin}/file/bot${this.token}/${path}`,{redirect:'error',signal:AbortSignal.timeout(20000)});
      if(!response.ok||!response.body) throw new Error('Download rejected');
      if(Number(response.headers.get('content-length'))>maxBytes) {await response.body.cancel();throw new Error('Download limit exceeded');}
      const reader=response.body.getReader();const chunks:Uint8Array<ArrayBuffer>[]=[];let size=0;
      try {for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes)throw new Error('Download limit exceeded');chunks.push(new Uint8Array(value));}}
      finally {await reader.cancel();reader.releaseLock();}
      return new Blob(chunks,{type:response.headers.get('content-type')||'application/octet-stream'});
    } catch {throw new Error('Telegram download failed or exceeded limit');}
  }

  async send(chatId: number, text: string, replyMarkup?: unknown, target:DeliveryTarget={}): Promise<number> {
    const result = await this.request('sendMessage', { chat_id: chatId, text,...target, ...(replyMarkup === undefined ? {} : { reply_markup: replyMarkup }) }, true);
    const id = result && typeof result === 'object' && 'message_id' in result ? result.message_id : undefined;
    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) throw new TelegramError('Invalid Telegram message result', true, true);
    return id;
  }

  async answerCallback(id: string, text?: string): Promise<void> {
    await this.request('answerCallbackQuery', { callback_query_id: id, ...(text === undefined ? {} : { text }) }, false);
  }

  async sendFormatted(chatId: number, payload: TextPayload,target:DeliveryTarget={}): Promise<number> {
    return this.sendPayload('sendMessage', {chat_id:chatId,...payload,...target});
  }

  async sendRich(chatId: number, html: string,target:DeliveryTarget={}): Promise<number> {
    return this.sendPayload('sendRichMessage', {chat_id:chatId,...target,rich_message:{html,skip_entity_detection:true}});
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
        const serialized=serialize(body);
        const response = await fetcher(`${this.origin}/bot${this.token}/${method}`, {
          method: 'POST', ...serialized, signal: controller.signal, redirect: 'error',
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
            rateLimited && typeof retryAfter === 'number' && Number.isSafeInteger(retryAfter) && retryAfter >= 0 ? retryAfter : undefined, formatRejected,
            typeof data?.parameters?.migrate_to_chat_id==='number' && Number.isSafeInteger(data.parameters.migrate_to_chat_id) ? data.parameters.migrate_to_chat_id : undefined,
            typeof code==='number' ? code : undefined, description.slice(0,300));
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

function serialize(body:unknown):{body:string|FormData;headers?:Record<string,string>} {
  const direct=Object.entries(body as Record<string,unknown>).filter((entry):entry is [string,Blob]=>entry[1] instanceof Blob);
  const fields=Object.fromEntries(Object.entries(body as Record<string,unknown>).filter(([,value])=>!(value instanceof Blob)));
  const uploads:Blob[]=[];
  const json=JSON.stringify(fields,(_key,value)=>value instanceof Blob?`attach://upload_${uploads.push(value)-1}`:value);
  if(!uploads.length&&!direct.length) return {body:json,headers:{'Content-Type':'application/json'}};
  const form=new FormData();
  for(const [key,blob] of direct)form.append(key,blob,typeof (blob as File).name==='string'?(blob as File).name:key);
  for(const [key,value] of Object.entries(JSON.parse(json))) {
    if(value!==undefined&&value!==null) form.append(key,typeof value==='object'?JSON.stringify(value):String(value));
  }
  uploads.forEach((blob,index)=>form.append(`upload_${index}`,blob,typeof (blob as File).name==='string'?(blob as File).name:`upload_${index}`));
  return {body:form};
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
