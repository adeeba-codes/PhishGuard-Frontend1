import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useScanUrl, useGetUrlScanHistory } from '@workspace/api-client-react';
import type { ScanResult } from '@workspace/api-client-react';
import { getGetUrlScanHistoryQueryKey } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Shield, Loader2, ExternalLink, AlertTriangle, ShieldCheck,
  Search, Clock, Tag, FileText, CheckCircle2, XCircle, Info,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

// ── Helpers ────────────────────────────────────────────────────────────────────

function getThreatColor(threat: string) {
  switch (threat) {
    case 'safe':         return 'text-primary border-primary bg-primary/10';
    case 'suspicious':   return 'text-chart-4 border-chart-4 bg-chart-4/10';
    case 'malicious':
    case 'phishing':     return 'text-destructive border-destructive bg-destructive/10';
    case 'invalid_input':
    case 'unable_to_analyze':
    default:             return 'text-muted-foreground border-muted-foreground bg-muted';
  }
}

function getThreatBarColor(threat: string) {
  switch (threat) {
    case 'safe':       return 'bg-primary';
    case 'suspicious': return 'bg-chart-4';
    case 'malicious':
    case 'phishing':   return 'bg-destructive';
    default:           return 'bg-muted-foreground';
  }
}

function getThreatIcon(threat: string) {
  switch (threat) {
    case 'safe':     return <ShieldCheck className="h-5 w-5" />;
    case 'suspicious': return <AlertTriangle className="h-5 w-5" />;
    case 'malicious':
    case 'phishing': return <Shield className="h-5 w-5" />;
    default:         return <Search className="h-5 w-5" />;
  }
}

function getThreatLabel(threat: string) {
  const map: Record<string, string> = {
    safe: 'SAFE',
    suspicious: 'SUSPICIOUS',
    phishing: 'PHISHING',
    malicious: 'MALICIOUS',
    invalid_input: 'INVALID INPUT',
    unable_to_analyze: 'UNABLE TO ANALYZE',
  };
  return map[threat] ?? threat.toUpperCase();
}

function getRiskLevel(score: number): string {
  if (score >= 70) return 'High Risk';
  if (score >= 40) return 'Medium Risk';
  return 'Low Risk';
}

// ── Inline Result Panel ────────────────────────────────────────────────────────

