// Types synchronisés avec le backend AppConfig

export enum ConfigKey {
  APP_SETTINGS = 'app_settings',
  NOTCHPAY = 'notchpay',
  PAYPAL = 'paypal',
  SUPABASE = 'supabase',
  FCM = 'fcm',
  NOTIFICATION_SETTINGS = 'notification_settings',
  OPENROUTER = 'openrouter',
}

// ===== App Config =====
export interface AppConfig {
  id: string;
  key: ConfigKey;
  config: Record<string, any>;
  isActive: boolean;
  description?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ===== NotchPay Configuration =====
export interface NotchPayConfig {
  publicKey: string;
  webhookHash: string;
  callbackUrl: string;
  isTestMode?: boolean;
}

// ===== PayPal Configuration =====
export interface PayPalConfig {
  clientId: string;
  clientSecret: string;
  webhookId?: string;
  mode: 'sandbox' | 'live';
}

// ===== Supabase Configuration =====
export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
  region?: string;
}

// ===== Firebase (FCM) Configuration =====
export interface FCMConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
  serviceAccount: Record<string, any>;
}

// ===== App Settings (Configuration globale) =====
export interface AppSettings {
  appName: string;
  appUrl: string;
  supportEmail: string;
  maxPhotosPerUser: number;
  minAge: number;
  maxAge: number;
  maxDistanceKm: number;
  enableVerification: boolean;
  maintenanceMode: boolean;
  maintenanceMessage?: string;
}

// ===== Notification Settings =====
export interface NotificationSettings {
  maxPushPerDay: number;
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
}

// ===== OpenRouter Configuration (Moderation IA) =====
export interface OpenRouterConfig {
  apiKey: string;
  model: string;
  enabled?: boolean;
}

// ===== DTOs =====
export interface UpdateConfigDto {
  config: Record<string, any>;
  isActive?: boolean;
  description?: string;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
  details?: any;
}
