'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDeleteUser } from '@/hooks/useUsers';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DeleteUserDialogProps {
  userId: string;
  userName: string;
  children: React.ReactNode;
}

export function DeleteUserDialog({
  userId,
  userName,
  children,
}: DeleteUserDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const deleteMutation = useDeleteUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (confirmation !== 'SUPPRIMER') {
      return;
    }

    deleteMutation.mutate(userId, {
      onSuccess: () => {
        setOpen(false);
        router.push('/dashboard/users');
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer l'utilisateur</DialogTitle>
          <DialogDescription>
            Cette action est irréversible. Toutes les données de l'utilisateur
            seront définitivement supprimées.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
            <p className="text-sm font-medium text-destructive">
              ⚠️ Attention : Action irréversible
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Vous êtes sur le point de supprimer{' '}
              <span className="font-semibold">{userName}</span>. Cette action
              supprimera :
            </p>
            <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
              <li>Le profil et toutes les informations personnelles</li>
              <li>Toutes les photos</li>
              <li>Tous les matchs et conversations</li>
              <li>L'historique des transactions</li>
            </ul>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmation">
              Pour confirmer, tapez <strong>SUPPRIMER</strong>
            </Label>
            <Input
              id="confirmation"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="SUPPRIMER"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOpen(false);
                setConfirmation('');
              }}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={
                deleteMutation.isPending || confirmation !== 'SUPPRIMER'
              }
            >
              {deleteMutation.isPending
                ? 'Suppression...'
                : 'Supprimer définitivement'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
