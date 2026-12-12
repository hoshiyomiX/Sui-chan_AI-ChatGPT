import {test} from 'node:test';
import assert from 'node:assert/strict';
import {COMMANDS,renderHelp,resolveCommand} from '../src/commands.ts';
import {Telegram} from '../src/telegram.ts';
import {supportsReasoning} from '../src/reasoning.ts';
import type {Env} from '../src/types.ts';
import {syncCommands} from '../src/command-sync.ts';
test('menu inspect never mutates and rerun converges after partial failure',async()=>{
  const menus=new Map<string,typeof COMMANDS>();let writes=0,fail=true;
  const tg={
    async getMyCommands(scope:unknown,language?:string){return [...(menus.get(JSON.stringify([scope,language]))??[])];},
    async setMyCommands(commands:readonly {command:string;description:string}[],scope:unknown,language?:string){
      if(++writes===3&&fail) throw new Error('simulated failure');
      menus.set(JSON.stringify([scope,language]),commands as typeof COMMANDS);
    },
  };
  await syncCommands(tg);assert.equal(writes,0);
  await assert.rejects(syncCommands(tg,true),/simulated/);assert.equal(menus.size,2);
  fail=false;await syncCommands(tg,true);assert.equal(menus.size,9);
  for(const value of menus.values()) assert.deepEqual(value,COMMANDS);
  await assert.rejects(syncCommands({getMyCommands:async()=>[],setMyCommands:async()=>{}},true),/verification/);
});
test('reasoning capability is restricted to the verified endpoint and model',()=>{
  for(const [url,model] of [['https://other.example/v1','deepseek-v4.1-flash-1017'],['https://api.runcomputer.id/v1','other'],['http://api.runcomputer.id/v1','deepseek-v4.1-flash-1017']]) assert.equal(supportsReasoning({OPENAI_BASE_URL:url,DEFAULT_MODEL:model} as Env),false);
});
test('menu registry agrees with help and preserves aliases',()=>{
  for(const c of COMMANDS){assert.match(c.command,/^[a-z_]{1,32}$/);assert.ok(c.description.length<=256);assert.ok(renderHelp().includes('/'+c.command));}
  assert.equal(resolveCommand('mode'),'persona');assert.equal(resolveCommand('balance'),'usage');
});
test('Telegram command synchronization uses explicit scope and language',async()=>{
  const calls:any[]=[];
  const tg=new Telegram({TELEGRAM_BOT_TOKEN:'test'},async(url,init)=>{
    calls.push([String(url).split('/').at(-1),JSON.parse(String(init?.body))]);
    return new Response(JSON.stringify({ok:true,result:String(url).endsWith('getMyCommands')?COMMANDS:true}));
  });
  const scope={type:'all_private_chats'};
  await tg.setMyCommands(COMMANDS,scope,'id');
  assert.deepEqual(await tg.getMyCommands(scope,'id'),COMMANDS);
  await tg.deleteMyCommands(scope,'id');
  assert.deepEqual(calls.map(c=>c[0]),['setMyCommands','getMyCommands','deleteMyCommands']);
  assert.equal(calls[0][1].language_code,'id');assert.deepEqual(calls[0][1].scope,scope);
});
