import api, { tokenStorage } from './api';
import { Admin, LoginResponse, RefreshTokenResponse } from '@/types';

// DTOs basés sur le backend
export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface CreateAdminDto {
  email: string;
  password: string;
  fullName: string;
  role: string;
}

/**
 * Service d'authentification admin
 * Routes basées sur AuthAdminController du backend
 */
export const authService = {
  /**
   * POST /auth-admin/login
   * Authentification d'un admin
   */
  async login(credentials: LoginDto): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth-admin/login', credentials);

    // Stocker les tokens après connexion réussie
    const { accessToken, refreshToken } = response.data;
    tokenStorage.setTokens(accessToken, refreshToken);

    return response.data;
  },

  /**
   * POST /auth-admin/refresh
   * Rafraîchir les tokens
   */
  async refreshTokens(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await api.post<RefreshTokenResponse>(
      '/auth-admin/refresh',
      { refreshToken }
    );

    // Stocker les nouveaux tokens
    const { accessToken, refreshToken: newRefreshToken } = response.data;
    tokenStorage.setTokens(accessToken, newRefreshToken);

    return response.data;
  },

  /**
   * GET /auth-admin/me
   * Récupérer les informations de l'admin connecté
   */
  async getMe(): Promise<Admin> {
    const response = await api.get<Admin>('/auth-admin/me');
    return response.data;
  },

  /**
   * POST /auth-admin/logout
   * Déconnexion
   */
  async logout(): Promise<void> {
    try {
      await api.post('/auth-admin/logout');
    } finally {
      // Toujours clear les tokens localement même si l'appel API échoue
      tokenStorage.clearTokens();
    }
  },

  /**
   * POST /auth-admin/create
   * Créer un nouvel administrateur (SUPER_ADMIN uniquement)
   */
  async createAdmin(data: CreateAdminDto): Promise<Admin> {
    const response = await api.post<Admin>('/auth-admin/create', data);
    return response.data;
  },

  /**
   * Vérifie si l'utilisateur est authentifié (a un token)
   */
  isAuthenticated(): boolean {
    return !!tokenStorage.getAccessToken();
  },
};
