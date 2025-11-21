'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAllPlans, useAllCredits, useCreatePlan, useUpdatePlan, useDeletePlan, useCreateCredit, useUpdateCredit, useDeleteCredit } from '@/hooks/usePricing';
import { PlanDialog } from './plan-dialog';
import { CreditDialog } from './credit-dialog';
import { Loader2, Plus, Pencil, Trash2 } from 'lucide-react';
import type { PricingPlan, PricingCredit } from '@/types';

export function PricingTab() {
  const { data: plans, isLoading: loadingPlans } = useAllPlans();
  const { data: credits, isLoading: loadingCredits } = useAllCredits();

  const createPlanMutation = useCreatePlan();
  const updatePlanMutation = useUpdatePlan();
  const deletePlanMutation = useDeletePlan();

  const createCreditMutation = useCreateCredit();
  const updateCreditMutation = useUpdateCredit();
  const deleteCreditMutation = useDeleteCredit();

  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | undefined>();

  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [selectedCredit, setSelectedCredit] = useState<PricingCredit | undefined>();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'plan' | 'credit'; id: string } | null>(null);

  const handleCreatePlan = () => {
    setSelectedPlan(undefined);
    setPlanDialogOpen(true);
  };

  const handleEditPlan = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setPlanDialogOpen(true);
  };

  const handleSavePlan = (data: any) => {
    if (selectedPlan) {
      updatePlanMutation.mutate({ id: selectedPlan.id, data }, {
        onSuccess: () => setPlanDialogOpen(false),
      });
    } else {
      createPlanMutation.mutate(data, {
        onSuccess: () => setPlanDialogOpen(false),
      });
    }
  };

  const handleCreateCredit = () => {
    setSelectedCredit(undefined);
    setCreditDialogOpen(true);
  };

  const handleEditCredit = (credit: PricingCredit) => {
    setSelectedCredit(credit);
    setCreditDialogOpen(true);
  };

  const handleSaveCredit = (data: any) => {
    if (selectedCredit) {
      updateCreditMutation.mutate({ id: selectedCredit.id, data }, {
        onSuccess: () => setCreditDialogOpen(false),
      });
    } else {
      createCreditMutation.mutate(data, {
        onSuccess: () => setCreditDialogOpen(false),
      });
    }
  };

  const handleDeleteClick = (type: 'plan' | 'credit', id: string) => {
    setDeleteTarget({ type, id });
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'plan') {
      deletePlanMutation.mutate(deleteTarget.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false);
          setDeleteTarget(null);
        },
      });
    } else {
      deleteCreditMutation.mutate(deleteTarget.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false);
          setDeleteTarget(null);
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Plans tarifaires */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Plans Tarifaires</CardTitle>
              <CardDescription>
                Gérer les plans d'abonnement disponibles
              </CardDescription>
            </div>
            <Button size="sm" onClick={handleCreatePlan}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau plan
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingPlans ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : plans && plans.length > 0 ? (
            <div className="space-y-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{plan.name}</h4>
                      <Badge variant={plan.isActive ? 'default' : 'secondary'}>
                        {plan.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                      <Badge variant="outline">{plan.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {plan.price.toLocaleString()} {plan.currency} / {plan.period}
                    </p>
                    {plan.features && plan.features.length > 0 && (
                      <ul className="mt-2 text-xs text-muted-foreground">
                        {plan.features.slice(0, 3).map((feature, idx) => (
                          <li key={idx}>• {feature}</li>
                        ))}
                        {plan.features.length > 3 && (
                          <li>• +{plan.features.length - 3} autres...</li>
                        )}
                      </ul>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditPlan(plan)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick('plan', plan.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Aucun plan tarifaire configuré
              </p>
              <Button variant="link" size="sm" className="mt-2" onClick={handleCreatePlan}>
                Créer le premier plan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Packs de crédits */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Packs de Crédits</CardTitle>
              <CardDescription>
                Gérer les packs de crédits (Super Likes, Boosts, etc.)
              </CardDescription>
            </div>
            <Button size="sm" onClick={handleCreateCredit}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau pack
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingCredits ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : credits && credits.length > 0 ? (
            <div className="space-y-4">
              {credits.map((credit) => (
                <div
                  key={credit.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{credit.name}</h4>
                      <Badge variant={credit.isActive ? 'default' : 'secondary'}>
                        {credit.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                      <Badge variant="outline">{credit.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {credit.quantity}x {credit.type} - {credit.price.toLocaleString()}{' '}
                      {credit.currency}
                    </p>
                    {credit.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {credit.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditCredit(credit)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick('credit', credit.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Aucun pack de crédits configuré
              </p>
              <Button variant="link" size="sm" className="mt-2" onClick={handleCreateCredit}>
                Créer le premier pack
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <PlanDialog
        open={planDialogOpen}
        onOpenChange={setPlanDialogOpen}
        plan={selectedPlan}
        onSave={handleSavePlan}
        isLoading={createPlanMutation.isPending || updatePlanMutation.isPending}
      />

      <CreditDialog
        open={creditDialogOpen}
        onOpenChange={setCreditDialogOpen}
        credit={selectedCredit}
        onSave={handleSaveCredit}
        isLoading={createCreditMutation.isPending || updateCreditMutation.isPending}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePlanMutation.isPending || deleteCreditMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Suppression...
                </>
              ) : (
                'Supprimer'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
