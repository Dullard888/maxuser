import type { MaxMessage } from "../models/entities.js";
export interface MaxEventMap {
  message: [message: MaxMessage];
  connected: [];
  disconnected: [reason?: Error];
  raw: [frame: unknown];
  error: [error: Error];
}
export type MaxEventName = keyof MaxEventMap;
