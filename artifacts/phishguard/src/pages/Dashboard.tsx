import { useAuth } from '@/contexts/AuthContext';
import { useGetDashboardStats, useGetDashboardActivity } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Link as LinkIcon, Mail, ArrowRight, Search } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

// ── Tiny stat card ────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  sub,
  accent,
  loading,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'default' | 'red' | 'green' | 'amber';
  loading?: boolean;
}) {
  const accentBar: Record<string, string> = {
    default: 'bg-primary',
    red:     'bg-destructive',
    green:   'bg-emerald-500',
    amber:   'bg-amber-500',
  };
  const valueColor: Record<string, string> = {
    default: 'text-foreground',
    red:     'text-destructive',
    green:   'text-emerald-400',
    amber:   'text-amber-400',
  };
  const key = accent ?? 'default';

  return (
    <Card className="bg-card border-border overflow-hidden">
      {/* Colored top accent line */}
      <div className={`h-[3px] w-full ${accentBar[key]}`} />
      <CardContent className="pt-4 pb-5 px-5">
        <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-widest mb-3">
          {label}
        </p>
        {loading ? (
          <div className="h-9 w-20 bg-muted animate-pulse rounded" />
        ) : (
          <p className={`text-3xl font-bold font-mono tabular-nums ${valueColor[key]}`}>
            {value}
          </p>
        )}
        {sub && !loading && (
          <p className="text-[11px] text-muted-foreground/60 font-mono mt-1.5">{sub}</p>
        )}
      </CardContent>
    </Card>
  );
}

// ── Threat dot colour ─────────────────────────────────────────────────────────
function threatDot(threat: string) {
  if (threat === 'malicious' || threat === 'phishing') return 'bg-destructive';
  if (threat === 'suspicious')                          return 'bg-amber-400';
  if (threat === 'safe')                                return 'bg-emerald-400';
  return 'bg-muted-foreground';
}

function threatLabel(threat: string) {
  if (threat === 'phishing')  return 'Phishing';
  if (threat === 'malicious') return 'Malicious';
  if (threat === 'suspicious') return 'Suspicious';
  if (threat === 'safe')       return 'Safe';
  return threat ?? '—';
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats(
    { userId: user?.id },
    { query: { enabled: !!user?.id } as any },
  );
  const { data: activity, isLoading: activityLoading } = useGetDashboardActivity(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id } as any },
  );

  const isLoading = statsLoading || activityLoading;
  const hasScans  = (stats?.totalScans ?? 0) > 0;

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-7 bg-card rounded w-40" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-card rounded-xl border border-border" />
          ))}
        </div>
        <div className="h-[420px] bg-card rounded-xl border border-border" />
      </div>
    );
  }

  // Derived metric: safe scans
  const safeScans = Math.max(0, (stats?.totalScans ?? 0) - (stats?.threatsDetected ?? 0));

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Your scan history and threat detections.</p>
      </div>

      {/* ── Empty state ────────────────────────────────────────────────────── */}
      {!hasScans ? (
        <Card className="border-dashed border-border">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Search className="h-7 w-7 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold font-mono">No scan history yet.</p>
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
          {/* ── 4 stat cards ─────────────────────────────────────────────── */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Scans"
              value={stats!.totalScans}
              sub={`${stats!.urlsScanned} URL · ${stats!.emailsScanned} Email`}
              accent="default"
            />
            <StatCard
              label="Threats"
              value={stats!.threatsDetected}
              accent="red"
            />
            <StatCard
              label="Safe Scans"
              value={safeScans}
              accent="green"
            />
            <StatCard
              label="High Risk"
              value={stats!.criticalAlerts}
              accent="amber"
            />
          </div>

          {/* ── Chart + Activity ──────────────────────────────────────────── */}
          <div className="grid gap-5 lg:grid-cols-7">
            {/* Chart — wider */}
            <Card className="lg:col-span-5 bg-card border-border">
              <CardHeader className="pb-2">
                <CardTitle className="font-mono text-sm font-medium text-muted-foreground uppercase tracking-widest">
                  Scan Volume — 7 Days
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[360px]">
                  {stats!.scansTrend?.some((p) => p.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={stats!.scansTrend}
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
                          tickFormatter={(v) => {
                            const d = new Date(v);
                            return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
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
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                          labelFormatter={(v) =>
                            new Date(v).toLocaleDateString(undefined, {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })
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

            {/* Activity — narrower */}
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
                {activity && activity.length > 0 ? (
                  <ul className="space-y-3">
                    {activity.map((item) => (
                      <li key={item.id} className="flex items-start gap-2.5">
                        {/* Threat dot */}
                        <span
                          className={`mt-[5px] h-2 w-2 rounded-full shrink-0 ${threatDot(item.threat ?? '')}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-mono font-medium text-foreground">
                              {threatLabel(item.threat ?? '')}
                            </span>
                            <span className="text-[10px] font-mono text-muted-foreground/50 shrink-0 tabular-nums">
                              {new Date(item.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          {item.target && (
                            <p className="text-[10px] font-mono text-muted-foreground/60 truncate mt-0.5">
                              {item.target}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex items-center justify-center h-full py-10">
                    <p className="text-xs font-mono text-muted-foreground">No activity yet.</p>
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
