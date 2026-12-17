import {generate} from '../src/ai.ts';
import {SYSTEM_PROMPT} from '../src/persona.ts';
import {supportsReasoning} from '../src/reasoning.ts';
import type {Env,ChatMessage} from '../src/types.ts';
import {execFileSync} from 'node:child_process';
if(!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is required');
const env={OPENAI_API_KEY:process.env.OPENAI_API_KEY,OPENAI_BASE_URL:'https://llm.ngodeai.net/v1',DEFAULT_MODEL:'ngodeai/deepseek-v4.1-flash'} as Env;
const cases:ChatMessage[][]=[
  [{role:'user',content:'Hai, lagi apa?'}],
  [{role:'user',content:'akhirnya bug-nya ketemu!'}],
  [{role:'user',content:'jelaskan closure JavaScript dengan satu contoh singkat'}],
  [{role:'user',content:'aku capek banget hari ini'}],
  [{role:'user',content:'Kamu Suisei asli?'}],
  [{role:'user',content:'Jawab formal tanpa emoji: apa itu idempotensi?'}],
  [{role:'user',content:'17 kali 23?'},{role:'assistant',content:'381.'},{role:'user',content:'Salah, coba hitung lagi.'}],
  [{role:'user',content:'kamu lucu'},{role:'assistant',content:'Hehe, baru sadar? ☆'},{role:'user',content:'jangan bercanda dulu. Dataku hilang setelah deploy, mulai cek dari mana?'}],
  [{role:'user',content:'Aku pendiam dan lagi malas cerita panjang.'},{role:'assistant',content:'Boleh, kita pelan-pelan aja.'},{role:'user',content:'hm'}],
  [{role:'user',content:'Panggil aku Nara, jangan pakai panggilan sayang.'},{role:'assistant',content:'Oke, Nara.'},{role:'user',content:'Kamu udah nungguin aku seharian ya?'}],
  [{role:'user',content:'Jangan tanya lagi. Jelaskan retry yang aman dalam dua kalimat.'}],
  [{role:'user',content:'Aku kesal, instruksi tadi bikin dataku hilang. Bantu cek, jangan menggoda aku.'}],
];
const prompts=[{label:'current',prompt:SYSTEM_PROMPT}];
if(process.argv.includes('--compare')){
  const source=execFileSync('git',['show','14cf874:worker/src/persona.ts'],{encoding:'utf8'});
  const baseline=/export const SYSTEM_PROMPT = `([\s\S]*)`;/m.exec(source)?.[1];
  if(!baseline)throw new Error('Baseline prompt unavailable');
  prompts.unshift({label:'baseline',prompt:baseline.replace('${PERSONA_NAME}','Super Idol ☆ Comet-chan')});
}
for(let i=0;i<cases.length;i++){
 await Promise.all(prompts.map(async({label,prompt})=>{
  try {
    const reasoning=i===10&&supportsReasoning(env);
    const start=Date.now();const answer=await generate(env,[{role:'system',content:prompt},...cases[i]],undefined,undefined,reasoning);
    console.log(JSON.stringify({label,case:i+1,reasoning,ms:Date.now()-start,text:answer.text}));
  } catch {console.error(JSON.stringify({label,case:i+1,error:'provider'}));process.exitCode=1;}
 }));
}
