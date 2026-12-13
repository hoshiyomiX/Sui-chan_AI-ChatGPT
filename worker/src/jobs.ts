import { Database } from './database.ts';
import { Telegram, TelegramError } from './telegram.ts';
import { planDelivery, type DeliveryPlan } from './delivery.ts';
import type { TextPayload } from './formatting.ts';
import { generate, AIError } from './ai.ts';
import { SYSTEM_PROMPT } from './persona.ts';
import type { Env, DeliveryTarget } from './types.ts';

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
  const target:DeliveryTarget=job.delivery_target?JSON.parse(job.delivery_target):{};
  let outbound = false;
  try {
    if (job.sending) { await db.fail(jobId, token, 'uncertain'); return; }
    if (job.cancel_requested) { await db.fail(jobId, token, 'cancelled'); return; }
    let result = job.result;
    if (result === null) {
      // Ephemeral hints are best-effort and never participate in final-send state.
      if(typeof tg.call==='function') {
        await tg.call('sendChatAction',{chat_id:job.chat_id,action:'typing',...(target.message_thread_id?{message_thread_id:target.message_thread_id}:{})}).catch(()=>{});
        if(env.TELEGRAM_DRAFT_PREVIEW==='true'&&job.chat_id===job.user_id&&!target.direct_messages_topic_id)
          await tg.call('sendMessageDraft',{chat_id:job.chat_id,draft_id:job.update_id+1,text:'',can_stop:true,...(target.message_thread_id?{message_thread_id:target.message_thread_id}:{})}).catch(()=>{});
      }
      try {
        const answer = await generator(env, [
          {role:'system',content: SYSTEM_PROMPT},
          ...await db.history(job.dialog_id),
          {role:'user',content:job.prompt},
        ], undefined, job.model, job.reasoning===1);
        if ((await db.getJob(jobId))?.cancel_requested) { await db.fail(jobId,token,'cancelled');return; }
        if (!await db.saveResult(jobId, token, answer)) return;
        result = answer.text;
      } catch (error) {
        if (!(error instanceof AIError) || (error.retryable && job.attempts<3)) throw error;
        result='Aku gagal menyiapkan jawabannya. Kamu bisa coba lagi lewat /retry, ya. Kalau masih gagal, ketersediaan model atau kuota penyedia perlu dicek.';
        if (!await db.saveFailure(jobId,token,result)) return;
      }
    }
    const plan: DeliveryPlan = job.delivery_plan ? JSON.parse(job.delivery_plan) : planDelivery(result,env.TELEGRAM_RICH_MESSAGES==='true',job.sent_chunks>0);
    if (plan.version!==1 || !Array.isArray(plan.parts)) throw new Error('Unknown delivery plan');
    if (!job.delivery_plan && !await db.saveDelivery(jobId,token,JSON.stringify(plan))) return;
    for (let index=job.sent_chunks; index<plan.parts.length; index++) {
      if ((await db.getJob(jobId))?.cancel_requested) { await db.fail(jobId,token,'cancelled');return; }
      if (!await db.startSend(jobId,token)) {await db.fail(jobId,token,'cancelled');return;}
      outbound = true;
      const part=plan.parts[index];
      let messageId: number;
      try {
        messageId=part.method==='rich' ? await tg.sendRich(job.chat_id,part.payload as string,target)
          : part.method==='entities' ? await tg.sendFormatted(job.chat_id,part.payload as TextPayload,target)
          : await tg.send(job.chat_id,part.payload as string,undefined,target);
      } catch(error) {
        if (!(error instanceof TelegramError) || !error.formatRejected || !part.fallback.length) throw error;
        plan.parts.splice(index,1,...part.fallback);
        if (!await db.replaceRejectedDelivery(jobId,token,JSON.stringify(plan))) return;
        outbound=false;
        index--;
        continue;
      }
      part.messageId=messageId;
      if (!await db.finishChunk(jobId,token,index+1,JSON.stringify(plan))) return;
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
