# Hermes Agent Railway Template (v2)

**Community-maintained** one-click deploy for [Hermes Agent](https://github.com/NousResearch/hermes-agent) **v2026.7.30** on [Railway](https://railway.com), with a built-in setup UI at `/setup`.

This is **not** an official Nous Research deployment path. Prefer the [official Docker guide](https://hermes-agent.nousresearch.com/docs/user-guide/docker) for the canonical container setup. Review this template (maintenance, pinned Hermes version in [`Dockerfile`](Dockerfile), and the public HTTP wrapper) before using it.

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/deploy/hermes-agent-1?referralCode=uXzB-u&utm_medium=integration&utm_source=template&utm_campaign=generic)

## Fresh deploy only

This is a **v2 greenfield** template. Use a **new Railway service** and a **new volume** at `/data/hermes`. Upgrading an old deploy by redeploying the same volume is not supported.

## What you get

- Hermes **messaging gateway** + OpenAI-compatible **HTTP API** on your public URL
- Web setup at **`/setup`** (no shell required)
- Platform webhook proxy on the same port:
  - **Teams** → `/api/messages`
  - **Telegram webhooks** → path from `TELEGRAM_WEBHOOK_URL` (default `/telegram`)
  - **Hermes webhooks** → `/webhooks/*`
- Hermes API + health → everything else proxied to internal port `8642`

## Quick start

1. Deploy from the Railway button (or fork this repo and connect it).
2. Add a **volume** mounted at **`/data/hermes`**.
3. Open **`https://<your-service>/setup`**.
4. Follow **Step 1** (AI key + model) and **Step 2** (Telegram) on the setup page — optional sections can stay collapsed.
5. Click **Save and restart gateway**, then message your bot on Telegram.

## How you chat

| Surface | How |
| -------- | ----- |
| **Telegram** (recommended) | Message your bot after `/setup` |
| **Discord / Slack / Teams** | Configure tokens in `/setup` |
| **HTTP API** | `POST /v1/chat/completions` with `Authorization: Bearer <API_SERVER_KEY>` |

This template does **not** run the interactive terminal `hermes` TUI on the server.

Docs: [Telegram](https://hermes-agent.nousresearch.com/docs/user-guide/messaging/telegram) · [Messaging gateway](https://hermes-agent.nousresearch.com/docs/user-guide/messaging) · [Docker](https://hermes-agent.nousresearch.com/docs/user-guide/docker) · [Team Telegram guide](https://hermes-agent.nousresearch.com/docs/guides/team-telegram-assistant)

## Security (public Railway URL)

The wrapper proxies Hermes on a **public** HTTPS URL. Matching the official Docker guidance:

- `API_SERVER_ENABLED=true` is set automatically (internal bind on `127.0.0.1:8642`; the wrapper exposes it publicly).
- **`API_SERVER_KEY` is required.** On first boot, the wrapper generates a random key into `${HERMES_HOME}/.env` if one is missing. View or rotate it under `/setup` → Optional — HTTP API.
- Call the API with `Authorization: Bearer <API_SERVER_KEY>`. Without a valid key, Hermes rejects API requests.
- Prefer messaging allowlists (`TELEGRAM_ALLOWED_USERS`, etc.) and keep `GATEWAY_ALLOW_ALL_USERS=false` unless you accept the risk.

## Configuration model

| Storage | Contents |
| -------- | --------- |
| `${HERMES_HOME}/.env` | API keys, bot tokens, gateway flags |
| `${HERMES_HOME}/config.yaml` | `model.default` and other Hermes config |

The setup UI writes both. **`LLM_MODEL` in `.env` is not used** (Hermes v0.14+).

## Teams on Railway

Register your bot messaging endpoint as:

```text
https://<your-railway-domain>/api/messages
```

The wrapper forwards that path to Hermes’s internal Bot Framework listener (port `3978` inside the container).

## Telegram webhooks (optional)

Default is long polling (no public webhook URL required). For webhook mode, set in `/setup`:

- `TELEGRAM_WEBHOOK_URL` = `https://<your-railway-domain>/telegram`
- `TELEGRAM_WEBHOOK_SECRET` = a long random string

## HTTP API

| Endpoint | Description |
| -------- | ------------- |
| `GET /setup/healthz` | Wrapper + gateway readiness |
| `GET /health` | Hermes health (proxied) |
| `GET /v1/models` | Models list |
| `POST /v1/chat/completions` | Chat |

Use the generated or user-set **`API_SERVER_KEY`** for all `/v1/*` and authenticated Hermes API routes.

## Updating Hermes

Bump `HERMES_REF` in [`Dockerfile`](Dockerfile) (e.g. `v2026.7.30`) and redeploy. For a clean upgrade, use a new volume and re-run `/setup`.

## Maintainer notes

See [ARCHITECTURE.md](ARCHITECTURE.md) for process layout and ports.
