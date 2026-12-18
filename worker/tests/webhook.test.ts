import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.ts';
import { Database } from '../src/database.ts';
import { consumeJob } from '../src/jobs.ts';
import { TelegramError, type Telegram } from '../src/telegram.ts';
import type { Env } from '../src/types.ts';

function d1(sql:DatabaseSync):D1Database {
  function statement(query:string,values:unknown[]=[]):D1PreparedStatement {
    const run=()=>{
      if (/\bRETURNING\b/i.test(query)) return {success:true,meta:{},results:sql.prepare(query).all(...values as [])};
      const r=sql.prepare(query).run(...values as []);return {success:true,meta:{changes:Number(r.changes)},results:[]};
    };
    return {
      bind:(...args:unknown[])=>statement(query,args),run:async()=>run(),
      first:async(column?:string)=>{const r=sql.prepare(query).get(...values as []);return r ? column?r[column]:r : null},
      all:async()=>({success:true,results:sql.prepare(query).all(...values as []).map(row=>({...row})),meta:{}}),
    } as unknown as D1PreparedStatement;
  }
  return {prepare:statement,batch:async(statements:D1PreparedStatement[])=>{
    sql.exec('BEGIN');try{const results=[];for(const s of statements)results.push(await s.run());sql.exec('COMMIT');return results;}
    catch(e){sql.exec('ROLLBACK');throw e;}
  }} as unknown as D1Database;
}
test('webhook publication failure, duplicate retry, queue completion and permanent history',async()=>{
  const sql=new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0002_reasoning.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0003_delivery.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0004_contexts.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0005_command_replies.sql',import.meta.url),'utf8'));
  const published:string[]=[];let offline=true;let sends=0;let completions=0;
  const env={DB:d1(sql),JOBS:{send:async(body:{jobId:string})=>{if(offline)throw Error('queue offline');published.push(body.jobId)}},TELEGRAM_WEBHOOK_SECRET:'secret',TELEGRAM_BOT_TOKEN:'test-token',TELEGRAM_BOT_ID:'99',TELEGRAM_BOT_USERNAME:'bot',DEFAULT_MODEL:'deepseek-v4.1-flash-1017',OPENAI_BASE_URL:'https://provider.test/v1',OPENAI_API_KEY:'test-key'} as unknown as Env;
  const request=()=>new Request('https://bot/telegram/webhook',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':'secret'},body:JSON.stringify({update_id:1,message:{message_id:1,from:{id:2},chat:{id:2,type:'private'},text:'hi'}})});
  const original=globalThis.fetch;
  globalThis.fetch=async(input,init)=>{
    if(String(input).includes('provider.test')) {completions++;return Response.json({choices:[{message:{content:'hello'}}],usage:{prompt_tokens:2,completion_tokens:1}})}
    if(String(input).endsWith('/sendChatAction'))return Response.json({ok:true,result:true});
    sends++;assert.equal(JSON.parse(String(init?.body)).text.trim(),'hello');return Response.json({ok:true,result:{message_id:10}});
  };
  try {
    assert.equal((await worker.fetch(request(),env)).status,503);
    offline=false;
    assert.equal((await worker.fetch(request(),env)).status,200);
    assert.equal(published.length,1);
    const message={body:{jobId:published[0]},ack(){},retry(){assert.fail('unexpected retry')}};
    await worker.queue({messages:[message]} as unknown as MessageBatch<{jobId:string}>,env);
    await worker.queue({messages:[message]} as unknown as MessageBatch<{jobId:string}>,env);
    assert.equal(completions,1);assert.equal(sends,1);
    const db=new Database(env.DB);const user=await db.ensureUser(2,env.DEFAULT_MODEL,'2:2:chat:0');
    assert.deepEqual(await db.history(user!.dialog_id),[{role:'user',content:'hi'},{role:'assistant',content:'hello'}]);
    assert.equal((await db.usage(2)).inputTokens,2);
  } finally {globalThis.fetch=original;sql.close();}
});
test('third successful generation survives Telegram throttling and resumes the saved answer',async()=>{
  const sql=new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0002_reasoning.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0003_delivery.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0004_contexts.sql',import.meta.url),'utf8'));
  sql.exec(readFileSync(new URL('../migrations/0005_command_replies.sql',import.meta.url),'utf8'));
  try {
    const db=new Database(d1(sql));const user=await db.ensureUser(2,'model');
    const admitted=await db.admit(1,2,2,'hello','model','assistant',user.dialog_id);
    const id=admitted.jobId!;
    sql.prepare('UPDATE jobs SET attempts=2 WHERE id=?').run(id);
    let limited=true,generations=0;
    const tg={sendFormatted:async()=>{if(limited)throw new TelegramError('throttled',true,false,120);return 10}} as unknown as Telegram;
    const generator=async()=>{generations++;return {text:'answer',inputTokens:2,outputTokens:1}};
    await assert.rejects(consumeJob({} as Env,id,db,tg,generator));
    assert.equal((await db.getJob(id))!.status,'pending');
    assert.equal((await db.getJob(id))!.attempts,3);
    assert.equal(await db.claim(id),null);
    sql.prepare('UPDATE jobs SET next_attempt_at=0 WHERE id=?').run(id);limited=false;
    await consumeJob({} as Env,id,db,tg,generator);
    assert.equal((await db.getJob(id))!.status,'completed');assert.equal(generations,1);
  } finally {sql.close()}
});
