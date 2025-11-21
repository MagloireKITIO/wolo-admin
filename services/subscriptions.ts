import api from './api';
import {
  Subscription,
  Transaction,
  Credit,
  FilterSubscriptionsDto,
  FilterTransactionsDto,
  FilterCreditsDto,
  SubscriptionsListResponse,
  TransactionsListResponse,
  CreditsListResponse,
} from '@/types';

// Service basé sur AdminSubscriptionsController et AdminCreditsController

// ===== SUBSCRIPTIONS =====
export const subscriptionsService = {
  // GET /admin/subscriptions
  async getSubscriptions(
    filters?: FilterSubscriptionsDto
  ): Promise<SubscriptionsListResponse> {
    const response = await api.get<SubscriptionsListResponse>(
      '/admin/subscriptions',
      { params: filters }
    );
    return response.data;
  },
};

// ===== TRANSACTIONS =====
export const transactionsService = {
  // GET /admin/subscriptions/transactions
  async getTransactions(
    filters?: FilterTransactionsDto
  ): Promise<TransactionsListResponse> {
    const response = await api.get<TransactionsListResponse>(
      '/admin/subscriptions/transactions',
      { params: filters }
    );
    return response.data;
  },
};

// ===== CREDITS =====
export const creditsService = {
  // GET /admin/credits
  async getCredits(
    filters?: FilterCreditsDto
  ): Promise<CreditsListResponse> {
    const response = await api.get<CreditsListResponse>('/admin/credits', {
      params: filters,
    });
    return response.data;
  },

  // POST /admin/credits/add (ajout manuel par admin)
  async addCredits(data: {
    userId: string;
    type: string;
    quantity: number;
    reason?: string;
  }): Promise<Credit> {
    const response = await api.post<Credit>('/admin/credits/add', data);
    return response.data;
  },

  // GET /admin/credits/boosts - Liste des boosts actifs
  async getActiveBoosts(): Promise<any[]> {
    const response = await api.get<any[]>('/admin/credits/boosts');
    return response.data;
  },
};
