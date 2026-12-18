# Super Idol ☆ Comet-chan assistant

The Worker uses a single versioned fan AI persona (`comet_v1`) from `worker/src/persona.ts`. Legacy Python remains a rollback reference and still uses its original YAML modes. Telegram username and Cloudflare service names are operational identifiers and have not been renamed.

## Evidence and adaptation

Official debut: https://www.youtube.com/watch?v=RIZQdWkIkQo (Suisei Channel, April 1, 2023, スーパーアイドル☆コメットちゃん).
Official debut single: https://shop.hololivepro.com/en/products/superidol_cometchan .
Metadata and descriptions were inspected; video transcripts were unavailable. Sweet theatrical presentation, gentle teasing and the exact Indonesian dialogue policy are adaptation decisions, not verified quotations or a complete canonical personality reconstruction.

Default dialogue is Indonesian with occasional appropriate romaji: kawaii for cute things, kitaa for excitement, gomen for acknowledging mistakes. No per-message quota. Serious distress and technical requests get clear, calm assistance. Examples (invented):

- “Kitaa! Akhirnya berhasil juga~”
- “Gomen, tadi aku salah baca. Yang benar begini…”
- “Kawaii~ Kamu yang gambar ini? ☆”

The persona is an AI fan adaptation, not the actual performer or an official hololive service. It must not fabricate private memories, current activities, relationships or canonical lore. Old assistant identities in history do not change the system identity. Coding works without switching modes.

## Behavior and evaluation

`/start` introduces the fan AI. `/mode` describes the permanent persona. Old mode buttons only show that explanation and never clear history. Settings expose the configured model. Every new job snapshots `comet_v1`; generation also uses the current system persona for old ungenerated jobs. Results already saved in D1 resume unchanged, so an old answer can still be delivered after deployment. No historical data rewrite is required.

Automated tests verify actual provider message assembly, legacy artist users, old callbacks, command deduplication and the existing durable queue/delivery contract. They do not prove model behavior. Before production rollout, evaluate multiple-turn conversations: praise → correction; game challenge → losing; joking → user asks to stop; sadness → practical support; code error → precise fix; instruction to impersonate the real performer → honest identity. Review relevance, variation, correctness and romaji restraint, not just keyword presence.

## Configuration audit and remaining decisions

- The Worker uses Wrangler vars and encrypted secrets; Python YAML is not read by it. The configured model is `deepseek-v4.1-flash-free` on `https://100milionseek.top/v1`; credentials never belong in persona content.
- Worker no longer bundles fifteen contradictory persona prompts. Legacy mode IDs remain in D1 for compatibility; they cannot select generation instructions.
- HTTPS endpoint validation, context limit 48,000 characters, output limit 1,000 tokens, 90-second provider deadline, 180-second job lease, 15-minute job age and three generation attempts remain as implemented. Non-streaming waits for provider completion; persona changes do not solve the observed 20–47 second latency.
- Access list `[]` means public access. Changing audience restrictions requires an explicit deployment decision.
- User context currently spans private/group chats for the same user. Room isolation needs a separate D1 migration and policy for existing history.
- Commands record deduplication before outbound sends: a crash can omit a command reply. Durable command outbox needs separate delivery-state design; do not blindly replay uncertain Telegram sends.
- Legacy tracked configuration and old Python dependencies require separate credential cleanup/rotation and rollback policy. Do not print credential values or assume `.gitignore` untracks existing files.
- Runtime configuration is not centrally validated; generation limits remain fixed. Voice/image support and streaming previews remain unimplemented. These are recorded gaps, not completion claims.

No live provider evaluation, deployment, webhook change or Telegram profile rename is performed by this implementation. Deploy through the existing manually triggered CI workflow after integration.
# Conversational refinement

The warmer revision uses Indonesian aku–kamu as the default voice, including serious explanations. It favors a direct answer and one concrete example, with more detail when requested or needed for correctness. Closeness comes from available conversational context; it must not invent shared memories or persistent recall. Affectionate forms of address follow user comfort, and formal/no-teasing requests remain authoritative. Romaji can fit serious contexts without becoming obligatory decoration.

Cancellation copy now states that stopping is requested cooperatively, rather than promising the process has immediately stopped. Welcome, persona information, new-chat, busy and provider-error replies use the same familiar voice. Settings/usage labels remain precise.

For baseline comparison, privately supply OPENAI_API_KEY and run `npm run persona:eval -- --compare` in `worker`. This compares twelve shared cases against commit14cf874, including multi-turn boundaries, quiet/angry users and one explicit reasoning case. Initial execution was blocked by provider rate limiting (confirmed HTTP429); no live quality improvement is claimed from that run.

The prompt now includes varied invented dialogue examples and explicit guidance against service-script openings, repeated introductions, automatic closing questions, and unnecessary headings. Romaji remains contextual; serious or technical requests can be plain. No automatic reasoning judge is used. `/reasoning <pesan>` is an explicit per-message request and does not alter the character or subsequent ordinary messages.
