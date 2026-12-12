import bundledModes from './config/modes.json' with { type: 'json' };
import type { Env, TelegramMessage, TelegramUpdate, TelegramUser } from './types.ts';
import type { Database } from './database.ts';
import type { Telegram } from './telegram.ts';

export const modes: Record<string, { name: string; prompt_start?: string; welcome_message?: string }> = bundledModes;
const enabledMode = (mode: string) => mode !== 'artist' && Object.hasOwn(modes, mode);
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

function plain(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
}

const help = 'Commands:\n/retry – Regenerate last answer\n/new – Start new dialog\n/cancel – Cancel current request\n/mode – Select chat mode\n/settings – Show settings\n/balance – Show token usage\n/help – Show help\n/help_group_chat – Group instructions\n\nVoice and image features are unavailable until provider support is verified. Edited messages are ignored; send a new message instead.';

async function showModes(tg: Telegram, chatId: number, page = 0): Promise<void> {
  const keys = Object.keys(modes).filter(enabledMode), perPage = 5;
  if (!Number.isSafeInteger(page) || page < 0 || page * perPage >= keys.length) return;
  const keyboard = keys.slice(page * perPage, (page + 1) * perPage).map(key => [{ text: modes[key].name, callback_data: `set_chat_mode|${key}` }]);
  const navigation = [];
  if (page > 0) navigation.push({ text: '«', callback_data: `show_chat_modes|${page - 1}` });
  if ((page + 1) * perPage < keys.length) navigation.push({ text: '»', callback_data: `show_chat_modes|${page + 1}` });
  if (navigation.length) keyboard.push(navigation);
  await tg.send(chatId, `Select chat mode (${keys.length} modes available):`, { inline_keyboard: keyboard });
}

async function showSettings(env: Env, tg: Telegram, chatId: number): Promise<void> {
  await tg.send(chatId, `Model: ${env.DEFAULT_MODEL}\nSettings apply to the next request.`, { inline_keyboard: [[{ text: `✅ ${env.DEFAULT_MODEL}`, callback_data: `set_settings|${env.DEFAULT_MODEL}` }]] });
}

/** Only normal messages are processed. Edited messages never create or mutate jobs.
 * Command IDs are recorded before side effects. A crash during an outbound send can
 * therefore leave a missing reply; Telegram does not offer an idempotent send key.
 * Prompt admission owns its atomic update deduplication and per-user busy check.
 */
