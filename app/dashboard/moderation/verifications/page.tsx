'use client';

import { useState } from 'react';
import { useVerifications, useReviewVerification } from '@/hooks/useVerifications';
import {
  VerificationType,
  VerificationStatus,
  Verification,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, XCircle, Mail, Phone, Camera, IdCard, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

// Badges colorés par statut
const getStatusBadge = (status: VerificationStatus) => {
  const variants: Record<VerificationStatus, { variant: any; label: string }> = {
    PENDING: { variant: 'secondary', label: 'En attente' },
    APPROVED: { variant: 'default', label: 'Approuvée' },
    REJECTED: { variant: 'destructive', label: 'Rejetée' },
  };
  const config = variants[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

// Badges et icônes par type
const getTypeConfig = (type: VerificationType) => {
  const configs: Record<
    VerificationType,
    { icon: any; label: string; color: string }
  > = {
    EMAIL: { icon: Mail, label: 'Email', color: 'text-blue-500' },
    PHONE: { icon: Phone, label: 'Téléphone', color: 'text-green-500' },
    PHOTO: { icon: Camera, label: 'Photo', color: 'text-purple-500' },
    IDENTITY: { icon: IdCard, label: 'Identité', color: 'text-orange-500' },
  };
  return configs[type];
};

const getTypeBadge = (type: VerificationType) => {
  const config = getTypeConfig(type);
  const Icon = config.icon;
  return (
    <Badge variant="outline">
      <Icon className={`h-3 w-3 mr-1 ${config.color}`} />
      {config.label}
    </Badge>
  );
};

export default function VerificationsPage() {
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'ALL'>('PENDING');
  const [typeFilter, setTypeFilter] = useState<VerificationType | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [reviewAction, setReviewAction] = useState<VerificationStatus>(
    VerificationStatus.APPROVED
  );
  const [notes, setNotes] = useState('');

  // Construction des filtres
  const filters = {
    page,
    limit: 20,
    sortOrder: 'DESC' as const,
    ...(statusFilter !== 'ALL' && { status: statusFilter }),
    ...(typeFilter !== 'ALL' && { type: typeFilter }),
  };

  const { data, isLoading, error } = useVerifications(filters);
  const reviewMutation = useReviewVerification();

  // Handlers
  const handleOpenReviewDialog = (
    verification: Verification,
    action: VerificationStatus
  ) => {
    setSelectedVerification(verification);
    setReviewAction(action);
    setNotes('');
    setReviewDialog(true);
  };

  const handleReview = async () => {
    if (!selectedVerification) return;

    await reviewMutation.mutateAsync({
      id: selectedVerification.id,
      data: {
        status: reviewAction,
        notes: notes || undefined,
      },
    });

    setReviewDialog(false);
    setSelectedVerification(null);
  };

  // Statistiques
  const stats = data
    ? {
        total: data.total,
        pending: data.data.filter((v) => v.status === VerificationStatus.PENDING)
          .length,
        approved: data.data.filter((v) => v.status === VerificationStatus.APPROVED)
          .length,
        rejected: data.data.filter((v) => v.status === VerificationStatus.REJECTED)
          .length,
      }
    : null;

  // Rendu des données de vérification selon le type
  const renderVerificationData = (verification: Verification) => {
    if (!verification.data) return <span className="text-muted-foreground">-</span>;

    switch (verification.type) {
      case VerificationType.EMAIL:
        return (
          <div className="text-sm">
            <span className="font-medium">Email :</span>{' '}
            {verification.data.email || '-'}
          </div>
        );
      case VerificationType.PHONE:
        return (
          <div className="text-sm">
            <span className="font-medium">Tél :</span>{' '}
            {verification.data.phoneNumber || '-'}
          </div>
        );
      case VerificationType.PHOTO:
      case VerificationType.IDENTITY:
        return verification.data.imageUrl ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(verification.data.imageUrl, '_blank')}
          >
            <Eye className="h-4 w-4 mr-1" />
            Voir le document
          </Button>
        ) : (
          <span className="text-muted-foreground">Aucun document</span>
        );
      default:
        return <span className="text-muted-foreground">-</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Vérifications</h1>
        <p className="text-muted-foreground">
          Validez les demandes de vérification des utilisateurs
        </p>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                En attente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Approuvées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Rejetées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejected}</div>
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
            <Label>Statut</Label>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as VerificationStatus | 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous</SelectItem>
                <SelectItem value={VerificationStatus.PENDING}>
                  En attente
                </SelectItem>
                <SelectItem value={VerificationStatus.APPROVED}>
                  Approuvées
                </SelectItem>
                <SelectItem value={VerificationStatus.REJECTED}>
                  Rejetées
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Label>Type</Label>
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value as VerificationType | 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous</SelectItem>
                <SelectItem value={VerificationType.EMAIL}>Email</SelectItem>
                <SelectItem value={VerificationType.PHONE}>Téléphone</SelectItem>
                <SelectItem value={VerificationType.PHOTO}>Photo</SelectItem>
                <SelectItem value={VerificationType.IDENTITY}>Identité</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des vérifications */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des vérifications
            {data && ` (${data.total})`}
          </CardTitle>
          <CardDescription>
            {data &&
              `Page ${data.page} sur ${data.totalPages} - ${data.data.length} résultat(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">
              Erreur lors du chargement des vérifications
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune vérification trouvée
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Données</TableHead>
                    <TableHead>Date de demande</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Vérifié par</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.map((verification) => {
                    const userPhoto = verification.user?.photos?.find(
                      (p) => p.isPrimary
                    );

                    return (
                      <TableRow key={verification.id}>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${verification.userId}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={userPhoto?.url} />
                              <AvatarFallback>
                                {verification.user?.firstName?.[0]}
                                {verification.user?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {verification.user?.firstName}{' '}
                              {verification.user?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>{getTypeBadge(verification.type)}</TableCell>
                        <TableCell>{renderVerificationData(verification)}</TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(verification.createdAt), {
                              addSuffix: true,
                              locale: fr,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(verification.status)}</TableCell>
                        <TableCell>
                          {verification.verifier ? (
                            <span className="text-sm text-muted-foreground">
                              {verification.verifier.firstName}{' '}
                              {verification.verifier.lastName}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {verification.status === VerificationStatus.PENDING && (
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() =>
                                  handleOpenReviewDialog(
                                    verification,
                                    VerificationStatus.APPROVED
                                  )
                                }
                              >
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Approuver
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleOpenReviewDialog(
                                    verification,
                                    VerificationStatus.REJECTED
                                  )
                                }
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Rejeter
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Précédent
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} sur {data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= data.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(data.totalPages, p + 1))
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

      {/* Dialog Validation */}
      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {reviewAction === VerificationStatus.APPROVED
                ? 'Approuver la vérification'
                : 'Rejeter la vérification'}
            </DialogTitle>
            <DialogDescription>
              {reviewAction === VerificationStatus.APPROVED
                ? 'Confirmer que cette vérification est valide'
                : 'Refuser cette demande de vérification'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedVerification && (
              <div className="rounded-lg border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Type :</span>
                  {getTypeBadge(selectedVerification.type)}
                </div>
                <div>
                  <span className="font-medium">Utilisateur :</span>
                  <p className="text-sm text-muted-foreground">
                    {selectedVerification.user?.firstName}{' '}
                    {selectedVerification.user?.lastName} (
                    {selectedVerification.user?.email})
                  </p>
                </div>
                <div>
                  <span className="font-medium">Date de demande :</span>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedVerification.createdAt).toLocaleDateString(
                      'fr-FR',
                      {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      }
                    )}
                  </p>
                </div>

                {/* Aperçu des données selon le type */}
                {selectedVerification.data && (
                  <div className="border-t pt-3 mt-3">
                    <span className="font-medium">Données :</span>
                    {(selectedVerification.type === VerificationType.PHOTO ||
                      selectedVerification.type === VerificationType.IDENTITY) &&
                    selectedVerification.data.imageUrl ? (
                      <div className="mt-2">
                        <img
                          src={selectedVerification.data.imageUrl}
                          alt="Document de vérification"
                          className="max-w-full h-auto rounded-lg border"
                        />
                      </div>
                    ) : selectedVerification.type === VerificationType.EMAIL ? (
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedVerification.data.email}
                      </p>
                    ) : selectedVerification.type === VerificationType.PHONE ? (
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedVerification.data.phoneNumber}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="notes">
                Notes{' '}
                {reviewAction === VerificationStatus.REJECTED && '(optionnelles)'}
              </Label>
              <Textarea
                id="notes"
                placeholder={
                  reviewAction === VerificationStatus.APPROVED
                    ? 'Ajoutez des notes (optionnel)...'
                    : 'Raison du rejet (recommandé)...'
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">
                {notes.length}/500 caractères
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialog(false)}
              disabled={reviewMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              variant={
                reviewAction === VerificationStatus.APPROVED
                  ? 'default'
                  : 'destructive'
              }
              onClick={handleReview}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending
                ? 'En cours...'
                : reviewAction === VerificationStatus.APPROVED
                ? 'Approuver'
                : 'Rejeter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
