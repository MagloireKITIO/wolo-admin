'use client';

import { useState } from 'react';
import { useSuspendUser } from '@/hooks/useUsers';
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
import { Textarea } from '@/components/ui/textarea';

interface SuspendUserDialogProps {
  userId: string;
  children: React.ReactNode;
}

export function SuspendUserDialog({ userId, children }: SuspendUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState('7');
  const [reason, setReason] = useState('');

  const suspendMutation = useSuspendUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    suspendMutation.mutate(
      {
        id: userId,
        data: {
          days: parseInt(days),
          reason,
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
          setDays('7');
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
          <DialogTitle>Suspendre l'utilisateur</DialogTitle>
          <DialogDescription>
            L'utilisateur sera temporairement bloqué et ne pourra pas utiliser
            l'application pendant la durée spécifiée.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="days">Durée (jours)</Label>
            <Input
              id="days"
              type="number"
              min="1"
              max="365"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Entre 1 et 365 jours
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Raison</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Indiquez la raison de la suspension..."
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
              disabled={suspendMutation.isPending}
            >
              {suspendMutation.isPending ? 'Suspension...' : 'Suspendre'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
