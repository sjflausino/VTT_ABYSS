export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  isRoll?: boolean;
  timestamp: number;
}