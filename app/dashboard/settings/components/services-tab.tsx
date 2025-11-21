'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useConfig, useUpdateConfig, useTestConnection } from '@/hooks/useSettings';
import { ConfigKey } from '@/types';
import { CheckCircle2, XCircle, Loader2, Eye, EyeOff } from 'lucide-react';

export function ServicesTab() {
  return (
    <div className="grid gap-6">
      <NotchPayConfig />
      <PayPalConfig />
      <SupabaseConfig />
      <FCMConfig />
      <OpenRouterConfig />
      <NotificationSettings />
    </div>
  );
}

function NotchPayConfig() {
  const { data: config, isLoading } = useConfig(ConfigKey.NOTCHPAY);
  const updateMutation = useUpdateConfig();
  const testMutation = useTestConnection();
  const [showKeys, setShowKeys] = useState(false);

  const [publicKey, setPublicKey] = useState('');
  const [webhookHash, setWebhookHash] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');

  // Initialiser les valeurs
  useState(() => {
    if (config?.config) {
      setPublicKey(config.config.publicKey || '');
      setWebhookHash(config.config.webhookHash || '');
      setCallbackUrl(config.config.callbackUrl || '');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.NOTCHPAY,
      data: {
        config: {
          publicKey,
          webhookHash,
          callbackUrl,
        },
        isActive: true,
      },
    });
  };

  const handleTest = () => {
    testMutation.mutate(ConfigKey.NOTCHPAY);
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return `${key.substring(0, 4)}***${key.substring(key.length - 4)}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>NotchPay (Paiements)</CardTitle>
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              💳 NotchPay (Paiements)
              {config?.isActive ? (
                <Badge variant="default" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Configuré
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Non configuré
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Configuration du système de paiement NotchPay
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowKeys(!showKeys)}
            >
              {showKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTest}
              disabled={testMutation.isPending || !publicKey}
            >
              {testMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Tester'
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="notchpay-publicKey">Public Key</Label>
          <Input
            id="notchpay-publicKey"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? publicKey : maskKey(publicKey)}
            onChange={(e) => setPublicKey(e.target.value)}
            placeholder="pk_..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notchpay-webhookHash">Webhook Hash</Label>
          <Input
            id="notchpay-webhookHash"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? webhookHash : maskKey(webhookHash)}
            onChange={(e) => setWebhookHash(e.target.value)}
            placeholder="whk_..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notchpay-callbackUrl">Callback URL</Label>
          <Input
            id="notchpay-callbackUrl"
            value={callbackUrl}
            onChange={(e) => setCallbackUrl(e.target.value)}
            placeholder="https://api.example.com/webhooks/notchpay"
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !publicKey}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function PayPalConfig() {
  const { data: config, isLoading } = useConfig(ConfigKey.PAYPAL);
  const updateMutation = useUpdateConfig();
  const [showKeys, setShowKeys] = useState(false);

  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [webhookId, setWebhookId] = useState('');
  const [mode, setMode] = useState<'sandbox' | 'live'>('sandbox');

  // Initialiser les valeurs
  useState(() => {
    if (config?.config) {
      setClientId(config.config.clientId || '');
      setClientSecret(config.config.clientSecret || '');
      setWebhookId(config.config.webhookId || '');
      setMode(config.config.mode || 'sandbox');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.PAYPAL,
      data: {
        config: {
          clientId,
          clientSecret,
          webhookId,
          mode,
        },
        isActive: true,
      },
    });
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return `${key.substring(0, 4)}***${key.substring(key.length - 4)}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>🅿️ PayPal (Paiements)</CardTitle>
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              🅿️ PayPal (Paiements)
              {config?.isActive ? (
                <Badge variant="default" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Configuré
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Non configuré
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Configuration du système de paiement PayPal
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowKeys(!showKeys)}
          >
            {showKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="paypal-mode">Mode</Label>
          <select
            id="paypal-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as 'sandbox' | 'live')}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="sandbox">Sandbox (Test)</option>
            <option value="live">Live (Production)</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="paypal-clientId">Client ID</Label>
          <Input
            id="paypal-clientId"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? clientId : maskKey(clientId)}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="AXXXxxxXXX..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="paypal-clientSecret">Client Secret</Label>
          <Input
            id="paypal-clientSecret"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? clientSecret : maskKey(clientSecret)}
            onChange={(e) => setClientSecret(e.target.value)}
            placeholder="EXXXxxxXXX..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="paypal-webhookId">Webhook ID (Optionnel)</Label>
          <Input
            id="paypal-webhookId"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? webhookId : maskKey(webhookId)}
            onChange={(e) => setWebhookId(e.target.value)}
            placeholder="6XXXxxxXXX..."
          />
          <p className="text-xs text-muted-foreground">
            Obtenez vos identifiants sur{' '}
            <a
              href="https://developer.paypal.com/dashboard/applications"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              developer.paypal.com
            </a>
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !clientId || !clientSecret}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function SupabaseConfig() {
  const { data: config, isLoading } = useConfig(ConfigKey.SUPABASE);
  const updateMutation = useUpdateConfig();
  const testMutation = useTestConnection();
  const [showKeys, setShowKeys] = useState(false);

  const [url, setUrl] = useState('');
  const [serviceRoleKey, setServiceRoleKey] = useState('');
  const [bucket, setBucket] = useState('user-photos');

  useState(() => {
    if (config?.config) {
      setUrl(config.config.url || '');
      setServiceRoleKey(config.config.serviceRoleKey || '');
      setBucket(config.config.bucket || 'user-photos');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.SUPABASE,
      data: {
        config: {
          url,
          serviceRoleKey,
          bucket,
        },
        isActive: true,
      },
    });
  };

  const handleTest = () => {
    testMutation.mutate(ConfigKey.SUPABASE);
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 20) return key;
    return `${key.substring(0, 10)}...${key.substring(key.length - 10)}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Supabase (Stockage)</CardTitle>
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              📸 Supabase (Stockage)
              {config?.isActive ? (
                <Badge variant="default" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Configuré
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Non configuré
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Configuration du stockage de fichiers Supabase
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowKeys(!showKeys)}
            >
              {showKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTest}
              disabled={testMutation.isPending || !url}
            >
              {testMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Tester'
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="supabase-url">URL Supabase</Label>
          <Input
            id="supabase-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxx.supabase.co"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="supabase-serviceRoleKey">Service Role Key</Label>
          <Input
            id="supabase-serviceRoleKey"
            type={showKeys ? 'text' : 'password'}
            value={showKeys ? serviceRoleKey : maskKey(serviceRoleKey)}
            onChange={(e) => setServiceRoleKey(e.target.value)}
            placeholder="eyJ..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="supabase-bucket">Bucket Name</Label>
          <Input
            id="supabase-bucket"
            value={bucket}
            onChange={(e) => setBucket(e.target.value)}
            placeholder="user-photos"
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !url || !serviceRoleKey}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function FCMConfig() {
  const { data: config, isLoading } = useConfig(ConfigKey.FCM);
  const updateMutation = useUpdateConfig();
  const testMutation = useTestConnection();
  const [showKeys, setShowKeys] = useState(false);

  const [projectId, setProjectId] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  useState(() => {
    if (config?.config?.serviceAccount) {
      setProjectId(config.config.serviceAccount.project_id || '');
      setClientEmail(config.config.serviceAccount.client_email || '');
      setPrivateKey(config.config.serviceAccount.private_key || '');
    }
  });

  const handleSave = () => {
    const serviceAccount = {
      type: 'service_account',
      project_id: projectId,
      client_email: clientEmail,
      private_key: privateKey,
    };

    updateMutation.mutate({
      key: ConfigKey.FCM,
      data: {
        config: {
          projectId,
          clientEmail,
          privateKey,
          serviceAccount,
        },
        isActive: true,
      },
    });
  };

  const handleTest = () => {
    testMutation.mutate(ConfigKey.FCM);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Firebase (Notifications)</CardTitle>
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              🔔 Firebase (Notifications Push)
              {config?.isActive ? (
                <Badge variant="default" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Configuré
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Non configuré
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Configuration Firebase Cloud Messaging
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowKeys(!showKeys)}
            >
              {showKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTest}
              disabled={testMutation.isPending || !projectId}
            >
              {testMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Tester'
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fcm-projectId">Project ID</Label>
          <Input
            id="fcm-projectId"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            placeholder="dating-app-xxx"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fcm-clientEmail">Client Email</Label>
          <Input
            id="fcm-clientEmail"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="firebase-adminsdk-xxx@xxx.iam.gserviceaccount.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fcm-privateKey">Private Key</Label>
          <Textarea
            id="fcm-privateKey"
            value={showKeys ? privateKey : (privateKey ? '***MASKED***' : '')}
            onChange={(e) => setPrivateKey(e.target.value)}
            placeholder="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
            rows={4}
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !projectId || !clientEmail || !privateKey}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function OpenRouterConfig() {
  const { data: config, isLoading } = useConfig(ConfigKey.OPENROUTER);
  const updateMutation = useUpdateConfig();
  const [showKey, setShowKey] = useState(false);

  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('anthropic/claude-3.5-sonnet');

  // Initialiser les valeurs
  useState(() => {
    if (config?.config) {
      setApiKey(config.config.apiKey || '');
      setModel(config.config.model || 'anthropic/claude-3.5-sonnet');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.OPENROUTER,
      data: {
        config: {
          apiKey,
          model,
        },
        isActive: true,
      },
    });
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return `${key.substring(0, 4)}***${key.substring(key.length - 4)}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>🤖 OpenRouter (Modération IA)</CardTitle>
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              🤖 OpenRouter (Modération IA)
              {config?.isActive ? (
                <Badge variant="default" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Configuré
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Non configuré
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Configuration de l'IA pour la modération automatique des photos
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowKey(!showKey)}
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="openrouter-apiKey">API Key</Label>
          <Input
            id="openrouter-apiKey"
            type={showKey ? 'text' : 'password'}
            value={showKey ? apiKey : maskKey(apiKey)}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-or-v1-..."
          />
          <p className="text-xs text-muted-foreground">
            Obtenez votre clé API sur{' '}
            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              openrouter.ai/keys
            </a>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="openrouter-model">Modèle IA</Label>
          <select
            id="openrouter-model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet (Recommandé)</option>
            <option value="anthropic/claude-3-opus">Claude 3 Opus</option>
            <option value="anthropic/claude-3-haiku">Claude 3 Haiku (Économique)</option>
            <option value="openai/gpt-4-vision-preview">GPT-4 Vision</option>
            <option value="google/gemini-pro-vision">Gemini Pro Vision</option>
          </select>
          <p className="text-xs text-muted-foreground">
            Voir tous les modèles sur{' '}
            <a
              href="https://openrouter.ai/docs#models"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              openrouter.ai/docs
            </a>
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !apiKey}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function NotificationSettings() {
  const { data: config, isLoading } = useConfig(ConfigKey.NOTIFICATION_SETTINGS);
  const updateMutation = useUpdateConfig();

  const [maxPushPerDay, setMaxPushPerDay] = useState(3);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(false);

  useState(() => {
    if (config?.config) {
      setMaxPushPerDay(config.config.maxPushPerDay || 3);
      setPushEnabled(config.config.pushEnabled !== false);
      setEmailEnabled(config.config.emailEnabled !== false);
      setSmsEnabled(config.config.smsEnabled === true);
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      key: ConfigKey.NOTIFICATION_SETTINGS,
      data: {
        config: {
          maxPushPerDay,
          pushEnabled,
          emailEnabled,
          smsEnabled,
        },
        isActive: true,
      },
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Paramètres Notifications</CardTitle>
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
    <Card>
      <CardHeader>
        <CardTitle>⚙️ Paramètres Notifications</CardTitle>
        <CardDescription>
          Configuration globale des notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="maxPushPerDay">
            Nombre maximum de push par jour et par utilisateur
          </Label>
          <Input
            id="maxPushPerDay"
            type="number"
            min="1"
            max="50"
            value={maxPushPerDay}
            onChange={(e) => setMaxPushPerDay(parseInt(e.target.value) || 3)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications Push</Label>
            <p className="text-sm text-muted-foreground">
              Activer les notifications push (FCM)
            </p>
          </div>
          <Switch checked={pushEnabled} onCheckedChange={setPushEnabled} />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications Email</Label>
            <p className="text-sm text-muted-foreground">
              Activer les notifications par email
            </p>
          </div>
          <Switch checked={emailEnabled} onCheckedChange={setEmailEnabled} />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications SMS</Label>
            <p className="text-sm text-muted-foreground">
              Activer les notifications par SMS
            </p>
          </div>
          <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
        </div>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Enregistrer'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
