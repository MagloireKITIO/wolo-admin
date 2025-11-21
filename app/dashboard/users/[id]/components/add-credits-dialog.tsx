'use client';

import { useState } from 'react';
import { useAddCredits } from '@/hooks/useUsers';
import { CreditType } from '@/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface AddCreditsDialogProps {
  userId: string;
  children: React.ReactNode;
}

export function AddCreditsDialog({ userId, children }: AddCreditsDialogProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<CreditType>(CreditType.SUPER_LIKE);
  const [quantity, setQuantity] = useState('10');
  const [reason, setReason] = useState('');

  const addCreditsMutation = useAddCredits();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addCreditsMutation.mutate(
      {
        id: userId,
        data: {
          type,
          quantity: parseInt(quantity),
          reason: reason || undefined,
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
          setType(CreditType.SUPER_LIKE);
          setQuantity('10');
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
          <DialogTitle>Ajouter des crédits</DialogTitle>
          <DialogDescription>
            Offrez des crédits gratuits à cet utilisateur
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="credit-type">Type de crédit</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as CreditType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CreditType.SUPER_LIKE}>
                  Super Likes
                </SelectItem>
                <SelectItem value={CreditType.BOOST}>Boosts</SelectItem>
                <SelectItem value={CreditType.PROFILE_VISITORS}>
                  Voir les visiteurs
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantité</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="credit-reason">Raison (optionnel)</Label>
            <Textarea
              id="credit-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Compensation pour bug, cadeau promotionnel..."
              rows={3}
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
            <Button type="submit" disabled={addCreditsMutation.isPending}>
              {addCreditsMutation.isPending ? 'Ajout...' : 'Ajouter les crédits'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
