# P0 Follow-up Reliability Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the remaining P0 follow-up items from the reviewed queue: durable command replies, stale diagnostic CI cleanup, dead database helper removal, and staged webhook prerequisite documentation.

**Architecture:** Keep the existing Worker, D1, Queues, and job outbox design intact. Add reply state columns to `updates` and an explicit `pending -> sent` command-reply lifecycle with at-least-once retry semantics. Delete the stale diagnostic workflow instead of reviving its old provider probe. Remove unused database helpers while keeping deployed migration history. Document the manual Telegram webhook prerequisite for draft preview.

**Tech Stack:** TypeScript on Cloudflare Workers, D1/SQLite migrations, Node 24 `node:test`, GitHub Actions.

**Spec:** Reviewed P0 follow-up recommendations in this conversation (2026-12-19).

## Global Constraints

- Never print, copy, or log secret values.
- Do not add features from the P1/P2 backlog (stickers, voice/image input, image generation, rich/draft activation).
- Keep deployed D1 migration history (`0001`-`0004`) intact; add new migration `0005`.
- Preserve existing Telegram destination wrapping and deduplication for job admissions.
- Reply retry semantics are at-least-once: a crash after a successful Telegram send but before marking sent may resend once on Telegram retry.
- Use TDD: write failing tests, watch fail, implement minimal code, watch pass.
- Verify with `npm run typecheck` and full `npm test` in `worker/`.

## Review Focus

- Duplicate Telegram delivery of a command after a successful send must not resend it.
- A command crash between recording state and sending must resend the same reply on retry.
- Busy notices must survive a failed send and be retried, but not repeated after sent.
- Legacy `updates` rows with `reply_state IS NULL` (job admissions and pre-migration rows) must never trigger reply resend.
- Deleted diagnostic workflow must not remain on `main`; docs must state the manual `setWebhook` / `allowed_updates` prerequisite.

---

### Task 1: Durable command replies with at-least-once retry

**Files:**
- Create: `worker/migrations/0005_command_replies.sql`
- Modify: `worker/src/database.ts`, `worker/src/handlers.ts`
- Test: `worker/tests/database.test.ts`, `worker/tests/handlers.test.ts`, `worker/tests/webhook.test.ts`

**Interfaces:**
- Produces:
  - `Database.claimReply(updateId: number): Promise<{text: string | null} | null>`
  - `Database.setReplyText(updateId: number, text: string): Promise<void>`
  - `Database.finishReply(updateId: number): Promise<void>`
- `admit` marks a newly inserted busy update row with `reply_state = 'pending'` (no job created); accepted job rows keep `reply_state NULL`.

- [ ] **Step 1: Write failing tests**

Add database tests for claim/set/finish lifecycle, legacy NULL rows, and busy admission marking pending. Update database and webhook test setup to apply `0005_command_replies.sql`. Add handler fixture support for `claimReply`, `setReplyText`, `finishReply`, and tests:
- failing send on `/help` then retry delivers exactly one reply; third duplicate does nothing;
- crash after successful send before `finishReply` resends on retry (at-least-once);
- busy notice failed send retries, then deduplicates;
- unsupported media reply failed send retries, then deduplicates.

- [ ] **Step 2: Verify RED**

Run: `cd worker && npm test`
Expected: new tests fail because `0005_command_replies.sql` / reply methods / handler behavior are missing.

- [ ] **Step 3: Implement**

Create migration adding `reply_state TEXT CHECK (reply_state IN ('pending','sent'))` and `reply_text TEXT` to `updates`.
Implement database methods:
- `claimReply`: insert pending row if absent; return `{text:null}` when fresh or `{text}` when existing pending row; return `null` for missing/sent/legacy rows.
- `setReplyText`: update pending row text.
- `finishReply`: mark pending row sent.
- `admit`: append a batch statement marking newly admitted busy update rows pending when no job exists for that update.
Implement handler helper `replyOnce(db,tg,updateId,chatId,build)` and route command replies, media/empty-prompt replies, busy notices, and duplicate pending replies through it. Keep callbacks and job admission behavior unchanged.

- [ ] **Step 4: Verify GREEN**

Run: `cd worker && npm run typecheck && npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

`git add worker && git commit -m "Make command replies durable across retries"`

### Task 2: Delete stale diagnostic workflow

**Files:**
- Delete: `.github/workflows/diagnose-worker.yml`
- Test: `worker/tests/hygiene.test.ts`

- [ ] **Step 1: Write failing test** asserting `.github/workflows/diagnose-worker.yml` does not exist and no tracked workflow probes `llm.ngodeai.net`.
- [ ] **Step 2: Verify RED** — `cd worker && node --experimental-strip-types --test tests/hygiene.test.ts` fails.
- [ ] **Step 3: Delete the workflow** (`git rm .github/workflows/diagnose-worker.yml`).
- [ ] **Step 4: Verify GREEN** — hygiene test passes.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "Remove stale diagnostic workflow"`.

### Task 3: Remove unused database helpers

**Files:**
- Modify: `worker/src/database.ts`
- Test: `worker/tests/database.test.ts`, `worker/tests/handlers.test.ts`

- [ ] **Step 1: Write failing test** asserting `Database` no longer exposes `setMode`, `setModel`, or `lastPrompt` and consolidate `lastRequest` coverage.
- [ ] **Step 2: Verify RED** — run `cd worker && npm test`.
- [ ] **Step 3: Implement** — delete `setMode`, `setModel`, `lastPrompt`; update tests and handler fixture to use `lastRequest`.
- [ ] **Step 4: Verify GREEN** — `cd worker && npm run typecheck && npm test`.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "Remove unused database helpers"`.

### Task 4: Document manual webhook prerequisite for draft preview

**Files:**
- Modify: `docs/cloudflare-deployment.md`, `docs/telegram-api-rollout.md`
- Test: `worker/tests/hygiene.test.ts`

- [ ] **Step 1: Write failing test** asserting deployment docs describe manual `setWebhook` / `getWebhookInfo` and adding `stopped_message_generation` to `allowed_updates` without `drop_pending_updates`.
- [ ] **Step 2: Verify RED** — run hygiene test.
- [ ] **Step 3: Update docs** with the operator runbook step and note the Worker workflow deliberately does not change the webhook.
- [ ] **Step 4: Verify GREEN** — full `npm run typecheck && npm test`.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "Document draft preview webhook prerequisite"`.
