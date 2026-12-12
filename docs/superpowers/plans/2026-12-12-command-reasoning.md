# Command, persona and per-message reasoning execution ledger

Approved spec: conversation plan, amended to `/reasoning <pesan>` only. No automatic judge or persistent user toggle. `/retry` inherits the latest request's reasoning flag.

- [x] Shared command registry, safe aliases, truthful settings, scoped menu sync and CI integration.
- [x] Natural persona rules and varied dialogue examples, qualitative provider evaluation.
- [x] Atomic per-job reasoning snapshot, provider adapter, retries and migration tests.
- [x] Full verification and independent review.

Ruling: Continue the existing normal-checkout feature-branch workflow — avoids changing workspace arrangement; changes remain isolated from main by branch.
Ruling: No automatic production deployment or external command mutation during implementation — code and menu integration are reviewable first; production remains on its prior release.

Provider probe: 2026-12-12, selected free model, synthetic 17*23 prompt. `thinking:{type:"enabled"}` returned answer 391 plus a separate reasoning_content field (56 chars), 20 completion tokens. `disabled` returned 391 with no reasoning_content and 2 completion tokens. Both HTTP200. Do not persist the private reasoning content. Capability applies only to the tested endpoint/model.

Verification: initial RED for missing /reasoning, aliases, read-only settings and thinking payload; then GREEN. Menu-client test RED missing setMyCommands, then GREEN. Full suite 73/73, typecheck including scripts passed. Real SQLite tests apply both migrations and verify immutable reasoning on duplicate admission and retry claim.

Ruling: Verify only the known free model and exact HTTPS endpoint — compatibility of other models is unknown; their explicit reasoning requests are rejected rather than silently ignored.
Ruling: Raise reasoning requests to a bounded 3000 completion-token cap while retaining the 90-second deadline — reasoning and final output can share the provider budget; long tasks may still exhaust the cap or time out.

Final review: independent reviewer found group mention-only reasoning incorrectly admitted. Regression reproduced RED, fixed extraction before empty validation, then GREEN. Added capability negatives, populated-database migration preservation, menu inspect/partial-failure/rerun/mismatch tests. Script errors intentionally redact fetch errors including token-bearing URLs.

Live persona evaluation: eight synthetic cases returned successfully (2.9–34.5 seconds). Closure explanation accurate; arithmetic correction 391; formal answer had no emoji; serious follow-up stopped teasing; identity reply described fan-made persona. Limits: the greeting still asks a conversational question, identity reply adds a generic closing question, and success response copies a supplied example. This sample does not prove naturalness or consistency across all conversations. Private reasoning was never printed or stored.

Deferred minor: Telegram cannot enumerate historical chat-specific or other-language menus. Sync covers nine explicitly declared scope/language combinations; inspect custom overrides separately.
