# MaxUser

**Unofficial TypeScript client library for MAX user accounts.**

MaxUser is an independent, community-maintained project. It is not affiliated with or endorsed by MAX or VK. The user-account protocol is undocumented and may change without notice.

> Current status: architecture + transport foundation. No claim of verified live authentication or full API compatibility yet.

## Goals

- TypeScript-first, Node.js 20+
- User-account sessions (never commit credentials/session files)
- WebSocket transport behind a replaceable protocol adapter
- Typed messages, chats, contacts and events
- Explicit opt-in for actions that send, edit, delete or manage content
- Tests based on sanitized fixtures; live protocol tests are opt-in

## Install (development)

```bash
npm install
npm run typecheck
npm run build
```

## Planned public API

```ts
import { MaxClient } from "maxuser";

const client = new MaxClient({
  session: process.env.MAXUSER_SESSION,
});

client.on("message", (message) => {
  console.log(message.text);
});

// Authentication and transport handshake are being implemented and verified.
// await client.start();
```

## Project status

| Area | Status |
|---|---|
| Public client API and typed models | scaffold |
| WebSocket transport abstraction | scaffold |
| Protocol envelope and request correlation | scaffold |
| Authentication flow | research required |
| Session persistence/encryption | planned |
| Chats/messages/events | planned |
| Media | planned |
| Group/member management | planned |
| Live compatibility tests | not yet verified |

## Security

- Use only accounts and sessions you own or are authorized to operate.
- Never paste access tokens, SMS codes, passwords or session exports into issues.
- Session persistence will be opt-in and protected; raw secrets must not be logged.
- Respect service rules, user privacy and applicable law.

## Research sources

See [`docs/RESEARCH.md`](docs/RESEARCH.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
