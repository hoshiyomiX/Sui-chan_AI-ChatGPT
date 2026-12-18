import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { URL } from 'node:url';
import { Database } from '../src/database.ts';

// D1's batch is transactional. Execute the actual SQL with SQLite, including
// constraints, RETURNING, partial indexes and rollback, rather than mocking it.
class SQLiteStatement {
  readonly sqlite: DatabaseSync;
  readonly sql: string;
  readonly values: any[];
  constructor(sqlite: DatabaseSync, sql: string, values: any[] = []) {
    this.sqlite = sqlite;
    this.sql = sql;
    this.values = values;
  }
  bind(...values: any[]) { return new SQLiteStatement(this.sqlite, this.sql, values); }
  execute() {
    const statement = this.sqlite.prepare(this.sql);
    let results: any[] = [];
    let changes = 0;
    if (statement.columns().length) {
      results = statement.all(...this.values).map(row => ({ ...row }));
      changes = Number((this.sqlite.prepare('SELECT changes() AS n').get() as any).n);
    } else {
      changes = Number(statement.run(...this.values).changes);
    }
    return { success: true, results, meta: { changes } };
  }
  async first(column?: string) {
    const result = this.sqlite.prepare(this.sql).get(...this.values) as any;
    return result ? (column ? result[column] : { ...result }) : null;
  }
  async all() { return this.execute(); }
  async run() { return this.execute(); }
}