export async function handleUpdate(env: Env, update: TelegramUpdate, db: Database, tg: Telegram): Promise<string | null> {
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
    const parts = (callback.data || '').split('|');
    if (parts.length !== 2) return null;
    const [action, value] = parts;
    if (action === 'show_chat_modes' && /^\d+$/.test(value)) {
      await showModes(tg, message.chat.id, Number(value));
    } else if (action === 'set_chat_mode') {
      if (!enabledMode(value)) {
        if (value === 'artist') await tg.send(message.chat.id, 'Image generation is unavailable until provider support is verified.');
        return null;
      }
      await db.ensureUser(callback.from.id, env.DEFAULT_MODEL);
      await db.setMode(callback.from.id, value);
      await db.newDialog(callback.from.id);
      await tg.send(message.chat.id, plain(modes[value].welcome_message || modes[value].name));
    } else if (action === 'set_settings' && value === env.DEFAULT_MODEL) {
      await db.ensureUser(callback.from.id, env.DEFAULT_MODEL);
      await db.setModel(callback.from.id, value);
      await showSettings(env, tg, message.chat.id);
    }
    return null;
  }

  const message = update.message;
  if (!message?.from || !authorized(env, message.from, message.chat.id)) return null;
  const command = /^\/([a-z_]+)(?:@([a-z0-9_]+))?(?=\s|$)/i.exec(message.text || '');
  if (command?.[2] && command[2].toLowerCase() !== botUsername(env)) return null;
  const directedCommand = !!command?.[2] && command[2].toLowerCase() === botUsername(env);
  if (!addressed(env, message) && !directedCommand) return null;
  const userId = message.from.id, chatId = message.chat.id;
  const name = command?.[1].toLowerCase();

  if (name && name !== 'retry') {
    if (!await db.recordUpdate(update.update_id)) return null;
    const user = await db.ensureUser(userId, env.DEFAULT_MODEL);
    switch (name) {
      case 'cancel':
        await tg.send(chatId, await db.cancel(userId) ? '✅ Canceled' : 'Nothing to cancel...'); break;
      case 'start':
        await db.newDialog(userId);
        await tg.send(chatId, `Hi! I'm ChatGPT bot 🤖\n\n${help}`);
        await showModes(tg, chatId); break;
      case 'help': await tg.send(chatId, help); break;
      case 'help_group_chat':
        await tg.send(chatId, `Add the bot to your group and allow it to see messages (make it an admin if needed). Mention @${botUsername(env)} or reply to a message from the bot to get a reply.`); break;
      case 'new':
        await db.newDialog(userId);
        await tg.send(chatId, `Starting new dialog ✅\n${plain(modes[user.mode]?.welcome_message || '')}`); break;
      case 'mode': await showModes(tg, chatId); break;
      case 'settings': await showSettings(env, tg, chatId); break;
      case 'balance': {
        const usage = await db.usage(userId);
        await tg.send(chatId, `Token usage:\nInput: ${usage.inputTokens}\nOutput: ${usage.outputTokens}\nRequests: ${usage.requests}\nRequests with unknown usage: ${usage.unknownUsage}\nCost is unavailable without verified provider pricing.`); break;
      }
      default: await tg.send(chatId, 'Unknown command. Use /help.');
    }
    return null;
  }

  if (await db.hasUpdate(update.update_id)) {
    // Admission resolves the original job even if the user changed mode/dialog
    // since the first delivery. Returning it lets the caller retry publication.
    const user = await db.ensureUser(userId, env.DEFAULT_MODEL);
    const result = await db.admit(update.update_id, userId, chatId, message.text || '', env.DEFAULT_MODEL, user.mode, user.dialog_id);
    return result.jobId ?? null;
  }
  if (!message.text && !name) {
    if (await db.recordUpdate(update.update_id)) await tg.send(chatId, message.voice ? 'Voice transcription is unavailable until provider support is verified.' : 'Image and other media input is unavailable. Please send text.');
    return null;
  }
  const user = await db.ensureUser(userId, env.DEFAULT_MODEL);
  const prompt = name === 'retry' ? await db.lastPrompt(user.dialog_id) : (message.chat.type === 'private' ? message.text!.trim() : stripMention(env, message.text!));
  if (!prompt) {
    if (await db.recordUpdate(update.update_id)) await tg.send(chatId, name === 'retry' ? 'No message to retry 🤷‍♂️' : 'You sent an empty message. Please try again!');
    return null;
  }
  if (!enabledMode(user.mode)) {
    if (await db.recordUpdate(update.update_id)) await tg.send(chatId, 'This mode is unavailable. Use /mode to select a text mode.');
    return null;
  }
  const configuredTimeout = Number(env.DIALOG_TIMEOUT_SECONDS ?? '1800');
  const timeout = Number.isFinite(configuredTimeout) && configuredTimeout >= 0 ? configuredTimeout : 1800;
  // Copy the current context into admission; later settings never alter this job.
  const result = await db.admit(update.update_id, userId, chatId, prompt, env.DEFAULT_MODEL, user.mode, user.dialog_id, name === 'retry' ? undefined : Date.now()-timeout*1000);
  if (result.kind === 'busy') await tg.send(chatId, '⏳ Please wait for a reply to the previous message, or /cancel it.');
  return result.kind === 'accepted' || result.kind === 'duplicate' ? result.jobId ?? null : null;
}
