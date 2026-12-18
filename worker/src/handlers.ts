import { PERSONA_ID, PERSONA_NAME, WELCOME } from './persona.ts';
import {renderHelp,resolveCommand} from './commands.ts';
import {contextKey,targetFor,dispatchUpdate,type EventHandlers} from './routing.ts';
import type { Env, TelegramMessage, TelegramUpdate, TelegramUser } from './types.ts';
import type { Database } from './database.ts';
import type { Telegram } from './telegram.ts';

const botUsername = (env: Env) => (env.TELEGRAM_BOT_USERNAME || '').replace(/^@/, '').toLowerCase();

export function authorized(env: Env, user: TelegramUser, chatId: number): boolean {
  const raw = env.ALLOWED_TELEGRAM_USERS?.trim();
  if (!raw) return true;
  let entries: unknown[];
  if (raw.startsWith('[')) {
    try { const parsed: unknown = JSON.parse(raw); if (!Array.isArray(parsed)) return false; entries = parsed; }
    catch { return false; }
  } else entries = raw.split(',').map(value => value.trim()).filter(Boolean);
  if (!entries.length) return true;
  return entries.some(entry => {
    if (typeof entry !== 'number' && typeof entry !== 'string') return false;
    const value = String(entry).trim();
    if (/^-?\d+$/.test(value)) {
      const id = Number(value);
      return Number.isSafeInteger(id) && (id > 0 ? id === user.id : id < 0 && id === chatId);
    }
    return typeof entry === 'string' && !!user.username && value.replace(/^@/, '').toLowerCase() === user.username.toLowerCase();
  });
}

function mentionPattern(env: Env): RegExp | null {
  const username = botUsername(env);
  if (!/^[a-z0-9_]+$/.test(username)) return null;
  // A token boundary prevents matching email addresses and longer usernames.
  return new RegExp(`(^|[^\\p{L}\\p{N}_@])@${username}(?![\\p{L}\\p{N}_.@])`, 'giu');
}

export function stripMention(env: Env, text: string): string {
  const pattern = mentionPattern(env);
  return (pattern ? text.replace(pattern, '$1') : text).trim();
}

export function addressed(env: Env, message: TelegramMessage): boolean {
  if (message.chat.type === 'private') return true;
  const botId = Number(env.TELEGRAM_BOT_ID);
  if (Number.isSafeInteger(botId) && botId > 0 && message.reply_to_message?.from?.id === botId) return true;
  const pattern = mentionPattern(env);
  if (!pattern) return false;
  const text = message.text || '';
  if (pattern.test(text)) return true;
  // Telegram offsets are UTF-16, the same units used by String.slice.
  const username = botUsername(env);
  return (message.entities || []).some(entity => entity.type === 'mention' &&
    text.slice(entity.offset, entity.offset + entity.length).toLowerCase() === `@${username}`);
}

const help = `${PERSONA_NAME} ☆\n${renderHelp()}`;
const BUSY_TEXT = 'Tunggu sebentar, ya. Aku masih mengerjakan pesanmu yang tadi. Kalau mau berhenti, pakai /cancel.';
const modesText = () => `Aku ${PERSONA_NAME}, AI buatan penggemar. Kamu bisa ngobrol santai atau bahas hal serius denganku. Kalau penjelasanku terlalu panjang atau ada panggilan yang kurang nyaman, bilang aja, ya. Personaku tetap Comet-chan~`;
const settingsText = (env: Env) => `Persona: ${PERSONA_NAME}\nModel: ${env.DEFAULT_MODEL}`;
const unsupportedMediaText = (message: TelegramMessage) => message.voice ? 'Gomen, transkripsi suara belum tersedia. Kirim teks dulu, ya.' : 'Gambar dan media lain belum tersedia. Kirim teks dulu, ya.';
const emptyPromptText = (name?: string) => name === 'retry' ? 'Belum ada pesan untuk dicoba lagi.' : 'Pesanmu masih kosong. Coba kirim lagi, ya.';

