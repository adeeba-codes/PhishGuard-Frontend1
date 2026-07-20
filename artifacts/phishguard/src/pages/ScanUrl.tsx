import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { useScanUrl, useGetUrlScanHistory } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Shield, Loader2, ExternalLink, AlertTriangle, ShieldCheck, Search } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetUrlScanHistoryQueryKey } from '@workspace/api-client-react';

export default function ScanUrl() {
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: history, isLoading: historyLoading } = useGetUrlScanHistory(
    { userId: user?.id, limit: 10 }, 
    { query: { enabled: !!user?.id } as any }
  );

  const scanUrlMutation = useScanUrl({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUrlScanHistoryQueryKey({ userId: user?.id, limit: 10 }) });
        setUrl('');
        toast({
          title: "Scan Completed",
          description: "URL analysis finished. View results in history.",
        });
      },
      onError: (err: any) => {
        toast({
          title: "Scan Failed",
          description: err.message || "An error occurred during scanning.",
          variant: "destructive",
        });
      }
    }
  });

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    // Basic URL format check
    let formattedUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      formattedUrl = `https://${url}`;
    }

    scanUrlMutation.mutate({ data: { url: formattedUrl, userId: user?.id } });
  };

  const getThreatColor = (threat: string) => {
    switch (threat) {
      case 'safe': return 'text-primary border-primary bg-primary/10';
      case 'suspicious': return 'text-chart-4 border-chart-4 bg-chart-4/10';
      case 'malicious':
      case 'phishing': return 'text-destructive border-destructive bg-destructive/10';
      case 'invalid_input':
      case 'unable_to_analyze': return 'text-muted-foreground border-muted-foreground bg-muted';
      default: return 'text-muted-foreground border-muted-foreground bg-muted';
    }
  };

  const getThreatIcon = (threat: string) => {
    switch (threat) {
      case 'safe': return <ShieldCheck className="h-4 w-4" />;
      case 'suspicious': return <AlertTriangle className="h-4 w-4" />;
      case 'malicious':
      case 'phishing': return <Shield className="h-4 w-4" />;
      case 'invalid_input':
      case 'unable_to_analyze': return <Search className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const getThreatLabel = (threat: string) => {
    switch (threat) {
      case 'safe': return 'SAFE';
      case 'suspicious': return 'SUSPICIOUS';
      case 'phishing': return 'PHISHING';
      case 'malicious': return 'MALICIOUS';
      case 'invalid_input': return 'INVALID INPUT';
      case 'unable_to_analyze': return 'UNABLE TO ANALYZE';
      default: return threat.toUpperCase();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">URL Scanner</h1>
        <p className="text-muted-foreground mt-1">Analyze domains for phishing kits, malware, and credential harvesters.</p>
      </div>

      <Card className="border-border shadow-md">
        <CardHeader>
          <CardTitle className="font-mono">New Scan Target</CardTitle>
          <CardDescription>Enter a URL to detonate in our isolated headless environment.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="url" className="sr-only">URL</Label>
              <div className="relative">
                <ExternalLink className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="url"
                  placeholder="https://suspicious-domain.com"
                  className="pl-10 font-mono bg-background"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={scanUrlMutation.isPending}
                />
              </div>
            </div>
            <Button type="submit" disabled={!url || scanUrlMutation.isPending} className="w-32 font-mono">
              {scanUrlMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
              Analyze
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-mono">Recent Scans</h2>
        
        {historyLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-card rounded-lg border border-border"></div>
            ))}
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid gap-3">
            {history.map((scan) => (
              <Card key={scan.id} className="border-border overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center p-4 gap-4">
                  <div className={`flex items-center justify-center h-12 w-12 rounded-lg border ${getThreatColor(scan.threat)} shrink-0`}>
                    {getThreatIcon(scan.threat)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-medium truncate" title={scan.url}>{scan.url}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${getThreatColor(scan.threat)}`}>
                        {getThreatLabel(scan.threat)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
                      <span>Score: <strong className={scan.score > 70 ? 'text-destructive' : scan.score > 40 ? 'text-chart-4' : 'text-primary'}>{scan.score}/100</strong></span>
                      <span>{new Date(scan.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center justify-end">
                    <Button variant="ghost" size="sm" className="font-mono text-xs">View Report</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border border-dashed">
            <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <Search className="h-10 w-10 mb-4 opacity-20" />
              <p className="font-mono">No scans found.</p>
              <p className="text-sm mt-1">Initiate a new scan to see results here.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
