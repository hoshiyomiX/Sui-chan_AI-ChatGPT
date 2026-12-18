import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Telegram,TelegramError} from '../src/telegram.ts';
import {handleUpdate} from '../src/handlers.ts';
import type {Database} from '../src/database.ts';
import type {Env} from '../src/types.ts';

test('upload-only parameters use their named multipart file part',async()=>{
 const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(_url,init)=>{
  const body=init!.body as FormData;
  assert.ok((body.get('photo') as unknown) instanceof Blob);
  assert.equal(await (body.get('photo') as unknown as Blob).text(),'image');
  assert.equal(body.has('upload_0'),false);
  return Response.json({ok:true,result:true});
 });
 await tg.call('setChatPhoto',{chat_id:-1,photo:new Blob(['image'])});
});
test('callback and command replies serialize their originating topic',async()=>{
 const bodies:any[]=[];
 const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(url,init)=>{
  if(String(url).endsWith('/sendMessage'))bodies.push(JSON.parse(init!.body as string));
  return Response.json({ok:true,result:{message_id:2}});
 });
 const claims=new Map<number,string|null>();
 const db={
  recordUpdate:async()=>true,
  claimReply:async(id:number)=>{if(claims.has(id))return null;claims.set(id,null);return {text:null};},
  setReplyText:async(id:number,text:string)=>{claims.set(id,text);},
  finishReply:async(id:number)=>{claims.set(id,'sent');},
  ensureUser:async()=>({dialog_id:'d'}),
 } as unknown as Database;
 const env={DEFAULT_MODEL:'m',TELEGRAM_BOT_ID:'99',TELEGRAM_BOT_USERNAME:'bot'} as Env;
 await handleUpdate(env,{update_id:10,callback_query:{id:'c',from:{id:1},data:'show_chat_modes|x',message:{message_id:5,from:{id:99,is_bot:true},chat:{id:-1,type:'supergroup'},message_thread_id:7}}},db,tg);
 await handleUpdate(env,{update_id:11,message:{message_id:6,from:{id:1},chat:{id:-1,type:'supergroup'},message_thread_id:7,text:'/help@bot'}},db,tg);
 assert.equal(bodies.length,2);
 for(const body of bodies)assert.equal(body.message_thread_id,7);
 assert.equal(bodies[0].reply_parameters.message_id,5);
 assert.equal(bodies[1].reply_parameters.message_id,6);
});

test('typed media calls serialize nested attachments without losing JSON fields',async()=>{
  let sent:FormData|undefined;
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'secret'},async(url,init)=>{
    assert.equal(String(url),'https://api.telegram.org/botsecret/sendMediaGroup');
    sent=init?.body as FormData;
    return Response.json({ok:true,result:[{message_id:1}]});
  });
  await tg.call('sendMediaGroup',{chat_id:7,media:[{type:'photo',media:new Blob(['image'],{type:'image/jpeg'})}]});
  assert.ok(sent instanceof FormData);
  assert.equal(sent.get('chat_id'),'7');
  assert.deepEqual(JSON.parse(sent.get('media') as string),[{type:'photo',media:'attach://upload_0'}]);
  assert.equal(await (sent.get('upload_0') as unknown as Blob).text(),'image');
});
test('configurable API origin and migration response preserve sanitized failure metadata',async()=>{
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'secret',TELEGRAM_API_BASE_URL:'https://telegram.example'},async(url)=>{
    assert.equal(String(url),'https://telegram.example/botsecret/sendMessage');
    return Response.json({ok:false,error_code:400,description:'secret',parameters:{migrate_to_chat_id:-100123}});
  });
  await assert.rejects(tg.call('sendMessage',{chat_id:-1,text:'hi'}),(e:any)=>e instanceof TelegramError&&e.migrateToChatId===-100123&&!e.uncertain&&!e.message.includes('secret'));
});
test('arbitrary API paths and insecure endpoints fail before credentials are sent',async()=>{
  let called=false;const fetcher=async()=>{called=true;return Response.json({ok:true,result:true});};
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'secret'},fetcher);
  await assert.rejects(tg.call('../getMe' as any,{}));
  assert.throws(()=>new Telegram({TELEGRAM_BOT_TOKEN:'secret',TELEGRAM_API_BASE_URL:'http://example.org'},fetcher));
  assert.equal(called,false);
});
test('download resolves Telegram file metadata and enforces body byte limit',async()=>{
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'secret'},async(url)=>{
    if(String(url).endsWith('/getFile')) return Response.json({ok:true,result:{file_id:'file',file_path:'documents/a.txt'}});
    assert.equal(String(url),'https://api.telegram.org/file/botsecret/documents/a.txt');
    return new Response('12345');
  });
  await assert.rejects(tg.download('file',4),/limit/i);
  assert.equal(await (await tg.download('file',5)).text(),'12345');
});
test('file metadata cannot redirect a credential-bearing download',async()=>{
  let requests=0;
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'secret'},async()=>{requests++;return Response.json({ok:true,result:{file_path:'../other'}});});
  await assert.rejects(tg.download('file'),/path/i);assert.equal(requests,1);
});
