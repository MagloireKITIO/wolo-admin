'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pricingService } from '@/services/pricing';
import type {
  CreatePricingPlanDto,
  UpdatePricingPlanDto,
  CreatePricingCreditDto,
  UpdatePricingCreditDto,
} from '@/types';
import { toast } from 'sonner';

// ===== PLANS =====

export function useAllPlans() {
  return useQuery({
    queryKey: ['pricing', 'plans'],
    queryFn: () => pricingService.getAllPlans(),
  });
}

export function usePlan(id: string) {
  return useQuery({
    queryKey: ['pricing', 'plan', id],
    queryFn: () => pricingService.getPlan(id),
    enabled: !!id,
  });
}

export function useCreatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePricingPlanDto) => pricingService.createPlan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'plans'] });
      toast.success('Plan tarifaire créé avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Erreur lors de la création du plan',
      );
    },
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePricingPlanDto }) =>
      pricingService.updatePlan(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'plans'] });
      toast.success('Plan tarifaire mis à jour avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Erreur lors de la mise à jour du plan',
      );
    },
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pricingService.deletePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'plans'] });
      toast.success('Plan tarifaire supprimé avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Erreur lors de la suppression du plan',
      );
    },
  });
}

// ===== CREDITS =====

export function useAllCredits() {
  return useQuery({
    queryKey: ['pricing', 'credits'],
    queryFn: () => pricingService.getAllCredits(),
  });
}

export function useCredit(id: string) {
  return useQuery({
    queryKey: ['pricing', 'credit', id],
    queryFn: () => pricingService.getCredit(id),
    enabled: !!id,
  });
}

export function useCreateCredit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePricingCreditDto) =>
      pricingService.createCredit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'credits'] });
      toast.success('Pack de crédits créé avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Erreur lors de la création du pack',
      );
    },
  });
}

export function useUpdateCredit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePricingCreditDto }) =>
      pricingService.updateCredit(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'credits'] });
      toast.success('Pack de crédits mis à jour avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Erreur lors de la mise à jour du pack',
      );
    },
  });
}

export function useDeleteCredit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pricingService.deleteCredit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing', 'credits'] });
      toast.success('Pack de crédits supprimé avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Erreur lors de la suppression du pack',
      );
    },
  });
}
