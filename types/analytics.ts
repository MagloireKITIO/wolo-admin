// Types synchronisés avec AdminAnalyticsService du backend

export interface AnalyticsDateRange {
  startDate?: string; // ISO string
  endDate?: string; // ISO string
}

export interface AnalyticsPeriod {
  startDate: Date;
  endDate: Date;
}

// ===== Users Report =====
export interface UserDemographicsByGender {
  [gender: string]: number; // { MALE: 123, FEMALE: 456 }
}

export interface UserDemographicsByAge {
  ageGroup: string; // "20-29", "30-39", etc.
  count: number;
}

export interface TopCity {
  city: string;
  count: number;
}

export interface UsersReportResponse {
  period: AnalyticsPeriod;
  newUsers: number;
  activeUsers: number;
  demographics: {
    byGender: UserDemographicsByGender;
    byAge: UserDemographicsByAge[];
  };
  avgProfileCompletion: number;
  topCities: TopCity[];
}

// ===== Engagement Report =====
export interface EngagementSwipes {
  total: number;
  likes: number;
  superLikes: number;
  likeRate: number; // Pourcentage
}

export interface EngagementMatches {
  total: number;
  matchRate: number; // Pourcentage
}

export interface EngagementMessages {
  total: number;
}

export interface EngagementProfileViews {
  total: number;
}

export interface EngagementBoosts {
  total: number;
}

export interface EngagementAverages {
  swipesPerUser: number;
  matchesPerUser: number;
  messagesPerUser: number;
}

export interface EngagementReportResponse {
  period: AnalyticsPeriod;
  swipes: EngagementSwipes;
  matches: EngagementMatches;
  messages: EngagementMessages;
  profileViews: EngagementProfileViews;
  boosts: EngagementBoosts;
  averages: EngagementAverages;
}

// ===== Revenue Report =====
export interface RevenueByType {
  type: string; // TransactionType enum
  count: number;
  revenue: number;
}

export interface RevenueByProvider {
  provider: string; // PaymentProvider enum
  count: number;
  revenue: number;
}

export interface RevenueSubscriptions {
  new: number;
  cancelled: number;
  churnRate: number; // Pourcentage
}

export interface RevenueReportResponse {
  period: AnalyticsPeriod;
  totalRevenue: number;
  totalTransactions: number;
  avgTransactionValue: number;
  byType: RevenueByType[];
  byProvider: RevenueByProvider[];
  subscriptions: RevenueSubscriptions;
}

// ===== Cohort Analysis =====
export interface RetentionRate {
  activeUsers: number;
  rate: number; // Pourcentage
}

export interface RetentionRates {
  day1: RetentionRate;
  day7: RetentionRate;
  day14: RetentionRate;
  day30: RetentionRate;
}

export interface CohortAnalysisResponse {
  period: AnalyticsPeriod;
  cohortSize: number;
  retention: RetentionRates;
}
