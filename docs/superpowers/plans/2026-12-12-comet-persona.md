# Comet Persona Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Permanent Super Idol ☆ Comet-chan assistant with natural Indonesian–romaji dialogue.
**Architecture:** One versioned persona supplies generation instructions and Telegram copy. Old persisted mode IDs no longer select alternate identities. Preserve durable delivery and previously generated answers.
**Tech Stack:** TypeScript, Workers, D1, Queues, Node tests.
**Spec:** User-approved conversation: Comet-chan, sweet expressive confident idol, playful teasing, occasional kawaii/kitaa/gomen; calm accurate serious/technical assistance. Honest fan AI identity. Specific dialogue is adaptation, not verified canon.

## Global Constraints
Preserve current model, Telegram identity, secrets, D1 data and job fencing. No deployment in this change. No forced romance, fabricated biography, hostile threats or romaji quota.

## Review Focus
Legacy artist mode must work for text; stale buttons cannot clear history; saved results must resume unchanged; old history cannot override the system identity; commands remain deduplicated.

### Task 1: Permanent generation persona
**Files:** worker/src/persona.ts, worker/src/jobs.ts, worker/tests/persona.test.ts.
**Interfaces:** PERSONA_ID, PERSONA_NAME, SYSTEM_PROMPT, WELCOME string exports.
- [x] Add provider-input capture test for old artist mode and watch it fail.
- [x] Implement persona module and replace mode prompt selection.
- [x] Run suite and typecheck.

### Task 2: Commands and compatibility
**Files:** worker/src/handlers.ts, worker/tests/handlers.test.ts, docs/comet-persona.md.
**Interfaces:** Admission always snapshots PERSONA_ID; stale mode buttons respond without changing state.
- [x] Add welcome, stale callback and legacy user admission tests; watch failures.
- [x] Replace mode menus with persona description; update all bot-facing copy to Indonesian with restrained romaji. Retire unused Worker modes bundle.
- [x] Document audit, sources, evaluation scenarios and unresolved issues.
- [x] Run suite, typecheck, browser bundle, diff check and independent review.

## Ledger
Ruling: User requested plan plus immediate execution; execute inline on feat/comet-persona in current checkout as previously established.
Ruling: Preserve context/delivery database contracts. Room isolation, command outbox, streaming and credential cleanup require separate migrations or deployment decisions and remain explicitly documented audit items.

Verification: 63/63 tests pass, typecheck passes, browser ESM bundle succeeds (34.6 KB). Provider behavior has not been evaluated live; automated checks prove instruction assembly, not personality fidelity. Wrangler native Android runtime remains unsupported; dry-run must run on Linux CI.
Final independent review: no Critical/Important findings; reviewer also verified 63 tests, typecheck, diff check and absence of deleted-bundle references.
