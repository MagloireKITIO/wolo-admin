'use client';

import { useState } from 'react';
import { useUsers } from '@/hooks/useUsers';
import {
  FilterUsersDto,
  UserStatus,
  SubscriptionType,
  Gender,
} from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  UserX,
  Ban,
  Trash2,
  Download,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';

export default function UsersPage() {
  // États pour les filtres
  const [filters, setFilters] = useState<FilterUsersDto>({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });

  const [showFilters, setShowFilters] = useState(false);

  // Hook pour récupérer les utilisateurs
  const { data, isLoading, error } = useUsers(filters);

  // Fonction pour mettre à jour les filtres
  const updateFilter = (key: keyof FilterUsersDto, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1, // Reset à la page 1 si changement de filtre
    }));
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  };

  // Fonction pour obtenir le badge de statut
  const getStatusBadge = (status: UserStatus) => {
    const variants: Record<UserStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      [UserStatus.ACTIVE]: 'default',
      [UserStatus.SUSPENDED]: 'destructive',
      [UserStatus.BANNED]: 'destructive',
      [UserStatus.DELETED]: 'secondary',
    };

    const labels: Record<UserStatus, string> = {
      [UserStatus.ACTIVE]: 'Actif',
      [UserStatus.SUSPENDED]: 'Suspendu',
      [UserStatus.BANNED]: 'Banni',
      [UserStatus.DELETED]: 'Supprimé',
    };

    return (
      <Badge variant={variants[status]}>
        {labels[status]}
      </Badge>
    );
  };

  // Fonction pour obtenir le badge d'abonnement
  const getSubscriptionBadge = (subscriptionType: SubscriptionType) => {
    const variants: Record<SubscriptionType, 'default' | 'secondary' | 'outline'> = {
      [SubscriptionType.FREE]: 'outline',
      [SubscriptionType.PREMIUM_BASIC]: 'default',
      [SubscriptionType.PREMIUM_PLUS]: 'default',
    };

    const labels: Record<SubscriptionType, string> = {
      [SubscriptionType.FREE]: 'Gratuit',
      [SubscriptionType.PREMIUM_BASIC]: 'Premium',
      [SubscriptionType.PREMIUM_PLUS]: 'Premium+',
    };

    return (
      <Badge variant={variants[subscriptionType]}>
        {labels[subscriptionType]}
      </Badge>
    );
  };

  // Fonction pour calculer l'âge
  const calculateAge = (birthDate: Date) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Fonction pour obtenir les initiales
  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Utilisateurs</h1>
          <p className="text-muted-foreground">
            Gérez tous les utilisateurs de la plateforme
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom ou email..."
                  value={filters.search || ''}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </Button>
          </div>
        </CardHeader>

        {/* Filtres avancés */}
        {showFilters && (
          <CardContent className="border-t">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-4">
              {/* Statut */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Statut</label>
                <Select
                  value={filters.status || 'all'}
                  onValueChange={(value) =>
                    updateFilter('status', value === 'all' ? undefined : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value={UserStatus.ACTIVE}>Actif</SelectItem>
                    <SelectItem value={UserStatus.SUSPENDED}>Suspendu</SelectItem>
                    <SelectItem value={UserStatus.BANNED}>Banni</SelectItem>
                    <SelectItem value={UserStatus.DELETED}>Supprimé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Abonnement */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Abonnement</label>
                <Select
                  value={filters.subscriptionType || 'all'}
                  onValueChange={(value) =>
                    updateFilter('subscriptionType', value === 'all' ? undefined : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value={SubscriptionType.FREE}>Gratuit</SelectItem>
                    <SelectItem value={SubscriptionType.PREMIUM_BASIC}>Premium</SelectItem>
                    <SelectItem value={SubscriptionType.PREMIUM_PLUS}>
                      Premium+
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Genre */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Genre</label>
                <Select
                  value={filters.gender || 'all'}
                  onValueChange={(value) =>
                    updateFilter('gender', value === 'all' ? undefined : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value={Gender.MALE}>Homme</SelectItem>
                    <SelectItem value={Gender.FEMALE}>Femme</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Pays */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Pays</label>
                <Input
                  placeholder="Ex: France"
                  value={filters.country || ''}
                  onChange={(e) => updateFilter('country', e.target.value)}
                />
              </div>

              {/* Âge minimum */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Âge min</label>
                <Input
                  type="number"
                  min={18}
                  placeholder="18"
                  value={filters.ageMin || ''}
                  onChange={(e) =>
                    updateFilter('ageMin', e.target.value ? parseInt(e.target.value) : undefined)
                  }
                />
              </div>

              {/* Âge maximum */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Âge max</label>
                <Input
                  type="number"
                  min={18}
                  placeholder="99"
                  value={filters.ageMax || ''}
                  onChange={(e) =>
                    updateFilter('ageMax', e.target.value ? parseInt(e.target.value) : undefined)
                  }
                />
              </div>

              {/* Bouton réinitialiser */}
              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Tableau des utilisateurs */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">Chargement...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-destructive">
                Erreur lors du chargement des utilisateurs
              </p>
            </div>
          ) : !data?.data || data.data.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Genre / Âge</TableHead>
                    <TableHead>Localisation</TableHead>
                    <TableHead>Abonnement</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Inscrit le</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((user) => (
                    <TableRow key={user.id}>
                      {/* Utilisateur */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage
                              src={
                                user.photos?.find((p) => p.isPrimary)?.url ||
                                user.photos?.[0]?.url
                              }
                              alt={user.fullName}
                            />
                            <AvatarFallback>
                              {getInitials(user.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.fullName}</p>
                            <div className="flex gap-2 mt-1">
                              {user.isPhotoVerified && (
                                <Badge variant="outline" className="text-xs">
                                  Photo ✓
                                </Badge>
                              )}
                              {user.isIdentityVerified && (
                                <Badge variant="outline" className="text-xs">
                                  ID ✓
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Email */}
                      <TableCell>
                        <div>
                          <p className="text-sm">{user.email}</p>
                          {user.emailVerified && (
                            <Badge variant="outline" className="text-xs mt-1">
                              Vérifié
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      {/* Genre / Âge */}
                      <TableCell>
                        <p className="text-sm">
                          {user.gender === Gender.MALE ? 'Homme' : 'Femme'}, {calculateAge(user.birthDate)} ans
                        </p>
                      </TableCell>

                      {/* Localisation */}
                      <TableCell>
                        <p className="text-sm">
                          {user.city && user.country
                            ? `${user.city}, ${user.country}`
                            : user.country || '-'}
                        </p>
                      </TableCell>

                      {/* Abonnement */}
                      <TableCell>
                        {getSubscriptionBadge(user.subscriptionType)}
                      </TableCell>

                      {/* Statut */}
                      <TableCell>{getStatusBadge(user.status)}</TableCell>

                      {/* Date d'inscription */}
                      <TableCell>
                        <p className="text-sm">
                          {format(new Date(user.createdAt), 'dd MMM yyyy', {
                            locale: fr,
                          })}
                        </p>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/users/${user.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data.meta && (
                <div className="flex items-center justify-between border-t p-4">
                  <div className="text-sm text-muted-foreground">
                    Page {data.meta.page} sur {data.meta.totalPages} - Total:{' '}
                    {data.meta.total} utilisateurs
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateFilter('page', filters.page! - 1)}
                      disabled={filters.page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateFilter('page', filters.page! + 1)}
                      disabled={filters.page === data.meta.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
