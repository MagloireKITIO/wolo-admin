'use client';

import { useState } from 'react';
import { useUpdateUser } from '@/hooks/useUsers';
import { SubscriptionType } from '@/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface AssignPlanDialogProps {
  userId: string;
  currentPlan: SubscriptionType;
  children: React.ReactNode;
}

export function AssignPlanDialog({
  userId,
  currentPlan,
  children,
}: AssignPlanDialogProps) {
  const [open, setOpen] = useState(false);
  const [subscriptionType, setSubscriptionType] = useState<SubscriptionType>(
    currentPlan
  );

  const updateMutation = useUpdateUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateMutation.mutate(
      {
        id: userId,
        data: {
          subscriptionType,
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
        },
      }
    );
  };

  const getPlanLabel = (plan: SubscriptionType) => {
    switch (plan) {
      case SubscriptionType.FREE:
        return 'Gratuit';
      case SubscriptionType.PREMIUM_BASIC:
        return 'Premium';
      case SubscriptionType.PREMIUM_PLUS:
        return 'Premium+';
      default:
        return plan;
    }
  };

  const getPlanDescription = (plan: SubscriptionType) => {
    switch (plan) {
      case SubscriptionType.FREE:
        return 'Accès limité aux fonctionnalités de base';
      case SubscriptionType.PREMIUM_BASIC:
        return 'Likes illimités, voir qui vous a liké, 5 super likes/jour';
      case SubscriptionType.PREMIUM_PLUS:
        return 'Tous les avantages Premium + boosts illimités, mode invisible';
      default:
        return '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Octroyer un plan d'abonnement</DialogTitle>
          <DialogDescription>
            Attribuez manuellement un plan d'abonnement à cet utilisateur
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Plan actuel</Label>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  currentPlan === SubscriptionType.FREE ? 'outline' : 'default'
                }
              >
                {getPlanLabel(currentPlan)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {getPlanDescription(currentPlan)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subscription-type">Nouveau plan</Label>
            <Select
              value={subscriptionType}
              onValueChange={(value) =>
                setSubscriptionType(value as SubscriptionType)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SubscriptionType.FREE}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Gratuit</span>
                    <span className="text-xs text-muted-foreground">
                      Fonctionnalités de base
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value={SubscriptionType.PREMIUM_BASIC}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Premium</span>
                    <span className="text-xs text-muted-foreground">
                      Likes illimités + super likes
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value={SubscriptionType.PREMIUM_PLUS}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Premium+</span>
                    <span className="text-xs text-muted-foreground">
                      Tous les avantages + boosts
                    </span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {getPlanDescription(subscriptionType)}
            </p>
          </div>

          {subscriptionType !== currentPlan && (
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm">
                <span className="font-medium">Changement :</span>{' '}
                {getPlanLabel(currentPlan)} → {getPlanLabel(subscriptionType)}
              </p>
            </div>
          )}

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
              disabled={
                updateMutation.isPending || subscriptionType === currentPlan
              }
            >
              {updateMutation.isPending ? 'Attribution...' : 'Octroyer le plan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
