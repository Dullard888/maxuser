# Architecture

## Layers

```text
Public API (MaxClient)
  ├── typed domain models + event emitter
  ├── services (auth, chats, messages, contacts, media, groups)
  ├── session provider (memory first; encrypted persistence later)
  ├── protocol adapter (versioned opcodes + payload schemas)
  └── transport interface
        └── WebSocket transport (first implementation)
```

## Design rules

- `MaxClient` is the stable public facade; internal protocol details do not leak into normal user code.
- Every request receives a monotonically increasing sequence number and a timeout.
- Incoming replies are correlated by sequence; unsolicited frames are dispatched as events.
- Reconnect uses bounded exponential backoff with jitter; never replay non-idempotent mutations automatically.
- Authentication secrets are redacted from errors and logs.
- Protocol definitions are versioned and fixture-backed.
- Unknown fields are preserved in raw diagnostic objects but not treated as trusted domain data.

## Milestones

### M0 — foundation (this scaffold)
Package, strict TypeScript config, typed protocol envelope, transport abstraction, request correlation and event surface.

### M1 — protocol verification
Capture sanitized WebSocket fixtures from an account controlled by the maintainer. Verify INIT, auth, login and heartbeat. No live credentials in tests.

### M2 — session/auth
Interactive code provider interface, optional 2FA provider, session serialization and secure storage adapter.

### M3 — read APIs
Current user, chats, chat metadata, history, contacts. Add pagination and rate-limit handling only after observing server behavior.

### M4 — messaging/events
Send/edit/delete, event stream, reconnect and deduplication. Mutations require explicit API calls and read-after-write verification where possible.

### M5 — media and groups
Upload/download, group members and administrative operations after protocol validation.

### M6 — release hardening
Compatibility matrix, docs, CI, security review, npm release and GitHub release.

## Transport decision

Implement WebSocket JSON first. The reverse-engineered documentation reports:
`wss://ws-api.oneme.ru/websocket` and envelope fields `ver`, `cmd`, `seq`, `opcode`, `payload`. This is a research lead, not a guarantee that these values remain current. Keep endpoint/version configurable and do not bake undocumented assumptions into domain services.
