import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Telegram} from '../src/telegram.ts';
import {adminOperation,verifyWebAppData,apiFamily} from '../src/integrations.ts';
test('promotion explicitly disables omitted privileges and prevents implicit channel grants',async()=>{
 let submitted:any;
 const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(url,init)=>{
  if(String(url).endsWith('getChatMember'))return Response.json({ok:true,result:{status:'administrator',can_promote_members:true}});
  submitted=JSON.parse(init!.body as string);return Response.json({ok:true,result:true});
 });
 await adminOperation(tg,1,99,'promoteChatMember',{chat_id:-10,user_id:3,can_promote_members:true});
 assert.equal(submitted.can_restrict_members,false);
 await assert.rejects(adminOperation(tg,1,99,'promoteChatMember',{chat_id:-10,user_id:3,can_restrict_members:true}),/permission/i);
});

test('admin operations require both actor and bot rights before any mutation',async()=>{
 const calls:string[]=[];
 const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(url,init)=>{
  const method=String(url).split('/').at(-1)!;calls.push(method);
  if(method==='getChatMember'){
   const id=JSON.parse(init!.body as string).user_id;
   return Response.json({ok:true,result:id===1?{status:'administrator',can_restrict_members:true}:{status:'administrator',can_restrict_members:false}});
  }
  return Response.json({ok:true,result:true});
 });
 await assert.rejects(adminOperation(tg,1,99,'banChatMember',{chat_id:-10,user_id:3}),/permission/i);
 assert.deepEqual(calls,['getChatMember','getChatMember']);
 const owner=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(url)=>Response.json({ok:true,result:String(url).endsWith('getChatMember')?{status:'creator'}:true}));
 assert.equal(await adminOperation(owner,1,99,'banChatMember',{chat_id:-10,user_id:3}),true);
 await assert.rejects(adminOperation(owner,1,99,'sendMessage' as any,{chat_id:-10,text:'bad'} as any),/operation/i);
});
async function signedData(token:string,auth:number){
 const params=new URLSearchParams({auth_date:String(auth),user:JSON.stringify({id:1,first_name:'A'})});
 const sign=async(key:Uint8Array,data:string)=>new Uint8Array(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',key as Uint8Array<ArrayBuffer>,{name:'HMAC',hash:'SHA-256'},false,['sign']),new TextEncoder().encode(data)));
 const secret=await sign(new TextEncoder().encode('WebAppData'),token);
 const bytes=await sign(secret,[...params].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join('\n'));
 params.set('hash',[...bytes].map(b=>b.toString(16).padStart(2,'0')).join(''));return params.toString();
}
test('Mini App authentication verifies HMAC, age and duplicate keys',async()=>{
 const data=await signedData('token',1000);
 assert.equal((await verifyWebAppData(data,'token',1100,300)).get('auth_date'),'1000');
 for(const candidate of [data.replace('auth_date=1000','auth_date=1001'),data+'&auth_date=1000'])await assert.rejects(verifyWebAppData(candidate,'token',1100,300));
 await assert.rejects(verifyWebAppData(data,'token',1400,300),/expired/i);
 await assert.rejects(verifyWebAppData(data,'other',1100,300));
});
test('specialized contracts have stable integration families',()=>{
 for(const [method,family] of [['sendInvoice','payments'],['sendGift','payments'],['setPassportDataErrors','passport'],['sendGame','games'],['answerWebAppQuery','miniapps'],['getBusinessConnection','business']])assert.equal(apiFamily(method),family);
});
