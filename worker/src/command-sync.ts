import {COMMANDS} from './commands.ts';
import type {Telegram} from './telegram.ts';
export async function syncCommands(tg:Pick<Telegram,'getMyCommands'|'setMyCommands'>,apply=false,report:(entry:unknown)=>void=()=>{}):Promise<void> {
  for(const type of ['default','all_private_chats','all_group_chats']) {
    for(const language of ['','id','en']) {
      const scope={type};
      const before=await tg.getMyCommands(scope,language);
      report({scope,language,before});
      if(apply){
        await tg.setMyCommands(COMMANDS,scope,language);
        const after=await tg.getMyCommands(scope,language);
        if(JSON.stringify(after)!==JSON.stringify(COMMANDS)) throw new Error('Menu verification failed');
      }
    }
  }
}
