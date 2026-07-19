import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useScanEmail, useGetEmailScanHistory } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Shield, Loader2, Mail, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetEmailScanHistoryQueryKey } from '@workspace/api-client-react';

export default function ScanEmail() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: history, isLoading: historyLoading } = useGetEmailScanHistory(
    { userId: user?.id, limit: 10 }, 
    { query: { enabled: !!user?.id } as any }
  );

  const scanEmailMutation = useScanEmail({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEmailScanHistoryQueryKey({ userId: user?.id, limit: 10 }) });
        setSubject('');
        setSender('');
        setBody('');
        toast({
          title: "Scan Completed",
          description: "Email analysis finished. View results in history.",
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
    if (!subject || !body) return;
    
    scanEmailMutation.mutate({ 
      data: { 
        subject, 
        body,
        sender: sender || null,
        userId: user?.id 
      } 
    });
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
      case 'unable_to_analyze': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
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
        <h1 className="text-3xl font-bold tracking-tight font-mono">Email Payload Scanner</h1>
        <p className="text-muted-foreground mt-1">Analyze email contents and headers for social engineering and malicious intent.</p>
      </div>

      <Card className="border-border shadow-md">
        <CardHeader>
          <CardTitle className="font-mono">New Email Scan</CardTitle>
          <CardDescription>Paste raw email content for heuristic analysis.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sender">Sender (Optional)</Label>
                <Input
                  id="sender"
                  placeholder="admin@paypal-support-update.com"
                  className="font-mono bg-background"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  disabled={scanEmailMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="URGENT: Your account has been restricted"
                  className="font-mono bg-background"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={scanEmailMutation.isPending}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="body">Email Body / Raw Source</Label>
              <Textarea
                id="body"
                placeholder="Dear user, please click the link below to verify your identity..."
                className="min-h-[150px] font-mono bg-background resize-y"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={scanEmailMutation.isPending}
                required
              />
            </div>
            
            <div className="flex justify-end">
              <Button type="submit" disabled={!subject || !body || scanEmailMutation.isPending} className="w-full md:w-auto font-mono">
                {scanEmailMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
                Analyze Payload
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-mono">Recent Email Scans</h2>
        
        {historyLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-card rounded-lg border border-border"></div>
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
                      <span className="font-bold text-sm truncate" title={scan.subject}>{scan.subject}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${getThreatColor(scan.threat)}`}>
                        {getThreatLabel(scan.threat)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono mb-2">
                      Sender: {scan.sender || 'Unknown'}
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
              <Mail className="h-10 w-10 mb-4 opacity-20" />
              <p className="font-mono">No scans found.</p>
              <p className="text-sm mt-1">Initiate a new scan to see results here.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
