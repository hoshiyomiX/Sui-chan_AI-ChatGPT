import {readFile,writeFile} from 'node:fs/promises';
import {URL} from 'node:url';
import {apiFamily} from '../src/integrations.ts';
import {TELEGRAM_METHODS} from '../src/telegram-methods.generated.ts';
import {UPDATE_KINDS} from '../src/routing.ts';
const manifest=JSON.parse(await readFile(new URL('../telegram-contracts/manifest.json',import.meta.url),'utf8'));
if(manifest.methods.length!==TELEGRAM_METHODS.length)throw new Error('Method inventory mismatch');
const updates=manifest.types.find((t:any)=>t.name==='Update').fields.filter((f:any)=>f.name!=='update_id').map((f:any)=>f.name);
if(JSON.stringify([...updates].sort())!==JSON.stringify([...UPDATE_KINDS].sort()))throw new Error('Update inventory mismatch');
const lines=['# Telegram API coverage','',`Snapshot: Bot API ${manifest.version}; retrieved ${manifest.retrieved}.`,
'','All listed methods are available through the trusted server-side `Telegram.call` boundary. Parameters are structural TypeScript contracts; semantic limits and conditional requirements remain defined by the linked official documentation. Results are currently `unknown` and must be narrowed by consumers.',
'','Contract availability is not an implemented product workflow or evidence of live server acceptance. All methods use the shared JSON/multipart transport; only representative methods have request contract tests. Specialized events require explicit server-side handlers and are disabled by default. No dynamic method proxy is exposed to Telegram users.',
'','| Method | Family | Contract | Product/live verification |','| --- | --- | --- | --- |'];
for(const m of manifest.methods)lines.push(`| [${m.name}](https://core.telegram.org${m.path}) | ${apiFamily(m.name)} | typed params, shared transport | ${['sendMessage','sendRichMessage','answerCallbackQuery','getMyCommands','setMyCommands','deleteMyCommands'].includes(m.name)?'existing integration; new routing needs staging':'integration boundary; workflow/live validation pending'} |`);
lines.push('','## Update dispatch','','| Update | Default behavior |','| --- | --- |');
for(const key of UPDATE_KINDS)lines.push(`| ${key} | ${key==='message'?'authorized assistant input':key==='callback_query'?'authorized message callback; inline callbacks acknowledged only':key==='edited_message'?'explicitly ignored':key==='stopped_message_generation'?'exact private draft cancellation when preview enabled':'disabled; opt-in extension handler'} |`);
await writeFile(new URL('../../docs/telegram-api-coverage.md',import.meta.url),lines.join('\n')+'\n');
console.log(`Coverage verified: ${manifest.methods.length} methods, ${manifest.types.length} types, ${updates.length} update kinds`);