async function replyForExistingUpdate(env: Env, db: Database, dialogId: string, message: TelegramMessage, name?: string): Promise<string> {
  if (!message.text && !name) return unsupportedMediaText(message);
  const text = message.text || '';
  const previous = name === 'retry' ? await db.lastRequest(dialogId) : null;
  const prompt = name === 'retry' ? previous?.prompt : (message.chat.type === 'private' ? text.trim() : stripMention(env, text));
  return prompt ? BUSY_TEXT : emptyPromptText(name);
}

async function replyOnce(db: Database, tg: Telegram, updateId: number, chatId: number, build: () => Promise<string> | string): Promise<void> {
  const claim = await db.claimReply(updateId);
  if (!claim) return;
  let text = claim.text;
  if (text === null) {
    text = await build();
    await db.setReplyText(updateId, text);
  }
  await tg.send(chatId, text);
  await db.finishReply(updateId);
}

async function showModes(tg: Telegram, chatId: number): Promise<void> {
  await tg.send(chatId, modesText());
}

async function showSettings(env: Env, tg: Telegram, chatId: number): Promise<void> {
  await tg.send(chatId, settingsText(env));
}

/** Only normal messages are processed. Edited messages never create or mutate jobs.
 * Direct replies are claimed in updates before sending and tracked pending -> sent;
 * retries resend a pending reply and suppress a sent one. A crash after Telegram
 * accepts a reply but before it is marked sent can duplicate the reply on retry.
 * Prompt admission owns its atomic update deduplication and per-user busy check.
 */
