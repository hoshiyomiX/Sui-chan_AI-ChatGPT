import {Telegram,TelegramError} from '../src/telegram.ts';
import {syncCommands} from '../src/command-sync.ts';
const token=process.env.TELEGRAM_BOT_TOKEN;
if(!token) throw new Error('TELEGRAM_BOT_TOKEN is required');
const tg=new Telegram({TELEGRAM_BOT_TOKEN:token});
const apply=process.argv.includes('--apply');
try {
  await syncCommands(tg,apply,entry=>console.log(JSON.stringify(entry)));
} catch(error) {
  // Do not print fetch exceptions: they can include URLs containing bot tokens.
  const telegram=error instanceof TelegramError;
  const description=telegram&&error.description?error.description.replaceAll(token,'[redacted]'):undefined;
  console.error(JSON.stringify({stage:'command-sync',error:telegram?'telegram':'verification',code:telegram?error.code:undefined,description,retryAfter:telegram?error.retryAfter:undefined}));
  process.exitCode=1;
}
