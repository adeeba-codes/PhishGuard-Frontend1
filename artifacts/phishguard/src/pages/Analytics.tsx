
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import {
  Shield,
  Activity,
  Target,
  LinkIcon,
  Mail,
  BarChart2,
} from 'lucide-react';

const RENDER_API =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'https://phishguard-backend-z9ce.onrender.com';

interface BackendScan {
  id: number;
  input_type: string;
  input_preview: string;
  label: string;
  confidence: number;
  red_flags: string[];
  scanned_at: string;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

const isThreat = (label: string) =>
  ['PHISHING', 'MALICIOUS', 'SUSPICIOUS'].includes(
    label?.toUpperCase()
  );

export default function Analytics() {
  const { user } = useAuth();

  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [scans, setScans] = useState<BackendScan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setScans([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchAnalytics = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${RENDER_API}/history/${encodeURIComponent(user.id)}`
        );

        if (!response.ok) {
          throw new Error(`Unable to load scan history (${response.status})`);
        }

        const data = await response.json();

        if (!cancelled) {
          setScans(Array.isArray(data.scans) ? data.scans : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load analytics.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : 90;

  const periodLabel =
    period === '7d'
      ? 'last 7 days'
      : period === '30d'
        ? 'last 30 days'
        : 'last 90 days';

  const filteredScans = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - periodDays);

    return scans.filter((scan) => {
      const date = new Date(scan.scanned_at);
      return !isNaN(date.getTime()) && date >= cutoff;
    });
  }, [scans, periodDays]);

  const totalScans = filteredScans.length;

  const threatsDetected = filteredScans.filter((scan) =>
    isThreat(scan.label)
  ).length;

  const averageRisk = totalScans
    ? Math.round(
        filteredScans.reduce((sum, scan) => {
          const confidence = Math.max(
            0,
            Math.min(1, Number(scan.confidence) || 0)
          );

          const risk = isThreat(scan.label)
            ? confidence * 100
            : (1 - confidence) * 100;

          return sum + risk;
        }, 0) / totalScans
      )
    : 0;

  const threatsByDay = useMemo(() => {
    const days = [];

    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const dateKey = date.toISOString().slice(0, 10);

      const count = filteredScans.filter((scan) => {
        const scanDate = new Date(scan.scanned_at);
        return (
          !isNaN(scanDate.getTime()) &&
          scanDate.toISOString().slice(0, 10) === dateKey &&
          isThreat(scan.label)
        );
      }).length;

      days.push({
        date: dateKey,
        value: count,
      });
    }

    return days;
  }, [filteredScans, periodDays]);

  const scansByType = [
    {
      type: 'URL',
      count: filteredScans.filter(
        (scan) => scan.input_type?.toLowerCase() === 'url'
      ).length,
    },
    {
      type: 'Email',
      count: filteredScans.filter(
        (scan) => scan.input_type?.toLowerCase() === 'email'
      ).length,
    },
  ];

  const topThreats = useMemo(() => {
    const counts: Record<string, number> = {};

    filteredScans.forEach((scan) => {
      const label = scan.label?.toUpperCase() || 'UNKNOWN';
      counts[label] = (counts[label] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredScans]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Deep analysis of your scan volume, threat trends, and risk exposure.
          </p>
        </div>

        <Select
          value={period}
          onValueChange={(value: '7d' | '30d' | '90d') =>
            setPeriod(value)
          }
        >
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
      ) : error ? (
        <Card className="border-destructive/40">
          <CardContent className="py-12 text-center space-y-3">
            <p className="font-semibold text-destructive">
              Could not load analytics
            </p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : totalScans === 0 ? (
        <Card className="border-border border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <BarChart2 className="h-8 w-8 text-primary" />
            </div>

            <div className="space-y-1">
              <p className="text-lg font-bold font-mono">
                No scan history available.
              </p>
              <p className="text-sm text-muted-foreground">
                Run a URL or email scan to populate your analytics.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Link href="/scan/url">
                <Button className="font-mono gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Scan a URL
                </Button>
              </Link>

              <Link href="/scan/email">
                <Button variant="outline" className="font-mono gap-2">
                  <Mail className="h-4 w-4" />
                  Scan an Email
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
                  Total Analyzed
                </CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">
                  {totalScans}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Scans in {periodLabel}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
                  Threats Detected
                </CardTitle>
                <Target className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-destructive">
                  {threatsDetected}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Phishing, malicious, or suspicious
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
                  Avg Estimated Risk
                </CardTitle>
                <Shield
                  className={`h-4 w-4 ${
                    averageRisk > 50 ? 'text-destructive' : 'text-primary'
                  }`}
                />
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold font-mono ${
                    averageRisk > 50 ? 'text-destructive' : 'text-primary'
                  }`}
                >
                  {averageRisk} / 100
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Estimated from scan verdict confidence
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-lg">
                  Threat Detection Trend
                </CardTitle>
                <CardDescription>
                  Malicious items identified per day in {periodLabel}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={threatsByDay}>
                      <defs>
                        <linearGradient
                          id="colorThreat"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(var(--destructive))"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(var(--destructive))"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="date"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) =>
                          new Date(value + 'T00:00:00').toLocaleDateString(
                            undefined,
                            { month: 'short', day: 'numeric' }
                          )
                        }
                      />

                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        itemStyle={{
                          color: 'hsl(var(--foreground))',
                        }}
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
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-lg">
                  Scan Breakdown
                </CardTitle>
                <CardDescription>
                  URL vs email scans in {periodLabel}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={scansByType}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="type"
                      >
                        {scansByType.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex justify-center gap-4 mt-2">
                  {scansByType.map((item, index) => (
                    <div
                      key={item.type}
                      className="flex items-center gap-2 text-sm font-mono"
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span>{item.type}</span>
                      <span className="text-muted-foreground">
                        ({item.count})
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-mono text-lg">
                Threat Type Breakdown
              </CardTitle>
              <CardDescription>
                Distribution of verdict types across your scans in {periodLabel}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topThreats}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 30,
                      left: 60,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      horizontal={true}
                      vertical={false}
                    />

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
                      width={90}
                    />

                    <Tooltip
                      cursor={{
                        fill: 'hsl(var(--secondary))',
                      }}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />

                    <Bar
                      dataKey="count"
                      name="Count"
                      fill="hsl(var(--chart-4))"
                      radius={[0, 4, 4, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
