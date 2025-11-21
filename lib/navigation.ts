import { AdminRole } from '@/types';
import {
  LayoutDashboard,
  Users,
  Shield,
  CreditCard,
  BarChart3,
  Settings,
  FileText,
} from 'lucide-react';
import { LucideIcon } from 'lucide-react';

/**
 * Structure de navigation basée sur les controllers du backend
 * Routes synchronisées avec l'API NestJS
 */

export interface NavItem {
  title: string;
  href?: string;
  icon: LucideIcon;
  roles?: AdminRole[]; // Rôles autorisés (si non défini, tous les rôles)
  children?: NavItem[];
}

export const navigationItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.MODERATOR, AdminRole.ANALYST],
  },
  {
    title: 'Utilisateurs',
    icon: Users,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.MODERATOR],
    children: [
      {
        title: 'Liste',
        href: '/dashboard/users',
        icon: Users,
      },
    ],
  },
  {
    title: 'Modération',
    icon: Shield,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.MODERATOR],
    children: [
      {
        title: 'Photos',
        href: '/dashboard/moderation/photos',
        icon: Shield,
      },
      {
        title: 'Signalements',
        href: '/dashboard/moderation/reports',
        icon: Shield,
      },
      {
        title: 'Conversations',
        href: '/dashboard/moderation/conversations',
        icon: Shield,
      },
      {
        title: 'Vérifications',
        href: '/dashboard/moderation/verifications',
        icon: Shield,
      },
    ],
  },
  {
    title: 'Abonnements',
    icon: CreditCard,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.ANALYST],
    children: [
      {
        title: 'Liste',
        href: '/dashboard/subscriptions',
        icon: CreditCard,
      },
      {
        title: 'Transactions',
        href: '/dashboard/subscriptions/transactions',
        icon: CreditCard,
      },
      {
        title: 'Crédits',
        href: '/dashboard/credits',
        icon: CreditCard,
      },
    ],
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.ANALYST],
    children: [
      {
        title: 'Utilisateurs',
        href: '/dashboard/analytics/users',
        icon: BarChart3,
      },
      {
        title: 'Engagement',
        href: '/dashboard/analytics/engagement',
        icon: BarChart3,
      },
      {
        title: 'Revenus',
        href: '/dashboard/analytics/revenue',
        icon: BarChart3,
      },
      {
        title: 'Cohorte',
        href: '/dashboard/analytics/cohort',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Configuration',
    icon: Settings,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN],
    children: [
      {
        title: 'Paramètres',
        href: '/dashboard/settings',
        icon: Settings,
      },
      {
        title: 'Plans tarifaires',
        href: '/dashboard/settings/pricing',
        icon: Settings,
      },
      {
        title: 'Admins',
        href: '/dashboard/settings/admins',
        icon: Settings,
        roles: [AdminRole.SUPER_ADMIN], // Seulement SUPER_ADMIN
      },
    ],
  },
  {
    title: 'Logs',
    icon: FileText,
    roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN],
    children: [
      {
        title: 'Activité Admin',
        href: '/dashboard/logs/admin-activity',
        icon: FileText,
      },
    ],
  },
];

/**
 * Filtre les items de navigation selon le rôle de l'admin
 */
export function filterNavigationByRole(
  items: NavItem[],
  userRole: AdminRole
): NavItem[] {
  return items
    .filter((item) => {
      // Si pas de roles défini, accessible à tous
      if (!item.roles || item.roles.length === 0) return true;
      // Vérifier si le rôle de l'utilisateur est dans la liste
      return item.roles.includes(userRole);
    })
    .map((item) => {
      // Si l'item a des children, les filtrer aussi
      if (item.children) {
        return {
          ...item,
          children: filterNavigationByRole(item.children, userRole),
        };
      }
      return item;
    })
    .filter((item) => {
      // Retirer les items parents qui n'ont plus d'enfants après filtrage
      if (item.children) {
        return item.children.length > 0;
      }
      return true;
    });
}
