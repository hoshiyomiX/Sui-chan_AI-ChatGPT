# Telegram formatting implementation ledger

Goal: render Markdown answers as structured Telegram messages with durable delivery and readable fallback; preserve original model history.
Spec: approved conversation plan (quotes, tables, code, inline styling, lists, math, footnotes, details; sanitized content; stable retries).

- [x] Parser, safe rich HTML, UTF-16 entities and chunking with regression tests.
- [x] Telegram API wrappers and definite format-rejection classification.
- [x] Persist versioned delivery payloads, acknowledgements and fallback before sending; preserve legacy partial answers.
- [x] Persona formatting guidance, documentation, full tests/typecheck/bundle and independent review.

Ruling: use the existing checkout on feat/telegram-formatting, consistent with prior work; main remains untouched until integration is requested.
Ruling: native rich messages require TELEGRAM_RICH_MESSAGES=true until verified in an explicitly designated test chat; default entities work without a new client feature. Native table/math/details display therefore waits for this rollout check.
Ruling: oversized/deep rich blocks degrade to entity chunks rather than risking server limits; all content remains readable, but native table layout can be lost for oversized tables.

Baseline: 77/77 tests pass. No live messages, merge, push or deployment authorized for this change yet.

Final review: fresh read-only reviewer found four Important issues, all reproduced before fixes: whitespace-only chunks, invalid footnote fragment entities/URL rejection fallback, inline delimiters swallowed by Markdown text scanning, and recursion before depth validation. Fixed all four and verified 94/94 tests, TypeScript typecheck, browser ESM bundle (328.9 KB), and git diff --check.

Ruling: cap standard-message entities at 100 per chunk, retaining text when additional styling is dropped; nesting above 64 levels uses iterative plain-text extraction. This avoids invalid payloads and stack overflow at the cost of styling for extreme input.

Live server acceptance/client appearance and Linux Wrangler dry-run remain unverified locally; Android does not support Wrangler's workerd binary. No deferred reviewer findings.
