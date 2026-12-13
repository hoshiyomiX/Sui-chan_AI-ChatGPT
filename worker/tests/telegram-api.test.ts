import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Telegram,TelegramError} from '../src/telegram.ts';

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
