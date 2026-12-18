import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addressed, authorized, handleUpdate, stripMention } from '../src/handlers.ts';
import type { Env, TelegramMessage, TelegramUpdate } from '../src/types.ts';
import type { Database } from '../src/database.ts';
import type { Telegram } from '../src/telegram.ts';

const env = { DEFAULT_MODEL: 'verified-model', TELEGRAM_BOT_USERNAME: 'SuiBot', TELEGRAM_BOT_ID: '99' } as Env;
const message = (text = 'hello', chatId = 1): TelegramMessage => ({ message_id: 1, from: { id: 1, username: 'Alice' }, chat: { id: chatId, type: chatId < 0 ? 'group' : 'private' }, text });
function fixture() {
  const user = { id: 1, dialog_id: 'dialog-1', model: env.DEFAULT_MODEL, mode: 'assistant', last_activity: Date.now() };
  const seen = new Set<number>();
  const admitted = new Map<number, string>();
  const replies = new Map<number, { state: 'pending' | 'sent'; text: string | null }>();
  const jobs: { prompt: string; model: string; mode: string; dialogId: string }[] = [];
  let dialogs = 0, busy = false, cancels = 0;
  const db = {
    async ensureUser() { return { ...user }; }, async getUser() { return { ...user }; },
    async newDialog() { user.dialog_id = `new-${++dialogs}`; return user.dialog_id; },
    async hasUpdate(id: number) { return seen.has(id); },
    async recordUpdate(id: number) { if (seen.has(id)) return false; seen.add(id); return true; },
    async claimReply(id: number) {
      const existing = replies.get(id);
      if (existing) return existing.state === 'pending' ? { text: existing.text } : null;
      if (seen.has(id)) return null;
      seen.add(id); replies.set(id, { state: 'pending', text: null }); return { text: null };
    },
    async setReplyText(id: number, text: string) { const reply = replies.get(id); if (reply?.state === 'pending') reply.text = text; },
    async finishReply(id: number) { const reply = replies.get(id); if (reply?.state === 'pending') reply.state = 'sent'; },
    async admit(id: number, _user: number, _chat: number, prompt: string, model: string, mode: string, dialogId: string, idleBefore?:number) {
      if (seen.has(id)) return { kind: 'duplicate', jobId: admitted.get(id) };
      seen.add(id);
      if (busy) { replies.set(id, { state: 'pending', text: null }); return { kind: 'busy' }; }
      if (idleBefore !== undefined && user.last_activity < idleBefore) {
        user.dialog_id=`new-${++dialogs}`;dialogId=user.dialog_id;
      }
      jobs.push({ prompt, model, mode, dialogId }); admitted.set(id, `job-${jobs.length}`); busy = true;
      return { kind: 'accepted', jobId: `job-${jobs.length}` };
    },
    async cancel() { cancels++; const wasBusy = busy; busy = false; return wasBusy; },
    async history() { return [{ role: 'user', content: 'earlier' }]; },
    async lastRequest() { return { prompt: 'earlier' }; },
    async usage() { return { inputTokens: 12, outputTokens: 3, requests: 2, unknownUsage: 1 }; },
  };
  const sent: { chatId: number; text: string; markup?: unknown }[] = [], answers: string[] = [];
  const tg = { async send(chatId: number, text: string, markup?: unknown) { sent.push({ chatId, text, markup }); return sent.length; }, async answerCallback(id: string) { answers.push(id); } };
  const run = (update: TelegramUpdate, config = env) => handleUpdate(config, update, db as unknown as Database, tg as unknown as Telegram);
  return { run, user, jobs, sent, answers, db, tg, get dialogs() { return dialogs; }, get cancels() { return cancels; } };
}

