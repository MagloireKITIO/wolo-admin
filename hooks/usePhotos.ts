'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { photosService } from '@/services/photos';
import { FilterPhotosDto, ModeratePhotoDto } from '@/types';
import { toast } from 'sonner';

// Hook pour récupérer la liste des photos
export function usePhotos(filters?: FilterPhotosDto) {
  return useQuery({
    queryKey: ['photos', filters],
    queryFn: () => photosService.getPhotos(filters),
  });
}

// Hook pour récupérer une photo par ID
export function usePhoto(id: string) {
  return useQuery({
    queryKey: ['photos', id],
    queryFn: () => photosService.getPhotoById(id),
    enabled: !!id,
  });
}

// Hook pour modérer une photo
export function useModeratePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ModeratePhotoDto }) =>
      photosService.moderatePhoto(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      queryClient.invalidateQueries({ queryKey: ['photos', data.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Photo modérée avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Erreur lors de la modération'
      );
    },
  });
}

// Hook pour supprimer une photo
export function useDeletePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => photosService.deletePhoto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Photo supprimée avec succès');
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Erreur lors de la suppression'
      );
    },
  });
}
