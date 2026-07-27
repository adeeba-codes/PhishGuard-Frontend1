import { useAuth } from '@/contexts/AuthContext';
import { useGetAnalyticsOverview } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useState } from 'react';
import { Shield, Activity, Target, LinkIcon, Mail, BarChart2 } from 'lucide-react';

export default function Analytics() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  // Filter strictly to the logged-in user's own scans
  const { data, isLoading } = useGetAnalyticsOverview(
    { userId: user?.id, period },
    { query: { enabled: !!user?.id } as any }
  );

  const COLORS = [
    'hsl(var(--primary))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
  ];

  const periodLabel = period === '7d' ? 'last 7 days' : period === '30d' ? 'last 30 days' : 'last 90 days';
  const hasData = (data?.totalScans ?? 0) > 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">Analytics</h1>
          <p className="text-muted-foreground mt-1">Deep analysis of your scan volume, threat trends, and risk exposure.</p>
        </div>
        <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
          <SelectTrigger className="w-[180px] bg-background border-border font-mono">
            <SelectValue placeholder="Select Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-pulse">
          <div className="h-32 bg-card rounded-xl border border-border lg:col-span-3" />
          <div className="h-80 bg-card rounded-xl border border-border lg:col-span-2" />
          <div className="h-80 bg-card rounded-xl border border-border" />
          <div className="h-80 bg-card rounded-xl border border-border lg:col-span-3" />
        </div>
      ) : !hasData ? (
        /* ── No data state ──────────────────────────────────────────────── */
        <Card className="border-border border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <BarChart2 className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold font-mono">No scan history available.</p>
              <p className="text-sm text-muted-foreground">
                Analytics are generated from your real scan data. Run your first scan to populate charts and metrics.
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
          {/* ── Summary stats ─────────────────────────────────────────────── */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Total Analyzed</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">{data!.totalScans}</div>
                <p className="text-xs text-muted-foreground mt-1">Scans in {periodLabel}</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Threats Detected</CardTitle>
                <Target className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-destructive">{data!.threatsDetected}</div>
                <p className="text-xs text-muted-foreground mt-1">Phishing, malicious, or suspicious</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Avg Risk Score</CardTitle>
                <Shield className={`h-4 w-4 ${(data!.riskScore ?? 0) > 50 ? 'text-destructive' : 'text-primary'}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold font-mono ${(data!.riskScore ?? 0) > 50 ? 'text-destructive' : 'text-primary'}`}>
                  {data!.riskScore ?? 0} / 100
                </div>
                <p className="text-xs text-muted-foreground mt-1">Mean score across all scans</p>
              </CardContent>
            </Card>
          </div>

          {/* ── Threat trend + Breakdown ───────────────────────────────────── */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-lg">Threat Detection Trend</CardTitle>
                <CardDescription>Malicious items identified per day in {periodLabel}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {data!.threatsByDay && data!.threatsByDay.some(p => p.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data!.threatsByDay}>
                        <defs>
                          <linearGradient id="colorThreat" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                          labelFormatter={(v) => new Date(v).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          name="Threats"
                          stroke="hsl(var(--destructive))"
                          fillOpacity={1}
                          fill="url(#colorThreat)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm border border-dashed rounded-lg">
                      No threats detected in {periodLabel}.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-lg">Scan Breakdown</CardTitle>
                <CardDescription>URL vs email scans in {periodLabel}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[260px]">
                  {data!.scansByType && data!.scansByType.some(t => t.count > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data!.scansByType}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="count"
                          nameKey="type"
                        >
                          {data!.scansByType.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                          itemStyle={{ color: 'hsl(var(--foreground))', textTransform: 'capitalize' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm border border-dashed rounded-lg">
                      No data in {periodLabel}.
                    </div>
                  )}
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  {data!.scansByType?.filter(t => t.count > 0).map((item, i) => (
                    <div key={item.type} className="flex items-center gap-2 text-sm font-mono">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span>{item.type}</span>
                      <span className="text-muted-foreground">({item.count})</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Top threat types ──────────────────────────────────────────── */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-mono text-lg">Threat Type Breakdown</CardTitle>
              <CardDescription>Distribution of verdict types across your scans in {periodLabel}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[260px]">
                {data!.topThreats && data!.topThreats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data!.topThreats}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                      <XAxis
                        type="number"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <YAxis
                        dataKey="type"
                        type="category"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        style={{ textTransform: 'capitalize' }}
                        width={90}
                      />
                      <Tooltip
                        cursor={{ fill: 'hsl(var(--secondary))' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="count" name="Count" fill="hsl(var(--chart-4))" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm border border-dashed rounded-lg">
                    No threat verdicts recorded in {periodLabel}.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
