import type {Env} from './types.ts';
export function supportsReasoning(env:Env,model=env.DEFAULT_MODEL):boolean {
  return env.OPENAI_BASE_URL?.replace(/\/+$/,'')==='https://api.runcomputer.id/v1' && model==='deepseek-v4.1-flash-1017';
}
