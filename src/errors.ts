export class MaxProtocolError extends Error {
  override name = "MaxProtocolError";
  constructor(message: string, readonly details?: unknown) { super(message); }
}
export class MaxTimeoutError extends Error {
  override name = "MaxTimeoutError";
  constructor(readonly requestId: number, timeoutMs: number) {
    super(`MAX request ${requestId} timed out after ${timeoutMs}ms`);
  }
}
export class MaxConnectionError extends Error {
  override name = "MaxConnectionError";
  constructor(message: string, options?: ErrorOptions) { super(message, options); }
}
