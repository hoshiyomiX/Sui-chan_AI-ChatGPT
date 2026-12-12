import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Telegram,TelegramError} from '../src/telegram.ts';
test('formatted sends use entities and rich HTML without parse mode',async()=>{
 const requests:any[]=[];const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},(async(url,init)=>{requests.push({url,body:JSON.parse(init!.body as string)});return Response.json({ok:true,result:{message_id:1}});}) as typeof fetch);
 await tg.sendFormatted(1,{text:'hi',entities:[{type:'bold',offset:0,length:2}]});await tg.sendRich(1,'<p>hi</p>');
 assert.equal(requests[0].body.entities[0].type,'bold');assert.equal(requests[0].body.parse_mode,undefined);assert.equal(requests[1].body.rich_message.html,'<p>hi</p>');
});
test('only definite formatting rejection allows fallback',async()=>{
 for(const [code,description,expected] of [[400,"Bad Request: can't parse entities",true],[400,'Wrong HTTP URL specified: URL host is empty',true],[403,'Forbidden',false],[429,'Too Many Requests',false],[500,'error',false]] as const){
 const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},(async()=>Response.json({ok:false,description,error_code:code},{status:code})) as typeof fetch);
 await assert.rejects(()=>tg.sendRich(1,'<p>x</p>'),(e:unknown)=>e instanceof TelegramError&&e.formatRejected===expected);
 }
});
