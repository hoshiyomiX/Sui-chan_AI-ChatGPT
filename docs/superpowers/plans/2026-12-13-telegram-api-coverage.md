# Telegram API coverage execution

Execute the eight stages approved in conversation. Preserve the Comet persona,
credentials, durable final delivery, uncertain-send fencing and production settings.
Do not send live chat messages, deploy, merge or activate paid/admin features.

## Task 1: Inventory contracts
Snapshot official API index, rich-method index, Update and method/type documents.
Generate a typed method/parameter catalog with source links and explicit coverage.
Test discovery and required/optional field parsing against independent fixtures.

## Task 2: Client foundation
Expose typed API calls using the catalog, multipart attachments, configurable
HTTPS origin, bounded file download and migration hints. Keep sanitized errors,
deadline, rate limit handling, and conservative uncertainty for mutations.
Test real Request serialization and rejected/malformed/uncertain responses.

## Task 3: Routing and contexts
Validate update envelopes; route all known event families explicitly with extension
handlers and visible ignored/unsupported outcomes. Preserve reply/topic targets
through job persistence. Isolate conversation history by user/chat/topic without
reassigning old shared history. Test SQLite migration, duplicate admission and
cross-chat/topic isolation; test command replies and queued deliveries.

## Task 4: Assistant UX
Add best-effort typing and optional ephemeral draft preview; durable send remains
the final authority. Only enable real streaming when provider deltas are supported.
Support stopped-generation cancellation with authenticated scope. Test failure
isolation and immutable delivery target. Document live rich-rendering limits.

## Task 5: Media and interactions
Expose typed media/interaction methods and file transfers. Parse caption inputs
without claiming AI can inspect media. Handle inline callbacks safely. Test payloads
and provider limitations; retain explicit media-only capability responses.

## Task 6: Administration
Provide an explicit administrative operation boundary with user/bot permission
checks. No public unrestricted Telegram proxy. Test rejected and allowed actors.

## Task 7: Specialized modules
Expose categorized Business, Mini App/widget, payments/Stars/gifts, games,
Passport and managed-bot contracts. Route opt-in event handlers without inventing
payment fulfillment or business policy. Add Mini App data authentication.
Test forged/expired data and disabled handlers. Mark product workflows pending.

## Task 8: Verification and rollout
Run full tests, typecheck, catalog checks and supported build check. Record platform
limitations and staging checklist for rights/account-dependent and visual tests.
Review the branch once with a fresh reviewer, fix material findings and report
remaining product workflows and live checks explicitly.

## Execution decisions

The approved plan provides feature families, not business rules for selling goods,
moderating chats or managing other bots. Build their typed integration boundaries;
do not fabricate user-facing policies. API contract availability is distinct from
end-to-end product support. Live staging requires designated chats/account access.
