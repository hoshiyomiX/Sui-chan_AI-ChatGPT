export interface Env {
  DB: D1Database;
  JOBS: Queue<{ jobId: string }>;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  OPENAI_API_KEY: string;
  OPENAI_BASE_URL: string;
  DEFAULT_MODEL: string;
  TELEGRAM_BOT_USERNAME: string;
  TELEGRAM_BOT_ID: string;
  ALLOWED_TELEGRAM_USERS?: string;
  DIALOG_TIMEOUT_SECONDS?: string;
  TELEGRAM_RICH_MESSAGES?: string;
}
export interface TelegramUser { id: number; username?: string; is_bot?: boolean }
export interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: { id: number; type: string };
  text?: string;
  voice?: { file_id: string; file_size?: number; duration: number };
  reply_to_message?: { from?: TelegramUser };
  entities?: { type: string; offset: number; length: number }[];
}
export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
  callback_query?: { id: string; from: TelegramUser; data?: string; message?: TelegramMessage };
}
export interface Job {
  id: string;
  update_id: number;
  user_id: number;
  chat_id: number;
  dialog_id: string;
  model: string;
  mode: string;
  prompt: string;
  status: string;
  result: string | null;
  attempts: number;
  lease_token: string | null;
  lease_until: number | null;
  created_at: number;
  cancel_requested: number;
  sent_chunks: number;
  sending: number;
  reasoning?: number;
  delivery_plan?: string | null;
}
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface AIResult { text: string; inputTokens: number | null; outputTokens: number | null }
