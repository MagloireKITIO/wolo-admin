import api from './api';
import {
  Conversation,
  ConversationWithMessages,
  FilterConversationsDto,
  ConversationsListResponse,
} from '@/types';

// Service basé sur AdminConversationsController (admin-conversations.controller.ts)

export const conversationsService = {
  // GET /admin/conversations
  async getConversations(
    filters?: FilterConversationsDto
  ): Promise<ConversationsListResponse> {
    const response = await api.get<ConversationsListResponse>(
      '/admin/conversations',
      { params: filters }
    );
    return response.data;
  },

  // GET /admin/conversations/:id
  async getConversationById(id: string): Promise<ConversationWithMessages> {
    const response = await api.get<ConversationWithMessages>(
      `/admin/conversations/${id}`
    );
    return response.data;
  },

  // DELETE /admin/conversations/:id (SUPER_ADMIN uniquement)
  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/admin/conversations/${id}`);
  },
};
