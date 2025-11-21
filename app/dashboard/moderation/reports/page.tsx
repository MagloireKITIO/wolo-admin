'use client';

import { useState } from 'react';
import { useReports, useModerateReport, useDismissReport } from '@/hooks/useReports';
import {
  ReportType,
  ReportStatus,
  ModerationAction,
  Report,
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
import { AlertCircle, Eye, Ban, AlertTriangle, Trash2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

// Badges colorés par statut
const getStatusBadge = (status: ReportStatus) => {
  const variants: Record<ReportStatus, { variant: any; label: string }> = {
    PENDING: { variant: 'secondary', label: 'En attente' },
    REVIEWED: { variant: 'default', label: 'Examiné' },
    ACTION_TAKEN: { variant: 'default', label: 'Action prise' },
    DISMISSED: { variant: 'destructive', label: 'Classé sans suite' },
  };
  const config = variants[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

// Badges colorés par type
const getTypeBadge = (type: ReportType) => {
  const labels: Record<ReportType, string> = {
    INAPPROPRIATE_PHOTOS: 'Photos inappropriées',
    HARASSMENT: 'Harcèlement',
    FAKE_PROFILE: 'Faux profil',
    SCAM: 'Arnaque',
    UNDERAGE: 'Mineur',
    OTHER: 'Autre',
  };
  return <Badge variant="outline">{labels[type]}</Badge>;
};

// Formatage des actions
const getActionLabel = (action: ModerationAction) => {
  const labels: Record<ModerationAction, string> = {
    WARNING: 'Avertissement',
    SUSPENSION: 'Suspension',
    BAN: 'Bannissement',
    DELETE_CONTENT: 'Suppression de contenu',
    NONE: 'Aucune action',
  };
  return labels[action];
};

export default function ReportsPage() {
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'ALL'>('PENDING');
  const [typeFilter, setTypeFilter] = useState<ReportType | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [moderationDialog, setModerationDialog] = useState(false);
  const [dismissDialog, setDismissDialog] = useState(false);
  const [moderationAction, setModerationAction] = useState<ModerationAction>(
    ModerationAction.WARNING
  );
  const [moderatorNotes, setModeratorNotes] = useState('');
  const [dismissReason, setDismissReason] = useState('');

  // Construction des filtres
  const filters = {
    page,
    limit: 20,
    sortOrder: 'DESC' as const,
    ...(statusFilter !== 'ALL' && { status: statusFilter }),
    ...(typeFilter !== 'ALL' && { type: typeFilter }),
  };

  const { data, isLoading, error } = useReports(filters);
  const moderateMutation = useModerateReport();
  const dismissMutation = useDismissReport();

  // Handlers
  const handleOpenModerationDialog = (report: Report) => {
    setSelectedReport(report);
    setModerationAction(ModerationAction.WARNING);
    setModeratorNotes('');
    setModerationDialog(true);
  };

  const handleOpenDismissDialog = (report: Report) => {
    setSelectedReport(report);
    setDismissReason('');
    setDismissDialog(true);
  };

  const handleModerate = async () => {
    if (!selectedReport) return;

    await moderateMutation.mutateAsync({
      id: selectedReport.id,
      data: {
        action: moderationAction,
        moderatorNotes: moderatorNotes || undefined,
      },
    });

    setModerationDialog(false);
    setSelectedReport(null);
  };

  const handleDismiss = async () => {
    if (!selectedReport) return;

    await dismissMutation.mutateAsync({
      id: selectedReport.id,
      reason: dismissReason || undefined,
    });

    setDismissDialog(false);
    setSelectedReport(null);
  };

  // Statistiques
  const stats = data
    ? {
        total: data.total,
        pending: data.data.filter((r) => r.status === ReportStatus.PENDING).length,
        reviewed: data.data.filter((r) => r.status === ReportStatus.REVIEWED).length,
        actionTaken: data.data.filter((r) => r.status === ReportStatus.ACTION_TAKEN)
          .length,
        dismissed: data.data.filter((r) => r.status === ReportStatus.DISMISSED).length,
      }
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Signalements</h1>
        <p className="text-muted-foreground">
          Gérez les signalements et modérez le contenu
        </p>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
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
                Examinés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.reviewed}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Action prise
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.actionTaken}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Classés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.dismissed}</div>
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
                setStatusFilter(value as ReportStatus | 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous</SelectItem>
                <SelectItem value={ReportStatus.PENDING}>En attente</SelectItem>
                <SelectItem value={ReportStatus.REVIEWED}>Examinés</SelectItem>
                <SelectItem value={ReportStatus.ACTION_TAKEN}>
                  Action prise
                </SelectItem>
                <SelectItem value={ReportStatus.DISMISSED}>
                  Classés sans suite
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Label>Type</Label>
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value as ReportType | 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous</SelectItem>
                <SelectItem value={ReportType.INAPPROPRIATE_PHOTOS}>
                  Photos inappropriées
                </SelectItem>
                <SelectItem value={ReportType.HARASSMENT}>Harcèlement</SelectItem>
                <SelectItem value={ReportType.FAKE_PROFILE}>Faux profil</SelectItem>
                <SelectItem value={ReportType.SCAM}>Arnaque</SelectItem>
                <SelectItem value={ReportType.UNDERAGE}>Mineur</SelectItem>
                <SelectItem value={ReportType.OTHER}>Autre</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des signalements */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des signalements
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
              Erreur lors du chargement des signalements
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun signalement trouvé
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur signalé</TableHead>
                    <TableHead>Signalé par</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Action prise</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.map((report) => {
                    const reportedUserPhoto = report.reportedUser?.photos?.find(
                      (p) => p.isPrimary
                    );
                    const reporterPhoto = report.reporter?.photos?.find(
                      (p) => p.isPrimary
                    );

                    return (
                      <TableRow key={report.id}>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${report.reportedUserId}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={reportedUserPhoto?.url} />
                              <AvatarFallback>
                                {report.reportedUser?.firstName?.[0]}
                                {report.reportedUser?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {report.reportedUser?.firstName}{' '}
                              {report.reportedUser?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={reporterPhoto?.url} />
                              <AvatarFallback>
                                {report.reporter?.firstName?.[0]}
                                {report.reporter?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">
                              {report.reporter?.firstName}{' '}
                              {report.reporter?.lastName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{getTypeBadge(report.type)}</TableCell>
                        <TableCell>
                          <span className="text-sm line-clamp-2 max-w-xs">
                            {report.description || '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(report.createdAt), {
                              addSuffix: true,
                              locale: fr,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell>
                          {report.actionTaken ? (
                            <Badge variant="outline">
                              {getActionLabel(report.actionTaken)}
                            </Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {report.status === ReportStatus.PENDING && (
                              <>
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => handleOpenModerationDialog(report)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  Modérer
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenDismissDialog(report)}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Classer
                                </Button>
                              </>
                            )}
                          </div>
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

      {/* Dialog Modération */}
      <Dialog open={moderationDialog} onOpenChange={setModerationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modérer le signalement</DialogTitle>
            <DialogDescription>
              Choisissez une action de modération à appliquer
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedReport && (
              <div className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Type :</span>
                  {getTypeBadge(selectedReport.type)}
                </div>
                <div>
                  <span className="font-medium">Description :</span>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedReport.description || 'Aucune description'}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Utilisateur signalé :</span>
                  <p className="text-sm text-muted-foreground">
                    {selectedReport.reportedUser?.firstName}{' '}
                    {selectedReport.reportedUser?.lastName}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="action">Action de modération *</Label>
              <Select
                value={moderationAction}
                onValueChange={(value) =>
                  setModerationAction(value as ModerationAction)
                }
              >
                <SelectTrigger id="action">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ModerationAction.WARNING}>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-500" />
                      Avertissement
                    </div>
                  </SelectItem>
                  <SelectItem value={ModerationAction.SUSPENSION}>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      Suspension
                    </div>
                  </SelectItem>
                  <SelectItem value={ModerationAction.BAN}>
                    <div className="flex items-center gap-2">
                      <Ban className="h-4 w-4 text-red-500" />
                      Bannissement
                    </div>
                  </SelectItem>
                  <SelectItem value={ModerationAction.DELETE_CONTENT}>
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4 text-red-500" />
                      Supprimer le contenu
                    </div>
                  </SelectItem>
                  <SelectItem value={ModerationAction.NONE}>
                    Aucune action (marquer comme examiné)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes du modérateur</Label>
              <Textarea
                id="notes"
                placeholder="Ajoutez des notes sur votre décision..."
                value={moderatorNotes}
                onChange={(e) => setModeratorNotes(e.target.value)}
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">
                {moderatorNotes.length}/500 caractères
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModerationDialog(false)}
              disabled={moderateMutation.isPending}
            >
              Annuler
            </Button>
            <Button onClick={handleModerate} disabled={moderateMutation.isPending}>
              {moderateMutation.isPending ? 'En cours...' : 'Confirmer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Classer sans suite */}
      <Dialog open={dismissDialog} onOpenChange={setDismissDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Classer sans suite</DialogTitle>
            <DialogDescription>
              Le signalement sera marqué comme rejeté sans action
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dismiss-reason">Raison (optionnelle)</Label>
              <Textarea
                id="dismiss-reason"
                placeholder="Pourquoi ce signalement est-il classé sans suite ?"
                value={dismissReason}
                onChange={(e) => setDismissReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDismissDialog(false)}
              disabled={dismissMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleDismiss}
              disabled={dismissMutation.isPending}
            >
              {dismissMutation.isPending ? 'En cours...' : 'Classer sans suite'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
