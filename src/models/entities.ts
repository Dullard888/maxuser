export interface MaxUser {
  id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  isBot?: boolean;
  raw?: Readonly<Record<string, unknown>>;
}
export interface MaxChat {
  id: string;
  title?: string;
  type?: string;
  raw?: Readonly<Record<string, unknown>>;
}
export interface MaxMessage {
  id: string;
  chatId: string;
  senderId?: string;
  text?: string;
  timestamp?: number;
  raw?: Readonly<Record<string, unknown>>;
}
