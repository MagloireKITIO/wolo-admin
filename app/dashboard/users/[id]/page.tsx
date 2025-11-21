'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useUpdateUser, useSuspendUser, useBanUser, useVerifyUser, useAddCredits, useDeleteUser } from '@/hooks/useUsers';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  UserX,
  Ban,
  CheckCircle,
  Gift,
  CreditCard,
  Trash2,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Users,
  Heart,
  MessageSquare,
  Eye,
  Shield,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';
import { UserStatus, Gender, SubscriptionType, CreditType } from '@/types';

// Composants pour les dialogs d'actions
import { SuspendUserDialog } from './components/suspend-dialog';
import { BanUserDialog } from './components/ban-dialog';
import { AddCreditsDialog } from './components/add-credits-dialog';
import { AssignPlanDialog } from './components/assign-plan-dialog';
import { DeleteUserDialog } from './components/delete-dialog';

export default function UserDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const { data: user, isLoading, error } = useUser(userId);
  const verifyUserMutation = useVerifyUser();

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

  // Fonction pour vérifier l'utilisateur
  const handleVerifyUser = () => {
    verifyUserMutation.mutate(userId);
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-8 text-center">
        <p className="text-destructive">Erreur lors du chargement de l'utilisateur</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec bouton retour */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/users">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Détails de l'utilisateur</h1>
          <p className="text-muted-foreground">
            Gérer les informations et actions pour cet utilisateur
          </p>
        </div>
      </div>

      {/* Carte profil en-tête */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Photo de profil */}
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-32 w-32">
                <AvatarImage
                  src={
                    user.photos?.find((p) => p.isPrimary)?.url ||
                    user.photos?.[0]?.url
                  }
                  alt={user.fullName}
                />
                <AvatarFallback className="text-3xl">
                  {getInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-2">
                {user.isPhotoVerified && (
                  <Badge variant="outline" className="justify-center">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Photo vérifiée
                  </Badge>
                )}
                {user.isIdentityVerified && (
                  <Badge variant="outline" className="justify-center">
                    <Shield className="h-3 w-3 mr-1" />
                    Identité vérifiée
                  </Badge>
                )}
              </div>
            </div>

            {/* Informations principales */}
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-2xl font-bold">{user.fullName}</h2>
                <p className="text-muted-foreground">
                  {user.gender === Gender.MALE ? 'Homme' : 'Femme'},{' '}
                  {calculateAge(user.birthDate)} ans
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{user.email}</span>
                  {user.emailVerified && (
                    <Badge variant="outline" className="text-xs">
                      Vérifié
                    </Badge>
                  )}
                </div>

                {user.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{user.phone}</span>
                    {user.phoneVerified && (
                      <Badge variant="outline" className="text-xs">
                        Vérifié
                      </Badge>
                    )}
                  </div>
                )}

                {user.city && user.country && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {user.city}, {user.country}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    Inscrit le{' '}
                    {format(new Date(user.createdAt), 'dd MMMM yyyy', {
                      locale: fr,
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {getStatusBadge(user.status)}
                <Badge variant={user.subscriptionType === SubscriptionType.FREE ? 'outline' : 'default'}>
                  {user.subscriptionType === SubscriptionType.FREE
                    ? 'Gratuit'
                    : user.subscriptionType === SubscriptionType.PREMIUM_BASIC
                    ? 'Premium'
                    : 'Premium+'}
                </Badge>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="flex flex-col gap-2 min-w-[200px]">
              <SuspendUserDialog userId={userId}>
                <Button variant="outline" size="sm" className="w-full">
                  <UserX className="h-4 w-4 mr-2" />
                  Suspendre
                </Button>
              </SuspendUserDialog>

              <BanUserDialog userId={userId}>
                <Button variant="outline" size="sm" className="w-full">
                  <Ban className="h-4 w-4 mr-2" />
                  Bannir
                </Button>
              </BanUserDialog>

              <Button
                variant="outline"
                size="sm"
                onClick={handleVerifyUser}
                disabled={verifyUserMutation.isPending}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Vérifier
              </Button>

              <AddCreditsDialog userId={userId}>
                <Button variant="outline" size="sm" className="w-full">
                  <Gift className="h-4 w-4 mr-2" />
                  Ajouter crédits
                </Button>
              </AddCreditsDialog>

              <AssignPlanDialog userId={userId} currentPlan={user.subscriptionType}>
                <Button variant="outline" size="sm" className="w-full">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Octroyer plan
                </Button>
              </AssignPlanDialog>

              <DeleteUserDialog userId={userId} userName={user.fullName}>
                <Button variant="destructive" size="sm" className="w-full">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              </DeleteUserDialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onglets */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="activity">Activité</TabsTrigger>
          <TabsTrigger value="subscription">Abonnement</TabsTrigger>
          <TabsTrigger value="moderation">Modération</TabsTrigger>
          <TabsTrigger value="matches">Matchs & Messages</TabsTrigger>
        </TabsList>

        {/* Onglet Profil */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Informations personnelles */}
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Nom complet</Label>
                  <p className="font-medium">{user.fullName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date de naissance</Label>
                  <p className="font-medium">
                    {format(new Date(user.birthDate), 'dd MMMM yyyy', { locale: fr })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Genre</Label>
                  <p className="font-medium">
                    {user.gender === Gender.MALE ? 'Homme' : 'Femme'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Recherche</Label>
                  <p className="font-medium">
                    {user.interestedIn === 'MEN'
                      ? 'Hommes'
                      : user.interestedIn === 'WOMEN'
                      ? 'Femmes'
                      : 'Tout le monde'}
                  </p>
                </div>
                {user.heightCm && (
                  <div>
                    <Label className="text-muted-foreground">Taille</Label>
                    <p className="font-medium">{user.heightCm} cm</p>
                  </div>
                )}
                {user.profession && (
                  <div>
                    <Label className="text-muted-foreground">Profession</Label>
                    <p className="font-medium">{user.profession}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Statistiques */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Heart className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{user.likesGiven}</p>
                      <p className="text-xs text-muted-foreground">Likes donnés</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-pink-500/10 rounded-lg">
                      <Heart className="h-5 w-5 text-pink-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{user.likesReceived}</p>
                      <p className="text-xs text-muted-foreground">Likes reçus</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/10 rounded-lg">
                      <Users className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{user.matchCount}</p>
                      <p className="text-xs text-muted-foreground">Matchs</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <MessageSquare className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{user.conversationCount}</p>
                      <p className="text-xs text-muted-foreground">Conversations</p>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <Label className="text-muted-foreground">Score ELO</Label>
                    <p className="text-xl font-bold">{user.eloScore}</p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <Label className="text-muted-foreground">Profil complété</Label>
                    <p className="text-xl font-bold">{user.profileCompletionPercent}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bio */}
          {user.bio && (
            <Card>
              <CardHeader>
                <CardTitle>Bio</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{user.bio}</p>
              </CardContent>
            </Card>
          )}

          {/* Photos */}
          {user.photos && user.photos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Photos ({user.photos.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {user.photos.map((photo) => (
                    <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden">
                      <img
                        src={photo.url}
                        alt="Photo utilisateur"
                        className="w-full h-full object-cover"
                      />
                      {photo.isPrimary && (
                        <Badge className="absolute top-2 right-2">Principale</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Centres d'intérêt */}
          {user.interests && user.interests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Centres d'intérêt</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest, index) => (
                    <Badge key={index} variant="outline">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Onglet Activité */}
        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>
                Historique d'activité de l'utilisateur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Dernière activité</p>
                    <p className="text-sm text-muted-foreground">
                      {user.lastActiveAt
                        ? format(new Date(user.lastActiveAt), 'dd MMMM yyyy à HH:mm', {
                            locale: fr,
                          })
                        : 'Jamais'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Dernière mise à jour de position</p>
                    <p className="text-sm text-muted-foreground">
                      {user.lastLocationUpdate
                        ? format(new Date(user.lastLocationUpdate), 'dd MMMM yyyy à HH:mm', {
                            locale: fr,
                          })
                        : 'Jamais'}
                    </p>
                  </div>
                </div>
                {user.lastBoostAt && (
                  <div className="flex items-center gap-3">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Dernier boost</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(user.lastBoostAt), 'dd MMMM yyyy à HH:mm', {
                          locale: fr,
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Abonnement */}
        <TabsContent value="subscription" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Abonnement actuel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Type d'abonnement</Label>
                <Badge variant={user.subscriptionType === SubscriptionType.FREE ? 'outline' : 'default'}>
                  {user.subscriptionType === SubscriptionType.FREE
                    ? 'Gratuit'
                    : user.subscriptionType === SubscriptionType.PREMIUM_BASIC
                    ? 'Premium'
                    : 'Premium+'}
                </Badge>
              </div>
              {user.subscriptionStartDate && (
                <div className="flex items-center justify-between">
                  <Label>Date de début</Label>
                  <p className="text-sm">
                    {format(new Date(user.subscriptionStartDate), 'dd MMMM yyyy', {
                      locale: fr,
                    })}
                  </p>
                </div>
              )}
              {user.subscriptionEndDate && (
                <div className="flex items-center justify-between">
                  <Label>Date de fin</Label>
                  <p className="text-sm">
                    {format(new Date(user.subscriptionEndDate), 'dd MMMM yyyy', {
                      locale: fr,
                    })}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-between">
                <Label>Renouvellement automatique</Label>
                <Badge variant={user.subscriptionAutoRenewal ? 'default' : 'outline'}>
                  {user.subscriptionAutoRenewal ? 'Activé' : 'Désactivé'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Modération */}
        <TabsContent value="moderation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Historique de modération</CardTitle>
              <CardDescription>
                Signalements et actions de modération
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Aucun signalement pour le moment
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Matchs & Messages */}
        <TabsContent value="matches" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Matchs et conversations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-bold">{user.matchCount}</p>
                  <p className="text-sm text-muted-foreground">Matchs totaux</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.conversationCount}</p>
                  <p className="text-sm text-muted-foreground">Conversations</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
