import {
  UserStatus,
  Gender,
  InterestedIn,
  Education,
  Smoking,
  Drinking,
  Children,
  SubscriptionType,
  CreditType,
} from './enums';

// Interface User basée sur user.entity.ts
export interface User {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  birthDate: Date;
  gender: Gender;
  interestedIn: InterestedIn;
  bio: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  searchDistanceKm: number;
  searchAgeMin: number;
  searchAgeMax: number;
  heightCm: number | null;
  profession: string | null;
  education: Education | null;
  smoking: Smoking | null;
  drinking: Drinking | null;
  children: Children | null;
  religion: string | null;
  languages: string[] | null;
  interests: string[] | null;
  invisibleMode: boolean;
  notificationsEnabled: boolean;
  showDistance: boolean;
  appLanguage: string;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  profileCompletionPercent: number;
  subscriptionType: SubscriptionType;
  subscriptionStartDate: Date | null;
  subscriptionEndDate: Date | null;
  subscriptionAutoRenewal: boolean;
  likesGiven: number;
  likesReceived: number;
  matchCount: number;
  conversationCount: number;
  eloScore: number;
  lastActiveAt: Date | null;
  lastLocationUpdate: Date | null;
  lastBoostAt: Date | null;
  notificationPreferences: Record<string, boolean> | null;
  isPhotoVerified: boolean;
  isIdentityVerified: boolean;
  photos?: Photo[];
  createdAt: Date;
  updatedAt: Date;
}

// Interface Photo pour la relation
export interface Photo {
  id: string;
  url: string;
  isPrimary: boolean;
  order: number;
  isModerated: boolean;
  moderationStatus: string;
  createdAt: Date;
}

// DTO FilterUsersDto basé sur filter-users.dto.ts
export interface FilterUsersDto {
  search?: string;
  status?: UserStatus;
  subscriptionType?: SubscriptionType;
  gender?: Gender;
  country?: string;
  city?: string;
  ageMin?: number;
  ageMax?: number;
  createdAfter?: string;
  createdBefore?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// DTO AdminUpdateUserDto basé sur admin-update-user.dto.ts
export interface AdminUpdateUserDto {
  status?: UserStatus;
  subscriptionType?: SubscriptionType;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  isPhotoVerified?: boolean;
  isIdentityVerified?: boolean;
  eloScore?: number;
}

// DTO AddCreditsDto basé sur add-credits.dto.ts
export interface AddCreditsDto {
  type: CreditType;
  quantity: number;
  reason?: string;
}

// DTO SuspendUserDto basé sur suspend-user.dto.ts
export interface SuspendUserDto {
  days: number;
  reason: string;
}

// DTO BanUserDto (déduit du controller)
export interface BanUserDto {
  reason: string;
}

// Response type pour la liste paginée
export interface PaginatedUsersResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
