import {
  SubscriptionType,
  SubscriptionStatus,
  SubscriptionPeriod,
  PaymentProvider,
  TransactionType,
  TransactionStatus,
  CreditType,
  CreditSource,
} from './enums';

// Interface Subscription basée sur subscription.entity.ts
export interface Subscription {
  id: string;
  userId: string;
  type: SubscriptionType;
  provider: PaymentProvider;
  providerSubscriptionId: string | null;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  autoRenewal: boolean;
  amount: number;
  currency: string;
  period: SubscriptionPeriod;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  // Relations populated par le backend
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
}

// Interface Transaction basée sur transaction.entity.ts
export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  provider: PaymentProvider;
  providerTransactionId: string | null;
  amount: number;
  currency: string;
  status: TransactionStatus;
  completedAt: Date | null;
  metadata: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;
  // Relations populated par le backend
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
}

// Interface Credit basée sur credit.entity.ts
export interface Credit {
  id: string;
  userId: string;
  type: CreditType;
  quantity: number;
  source: CreditSource;
  expiresAt: Date | null;
  createdAt: Date;
  // Relations populated par le backend
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// DTO basé sur filter-subscriptions.dto.ts
export interface FilterSubscriptionsDto {
  status?: SubscriptionStatus;
  type?: SubscriptionType;
  provider?: PaymentProvider;
  userId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// DTO basé sur filter-transactions.dto.ts
export interface FilterTransactionsDto {
  status?: TransactionStatus;
  type?: TransactionType;
  provider?: PaymentProvider;
  userId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// DTO basé sur filter-credits.dto.ts
export interface FilterCreditsDto {
  type?: CreditType;
  source?: CreditSource;
  userId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// Response pour les listes avec offset/limit
export interface SubscriptionsListResponse {
  data: Subscription[];
  total: number;
  limit: number;
  offset: number;
}

export interface TransactionsListResponse {
  data: Transaction[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreditsListResponse {
  data: Credit[];
  total: number;
  limit: number;
  offset: number;
}

// Stats pour le module abonnements
export interface SubscriptionStats {
  totalRevenue: number;
  mrr: number; // Monthly Recurring Revenue
  activeSubscriptions: number;
  cancelledSubscriptions: number;
  churnRate: number;
  conversionRate: number;
}
