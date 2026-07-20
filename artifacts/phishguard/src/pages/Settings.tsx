import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme, type Theme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { User, Palette, ShieldAlert, Loader2, Sun, Moon, Monitor, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type ThemeOption = { value: Theme; label: string; icon: React.ReactNode; description: string };

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" />, description: 'Tactical dark mode — recommended for SOC environments.' },
  { value: 'light', label: 'Light', icon: <Sun className="h-4 w-4" />, description: 'High-contrast light mode.' },
  { value: 'system', label: 'System', icon: <Monitor className="h-4 w-4" />, description: 'Follows your OS appearance setting.' },
];

export default function Settings() {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match.', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: 'Error', description: 'Password must be at least 8 characters.', variant: 'destructive' });
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setNewPassword('');
      setConfirmPassword('');
      toast({ title: 'Password Updated', description: 'Your password has been changed successfully.' });
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">Manage your profile, appearance, and account.</p>
      </div>

      <div className="space-y-6">
        {/* ── Profile Information ───────────────────────────────────────── */}
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-base">
              <User className="h-4 w-4 text-primary" />
              Profile Information
            </CardTitle>
            <CardDescription className="text-xs">
              Your account identity managed via Supabase authentication.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Email Address</Label>
              <Input
                value={user?.email || ''}
                readOnly
                className="bg-background/50 border-border text-muted-foreground font-mono text-sm cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground">
                Email is managed by Supabase authentication and cannot be changed here.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Account ID</Label>
              <Input
                value={user?.id || ''}
                readOnly
                className="bg-background/50 border-border text-muted-foreground font-mono text-xs cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Last Sign In</Label>
              <Input
                value={user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : '—'}
                readOnly
                className="bg-background/50 border-border text-muted-foreground font-mono text-sm cursor-not-allowed"
              />
            </div>
          </CardContent>
        </Card>

        {/* ── Appearance ───────────────────────────────────────────────── */}
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-base">
              <Palette className="h-4 w-4 text-primary" />
              Appearance
            </CardTitle>
            <CardDescription className="text-xs">
              Theme preference is saved locally and persists across sessions.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={`flex flex-col gap-2 p-4 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-primary bg-primary/8 ring-1 ring-primary/30'
                        : 'border-border bg-background/50 hover:border-primary/30 hover:bg-primary/4'
                    }`}
                  >
                    <div className={`${active ? 'text-primary' : 'text-muted-foreground'}`}>
                      {opt.icon}
                    </div>
                    <div>
                      <p className={`text-sm font-mono font-medium ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {opt.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                        {opt.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* ── Account Settings ─────────────────────────────────────────── */}
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 font-mono text-base">
              <ShieldAlert className="h-4 w-4 text-primary" />
              Account Settings
            </CardTitle>
            <CardDescription className="text-xs">
              Manage your password and session.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Change password */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium font-mono">Change Password</h4>
              <div className="space-y-3 max-w-sm">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">New Password</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-background border-border font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Confirm Password</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-background border-border font-mono text-sm"
                  />
                </div>
                <Button
                  onClick={handleChangePassword}
                  disabled={changingPassword || !newPassword}
                  size="sm"
                  className="font-mono"
                >
                  {changingPassword ? <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" /> : null}
                  Update Password
                </Button>
              </div>
            </div>

            {/* Sign out */}
            <div className="pt-4 border-t border-border/50 space-y-2">
              <h4 className="text-sm font-medium font-mono">Session</h4>
              <p className="text-xs text-muted-foreground">
                Sign out from this device and revoke the current session.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="font-mono gap-2 border-border text-muted-foreground hover:text-destructive hover:border-destructive/40"
                onClick={signOut}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
