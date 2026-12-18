import type { AIResult, ChatMessage, Job, DeliveryTarget } from './types.ts';

export interface User {
  id: number;
  dialog_id: string;
  model: string;
  mode: string;
  last_activity: number;
}

const LEASE_MS = 180_000;
const MAX_AGE_MS = 900_000;
const ACTIVE = "('pending', 'processing', 'result')";
const OWNED = "status IN ('processing', 'result') AND lease_token = ? AND lease_until > ?";

export class Database {
  private readonly db: D1Database;

  constructor(db: D1Database) { this.db = db; }

  private sql(query: string, ...values: unknown[]): D1PreparedStatement {
    return this.db.prepare(query).bind(...values);
  }

  async ensureUser(userId: number, model: string, scope?:string): Promise<User> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.db.batch([
      this.sql('INSERT OR IGNORE INTO users (id, dialog_id, model, last_activity) VALUES (?, ?, ?, ?)', userId, id, model, now),
      this.sql('INSERT OR IGNORE INTO dialogs (id, user_id, created_at) SELECT dialog_id, id, ? FROM users WHERE id = ?', now, userId),
    ]);
    const user=(await this.getUser(userId))!;
    if(!scope)return user;
    const contextId=crypto.randomUUID();
    await this.db.batch([
      this.sql('INSERT INTO dialogs (id,user_id,created_at) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM conversation_contexts WHERE scope=?)',contextId,userId,now,scope),
      this.sql('INSERT OR IGNORE INTO conversation_contexts (scope,user_id,dialog_id,last_activity) VALUES (?,?,?,?)',scope,userId,contextId,now),
    ]);
    const context=await this.sql('SELECT dialog_id,last_activity FROM conversation_contexts WHERE scope=? AND user_id=?',scope,userId).first<{dialog_id:string;last_activity:number}>();
    if(!context)throw new Error('Invalid context owner');
    return {...user,...context};
  }

  async getUser(userId: number): Promise<User | null> {
    return this.sql('SELECT * FROM users WHERE id = ?', userId).first<User>();
  }

  async newDialog(userId: number, scope?:string): Promise<string> {
    const id = crypto.randomUUID();
    const now = Date.now();
    const [insert] = await this.db.batch([
      this.sql('INSERT INTO dialogs (id, user_id, created_at) SELECT ?, id, ? FROM users WHERE id = ? RETURNING id', id, now, userId),
      scope?this.sql('UPDATE conversation_contexts SET dialog_id=?,last_activity=? WHERE scope=? AND user_id=?',id,now,scope,userId):this.sql('UPDATE users SET dialog_id = ?, last_activity = ? WHERE id = ?', id, now, userId),
    ]);
    if (!insert.results.length) throw new Error('User does not exist');
    return id;
  }

  async setMode(userId: number, mode: string): Promise<void> {
    await this.sql('UPDATE users SET mode = ?, last_activity = ? WHERE id = ?', mode, Date.now(), userId).run();
  }

  async setModel(userId: number, model: string): Promise<void> {
    await this.sql('UPDATE users SET model = ?, last_activity = ? WHERE id = ?', model, Date.now(), userId).run();
  }

  async admit(updateId: number, userId: number, chatId: number, prompt: string, model: string, mode: string, dialogId: string, idleBefore?: number, target?:DeliveryTarget, scope?:string): Promise<{ kind: 'accepted' | 'duplicate' | 'busy'; jobId?: string }> {
    const id = crypto.randomUUID();
    const rotatedDialogId = crypto.randomUUID();
    const now = Date.now();
    // The admission ID proves this transaction inserted the update. A duplicate
    // delivery cannot create a job, even after the original job is terminal.
    const [update, , , job] = await this.db.batch([
      this.sql('INSERT OR IGNORE INTO updates (update_id, admission_id, created_at) VALUES (?, ?, ?) RETURNING update_id', updateId, id, now),
      // Rotate only for the transaction that owns this update and can admit a
      // job. Check the current database dialog, rather than a caller snapshot.
      this.sql(`INSERT INTO dialogs (id, user_id, created_at)
        SELECT ?, ${scope?'u.user_id':'u.id'}, ? FROM ${scope?'conversation_contexts':'users'} u WHERE ${scope?'u.user_id = ? AND u.scope = ?':'u.id = ?'} AND u.last_activity < ?
          AND EXISTS (SELECT 1 FROM messages WHERE dialog_id = u.dialog_id)
          AND EXISTS (SELECT 1 FROM updates WHERE update_id = ? AND admission_id = ?)
           AND NOT EXISTS (SELECT 1 FROM jobs WHERE user_id = ? AND status IN ${ACTIVE})`, rotatedDialogId, now, userId, ...(scope?[scope]:[]), idleBefore ?? null, updateId, id,userId),
      this.sql(`UPDATE ${scope?'conversation_contexts':'users'} SET dialog_id = ? WHERE ${scope?'user_id = ? AND scope = ?':'id = ?'}
        AND EXISTS (SELECT 1 FROM dialogs WHERE id = ? AND user_id = ?)
        AND EXISTS (SELECT 1 FROM updates WHERE update_id = ? AND admission_id = ?)`, rotatedDialogId, userId,...(scope?[scope]:[]), rotatedDialogId, userId, updateId, id),
      this.sql(`INSERT INTO jobs (id, update_id, user_id, chat_id, prompt, model, mode, dialog_id, status, created_at, delivery_target,context_scope)
        SELECT ?, ?, ?, ?, ?, ?, ?, (SELECT dialog_id FROM ${scope?'conversation_contexts WHERE user_id = ? AND scope = ?':'users WHERE id = ?'}), 'pending', ?, ?,?
        WHERE EXISTS (SELECT 1 FROM updates WHERE update_id = ? AND admission_id = ?)
          AND NOT EXISTS (SELECT 1 FROM jobs WHERE user_id = ? AND status IN ${ACTIVE})
        RETURNING id`, id, updateId, userId, chatId, prompt, model, mode, userId,...(scope?[scope]:[]), now, target?JSON.stringify(target):null,scope??null, updateId, id, userId),
      this.sql('INSERT INTO outbox (job_id, created_at) SELECT id, ? FROM jobs WHERE id = ?', now, id),
      this.sql('UPDATE users SET last_activity = ? WHERE id = ? AND EXISTS (SELECT 1 FROM updates WHERE admission_id = ?)', now, userId, id),
      this.sql('UPDATE conversation_contexts SET last_activity=? WHERE scope=? AND user_id=? AND EXISTS (SELECT 1 FROM updates WHERE admission_id=?)',now,scope??null,userId,id),
      // A newly inserted update that created no job was rejected as busy; mark
      // it as a pending direct reply so Telegram retry can resend it.
      this.sql(`UPDATE updates SET reply_state = 'pending'
        WHERE update_id = ? AND admission_id = ? AND reply_state IS NULL
          AND NOT EXISTS (SELECT 1 FROM jobs WHERE update_id = ?)`, updateId, id, updateId),
    ]);
    if (!update.results.length) {
      const existingId = await this.sql('SELECT id FROM jobs WHERE update_id = ?', updateId).first<string>('id');
      return existingId ? { kind: 'duplicate', jobId: existingId } : { kind: 'duplicate' };
    }
    return job.results.length ? { kind: 'accepted', jobId: id } : { kind: 'busy' };
  }

  async hasUpdate(updateId: number): Promise<boolean> {
    return (await this.sql('SELECT 1 FROM updates WHERE update_id = ?', updateId).first()) !== null;
  }

  async recordUpdate(updateId: number): Promise<boolean> {
    const result = await this.sql('INSERT OR IGNORE INTO updates (update_id, created_at) VALUES (?, ?) RETURNING update_id', updateId, Date.now()).all();
    return result.results.length > 0;
  }

  async claimReply(updateId: number): Promise<{ text: string | null } | null> {
    const inserted = await this.sql(
      "INSERT OR IGNORE INTO updates (update_id, created_at, reply_state) VALUES (?, ?, 'pending') RETURNING update_id",
      updateId, Date.now(),
    ).all();
    if (inserted.results.length) return { text: null };
    return this.sql(
      "SELECT reply_text AS text FROM updates WHERE update_id = ? AND reply_state = 'pending'",
      updateId,
    ).first<{ text: string | null }>();
  }

  async setReplyText(updateId: number, text: string): Promise<void> {
    await this.sql("UPDATE updates SET reply_text = ? WHERE update_id = ? AND reply_state = 'pending'", text, updateId).run();
  }

  async finishReply(updateId: number): Promise<void> {
    await this.sql("UPDATE updates SET reply_state = 'sent' WHERE update_id = ? AND reply_state = 'pending'", updateId).run();
  }

  async cancel(userId: number): Promise<boolean> {
    const result = await this.sql(`UPDATE jobs SET cancel_requested = 1,
      status = CASE WHEN status = 'pending' THEN 'cancelled' ELSE status END
      WHERE user_id = ? AND status IN ${ACTIVE} RETURNING id`, userId).all();
    return result.results.length > 0;
  }
  async cancelDraft(chatId:number,draftId:number,threadId?:number):Promise<boolean> {
    const result=await this.sql(`UPDATE jobs SET cancel_requested=1,status=CASE WHEN status='pending' THEN 'cancelled' ELSE status END
      WHERE user_id=? AND chat_id=? AND update_id=? AND status IN ${ACTIVE}
      AND COALESCE(json_extract(delivery_target,'$.message_thread_id'),0)=? RETURNING id`,chatId,chatId,draftId-1,threadId??0).all();
    return result.results.length>0;
  }

  async history(dialogId: string): Promise<ChatMessage[]> {
    const result = await this.sql(`SELECT role, content FROM
      (SELECT id, role, content FROM messages WHERE dialog_id = ? ORDER BY id DESC LIMIT 20)
      ORDER BY id`, dialogId).all<ChatMessage>();
    return result.results;
  }

  async lastPrompt(dialogId: string): Promise<string | null> {
    // A provider failure still leaves a prompt that /retry can regenerate, even
    // though it correctly contributes no completed turns to chat history.
    return this.sql('SELECT prompt FROM jobs WHERE dialog_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1', dialogId).first<string>('prompt');
  }

  async lastRequest(dialogId:string):Promise<{prompt:string}|null> {
    return this.sql('SELECT prompt FROM jobs WHERE dialog_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1',dialogId).first();
  }

  async pendingOutbox(): Promise<string[]> {
    const result = await this.sql(`SELECT o.job_id FROM outbox o JOIN jobs j ON j.id = o.job_id
      WHERE o.published_at IS NULL AND j.status = 'pending' AND j.next_attempt_at <= ?
      ORDER BY o.created_at, o.job_id`, Date.now()).all<{ job_id: string }>();
    return result.results.map(row => row.job_id);
  }

  async published(jobId: string): Promise<void> {
    await this.sql('UPDATE outbox SET published_at = ? WHERE job_id = ?', Date.now(), jobId).run();
  }

  async claim(jobId: string): Promise<Job | null> {
    const now = Date.now();
    // Attempts count generation attempts. Persisted answers may resume delivery
    // without consuming a fourth generation attempt; the overall age is bounded.
    return this.sql(`UPDATE jobs SET status = 'processing', lease_token = ?, lease_until = ?,
      attempts = attempts + CASE WHEN result IS NULL THEN 1 ELSE 0 END
      WHERE id = ? AND status = 'pending' AND cancel_requested = 0
        AND (attempts < 3 OR result IS NOT NULL) AND created_at > ? AND next_attempt_at <= ?
      RETURNING *`, crypto.randomUUID(), now + LEASE_MS, jobId, now - MAX_AGE_MS, now).first<Job>();
  }

  async getJob(jobId: string): Promise<Job | null> {
    return this.sql('SELECT * FROM jobs WHERE id = ?', jobId).first<Job>();
  }

  async saveResult(jobId: string, token: string, result: AIResult): Promise<boolean> {
    const now = Date.now();
    const saved = "id = ? AND status = 'result' AND result_is_error = 0 AND lease_token = ? AND lease_until > ? AND cancel_requested = 0";
    const [updated] = await this.db.batch([
      this.sql(`UPDATE jobs SET result = ?, status = 'result'
        WHERE id = ? AND ${OWNED} AND status = 'processing' AND result IS NULL AND cancel_requested = 0 RETURNING id`, result.text, jobId, token, now),
      this.sql(`INSERT INTO usage (job_id, user_id, input_tokens, output_tokens, created_at)
        SELECT id, user_id, ?, ?, ? FROM jobs WHERE ${saved}
        ON CONFLICT(job_id) DO NOTHING`, result.inputTokens, result.outputTokens, now, jobId, token, now),
      this.sql(`INSERT INTO messages (job_id, dialog_id, role, content, created_at)
        SELECT id, dialog_id, 'user', prompt, ? FROM jobs WHERE ${saved}
        UNION ALL SELECT id, dialog_id, 'assistant', result, ? FROM jobs WHERE ${saved}
        ON CONFLICT(job_id, role) DO NOTHING`, now, jobId, token, now, now, jobId, token, now),
    ]);
    return updated.results.length > 0;
  }

  async saveFailure(jobId: string, token: string, text: string): Promise<boolean> {
    const result = await this.sql(`UPDATE jobs SET result = ?, result_is_error = 1, status = 'result'
      WHERE id = ? AND ${OWNED} AND status = 'processing' AND result IS NULL
        AND cancel_requested = 0 RETURNING id`, text, jobId, token, Date.now()).all();
    return result.results.length > 0;
  }

  async startSend(jobId: string, token: string): Promise<boolean> {
    const result = await this.sql(`UPDATE jobs SET sending = 1 WHERE id = ? AND ${OWNED}
      AND result IS NOT NULL AND cancel_requested = 0 AND sending = 0 RETURNING id`, jobId, token, Date.now()).all();
    return result.results.length > 0;
  }

  async saveDelivery(jobId:string,token:string,payload:string):Promise<boolean> {
    const result=await this.sql(`UPDATE jobs SET delivery_plan = ? WHERE id = ? AND ${OWNED}
      AND result IS NOT NULL AND delivery_plan IS NULL AND sending = 0 AND cancel_requested = 0 RETURNING id`,payload,jobId,token,Date.now()).all();
    return result.results.length>0;
  }

  // Only call following a definite API rejection: no message was accepted.
  async replaceRejectedDelivery(jobId:string,token:string,payload:string):Promise<boolean> {
    const result=await this.sql(`UPDATE jobs SET delivery_plan = ?, sending = 0 WHERE id = ? AND ${OWNED}
      AND sending = 1 RETURNING id`,payload,jobId,token,Date.now()).all();
    return result.results.length>0;
  }

  async finishChunk(jobId: string, token: string, index: number, payload?:string): Promise<boolean> {
    const result = await this.sql(`UPDATE jobs SET sent_chunks = ?, sending = 0, delivery_plan = COALESCE(?, delivery_plan)
      WHERE id = ? AND ${OWNED} AND sending = 1 AND sent_chunks + 1 = ? RETURNING id`, index, payload??null, jobId, token, Date.now(), index).all();
    return result.results.length > 0;
  }

  async complete(jobId: string, token: string): Promise<void> {
    await this.sql(`UPDATE jobs SET status = CASE WHEN cancel_requested = 1 THEN 'cancelled' ELSE 'completed' END,
      lease_token = NULL, lease_until = NULL WHERE id = ? AND ${OWNED}
      AND result IS NOT NULL AND sending = 0`, jobId, token, Date.now()).run();
  }

  async fail(jobId: string, token: string, status: 'pending' | 'failed' | 'cancelled' | 'uncertain', delaySeconds = 60): Promise<void> {
    const now = Date.now();
    const nextAttempt = now + (Number.isFinite(delaySeconds) ? Math.max(0, delaySeconds) : 60) * 1000;
    await this.db.batch([
      this.sql(`UPDATE jobs SET status = CASE
        WHEN sending = 1 AND ? <> 'pending' THEN 'uncertain'
        WHEN cancel_requested = 1 THEN 'cancelled'
        WHEN ? = 'pending' AND (created_at <= ? OR (result IS NULL AND attempts >= 3)) THEN 'failed'
        ELSE ? END, lease_token = NULL, lease_until = NULL,
        sending = CASE WHEN ? = 'pending' THEN 0 ELSE sending END,
        next_attempt_at = CASE WHEN ? = 'pending' THEN ? ELSE next_attempt_at END
        WHERE id = ? AND ${OWNED}`, status, status, now - MAX_AGE_MS, status, status, status, nextAttempt, jobId, token, now),
      this.sql(`INSERT INTO outbox (job_id, created_at, published_at)
        SELECT id, ?, NULL FROM jobs WHERE id = ? AND status = 'pending'
        ON CONFLICT(job_id) DO UPDATE SET published_at = NULL`, now, jobId),
    ]);
  }

  async recover(): Promise<void> {
    const now = Date.now();
    await this.db.batch([
      this.sql(`UPDATE jobs SET status = CASE
        WHEN sending = 1 THEN 'uncertain'
        WHEN cancel_requested = 1 THEN 'cancelled'
        WHEN created_at <= ? THEN 'failed'
        WHEN result IS NOT NULL THEN 'pending'
        WHEN attempts >= 3 THEN 'failed'
        ELSE 'pending' END, lease_token = NULL, lease_until = NULL
        WHERE status IN ${ACTIVE} AND
          (status = 'pending' OR lease_until IS NULL OR lease_until <= ? OR created_at <= ?)`, now - MAX_AGE_MS, now, now - MAX_AGE_MS),
      // Re-publication is safe: claim fences duplicate queue deliveries. This
      // also repairs publication that succeeded just before a process crashed.
      this.sql(`INSERT INTO outbox (job_id, created_at, published_at)
        SELECT id, ?, NULL FROM jobs WHERE status = 'pending' AND next_attempt_at <= ?
        ON CONFLICT(job_id) DO UPDATE SET published_at = NULL`, now, now),
    ]);
  }

  async usage(userId: number): Promise<{ inputTokens: number; outputTokens: number; requests: number; unknownUsage: number }> {
    return (await this.sql(`SELECT COALESCE(SUM(input_tokens), 0) AS inputTokens,
      COALESCE(SUM(output_tokens), 0) AS outputTokens, COUNT(*) AS requests,
      COALESCE(SUM(CASE WHEN input_tokens IS NULL OR output_tokens IS NULL THEN 1 ELSE 0 END), 0) AS unknownUsage
      FROM usage WHERE user_id = ?`, userId).first<{ inputTokens: number; outputTokens: number; requests: number; unknownUsage: number }>())!;
  }
}
