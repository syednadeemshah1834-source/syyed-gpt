
export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

export interface User {
  email: string;
  loginTime: number;
  sessionId: string;
}

export interface Attachment {
  type: 'image' | 'code' | 'file';
  name: string;
  content: string; // base64 for images, raw text for code
  mimeType: string;
  size?: number;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  attachments?: Attachment[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  sessionId: string;
  userEmail: string;
  action: string;
  status: 'allowed' | 'denied';
}

export enum ViewMode {
  CHAT = 'chat',
  DASHBOARD = 'dashboard'
}
