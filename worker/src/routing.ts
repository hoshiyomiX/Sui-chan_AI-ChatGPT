import type {TelegramMessage,TelegramUpdate,DeliveryTarget} from './types.ts';
export const UPDATE_KINDS=['message','edited_message','channel_post','edited_channel_post','business_connection','business_message','edited_business_message','deleted_business_messages','guest_message','message_reaction','message_reaction_count','inline_query','chosen_inline_result','callback_query','widget_query','shared_widget_query','shipping_query','pre_checkout_query','purchased_paid_media','poll','poll_answer','my_chat_member','chat_member','chat_join_request','chat_boost','removed_chat_boost','managed_bot','subscription','stopped_message_generation'] as const;
export type UpdateKind=typeof UPDATE_KINDS[number];
export type EventHandlers=Partial<Record<UpdateKind,(event:Record<string,unknown>,update:TelegramUpdate)=>Promise<void>>>;
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function validMessage(v:unknown):v is TelegramMessage {
 if(!object(v)||!object(v.chat))return false;
 return Number.isSafeInteger(v.message_id)&&Number.isSafeInteger(v.chat.id)&&typeof v.chat.type==='string'&&
 (v.from===undefined||(object(v.from)&&Number.isSafeInteger(v.from.id)))&&
 (v.text===undefined||typeof v.text==='string')&&(v.caption===undefined||typeof v.caption==='string')&&
 ['message_thread_id'].every(k=>v[k]===undefined||(Number.isSafeInteger(v[k])&&Number(v[k])>0))&&
 (v.direct_messages_topic===undefined||(object(v.direct_messages_topic)&&Number.isSafeInteger(v.direct_messages_topic.topic_id)))&&
 (v.voice===undefined||(object(v.voice)&&typeof v.voice.file_id==='string'&&Number.isFinite(v.voice.duration)))&&
 (v.entities===undefined||(Array.isArray(v.entities)&&v.entities.every(e=>object(e)&&typeof e.type==='string'&&Number.isSafeInteger(e.offset)&&Number.isSafeInteger(e.length))));
}
export function validUpdate(v:unknown):v is TelegramUpdate {
 if(!object(v)||!Number.isSafeInteger(v.update_id)||Number(v.update_id)<0)return false;
 const keys=Object.keys(v).filter(k=>k!=='update_id');
 if(keys.length>1)return false;
 return keys.every(k=>{
  const event=v[k];if(!object(event))return false;
  if(['message','edited_message','channel_post','edited_channel_post','business_message','edited_business_message'].includes(k))return validMessage(event);
  if(k==='callback_query')return typeof event.id==='string'&&object(event.from)&&Number.isSafeInteger(event.from.id)&&
   (event.data===undefined||typeof event.data==='string')&&(event.message===undefined||validMessage(event.message));
  return true;
 });
}
export async function dispatchUpdate(update:TelegramUpdate,handlers:EventHandlers):Promise<'handled'|'disabled'|'unknown'> {
 const key=Object.keys(update).find(k=>k!=='update_id');
 if(!key||!(UPDATE_KINDS as readonly string[]).includes(key))return 'unknown';
 const handler=handlers[key as UpdateKind];if(!handler)return 'disabled';
 await handler(update[key] as Record<string,unknown>,update);return 'handled';
}
export function targetFor(message:TelegramMessage):DeliveryTarget {
 return {reply_parameters:{message_id:message.message_id,allow_sending_without_reply:true},
 ...(message.message_thread_id?{message_thread_id:message.message_thread_id}:{}),
 ...(message.direct_messages_topic?{direct_messages_topic_id:message.direct_messages_topic.topic_id}:{})};
}
export function contextKey(user:number,chat:number,target:DeliveryTarget):string {
 return `${user}:${chat}:${target.direct_messages_topic_id!==undefined?'direct':target.message_thread_id!==undefined?'thread':'chat'}:${target.direct_messages_topic_id??target.message_thread_id??0}`;
}
