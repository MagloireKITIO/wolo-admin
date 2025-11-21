'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authService, LoginDto, CreateAdminDto } from '@/services/auth';
import { Admin } from '@/types';
import { toast } from 'sonner';

/**
 * Hook personnalisé pour gérer l'authentification admin
 * Utilise TanStack Query pour le state management
 */
export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Query pour récupérer les infos de l'admin connecté
  const {
    data: admin,
    isLoading,
    error,
    refetch,
  } = useQuery<Admin | null>({
    queryKey: ['admin', 'me'],
    queryFn: async () => {
      if (!authService.isAuthenticated()) {
        return null;
      }
      try {
        return await authService.getMe();
      } catch (error) {
        // Si erreur 401, l'interceptor axios gère le refresh automatique
        // Si le refresh échoue, l'utilisateur sera redirigé vers login
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  // Mutation pour le login
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginDto) => authService.login(credentials),
    onSuccess: (data) => {
      // Mettre à jour le cache avec les infos admin
      queryClient.setQueryData(['admin', 'me'], data.admin);

      toast.success('Connexion réussie');

      // Rediriger vers le dashboard
      router.push('/dashboard');
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message || 'Email ou mot de passe incorrect';
      toast.error(errorMessage);
    },
  });

  // Mutation pour le logout
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear le cache
      queryClient.setQueryData(['admin', 'me'], null);
      queryClient.clear();

      toast.success('Déconnexion réussie');

      // Rediriger vers login
      router.push('/login');
    },
    onError: () => {
      // Même en cas d'erreur, on déconnecte localement
      queryClient.setQueryData(['admin', 'me'], null);
      queryClient.clear();
      router.push('/login');
    },
  });

  return {
    // État
    admin: admin ?? null,
    isLoading,
    isAuthenticated: !!admin,
    error,

    // Actions
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    refetch,

    // États des mutations
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}

/**
 * Hook pour créer un nouvel administrateur (SUPER_ADMIN uniquement)
 */
export function useCreateAdmin() {
  return useMutation({
    mutationFn: (data: CreateAdminDto) => authService.createAdmin(data),
    onSuccess: () => {
      toast.success('Administrateur créé avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          'Erreur lors de la création de l\'administrateur',
      );
    },
  });
}
