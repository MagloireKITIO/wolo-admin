// Service Settings synchronisé avec AdminSettingsController du backend
import api from './api';
import type {
  AppConfig,
  ConfigKey,
  UpdateConfigDto,
  TestConnectionResponse,
} from '@/types';

export const settingsService = {
  /**
   * GET /admin/settings/configs
   * Récupère toutes les configurations
   */
  async getAllConfigs(): Promise<AppConfig[]> {
    const response = await api.get<AppConfig[]>('/admin/settings/configs');
    return response.data;
  },

  /**
   * GET /admin/settings/configs/:key
   * Récupère une configuration spécifique
   */
  async getConfig(key: ConfigKey): Promise<AppConfig> {
    const response = await api.get<AppConfig>(`/admin/settings/configs/${key}`);
    return response.data;
  },

  /**
   * PATCH /admin/settings/configs/:key
   * Met à jour une configuration
   */
  async updateConfig(
    key: ConfigKey,
    data: UpdateConfigDto,
  ): Promise<AppConfig> {
    const response = await api.patch<AppConfig>(
      `/admin/settings/configs/${key}`,
      data,
    );
    return response.data;
  },

  /**
   * POST /admin/settings/test-connection/:key
   * Teste la connexion pour une configuration
   */
  async testConnection(key: ConfigKey): Promise<TestConnectionResponse> {
    const response = await api.post<TestConnectionResponse>(
      `/admin/settings/test-connection/${key}`,
    );
    return response.data;
  },
};
