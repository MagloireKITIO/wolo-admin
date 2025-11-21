'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { conversationsService } from '@/services/conversations';
import { FilterConversationsDto } from '@/types';
import { toast } from 'sonner';

// Hook pour récupérer la liste des conversations avec filtres
export function useConversations(filters?: FilterConversationsDto) {
  return useQuery({
    queryKey: ['conversations', filters],
    queryFn: () => conversationsService.getConversations(filters),
  });
}

// Hook pour récupérer une conversation par ID avec ses messages
export function useConversation(id: string) {
  return useQuery({
    queryKey: ['conversations', id],
    queryFn: () => conversationsService.getConversationById(id),
    enabled: !!id,
  });
}

// Hook pour supprimer une conversation (SUPER_ADMIN uniquement)
export function useDeleteConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => conversationsService.deleteConversation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Conversation supprimée avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Erreur lors de la suppression de la conversation'
      );
    },
  });
}
