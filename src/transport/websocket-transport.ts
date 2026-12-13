import WebSocket from "ws";
import { MaxConnectionError } from "../errors.js";
import type { Transport } from "./transport.js";

export class WebSocketTransport implements Transport {
  #socket?: WebSocket;
  readonly #url: string;
  constructor(url: string) { this.#url = url; }

  async connect(): Promise<void> {
    if (this.#socket?.readyState === WebSocket.OPEN) return;
    const socket = new WebSocket(this.#url);
    this.#socket = socket;
    await new Promise<void>((resolve, reject) => {
      const onError = (error: Error) => reject(new MaxConnectionError("WebSocket connection failed", { cause: error }));
      socket.once("error", onError);
      socket.once("open", () => { socket.off("error", onError); resolve(); });
    });
  }

  send(data: string): void {
    if (!this.#socket || this.#socket.readyState !== WebSocket.OPEN) {
      throw new MaxConnectionError("WebSocket is not connected");
    }
    this.#socket.send(data);
  }

  async close(): Promise<void> {
    const socket = this.#socket;
    this.#socket = undefined;
    if (!socket || socket.readyState === WebSocket.CLOSED) return;
    await new Promise<void>((resolve) => {
      socket.once("close", () => resolve());
      socket.close();
    });
  }

  onMessage(listener: (data: string) => void): () => void {
    const socket = this.#socket;
    if (!socket) throw new MaxConnectionError("Connect before registering message handlers");
    const handler = (data: WebSocket.RawData) => listener(data.toString());
    socket.on("message", handler);
    return () => socket.off("message", handler);
  }

  onClose(listener: (reason?: Error) => void): () => void {
    const socket = this.#socket;
    if (!socket) throw new MaxConnectionError("Connect before registering close handlers");
    const handler = (code: number, reason: Buffer) => {
      listener(code === 1000 ? undefined : new MaxConnectionError(`WebSocket closed (${code}): ${reason.toString()}`));
    };
    socket.on("close", handler);
    return () => socket.off("close", handler);
  }
}
