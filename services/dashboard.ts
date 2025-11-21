import api from './api';
import { DashboardStats, ChartData } from '@/types';

/**
 * Service Dashboard
 * Routes basées sur AdminDashboardController du backend
 */
export const dashboardService = {
  /**
   * GET /admin/dashboard/stats
   * Récupérer toutes les statistiques du dashboard
   */
  async getStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/admin/dashboard/stats');
    return response.data;
  },

  /**
   * GET /admin/dashboard/charts/users-growth?days=30
   * Récupérer les données de croissance des utilisateurs
   */
  async getUsersGrowthChart(days: number = 30): Promise<ChartData[]> {
    const response = await api.get<ChartData[]>(`/admin/dashboard/charts/users-growth`, {
      params: { days },
    });
    return response.data;
  },

  /**
   * GET /admin/dashboard/charts/revenue?days=30
   * Récupérer les données d'évolution des revenus
   */
  async getRevenueChart(days: number = 30): Promise<ChartData[]> {
    const response = await api.get<ChartData[]>(`/admin/dashboard/charts/revenue`, {
      params: { days },
    });
    return response.data;
  },
};
