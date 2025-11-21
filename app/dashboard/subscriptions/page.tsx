'use client';

import { useState, useMemo } from 'react';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import {
  SubscriptionType,
  SubscriptionStatus,
  SubscriptionPeriod,
  PaymentProvider,
} from '@/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CreditCard, TrendingUp, Users, DollarSign, PercentIcon } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow, format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';

// Badges colorés par statut
const getStatusBadge = (status: SubscriptionStatus) => {
  const variants: Record<SubscriptionStatus, { variant: any; label: string }> = {
    ACTIVE: { variant: 'default', label: 'Actif' },
    CANCELLED: { variant: 'destructive', label: 'Annulé' },
    EXPIRED: { variant: 'secondary', label: 'Expiré' },
    SUSPENDED: { variant: 'destructive', label: 'Suspendu' },
  };
  const config = variants[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

// Badges par type
const getTypeBadge = (type: SubscriptionType) => {
  const labels: Record<SubscriptionType, { label: string; color: string }> = {
    FREE: { label: 'Gratuit', color: 'bg-gray-100 text-gray-800' },
    PREMIUM_BASIC: { label: 'Premium Basic', color: 'bg-blue-100 text-blue-800' },
    PREMIUM_PLUS: { label: 'Premium Plus', color: 'bg-purple-100 text-purple-800' },
  };
  const config = labels[type];
  return (
    <Badge variant="outline" className={config.color}>
      {config.label}
    </Badge>
  );
};

// Labels pour périodes
const getPeriodLabel = (period: SubscriptionPeriod) => {
  const labels: Record<SubscriptionPeriod, string> = {
    MONTHLY: '1 mois',
    QUARTERLY: '3 mois',
    BIANNUAL: '6 mois',
    ANNUAL: '12 mois',
  };
  return labels[period];
};

// Labels providers
const getProviderLabel = (provider: PaymentProvider) => {
  const labels: Record<PaymentProvider, string> = {
    NOTCHPAY: 'NotchPay',
    PAYPAL: 'PayPal',
    GOOGLE_PLAY: 'Google Play',
    APP_STORE: 'App Store',
  };
  return labels[provider];
};

export default function SubscriptionsPage() {
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | 'ALL'>('ACTIVE');
  const [typeFilter, setTypeFilter] = useState<SubscriptionType | 'ALL'>('ALL');
  const [providerFilter, setProviderFilter] = useState<PaymentProvider | 'ALL'>('ALL');
  const [offset, setOffset] = useState(0);

  const limit = 20;

  // Construction des filtres
  const filters = {
    limit,
    offset,
    ...(statusFilter !== 'ALL' && { status: statusFilter }),
    ...(typeFilter !== 'ALL' && { type: typeFilter }),
    ...(providerFilter !== 'ALL' && { provider: providerFilter }),
  };

  const { data, isLoading, error } = useSubscriptions(filters);

  // Calcul page actuelle
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  // Calcul des statistiques
  const stats = useMemo(() => {
    if (!data || !data.data.length) return null;

    const allSubs = data.data;
    const activeSubs = allSubs.filter((s) => s.status === SubscriptionStatus.ACTIVE);
    const cancelledSubs = allSubs.filter(
      (s) => s.status === SubscriptionStatus.CANCELLED
    );

    // Calcul MRR (Monthly Recurring Revenue)
    const mrr = activeSubs.reduce((sum, sub) => {
      let monthlyAmount = sub.amount;
      // Convertir en montant mensuel selon la période
      if (sub.period === SubscriptionPeriod.QUARTERLY) monthlyAmount = sub.amount / 3;
      if (sub.period === SubscriptionPeriod.BIANNUAL) monthlyAmount = sub.amount / 6;
      if (sub.period === SubscriptionPeriod.ANNUAL) monthlyAmount = sub.amount / 12;
      return sum + monthlyAmount;
    }, 0);

    // Calcul du revenu total
    const totalRevenue = allSubs.reduce((sum, sub) => sum + sub.amount, 0);

    // Churn rate (annulations / total)
    const churnRate =
      allSubs.length > 0 ? (cancelledSubs.length / allSubs.length) * 100 : 0;

    return {
      totalRevenue,
      mrr,
      activeCount: activeSubs.length,
      cancelledCount: cancelledSubs.length,
      churnRate,
      total: data.total,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Abonnements</h1>
        <p className="text-muted-foreground">
          Gérez les abonnements et analysez les revenus récurrents
        </p>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total abonnements
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.activeCount} actifs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                MRR
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.mrr.toLocaleString('fr-FR', { maximumFractionDigits: 0 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Revenu mensuel récurrent
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenu total
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                $
                {stats.totalRevenue.toLocaleString('fr-FR', {
                  maximumFractionDigits: 0,
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Tous les abonnements
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taux de churn
              </CardTitle>
              <PercentIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.churnRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.cancelledCount} annulés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Abonnements actifs
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {((stats.activeCount / stats.total) * 100).toFixed(1)}% du total
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <div className="w-[200px]">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as SubscriptionStatus | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                <SelectItem value={SubscriptionStatus.ACTIVE}>Actifs</SelectItem>
                <SelectItem value={SubscriptionStatus.CANCELLED}>Annulés</SelectItem>
                <SelectItem value={SubscriptionStatus.EXPIRED}>Expirés</SelectItem>
                <SelectItem value={SubscriptionStatus.SUSPENDED}>Suspendus</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value as SubscriptionType | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les types</SelectItem>
                <SelectItem value={SubscriptionType.PREMIUM_BASIC}>
                  Premium Basic
                </SelectItem>
                <SelectItem value={SubscriptionType.PREMIUM_PLUS}>
                  Premium Plus
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Select
              value={providerFilter}
              onValueChange={(value) => {
                setProviderFilter(value as PaymentProvider | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les providers</SelectItem>
                <SelectItem value={PaymentProvider.NOTCHPAY}>NotchPay</SelectItem>
                <SelectItem value={PaymentProvider.PAYPAL}>PayPal</SelectItem>
                <SelectItem value={PaymentProvider.GOOGLE_PLAY}>
                  Google Play
                </SelectItem>
                <SelectItem value={PaymentProvider.APP_STORE}>App Store</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des abonnements */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des abonnements
            {data && ` (${data.total})`}
          </CardTitle>
          <CardDescription>
            {data &&
              `Page ${currentPage} sur ${totalPages} - ${data.data.length} résultat(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">
              Erreur lors du chargement des abonnements
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun abonnement trouvé
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Période</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Date début</TableHead>
                    <TableHead>Date fin</TableHead>
                    <TableHead>Auto-renouvellement</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.map((subscription) => {
                    const userPhoto = subscription.user?.photos?.find(
                      (p) => p.isPrimary
                    );
                    const daysUntilEnd = differenceInDays(
                      new Date(subscription.endDate),
                      new Date()
                    );

                    return (
                      <TableRow key={subscription.id}>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${subscription.userId}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={userPhoto?.url} />
                              <AvatarFallback>
                                {subscription.user?.firstName?.[0]}
                                {subscription.user?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {subscription.user?.firstName}{' '}
                              {subscription.user?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>{getTypeBadge(subscription.type)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getPeriodLabel(subscription.period)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {subscription.amount} {subscription.currency}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {getProviderLabel(subscription.provider)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(subscription.startDate), 'dd MMM yyyy', {
                              locale: fr,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(subscription.endDate), 'dd MMM yyyy', {
                                locale: fr,
                              })}
                            </span>
                            {subscription.status === SubscriptionStatus.ACTIVE &&
                              daysUntilEnd > 0 &&
                              daysUntilEnd <= 7 && (
                                <span className="text-xs text-orange-500">
                                  Dans {daysUntilEnd}j
                                </span>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              subscription.autoRenewal ? 'default' : 'secondary'
                            }
                          >
                            {subscription.autoRenewal ? 'Oui' : 'Non'}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(subscription.status)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data && totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    disabled={offset === 0}
                    onClick={() => setOffset((o) => Math.max(0, o - limit))}
                  >
                    Précédent
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage} sur {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={offset + limit >= data.total}
                    onClick={() =>
                      setOffset((o) => Math.min(data.total - limit, o + limit))
                    }
                  >
                    Suivant
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