test('allowlist accepts usernames, positive users and negative chats; malformed JSON fails closed', () => {
  for (const list of ['', '[]', 'Alice', '@alice', '["@ALICE",42,-10]']) assert.equal(authorized({ ...env, ALLOWED_TELEGRAM_USERS: list }, { id: 1, username: 'Alice' }, 1), true);
  assert.equal(authorized({ ...env, ALLOWED_TELEGRAM_USERS: '42,-10' }, { id: 42 }, 1), true);
  assert.equal(authorized({ ...env, ALLOWED_TELEGRAM_USERS: '42,-10' }, { id: 5 }, -10), true);
  for (const list of ['42', '-10', '[invalid', '[false]']) assert.equal(authorized({ ...env, ALLOWED_TELEGRAM_USERS: list }, { id: 1, username: 'Alice' }, 1), false);
});
test('media captions are text input with an explicit provider capability boundary',async()=>{
 const f=fixture();
 await f.run({update_id:88,message:{...message(),text:undefined,caption:'Explain this caption'}});
 assert.match(f.jobs[0].prompt,/Explain this caption/);
 assert.match(f.jobs[0].prompt,/media.*belum|belum.*media/i);
});
test('inline callbacks are acknowledged without treating inline IDs as chat authorization',async()=>{
 const f=fixture();
 await f.run({update_id:89,callback_query:{id:'inline',from:{id:1},inline_message_id:'opaque',data:'set_settings|verified-model'}});
 assert.deepEqual(f.answers,['inline']);assert.equal(f.sent.length,0);
});

test('groups require exact configured mention or reply identity', () => {
  assert.equal(addressed(env, message()), true);
  for (const text of ['hello', '@SuiBot_other hi', 'x@SuiBot hi', '@SuiBot.example']) assert.equal(addressed(env, message(text, -10)), false);
  assert.equal(addressed(env, message('hi @suibot!', -10)), true);
  assert.equal(addressed(env, { ...message('hi', -10), reply_to_message: { from: { id: 99 } } }), true);
  assert.equal(addressed({ ...env, TELEGRAM_BOT_USERNAME: '', TELEGRAM_BOT_ID: '' }, message('@SuiBot hi', -10)), false);
  assert.equal(stripMention(env, 'hi @SuiBot! @SuiBot_other'), 'hi ! @SuiBot_other');
});

test('commands execute once and send plain welcome text', async () => {
  const f = fixture();
  await f.run({ update_id: 1, message: message('/start') });
  const count = f.sent.length;
  await f.run({ update_id: 1, message: message('/start') });
  assert.equal(f.dialogs, 1); assert.equal(f.sent.length, count);
  await f.run({ update_id: 2, message: message('/new') });
  assert.equal(f.dialogs, 2); assert.ok(f.sent.every(s => !/<\/?b>/.test(s.text)));
});

test('prompt admission deduplicates, preserves busy state and captures immutable context', async () => {
  const f = fixture();
  assert.equal(await f.run({ update_id: 1, message: message() }), 'job-1');
  assert.equal(await f.run({ update_id: 1, message: message() }), 'job-1');
  assert.equal(await f.run({ update_id: 2, message: message('next') }), null);
  assert.equal(f.jobs.length, 1); assert.match(f.sent.at(-1)!.text, /tunggu/i);
  f.user.mode = 'code_assistant'; f.user.model = 'other'; f.user.dialog_id = 'other';
  assert.equal(await f.run({ update_id: 1, message: message() }), 'job-1');
  assert.deepEqual(f.jobs[0], { prompt: 'hello', model: 'verified-model', mode: 'comet_v1', dialogId: 'dialog-1' });
  await f.run({ update_id: 3, message: message('/cancel') });
  await f.run({ update_id: 3, message: message('/cancel') });
  assert.equal(f.cancels, 1);
});

test('group gating and commands addressed to another bot have no side effects', async () => {
  const f = fixture();
  for (const [i, msg] of [message('hello', -10), message('/new@OtherBot'), message('/new', -10)].entries()) await f.run({ update_id: i, message: msg });
  assert.equal(f.jobs.length, 0); assert.equal(f.sent.length, 0); assert.equal(f.dialogs, 0);
  assert.equal(await f.run({ update_id: 4, message: message('@SuiBot hi', -10) }), 'job-1');
  assert.equal(f.jobs[0].prompt, 'hi');
});

