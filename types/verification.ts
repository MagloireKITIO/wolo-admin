import { VerificationType, VerificationStatus } from './enums';

// Interface Verification basée sur verification.entity.ts
export interface Verification {
  id: string;
  userId: string;
  type: VerificationType;
  status: VerificationStatus;
  data: Record<string, any> | null; // JSONB - peut contenir des URLs de photos, documents, etc.
  verifiedBy: string | null;
  verifiedAt: Date | null;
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
  verifier?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// DTO basé sur filter-verifications.dto.ts
export interface FilterVerificationsDto {
  page?: number;
  limit?: number;
  sortOrder?: 'ASC' | 'DESC';
  status?: VerificationStatus;
  type?: VerificationType;
}

// DTO basé sur review-verification.dto.ts
export interface ReviewVerificationDto {
  status: VerificationStatus; // APPROVED ou REJECTED
  notes?: string;
}

// Response pour la liste paginée
export interface PaginatedVerificationsResponse {
  data: Verification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
