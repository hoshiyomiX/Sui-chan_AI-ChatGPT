import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import { discover, fields, typeExpression, variants, fieldExpression } from './telegram-schema.ts';

const origin='https://core.telegram.org';
const directory=new URL('../telegram-contracts/',import.meta.url);
await mkdir(directory,{recursive:true});
async function load(path:string):Promise<string> {
  const response=await fetch(origin+path,{signal:AbortSignal.timeout(60000)});
  if(!response.ok) throw new Error(`Contract fetch failed: ${path} (${response.status})`);
  const text=await response.text();
  if(!text.startsWith('#')) throw new Error(`Expected Markdown: ${path}`);
  return text;
}
const cached=process.argv.includes('--offline')?JSON.parse(await readFile(new URL('sources.json',directory),'utf8')):null;
const indexes:string[]=cached?.indexes??await Promise.all(['/bots/api.md','/bots/api/types.md','/bots/api/rich-messages.md'].map(load));
const combined=indexes.join('\n');
const methods=discover(combined,'methods'),types=discover(combined,'types');
const documents:Record<string,string>=cached?.documents??{};
const pending=cached?[]:[...methods,...types];
// Bounded concurrency avoids overwhelming the documentation server.
await Promise.all(Array.from({length:6},async()=>{
  for(;;){const item=pending.shift();if(!item)return;documents[item.path]=await load(item.path);}
}));
const manifest={source:origin,version:'10.5',retrieved:new Date().toISOString(),methods:methods.map(m=>({...m,fields:fields(documents[m.path])})),types:types.map(t=>({...t,fields:fields(documents[t.path])}))};
if(!cached){
 await writeFile(new URL('manifest.json',directory),JSON.stringify(manifest,null,2)+'\n');
 await writeFile(new URL('sources.json',directory),JSON.stringify({indexes,documents},null,2)+'\n');
}
const names=new Set(types.map(t=>t.name));
function expression(value:string):string {
  const translated=typeExpression(value);
  return translated.replace(/\b[A-Z][A-Za-z0-9]+\b/g,n=>n==='Array'||n==='Blob'||names.has(n)?n:'unknown');
}
const lines=['// Generated from Telegram official Markdown by scripts/snapshot-telegram.ts.','// Structural types do not validate semantic permissions, limits or conditional requirements.'];
for(const t of manifest.types) {
  const doc=documents[t.path];
  const choices=variants(doc).filter(n=>n!==t.name&&names.has(n));
  if(t.name==='InputFile') continue;
  if(!t.fields.length) {lines.push(`export type ${t.name} = ${choices.length?choices.join(' | '):'Record<string, unknown>'};`);continue;}
  lines.push(`export interface ${t.name} {`);
  for(const f of t.fields) lines.push(`  ${f.name}${f.required?'':'?'}: ${t.name.startsWith('Input')?fieldExpression(f):expression(f.type)};`);
  lines.push('}');
}
lines.push('export interface TelegramMethods {');
for(const m of manifest.methods) {
  lines.push(`  ${m.name}: { params: {`);
  for(const f of m.fields) lines.push(`    ${f.name}${f.required?'':'?'}: ${expression(f.type)};`);
  lines.push('  }; result: unknown };');
}
lines.push('}');
await writeFile(new URL('../src/telegram-api.generated.ts',import.meta.url),lines.join('\n')+'\n');
await writeFile(new URL('../src/telegram-methods.generated.ts',import.meta.url),`// Generated official method inventory.\nexport const TELEGRAM_METHODS = ${JSON.stringify(methods.map(m=>m.name),null,2)} as const;\n`);
console.log(`Snapshot: ${methods.length} methods, ${types.length} types`);
