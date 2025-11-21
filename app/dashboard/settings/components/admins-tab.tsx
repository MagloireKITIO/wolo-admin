'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AdminRole } from '@/types';
import { useCreateAdmin } from '@/hooks/useAuth';
import { Info, UserPlus, Loader2 } from 'lucide-react';

export function AdminsTab() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>(AdminRole.MODERATOR);

  const createAdminMutation = useCreateAdmin();

  const handleCreateAdmin = () => {
    createAdminMutation.mutate(
      {
        email,
        fullName,
        password,
        role,
      },
      {
        onSuccess: () => {
          // Reset form
          setEmail('');
          setFullName('');
          setPassword('');
          setRole(AdminRole.MODERATOR);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Note :</strong> Seul le SUPER_ADMIN peut créer de nouveaux administrateurs.
          La modification et la suppression des administrateurs nécessitent des routes backend supplémentaires.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Créer un nouvel administrateur
          </CardTitle>
          <CardDescription>
            Ajouter un nouveau membre à l'équipe administrative
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="admin-fullName">Nom complet</Label>
              <Input
                id="admin-fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="admin-password">Mot de passe</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
              />
              <p className="text-xs text-muted-foreground">
                Minimum 8 caractères
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-role">Rôle</Label>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as AdminRole)}
              >
                <SelectTrigger id="admin-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AdminRole.SUPER_ADMIN}>
                    Super Admin (Tous les droits)
                  </SelectItem>
                  <SelectItem value={AdminRole.ADMIN}>
                    Admin (Gestion complète)
                  </SelectItem>
                  <SelectItem value={AdminRole.MODERATOR}>
                    Modérateur (Modération uniquement)
                  </SelectItem>
                  <SelectItem value={AdminRole.ANALYST}>
                    Analyste (Analytics uniquement)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <h4 className="mb-2 text-sm font-medium">Permissions par rôle :</h4>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                <strong>Super Admin :</strong> Accès complet + gestion des admins
              </li>
              <li>
                <strong>Admin :</strong> Gestion utilisateurs, modération, analytics, configuration
              </li>
              <li>
                <strong>Modérateur :</strong> Modération de contenu uniquement
              </li>
              <li>
                <strong>Analyste :</strong> Consultation des analytics uniquement
              </li>
            </ul>
          </div>

          <Button
            onClick={handleCreateAdmin}
            disabled={createAdminMutation.isPending || !email || !fullName || !password || password.length < 8}
            className="w-full"
          >
            {createAdminMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Création en cours...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Créer l'administrateur
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Future: Liste des admins existants */}
      <Card>
        <CardHeader>
          <CardTitle>Administrateurs existants</CardTitle>
          <CardDescription>
            Liste des membres de l'équipe administrative
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Info className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              La liste des administrateurs nécessite une route backend GET /admin/admins
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Fonctionnalité à venir
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
