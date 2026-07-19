import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGetSettings, useUpdateSettings } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Save, Loader2, Bell, Shield, Moon } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetSettingsQueryKey } from '@workspace/api-client-react';

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: settings, isLoading } = useGetSettings(
    { userId: user?.id || '' }, 
    { query: { enabled: !!user?.id } as any }
  );

  const updateSettingsMutation = useUpdateSettings({
    mutation: {
      onSuccess: (data) => {
        toast({
          title: "Settings Saved",
          description: "Operator preferences updated successfully.",
        });
        queryClient.setQueryData(getGetSettingsQueryKey({ userId: user?.id || '' }), data);
        
        // Handle theme change directly if it changed
        if (data.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (data.theme === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          // System
          if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to update preferences.",
          variant: "destructive"
        });
      }
    }
  });

  // Local state for the form
  const [formData, setFormData] = useState({
    emailAlerts: true,
    threatAlerts: true,
    weeklyReport: false,
    autoScan: false,
    theme: 'dark',
    notificationFrequency: 'realtime'
  });

  const initializedRef = useRef(false);

  useEffect(() => {
    if (settings && !initializedRef.current) {
      setFormData({
        emailAlerts: settings.emailAlerts,
        threatAlerts: settings.threatAlerts,
        weeklyReport: settings.weeklyReport,
        autoScan: settings.autoScan,
        theme: settings.theme,
        notificationFrequency: settings.notificationFrequency || 'realtime'
      });
      initializedRef.current = true;
    }
  }, [settings]);

  const handleChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!user?.id) return;
    updateSettingsMutation.mutate({
      data: {
        userId: user.id,
        ...formData
      } as any
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto animate-pulse">
        <div className="h-10 bg-card rounded w-48 mb-8"></div>
        {[1, 2, 3].map(i => (
          <div key={i} className="h-48 bg-card rounded-xl border border-border"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">Operator Preferences</h1>
        <p className="text-muted-foreground mt-1">Configure system behavior and alert thresholds.</p>
      </div>

      <div className="space-y-6">
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Bell className="h-5 w-5 text-primary" /> Alerts & Notifications
            </CardTitle>
            <CardDescription>Control how and when the system interrupts you.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Critical Threat Alerts</Label>
                <p className="text-sm text-muted-foreground">Immediate notification for high-severity IOCs.</p>
              </div>
              <Switch 
                checked={formData.threatAlerts} 
                onCheckedChange={(v) => handleChange('threatAlerts', v)} 
                className="data-[state=checked]:bg-primary"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Email Forwarding</Label>
                <p className="text-sm text-muted-foreground">Send alerts directly to your registered email address.</p>
              </div>
              <Switch 
                checked={formData.emailAlerts} 
                onCheckedChange={(v) => handleChange('emailAlerts', v)} 
                className="data-[state=checked]:bg-primary"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Weekly Summary</Label>
                <p className="text-sm text-muted-foreground">Receive a consolidated report of all scanned artifacts.</p>
              </div>
              <Switch 
                checked={formData.weeklyReport} 
                onCheckedChange={(v) => handleChange('weeklyReport', v)} 
                className="data-[state=checked]:bg-primary"
              />
            </div>

            <div className="pt-4 border-t border-border/50">
              <Label className="mb-3 block">Alert Frequency</Label>
              <Select 
                value={formData.notificationFrequency} 
                onValueChange={(v) => handleChange('notificationFrequency', v)}
              >
                <SelectTrigger className="w-full md:w-[300px] bg-background">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Real-time (Immediate)</SelectItem>
                  <SelectItem value="hourly">Hourly Digest</SelectItem>
                  <SelectItem value="daily">Daily Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Shield className="h-5 w-5 text-primary" /> Scanning Engine
            </CardTitle>
            <CardDescription>Configure analysis behavior.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base text-destructive">Auto-Detonate Unknown URLs</Label>
                <p className="text-sm text-muted-foreground">Automatically scan any URLs found in threat feeds.</p>
              </div>
              <Switch 
                checked={formData.autoScan} 
                onCheckedChange={(v) => handleChange('autoScan', v)} 
                className="data-[state=checked]:bg-destructive"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Moon className="h-5 w-5 text-primary" /> Interface
            </CardTitle>
            <CardDescription>Customize the console appearance.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Label className="mb-3 block">Theme Preference</Label>
            <Select 
              value={formData.theme} 
              onValueChange={(v) => handleChange('theme', v)}
            >
              <SelectTrigger className="w-full md:w-[300px] bg-background">
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dark">Dark (Tactical Mode)</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="system">System Default</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
        
        <div className="flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={updateSettingsMutation.isPending}
            className="font-mono w-full md:w-auto"
          >
            {updateSettingsMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save Configuration
          </Button>
        </div>
      </div>
    </div>
  );
}
