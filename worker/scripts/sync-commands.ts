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
  console.error(JSON.stringify({stage:'command-sync',error:error instanceof TelegramError?'telegram':'verification',retryAfter:error instanceof TelegramError?error.retryAfter:undefined}));
  process.exitCode=1;
}
