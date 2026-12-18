import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consumeJob, publishPending } from '../src/jobs.ts';
import worker from '../src/index.ts';
import type { Env, Job } from '../src/types.ts';
import type { Database } from '../src/database.ts';
import type { Telegram } from '../src/telegram.ts';
import { TelegramError } from '../src/telegram.ts';
import { AIError } from '../src/ai.ts';

const base: Job = { id:'j', update_id:1,user_id:2,chat_id:3,dialog_id:'d',model:'deepseek-v4.1-flash',mode:'assistant',prompt:'hello',status:'processing',result:null,attempts:1,lease_token:'lease',lease_until:Date.now()+180000,created_at:Date.now(),cancel_requested:0,sent_chunks:0,sending:0 };
function fixture(overrides: Partial<Job> = {}) {
  const job={...base,...overrides}; const states:string[]=[]; let generations=0; let sends=0;
  const db={
    claim:async()=>job, getJob:async()=>job,history:async()=>[],
    saveResult:async(_id:string,_token:string,result:{text:string})=>{job.result=result.text;return true},
    saveFailure:async(_id:string,_token:string,text:string)=>{job.result=text;return true},
    saveDelivery:async(_id:string,_token:string,payload:string)=>{job.delivery_plan=payload;return true},
    replaceRejectedDelivery:async(_id:string,_token:string,payload:string)=>{job.delivery_plan=payload;job.sending=0;return true},
    startSend:async()=>{job.sending=1;return true},
    finishChunk:async(_id:string,_token:string,n:number,payload?:string)=>{job.sent_chunks=n;job.sending=0;if(payload)job.delivery_plan=payload;return true},
    complete:async()=>{states.push('completed')},
    fail:async(_id:string,_token:string,status:string)=>{states.push(status)},
  } as unknown as Database;
  const tg={send:async()=>{sends++;return 123},sendFormatted:async()=>tg.send(3,''),sendRich:async()=>tg.send(3,'')} as unknown as Telegram;
  const generate=async()=>{generations++;return {text:'answer',inputTokens:1,outputTokens:1}};
  return {job,db,tg,generate,states,counts:()=>({generations,sends})};
}
test('typing and draft failures cannot prevent generation or change frozen reply target',async()=>{
 const target={message_thread_id:7,reply_parameters:{message_id:9,allow_sending_without_reply:true}};
 const f=fixture({chat_id:2,delivery_target:JSON.stringify(target)});const methods:string[]=[];
 f.tg.call=async(method:any)=>{methods.push(method);throw new Error('preview unavailable');};
 f.tg.sendFormatted=async(chat,_payload,destination)=>{assert.equal(chat,2);assert.deepEqual(destination,target);return 10;};
 await consumeJob({TELEGRAM_DRAFT_PREVIEW:'true'} as Env,'j',f.db,f.tg,f.generate);
 assert.deepEqual(methods,['sendChatAction','sendMessageDraft']);assert.deepEqual(f.states,['completed']);
});
test('legacy artist job generates as Comet with Indonesian romaji and retains user input',async()=>{
  const f=fixture({mode:'artist'});
  await consumeJob({} as Env,'j',f.db,f.tg,async(_env,messages)=>{
    assert.equal(messages[0].role,'system');
    assert.match(messages[0].content,/Super Idol ☆ Comet-chan/);
    assert.match(messages[0].content,/kawaii.*kitaa.*gomen/);
    assert.match(messages[0].content,/Indonesia/);
    assert.equal(messages.at(-1)?.content,'hello');
    return {text:'Kitaa! Berhasil~',inputTokens:1,outputTokens:1};
  });
  assert.deepEqual(f.states,['completed']);
});
test('format rejection persists fallback before sending and freezes acknowledged payload',async()=>{
  const f=fixture({result:'**hello**'});const events:string[]=[];
  f.tg.sendRich=async()=>{events.push('rich');assert.ok(f.job.delivery_plan);throw new TelegramError('format',false,false,undefined,true)};
  f.db.replaceRejectedDelivery=async(_id,_token,payload)=>{events.push('persist');f.job.delivery_plan=payload;f.job.sending=0;return true};
  f.tg.sendFormatted=async(_chat,payload)=>{events.push('entities');assert.equal(payload.text.trim(),'hello');return 42};
  await consumeJob({TELEGRAM_RICH_MESSAGES:'true'} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(events,['rich','persist','entities']);assert.deepEqual(f.states,['completed']);
  assert.match(f.job.delivery_plan!,/42/);assert.equal(f.job.result,'**hello**');
});
test('unknown rich send outcome never falls back',async()=>{
  const f=fixture({result:'**hello**'});
  f.tg.sendRich=async()=>{throw new TelegramError('network',true,true)};
  await consumeJob({TELEGRAM_RICH_MESSAGES:'true'} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(f.states,['uncertain']);assert.equal(f.counts().sends,0);
});
test('legacy partial answers retain original plain chunk boundaries',async()=>{
  const f=fixture({result:'x'.repeat(4096)+'**tail**',sent_chunks:1});const sent:string[]=[];
  f.tg.send=async(_chat,text)=>{sent.push(text);return 7};
  f.tg.sendFormatted=async()=>{assert.fail('legacy payload reformatted')};
  await consumeJob({TELEGRAM_RICH_MESSAGES:'true'} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(sent,['**tail**']);assert.equal(f.job.sent_chunks,2);
});
test('persisted payload resumes after acknowledged part without changing renderer or transport',async()=>{
  const delivery_plan=JSON.stringify({version:1,parts:[{method:'plain',payload:'already sent',fallback:[],messageId:4},{method:'plain',payload:'frozen tail',fallback:[]}]});
  const f=fixture({result:'different **raw** text',sent_chunks:1,delivery_plan});const sent:string[]=[];
  f.tg.send=async(_chat,text)=>{sent.push(text);return 8};
  f.db.saveDelivery=async()=>{assert.fail('persisted payload replaced')};
  await consumeJob({TELEGRAM_RICH_MESSAGES:'true'} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(sent,['frozen tail']);assert.equal(f.counts().generations,0);
  assert.equal(JSON.parse(f.job.delivery_plan!).parts[0].messageId,4);
});
test('worker refuses unauthenticated webhook before touching storage',async()=>{
  const env={TELEGRAM_WEBHOOK_SECRET:'expected'} as Env;
  assert.equal((await worker.fetch(new Request('https://bot/telegram/webhook',{method:'POST',body:'{}'}),env)).status,403);
  assert.equal((await worker.fetch(new Request('https://bot/telegram/webhook'),env)).status,405);
});
test('terminal provider failure sends a persisted readable error without fake usage',async()=>{
  const f=fixture();
  await consumeJob({} as Env,'j',f.db,f.tg,async()=>{throw new AIError('quota rejected',false)});
  assert.match(f.job.result!,/gagal/i);assert.equal(f.counts().sends,1);
});
test('malformed update rejected before admission',async()=>{
  const env={TELEGRAM_WEBHOOK_SECRET:'secret'} as Env;
  for(const body of ['{','{}','{"update_id":1,"message":{"chat":null}}','{"update_id":1,"message":0}','{"update_id":1,"message":{"message_id":1,"chat":{"id":1,"type":"private"},"voice":{}}}']) {
    const r=await worker.fetch(new Request('https://bot/telegram/webhook',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':'secret'},body}),env);
    assert.equal(r.status,400);
  }
});
test('persisted AI result resumes without regenerating',async()=>{
  const f=fixture({result:'saved answer'});
  await consumeJob({} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(f.counts(),{generations:0,sends:1});assert.deepEqual(f.states,['completed']);
});
test('consumer ignores legacy reasoning flags and calls generation with four arguments',async()=>{
  const f=fixture({...({reasoning:1} as Record<string,unknown>)} as Partial<Job>);
  await consumeJob({} as Env,'j',f.db,f.tg,async(_env,_messages,_signal,model,...extra: unknown[])=>{
    assert.equal(model,'deepseek-v4.1-flash');
    assert.equal(extra.length,0);
    return {text:'final',inputTokens:1,outputTokens:1};
  });
  assert.deepEqual(f.states,['completed']);
});
test('cancelled job never calls provider',async()=>{
  const f=fixture({cancel_requested:1});await consumeJob({} as Env,'j',f.db,f.tg,f.generate);
  assert.deepEqual(f.counts(),{generations:0,sends:0});assert.deepEqual(f.states,['cancelled']);
});
test('cancellation between delivery checks and send claim releases job',async()=>{
  const f=fixture({result:'saved'});
  f.db.startSend=async()=>false;
  await consumeJob({} as Env,'j',f.db,f.tg,f.generate);
  assert.equal(f.counts().sends,0);assert.deepEqual(f.states,['cancelled']);
});
test('interrupted send is marked uncertain without replay',async()=>{
  const f=fixture({result:'saved',sending:1});await consumeJob({} as Env,'j',f.db,f.tg,f.generate);
  assert.equal(f.counts().sends,0);assert.deepEqual(f.states,['uncertain']);
});
test('outbox queue failure is visible and remains unpublished',async()=>{
  let published=false;
  const db={pendingOutbox:async()=>['j'],published:async()=>{published=true}} as unknown as Database;
  const env={JOBS:{send:async()=>{throw Error('offline')}}} as unknown as Env;
  await assert.rejects(publishPending(env,db)); assert.equal(published,false);
});
test('429 keeps durable answer and honors retry_after without marking uncertain',async()=>{
  const f=fixture({result:'saved',attempts:3});
  f.tg.send=async()=>{throw new TelegramError('rate limited',true,false,120)};
  await assert.rejects(consumeJob({} as Env,'j',f.db,f.tg,f.generate),(error:unknown)=>{
    assert.equal((error as {delaySeconds:number}).delaySeconds,120);return true;
  });
  assert.deepEqual(f.states,['pending']);assert.equal(f.counts().generations,0);
});
test('provider cooldown is persisted and used for queue retry',async()=>{
  const f=fixture();let delay=0;
  f.db.fail=async(_id,_token,status,seconds)=>{f.states.push(status);delay=seconds!};
  const error=Object.assign(new AIError('rate limited',true),{retryAfter:300});
  await assert.rejects(consumeJob({} as Env,'j',f.db,f.tg,async()=>{throw error}),e=>{
    assert.equal((e as {delaySeconds:number}).delaySeconds,300);return true;
  });
  assert.equal(delay,300);assert.deepEqual(f.states,['pending']);
});
