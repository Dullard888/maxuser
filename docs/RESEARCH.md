# MAX user API research notes

Research snapshot: 2026-11-07. These are third-party, reverse-engineered references, not official protocol specifications.

## Projects and findings

1. [`mochensky/max-user-api`](https://github.com/mochensky/max-user-api) — Python async client over WebSocket; its own README explicitly calls it very early, raw and unstable. Useful as a feature inventory and architectural reference, not as a dependency or source to copy.
2. [`pr0bel1230/max-api-docs`](https://github.com/pr0bel1230/max-api-docs) — reverse-engineered protocol notes. Describes a JSON WebSocket envelope (`ver`, `cmd`, `seq`, `opcode`, `payload`), a WebSocket endpoint and a separate TCP/MessagePack transport. It documents INIT/login, chat retrieval, history and message operations. The repository is CC BY 4.0: if any text or substantial material is reused, attribution and license obligations apply. This project currently contains only our own summary and does not copy its documentation.
3. [`unosmm/max-messenger-mobile-api-unofficial`](https://github.com/unosmm/max-messenger-mobile-api-unofficial) — describes a mobile-app private API. Separate protocol surface; do not assume it is compatible with WebSocket.
4. [`sansmaster1982/maxim-messenger`](https://github.com/sansmaster1982/maxim-messenger) — Flutter client with a binary TCP/MessagePack implementation; useful for understanding the mobile transport, not a TypeScript implementation to port blindly.
5. [`@bruch/max-client`](https://www.npmjs.com/package/@bruch/max-client) — Bun/TypeScript client for the internal API. Its package README says Bun is required and Node.js is unsupported. Treat as a high-value interoperability reference; independently verify each behavior and do not copy code without checking its license.

## Engineering conclusions

- Keep transport, wire protocol, authentication, session storage and high-level methods separate.
- Start with the WebSocket JSON transport because the public reverse-engineered notes describe it as inspectable. Keep transport replaceable so a binary TCP transport can be added later.
- Treat opcode numbers, payload shapes, app versions and endpoints as **unverified protocol data** until reproduced against a test account and captured fixtures.
- An ACK is not sufficient proof that a mutation succeeded; verify by reading state back.
- Never scrape, publish or commit real user tokens, session cookies, phone numbers or private message contents.
- Do not implement bulk messaging, contact harvesting, anti-rate-limit evasion or other abuse-oriented features.

## Known unknowns / validation checklist

- Current endpoint and protocol version as of the target MAX client release.
- Whether the browser WebSocket protocol still accepts the documented envelope.
- Current INIT, SMS/QR auth, 2FA and token refresh payloads.
- Push/event frame format and heartbeat requirements.
- Pagination semantics and rate limits.
- Message/chat IDs: numeric vs 64-bit values and serialization.
- Media upload/download flow and signed URL expiry.
- Group membership and permission semantics.
- Whether official MAX terms permit the intended automation.

## Source citations

- https://github.com/mochensky/max-user-api
- https://github.com/pr0bel1230/max-api-docs
- https://github.com/unosmm/max-messenger-mobile-api-unofficial
- https://github.com/sansmaster1982/maxim-messenger
- https://www.npmjs.com/package/@bruch/max-client
