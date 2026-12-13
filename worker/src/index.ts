import type { Env } from './types.ts';
import { Database } from './database.ts';
import { Telegram } from './telegram.ts';
import { handleUpdate } from './handlers.ts';
import { consumeJob, publishPending, RetryJobError } from './jobs.ts';
import {validUpdate as validEnvelope} from './routing.ts';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path=new URL(request.url).pathname;
    if (path==='/health' && request.method==='GET') return Response.json({ok:true});
    if (path!=='/telegram/webhook') return new Response('Not found',{status:404});
    if (request.method!=='POST') return new Response('Method not allowed',{status:405,headers:{Allow:'POST'}});
    if (!env.TELEGRAM_WEBHOOK_SECRET || request.headers.get('X-Telegram-Bot-Api-Secret-Token')!==env.TELEGRAM_WEBHOOK_SECRET) return new Response('Forbidden',{status:403});
    if (Number(request.headers.get('content-length'))>262144) return new Response('Too large',{status:413});
    let update: unknown;
    try { const text=await request.text();if(text.length>262144)return new Response('Too large',{status:413});update=JSON.parse(text); }
    catch { return new Response('Invalid JSON',{status:400}); }
    if (!validEnvelope(update)) return new Response('Invalid update',{status:400});
    try {
      const db=new Database(env.DB);
      const jobId=await handleUpdate(env,update,db,new Telegram(env));
      if (jobId) {
        await env.JOBS.send({jobId});
        await db.published(jobId);
      }
      return new Response('OK');
    } catch {
      console.warn(JSON.stringify({updateId:update.update_id,stage:'webhook',error:'retry_required'}));
      return new Response('Retry later',{status:503});
    }
  },
  async queue(batch: MessageBatch<{jobId:string}>, env: Env): Promise<void> {
    // Serial within a batch; D1 also enforces claims across independent consumers.
    for (const message of batch.messages) {
      if (!message.body || typeof message.body.jobId!=='string') {message.ack();continue;}
      try {await consumeJob(env,message.body.jobId);message.ack();}
      catch (error) {message.retry({delaySeconds:error instanceof RetryJobError ? error.delaySeconds : 60});}
    }
  },
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const db=new Database(env.DB);
    await db.recover();
    await publishPending(env,db);
  },
};
