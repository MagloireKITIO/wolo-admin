import { PhotoModerationStatus } from './enums';

// Interface Photo basée sur photo.entity.ts
export interface Photo {
  id: string;
  userId: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    gender: string;
    birthDate: Date;
    city: string | null;
    country: string | null;
  };
  url: string;
  position: number;
  isPrimary: boolean;
  moderationStatus: PhotoModerationStatus;
  rejectionReason: string | null;
  moderatedAt: Date | null;
  moderatedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// DTO FilterPhotosDto basé sur filter-photos.dto.ts
export interface FilterPhotosDto {
  status?: PhotoModerationStatus;
  userId?: string;
  createdAfter?: string;
  createdBefore?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// DTO ModeratePhotoDto basé sur moderate-photo.dto.ts
export interface ModeratePhotoDto {
  status: PhotoModerationStatus;
  reason?: string;
}

// Response type pour la liste paginée
export interface PaginatedPhotosResponse {
  data: Photo[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
