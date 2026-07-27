import { useAuth } from '@/contexts/AuthContext';
import { 
  useGetDashboardStats, 
  useGetDashboardActivity 
} from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { 
  Activity, 
  ShieldCheck, 
  Link as LinkIcon, 
  Mail, 
  AlertTriangle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();

  // Filter strictly to the logged-in user's own scans
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats(
    { userId: user?.id },
    { query: { enabled: !!user?.id } as any }
  );
  const { data: activity, isLoading: activityLoading } = useGetDashboardActivity(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id } as any }
  );

  const isLoading = statsLoading || activityLoading;
  const hasScans = (stats?.totalScans ?? 0) > 0;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-card rounded w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-card rounded-xl border border-border" />
          ))}
        </div>
        <div className="h-96 bg-card rounded-xl border border-border mt-6" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">Overview</h1>
          <p className="text-muted-foreground mt-1">Your scan history and threat detections.</p>
        </div>
      </div>

      {/* ── No-data state ───────────────────────────────────────────────── */}
      {!hasScans ? (
        <Card className="border-border border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Search className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold font-mono">No scan history available.</p>
              <p className="text-sm text-muted-foreground">
                Run your first scan to start seeing statistics, threat trends, and activity here.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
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
          {/* ── Stat cards ────────────────────────────────────────────────── */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Scans</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">{stats!.totalScans}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats!.urlsScanned} URLs · {stats!.emailsScanned} Emails
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Threats Detected</CardTitle>
                <ShieldCheck className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-destructive">{stats!.threatsDetected}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Phishing, malicious, or suspicious
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Safe Rate</CardTitle>
                <Activity className="h-4 w-4 text-chart-2" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-chart-2">{stats!.safeRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Of all scanned items
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">High-Risk Findings</CardTitle>
                <AlertTriangle className="h-4 w-4 text-chart-3" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-chart-3">{stats!.criticalAlerts}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Score ≥ 70 / 100
                </p>
              </CardContent>
            </Card>
          </div>

          {/* ── Chart + Activity ──────────────────────────────────────────── */}
          <div className="grid gap-6 lg:grid-cols-7">
            <Card className="lg:col-span-4 bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-lg">Scan Volume (7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {stats!.scansTrend && stats!.scansTrend.some(p => p.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats!.scansTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis
                          dataKey="date"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(v) => {
                            const d = new Date(v);
                            return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                          }}
                        />
                        <YAxis
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />
                        <RechartsTooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                          labelFormatter={(v) => new Date(v).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        />
                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Scans"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center gap-3 text-muted-foreground border border-dashed border-border rounded-lg">
                      <p className="text-sm font-mono">No scan activity in the last 7 days.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3 bg-card border-border flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-mono text-lg">Recent Activity</CardTitle>
                <Link href="/scan/url">
                  <Button variant="ghost" size="sm" className="font-mono text-xs gap-1 text-muted-foreground">
                    View all <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                {activity && activity.length > 0 ? (
                  <div className="space-y-4">
                    {activity.map((item) => (
                      <div key={item.id} className="flex items-start gap-4">
                        <div className={`p-2 rounded-md shrink-0 ${
                          item.threat === 'malicious' || item.threat === 'phishing'
                            ? 'bg-destructive/10 text-destructive'
                            : item.threat === 'suspicious'
                            ? 'bg-chart-4/10 text-chart-4'
                            : 'bg-primary/10 text-primary'
                        }`}>
                          {item.type === 'url_scan'
                            ? <LinkIcon className="h-4 w-4" />
                            : item.type === 'email_scan'
                            ? <Mail className="h-4 w-4" />
                            : <AlertTriangle className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <p className="text-sm font-medium leading-none capitalize">
                            {item.type.replace('_', ' ')}
                            {' — '}
                            <span className={
                              item.threat === 'malicious' || item.threat === 'phishing'
                                ? 'text-destructive'
                                : item.threat === 'suspicious'
                                ? 'text-chart-4'
                                : 'text-primary'
                            }>
                              {item.threat?.toUpperCase()}
                            </span>
                          </p>
                          {item.target && (
                            <p className="text-xs text-muted-foreground truncate font-mono">{item.target}</p>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground font-mono whitespace-nowrap shrink-0">
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 gap-3 text-muted-foreground text-center">
                    <p className="text-sm font-mono">No scan history available.</p>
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