const callback = (data: string, from = 1, author = 99, chatId = 1): TelegramUpdate => ({ update_id: 10, callback_query: { id: 'cb', from: { id: from }, data, message: { ...message('', chatId), from: { id: author, is_bot: true } } } });
test('callback authorization checks clicker, chat, and original bot author', async () => {
  const f = fixture(), restricted = { ...env, ALLOWED_TELEGRAM_USERS: '1,-10' };
  await f.run(callback('set_chat_mode|code_assistant', 2), restricted);
  await f.run(callback('set_chat_mode|code_assistant', 1, 777), restricted);
  assert.equal(f.user.mode, 'assistant'); assert.equal(f.dialogs, 0);
  await f.run(callback('set_chat_mode|code_assistant', 2, 99, -10), restricted);
  assert.equal(f.user.mode, 'assistant'); assert.equal(f.dialogs, 0);
});

test('callbacks reject unknown modes/models, disabled artist and unknown actions', async () => {
  const f = fixture();
  for (const [i, data] of ['set_chat_mode|__proto__', 'set_chat_mode|artist', 'set_settings|unverified', 'surprise|x', 'show_chat_modes|-1'].entries()) await f.run({ ...callback(data), update_id: i });
  assert.equal(f.user.mode, 'assistant'); assert.equal(f.user.model, 'verified-model'); assert.equal(f.dialogs, 0); assert.equal(f.jobs.length, 0);
  await f.run({ ...callback('set_chat_mode|english_tutor'), update_id: 20 });
  await f.run({ ...callback('set_chat_mode|english_tutor'), update_id: 20 });
  assert.equal(f.dialogs, 0); assert.equal(f.user.mode, 'assistant');
});

test('media unavailable and edited messages ignored', async () => {
  const f = fixture();
  await f.run({ update_id: 1, message: { ...message(), text: undefined, voice: { file_id: 'voice', duration: 2 } } });
  await f.run({ update_id: 2, message: { ...message(), text: undefined, photo: [{}] } as TelegramMessage });
  assert.equal(f.jobs.length, 0); assert.equal(f.sent.length, 2); assert.ok(f.sent.every(s => /belum tersedia/i.test(s.text)));
  await f.run({ update_id: 3, edited_message: message('edited') });
  assert.equal(f.sent.length, 2);
});

test('retry retains history, idle dialog rotates, settings only apply to future jobs', async () => {
  const f = fixture(); f.user.last_activity = Date.now() - 1_900_000;
  await f.run({ update_id: 1, message: message('/retry') });
  assert.equal(f.jobs[0].prompt, 'earlier'); assert.equal(f.dialogs, 0);
  await f.run({ update_id: 2, message: message('/cancel') });
  await f.run({ update_id: 3, message: message('fresh') });
  assert.equal(f.dialogs, 1); assert.equal(f.jobs[1].dialogId, 'new-1');
  await f.run({ ...callback('set_settings|verified-model'), update_id: 4 });
  assert.equal(f.dialogs, 1); assert.equal(f.jobs[1].dialogId, 'new-1');
});

test('permanent persona replaces mode menus and retains usage reporting', async () => {
  const f = fixture(); await f.run({ update_id: 1, message: message('/mode') });
  assert.match(f.sent[0].text,/Super Idol ☆ Comet-chan/); assert.equal(f.sent[0].markup,undefined);
  await f.run({ update_id: 2, message: message('/balance') });
  assert.match(f.sent.at(-1)!.text, /12/); assert.match(f.sent.at(-1)!.text, /diketahui/i);
});

test('help explains edit and media limitations, group help explains addressing, settings offers only verified model', async () => {
  const f = fixture();
  await f.run({ update_id: 1, message: message('/help') });
  assert.match(f.sent.at(-1)!.text, /Pesan yang diedit diabaikan/);
  await f.run({ update_id: 2, message: message('/help_group_chat') });
  assert.match(f.sent.at(-1)!.text, /@suibot/);
  await f.run({ update_id: 3, message: message('/settings') });
  assert.equal(f.sent.at(-1)!.markup, undefined);
  assert.equal(f.jobs.length, 0);
});

