'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';
import type { ConfigKey, UpdateConfigDto } from '@/types';
import { toast } from 'sonner';

/**
 * Hook pour récupérer toutes les configurations
 */
export function useAllConfigs() {
  return useQuery({
    queryKey: ['settings', 'configs'],
    queryFn: () => settingsService.getAllConfigs(),
  });
}

/**
 * Hook pour récupérer une configuration spécifique
 */
export function useConfig(key: ConfigKey) {
  return useQuery({
    queryKey: ['settings', 'config', key],
    queryFn: () => settingsService.getConfig(key),
  });
}

/**
 * Hook mutation pour mettre à jour une configuration
 */
export function useUpdateConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, data }: { key: ConfigKey; data: UpdateConfigDto }) =>
      settingsService.updateConfig(key, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Configuration mise à jour avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Erreur lors de la mise à jour',
      );
    },
  });
}

/**
 * Hook mutation pour tester une connexion
 */
export function useTestConnection() {
  return useMutation({
    mutationFn: (key: ConfigKey) => settingsService.testConnection(key),
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Erreur lors du test de connexion',
      );
    },
  });
}
