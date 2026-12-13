import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validUpdate,dispatchUpdate,contextKey,targetFor} from '../src/routing.ts';

test('update envelopes reject conflicting or malformed events and retain known opt-in events',async()=>{
 assert.equal(validUpdate({update_id:1,message:{},poll:{id:'x'}}),false);
 assert.equal(validUpdate({update_id:1,poll:null}),false);
 assert.equal(validUpdate({update_id:1,poll:{id:'x'}}),true);
 assert.equal(validUpdate({update_id:1,future_event:{id:'x'}}),true);
 let received='';
 assert.equal(await dispatchUpdate({update_id:1,poll:{id:'x'}},{poll:async event=>{received=(event as any).id;}}),'handled');
 assert.equal(received,'x');
 assert.equal(await dispatchUpdate({update_id:2,shipping_query:{id:'x'}},{}),'disabled');
 assert.equal(await dispatchUpdate({update_id:3,future_event:{}},{}),'unknown');
});
test('reply destinations and context keys distinguish chats, users and topic kinds',()=>{
 const m={message_id:9,chat:{id:-10,type:'supergroup'},message_thread_id:7};
 assert.deepEqual(targetFor(m),{reply_parameters:{message_id:9,allow_sending_without_reply:true},message_thread_id:7});
 assert.notEqual(contextKey(1,-10,{message_thread_id:7}),contextKey(1,-10,{direct_messages_topic_id:7}));
 assert.notEqual(contextKey(1,-10,{}),contextKey(1,1,{}));
 assert.notEqual(contextKey(1,-10,{}),contextKey(2,-10,{}));
});
