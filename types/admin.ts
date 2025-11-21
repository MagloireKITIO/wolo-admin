import { AdminRole } from './enums';

// Types synchronisés avec l'entité Admin du backend

export interface Admin {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  admin: Admin;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}
