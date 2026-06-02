export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'error';
  content: string;
  timestamp: Date;
  metadata?: any;
}

export interface ConnectionConfig {
  host: string;
  port: number;
  useGemini: boolean;
  endpoint: string;
}
