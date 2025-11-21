import api from './api';
import {
  Verification,
  FilterVerificationsDto,
  ReviewVerificationDto,
  PaginatedVerificationsResponse,
} from '@/types';

// Service basé sur AdminVerificationsController (admin-verifications.controller.ts)

export const verificationsService = {
  // GET /admin/verifications
  async getVerifications(
    filters?: FilterVerificationsDto
  ): Promise<PaginatedVerificationsResponse> {
    const response = await api.get<PaginatedVerificationsResponse>(
      '/admin/verifications',
      { params: filters }
    );
    return response.data;
  },

  // GET /admin/verifications/:id
  async getVerificationById(id: string): Promise<Verification> {
    const response = await api.get<Verification>(`/admin/verifications/${id}`);
    return response.data;
  },

  // PATCH /admin/verifications/:id/review
  async reviewVerification(
    id: string,
    data: ReviewVerificationDto
  ): Promise<Verification> {
    const response = await api.patch<Verification>(
      `/admin/verifications/${id}/review`,
      data
    );
    return response.data;
  },
};
