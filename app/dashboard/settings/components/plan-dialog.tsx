'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { SubscriptionType, SubscriptionPeriod, PricingPlan } from '@/types';
import { Loader2, Plus, X } from 'lucide-react';

interface PlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: PricingPlan;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export function PlanDialog({ open, onOpenChange, plan, onSave, isLoading }: PlanDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<SubscriptionType>(SubscriptionType.FREE);
  const [period, setPeriod] = useState<SubscriptionPeriod>(SubscriptionPeriod.MONTHLY);
  const [price, setPrice] = useState(0);
  const [currency, setCurrency] = useState('XAF');
  const [isActive, setIsActive] = useState(true);
  const [features, setFeatures] = useState<string[]>(['']);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (plan) {
      setName(plan.name);
      setType(plan.type);
      setPeriod(plan.period);
      setPrice(plan.price);
      setCurrency(plan.currency);
      setIsActive(plan.isActive);
      setFeatures(plan.features.length > 0 ? plan.features : ['']);
      setDescription(plan.description || '');
    } else {
      // Reset
      setName('');
      setType(SubscriptionType.FREE);
      setPeriod(SubscriptionPeriod.MONTHLY);
      setPrice(0);
      setCurrency('XAF');
      setIsActive(true);
      setFeatures(['']);
      setDescription('');
    }
  }, [plan, open]);

  const handleAddFeature = () => {
    setFeatures([...features, '']);
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...features];
    newFeatures[index] = value;
    setFeatures(newFeatures);
  };

  const handleSubmit = () => {
    const data = {
      name,
      type,
      period,
      price: parseFloat(price.toString()),
      currency,
      isActive,
      features: features.filter(f => f.trim() !== ''),
      description,
    };

    onSave(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Modifier le plan' : 'Créer un plan tarifaire'}</DialogTitle>
          <DialogDescription>
            Configurez les détails du plan d'abonnement
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du plan*</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Premium Basic"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type*</Label>
              <Select value={type} onValueChange={(v) => setType(v as SubscriptionType)}>
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SubscriptionType.FREE}>Gratuit</SelectItem>
                  <SelectItem value={SubscriptionType.PREMIUM_BASIC}>Premium Basic</SelectItem>
                  <SelectItem value={SubscriptionType.PREMIUM_PLUS}>Premium Plus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="period">Période*</Label>
              <Select value={period} onValueChange={(v) => setPeriod(v as SubscriptionPeriod)}>
                <SelectTrigger id="period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SubscriptionPeriod.MONTHLY}>Mensuel</SelectItem>
                  <SelectItem value={SubscriptionPeriod.QUARTERLY}>Trimestriel</SelectItem>
                  <SelectItem value={SubscriptionPeriod.SEMIANNUAL}>Semestriel</SelectItem>
                  <SelectItem value={SubscriptionPeriod.ANNUAL}>Annuel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Prix*</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Devise*</Label>
              <Input
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="XAF"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description du plan..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Fonctionnalités*</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddFeature}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            </div>
            <div className="space-y-2">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    placeholder="Ex: Likes illimités"
                  />
                  {features.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFeature(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Plan actif</Label>
              <p className="text-sm text-muted-foreground">
                Le plan sera visible et disponible à l'achat
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !name || features.filter(f => f.trim()).length === 0}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              plan ? 'Mettre à jour' : 'Créer'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
