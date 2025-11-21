'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboard';
import { StatCard } from '@/components/ui/stat-card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  UserCheck,
  UserPlus,
  Heart,
  MessageSquare,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Shield,
} from 'lucide-react';

export default function DashboardPage() {
  // Récupérer les stats depuis le backend
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => dashboardService.getStats(),
    refetchInterval: 60000, // Rafraîchir toutes les minutes
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-lg font-semibold">Erreur de chargement</h2>
          <p className="text-sm text-muted-foreground">
            Impossible de charger les statistiques
          </p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Vue d'ensemble de votre plateforme de rencontre
        </p>
      </div>

      {/* Stats Utilisateurs */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Utilisateurs</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Utilisateurs"
            value={stats.users.total.toLocaleString()}
            description="Tous les utilisateurs inscrits"
            icon={Users}
          />
          <StatCard
            title="Utilisateurs Actifs"
            value={stats.users.active.toLocaleString()}
            description="Actifs dans les 7 derniers jours"
            icon={UserCheck}
          />
          <StatCard
            title="Nouveaux (24h)"
            value={stats.users.new24h.toLocaleString()}
            description="Inscriptions dernières 24h"
            icon={UserPlus}
          />
          <StatCard
            title="Premium"
            value={stats.users.premium.toLocaleString()}
            description={`${((stats.users.premium / stats.users.total) * 100).toFixed(1)}% des utilisateurs`}
            icon={TrendingUp}
          />
        </div>
      </div>

      {/* Stats Engagement */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Engagement</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Actifs Maintenant"
            value={stats.engagement.activeNow.toLocaleString()}
            description="Utilisateurs en ligne"
            icon={UserCheck}
          />
          <StatCard
            title="DAU"
            value={stats.engagement.dau.toLocaleString()}
            description="Daily Active Users"
            icon={Users}
          />
          <StatCard
            title="WAU"
            value={stats.engagement.wau.toLocaleString()}
            description="Weekly Active Users"
            icon={Users}
          />
          <StatCard
            title="MAU"
            value={stats.engagement.mau.toLocaleString()}
            description="Monthly Active Users"
            icon={Users}
          />
        </div>
      </div>

      {/* Stats Matching */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Matching</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Matchs"
            value={stats.matching.totalMatches.toLocaleString()}
            description="Tous les matchs créés"
            icon={Heart}
          />
          <StatCard
            title="Matchs (24h)"
            value={stats.matching.matches24h.toLocaleString()}
            description="Dernières 24 heures"
            icon={Heart}
          />
          <StatCard
            title="Taux de Match"
            value={`${(stats.matching.matchRate * 100).toFixed(1)}%`}
            description="Likes réciproques"
            icon={TrendingUp}
          />
          <StatCard
            title="Moy. par User"
            value={stats.matching.avgMatchesPerUser.toFixed(1)}
            description="Matchs par utilisateur"
            icon={Heart}
          />
        </div>
      </div>

      {/* Stats Messages */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Messages</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Messages"
            value={stats.messages.totalMessages.toLocaleString()}
            description="Tous les messages envoyés"
            icon={MessageSquare}
          />
          <StatCard
            title="Messages (24h)"
            value={stats.messages.messages24h.toLocaleString()}
            description="Dernières 24 heures"
            icon={MessageSquare}
          />
          <StatCard
            title="Messages (7j)"
            value={stats.messages.messages7d.toLocaleString()}
            description="Derniers 7 jours"
            icon={MessageSquare}
          />
          <StatCard
            title="Moy. par Conv."
            value={stats.messages.avgMessagesPerConversation.toFixed(1)}
            description="Messages par conversation"
            icon={MessageSquare}
          />
        </div>
      </div>

      {/* Stats Revenus */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Revenus</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Revenus Totaux"
            value={`$${stats.revenue.totalRevenue.toLocaleString()}`}
            description="Tous les revenus"
            icon={DollarSign}
          />
          <StatCard
            title="MRR"
            value={`$${stats.revenue.mrr.toLocaleString()}`}
            description="Monthly Recurring Revenue"
            icon={DollarSign}
          />
          <StatCard
            title="ARPU"
            value={`$${stats.revenue.arpu.toFixed(2)}`}
            description="Average Revenue Per User"
            icon={TrendingUp}
          />
          <StatCard
            title="Conversion"
            value={`${(stats.revenue.premiumConversionRate * 100).toFixed(1)}%`}
            description="Gratuit → Premium"
            icon={TrendingUp}
          />
        </div>
      </div>

      {/* Stats Modération */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Modération</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Signalements"
            value={stats.moderation.pendingReports.toLocaleString()}
            description="En attente de traitement"
            icon={AlertTriangle}
          />
          <StatCard
            title="Vérifications"
            value={stats.moderation.pendingVerifications.toLocaleString()}
            description="En attente de validation"
            icon={Shield}
          />
          <StatCard
            title="Suspendus"
            value={stats.moderation.suspendedUsers.toLocaleString()}
            description="Utilisateurs suspendus"
            icon={AlertTriangle}
          />
          <StatCard
            title="Bannis"
            value={stats.moderation.bannedUsers.toLocaleString()}
            description="Utilisateurs bannis"
            icon={AlertTriangle}
          />
        </div>
      </div>
    </div>
  );
}