export async function handleUpdate(env: Env, update: TelegramUpdate, db: Database, tg: Telegram, extensions:EventHandlers={}): Promise<string | null> {
  if(update.stopped_message_generation&&env.TELEGRAM_DRAFT_PREVIEW==='true') {
    const stopped=update.stopped_message_generation as {chat?:{id:number;type:string};draft_id?:number;message_thread_id?:number};
    if(stopped.chat?.type==='private'&&Number.isSafeInteger(stopped.chat.id)&&Number.isSafeInteger(stopped.draft_id)&&
      (stopped.message_thread_id===undefined||Number.isSafeInteger(stopped.message_thread_id)))
      await db.cancelDraft(stopped.chat.id,stopped.draft_id!,stopped.message_thread_id);
    return null;
  }
  if(!update.message&&!update.edited_message&&!update.callback_query){
    const outcome=await dispatchUpdate(update,extensions);
    console.info(JSON.stringify({updateId:update.update_id,event:Object.keys(update).find(k=>k!=='update_id'),outcome}));return null;
  }
  if (update.edited_message) return null;
  const callback = update.callback_query;
  if (callback) {
    const message = callback.message, botId = Number(env.TELEGRAM_BOT_ID);
    if (!message || !Number.isSafeInteger(botId) || botId <= 0 || message.from?.id !== botId || message.from.is_bot !== true ||
      !authorized(env, callback.from, message.chat.id)) {
      await tg.answerCallback(callback.id); return null;
    }
    if (!await db.recordUpdate(update.update_id)) { await tg.answerCallback(callback.id); return null; }
    await tg.answerCallback(callback.id);
    const original=tg,target=targetFor(message);
    tg=Object.create(original) as Telegram;
    tg.send=(chat,text,markup)=>original.send(chat,text,markup,target);
    const parts = (callback.data || '').split('|');
    if (parts.length !== 2) return null;
    const [action, value] = parts;
    if (action === 'show_chat_modes' || action === 'set_chat_mode') {
      await showModes(tg, message.chat.id);
    } else if (action === 'set_settings' && value === env.DEFAULT_MODEL) {
      await db.ensureUser(callback.from.id, env.DEFAULT_MODEL);
      await showSettings(env, tg, message.chat.id);
    }
    return null;
  }

  const message = update.message;
  if(message&&!message.text&&message.caption) message.text=`${message.caption}\n\n[Catatan: isi media belum dianalisis; hanya caption yang tersedia.]`;
  if (!message?.from || !authorized(env, message.from, message.chat.id)) return null;
  const target=targetFor(message),scope=contextKey(message.from.id,message.chat.id,target);
  const original=tg;
  tg=Object.create(original) as Telegram;
  tg.send=(chat,text,markup)=>original.send(chat,text,markup,target);
  const command = /^\/([a-z_]+)(?:@([a-z0-9_]+))?(?=\s|$)/i.exec(message.text || '');
  if (command?.[2] && command[2].toLowerCase() !== botUsername(env)) return null;
  const directedCommand = !!command?.[2] && command[2].toLowerCase() === botUsername(env);
  if (!addressed(env, message) && !directedCommand) return null;
  const userId = message.from.id, chatId = message.chat.id;
  const name = command ? resolveCommand(command[1].toLowerCase()) : undefined;

  if (name && name !== 'retry') {
    await replyOnce(db, tg, update.update_id, chatId, async () => {
      await db.ensureUser(userId, env.DEFAULT_MODEL,scope);
      switch (name) {
        case 'cancel':
          return await db.cancel(userId) ? 'Oke, aku sudah minta prosesnya berhenti. Kalau masih berjalan, prosesnya perlu waktu untuk membaca pembatalanmu.' : 'Sekarang nggak ada permintaan aktif yang perlu kita batalkan.';
        case 'start':
          await db.newDialog(userId,scope);
          return `${WELCOME}\n\n${help}`;
        case 'help':
          return help;
        case 'help_group_chat':
          return `Tambahkan bot ke grup. Sebut @${botUsername(env)} atau balas pesanku agar aku menjawab. Pastikan bot bisa membaca pesan tersebut.`;
        case 'new':
          await db.newDialog(userId,scope);
          return `Kita mulai obrolan baru dari sini, ya~ ☆`;
        case 'persona':
          return modesText();
        case 'settings':
          return settingsText(env);
        case 'usage': {
          const usage = await db.usage(userId);
          return `Pemakaian token:\nInput: ${usage.inputTokens}\nOutput: ${usage.outputTokens}\nPermintaan: ${usage.requests}\nPemakaian tidak diketahui: ${usage.unknownUsage}\nBiaya belum diketahui tanpa harga penyedia yang terverifikasi.`;
        }
        default:
          return 'Aku belum kenal perintah itu. Daftarnya ada di /help, ya.';
      }
    });
    return null;
  }

  if (await db.hasUpdate(update.update_id)) {
    // Admission resolves the original job even if the user changed mode/dialog
    // since the first delivery. Returning it lets the caller retry publication.
    const user = await db.ensureUser(userId, env.DEFAULT_MODEL,scope);
    const result = await db.admit(update.update_id, userId, chatId, message.text || '', env.DEFAULT_MODEL, PERSONA_ID, user.dialog_id);
    if (result.jobId) return result.jobId;
    await replyOnce(db, tg, update.update_id, chatId, () => replyForExistingUpdate(env, db, user.dialog_id, message, name));
    return null;
  }
  if (!message.text && !name) {
    await replyOnce(db, tg, update.update_id, chatId, () => unsupportedMediaText(message));
    return null;
  }
  const user = await db.ensureUser(userId, env.DEFAULT_MODEL,scope);
  const previous = name==='retry' ? await db.lastRequest(user.dialog_id) : null;
  const prompt = name === 'retry' ? previous?.prompt : (message.chat.type === 'private' ? message.text!.trim() : stripMention(env, message.text!));
  if (!prompt) {
    await replyOnce(db, tg, update.update_id, chatId, () => emptyPromptText(name));
    return null;
  }
  const configuredTimeout = Number(env.DIALOG_TIMEOUT_SECONDS ?? '1800');
  const timeout = Number.isFinite(configuredTimeout) && configuredTimeout >= 0 ? configuredTimeout : 1800;
  // Copy the current context into admission; later settings never alter this job.
  const result = await db.admit(update.update_id, userId, chatId, prompt, env.DEFAULT_MODEL, PERSONA_ID, user.dialog_id, name === 'retry' ? undefined : Date.now()-timeout*1000, target,scope);
  if (result.kind === 'busy') await replyOnce(db, tg, update.update_id, chatId, () => BUSY_TEXT);
  return result.kind === 'accepted' || result.kind === 'duplicate' ? result.jobId ?? null : null;
}
