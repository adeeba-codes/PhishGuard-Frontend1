import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useScanEmail, useGetEmailScanHistory } from '@workspace/api-client-react';
import type { EmailScanResult } from '@workspace/api-client-react';
import { getGetEmailScanHistoryQueryKey } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Shield, Loader2, Mail, AlertTriangle, ShieldCheck, FileText,
  Clock, Tag, CheckCircle2, XCircle, Info,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

// ── Helpers ───────────────────────────────────────────────────────────────────

function getThreatColor(threat: string) {
  switch (threat) {
    case 'safe':       return 'text-primary border-primary bg-primary/10';
    case 'suspicious': return 'text-chart-4 border-chart-4 bg-chart-4/10';
    case 'phishing':
    case 'malicious':  return 'text-destructive border-destructive bg-destructive/10';
    default:           return 'text-muted-foreground border-muted-foreground bg-muted';
  }
}

function getThreatBarColor(threat: string) {
  switch (threat) {
    case 'safe':       return 'bg-primary';
    case 'suspicious': return 'bg-chart-4';
    case 'phishing':
    case 'malicious':  return 'bg-destructive';
    default:           return 'bg-muted-foreground';
  }
}

function getThreatIcon(threat: string) {
  switch (threat) {
    case 'safe':     return <ShieldCheck className="h-5 w-5" />;
    case 'suspicious': return <AlertTriangle className="h-5 w-5" />;
    case 'phishing':
    case 'malicious': return <Shield className="h-5 w-5" />;
    default:         return <FileText className="h-5 w-5" />;
  }
}

function getThreatLabel(threat: string) {
  const map: Record<string, string> = {
    safe: 'SAFE', suspicious: 'SUSPICIOUS',
    phishing: 'PHISHING', malicious: 'MALICIOUS',
    invalid_input: 'INVALID INPUT', unable_to_analyze: 'UNABLE TO ANALYZE',
  };
  return map[threat] ?? threat.toUpperCase();
}

function getRiskLevel(score: number) {
  if (score >= 65) return 'High Risk';
  if (score >= 45) return 'Medium Risk';
  return 'Low Risk';
}

// ── Inline result panel ───────────────────────────────────────────────────────

