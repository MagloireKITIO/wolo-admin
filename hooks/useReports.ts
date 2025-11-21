'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsService } from '@/services/reports';
import { FilterReportsDto, ModerateReportDto } from '@/types';
import { toast } from 'sonner';

// Hook pour récupérer la liste des signalements avec filtres
export function useReports(filters?: FilterReportsDto) {
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => reportsService.getReports(filters),
  });
}

// Hook pour récupérer un signalement par ID
export function useReport(id: string) {
  return useQuery({
    queryKey: ['reports', id],
    queryFn: () => reportsService.getReportById(id),
    enabled: !!id,
  });
}

// Hook pour récupérer l'historique des signalements d'un utilisateur
export function useUserReportHistory(userId: string) {
  return useQuery({
    queryKey: ['user-report-history', userId],
    queryFn: () => reportsService.getUserReportHistory(userId),
    enabled: !!userId,
  });
}

// Hook pour modérer un signalement
export function useModerateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ModerateReportDto }) =>
      reportsService.moderateReport(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Signalement modéré avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Erreur lors de la modération du signalement'
      );
    },
  });
}

// Hook pour rejeter un signalement (classer sans suite)
export function useDismissReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      reportsService.dismissReport(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Signalement classé sans suite');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Erreur lors du rejet du signalement'
      );
    },
  });
}
