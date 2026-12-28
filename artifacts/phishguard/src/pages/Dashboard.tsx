
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Link as LinkIcon, Mail, ArrowRight, Search, Loader2 } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

interface BackendScan {
  id: number;
  input_type: string;
  input_preview: string;
  label: string;
  confidence: number;
  red_flags: string[];
  scanned_at: string;
}

const RENDER_API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
  ?? 'https://phishguard-backend-z9ce.onrender.com';

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'default' | 'red' | 'green' | 'amber';
}) {
  const accentBar: Record<string, string> = {
    default: 'bg-primary',
    red: 'bg-destructive',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
  };

  const valueColor: Record<string, string> = {
    default: 'text-foreground',
    red: 'text-destructive',
    green: 'text-emerald-400',
    amber: 'text-amber-400',
  };

  const key = accent ?? 'default';

  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className={`h-[3px] w-full ${accentBar[key]}`} />
      <CardContent className="pt-4 pb-5 px-5">
        <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-widest mb-3">
          {label}
        </p>
        <p className={`text-3xl font-bold font-mono tabular-nums ${valueColor[key]}`}>
          {value}
        </p>
        {sub && (
          <p className="text-[11px] text-muted-foreground/60 font-mono mt-1.5">
            {sub}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function threatDot(threat: string) {
  const value = threat.toLowerCase();

  if (value === 'malicious' || value === 'phishing') return 'bg-destructive';
  if (value === 'suspicious') return 'bg-amber-400';
  if (value === 'safe') return 'bg-emerald-400';

  return 'bg-muted-foreground';
}

function threatLabel(threat: string) {
  const value = threat.toLowerCase();

  if (value === 'phishing') return 'Phishing';
  if (value === 'malicious') return 'Malicious';
  if (value === 'suspicious') return 'Suspicious';
  if (value === 'safe') return 'Safe';

  return threat || 'Unknown';
}

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function Dashboard() {
  const { user } = useAuth();

  const [scans, setScans] = useState<BackendScan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setScans([]);
      setIsLoading(false);
      return;
    }

    const fetchDashboardHistory = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${RENDER_API}/history/${encodeURIComponent(user.id)}`
        );

        if (!response.ok) {
          throw new Error(`Failed to load dashboard data (${response.status})`);
        }

        const data = await response.json();
        setScans(data.scans || []);
      } catch (err: any) {
        console.error('Dashboard history error:', err);
        setError(err?.message || 'Could not load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardHistory();
  }, [user?.id]);

  const stats = useMemo(() => {
    const totalScans = scans.length;

    const urlsScanned = scans.filter(
      (scan) => scan.input_type === 'url'
    ).length;

    const emailsScanned = scans.filter(
      (scan) => scan.input_type === 'email'
    ).length;

    const threatsDetected = scans.filter((scan) => {
      const label = scan.label.toLowerCase();
      return label === 'phishing' || label === 'malicious';
    }).length;

    const criticalAlerts = scans.filter((scan) => {
      const label = scan.label.toLowerCase();
      return label === 'phishing' || label === 'malicious';
    }).length;

    const safeScans = scans.filter(
      (scan) => scan.label.toLowerCase() === 'safe'
    ).length;

    return {
      totalScans,
      urlsScanned,
      emailsScanned,
      threatsDetected,
      criticalAlerts,
      safeScans,
    };
  }, [scans]);

  const scansTrend = useMemo(() => {
    const days: { date: string; value: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const dateKey = getLocalDateKey(date);

      const count = scans.filter((scan) => {
        const scanDate = new Date(scan.scanned_at);
        return getLocalDateKey(scanDate) === dateKey;
      }).length;

      days.push({
        date: dateKey,
        value: count,
      });
    }

    return days;
  }, [scans]);

  const recentActivity = useMemo(() => {
    return [...scans]
      .sort(
        (a, b) =>
          new Date(b.scanned_at).getTime() -
          new Date(a.scanned_at).getTime()
      )
      .slice(0, 10);
  }, [scans]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="font-mono text-sm">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-border border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <Search className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="font-mono font-semibold">Unable to load dashboard.</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const hasScans = stats.totalScans > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">
          Overview
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your scan history and threat detections.
        </p>
      </div>

      {!hasScans ? (
        <Card className="border-dashed border-border">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Search className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <p className="text-base font-bold font-mono">
                No scan history yet.
              </p>
              <p className="text-sm text-muted-foreground max-w-xs">
                Run your first scan to see statistics, threat trends, and activity here.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1 justify-center">
              <Link href="/scan/url">
                <Button className="font-mono gap-2">
                  <LinkIcon className="h-4 w-4" /> Scan a URL
                </Button>
              </Link>

              <Link href="/scan/email">
                <Button variant="outline" className="font-mono gap-2">
                  <Mail className="h-4 w-4" /> Scan an Email
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Scans"
              value={stats.totalScans}
              sub={`${stats.urlsScanned} URL · ${stats.emailsScanned} Email`}
              accent="default"
            />

            <StatCard
              label="Threats"
              value={stats.threatsDetected}
              accent="red"
            />

            <StatCard
              label="Safe Scans"
              value={stats.safeScans}
              accent="green"
            />

            <StatCard
              label="High Risk"
              value={stats.criticalAlerts}
              accent="amber"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-7">
            <Card className="lg:col-span-5 bg-card border-border">
              <CardHeader className="pb-2">
                <CardTitle className="font-mono text-sm font-medium text-muted-foreground uppercase tracking-widest">
                  Scan Volume — 7 Days
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="h-[360px]">
                  {scansTrend.some((p) => p.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={scansTrend}
                        margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="date"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => {
                            const date = new Date(`${value}T00:00:00`);
                            return date.toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            });
                          }}
                        />

                        <YAxis
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                          width={28}
                        />

                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontFamily: 'var(--font-mono)',
                          }}
                          itemStyle={{
                            color: 'hsl(var(--foreground))',
                          }}
                          labelFormatter={(value) =>
                            new Date(`${value}T00:00:00`).toLocaleDateString(
                              undefined,
                              {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              }
                            )
                          }
                        />

                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Scans"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 5, fill: 'hsl(var(--primary))' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center border border-dashed border-border rounded-lg">
                      <p className="text-sm font-mono text-muted-foreground">
                        No activity in the last 7 days.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 bg-card border-border flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="font-mono text-sm font-medium text-muted-foreground uppercase tracking-widest">
                  Recent Activity
                </CardTitle>

                <Link href="/history">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="font-mono text-[11px] gap-1 text-muted-foreground h-7 px-2"
                  >
                    All <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>

              <CardContent className="flex-1 overflow-auto px-4 pb-4">
                {recentActivity.length > 0 ? (
                  <ul className="space-y-3">
                    {recentActivity.map((item) => (
                      <li key={item.id} className="flex items-start gap-2.5">
                        <span
                          className={`mt-[5px] h-2 w-2 rounded-full shrink-0 ${threatDot(item.label)}`}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-mono font-medium text-foreground">
                              {threatLabel(item.label)}
                            </span>

                            <span className="text-[10px] font-mono text-muted-foreground/50 shrink-0 tabular-nums">
                              {new Date(item.scanned_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          <p className="text-[10px] font-mono text-muted-foreground/60 truncate mt-0.5">
                            {item.input_preview}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex items-center justify-center h-full py-10">
                    <p className="text-xs font-mono text-muted-foreground">
                      No activity yet.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
