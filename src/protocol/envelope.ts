import { z } from "zod";

export const MaxEnvelopeSchema = z.object({
  ver: z.number().int(),
  cmd: z.number().int(),
  seq: z.number().int(),
  opcode: z.number().int(),
  payload: z.unknown(),
}).passthrough();

export type MaxEnvelope = z.infer<typeof MaxEnvelopeSchema>;
export const CMD_REQUEST = 0;
export const CMD_ACK = 1;
export const CMD_ERROR = 3;

/** Values are provisional research defaults; validate against sanitized live fixtures. */
export const DEFAULT_PROTOCOL_VERSION = 11;
export const Opcode = {
  INIT: 6,
  AUTH_REQUEST: 17,
  AUTH_CONFIRM: 18,
  LOGIN: 19,
  GET_HISTORY: 49,
  GET_CHATS: 53,
  GET_CHAT_INFO: 61,
  SEND_MESSAGE: 64,
} as const;
