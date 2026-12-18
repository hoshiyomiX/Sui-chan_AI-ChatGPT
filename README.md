# Super Idol ☆ Comet-chan Telegram Assistant

Cloudflare Workers implementation using TypeScript, D1, Queues and the configured provider model (`deepseek-v4.1-flash-free` at `https://100milionseek.top/v1`). See [deployment instructions](docs/cloudflare-deployment.md) for setup, secrets, cutover, verification and rollback.

The Worker uses a permanent fan AI persona with Indonesian–Japanese romaji dialogue. See [persona behavior and configuration audit](docs/comet-persona.md) for compatibility, evidence and known limitations. This is not an official hololive service.

## Commands

- `/start` – Introduction
- `/new` – Start a new dialog
- `/retry` – Send the last prompt again as a new turn
- `/cancel` – Request cancellation of the active generation
- `/persona` – Show the Comet-chan persona information
- `/settings` – Show the current model and defaults
- `/usage` – Show recorded token usage for this conversation
- `/help` – Show help
- `/help_group_chat` – Show group chat guidance

Compatibility aliases `/mode` and `/balance` remain available. Voice transcription, image generation, stickers and streaming preview edits are not implemented and return explicit unsupported or plain-text behavior.

## Setup

Follow [docs/cloudflare-deployment.md](docs/cloudflare-deployment.md). Never put tokens, API keys or webhook secrets in tracked files. Configuration lives in Cloudflare Worker vars and encrypted secrets; D1 migrations live in `worker/migrations/`.

## Development

Use Node 24 on Linux/macOS/Windows or GitHub Actions; Wrangler does not support Android.

```sh
cd worker
npm ci
npm run typecheck
npm test
```

Run `npm run dry-run` to validate the Worker bundle and `npm run deploy` from a supported environment after applying D1 migrations.

## Contributors

Original project by [@karfly](https://github.com/karfly/chatgpt_telegram_bot); adapted here as a Cloudflare Workers bot.
