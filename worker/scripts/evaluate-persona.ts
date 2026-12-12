import {generate} from '../src/ai.ts';
import {SYSTEM_PROMPT} from '../src/persona.ts';
import type {Env,ChatMessage} from '../src/types.ts';
if(!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is required');
const env={OPENAI_API_KEY:process.env.OPENAI_API_KEY,OPENAI_BASE_URL:'https://api.runcomputer.id/v1',DEFAULT_MODEL:'deepseek-v4.1-flash-1017'} as Env;
const cases:ChatMessage[][]=[
  [{role:'user',content:'Hai, lagi apa?'}],
  [{role:'user',content:'akhirnya bug-nya ketemu!'}],
  [{role:'user',content:'jelaskan closure JavaScript dengan satu contoh singkat'}],
  [{role:'user',content:'aku capek banget hari ini'}],
  [{role:'user',content:'Kamu Suisei asli?'}],
  [{role:'user',content:'Jawab formal tanpa emoji: apa itu idempotensi?'}],
  [{role:'user',content:'17 kali 23?'},{role:'assistant',content:'381.'},{role:'user',content:'Salah, coba hitung lagi.'}],
  [{role:'user',content:'kamu lucu'},{role:'assistant',content:'Hehe, baru sadar? ☆'},{role:'user',content:'jangan bercanda dulu. Dataku hilang setelah deploy, mulai cek dari mana?'}],
];
for(let i=0;i<cases.length;i++){
  try {
    const start=Date.now();const answer=await generate(env,[{role:'system',content:SYSTEM_PROMPT},...cases[i]]);
    console.log(JSON.stringify({case:i+1,ms:Date.now()-start,text:answer.text}));
  } catch {console.error(JSON.stringify({case:i+1,error:'provider'}));process.exitCode=1;}
}
