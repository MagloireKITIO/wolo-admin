// Types pour le Dashboard - synchronisés avec DashboardStats du backend

export interface DashboardStats {
  users: {
    total: number;
    active: number;
    new24h: number;
    new7d: number;
    new30d: number;
    byGender: Record<string, number>;
    byStatus: Record<string, number>;
    premium: number;
  };
  engagement: {
    dau: number;
    wau: number;
    mau: number;
    activeNow: number;
    avgSessionsPerUser: number;
  };
  matching: {
    totalMatches: number;
    matches24h: number;
    matches7d: number;
    matches30d: number;
    avgMatchesPerUser: number;
    matchRate: number;
  };
  messages: {
    totalMessages: number;
    messages24h: number;
    messages7d: number;
    messages30d: number;
    avgMessagesPerConversation: number;
  };
  revenue: {
    totalRevenue: number;
    revenue24h: number;
    revenue7d: number;
    revenue30d: number;
    mrr: number;
    arpu: number;
    premiumConversionRate: number;
  };
  moderation: {
    pendingReports: number;
    pendingVerifications: number;
    suspendedUsers: number;
    bannedUsers: number;
  };
}

export interface ChartData {
  date: string;
  value: number;
}
