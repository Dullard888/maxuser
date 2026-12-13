import { MaxEnvelopeSchema, CMD_ACK, CMD_ERROR, CMD_REQUEST, DEFAULT_PROTOCOL_VERSION } from "./envelope.js";
import type { MaxEnvelope } from "./envelope.js";
import type { Transport } from "../transport/transport.js";
import { MaxProtocolError, MaxTimeoutError } from "../errors.js";

interface Pending {
  resolve: (value: MaxEnvelope) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}
export interface ConnectionOptions {
  protocolVersion?: number;
  requestTimeoutMs?: number;
}

export class ProtocolConnection {
  readonly #transport: Transport;
  readonly #version: number;
  readonly #timeout: number;
  readonly #pending = new Map<number, Pending>();
  #seq = 0;
  #removeMessage?: () => void;

  constructor(transport: Transport, options: ConnectionOptions = {}) {
    this.#transport = transport;
    this.#version = options.protocolVersion ?? DEFAULT_PROTOCOL_VERSION;
    this.#timeout = options.requestTimeoutMs ?? 15_000;
  }

  async connect(): Promise<void> {
    await this.#transport.connect();
    this.#removeMessage = this.#transport.onMessage((raw) => this.#handleFrame(raw));
  }

  async close(): Promise<void> {
    this.#removeMessage?.();
    this.#removeMessage = undefined;
    for (const [id, pending] of this.#pending) {
      clearTimeout(pending.timer);
      pending.reject(new MaxProtocolError(`Connection closed with request ${id} pending`));
    }
    this.#pending.clear();
    await this.#transport.close();
  }

  request(opcode: number, payload: unknown): Promise<MaxEnvelope> {
    const seq = ++this.#seq;
    const frame = { ver: this.#version, cmd: CMD_REQUEST, seq, opcode, payload };
    return new Promise<MaxEnvelope>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(seq);
        reject(new MaxTimeoutError(seq, this.#timeout));
      }, this.#timeout);
      this.#pending.set(seq, { resolve, reject, timer });
      try { this.#transport.send(JSON.stringify(frame)); }
      catch (error) {
        clearTimeout(timer);
        this.#pending.delete(seq);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  #handleFrame(raw: string): void {
    let parsed: unknown;
    try { parsed = JSON.parse(raw); }
    catch { throw new MaxProtocolError("Received non-JSON frame"); }
    const result = MaxEnvelopeSchema.safeParse(parsed);
    if (!result.success) throw new MaxProtocolError("Invalid MAX protocol envelope", result.error);
    const frame = result.data;
    const pending = this.#pending.get(frame.seq);
    if (pending && (frame.cmd === CMD_ACK || frame.cmd === CMD_ERROR)) {
      clearTimeout(pending.timer);
      this.#pending.delete(frame.seq);
      if (frame.cmd === CMD_ERROR) pending.reject(new MaxProtocolError("MAX returned an error frame", frame.payload));
      else pending.resolve(frame);
    }
    // Unsolicited event routing is added with the event decoder in M1/M2.
  }
}
