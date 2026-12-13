export interface Transport {
  connect(): Promise<void>;
  send(data: string): void;
  close(): Promise<void>;
  onMessage(listener: (data: string) => void): () => void;
  onClose(listener: (reason?: Error) => void): () => void;
}
