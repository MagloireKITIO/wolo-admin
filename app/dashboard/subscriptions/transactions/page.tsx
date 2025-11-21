'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useSubscriptions';
import {
  TransactionType,
  TransactionStatus,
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
import {
  DollarSign,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Badges colorés par statut
const getStatusBadge = (status: TransactionStatus) => {
  const configs: Record<
    TransactionStatus,
    { variant: any; label: string; icon: any }
  > = {
    PENDING: {
      variant: 'secondary',
      label: 'En attente',
      icon: Clock,
    },
    COMPLETED: {
      variant: 'default',
      label: 'Complétée',
      icon: CheckCircle,
    },
    FAILED: {
      variant: 'destructive',
      label: 'Échouée',
      icon: XCircle,
    },
    REFUNDED: {
      variant: 'outline',
      label: 'Remboursée',
      icon: RefreshCw,
    },
  };
  const config = configs[status];
  const Icon = config.icon;
  return (
    <Badge variant={config.variant}>
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  );
};

// Badges par type
const getTypeBadge = (type: TransactionType) => {
  const labels: Record<TransactionType, { label: string; color: string }> = {
    SUBSCRIPTION: { label: 'Abonnement', color: 'bg-blue-100 text-blue-800' },
    CREDITS: { label: 'Crédits', color: 'bg-green-100 text-green-800' },
    BOOST: { label: 'Boost', color: 'bg-purple-100 text-purple-800' },
    SUPER_LIKES: { label: 'Super Likes', color: 'bg-pink-100 text-pink-800' },
    VISITORS_UNLOCK: {
      label: 'Visiteurs',
      color: 'bg-orange-100 text-orange-800',
    },
  };
  const config = labels[type];
  return (
    <Badge variant="outline" className={config.color}>
      {config.label}
    </Badge>
  );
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

export default function TransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'ALL'>('ALL');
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

  const { data, isLoading, error } = useTransactions(filters);

  // Calcul page actuelle
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  // Calcul des statistiques
  const stats = useMemo(() => {
    if (!data || !data.data.length) return null;

    const allTxns = data.data;
    const completedTxns = allTxns.filter(
      (t) => t.status === TransactionStatus.COMPLETED
    );
    const pendingTxns = allTxns.filter(
      (t) => t.status === TransactionStatus.PENDING
    );
    const failedTxns = allTxns.filter((t) => t.status === TransactionStatus.FAILED);

    // Calcul du revenu total (transactions complétées uniquement)
    const totalRevenue = completedTxns.reduce((sum, txn) => sum + txn.amount, 0);

    // Calcul du montant en attente
    const pendingAmount = pendingTxns.reduce((sum, txn) => sum + txn.amount, 0);

    // Taux de succès
    const successRate =
      allTxns.length > 0 ? (completedTxns.length / allTxns.length) * 100 : 0;

    return {
      total: data.total,
      totalRevenue,
      pendingAmount,
      completedCount: completedTxns.length,
      pendingCount: pendingTxns.length,
      failedCount: failedTxns.length,
      successRate,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">
          Suivez toutes les transactions de paiement
        </p>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total transactions
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.completedCount} complétées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenu total
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                $
                {stats.totalRevenue.toLocaleString('fr-FR', {
                  maximumFractionDigits: 0,
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Transactions complétées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                En attente
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                $
                {stats.pendingAmount.toLocaleString('fr-FR', {
                  maximumFractionDigits: 0,
                })}{' '}
                en attente
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taux de succès
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.successRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.failedCount} échouées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Montant moyen
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                $
                {stats.completedCount > 0
                  ? (stats.totalRevenue / stats.completedCount).toFixed(2)
                  : 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Par transaction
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
                setStatusFilter(value as TransactionStatus | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                <SelectItem value={TransactionStatus.PENDING}>En attente</SelectItem>
                <SelectItem value={TransactionStatus.COMPLETED}>
                  Complétées
                </SelectItem>
                <SelectItem value={TransactionStatus.FAILED}>Échouées</SelectItem>
                <SelectItem value={TransactionStatus.REFUNDED}>
                  Remboursées
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value as TransactionType | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les types</SelectItem>
                <SelectItem value={TransactionType.SUBSCRIPTION}>
                  Abonnement
                </SelectItem>
                <SelectItem value={TransactionType.CREDITS}>Crédits</SelectItem>
                <SelectItem value={TransactionType.BOOST}>Boost</SelectItem>
                <SelectItem value={TransactionType.SUPER_LIKES}>
                  Super Likes
                </SelectItem>
                <SelectItem value={TransactionType.VISITORS_UNLOCK}>
                  Visiteurs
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

      {/* Liste des transactions */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des transactions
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
              Erreur lors du chargement des transactions
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune transaction trouvée
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Transaction</TableHead>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Date completion</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.map((transaction) => {
                    const userPhoto = transaction.user?.photos?.find(
                      (p) => p.isPrimary
                    );

                    return (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {transaction.id.substring(0, 8)}...
                          </code>
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${transaction.userId}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={userPhoto?.url} />
                              <AvatarFallback>
                                {transaction.user?.firstName?.[0]}
                                {transaction.user?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {transaction.user?.firstName}{' '}
                              {transaction.user?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>{getTypeBadge(transaction.type)}</TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {transaction.amount} {transaction.currency}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {getProviderLabel(transaction.provider)}
                          </span>
                          {transaction.providerTransactionId && (
                            <code className="block text-xs bg-muted px-1 py-0.5 rounded mt-1">
                              {transaction.providerTransactionId.substring(0, 12)}
                              ...
                            </code>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(transaction.createdAt), 'dd MMM yyyy', {
                              locale: fr,
                            })}
                            <br />
                            <span className="text-xs">
                              {format(new Date(transaction.createdAt), 'HH:mm', {
                                locale: fr,
                              })}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell>
                          {transaction.completedAt ? (
                            <span className="text-sm text-muted-foreground">
                              {format(
                                new Date(transaction.completedAt),
                                'dd MMM yyyy',
                                {
                                  locale: fr,
                                }
                              )}
                              <br />
                              <span className="text-xs">
                                {format(
                                  new Date(transaction.completedAt),
                                  'HH:mm',
                                  {
                                    locale: fr,
                                  }
                                )}
                              </span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>{getStatusBadge(transaction.status)}</TableCell>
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
