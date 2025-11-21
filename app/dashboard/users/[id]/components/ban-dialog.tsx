'use client';

import { useState } from 'react';
import { useBanUser } from '@/hooks/useUsers';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface BanUserDialogProps {
  userId: string;
  children: React.ReactNode;
}

export function BanUserDialog({ userId, children }: BanUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');

  const banMutation = useBanUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    banMutation.mutate(
      {
        id: userId,
        data: {
          reason,
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
          setReason('');
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bannir l'utilisateur</DialogTitle>
          <DialogDescription>
            L'utilisateur sera définitivement banni et ne pourra plus accéder à
            l'application. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ban-reason">Raison du bannissement</Label>
            <Textarea
              id="ban-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Indiquez la raison du bannissement..."
              required
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={banMutation.isPending}
            >
              {banMutation.isPending ? 'Bannissement...' : 'Bannir définitivement'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
