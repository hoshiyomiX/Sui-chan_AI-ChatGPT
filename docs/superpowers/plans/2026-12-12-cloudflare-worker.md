# Cloudflare Worker implementation ledger

Approved scope: migrate Telegram bot to TypeScript Workers, D1, Queues and Cron; retain Python reference. RunComputer base URL https://api.runcomputer.id/v1 and default model deepseek-v4.1-flash-1017 (user correction). Secrets never enter source control.

Live validation: standard deepseek-v4.1-flash returned 402 insufficient_quota; user selected free deepseek-v4.1-flash-1017, which returned HTTP 200, text and actual usage (35 input/12 output tokens). Cloudflare account, D1/Queues list and workers subdomain APIs all returned 200. No external resources created.

- [x] D1 schema and transactional job/outbox state machine with leases and cancellation
- [x] AI and Telegram clients with deadlines, usage, chunking, error classification
- [x] Commands, modes, context, groups, authorization, webhook and queue orchestration
- [x] CI, deployment instructions, local verification and independent review

Ruling: use a dedicated feature branch in the existing clean checkout, avoiding an additional worktree consent round. Original Python files stay intact.
Ruling: use non-streamed persisted completions first so retries cannot replay partial generated answers; streaming is deferred until a durable preview-message protocol is verified. User receives the final response in chunks.
Ruling: voice/image return explicit unavailable messages until the provider endpoints are verified.

Correctness requirements: D1 unique update IDs and one active job/user; durable outbox repair; queue unordered/at least once; claim with expiring lease token; persist generation before send; never blindly replay uncertain Telegram delivery; cancel bypasses queue; bounded attempts and deadlines. Model/mode/dialog captured on admission. Plain text Telegram replies avoid parse errors. No historical cost estimates.

Verification before independent review: 49/49 Node tests pass, `npm run typecheck` passes, esbuild browser ESM bundle passes (41.1 KB). `npm run dry-run` fails at workerd platform detection on Android arm64; Linux CI includes this check. SQLite tests execute real SQL through a D1-shaped adapter, not a local Cloudflare runtime. Queue publication failure followed by duplicate webhook retry is covered end-to-end. Dependency audit reports zero vulnerabilities.

Live validation also confirms the selected provider supports SSE with DONE and usage; preview streaming remains deferred by the durable-delivery ruling above. Telegram getMe verifies the configured bot identity. GitHub repository read API confirms token access and push permission; token is never persisted. No remote mutations have been performed.

Ruling: terminal provider errors use a persisted user-readable error response without adding fabricated token usage or successful turns to history. `/retry` reads the latest admitted prompt, including failed generations.
Ruling: commands deduplicate before their side effects, so a crash can omit a command acknowledgement; conversational prompt recovery is transactional. This limitation is documented rather than claiming exactly-once outbound delivery.

Final review: independent reviewer found no Critical issues and three Important issues. All were reproduced then fixed in one pass:
- Atomic idle rotation now happens inside admission; duplicate/busy prompts cannot detach the user's dialog. SQL rollback and duplicate snapshots covered.
- Saved-answer delivery retries no longer depend on generation attempts. A real SQLite integration test covers successful third generation, Telegram 429, cooldown, and delivery without regeneration.
- Provider Retry-After seconds and HTTP dates propagate into durable retry deadlines and queue retries.

Final verification: `npm ci --ignore-scripts` succeeds on Android, `npm test` passes 60/60, `npm run typecheck` passes. No credential patterns found in new source/config/docs/tests. Linux Wrangler dry-run and live D1/Queues delivery remain deployment gates. No deployment, webhook cutover, GitHub push, or remote resource mutation performed.
