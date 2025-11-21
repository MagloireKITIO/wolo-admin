'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics';
import type { AnalyticsDateRange } from '@/types';
import { toast } from 'sonner';

/**
 * Hook pour récupérer le rapport utilisateurs
 * GET /admin/analytics/users
 */
export function useUsersReport(params: AnalyticsDateRange = {}) {
  return useQuery({
    queryKey: ['analytics', 'users', params],
    queryFn: () => analyticsService.getUsersReport(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook pour récupérer le rapport engagement
 * GET /admin/analytics/engagement
 */
export function useEngagementReport(params: AnalyticsDateRange = {}) {
  return useQuery({
    queryKey: ['analytics', 'engagement', params],
    queryFn: () => analyticsService.getEngagementReport(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook pour récupérer le rapport revenus
 * GET /admin/analytics/revenue
 */
export function useRevenueReport(params: AnalyticsDateRange = {}) {
  return useQuery({
    queryKey: ['analytics', 'revenue', params],
    queryFn: () => analyticsService.getRevenueReport(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook pour récupérer l'analyse de cohorte
 * GET /admin/analytics/cohort
 */
export function useCohortAnalysis(params: AnalyticsDateRange = {}) {
  return useQuery({
    queryKey: ['analytics', 'cohort', params],
    queryFn: () => analyticsService.getCohortAnalysis(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook mutation pour exporter les analytics en CSV
 * GET /admin/analytics/export
 */
export function useExportAnalytics() {
  return useMutation({
    mutationFn: (params: AnalyticsDateRange) =>
      analyticsService.exportAnalyticsCSV(params),
    onSuccess: (csvData) => {
      // Créer un blob et télécharger le fichier
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `analytics-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Rapport exporté avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Erreur lors de l\'export du rapport',
      );
    },
  });
}
