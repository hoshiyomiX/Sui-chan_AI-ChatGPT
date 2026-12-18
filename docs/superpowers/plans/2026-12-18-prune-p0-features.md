# Prune P0 Broken Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove features that are provably dead or insecure in production: the unsupported `/reasoning` feature, unusable JEV model references, legacy tracked credentials, and the unused Python/Docker/Mongo stack.

**Architecture:** Keep the Worker chat, queue/delivery, formatting, routing, and Telegram command/API contracts unchanged except deleting reasoning plumbing end-to-end. Preserve already-applied D1 migration files. Delete legacy Python runtime and config files from the tree, then make documentation Worker-only.

**Tech Stack:** TypeScript on Cloudflare Workers, Node 24 `node:test`, D1, Cloudflare Queues.

**Spec:** Prior P0 review in this conversation (2026-12-18); no separate spec file.

## Global Constraints

- Never print, log, copy, or commit secret values.
- P0 only: do not add features, do not enable rich/sticker/draft/preview flows, do not rewrite D1 history.
- Keep D1 migrations `0001`–`0004` for deployed schema history; remove reasoning usage in code instead of deleting the migration.
- Keep existing persona behavior and delivery semantics unchanged.
- Run from `worker`: `npm run typecheck` and `npm test`; coverage script must produce no diff.

## Review Focus

- Legacy job rows containing `reasoning=1` must still complete via `generate` and `/retry` must not fail.
- `/reasoning` must be an unknown command and absent from `/help` and the synced command menu.
- Generated provider request bodies must never contain a `thinking` parameter.
- No legacy Python/Mongo/Docker/config files may remain tracked or present in the working tree.
- README must contain Worker-only instructions and no legacy Python/Docker/Mongo instructions.

### Task 1: Remove reasoning end-to-end

**Files:**
- Delete: `worker/src/reasoning.ts`
- Modify: `worker/src/commands.ts`, `worker/src/handlers.ts`, `worker/src/jobs.ts`, `worker/src/ai.ts`, `worker/src/database.ts`, `worker/src/types.ts`, `worker/scripts/evaluate-persona.ts`
- Test: `worker/tests/commands.test.ts`, `worker/tests/clients.test.ts`, `worker/tests/handlers.test.ts`, `worker/tests/database.test.ts`, `worker/tests/orchestration.test.ts`

**Interfaces:**
- Produces: `generate(env, messages, signal?, model?): Promise<AIResult>`; `Database.admit(..., target?, scope?)` without reasoning; `lastRequest` returns `{prompt}`.

- [ ] **Step 1: Write failing tests** for no `/reasoning` in `COMMANDS`/`renderHelp`, `/reasoning foo` replying unknown without creating a job, `/settings` omitting Reasoning, provider body lacking `thinking`, legacy `reasoning=1` job flag ignored during consume, and `/retry` admitting last prompt.
- [ ] **Step 2: Run tests to verify RED**: `cd worker && npm test` — new assertions fail against current behavior.
- [ ] **Step 3: Implement removal** from commands, handlers, settings, jobs, ai, database, types, evaluate-persona; delete `reasoning.ts`.
- [ ] **Step 4: Run typecheck + tests GREEN**: `cd worker && npm run typecheck && npm test`.
- [ ] **Step 5: Commit**: `git add -A worker && git commit -m "Remove unsupported reasoning feature"`.

### Task 2: Remove legacy stack, tracked configs, and stale docs

**Files:**
- Delete: `bot/`, `config/`, `static/`, `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `requirements.txt`
- Modify: `.gitignore`, `README.md`, `docs/cloudflare-deployment.md`, `docs/comet-persona.md`
- Test: `worker/tests/hygiene.test.ts`

**Interfaces:**
- Produces: repository tree without legacy paths; Worker-only README; docs without stale JEV/reasoning/Python-rollback claims.

- [ ] **Step 1: Write failing `worker/tests/hygiene.test.ts`** asserting legacy paths are absent and README has no Python/Docker/Mongo/config instructions, plus help/docs contain no JEV/reasoning feature claims.
- [ ] **Step 2: Run to verify RED**: `cd worker && node --experimental-strip-types --test tests/hygiene.test.ts` — fails because legacy files exist.
- [ ] **Step 3: Delete legacy files** with `git rm -r -- bot config static Dockerfile docker-compose.yml .dockerignore requirements.txt`; clean `.gitignore` entries for those paths; rewrite README Worker-only; update `docs/cloudflare-deployment.md` and `docs/comet-persona.md`.
- [ ] **Step 4: Run verification GREEN**: `cd worker && npm run typecheck && npm test && node --experimental-strip-types scripts/coverage-telegram.ts && git diff --exit-code -- ../docs/telegram-api-coverage.md`.
- [ ] **Step 5: Commit**: `git add -A && git commit -m "Remove legacy Python stack and tracked config"`.
