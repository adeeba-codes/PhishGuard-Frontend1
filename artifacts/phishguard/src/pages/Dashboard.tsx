import { useAuth } from '@/contexts/AuthContext';
import { 
  useGetDashboardStats, 
  useGetDashboardActivity 
} from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Activity, 
  ShieldCheck, 
  Link as LinkIcon, 
  Mail, 
  AlertTriangle 
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  // Aggregate stats — no userId filter so seeded + user data both show
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({});
  const { data: activity, isLoading: activityLoading } = useGetDashboardActivity({ limit: 10 });

  if (statsLoading || activityLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-card rounded w-64"></div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-card rounded-xl border border-border"></div>
          ))}
        </div>
        <div className="h-96 bg-card rounded-xl border border-border mt-6"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-mono">Overview</h1>
          <p className="text-muted-foreground mt-1">System status and recent threat detections.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Scans</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{stats?.totalScans || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.urlsScanned || 0} URLs, {stats?.emailsScanned || 0} Emails
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Threats Detected</CardTitle>
            <ShieldCheck className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-destructive">{stats?.threatsDetected || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active malicious entities
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Safe Rate</CardTitle>
            <Activity className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-chart-2">{stats?.safeRate || 0}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Of all scanned items
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-chart-3">{stats?.criticalAlerts || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requiring immediate action
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="col-span-4 bg-card border-border">
          <CardHeader>
            <CardTitle className="font-mono text-lg">Scan Volume (30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {stats?.scansTrend && stats.scansTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.scansTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} activeDot={{ r: 6, fill: 'hsl(var(--primary))' }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono border border-dashed border-border rounded">
                  No scan data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-card border-border flex flex-col">
          <CardHeader>
            <CardTitle className="font-mono text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-6">
              {activity && activity.length > 0 ? (
                activity.map((item) => (
                  <div key={item.id} className="flex items-start gap-4">
                    <div className={`p-2 rounded-md ${
                      item.threat === 'malicious' || item.threat === 'phishing' 
                        ? 'bg-destructive/10 text-destructive'
                        : item.threat === 'suspicious' 
                        ? 'bg-chart-4/10 text-chart-4'
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {item.type === 'url_scan' ? <LinkIcon className="h-4 w-4" /> : 
                       item.type === 'email_scan' ? <Mail className="h-4 w-4" /> : 
                       <AlertTriangle className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{item.description}</p>
                      {item.target && (
                        <p className="text-xs text-muted-foreground truncate font-mono">{item.target}</p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono py-10">
                  No recent activity
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
