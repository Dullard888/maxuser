import type { MaxEventMap, MaxEventName } from "../events/event-map.js";
import { TypedEmitter } from "../events/typed-emitter.js";
import { ProtocolConnection } from "../protocol/connection.js";
import { WebSocketTransport } from "../transport/websocket-transport.js";

export interface MaxClientOptions {
  /** Private session token from your own account. Do not commit it. */
  session?: string;
  /** Override only for protocol research and controlled testing. */
  endpoint?: string;
  protocolVersion?: number;
  requestTimeoutMs?: number;
}

export class MaxClient {
  readonly #events = new TypedEmitter();
  readonly #options: MaxClientOptions;
  #connection?: ProtocolConnection;

  constructor(options: MaxClientOptions = {}) { this.#options = options; }

  on<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#events.on(event, listener);
    return this;
  }

  once<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#events.once(event, listener);
    return this;
  }

  off<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#events.off(event, listener);
    return this;
  }

  /** Connects transport only. Authentication handshake is intentionally not guessed yet. */
  async connect(): Promise<void> {
    if (this.#connection) return;
    const transport = new WebSocketTransport(this.#options.endpoint ?? "wss://ws-api.oneme.ru/websocket");
    const connection = new ProtocolConnection(transport, {
      protocolVersion: this.#options.protocolVersion,
      requestTimeoutMs: this.#options.requestTimeoutMs,
    });
    await connection.connect();
    this.#connection = connection;
    this.#events.emit("connected");
  }

  async disconnect(): Promise<void> {
    const connection = this.#connection;
    this.#connection = undefined;
    if (connection) await connection.close();
    this.#events.emit("disconnected");
  }

  /** Reserved for the verified authentication implementation in the next milestone. */
  async start(): Promise<never> {
    if (!this.#options.session) throw new Error("No session supplied. Interactive authentication is not implemented yet.");
    throw new Error("Authentication protocol is not yet verified; use connect() for transport smoke tests only.");
  }
}