function setup(t: { after(fn: () => void): void }) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(readFileSync(new URL('../migrations/0001_initial.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_reasoning.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0003_delivery.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0004_contexts.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0005_command_replies.sql', import.meta.url), 'utf8'));
  const adapter = {
    prepare: (sql: string) => new SQLiteStatement(sqlite, sql),
    async batch(statements: SQLiteStatement[]) {
      sqlite.exec('BEGIN');
      try {
        const results = statements.map(statement => statement.execute());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const db = new Database(adapter as unknown as D1Database);
  const expire = (id: string) => sqlite.prepare('UPDATE jobs SET lease_until = ? WHERE id = ?').run(Date.now() - 1, id);
  const admit = async (update = 1, userId = 10) => {
    const user = await db.ensureUser(userId, 'model-a');
    const result = await db.admit(update, userId, 20, `prompt-${update}`, user.model, user.mode, user.dialog_id);
    assert.equal(result.kind, 'accepted');
    return result.jobId!;
  };
  return { db, sqlite, expire, admit };
}
test('scoped dialogs isolate legacy history and atomically freeze admission destinations',async t=>{
 const {db}=setup(t);const legacy=await db.ensureUser(1,'m');
 const a=await db.ensureUser(1,'m','1:-10:thread:7');const b=await db.ensureUser(1,'m','1:1:chat:0');
 assert.notEqual(a.dialog_id,b.dialog_id);assert.notEqual(a.dialog_id,legacy.dialog_id);
 const target={message_thread_id:7,reply_parameters:{message_id:9,allow_sending_without_reply:true}};
 const result=await db.admit(700,1,-10,'hello','m','comet',a.dialog_id,undefined,target,'1:-10:thread:7');
 await db.admit(700,1,88,'changed','m','comet',b.dialog_id,undefined,{},'1:1:chat:0');
 const job=(await db.getJob(result.jobId!))!;
 assert.deepEqual(JSON.parse(job.delivery_target!),target);assert.equal(job.chat_id,-10);assert.equal(job.dialog_id,a.dialog_id);
 await db.newDialog(1,'1:-10:thread:7');
 assert.equal((await db.ensureUser(1,'m','1:1:chat:0')).dialog_id,b.dialog_id);
 assert.equal((await db.getUser(1))!.dialog_id,legacy.dialog_id);
});
test('stopped drafts cancel only the exact private chat, thread and draft admission',async t=>{
 const {db}=setup(t);const user=await db.ensureUser(1,'m');
 const a=await db.admit(800,1,1,'x','m','comet',user.dialog_id,undefined,{message_thread_id:7});
 assert.equal(await db.cancelDraft(1,801,8),false);
 assert.equal(await db.cancelDraft(2,801,7),false);
 assert.equal(await db.cancelDraft(1,800,7),false);
 assert.equal(await db.cancelDraft(1,801,7),true);
 assert.equal((await db.getJob(a.jobId!))?.status,'cancelled');
});
test('first scoped interaction creates a separate fresh dialog for a new user',async t=>{
 const {db}=setup(t);const scoped=await db.ensureUser(55,'m','55:55:chat:0');
 assert.notEqual(scoped.dialog_id,(await db.getUser(55))!.dialog_id);
});
test('admission reads the current scope after reset instead of a stale caller dialog',async t=>{
 const {db}=setup(t);const scope='55:55:chat:0';const stale=await db.ensureUser(55,'m',scope);
 await db.newDialog(55,scope);
 const current=await db.ensureUser(55,'m',scope);
 const result=await db.admit(901,55,55,'hello','m','comet',stale.dialog_id,undefined,{},scope);
 assert.equal((await db.getJob(result.jobId!))!.dialog_id,current.dialog_id);
});
test('delivery payload is frozen and format replacement clears only a rejected send',async t=>{
 const {db,admit}=setup(t);const id=await admit();const job=(await db.claim(id))!;const token=job.lease_token!;
 await db.saveResult(id,token,{text:'raw',inputTokens:1,outputTokens:1});
 assert.equal(await db.saveDelivery(id,token,'first'),true);
 assert.equal(await db.saveDelivery(id,token,'different'),false);
 assert.equal((await db.getJob(id))!.delivery_plan,'first');
 await db.startSend(id,token);
 assert.equal(await db.replaceRejectedDelivery(id,'wrong','replacement'),false);
 assert.equal(await db.replaceRejectedDelivery(id,token,'replacement'),true);
 assert.equal((await db.getJob(id))!.sending,0);
 assert.equal((await db.getJob(id))!.result,'raw');
});
test('new admissions ignore the legacy reasoning column and lastRequest returns only prompt',async t=>{
  const {db}=setup(t);const user=await db.ensureUser(1,'model');
  const admitted=await db.admit(900,1,1,'problem','model','comet_v1',user.dialog_id);
  await db.admit(900,1,1,'changed','model','comet_v1',user.dialog_id);
  assert.equal((await db.getJob(admitted.jobId!) as unknown as {reasoning:number})?.reasoning,0);
  assert.deepEqual(await db.lastRequest(user.dialog_id),{prompt:'problem'});
  const job=await db.claim(admitted.jobId!);assert.equal((job as unknown as {reasoning:number})?.reasoning,0);
});
test('pending reply claims are at-least-once and sent replies never replay', async t => {
  const { db, sqlite } = setup(t);
  assert.deepEqual(await db.claimReply(10), { text: null });
  // Overlapping deliveries can both claim a pending reply before text is saved.
  assert.deepEqual(await db.claimReply(10), { text: null });
  await db.setReplyText(10, 'hello');
  assert.deepEqual(await db.claimReply(10), { text: 'hello' });
  await db.finishReply(10);
  assert.equal(await db.claimReply(10), null);
  assert.equal(await db.claimReply(10), null);
  sqlite.prepare('INSERT INTO updates(update_id, created_at) VALUES (11, 1)').run();
  assert.equal(await db.claimReply(11), null);
});
test('busy admission marks only the busy update as a pending reply', async t => {
  const { db, admit } = setup(t);
  const id = await admit();
  assert.equal(await db.claimReply(1), null);
  const user = (await db.getUser(10))!;
  assert.deepEqual(await db.admit(2, 10, 20, 'busy', 'm', 'x', user.dialog_id), { kind: 'busy' });
  assert.deepEqual(await db.claimReply(2), { text: null });
  await db.setReplyText(2, 'busy');
  assert.deepEqual(await db.claimReply(2), { text: 'busy' });
  await db.finishReply(2);
  assert.equal(await db.claimReply(2), null);
  assert.ok(id);
});
test('unused legacy database helpers are removed', async t => {
  const { db } = setup(t);
  assert.equal('setMode' in db, false);
  assert.equal('setModel' in db, false);
  assert.equal('lastPrompt' in db, false);
  assert.equal(typeof db.lastRequest, 'function');
});
test('reasoning migration preserves existing jobs and defaults them to disabled',()=>{
  const sql=new DatabaseSync(':memory:');
  try {
    sql.exec(readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8'));
    sql.exec("INSERT INTO users(id,dialog_id,model,last_activity) VALUES(1,'d','m',1); INSERT INTO dialogs(id,user_id,created_at) VALUES('d',1,1); INSERT INTO updates(update_id,created_at) VALUES(1,1); INSERT INTO jobs(id,update_id,user_id,chat_id,dialog_id,model,mode,prompt,status,created_at,result) VALUES('j',1,1,1,'d','m','assistant','original','completed',1,'saved');");
    sql.exec(readFileSync(new URL('../migrations/0002_reasoning.sql',import.meta.url),'utf8'));
    assert.deepEqual({...sql.prepare('SELECT prompt,result,reasoning FROM jobs WHERE id=\'j\'').get()},{prompt:'original',result:'saved',reasoning:0});
  } finally {sql.close();}
});

test('admission deduplicates updates and rejects busy prompts without orphan jobs', async t => {
  const { db, sqlite, admit } = setup(t);
  const id = await admit();
  const user = (await db.getUser(10))!;
  assert.deepEqual(await db.admit(1, 10, 20, 'again', 'm', 'x', user.dialog_id), { kind: 'duplicate', jobId: id });
  assert.deepEqual(await db.admit(2, 10, 20, 'busy', 'm', 'x', user.dialog_id), { kind: 'busy' });
  assert.equal(await db.hasUpdate(2), true);
  assert.deepEqual(await db.pendingOutbox(), [id]);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM jobs').get() as any).n, 1);
  assert.equal(await db.recordUpdate(2), false);
  assert.equal(await db.recordUpdate(3), true);
  assert.equal(await db.recordUpdate(3), false);
  assert.deepEqual(await db.admit(3, 10, 20, 'command duplicate', 'm', 'x', user.dialog_id), { kind: 'duplicate' });
  assert.equal(await db.hasUpdate(999), false);
});

test('admission rolls back update and job if outbox insertion fails', async t => {
  const { db, sqlite } = setup(t);
  const user = await db.ensureUser(10, 'm');
  sqlite.exec("CREATE TRIGGER reject_outbox BEFORE INSERT ON outbox BEGIN SELECT RAISE(ABORT, 'outbox unavailable'); END");
  await assert.rejects(db.admit(1, 10, 20, 'p', 'm', 'assistant', user.dialog_id));
  assert.equal(await db.hasUpdate(1), false);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM jobs').get() as any).n, 0);
});

test('idle admission rotates atomically and stale duplicate snapshots cannot detach its dialog', async t => {
  const { db, sqlite, admit } = setup(t);
  const previous = (await db.claim(await admit()))!;
  await db.saveResult(previous.id, previous.lease_token!, { text: 'previous', inputTokens: 1, outputTokens: 1 });
  await db.complete(previous.id, previous.lease_token!);
  const snapshot = (await db.getUser(10))!;
  sqlite.prepare('UPDATE users SET last_activity = 10 WHERE id = 10').run();
  const accepted = await db.admit(2, 10, 20, 'next', snapshot.model, snapshot.mode, snapshot.dialog_id, 20);
  assert.equal(accepted.kind, 'accepted');
  const current = (await db.getUser(10))!;
  assert.notEqual(current.dialog_id, snapshot.dialog_id);
  assert.equal((await db.getJob(accepted.jobId!))!.dialog_id, current.dialog_id);
  assert.deepEqual(await db.history(current.dialog_id), []);
  assert.equal((await db.history(snapshot.dialog_id)).length, 2);
  // Make the new dialog eligible too, with no active job. Dedup ownership must
  // prevent rotation even when all the idle-rotation predicates otherwise hold.
  const job = (await db.claim(accepted.jobId!))!;
  await db.saveResult(job.id, job.lease_token!, { text: 'next answer', inputTokens: 1, outputTokens: 1 });
  await db.complete(job.id, job.lease_token!);
  sqlite.prepare('UPDATE users SET last_activity = 10 WHERE id = 10').run();
  assert.deepEqual(await db.admit(2, 10, 20, 'next', snapshot.model, snapshot.mode, snapshot.dialog_id, 20), { kind: 'duplicate', jobId: job.id });
  assert.equal((await db.getUser(10))!.dialog_id, job.dialog_id);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM dialogs').get() as any).n, 2);
});

test('busy admission cannot rotate an idle dialog or orphan an active snapshot', async t => {
  const { db, sqlite, admit } = setup(t);
  const job = (await db.claim(await admit()))!;
  await db.saveResult(job.id, job.lease_token!, { text: 'ready to send', inputTokens: 1, outputTokens: 1 });
  sqlite.prepare('UPDATE users SET last_activity = 10 WHERE id = 10').run();
  assert.deepEqual(await db.admit(2, 10, 20, 'busy', job.model, job.mode, job.dialog_id, 20), { kind: 'busy' });
  assert.equal((await db.getUser(10))!.dialog_id, job.dialog_id);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM dialogs').get() as any).n, 1);
});

test('admission preserves dialogs without a cutoff, without history, or at the cutoff boundary', async t => {
  const { db, sqlite, admit } = setup(t);
  const cases = [
    { userId: 100, history: true, cutoff: undefined },
    { userId: 101, history: false, cutoff: 20 },
    { userId: 102, history: true, cutoff: 10 },
    { userId: 103, history: true, cutoff: 9 },
  ];
  for (const { userId, history, cutoff } of cases) {
    const user = await db.ensureUser(userId, 'm');
    if (history) {
      const job = (await db.claim(await admit(userId, userId)))!;
      await db.saveResult(job.id, job.lease_token!, { text: 'previous', inputTokens: 1, outputTokens: 1 });
      await db.complete(job.id, job.lease_token!);
    }
    sqlite.prepare('UPDATE users SET last_activity = 10 WHERE id = ?').run(userId);
    const accepted = await db.admit(userId + 100, userId, 20, 'next', user.model, user.mode, user.dialog_id, cutoff);
    assert.equal(accepted.kind, 'accepted');
    assert.equal((await db.getUser(userId))!.dialog_id, user.dialog_id);
    assert.equal((await db.getJob(accepted.jobId!))!.dialog_id, user.dialog_id);
  }
});

test('outbox failure rolls back idle rotation together with admission', async t => {
  const { db, sqlite, admit } = setup(t);
  const job = (await db.claim(await admit()))!;
  await db.saveResult(job.id, job.lease_token!, { text: 'previous', inputTokens: 1, outputTokens: 1 });
  await db.complete(job.id, job.lease_token!);
  sqlite.prepare('UPDATE users SET last_activity = 10 WHERE id = 10').run();
  sqlite.exec("CREATE TRIGGER reject_outbox BEFORE INSERT ON outbox BEGIN SELECT RAISE(ABORT, 'outbox unavailable'); END");
  await assert.rejects(db.admit(2, 10, 20, 'next', job.model, job.mode, job.dialog_id, 20));
  assert.equal(await db.hasUpdate(2), false);
  assert.equal((await db.getUser(10))!.dialog_id, job.dialog_id);
  assert.equal((await db.getUser(10))!.last_activity, 10);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM dialogs').get() as any).n, 1);
  assert.equal((sqlite.prepare('SELECT count(*) AS n FROM jobs').get() as any).n, 1);
});

test('recovery repairs missing and previously published pending outbox entries', async t => {
  const { db, sqlite, admit } = setup(t);
  const id = await admit();
  await db.published(id);
  assert.deepEqual(await db.pendingOutbox(), []);
  await db.recover();
  assert.deepEqual(await db.pendingOutbox(), [id]);
  sqlite.prepare('DELETE FROM outbox WHERE job_id = ?').run(id);
  await db.recover();
  assert.deepEqual(await db.pendingOutbox(), [id]);
});

test('concurrent claims have one winner and fence expired owners', async t => {
  const { db, expire, admit } = setup(t);
  const id = await admit();
  const claimed = await Promise.all([db.claim(id), db.claim(id), db.claim(id)]);
  assert.equal(claimed.filter(Boolean).length, 1);
  const first = claimed.find(Boolean)!;
  assert.equal(first.attempts, 1);
  assert.ok(first.lease_until! >= Date.now() + 179_000);
  expire(id);
  assert.equal(await db.saveResult(id, first.lease_token!, { text: 'stale', inputTokens: 1, outputTokens: 2 }), false);
  await db.recover();
  const second = (await db.claim(id))!;
  assert.notEqual(second.lease_token, first.lease_token);
  await db.fail(id, first.lease_token!, 'failed');
  await db.complete(id, first.lease_token!);
  assert.equal((await db.getJob(id))!.lease_token, second.lease_token);
});

test('saved results and usage persist once and resume without regenerating', async t => {
  const { db, expire, admit } = setup(t);
  const id = await admit();
  const job = (await db.claim(id))!;
  const token = job.lease_token!;
  assert.equal(await db.saveResult(id, token, { text: 'answer', inputTokens: 11, outputTokens: 7 }), true);
  assert.equal(await db.saveResult(id, token, { text: 'overwrite', inputTokens: 99, outputTokens: 99 }), false);
  assert.deepEqual(await db.history(job.dialog_id), [
    { role: 'user', content: 'prompt-1' }, { role: 'assistant', content: 'answer' },
  ]);
  assert.deepEqual(await db.usage(10), { inputTokens: 11, outputTokens: 7, requests: 1, unknownUsage: 0 });
  assert.deepEqual(await db.lastRequest(job.dialog_id), { prompt: 'prompt-1' });
  assert.equal(await db.startSend(id, token), true);
  assert.equal(await db.finishChunk(id, token, 1), true);
  expire(id);
  await db.recover();
  const resumed = (await db.claim(id))!;
  assert.equal(resumed.result, 'answer');
  assert.equal(resumed.sent_chunks, 1);
  assert.equal(await db.startSend(id, token), false);
  assert.equal(await db.startSend(id, resumed.lease_token!), true);
  assert.equal(await db.finishChunk(id, resumed.lease_token!, 2), true);
  await db.complete(id, resumed.lease_token!);
  assert.equal((await db.getJob(id))!.status, 'completed');
  assert.equal(await db.claim(id), null);
  assert.deepEqual(await db.pendingOutbox(), []);
});

test('a crashed send is uncertain and is never automatically replayed', async t => {
  const { db, expire, admit } = setup(t);
  const id = await admit();
  const job = (await db.claim(id))!;
  assert.equal(await db.startSend(id, job.lease_token!), false);
  await db.saveResult(id, job.lease_token!, { text: 'answer', inputTokens: null, outputTokens: null });
  assert.equal(await db.startSend(id, job.lease_token!), true);
  assert.equal(await db.startSend(id, job.lease_token!), false);
  expire(id);
  assert.equal(await db.finishChunk(id, job.lease_token!, 1), false);
  await db.recover();
  assert.equal((await db.getJob(id))!.status, 'uncertain');
  assert.equal((await db.getJob(id))!.sending, 1);
  assert.equal(await db.claim(id), null);
  assert.deepEqual(await db.pendingOutbox(), []);
  assert.deepEqual(await db.usage(10), { inputTokens: 0, outputTokens: 0, requests: 1, unknownUsage: 1 });
});

test('cancel stops pending work and cooperatively fences processing', async t => {
  const { db, expire, admit } = setup(t);
  assert.equal(await db.cancel(10), false);
  const pending = await admit();
  assert.equal(await db.cancel(10), true);
  assert.equal((await db.getJob(pending))!.status, 'cancelled');
  assert.equal(await db.claim(pending), null);
  const id = await admit(2);
  const job = (await db.claim(id))!;
  assert.equal(await db.cancel(10), true);
  assert.equal((await db.getJob(id))!.cancel_requested, 1);
  assert.equal(await db.saveResult(id, job.lease_token!, { text: 'no', inputTokens: 1, outputTokens: 1 }), false);
  assert.equal(await db.startSend(id, job.lease_token!), false);
  expire(id);
  await db.recover();
  assert.equal((await db.getJob(id))!.status, 'cancelled');
});

test('expired generations retry at most three times and stale pending work fails', async t => {
  const { db, sqlite, expire, admit } = setup(t);
  const id = await admit();
  for (let attempt = 1; attempt <= 3; attempt++) {
    const job = (await db.claim(id))!;
    assert.equal(job.attempts, attempt);
    expire(id);
    await db.recover();
  }
  assert.equal((await db.getJob(id))!.status, 'failed');
  assert.equal(await db.claim(id), null);
  const stale = await admit(2);
  sqlite.prepare('UPDATE jobs SET created_at = ? WHERE id = ?').run(Date.now() - 900_001, stale);
  await db.recover();
  assert.equal((await db.getJob(stale))!.status, 'failed');
  assert.deepEqual(await db.pendingOutbox(), []);
});

test('new dialogs preserve admitted job snapshots and old history', async t => {
  const { db, admit } = setup(t);
  assert.equal(await db.getUser(10), null);
  assert.deepEqual(await db.usage(10), { inputTokens: 0, outputTokens: 0, requests: 0, unknownUsage: 0 });
  const id = await admit();
  const old = (await db.getUser(10))!;
  const dialog = await db.newDialog(10);
  assert.notEqual(dialog, old.dialog_id);
  const current = await db.ensureUser(10, 'ignored-default');
  assert.equal(current.model, old.model);
  assert.equal(current.mode, old.mode);
  assert.equal(current.dialog_id, dialog);
  const job = (await db.claim(id))!;
  assert.equal(job.model, old.model);
  assert.equal(job.mode, old.mode);
  assert.equal(job.dialog_id, old.dialog_id);
  await db.saveResult(id, job.lease_token!, { text: 'old answer', inputTokens: 1, outputTokens: 2 });
  assert.equal((await db.history(old.dialog_id)).length, 2);
  assert.deepEqual(await db.history(dialog), []);
  assert.equal(await db.lastRequest(dialog), null);
});

test('history returns the latest twenty messages in conversational order', async t => {
  const { db, admit } = setup(t);
  for (let i = 1; i <= 12; i++) {
    const job = (await db.claim(await admit(i)))!;
    await db.saveResult(job.id, job.lease_token!, { text: `answer-${i}`, inputTokens: 1, outputTokens: 1 });
    await db.complete(job.id, job.lease_token!);
  }
  const history = await db.history((await db.getUser(10))!.dialog_id);
  assert.equal(history.length, 20);
  assert.deepEqual(history[0], { role: 'user', content: 'prompt-3' });
  assert.deepEqual(history.at(-1), { role: 'assistant', content: 'answer-12' });
});

test('explicit retries are fenced and bounded while terminal failures release the user', async t => {
  const { db, admit } = setup(t);
  const id = await admit();
  for (let i = 1; i <= 3; i++) {
    const job = (await db.claim(id))!;
    await db.fail(id, job.lease_token!, 'pending', 0);
    assert.equal((await db.getJob(id))!.status, i < 3 ? 'pending' : 'failed');
  }
  const cancelled = (await db.claim(await admit(2)))!;
  await db.fail(cancelled.id, cancelled.lease_token!, 'cancelled');
  assert.equal((await db.getJob(cancelled.id))!.status, 'cancelled');
  const uncertain = (await db.claim(await admit(3)))!;
  await db.fail(uncertain.id, uncertain.lease_token!, 'uncertain');
  assert.equal((await db.getJob(uncertain.id))!.status, 'uncertain');
});

test('retry deadlines gate claims and publication even when Cron repairs the outbox', async t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const { db, admit } = setup(t);
  const id = await admit();
  const job = (await db.claim(id))!;
  await db.saveResult(id, job.lease_token!, { text: 'answer', inputTokens: 1, outputTokens: 1 });
  await db.startSend(id, job.lease_token!);
  // A classified HTTP 429 means the send was rejected, so retrying is safe.
  await db.fail(id, job.lease_token!, 'pending', 120);
  assert.equal((await db.getJob(id))!.sending, 0);
  assert.equal((await db.getJob(id))!.status, 'pending');
  for (const advance of [0, 60_000, 59_999]) {
    now += advance;
    await db.recover();
    assert.equal(await db.claim(id), null);
    assert.deepEqual(await db.pendingOutbox(), []);
  }
  now += 1;
  await db.recover();
  assert.deepEqual(await db.pendingOutbox(), [id]);
  const resumed = (await db.claim(id))!;
  assert.equal(resumed.result, 'answer');
  await db.fail(id, resumed.lease_token!, 'pending');
  now += 59_999;
  await db.recover();
  assert.equal(await db.claim(id), null);
  assert.deepEqual(await db.pendingOutbox(), []);
  now += 1;
  assert.ok(await db.claim(id));
});

test('stale jobs cannot keep running by acquiring a fresh lease', async t => {
  const { db, sqlite, admit } = setup(t);
  const id = await admit();
  const job = (await db.claim(id))!;
  sqlite.prepare('UPDATE jobs SET created_at = ? WHERE id = ?').run(Date.now() - 900_001, id);
  await db.recover();
  assert.equal((await db.getJob(id))!.status, 'failed');
  assert.equal(await db.saveResult(id, job.lease_token!, { text: 'late', inputTokens: 1, outputTokens: 1 }), false);
});

test('usage constraint failures roll back the saved result and both dialog turns', async t => {
  const { db, admit } = setup(t);
  const job = (await db.claim(await admit()))!;
  await assert.rejects(db.saveResult(job.id, job.lease_token!, { text: 'answer', inputTokens: -1, outputTokens: 1 }));
  assert.equal((await db.getJob(job.id))!.result, null);
  assert.deepEqual(await db.history(job.dialog_id), []);
  assert.deepEqual(await db.usage(10), { inputTokens: 0, outputTokens: 0, requests: 0, unknownUsage: 0 });
});

test('provider failures persist for durable delivery without fabricating history or usage', async t => {
  const { db, expire, admit } = setup(t);
  const job = (await db.claim(await admit()))!;
  assert.equal(await db.saveFailure(job.id, 'wrong-token', 'wrong'), false);
  assert.equal(await db.saveFailure(job.id, job.lease_token!, 'Provider temporarily unavailable.'), true);
  assert.equal(await db.saveFailure(job.id, job.lease_token!, 'overwrite'), false);
  assert.equal(await db.saveResult(job.id, job.lease_token!, { text: 'overwrite', inputTokens: 9, outputTokens: 9 }), false);
  assert.deepEqual(await db.history(job.dialog_id), []);
  assert.deepEqual(await db.lastRequest(job.dialog_id), { prompt: 'prompt-1' });
  assert.deepEqual(await db.usage(10), { inputTokens: 0, outputTokens: 0, requests: 0, unknownUsage: 0 });
  expire(job.id);
  await db.recover();
  const resumed = (await db.claim(job.id))!;
  assert.equal(resumed.result, 'Provider temporarily unavailable.');
  assert.equal(await db.startSend(job.id, resumed.lease_token!), true);
  assert.equal(await db.finishChunk(job.id, resumed.lease_token!, 1), true);
  await db.complete(job.id, resumed.lease_token!);
  assert.equal((await db.getJob(job.id))!.status, 'completed');
  const cancelled = (await db.claim(await admit(2)))!;
  await db.cancel(10);
  assert.equal(await db.saveFailure(cancelled.id, cancelled.lease_token!, 'cancelled'), false);
  await db.fail(cancelled.id, cancelled.lease_token!, 'cancelled');
  const expired = (await db.claim(await admit(3)))!;
  expire(expired.id);
  assert.equal(await db.saveFailure(expired.id, expired.lease_token!, 'expired'), false);
});
