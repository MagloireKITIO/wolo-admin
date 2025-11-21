// Service Pricing synchronisé avec AdminPricingController du backend
import api from './api';
import type {
  PricingPlan,
  PricingCredit,
  CreatePricingPlanDto,
  UpdatePricingPlanDto,
  CreatePricingCreditDto,
  UpdatePricingCreditDto,
} from '@/types';

export const pricingService = {
  // ===== Plans =====
  /**
   * GET /admin/pricing/plans
   */
  async getAllPlans(): Promise<PricingPlan[]> {
    const response = await api.get<PricingPlan[]>('/admin/pricing/plans');
    return response.data;
  },

  /**
   * GET /admin/pricing/plans/:id
   */
  async getPlan(id: string): Promise<PricingPlan> {
    const response = await api.get<PricingPlan>(`/admin/pricing/plans/${id}`);
    return response.data;
  },

  /**
   * POST /admin/pricing/plans
   */
  async createPlan(data: CreatePricingPlanDto): Promise<PricingPlan> {
    const response = await api.post<PricingPlan>('/admin/pricing/plans', data);
    return response.data;
  },

  /**
   * PATCH /admin/pricing/plans/:id
   */
  async updatePlan(
    id: string,
    data: UpdatePricingPlanDto,
  ): Promise<PricingPlan> {
    const response = await api.patch<PricingPlan>(
      `/admin/pricing/plans/${id}`,
      data,
    );
    return response.data;
  },

  /**
   * DELETE /admin/pricing/plans/:id
   */
  async deletePlan(id: string): Promise<void> {
    await api.delete(`/admin/pricing/plans/${id}`);
  },

  // ===== Credits =====
  /**
   * GET /admin/pricing/credits
   */
  async getAllCredits(): Promise<PricingCredit[]> {
    const response = await api.get<PricingCredit[]>('/admin/pricing/credits');
    return response.data;
  },

  /**
   * GET /admin/pricing/credits/:id
   */
  async getCredit(id: string): Promise<PricingCredit> {
    const response = await api.get<PricingCredit>(
      `/admin/pricing/credits/${id}`,
    );
    return response.data;
  },

  /**
   * POST /admin/pricing/credits
   */
  async createCredit(data: CreatePricingCreditDto): Promise<PricingCredit> {
    const response = await api.post<PricingCredit>(
      '/admin/pricing/credits',
      data,
    );
    return response.data;
  },

  /**
   * PATCH /admin/pricing/credits/:id
   */
  async updateCredit(
    id: string,
    data: UpdatePricingCreditDto,
  ): Promise<PricingCredit> {
    const response = await api.patch<PricingCredit>(
      `/admin/pricing/credits/${id}`,
      data,
    );
    return response.data;
  },

  /**
   * DELETE /admin/pricing/credits/:id
   */
  async deleteCredit(id: string): Promise<void> {
    await api.delete(`/admin/pricing/credits/${id}`);
  },
};
