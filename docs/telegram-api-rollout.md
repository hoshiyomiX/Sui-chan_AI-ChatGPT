# Telegram integration rollout

This branch adds the API integration surface and assistant foundations. It does
not make every Telegram feature a Comet product workflow. See the per-method
[coverage matrix](telegram-api-coverage.md). Credentials and production settings
are unchanged.

## Prepare deployment

1. Run `cd worker && npm ci && npm test && npm run typecheck` on Linux, followed
   by `npm run dry-run`. Android cannot execute Wrangler's native build tools.
2. Run `node --experimental-strip-types scripts/coverage-telegram.ts` and review
   the coverage diff. Refresh the snapshot only intentionally using
   `scripts/snapshot-telegram.ts`, then regenerate coverage.
3. Back up D1 and apply migrations `0004_contexts.sql` and
   `0005_command_replies.sql` before deploying this code. `0004` adds context
   records and nullable job destination fields; previous dialogs remain intact.
   New scoped conversations start empty to prevent sharing old private/group
   history. Old jobs retain their original destination behavior. `0005` adds
   per-update reply state for durable command and busy replies.
4. Leave specialized handlers disabled and paid/admin features unexposed until
   their product policy, account rights and end-to-end tests are defined.
5. Keep `TELEGRAM_DRAFT_PREVIEW` unset initially. The Worker never calls
   `setWebhook` or changes `allowed_updates`; webhook updates are manual. First
   call `getWebhookInfo` and record the existing URL and allowed update kinds; it
   does not return `secret_token`. Reuse the existing `TELEGRAM_WEBHOOK_SECRET`
   from the deployed Worker secret store, or rotate it deliberately if it is no
   longer available. To enable the preview on the staging bot only, call
   `setWebhook` with the existing `url` and that `secret_token`, preserve every
   existing allowed kind, add `stopped_message_generation` to `allowed_updates`,
   and do not set `drop_pending_updates`. Inspect `getWebhookInfo` again
   afterward. Typing hints are best-effort; the opt-in draft is a temporary
   thinking placeholder, not streaming model tokens. It expires after 30 seconds;
   final delivery is durable.
6. `TELEGRAM_API_BASE_URL`, when used, must be an operator-controlled HTTPS origin;
   it receives the bot credential. The default remains api.telegram.org.

## Staging acceptance

- Private chat, group mention, forum topic and direct-message topic: verify replies
  and command replies stay at the original destination, including a queued retry.
- Alternate private/group/topic requests and `/new`, `/retry`: no shared history.
- Force 429, rejected formatting and a lost acknowledgement: final delivery keeps
  its frozen payload and target; uncertain sends are never replayed.
- With previews enabled, reject the draft/typing API request and confirm final
  delivery still succeeds. Stop the correct private draft, and verify another
  topic or another user's draft cannot cancel it.
- Caption input is text-only, with a provider limitation notice; voice/image
  inspection and transcription remain unavailable until a capable provider is
  integrated. Verify media-only replies explain that limitation.
- Verify rich HTML on intended Telegram clients, including fallback and long
  answers. Rendering/server acceptance remains unverified in this workspace.
- Exercise every newly enabled event extension with authorized/account-specific
  fixtures. Handlers own deduplication and fulfillment; disabled events only log
  metadata. Do not enable payments on the strength of a typed wrapper.
- Admin integrations must use `adminOperation` with an independently authenticated
  actor ID. It checks actor and bot permissions for the explicitly listed methods.
  Other administrative methods require a policy boundary before exposure.
- Mini Apps must validate raw `initData` using `verifyWebAppData` before trusting
  its user fields. Apply application authorization and replay/session controls
  separately; cryptographic validation alone does not authorize a transaction.

## Remaining product work

Provider delta streaming, media analysis/transcription, edit reconciliation,
inline/guest/widget UX, group moderation policy, Business automation, payments
and fulfillment, Stars/gifts, Passport processing, games and managed-bot lifecycle
still need product-specific implementations and live acceptance. Transport/type
coverage must never be presented as completion of these workflows.

Command replies are recorded in D1 as `pending` or `sent`. A duplicate delivery
retries a pending reply and suppresses a sent one, so a failed or interrupted
send converges to at-least-once delivery. A crash after Telegram accepted a reply
but before the `sent` mark is persisted can duplicate that reply on retry.
Overlapping duplicate deliveries while a reply is still `pending` can both rebuild
and attempt delivery; commands with side effects such as `/new` are not
exactly-once. Prompt jobs still use lease fencing and mark interrupted sends `uncertain` without
automatic replay. Per-user concurrency limits remain shared across the user's
scoped conversations.

Admission selects the current dialog within its transaction, including when a
reset raced with prompt preparation. `/retry` repeats the selected prompt in the
current dialog; it never restores the selected prompt's former conversation.
Promotion helpers explicitly send false for omitted privileges, avoiding channel
defaults that could grant rights the initiating actor did not request.

## Execution decisions and remaining review items

- Work ran in an isolated branch under the execution authorization; main and
  production were untouched. Extra worktree consent was not requested.
- Specialized APIs receive integration boundaries while product workflows remain
  pending. This leaves further product development, avoiding invented business rules.
- Results remain `unknown` until narrowed by consumers. The cost is consumer work
  and incomplete result-type coverage; parameter contracts have stricter fixtures.
- Shared transport/context changes were committed as one integrated change rather
  than separate commits per stage. The cost is less granular history.
- Admission uses the current transactional dialog. A retry prepared before a reset
  can repeat that single selected prompt in the new dialog, without old history.
- Live rendering/account rights and Linux build remain unverified. Operators must
  complete staging before enabling features; local tests cannot establish these.
- Deferred minor: `guest_message` currently receives object-envelope validation,
  rather than full message validation. Its extension must remain disabled until
  input validation is supplied. Other optional handlers also own payload validation.
