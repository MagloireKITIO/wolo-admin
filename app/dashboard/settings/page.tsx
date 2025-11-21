'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings as SettingsIcon, Server, DollarSign, Users } from 'lucide-react';
import { AppSettingsTab } from './components/app-settings-tab';
import { ServicesTab } from './components/services-tab';
import { PricingTab } from './components/pricing-tab';
import { AdminsTab } from './components/admins-tab';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configuration</h1>
        <p className="text-muted-foreground">
          Gérez les paramètres de l'application, les services externes et les tarifs
        </p>
      </div>

      {/* Onglets */}
      <Tabs defaultValue="app" className="space-y-6">
        <TabsList className="grid w-full max-w-2xl grid-cols-4">
          <TabsTrigger value="app" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            Application
          </TabsTrigger>
          <TabsTrigger value="services" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            Services
          </TabsTrigger>
          <TabsTrigger value="pricing" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Tarification
          </TabsTrigger>
          <TabsTrigger value="admins" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Administrateurs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="app" className="space-y-4">
          <AppSettingsTab />
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <ServicesTab />
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <PricingTab />
        </TabsContent>

        <TabsContent value="admins" className="space-y-4">
          <AdminsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
