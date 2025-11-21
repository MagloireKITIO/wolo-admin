'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verificationsService } from '@/services/verifications';
import { FilterVerificationsDto, ReviewVerificationDto } from '@/types';
import { toast } from 'sonner';

// Hook pour récupérer la liste des vérifications avec filtres
export function useVerifications(filters?: FilterVerificationsDto) {
  return useQuery({
    queryKey: ['verifications', filters],
    queryFn: () => verificationsService.getVerifications(filters),
  });
}

// Hook pour récupérer une vérification par ID
export function useVerification(id: string) {
  return useQuery({
    queryKey: ['verifications', id],
    queryFn: () => verificationsService.getVerificationById(id),
    enabled: !!id,
  });
}

// Hook pour valider/rejeter une vérification
export function useReviewVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ReviewVerificationDto }) =>
      verificationsService.reviewVerification(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['verifications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });

      const action = variables.data.status === 'APPROVED' ? 'approuvée' : 'rejetée';
      toast.success(`Vérification ${action} avec succès`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Erreur lors de la validation de la vérification'
      );
    },
  });
}
