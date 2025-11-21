import api from './api';
import {
  Report,
  FilterReportsDto,
  ModerateReportDto,
  PaginatedReportsResponse,
  UserReportHistory,
} from '@/types';

// Service basé sur AdminModerationController (admin-moderation.controller.ts)

export const reportsService = {
  // GET /admin/moderation/reports
  async getReports(
    filters?: FilterReportsDto
  ): Promise<PaginatedReportsResponse> {
    const response = await api.get<PaginatedReportsResponse>(
      '/admin/moderation/reports',
      { params: filters }
    );
    return response.data;
  },

  // GET /admin/moderation/reports/:id
  async getReportById(id: string): Promise<Report> {
    const response = await api.get<Report>(`/admin/moderation/reports/${id}`);
    return response.data;
  },

  // PATCH /admin/moderation/reports/:id/moderate
  async moderateReport(
    id: string,
    data: ModerateReportDto
  ): Promise<Report> {
    const response = await api.patch<Report>(
      `/admin/moderation/reports/${id}/moderate`,
      data
    );
    return response.data;
  },

  // POST /admin/moderation/reports/:id/dismiss
  async dismissReport(id: string, reason?: string): Promise<Report> {
    const response = await api.post<Report>(
      `/admin/moderation/reports/${id}/dismiss`,
      { reason }
    );
    return response.data;
  },

  // GET /admin/moderation/users/:userId/report-history
  async getUserReportHistory(userId: string): Promise<UserReportHistory> {
    const response = await api.get<UserReportHistory>(
      `/admin/moderation/users/${userId}/report-history`
    );
    return response.data;
  },
};
