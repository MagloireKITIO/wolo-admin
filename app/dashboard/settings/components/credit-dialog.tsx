'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { CreditType, PricingCredit } from '@/types';
import { Loader2 } from 'lucide-react';

interface CreditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credit?: PricingCredit;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export function CreditDialog({ open, onOpenChange, credit, onSave, isLoading }: CreditDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CreditType>(CreditType.SUPER_LIKE);
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);
  const [currency, setCurrency] = useState('XAF');
  const [isActive, setIsActive] = useState(true);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (credit) {
      setName(credit.name);
      setType(credit.type);
      setQuantity(credit.quantity);
      setPrice(credit.price);
      setCurrency(credit.currency);
      setIsActive(credit.isActive);
      setDescription(credit.description || '');
    } else {
      // Reset
      setName('');
      setType(CreditType.SUPER_LIKE);
      setQuantity(1);
      setPrice(0);
      setCurrency('XAF');
      setIsActive(true);
      setDescription('');
    }
  }, [credit, open]);

  const handleSubmit = () => {
    const data = {
      name,
      type,
      quantity: parseInt(quantity.toString()),
      price: parseFloat(price.toString()),
      currency,
      isActive,
      description,
    };

    onSave(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{credit ? 'Modifier le pack' : 'Créer un pack de crédits'}</DialogTitle>
          <DialogDescription>
            Configurez les détails du pack de crédits
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="credit-name">Nom du pack*</Label>
            <Input
              id="credit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Pack 10 Super Likes"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="credit-type">Type*</Label>
              <Select value={type} onValueChange={(v) => setType(v as CreditType)}>
                <SelectTrigger id="credit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CreditType.SUPER_LIKE}>Super Likes</SelectItem>
                  <SelectItem value={CreditType.BOOST}>Boosts</SelectItem>
                  <SelectItem value={CreditType.PROFILE_VISITORS}>Visiteurs de profil</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="credit-quantity">Quantité*</Label>
              <Input
                id="credit-quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="credit-price">Prix*</Label>
              <Input
                id="credit-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="credit-currency">Devise*</Label>
              <Input
                id="credit-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="XAF"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="credit-description">Description</Label>
            <Textarea
              id="credit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description du pack..."
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Pack actif</Label>
              <p className="text-sm text-muted-foreground">
                Le pack sera visible et disponible à l'achat
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !name}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              credit ? 'Mettre à jour' : 'Créer'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
