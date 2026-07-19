import { useState } from 'react';
import { useGetThreats, useGetThreatSummary } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, Search, Filter, AlertTriangle, Bug, Zap, Skull, Shield } from 'lucide-react';
import { Link } from 'wouter';

export default function Threats() {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const { data: threats, isLoading } = useGetThreats({ 
    severity: severityFilter !== 'all' ? (severityFilter as any) : undefined 
  });
  
  const { data: summary } = useGetThreatSummary();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-chart-4/10 text-chart-4 border-chart-4/20';
      case 'medium': return 'bg-chart-5/10 text-chart-5 border-chart-5/20';
      case 'low': return 'bg-primary/10 text-primary border-primary/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'phishing': return <ShieldAlert className="h-4 w-4" />;
      case 'malware': return <Bug className="h-4 w-4" />;
      case 'ransomware': return <Skull className="h-4 w-4" />;
      case 'scam': return <AlertTriangle className="h-4 w-4" />;
      case 'botnet': return <Zap className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const filteredThreats = threats?.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.description.toLowerCase().includes(search.toLowerCase()) ||
    t.ioc?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">Threat Intelligence</h1>
        <p className="text-muted-foreground mt-1">Live feed of active campaigns, zero-day indicators, and security advisories.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Total Tracked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{summary?.total || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-destructive/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-destructive/10 rounded-bl-full -z-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-destructive font-mono">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-destructive">{summary?.critical || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-chart-4/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-chart-4/10 rounded-bl-full -z-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-chart-4 font-mono">High Severity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-chart-4">{summary?.high || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-chart-5/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-chart-5/10 rounded-bl-full -z-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-chart-5 font-mono">Medium Severity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-chart-5">{summary?.medium || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, IOC, or description..." 
            className="pl-9 font-mono bg-background border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[180px] font-mono bg-background border-border">
              <SelectValue placeholder="Severity Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-card rounded-lg border border-border"></div>
            ))}
          </div>
        ) : filteredThreats && filteredThreats.length > 0 ? (
          <div className="grid gap-4">
            {filteredThreats.map((threat) => (
              <Link key={threat.id} href={`/threats/${threat.id}`}>
                <Card className="border-border hover:border-primary/50 transition-colors cursor-pointer group bg-card">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-md bg-secondary text-secondary-foreground">
                          {getTypeIcon(threat.type)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{threat.name}</h3>
                          <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider">{threat.type}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`font-mono uppercase ${getSeverityColor(threat.severity)}`}>
                        {threat.severity}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {threat.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 items-center text-xs font-mono">
                      {threat.ioc && (
                        <div className="px-2 py-1 bg-secondary rounded-sm border border-border text-foreground">
                          IOC: {threat.ioc}
                        </div>
                      )}
                      {threat.tags?.map(tag => (
                        <span key={tag} className="text-muted-foreground">#{tag}</span>
                      ))}
                      <div className="ml-auto text-muted-foreground">
                        Logged: {new Date(threat.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center border border-dashed rounded-lg text-muted-foreground">
            <Shield className="h-10 w-10 mx-auto mb-4 opacity-20" />
            <p className="font-mono">No threats found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
