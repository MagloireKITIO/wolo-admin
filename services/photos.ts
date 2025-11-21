import api from './api';
import {
  Photo,
  PaginatedPhotosResponse,
  FilterPhotosDto,
  ModeratePhotoDto,
} from '@/types';

// Service Photos basé sur AdminPhotosController
export const photosService = {
  // GET /admin/photos - Liste photos avec filtres et pagination
  async getPhotos(
    filters?: FilterPhotosDto
  ): Promise<PaginatedPhotosResponse> {
    const response = await api.get<PaginatedPhotosResponse>('/admin/photos', {
      params: filters,
    });
    return response.data;
  },

  // GET /admin/photos/:id - Détails photo
  async getPhotoById(id: string): Promise<Photo> {
    const response = await api.get<Photo>(`/admin/photos/${id}`);
    return response.data;
  },

  // PATCH /admin/photos/:id/moderate - Modérer photo (approuver/rejeter)
  async moderatePhoto(
    id: string,
    data: ModeratePhotoDto
  ): Promise<Photo> {
    const response = await api.patch<Photo>(`/admin/photos/${id}/moderate`, data);
    return response.data;
  },

  // DELETE /admin/photos/:id - Supprimer photo
  async deletePhoto(id: string): Promise<void> {
    await api.delete(`/admin/photos/${id}`);
  },
};
