// Service Analytics synchronisé avec AdminAnalyticsController du backend
import api from './api';
import type {
  AnalyticsDateRange,
  UsersReportResponse,
  EngagementReportResponse,
  RevenueReportResponse,
  CohortAnalysisResponse,
} from '@/types';

export const analyticsService = {
  /**
   * GET /admin/analytics/users
   * Rapport utilisateurs + démographiques (genre, âge, villes)
   */
  async getUsersReport(
    params: AnalyticsDateRange = {},
  ): Promise<UsersReportResponse> {
    const response = await api.get<UsersReportResponse>(
      '/admin/analytics/users',
      { params },
    );
    return response.data;
  },

  /**
   * GET /admin/analytics/engagement
   * Rapport engagement (swipes, likes, matchs, messages)
   */
  async getEngagementReport(
    params: AnalyticsDateRange = {},
  ): Promise<EngagementReportResponse> {
    const response = await api.get<EngagementReportResponse>(
      '/admin/analytics/engagement',
      { params },
    );
    return response.data;
  },

  /**
   * GET /admin/analytics/revenue
   * Rapport revenus (transactions, abonnements, par type/provider)
   */
  async getRevenueReport(
    params: AnalyticsDateRange = {},
  ): Promise<RevenueReportResponse> {
    const response = await api.get<RevenueReportResponse>(
      '/admin/analytics/revenue',
      { params },
    );
    return response.data;
  },

  /**
   * GET /admin/analytics/cohort
   * Analyse de cohorte avec taux de rétention (J1, J7, J14, J30)
   */
  async getCohortAnalysis(
    params: AnalyticsDateRange = {},
  ): Promise<CohortAnalysisResponse> {
    const response = await api.get<CohortAnalysisResponse>(
      '/admin/analytics/cohort',
      { params },
    );
    return response.data;
  },

  /**
   * GET /admin/analytics/export
   * Exporte les analytics en CSV
   * @returns CSV content as string
   */
  async exportAnalyticsCSV(params: AnalyticsDateRange = {}): Promise<string> {
    const response = await api.get<string>('/admin/analytics/export', {
      params,
      headers: {
        Accept: 'text/csv',
      },
    });
    return response.data;
  },
};