test('configured idle timeout uses seconds and empty retry does not admit a job', async () => {
  const f = fixture(); f.user.last_activity = Date.now() - 20_000;
  await f.run({ update_id: 1, message: message('fresh') }, { ...env, DIALOG_TIMEOUT_SECONDS: '10' });
  assert.equal(f.dialogs, 1);
  const empty = fixture(); empty.db.lastRequest = async () => null as never;
  await empty.run({ update_id: 2, message: message('/retry') });
  await empty.run({ update_id: 2, message: message('/retry') });
  assert.equal(empty.jobs.length, 0); assert.equal(empty.sent.length, 1); assert.match(empty.sent[0].text, /Belum ada pesan/);
});
test('welcome identifies fan AI and legacy artist users admit permanent persona',async()=>{
  const f=fixture();await f.run({update_id:80,message:message('/start')});
  assert.match(f.sent[0].text,/Super Idol ☆ Comet-chan/);assert.match(f.sent[0].text,/AI buatan penggemar/);
  f.user.mode='artist';await f.run({update_id:81,message:message('bantu kode')});
  assert.equal(f.jobs[0].mode,'comet_v1');assert.equal(f.jobs[0].prompt,'bantu kode');
});

test('duplicate retry republishes original job even after current dialog loses its last prompt', async () => {
  const f = fixture(), update = { update_id: 1, message: message('/retry') };
  assert.equal(await f.run(update), 'job-1');
  f.user.dialog_id = 'new-dialog'; f.user.mode = 'artist';
  f.db.lastRequest = async () => null as never;
  assert.equal(await f.run(update), 'job-1');
  assert.equal(f.jobs.length, 1); assert.equal(f.dialogs, 0);
});
test('idle rotation is delegated to atomic admission and never precedes a busy rejection',async()=>{
  const f=fixture();f.user.last_activity=Date.now()-2_000_000;let cutoff:number|undefined;
  f.db.admit=async(...args)=>{cutoff=(args as unknown as unknown[])[7] as number;return {kind:'busy'} as never};
  await f.run({update_id:50,message:message('fresh')});
  assert.equal(f.dialogs,0);assert.ok(cutoff! > f.user.last_activity);
});
test('/reasoning is an unknown command and creates no job',async()=>{
  const f=fixture();
  await f.run({update_id:90,message:message('/reasoning')});
  assert.equal(f.jobs.length,0);assert.match(f.sent.at(-1)!.text,/belum kenal perintah/);
  await f.run({update_id:91,message:message('/reasoning@SuiBot analisis ini',-10)});
  assert.equal(f.jobs.length,0);assert.match(f.sent.at(-1)!.text,/belum kenal perintah/);
});
test('canonical persona, settings and usage commands work',async()=>{
  const f=fixture();
  await f.run({update_id:92,message:message('/persona')});
  assert.match(f.sent.at(-1)!.text,/Comet-chan/);
  await f.run({update_id:93,message:message('/settings')});
  assert.match(f.sent.at(-1)!.text,/Model: verified-model/);assert.doesNotMatch(f.sent.at(-1)!.text,/reasoning/i);
  await f.run({update_id:94,message:message('/usage')});
  assert.match(f.sent.at(-1)!.text,/Input: 12/);
});
test('retry admits the last prompt and ignores legacy reasoning flags',async()=>{
  const f=fixture();
  f.db.lastRequest=async()=>({prompt:'problem',reasoning:1} as never);
  await f.run({update_id:103,message:message('/retry')});
  assert.equal(f.jobs[0].prompt,'problem');
  assert.equal('reasoning' in f.jobs[0],false);
  const g=fixture();
  await g.run({update_id:104,message:message('hello')});
  assert.equal('reasoning' in g.jobs[0],false);
});
test('command replies retry pending delivery and deduplicate sent replies', async () => {
  const f = fixture();
  const send = f.tg.send;
  f.tg.send = async () => { throw new Error('send failed'); };
  await assert.rejects(f.run({ update_id: 70, message: message('/help') }), /send failed/);
  f.tg.send = send;
  await f.run({ update_id: 70, message: message('/help') });
  await f.run({ update_id: 70, message: message('/help') });
  assert.equal(f.sent.length, 1);
  assert.match(f.sent[0].text, /\/help/);
});
test('command replies resend when sent acknowledgement is lost', async () => {
  const f = fixture();
  let fail = true;
  const finish = f.db.finishReply;
  f.db.finishReply = async (id: number) => { if (fail) { fail = false; throw new Error('ack lost'); } await finish(id); };
  await assert.rejects(f.run({ update_id: 71, message: message('/settings') }), /ack lost/);
  await f.run({ update_id: 71, message: message('/settings') });
  await f.run({ update_id: 71, message: message('/settings') });
  assert.equal(f.sent.length, 2);
  assert.match(f.sent[0].text, /Model: verified-model/);
});
test('busy notices retry a failed send and are not repeated after success', async () => {
  const f = fixture();
  assert.equal(await f.run({ update_id: 72, message: message('first') }), 'job-1');
  const send = f.tg.send;
  f.tg.send = async () => { throw new Error('busy send failed'); };
  await assert.rejects(f.run({ update_id: 73, message: message('again') }), /busy send failed/);
  f.tg.send = send;
  assert.equal(await f.run({ update_id: 73, message: message('again') }), null);
  await f.run({ update_id: 73, message: message('again') });
  assert.equal(f.sent.length, 1);
  assert.match(f.sent[0].text, /Tunggu sebentar/);
});
test('unsupported media replies retry and deduplicate', async () => {
  const f = fixture();
  const send = f.tg.send;
  f.tg.send = async () => { throw new Error('media send failed'); };
  const update: TelegramUpdate = { update_id: 74, message: { ...message(), text: undefined, voice: { file_id: 'voice', duration: 2 } } };
  await assert.rejects(f.run(update), /media send failed/);
  f.tg.send = send;
  await f.run(update);
  await f.run(update);
  assert.equal(f.sent.length, 1);
  assert.match(f.sent[0].text, /belum tersedia/i);
});
test('non-command replies recover their own text after a write failure before send', async () => {
  const failTextOnce = (f: ReturnType<typeof fixture>) => {
    const setReplyText = f.db.setReplyText;
    let failed = false;
    f.db.setReplyText = async (id: number, text: string) => {
      if (!failed) { failed = true; throw new Error('reply write failed'); }
      await setReplyText(id, text);
    };
  };
  const media = fixture(); failTextOnce(media);
  const mediaUpdate: TelegramUpdate = { update_id: 120, message: { ...message(), text: undefined, voice: { file_id: 'voice', duration: 2 } } };
  await assert.rejects(media.run(mediaUpdate), /reply write failed/);
  await media.run(mediaUpdate);
  await media.run(mediaUpdate);
  assert.equal(media.sent.length, 1);
  assert.match(media.sent[0].text, /belum tersedia/i);

  const retry = fixture(); failTextOnce(retry);
  retry.db.lastRequest = async () => null as never;
  const retryUpdate: TelegramUpdate = { update_id: 121, message: message('/retry') };
  await assert.rejects(retry.run(retryUpdate), /reply write failed/);
  await retry.run(retryUpdate);
  await retry.run(retryUpdate);
  assert.equal(retry.sent.length, 1);
  assert.match(retry.sent[0].text, /Belum ada pesan/);

  const empty = fixture(); failTextOnce(empty);
  const emptyUpdate: TelegramUpdate = { update_id: 122, message: message('   ') };
  await assert.rejects(empty.run(emptyUpdate), /reply write failed/);
  await empty.run(emptyUpdate);
  await empty.run(emptyUpdate);
  assert.equal(empty.sent.length, 1);
  assert.match(empty.sent[0].text, /Pesanmu masih kosong/);
});
