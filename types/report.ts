import { ReportType, ReportStatus, ModerationAction } from './enums';

// Interface Report basée sur report.entity.ts
export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  type: ReportType;
  description: string | null;
  status: ReportStatus;
  moderatorId: string | null;
  resolvedAt: Date | null;
  actionTaken: ModerationAction | null;
  moderatorNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
  // Relations populated par le backend
  reporter?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
  };
  reportedUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    photos?: Array<{ url: string; isPrimary: boolean }>;
    status: string;
  };
  moderator?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// DTO basé sur filter-reports.dto.ts
export interface FilterReportsDto {
  page?: number;
  limit?: number;
  sortOrder?: 'ASC' | 'DESC';
  status?: ReportStatus;
  type?: ReportType;
  reportedUserId?: string;
}

// DTO basé sur moderate-report.dto.ts
export interface ModerateReportDto {
  action: ModerationAction;
  moderatorNotes?: string;
}

// Response pour la liste paginée
export interface PaginatedReportsResponse {
  data: Report[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Pour l'historique d'un utilisateur
export interface UserReportHistory {
  totalReports: number;
  reportsByType: Record<ReportType, number>;
  reportsByStatus: Record<ReportStatus, number>;
  reports: Report[];
}
