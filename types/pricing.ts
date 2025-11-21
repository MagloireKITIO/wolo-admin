// Types synchronisés avec les entities PricingPlan et PricingCredit du backend

import { SubscriptionType, SubscriptionPeriod, CreditType } from './enums';

// ===== Pricing Plan =====
export interface PricingPlan {
  id: string;
  name: string;
  type: SubscriptionType;
  period: SubscriptionPeriod;
  price: number;
  currency: string;
  isActive: boolean;
  features: string[];
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePricingPlanDto {
  name: string;
  type: SubscriptionType;
  period: SubscriptionPeriod;
  price: number;
  currency?: string;
  isActive?: boolean;
  features: string[];
  description?: string;
}

export interface UpdatePricingPlanDto {
  name?: string;
  type?: SubscriptionType;
  period?: SubscriptionPeriod;
  price?: number;
  currency?: string;
  isActive?: boolean;
  features?: string[];
  description?: string;
}

// ===== Pricing Credit =====
export interface PricingCredit {
  id: string;
  name: string;
  type: CreditType;
  quantity: number;
  price: number;
  currency: string;
  isActive: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePricingCreditDto {
  name: string;
  type: CreditType;
  quantity: number;
  price: number;
  currency?: string;
  isActive?: boolean;
  description?: string;
}

export interface UpdatePricingCreditDto {
  name?: string;
  type?: CreditType;
  quantity?: number;
  price?: number;
  currency?: string;
  isActive?: boolean;
  description?: string;
}
