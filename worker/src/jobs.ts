import { Database } from './database.ts';
import { Telegram, TelegramError, splitText } from './telegram.ts';
import { generate, AIError } from './ai.ts';
import modes from './config/modes.json' with { type: 'json' };
import type { Env } from './types.ts';

export class RetryJobError extends Error {
  readonly delaySeconds: number;
  constructor(delaySeconds = 60) {
    super('Job retry required');
    this.delaySeconds=Math.min(43200,Math.max(60,delaySeconds));
  }
}

export async function publishPending(env: Env, db = new Database(env.DB)): Promise<void> {
  for (const jobId of await db.pendingOutbox()) {
    await env.JOBS.send({ jobId });
    await db.published(jobId);
  }
}

export async function consumeJob(env: Env, jobId: string, db = new Database(env.DB), tg = new Telegram(env), generator = generate): Promise<void> {
  const job = await db.claim(jobId);
  if (!job?.lease_token) return;
  const token = job.lease_token;
  let outbound = false;
  try {
    if (job.sending) { await db.fail(jobId, token, 'uncertain'); return; }
    if (job.cancel_requested) { await db.fail(jobId, token, 'cancelled'); return; }
    let result = job.result;
    if (result === null) {
      const mode = (modes as Record<string, { prompt_start?: string }>)[job.mode];
      try {
        const answer = await generator(env, [
          {role:'system',content: mode?.prompt_start || 'You are a helpful assistant.'},
          ...await db.history(job.dialog_id),
          {role:'user',content:job.prompt},
        ], undefined, job.model);
        if ((await db.getJob(jobId))?.cancel_requested) { await db.fail(jobId,token,'cancelled');return; }
        if (!await db.saveResult(jobId, token, answer)) return;
        result = answer.text;
      } catch (error) {
        if (!(error instanceof AIError) || (error.retryable && job.attempts<3)) throw error;
        result='Permintaan AI gagal. Coba lagi dengan /retry; periksa ketersediaan model atau kuota bila masalah berlanjut.';
        if (!await db.saveFailure(jobId,token,result)) return;
      }
    }
    const chunks = splitText(result);
    for (let index=job.sent_chunks; index<chunks.length; index++) {
      if ((await db.getJob(jobId))?.cancel_requested) { await db.fail(jobId,token,'cancelled');return; }
      if (!await db.startSend(jobId,token)) {await db.fail(jobId,token,'cancelled');return;}
      outbound = true;
      await tg.send(job.chat_id,chunks[index]);
      if (!await db.finishChunk(jobId,token,index+1)) return;
      outbound = false;
    }
    await db.complete(jobId,token);
  } catch (error) {
    // A send may have succeeded even if its acknowledgement was lost.
    const uncertain = outbound && (!(error instanceof TelegramError) || error.uncertain);
    const current = await db.getJob(jobId);
    const retryable = error instanceof AIError ? error.retryable : error instanceof TelegramError ? error.retryable : true;
    const status = uncertain ? 'uncertain' : current?.cancel_requested ? 'cancelled' : retryable && (current?.result != null || job.attempts<3) ? 'pending' : 'failed';
    const retryDelay=error instanceof TelegramError || error instanceof AIError ? Math.max(60,error.retryAfter ?? 60) : 60;
    await db.fail(jobId,token,status,retryDelay);
    console.warn(JSON.stringify({jobId,stage:'consume',status,error:error instanceof TelegramError?'telegram':error instanceof AIError?'provider':'internal'}));
    if (status==='pending') throw new RetryJobError(retryDelay);
  }
}
