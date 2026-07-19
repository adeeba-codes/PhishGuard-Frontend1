import { useParams, Link } from 'wouter';
import { useGetThreat } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ShieldAlert, Bug, Skull, AlertTriangle, Zap, Shield, Globe, Tag, Clock, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function ThreatDetail() {
  const params = useParams();
  const id = params.id as string;
  const [copied, setCopied] = useState(false);
  
  const { data: threat, isLoading } = useGetThreat(id, { 
    query: { enabled: !!id } as any
  });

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
      case 'phishing': return <ShieldAlert className="h-6 w-6" />;
      case 'malware': return <Bug className="h-6 w-6" />;
      case 'ransomware': return <Skull className="h-6 w-6" />;
      case 'scam': return <AlertTriangle className="h-6 w-6" />;
      case 'botnet': return <Zap className="h-6 w-6" />;
      default: return <Shield className="h-6 w-6" />;
    }
  };

  const handleCopyIoc = () => {
    if (!threat?.ioc) return;
    navigator.clipboard.writeText(threat.ioc);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-card rounded w-32 mb-8"></div>
        <div className="h-32 bg-card rounded-lg"></div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-64 bg-card rounded-lg"></div>
          <div className="h-64 bg-card rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!threat) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold font-mono mb-2">Threat Not Found</h2>
        <p className="text-muted-foreground mb-6">The intelligence report you requested could not be located.</p>
        <Link href="/threats">
          <Button variant="outline" className="font-mono">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Feed
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/threats">
        <Button variant="ghost" className="font-mono text-muted-foreground hover:text-foreground pl-0 mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Return to Intelligence Feed
        </Button>
      </Link>

      <div className="flex flex-col md:flex-row gap-6 items-start md:items-end justify-between border-b border-border pb-6">
        <div className="flex items-start gap-4">
          <div className={`p-4 rounded-xl border ${getSeverityColor(threat.severity)}`}>
            {getTypeIcon(threat.type)}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className={`font-mono uppercase ${getSeverityColor(threat.severity)}`}>
                {threat.severity} Severity
              </Badge>
              <Badge variant="secondary" className="font-mono uppercase">
                {threat.type}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{threat.name}</h1>
            <p className="text-muted-foreground font-mono text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" /> Tracked since {new Date(threat.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-mono">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {threat.description}
              </p>
            </CardContent>
          </Card>

          {threat.ioc && (
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="font-mono text-destructive">Indicator of Compromise (IOC)</CardTitle>
                <CardDescription>Known malicious payload signature, domain, or IP</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-black/50 border border-border p-4 rounded-md flex justify-between items-center group">
                  <code className="text-primary text-sm font-mono break-all pr-4">
                    {threat.ioc}
                  </code>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleCopyIoc}
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                  >
                    {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-mono">Threat Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Globe className="h-4 w-4" /> Affected Regions
                </h4>
                <div className="flex flex-wrap gap-2">
                  {threat.affectedRegions && threat.affectedRegions.length > 0 ? (
                    threat.affectedRegions.map(region => (
                      <Badge key={region} variant="outline" className="bg-secondary/50">
                        {region}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground font-mono">Global / Unspecified</span>
                  )}
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4" /> Associated Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {threat.tags && threat.tags.length > 0 ? (
                    threat.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="font-mono text-xs">
                        #{tag}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground font-mono">No tags</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
