'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useConfig, useUpdateConfig } from '@/hooks/useSettings';
import { ConfigKey } from '@/types';
import { Loader2, Save } from 'lucide-react';

export function AppSettingsTab() {
  const { data: config, isLoading } = useConfig(ConfigKey.APP_SETTINGS);
  const updateMutation = useUpdateConfig();

  const [appName, setAppName] = useState('Wolo Dating');
  const [appUrl, setAppUrl] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [maxPhotosPerUser, setMaxPhotosPerUser] = useState(6);
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(99);
  const [maxDistanceKm, setMaxDistanceKm] = useState(100);
  const [enableVerification, setEnableVerification] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');

  useState(() => {
    if (config?.config) {
      setAppName(config.config.appName || 'Wolo Dating');
      setAppUrl(config.config.appUrl || '');
      setSupportEmail(config.config.supportEmail || '');
      setMaxPhotosPerUser(config.config.maxPhotosPerUser || 6);
      setMinAge(config.config.minAge || 18);
      setMaxAge(config.config.maxAge || 99);
      setMaxDistanceKm(config.config.maxDistanceKm || 100);
      setEnableVerification(config.config.enableVerification !== false);
      setMaintenanceMode(config.config.maintenanceMode === true);
      setMaintenanceMessage(config.config.maintenanceMessage || '');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.APP_SETTINGS,
      data: {
        config: {
          appName,
          appUrl,
          supportEmail,
          maxPhotosPerUser,
          minAge,
          maxAge,
          maxDistanceKm,
          enableVerification,
          maintenanceMode,
          maintenanceMessage,
        },
        isActive: true,
        description: 'Paramètres généraux de l\'application',
      },
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Configuration de l'Application</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Informations générales */}
      <Card>
        <CardHeader>
          <CardTitle>Informations Générales</CardTitle>
          <CardDescription>
            Paramètres de base de la plateforme de rencontre
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appName">Nom de l'application</Label>
              <Input
                id="appName"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Wolo Dating"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="appUrl">URL de l'application</Label>
              <Input
                id="appUrl"
                value={appUrl}
                onChange={(e) => setAppUrl(e.target.value)}
                placeholder="https://wolo-dating.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supportEmail">Email de support</Label>
            <Input
              id="supportEmail"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              placeholder="support@wolo-dating.com"
            />
          </div>
        </CardContent>
      </Card>

      {/* Limites et Restrictions */}
      <Card>
        <CardHeader>
          <CardTitle>Limites et Restrictions</CardTitle>
          <CardDescription>
            Définir les limites pour les utilisateurs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="maxPhotosPerUser">Photos max par utilisateur</Label>
              <Input
                id="maxPhotosPerUser"
                type="number"
                min="1"
                max="20"
                value={maxPhotosPerUser}
                onChange={(e) => setMaxPhotosPerUser(parseInt(e.target.value) || 6)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxDistanceKm">Distance max de recherche (km)</Label>
              <Input
                id="maxDistanceKm"
                type="number"
                min="1"
                max="500"
                value={maxDistanceKm}
                onChange={(e) => setMaxDistanceKm(parseInt(e.target.value) || 100)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="minAge">Âge minimum</Label>
              <Input
                id="minAge"
                type="number"
                min="18"
                max="100"
                value={minAge}
                onChange={(e) => setMinAge(parseInt(e.target.value) || 18)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxAge">Âge maximum</Label>
              <Input
                id="maxAge"
                type="number"
                min="18"
                max="100"
                value={maxAge}
                onChange={(e) => setMaxAge(parseInt(e.target.value) || 99)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fonctionnalités */}
      <Card>
        <CardHeader>
          <CardTitle>Fonctionnalités</CardTitle>
          <CardDescription>
            Activer ou désactiver les fonctionnalités de l'application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Vérification des profils</Label>
              <p className="text-sm text-muted-foreground">
                Permettre aux utilisateurs de demander la vérification de leur profil
              </p>
            </div>
            <Switch
              checked={enableVerification}
              onCheckedChange={setEnableVerification}
            />
          </div>
        </CardContent>
      </Card>

      {/* Mode Maintenance */}
      <Card>
        <CardHeader>
          <CardTitle>Mode Maintenance</CardTitle>
          <CardDescription>
            Mettre l'application en mode maintenance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Activer le mode maintenance</Label>
              <p className="text-sm text-muted-foreground">
                Les utilisateurs ne pourront pas accéder à l'application
              </p>
            </div>
            <Switch
              checked={maintenanceMode}
              onCheckedChange={setMaintenanceMode}
            />
          </div>

          {maintenanceMode && (
            <div className="space-y-2">
              <Label htmlFor="maintenanceMessage">Message de maintenance</Label>
              <Textarea
                id="maintenanceMessage"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="L'application est actuellement en maintenance. Nous reviendrons bientôt !"
                rows={3}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bouton Enregistrer global */}
      <Button
        onClick={handleSave}
        disabled={updateMutation.isPending}
        size="lg"
        className="w-full"
      >
        {updateMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Enregistrement en cours...
          </>
        ) : (
          <>
            <Save className="mr-2 h-5 w-5" />
            Enregistrer tous les paramètres
          </>
        )}
      </Button>
    </div>
  );
}