function ScanResultPanel({ result }: { result: ScanResult }) {
  const colorClass = getThreatColor(result.threat);
  const barColor   = getThreatBarColor(result.threat);

  return (
    <motion.div
      key={result.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-border bg-card overflow-hidden shadow-md"
    >
      {/* Header strip */}
      <div className={`flex items-center gap-4 px-6 py-4 border-b border-border bg-muted/30`}>
        <div className={`flex items-center justify-center h-11 w-11 rounded-xl border ${colorClass} shrink-0`}>
          {getThreatIcon(result.threat)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm font-semibold truncate" title={result.url}>
            {result.url}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-semibold tracking-wider ${colorClass}`}>
              {getThreatLabel(result.threat)}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {getRiskLevel(result.score)}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-2xl font-bold font-mono">{result.score}<span className="text-sm text-muted-foreground">/100</span></div>
          <div className="text-xs text-muted-foreground font-mono">Threat Score</div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">
        {/* Score bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>Risk Score</span>
            <span>{result.score} / 100</span>
          </div>
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${barColor}`}
              initial={{ width: 0 }}
              animate={{ width: `${result.score}%` }}
              transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
            />
          </div>
        </div>

        {/* Detail grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {/* Detection Status */}
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Detection Status</p>
              <p className="font-mono font-medium capitalize">{result.status}</p>
            </div>
          </div>

          {/* Risk Level */}
          <div className="flex items-start gap-3">
            <XCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Risk Level</p>
              <p className="font-mono font-medium">{getRiskLevel(result.score)}</p>
            </div>
          </div>

          {/* Scan Date */}
          <div className="flex items-start gap-3">
            <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Scan Date & Time</p>
              <p className="font-mono font-medium">{new Date(result.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {/* Threat Categories */}
          {result.categories && result.categories.length > 0 && (
            <div className="flex items-start gap-3">
              <Tag className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">Threat Category</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {result.categories.map((cat) => (
                    <span
                      key={cat}
                      className="text-xs px-2 py-0.5 rounded border border-destructive/30 bg-destructive/10 text-destructive font-mono uppercase tracking-wide"
                    >
                      {cat.replace(/-/g, ' ')}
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
        {result.threat !== 'safe' && (result.threat as string) !== 'invalid_input' && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-chart-4/5 border border-chart-4/20">
            <Info className="h-4 w-4 text-chart-4 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-chart-4 font-mono uppercase tracking-wide mb-1">Recommendation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/70">
                {result.threat === 'malicious' || result.threat === 'phishing'
                  ? 'Do not visit this URL. Block it at your network perimeter and report it to your security team immediately.'
                  : 'Exercise caution. Verify the URL source before proceeding and avoid entering any credentials.'}
              </p>
            </div>
          </div>
        )}
        {result.threat === 'safe' && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-primary font-mono uppercase tracking-wide mb-1">Recommendation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/70">
                No immediate threats detected. Continue normal browsing, but always remain cautious with unfamiliar links.
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function ScanUrl() {
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [latestResult, setLatestResult] = useState<ScanResult | null>(null);

  const { data: history, isLoading: historyLoading } = useGetUrlScanHistory(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id } as any }
  );

  const scanUrlMutation = useScanUrl({
    mutation: {
      onSuccess: (data: ScanResult) => {
        setLatestResult(data);
        setUrl('');
        queryClient.invalidateQueries({
          queryKey: getGetUrlScanHistoryQueryKey({ userId: user?.id, limit: 10 }),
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
    if (!url.trim()) return;
    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) formattedUrl = `https://${formattedUrl}`;
    setLatestResult(null);
    scanUrlMutation.mutate({ data: { url: formattedUrl, userId: user?.id } });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">URL Scanner</h1>
        <p className="text-muted-foreground mt-1">
          Analyze domains for phishing kits, malware, and credential harvesters.
        </p>
      </div>

      {/* ── Scan input ── */}
      <Card className="border-border shadow-md">
        <CardHeader>
          <CardTitle className="font-mono">New Scan Target</CardTitle>
          <CardDescription>
            Enter a URL to analyze for phishing and malicious indicators.
          </CardDescription>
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
            <Button
              type="submit"
              disabled={!url.trim() || scanUrlMutation.isPending}
              className="w-32 font-mono"
            >
              {scanUrlMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Analyze
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Loading state ── */}
      {scanUrlMutation.isPending && (
        <Card className="border-border border-dashed">
          <div className="flex flex-col items-center justify-center p-10 text-center text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="font-mono text-sm">Analyzing URL — running heuristic threat detection…</p>
          </div>
        </Card>
      )}

      {/* ── Immediate scan result ── */}
      <AnimatePresence mode="wait">
        {latestResult && !scanUrlMutation.isPending && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold font-mono">Scan Result</h2>
            <ScanResultPanel result={latestResult} />
          </div>
        )}
      </AnimatePresence>

      {/* ── Recent scan history ── */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-mono">Recent Scans</h2>

        {historyLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-card rounded-lg border border-border" />
            ))}
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid gap-3">
            {history.map((scan) => (
              <Card key={scan.id} className="border-border overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center p-4 gap-4">
                  <div
                    className={`flex items-center justify-center h-12 w-12 rounded-lg border ${getThreatColor(scan.threat)} shrink-0`}
                  >
                    {getThreatIcon(scan.threat)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className="font-mono text-sm font-medium truncate"
                        title={scan.url}
                      >
                        {scan.url}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono shrink-0 ${getThreatColor(scan.threat)}`}
                      >
                        {getThreatLabel(scan.threat)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono flex-wrap">
                      <span>
                        Score:{' '}
                        <strong
                          className={
                            scan.score > 70
                              ? 'text-destructive'
                              : scan.score > 40
                              ? 'text-chart-4'
                              : 'text-primary'
                          }
                        >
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