function EmailScanResultPanel({ result }: { result: EmailScanResult }) {
  const colorClass = getThreatColor(result.threat);
  const barColor   = getThreatBarColor(result.threat);
  // Threat score derived from score (0-100)
  const threatScore = result.score;

  return (
    <motion.div
      key={result.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-border bg-card overflow-hidden shadow-md"
    >
      {/* Header */}
      <div className="flex items-start sm:items-center gap-4 px-6 py-4 border-b border-border bg-muted/30 flex-col sm:flex-row">
        <div className={`flex items-center justify-center h-11 w-11 rounded-xl border ${colorClass} shrink-0`}>
          {getThreatIcon(result.threat)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm font-medium truncate" title={result.subject}>
            {result.subject}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-semibold tracking-wider ${colorClass}`}>
              {getThreatLabel(result.threat)}
            </span>
            <span className="text-xs text-muted-foreground font-mono">{getRiskLevel(threatScore)}</span>
          </div>
        </div>
        <div className="shrink-0 text-left sm:text-right">
          <div className="text-2xl font-bold font-mono">{threatScore}<span className="text-sm text-muted-foreground">/100</span></div>
          <div className="text-xs text-muted-foreground font-mono">Threat Score</div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">
        {/* Score bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>Risk Score</span><span>{threatScore} / 100</span>
          </div>
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${barColor}`}
              initial={{ width: 0 }}
              animate={{ width: `${threatScore}%` }}
              transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
            />
          </div>
        </div>

        {/* Detail grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Detection Status</p>
              <p className="font-mono font-medium">Completed</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <XCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Risk Level</p>
              <p className="font-mono font-medium">{getRiskLevel(threatScore)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Scan Date & Time</p>
              <p className="font-mono font-medium">{new Date(result.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {result.sender && (
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Sender</p>
                <p className="font-mono font-medium truncate">{result.sender}</p>
              </div>
            </div>
          )}

          {/* Indicators as threat categories */}
          {result.indicators && result.indicators.length > 0 && (
            <div className="flex items-start gap-3 sm:col-span-2">
              <Tag className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Threat Indicators</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {result.indicators.map((ind) => (
                    <span
                      key={ind}
                      className="text-xs px-2 py-0.5 rounded border border-destructive/30 bg-destructive/10 text-destructive font-mono uppercase tracking-wide"
                    >
                      {ind.replace(/-/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI Analysis */}
        {result.details && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
            <FileText className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide mb-1">AI Analysis</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/80">{result.details}</p>
            </div>
          </div>
        )}

        {/* Recommendations */}
        {result.threat === 'phishing' || result.threat === 'malicious' ? (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/5 border border-destructive/20">
            <Info className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-destructive font-mono uppercase tracking-wide mb-1">Recommendation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/70">
                Do not click any links or open attachments in this email. Mark as spam and report it to your security team immediately.
              </p>
            </div>
          </div>
        ) : result.threat === 'suspicious' ? (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-chart-4/5 border border-chart-4/20">
            <Info className="h-4 w-4 text-chart-4 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-chart-4 font-mono uppercase tracking-wide mb-1">Recommendation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/70">
                Exercise caution. Verify the sender's identity through a separate channel before taking any action.
              </p>
            </div>
          </div>
        ) : result.threat === 'safe' ? (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-primary font-mono uppercase tracking-wide mb-1">Recommendation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/70">
                No threats detected. This email appears legitimate based on available indicators.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function ScanEmail() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [latestResult, setLatestResult] = useState<EmailScanResult | null>(null);

  const { data: history, isLoading: historyLoading } = useGetEmailScanHistory(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id } as any }
  );

  const scanEmailMutation = useScanEmail({
    mutation: {
      onSuccess: (data: EmailScanResult) => {
        setLatestResult(data);
        setSubject('');
        setSender('');
        setBody('');
        queryClient.invalidateQueries({
          queryKey: getGetEmailScanHistoryQueryKey({ userId: user?.id, limit: 10 }),
        });
      },
      onError: (err: any) => {
        toast({
          title: 'Scan Failed',
          description: err?.message || 'An error occurred during scanning.',
          variant: 'destructive',
        });
      },
    },
  });

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !body) return;
    setLatestResult(null);
    scanEmailMutation.mutate({
      data: { subject, body, sender: sender || null, userId: user?.id },
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">Email Payload Scanner</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Analyze email contents and headers for social engineering and malicious intent.
        </p>
      </div>

      {/* ── Scan input ── */}
      <Card className="border-border shadow-md">
        <CardHeader>
          <CardTitle className="font-mono">New Email Scan</CardTitle>
          <CardDescription>Paste raw email content for heuristic analysis.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <Label htmlFor="subject">Subject *</Label>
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
              <Label htmlFor="body">Email Body / Raw Source *</Label>
              <Textarea
                id="body"
                placeholder="Dear user, please click the link below to verify your identity..."
                className="min-h-[140px] font-mono bg-background resize-y"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={scanEmailMutation.isPending}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!subject || !body || scanEmailMutation.isPending}
                className="w-full sm:w-auto font-mono"
              >
                {scanEmailMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Mail className="h-4 w-4 mr-2" />
                )}
                Analyze Payload
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* ── Loading state ── */}
      {scanEmailMutation.isPending && (
        <Card className="border-border border-dashed">
          <div className="flex flex-col items-center justify-center p-10 text-center text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="font-mono text-sm">Analyzing email — running phishing indicator detection…</p>
          </div>
        </Card>
      )}

      {/* ── Immediate result ── */}
      <AnimatePresence mode="wait">
        {latestResult && !scanEmailMutation.isPending && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold font-mono">Scan Result</h2>
            <EmailScanResultPanel result={latestResult} />
          </div>
        )}
      </AnimatePresence>

      {/* ── Recent scan history ── */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-mono">Recent Email Scans</h2>

        {historyLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-card rounded-lg border border-border" />
            ))}
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid gap-3">
            {history.map((scan) => (
              <Card key={scan.id} className="border-border overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center p-4 gap-3">
                  <div className={`flex items-center justify-center h-10 w-10 rounded-lg border ${getThreatColor(scan.threat)} shrink-0`}>
                    {getThreatIcon(scan.threat)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-sm font-medium truncate" title={scan.subject}>
                        {scan.subject}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono shrink-0 ${getThreatColor(scan.threat)}`}>
                        {getThreatLabel(scan.threat)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono flex-wrap">
                      {scan.sender && <span className="truncate">From: {scan.sender}</span>}
                      <span>
                        Score:{' '}
                        <strong className={scan.score > 65 ? 'text-destructive' : scan.score > 45 ? 'text-chart-4' : 'text-primary'}>
                          {scan.score}/100
                        </strong>
                      </span>
                      <span>{getRiskLevel(scan.score)}</span>
                      <span>{new Date(scan.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border border-dashed">
            <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <Mail className="h-10 w-10 mb-4 opacity-20" />
              <p className="font-mono">No email scans found.</p>
              <p className="text-sm mt-1">Analyze your first email to see results here.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
