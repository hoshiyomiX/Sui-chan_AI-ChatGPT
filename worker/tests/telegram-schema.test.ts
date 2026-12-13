import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discover, fields, typeExpression, variants, fieldExpression } from '../scripts/telegram-schema.ts';

test('explicit bullet variants and upload descriptions retain input contracts',()=>{
 assert.deepEqual(variants('# InputMessageContent\n\n* [InputTextMessageContent](/bots/api/types/inputtextmessagecontent.md)\nSee [User](/bots/api/types/user.md).'),['InputTextMessageContent']);
 assert.equal(fieldExpression({type:'String',description:'Send using attach://file in multipart/form-data'}),'string | Blob');
 assert.equal(fieldExpression({type:'String',description:'Type of the media, must be *photo*'}),'"photo"');
});

test('discovery excludes mentions and deduplicates canonical method links', () => {
  assert.deepEqual(discover('- [sendPhoto](/bots/api/methods/sendphoto.md)\n[sendPhoto](/bots/api/methods/sendphoto.md)\n[User](/bots/api/types/user.md)', 'methods'), [{ name: 'sendPhoto', path: '/bots/api/methods/sendphoto.md' }]);
});
test('parameter table retains required and nested type metadata', () => {
  assert.deepEqual(fields('|Parameter|Type|Required|Description|\n|---|---|---|---|\n|chat_id|Integer or String|Yes|Target|\n|media|Array of [InputMedia](/bots/api/types/inputmedia.md)|Optional|Files|'), [
    { name: 'chat_id', type: 'Integer or String', required: true, description: 'Target' },
    { name: 'media', type: 'Array of InputMedia', required: false, description: 'Files' },
  ]);
});
test('type translation preserves arrays, unions and file uploads', () => {
  assert.equal(typeExpression('Array of InputMediaAudio, InputMediaDocument, InputMediaPhoto and InputMediaVideo'),'Array<InputMediaAudio | InputMediaDocument | InputMediaPhoto | InputMediaVideo>');
  assert.equal(typeExpression('Array of Array of PhotoSize'), 'Array<Array<PhotoSize>>');
  assert.equal(typeExpression('Integer or String'), 'number | string');
  assert.equal(typeExpression('InputFile or String'), 'Blob | string');
});
