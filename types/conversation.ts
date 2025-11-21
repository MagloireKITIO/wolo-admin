import { ConversationStatus, MessageType } from './enums';

// Interface Message basée sur message.entity.ts
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  mediaUrl: string | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  // Relations populated par le backend
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
}

// Interface Conversation basée sur conversation.entity.ts
export interface Conversation {
  id: string;
  matchId: string;
  user1Id: string;
  user2Id: string;
  status: ConversationStatus;
  lastMessage: string | null;
  lastMessageAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  // Relations populated par le backend
  user1?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
  user2?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
  messages?: Message[];
  messageCount?: number; // Compteur de messages
}

// DTO basé sur filter-conversations.dto.ts
export interface FilterConversationsDto {
  status?: ConversationStatus;
  userId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// Response pour la liste avec offset/limit
export interface ConversationsListResponse {
  data: Conversation[];
  total: number;
  limit: number;
  offset: number;
}

// Pour les détails d'une conversation avec messages
export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}
