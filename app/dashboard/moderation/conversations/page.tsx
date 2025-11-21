'use client';

import { useState } from 'react';
import { useConversations, useConversation, useDeleteConversation } from '@/hooks/useConversations';
import { useAuth } from '@/hooks/useAuth';
import {
  ConversationStatus,
  MessageType,
  Conversation,
  AdminRole,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { MessageSquare, Trash2, Eye, Image as ImageIcon, Smile } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Badges colorés par statut
const getStatusBadge = (status: ConversationStatus) => {
  const variants: Record<ConversationStatus, { variant: any; label: string }> = {
    ACTIVE: { variant: 'default', label: 'Active' },
    ARCHIVED: { variant: 'secondary', label: 'Archivée' },
    DELETED: { variant: 'destructive', label: 'Supprimée' },
  };
  const config = variants[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

// Badge pour type de message
const getMessageTypeBadge = (type: MessageType) => {
  const configs: Record<MessageType, { icon: any; label: string }> = {
    TEXT: { icon: MessageSquare, label: 'Texte' },
    IMAGE: { icon: ImageIcon, label: 'Image' },
    GIF: { icon: Smile, label: 'GIF' },
  };
  const config = configs[type];
  const Icon = config.icon;
  return (
    <Badge variant="outline" className="text-xs">
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  );
};

export default function ConversationsPage() {
  const { admin } = useAuth();
  const [statusFilter, setStatusFilter] = useState<ConversationStatus | 'ALL'>('ACTIVE');
  const [offset, setOffset] = useState(0);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null);

  const limit = 20;

  // Construction des filtres
  const filters = {
    limit,
    offset,
    ...(statusFilter !== 'ALL' && { status: statusFilter }),
  };

  const { data, isLoading, error } = useConversations(filters);
  const { data: conversationDetails, isLoading: loadingDetails } = useConversation(
    selectedConversation?.id || ''
  );
  const deleteMutation = useDeleteConversation();

  // Handlers
  const handleOpenDetails = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setDetailsDialog(true);
  };

  const handleOpenDeleteDialog = (conversationId: string) => {
    setConversationToDelete(conversationId);
    setDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!conversationToDelete) return;

    await deleteMutation.mutateAsync(conversationToDelete);
    setDeleteDialog(false);
    setConversationToDelete(null);
  };

  // Calcul page actuelle
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  // Statistiques
  const stats = data
    ? {
        total: data.total,
        active: data.data.filter((c) => c.status === ConversationStatus.ACTIVE)
          .length,
        archived: data.data.filter((c) => c.status === ConversationStatus.ARCHIVED)
          .length,
        deleted: data.data.filter((c) => c.status === ConversationStatus.DELETED)
          .length,
      }
    : null;

  // Vérifier si l'admin est SUPER_ADMIN
  const isSuperAdmin = admin?.role === AdminRole.SUPER_ADMIN;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Conversations</h1>
        <p className="text-muted-foreground">
          Surveillez les conversations entre utilisateurs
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
                Actives
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Archivées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.archived}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Supprimées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.deleted}</div>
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
                setStatusFilter(value as ConversationStatus | 'ALL');
                setOffset(0);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous</SelectItem>
                <SelectItem value={ConversationStatus.ACTIVE}>Actives</SelectItem>
                <SelectItem value={ConversationStatus.ARCHIVED}>Archivées</SelectItem>
                <SelectItem value={ConversationStatus.DELETED}>Supprimées</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des conversations */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des conversations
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
              Erreur lors du chargement des conversations
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune conversation trouvée
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur 1</TableHead>
                    <TableHead>Utilisateur 2</TableHead>
                    <TableHead>Dernier message</TableHead>
                    <TableHead>Date dernier message</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Messages</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.map((conversation) => {
                    const user1Photo = conversation.user1?.photos?.find(
                      (p) => p.isPrimary
                    );
                    const user2Photo = conversation.user2?.photos?.find(
                      (p) => p.isPrimary
                    );

                    return (
                      <TableRow key={conversation.id}>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${conversation.user1Id}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user1Photo?.url} />
                              <AvatarFallback>
                                {conversation.user1?.firstName?.[0]}
                                {conversation.user1?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {conversation.user1?.firstName}{' '}
                              {conversation.user1?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/dashboard/users/${conversation.user2Id}`}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user2Photo?.url} />
                              <AvatarFallback>
                                {conversation.user2?.firstName?.[0]}
                                {conversation.user2?.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {conversation.user2?.firstName}{' '}
                              {conversation.user2?.lastName}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm line-clamp-1 max-w-xs">
                            {conversation.lastMessage || '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {conversation.lastMessageAt ? (
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(
                                new Date(conversation.lastMessageAt),
                                {
                                  addSuffix: true,
                                  locale: fr,
                                }
                              )}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>{getStatusBadge(conversation.status)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {conversation.messageCount || 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenDetails(conversation)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Détails
                            </Button>
                            {isSuperAdmin && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleOpenDeleteDialog(conversation.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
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

      {/* Dialog Détails Conversation */}
      <Dialog open={detailsDialog} onOpenChange={setDetailsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails de la conversation</DialogTitle>
            <DialogDescription>
              Historique complet des messages
            </DialogDescription>
          </DialogHeader>
          {loadingDetails ? (
            <div className="text-center py-8">Chargement des messages...</div>
          ) : conversationDetails ? (
            <div className="space-y-4">
              {/* Infos conversation */}
              <div className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Participants :</span>
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/dashboard/users/${conversationDetails.user1Id}`}
                      className="flex items-center gap-2 hover:underline"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={
                            conversationDetails.user1?.photos?.find((p) => p.isPrimary)
                              ?.url
                          }
                        />
                        <AvatarFallback>
                          {conversationDetails.user1?.firstName?.[0]}
                          {conversationDetails.user1?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">
                        {conversationDetails.user1?.firstName}{' '}
                        {conversationDetails.user1?.lastName}
                      </span>
                    </Link>
                    <span className="text-muted-foreground">↔</span>
                    <Link
                      href={`/dashboard/users/${conversationDetails.user2Id}`}
                      className="flex items-center gap-2 hover:underline"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={
                            conversationDetails.user2?.photos?.find((p) => p.isPrimary)
                              ?.url
                          }
                        />
                        <AvatarFallback>
                          {conversationDetails.user2?.firstName?.[0]}
                          {conversationDetails.user2?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">
                        {conversationDetails.user2?.firstName}{' '}
                        {conversationDetails.user2?.lastName}
                      </span>
                    </Link>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Statut :</span>
                  {getStatusBadge(conversationDetails.status)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Date de création :</span>
                  <span className="text-sm text-muted-foreground">
                    {format(new Date(conversationDetails.createdAt), 'PPP à HH:mm', {
                      locale: fr,
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Nombre de messages :</span>
                  <Badge>{conversationDetails.messages?.length || 0}</Badge>
                </div>
              </div>

              {/* Liste des messages */}
              <div className="space-y-2">
                <h3 className="font-medium">Messages</h3>
                {conversationDetails.messages && conversationDetails.messages.length > 0 ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto border rounded-lg p-4">
                    {conversationDetails.messages.map((message) => {
                      const isUser1 = message.senderId === conversationDetails.user1Id;
                      const sender = isUser1
                        ? conversationDetails.user1
                        : conversationDetails.user2;

                      return (
                        <div
                          key={message.id}
                          className={`flex gap-3 ${
                            isUser1 ? 'flex-row' : 'flex-row-reverse'
                          }`}
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={sender?.photos?.find((p) => p.isPrimary)?.url}
                            />
                            <AvatarFallback>
                              {sender?.firstName?.[0]}
                              {sender?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                {sender?.firstName} {sender?.lastName}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(message.createdAt), 'PPP à HH:mm', {
                                  locale: fr,
                                })}
                              </span>
                              {getMessageTypeBadge(message.type)}
                            </div>
                            {message.type === MessageType.TEXT ? (
                              <p className="text-sm bg-muted rounded-lg p-2">
                                {message.content}
                              </p>
                            ) : message.type === MessageType.IMAGE && message.mediaUrl ? (
                              <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">
                                  {message.content}
                                </p>
                                <img
                                  src={message.mediaUrl}
                                  alt="Image partagée"
                                  className="max-w-xs rounded-lg border"
                                />
                              </div>
                            ) : message.type === MessageType.GIF && message.mediaUrl ? (
                              <img
                                src={message.mediaUrl}
                                alt="GIF partagé"
                                className="max-w-xs rounded-lg border"
                              />
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-lg">
                    Aucun message dans cette conversation
                  </div>
                )}
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialog(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alert Dialog Suppression */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette conversation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Tous les messages de cette conversation
              seront définitivement supprimés.
              <br />
              <br />
              <strong>Cette action est réservée aux SUPER_ADMIN uniquement.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
