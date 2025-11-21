'use client';

import { useState } from 'react';
import { usePhotos, useModeratePhoto, useDeletePhoto } from '@/hooks/usePhotos';
import {
  FilterPhotosDto,
  PhotoModerationStatus,
  ModeratePhotoDto,
} from '@/types';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  XCircle,
  Trash2,
  Eye,
  Calendar,
  User,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';

export default function PhotosModerationPage() {
  // États pour les filtres
  const [filters, setFilters] = useState<FilterPhotosDto>({
    status: PhotoModerationStatus.PENDING,
    page: 1,
    limit: 24,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });

  const [showFilters, setShowFilters] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);
  const [moderationDialog, setModerationDialog] = useState(false);
  const [moderationAction, setModerationAction] = useState<'approve' | 'reject'>('approve');
  const [rejectionReason, setRejectionReason] = useState('');

  // Hooks
  const { data, isLoading, error } = usePhotos(filters);
  const moderateMutation = useModeratePhoto();
  const deleteMutation = useDeletePhoto();

  // Fonction pour mettre à jour les filtres
  const updateFilter = (key: keyof FilterPhotosDto, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      status: PhotoModerationStatus.PENDING,
      page: 1,
      limit: 24,
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  };

  // Fonction pour obtenir le badge de statut
  const getStatusBadge = (status: PhotoModerationStatus) => {
    const variants: Record<
      PhotoModerationStatus,
      'default' | 'secondary' | 'destructive'
    > = {
      [PhotoModerationStatus.PENDING]: 'secondary',
      [PhotoModerationStatus.APPROVED]: 'default',
      [PhotoModerationStatus.REJECTED]: 'destructive',
    };

    const labels: Record<PhotoModerationStatus, string> = {
      [PhotoModerationStatus.PENDING]: 'En attente',
      [PhotoModerationStatus.APPROVED]: 'Approuvée',
      [PhotoModerationStatus.REJECTED]: 'Rejetée',
    };

    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  // Fonction pour ouvrir le dialog de modération
  const openModerationDialog = (
    photo: any,
    action: 'approve' | 'reject'
  ) => {
    setSelectedPhoto(photo);
    setModerationAction(action);
    setRejectionReason('');
    setModerationDialog(true);
  };

  // Fonction pour modérer une photo
  const handleModerate = () => {
    if (!selectedPhoto) return;

    const data: ModeratePhotoDto = {
      status:
        moderationAction === 'approve'
          ? PhotoModerationStatus.APPROVED
          : PhotoModerationStatus.REJECTED,
      reason: moderationAction === 'reject' ? rejectionReason : undefined,
    };

    moderateMutation.mutate(
      { id: selectedPhoto.id, data },
      {
        onSuccess: () => {
          setModerationDialog(false);
          setSelectedPhoto(null);
        },
      }
    );
  };

  // Fonction pour supprimer une photo
  const handleDelete = (photoId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette photo définitivement ?')) {
      deleteMutation.mutate(photoId);
    }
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
          <h1 className="text-3xl font-bold">Modération des photos</h1>
          <p className="text-muted-foreground">
            Approuvez ou rejetez les photos téléchargées par les utilisateurs
          </p>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex gap-4 items-center">
              <div className="space-y-2">
                <Label className="text-sm">Statut</Label>
                <Select
                  value={filters.status || 'all'}
                  onValueChange={(value) =>
                    updateFilter('status', value === 'all' ? undefined : value)
                  }
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Tous" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value={PhotoModerationStatus.PENDING}>
                      En attente
                    </SelectItem>
                    <SelectItem value={PhotoModerationStatus.APPROVED}>
                      Approuvées
                    </SelectItem>
                    <SelectItem value={PhotoModerationStatus.REJECTED}>
                      Rejetées
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
            >
              <X className="h-4 w-4 mr-2" />
              Réinitialiser
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Galerie de photos */}
      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Chargement...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-destructive">
                Erreur lors du chargement des photos
              </p>
            </div>
          ) : !data?.data || data.data.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucune photo à modérer</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {data.data.map((photo) => (
                  <Card key={photo.id} className="overflow-hidden">
                    {/* Image */}
                    <div className="relative aspect-square">
                      <img
                        src={photo.url}
                        alt="Photo utilisateur"
                        className="w-full h-full object-cover"
                      />
                      {photo.isPrimary && (
                        <Badge className="absolute top-2 right-2">
                          Principale
                        </Badge>
                      )}
                      <div className="absolute top-2 left-2">
                        {getStatusBadge(photo.moderationStatus)}
                      </div>
                    </div>

                    {/* Informations utilisateur */}
                    <CardContent className="p-4 space-y-3">
                      <Link
                        href={`/dashboard/users/${photo.userId}`}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {photo.user
                              ? getInitials(photo.user.fullName)
                              : 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {photo.user?.fullName || 'Utilisateur inconnu'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {photo.user?.gender === 'MALE' ? 'Homme' : 'Femme'}
                            {photo.user?.birthDate &&
                              `, ${calculateAge(photo.user.birthDate)} ans`}
                          </p>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {format(new Date(photo.createdAt), 'dd MMM yyyy', {
                            locale: fr,
                          })}
                        </span>
                      </div>

                      {photo.rejectionReason && (
                        <div className="bg-destructive/10 p-2 rounded text-xs">
                          <p className="font-medium text-destructive">
                            Raison du rejet :
                          </p>
                          <p className="text-muted-foreground">
                            {photo.rejectionReason}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      {photo.moderationStatus === PhotoModerationStatus.PENDING && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => openModerationDialog(photo, 'approve')}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approuver
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1"
                            onClick={() => openModerationDialog(photo, 'reject')}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Rejeter
                          </Button>
                        </div>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => handleDelete(photo.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Supprimer
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {data.meta && (
                <div className="flex items-center justify-between border-t pt-6 mt-6">
                  <div className="text-sm text-muted-foreground">
                    Page {data.meta.page} sur {data.meta.totalPages} - Total:{' '}
                    {data.meta.total} photos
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

      {/* Dialog de modération */}
      <Dialog open={moderationDialog} onOpenChange={setModerationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {moderationAction === 'approve'
                ? 'Approuver la photo'
                : 'Rejeter la photo'}
            </DialogTitle>
            <DialogDescription>
              {moderationAction === 'approve'
                ? 'La photo sera visible sur le profil de l\'utilisateur.'
                : 'La photo sera rejetée et ne sera pas visible. Indiquez la raison du rejet.'}
            </DialogDescription>
          </DialogHeader>

          {selectedPhoto && (
            <div className="space-y-4">
              <div className="aspect-square relative rounded-lg overflow-hidden">
                <img
                  src={selectedPhoto.url}
                  alt="Photo"
                  className="w-full h-full object-cover"
                />
              </div>

              {moderationAction === 'reject' && (
                <div className="space-y-2">
                  <Label htmlFor="reason">Raison du rejet *</Label>
                  <Textarea
                    id="reason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Ex: Photo inappropriée, contenu violent, etc."
                    required
                    rows={3}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModerationDialog(false)}
            >
              Annuler
            </Button>
            <Button
              variant={moderationAction === 'approve' ? 'default' : 'destructive'}
              onClick={handleModerate}
              disabled={
                moderateMutation.isPending ||
                (moderationAction === 'reject' && !rejectionReason)
              }
            >
              {moderateMutation.isPending
                ? 'Traitement...'
                : moderationAction === 'approve'
                ? 'Approuver'
                : 'Rejeter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
