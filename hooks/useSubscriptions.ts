'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  subscriptionsService,
  transactionsService,
  creditsService,
} from '@/services/subscriptions';
import {
  FilterSubscriptionsDto,
  FilterTransactionsDto,
  FilterCreditsDto,
} from '@/types';
import { toast } from 'sonner';

// ===== SUBSCRIPTIONS HOOKS =====

// Hook pour récupérer la liste des abonnements avec filtres
export function useSubscriptions(filters?: FilterSubscriptionsDto) {
  return useQuery({
    queryKey: ['subscriptions', filters],
    queryFn: () => subscriptionsService.getSubscriptions(filters),
  });
}

// ===== TRANSACTIONS HOOKS =====

// Hook pour récupérer la liste des transactions avec filtres
export function useTransactions(filters?: FilterTransactionsDto) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => transactionsService.getTransactions(filters),
  });
}

// ===== CREDITS HOOKS =====

// Hook pour récupérer la liste des achats de crédits avec filtres
export function useCredits(filters?: FilterCreditsDto) {
  return useQuery({
    queryKey: ['credits', filters],
    queryFn: () => creditsService.getCredits(filters),
  });
}

// Hook pour récupérer les boosts actifs
export function useActiveBoosts() {
  return useQuery({
    queryKey: ['active-boosts'],
    queryFn: () => creditsService.getActiveBoosts(),
  });
}

// Hook pour ajouter des crédits manuellement (admin)
export function useAddCredits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      userId: string;
      type: string;
      quantity: number;
      reason?: string;
    }) => creditsService.addCredits(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Crédits ajoutés avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          "Erreur lors de l'ajout des crédits"
      );
    },
  });
}
