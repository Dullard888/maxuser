import { EventEmitter } from "node:events";
import type { MaxEventMap, MaxEventName } from "./event-map.js";

export class TypedEmitter {
  readonly #emitter = new EventEmitter();
  on<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#emitter.on(event, listener as (...args: never[]) => void);
    return this;
  }
  once<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#emitter.once(event, listener as (...args: never[]) => void);
    return this;
  }
  off<K extends MaxEventName>(event: K, listener: (...args: MaxEventMap[K]) => void): this {
    this.#emitter.off(event, listener as (...args: never[]) => void);
    return this;
  }
  emit<K extends MaxEventName>(event: K, ...args: MaxEventMap[K]): boolean {
    return this.#emitter.emit(event, ...args);
  }
}
