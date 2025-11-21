import api from './api';
import {
  User,
  PaginatedUsersResponse,
  FilterUsersDto,
  AdminUpdateUserDto,
  SuspendUserDto,
  BanUserDto,
  AddCreditsDto,
} from '@/types';

// Service Users basé sur AdminUsersController
export const usersService = {
  // GET /admin/users - Liste utilisateurs avec filtres et pagination
  async getUsers(
    filters?: FilterUsersDto
  ): Promise<PaginatedUsersResponse> {
    const response = await api.get<PaginatedUsersResponse>('/admin/users', {
      params: filters,
    });
    return response.data;
  },

  // GET /admin/users/:id - Détails utilisateur
  async getUserById(id: string): Promise<User> {
    const response = await api.get<User>(`/admin/users/${id}`);
    return response.data;
  },

  // PATCH /admin/users/:id - Modifier utilisateur
  async updateUser(
    id: string,
    data: AdminUpdateUserDto
  ): Promise<User> {
    const response = await api.patch<User>(`/admin/users/${id}`, data);
    return response.data;
  },

  // POST /admin/users/:id/suspend - Suspendre utilisateur
  async suspendUser(
    id: string,
    data: SuspendUserDto
  ): Promise<User> {
    const response = await api.post<User>(`/admin/users/${id}/suspend`, data);
    return response.data;
  },

  // POST /admin/users/:id/ban - Bannir utilisateur
  async banUser(
    id: string,
    data: BanUserDto
  ): Promise<User> {
    const response = await api.post<User>(`/admin/users/${id}/ban`, data);
    return response.data;
  },

  // POST /admin/users/:id/verify - Vérifier manuellement
  async verifyUser(id: string): Promise<User> {
    const response = await api.post<User>(`/admin/users/${id}/verify`);
    return response.data;
  },

  // POST /admin/users/:id/add-credits - Ajouter crédits
  async addCredits(
    id: string,
    data: AddCreditsDto
  ): Promise<User> {
    const response = await api.post<User>(`/admin/users/${id}/add-credits`, data);
    return response.data;
  },

  // DELETE /admin/users/:id - Supprimer utilisateur
  async deleteUser(id: string): Promise<void> {
    await api.delete(`/admin/users/${id}`);
  },
};
