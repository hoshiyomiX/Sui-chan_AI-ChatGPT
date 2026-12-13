// Compile-time assertions: tsc must reject malformed payloads as well as accept uploads.
import type {TelegramMethods,InputMessageContent} from '../src/telegram-api.generated.ts';
const album:TelegramMethods['sendMediaGroup']['params']={chat_id:1,media:[{type:'photo',media:new Blob(['x'])}]};
// @ts-expect-error missing required media field
const missing:TelegramMethods['sendMediaGroup']['params']={chat_id:1,media:[{type:'photo'}]};
// @ts-expect-error unknown discriminator
const invalid:TelegramMethods['sendMediaGroup']['params']={chat_id:1,media:[{type:'invalid',media:'file'}]};
const text:InputMessageContent={message_text:'hello'};
// @ts-expect-error arbitrary input content must not be accepted
const unknown:InputMessageContent={arbitrary:42};
void [album,missing,invalid,text,unknown];
