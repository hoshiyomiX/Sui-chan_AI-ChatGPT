import type {Telegram} from './telegram.ts';
import type {TelegramMethods} from './telegram-api.generated.ts';

const ADMIN_RIGHTS={banChatMember:'can_restrict_members',unbanChatMember:'can_restrict_members',restrictChatMember:'can_restrict_members',promoteChatMember:'can_promote_members',setChatPermissions:'can_restrict_members',deleteMessage:'can_delete_messages',deleteMessages:'can_delete_messages',pinChatMessage:'can_pin_messages',unpinChatMessage:'can_pin_messages',unpinAllChatMessages:'can_pin_messages',createForumTopic:'can_manage_topics',editForumTopic:'can_manage_topics',closeForumTopic:'can_manage_topics',reopenForumTopic:'can_manage_topics',deleteForumTopic:'can_manage_topics',createChatInviteLink:'can_invite_users',revokeChatInviteLink:'can_invite_users',approveChatJoinRequest:'can_invite_users',declineChatJoinRequest:'can_invite_users',setChatTitle:'can_change_info',setChatDescription:'can_change_info'} as const;
type AdminMethod=keyof typeof ADMIN_RIGHTS;
/** Trusted server-side boundary, never a command accepting an arbitrary method. */
export async function adminOperation<M extends AdminMethod>(tg:Telegram,actorId:number,botId:number,method:M,params:TelegramMethods[M]['params']):Promise<unknown> {
 if(!Object.hasOwn(ADMIN_RIGHTS,method))throw new Error('Unsupported admin operation');
 const chat=(params as {chat_id:number|string}).chat_id;
 if(!Number.isSafeInteger(actorId)||actorId<=0||!Number.isSafeInteger(botId)||botId<=0)throw new Error('Invalid admin identity');
 const [actor,bot]=await Promise.all([tg.call('getChatMember',{chat_id:chat,user_id:actorId}),tg.call('getChatMember',{chat_id:chat,user_id:botId})]) as [Record<string,unknown>,Record<string,unknown>];
 const permitted=(member:Record<string,unknown>)=>member?.status==='creator'||(member?.status==='administrator'&&member[ADMIN_RIGHTS[method]]===true);
 if(!permitted(actor)||!permitted(bot))throw new Error('Missing admin permission');
 if(method==='promoteChatMember') {
  params={...params} as typeof params;
  const privileges=['can_manage_chat','can_delete_messages','can_manage_video_chats','can_restrict_members','can_promote_members','can_change_info','can_invite_users','can_post_stories','can_edit_stories','can_delete_stories','can_post_messages','can_edit_messages','can_pin_messages','can_manage_topics','can_manage_direct_messages','can_manage_tags'];
  for(const key of privileges)if((params as Record<string,unknown>)[key]===undefined)(params as Record<string,unknown>)[key]=false;
  for(const [key,value] of Object.entries(params))if(key.startsWith('can_')&&value===true&&actor.status!=='creator'&&actor[key]!==true)throw new Error('Missing delegated admin permission');
 }
 return tg.call(method,params);
}

export function apiFamily(method:string):string {
 if(/Passport/.test(method))return 'passport';
 if(/Game/.test(method))return 'games';
 if(/Business|Story|Checklist/.test(method))return 'business';
 if(/Invoice|Payment|Star|Gift|Subscription|PaidMedia/.test(method))return 'payments';
 if(/WebApp|Widget|MenuButton/.test(method))return 'miniapps';
 if(/ManagedBot/.test(method))return 'managed-bots';
 if(Object.hasOwn(ADMIN_RIGHTS,method)||/ChatMember|Forum|ChatInvite|ChatAdministrator/.test(method))return 'administration';
 if(/Photo|Video|Audio|Voice|Document|Sticker|Animation|MediaGroup|File/.test(method))return 'media';
 return 'core';
}

/** Validate Telegram Mini App initData before trusting user/chat fields. */
export async function verifyWebAppData(raw:string,token:string,now=Math.floor(Date.now()/1000),maxAge=300):Promise<URLSearchParams> {
 if(raw.length>16384||!token||!Number.isFinite(now)||!Number.isSafeInteger(maxAge)||maxAge<=0)throw new Error('Invalid Mini App data');
 const params=new URLSearchParams(raw),seen=new Set<string>();
 for(const [key] of params){if(seen.has(key))throw new Error('Duplicate Mini App field');seen.add(key);}
 const hash=params.get('hash'),date=params.get('auth_date');
 if(!hash||!/^[0-9a-f]{64}$/.test(hash)||!date||!/^\d+$/.test(date))throw new Error('Invalid Mini App signature');
 const auth=Number(date);if(!Number.isSafeInteger(auth)||auth>now+30||now-auth>maxAge)throw new Error('Mini App data expired');
 const encoder=new TextEncoder();
 const importKey=(bytes:Uint8Array<ArrayBuffer>)=>crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const secret=await crypto.subtle.sign('HMAC',await importKey(new Uint8Array(encoder.encode('WebAppData'))),encoder.encode(token));
 const check=[...params].filter(([key])=>key!=='hash').sort(([a],[b])=>a<b?-1:a>b?1:0).map(([key,value])=>`${key}=${value}`).join('\n');
 const signature=Uint8Array.from(hash.match(/../g)!,byte=>parseInt(byte,16));
 if(!await crypto.subtle.verify('HMAC',await importKey(new Uint8Array(secret)),signature,encoder.encode(check)))throw new Error('Invalid Mini App signature');
 return params;
}
