# Telegram bot on Cloudflare

The `worker/` implementation uses Workers + D1 + Queues with a recovery Cron every two minutes. Python/Mongo remains available as the previous implementation. GitHub runs verification and can deploy; Telegram sends updates to `https://<worker>.<subdomain>.workers.dev/telegram/webhook`.

## Setup

Use Node 24 on Linux/macOS/Windows. Wrangler/workerd does not support Android; use GitHub Actions or a supported computer for bundle validation and deployment.

1. In `worker/`, run `npm ci`, `npm run typecheck`, `npm test`.
2. Authenticate Wrangler using a Cloudflare API token with account Workers Scripts, D1 and Queues edit permissions. Configure `CLOUDFLARE_ACCOUNT_ID` separately. Never put tokens in tracked files.
3. Create resources:

   ```sh
   npx wrangler d1 create sui-chan-bot
   npx wrangler queues create sui-chan-jobs
   npx wrangler queues create sui-chan-dead-letter
   ```

4. Copy the D1 UUID into `worker/wrangler.jsonc`. Replace bot ID and username using Telegram `getMe`. Fill `ALLOWED_TELEGRAM_USERS` with a JSON array of usernames, numeric user IDs or negative group IDs. Empty array allows everybody; restrict it for a private bot.
5. Configure secrets interactively:

   ```sh
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
   npx wrangler secret put OPENAI_API_KEY
   ```

   Generate a random Telegram webhook secret, for example `openssl rand -hex 32`. Use the same value when registering the webhook. The base URL and model are ordinary vars: `https://api.runcomputer.id/v1`, `deepseek-v4.1-flash-1017`. This model returned HTTP 200 with text and usage during live validation; the unversioned model returned 402. The provider's model listing does not expose pricing, so cost is not inferred from token counts.
6. Run `npx wrangler d1 migrations apply DB --remote`, `npm run dry-run`, and `npm run deploy`.
7. Check `/health`. Test first with a separate staging bot and separate database/queues. For staging copy the Wrangler config and change Worker name, D1 binding UUID, both queue names, bot ID/username and all three secrets; use `--config <staging-config>` on every Wrangler command. Never connect both environments to the same queues/database.

For local development copy `.dev.vars.example` to `.dev.vars`, fill local secrets and run `npm run dev`. Local queue/D1 behavior should be exercised on a supported workerd platform too.

## GitHub deployment

Set repository/environment secrets `CLOUDFLARE_API_TOKEN` and `WORKER_SECRETS`, repository variable `CLOUDFLARE_ACCOUNT_ID`, and configure the `production` environment approval policy. `WORKER_SECRETS` is a JSON object containing `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, and `OPENAI_API_KEY`; the workflow pipes it directly into Wrangler without logging its values. Commit the actual D1 UUID and bot identity before deployment. `Worker` workflow checks on pushes and PRs; dispatch it on `main` with `deploy=true` to apply migrations, deploy, and install runtime secrets. It deliberately does not change the Telegram webhook automatically.

## Cutover

Back up existing Mongo data if it exists. Stop Python polling before registering the webhook. Call Telegram `setWebhook` with JSON containing `url`, `secret_token`, and `allowed_updates: ["message", "callback_query"]`. Do not set `drop_pending_updates`. Use an HTTP client with credentials read from environment so the token never enters source, shell history or logs. Inspect `getWebhookInfo` for `url`, `pending_update_count` and `last_error_message`. A newly registered bot has empty D1 history; no automatic Mongo import is performed.

Staging acceptance: commands, group mention/reply, allowlist, repeated update IDs, two simultaneous prompts, timeout/429, queue publish failure then Cron recovery, deploy with existing history, cancellation during generation, crash after generation, and lost Telegram send acknowledgement. Confirm D1 records and queue retry/DLQ behavior, not just visible chat replies.

## Behavior and recovery

One active job per user, across groups. Jobs capture dialog/model/mode at admission. Duplicate update IDs do not create another completion. The outbox repairs queue publication failures. Claims use a lease and fencing token; a consumer saves the generated answer before sending. Queues may duplicate and reorder deliveries. Telegram does not support send idempotency: an interrupted send is marked `uncertain` and never automatically replayed. Inspect uncertain jobs manually before deciding to send anything again. Do not promise exactly-once delivery.

Replies are plain text chunks up to 4096 UTF-16 units. Generation uses a bounded recent context and a 90-second deadline; non-streamed responses are persisted before delivery. Streaming preview edits are deferred. `/cancel` is handled immediately outside the generation queue and prevents subsequent delivery once observed; an ongoing provider request may still finish and incur cost. Audio transcription and image generation return an explicit unsupported response until those provider APIs are validated. Edited messages are ignored. `/retry` submits the last prompt as a new turn without deleting prior history. Model settings initially offer only the configured default model. Usage reflects actual reported tokens; unavailable usage/cost is labelled unknown.

Logs contain identifiers and stage/error categories; avoid logging request bodies, provider responses or secrets. Monitor jobs in `failed`, `uncertain`, expired leases, unpublished outbox rows and dead-letter queue growth. Queue retry count and job attempt count are both bounded; Cron reconciles abandoned leases. D1 contains private conversations: scope operator access accordingly.

## Backup and rollback

Run `npx wrangler d1 export DB --remote --output <private-backup.sql>` before migrations; keep backups outside Git. Test restoration into a separate D1 database. Current initial migration is additive. For code rollback use Wrangler deployment/version rollback after checking schema compatibility. For rollback to Python: remove webhook (`deleteWebhook` without dropping updates), stop Worker consumption, and resume polling. New D1 conversations are not copied back to Mongo automatically; export them or explicitly accept a history discontinuity. Never start both polling and webhook consumers simultaneously. Cloudflare quotas and provider inference charges are separate; this design does not guarantee zero cost.
