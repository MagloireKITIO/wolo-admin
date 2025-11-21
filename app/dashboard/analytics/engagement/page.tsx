'use client';

import { useState } from 'react';
import { DateRange } from 'react-day-picker';
import { subDays } from 'date-fns';
import { Download, Heart, Zap, MessageSquare, Eye, Rocket, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Button } from '@/components/ui/button';
import { useEngagementReport, useExportAnalytics } from '@/hooks/useAnalytics';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

export default function EngagementAnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const params = dateRange?.from && dateRange?.to
    ? {
        startDate: dateRange.from.toISOString(),
        endDate: dateRange.to.toISOString(),
      }
    : {};

  const { data, isLoading, error } = useEngagementReport(params);
  const exportMutation = useExportAnalytics();

  const handleExport = () => {
    exportMutation.mutate(params);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des analytics d'engagement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <p className="text-destructive">Erreur lors du chargement des données</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Préparer les données pour le graphique des swipes
  const swipesData = [
    { name: 'Likes', value: data.swipes.likes, color: '#10b981' },
    { name: 'Super Likes', value: data.swipes.superLikes, color: '#3b82f6' },
    { name: 'Autres', value: data.swipes.total - data.swipes.likes - data.swipes.superLikes, color: '#6b7280' },
  ];

  // Données pour les moyennes par utilisateur
  const averagesData = [
    { name: 'Swipes/User', value: data.averages.swipesPerUser },
    { name: 'Matchs/User', value: data.averages.matchesPerUser },
    { name: 'Messages/User', value: data.averages.messagesPerUser },
  ];

  const COLORS = ['#10b981', '#3b82f6', '#6b7280'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Engagement</h1>
          <p className="text-muted-foreground">
            Analyse de l'engagement utilisateur (swipes, matchs, messages)
          </p>
        </div>
        <div className="flex items-center gap-4">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Button onClick={handleExport} disabled={exportMutation.isPending}>
            <Download className="mr-2 h-4 w-4" />
            Exporter CSV
          </Button>
        </div>
      </div>

      {/* KPIs - Swipes */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Swipes</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Swipes</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.swipes.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Sur la période</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Likes</CardTitle>
              <Heart className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.swipes.likes.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{data.swipes.likeRate}% des swipes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Super Likes</CardTitle>
              <Zap className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.swipes.superLikes.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {((data.swipes.superLikes / data.swipes.total) * 100).toFixed(2)}% des swipes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de Like</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.swipes.likeRate}%</div>
              <p className="text-xs text-muted-foreground">Likes / Total swipes</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* KPIs - Matchs & Messages */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Matchs & Messages</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Matchs</CardTitle>
              <Heart className="h-4 w-4 text-pink-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.matches.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Sur la période</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de Match</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.matches.matchRate}%</div>
              <p className="text-xs text-muted-foreground">Matchs / Likes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.messages.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total messages</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vues de profil</CardTitle>
              <Eye className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.profileViews.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total vues</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Boosts</CardTitle>
              <Rocket className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.boosts.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total boosts utilisés</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Distribution des swipes */}
        <Card>
          <CardHeader>
            <CardTitle>Distribution des Swipes</CardTitle>
            <CardDescription>Répartition par type de swipe</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={swipesData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value.toLocaleString()}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {swipesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Moyennes par utilisateur */}
        <Card>
          <CardHeader>
            <CardTitle>Moyennes par Utilisateur</CardTitle>
            <CardDescription>Actions moyennes par utilisateur actif</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={averagesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => value.toFixed(2)} />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="Moyenne" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tableau récapitulatif */}
      <Card>
        <CardHeader>
          <CardTitle>Résumé de l'Engagement</CardTitle>
          <CardDescription>Vue d'ensemble des métriques clés</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Swipes par utilisateur</p>
                <p className="text-2xl font-bold">{data.averages.swipesPerUser.toFixed(2)}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Matchs par utilisateur</p>
                <p className="text-2xl font-bold">{data.averages.matchesPerUser.toFixed(2)}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Messages par utilisateur</p>
                <p className="text-2xl font-bold">{data.averages.messagesPerUser.toFixed(2)}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Taux de conversion (Like → Match)</p>
                <p className="text-2xl font-bold">{data.matches.matchRate}%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
