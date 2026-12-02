import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEmailScanHistory } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Shield, ShieldCheck, AlertTriangle, Loader2, Mail,
  Clock, ShieldAlert, FileText, X,
} from 'lucide-react';

// ── FastAPI response type ──────────────────────────────────────────────────────
interface AnalyzeResult {
  label: string;
  confidence: number;
  red_flags: string[];
  explanation: string;
  virustotal_detections: number | null;
}

// ── Backend URL ───────────────────────────────────────────────────────────────
const RENDER_API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
  ?? 'https://phishguard-backend-z9ce.onrender.com';

// ── Label → visual style ──────────────────────────────────────────────────────
function labelStyle(label: string) {
  const l = label.toUpperCase();
  if (l === 'SAFE')
    return {
      text:   'text-emerald-400',
      border: 'border-emerald-500/40',
      bg:     'bg-emerald-500/10',
      bar:    'bg-emerald-500',
      icon:   <ShieldCheck className="h-5 w-5" />,
    };
  if (l === 'PHISHING' || l === 'MALICIOUS')
    return {
      text:   'text-destructive',
      border: 'border-destructive/40',
      bg:     'bg-destructive/10',
      bar:    'bg-destructive',
      icon:   <Shield className="h-5 w-5" />,
    };
  return {
    text:   'text-amber-400',
    border: 'border-amber-500/40',
    bg:     'bg-amber-500/10',
    bar:    'bg-amber-500',
    icon:   <AlertTriangle className="h-5 w-5" />,
  };
}

function historyStyle(threat: string) {
  switch (threat) {
    case 'safe':     return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    case 'phishing':
    case 'malicious': return 'text-destructive border-destructive/30 bg-destructive/10';
    default:          return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  }
}

// ── Result panel ──────────────────────────────────────────────────────────────
function EmailScanResultPanel({
  result,
  subject,
}: {
  result: AnalyzeResult;
  subject: string;
}) {
  const style      = labelStyle(result.label);
  const confidence = Math.round(result.confidence * 100);

  return (
    <motion.div
      key={subject + result.label}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-border bg-card overflow-hidden shadow-md"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 px-6 py-4 border-b border-border bg-muted/30">
        <div className={`flex items-center justify-center h-11 w-11 rounded-xl border shrink-0 ${style.border} ${style.bg} ${style.text}`}>
          {style.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm font-semibold truncate" title={subject}>{subject}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-semibold tracking-wider ${style.border} ${style.bg} ${style.text}`}>
              {result.label}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-left sm:text-right">
          <div className="text-2xl font-bold font-mono tabular-nums">
            {confidence}<span className="text-sm text-muted-foreground">%</span>
          </div>
          <div className="text-xs text-muted-foreground font-mono">Confidence</div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">
        {/* Confidence bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>Model Confidence</span>
            <span>{confidence}%</span>
          </div>
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${style.bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
            />
          </div>
        </div>

        {/* Explanation — verbatim from backend */}
        {result.explanation && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
            <FileText className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide mb-1">Explanation</p>
              <p className="text-sm font-mono leading-relaxed text-foreground/80">{result.explanation}</p>
            </div>
          </div>
        )}

        {/* Red flags — verbatim from backend */}
    {Array.isArray(result.red_flags) && result.red_flags.length > 0 &&  (
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="w-full">
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide mb-2">Red Flags</p>
              <div className="flex flex-wrap gap-2">
                {result.red_flags.map((flag, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-md border border-destructive/30 bg-destructive/10 text-destructive font-mono"
                  >
                    {flag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VirusTotal — only if backend returned a value */}
        {result.virustotal_detections !== null && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border">
            <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="flex items-center justify-between w-full gap-2 flex-wrap">
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wide">VirusTotal Detections</p>
              <span className={`text-sm font-bold font-mono tabular-nums ${result.virustotal_detections > 0 ? 'text-destructive' : 'text-emerald-400'}`}>
                {result.virustotal_detections}
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function ScanEmail() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [subject, setSubject]     = useState('');
  const [sender, setSender]       = useState('');
  const [body, setBody]           = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult]       = useState<AnalyzeResult | null>(null);
  const [scannedSubject, setScannedSubject] = useState('');

  const { data: history, isLoading: historyLoading } = useGetEmailScanHistory(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id } as any },
  );

  // Clear stale result the moment the user edits any field
  const clearResult = () => { if (result) setResult(null); };

  const handleClear = () => {
    setSubject('');
    setSender('');
    setBody('');
    setResult(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;

    // Build the email_text the FastAPI endpoint expects
    const parts: string[] = [];
    if (subject.trim()) parts.push(`Subject: ${subject.trim()}`);
    if (sender.trim())  parts.push(`From: ${sender.trim()}`);
    parts.push('');  // blank line between headers and body
    parts.push(body.trim());
    const email_text = parts.join('\n');

    // Clear previous result immediately — never reuse old data
    setResult(null);
    setIsLoading(true);
    setScannedSubject(subject.trim());

    try {
      const res = await fetch(`${RENDER_API}/analyze-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_text }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`Backend returned ${res.status}: ${errBody}`);
      }

      const data: AnalyzeResult = await res.json();
      // Replace state entirely with the latest response
      setResult(data);
    } catch (err: any) {
      toast({
        title: 'Scan Failed',
        description: err?.message ?? 'Could not reach the analysis backend.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">Email Payload Scanner</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Analyze email contents for phishing and social engineering indicators.
        </p>
      </div>

      {/* ── Input form ── */}
      <Card className="border-border shadow-md">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="font-mono">New Email Scan</CardTitle>
            <CardDescription>Paste the email subject and body for analysis.</CardDescription>
          </div>
          {(subject || sender || body || result) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="font-mono text-xs text-muted-foreground gap-1 shrink-0"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sender">Sender (optional)</Label>
                <Input
                  id="sender"
                  placeholder="support@paypal-secure.tk"
                  className="font-mono bg-background"
                  value={sender}
                  onChange={(e) => { setSender(e.target.value); clearResult(); }}
                  disabled={isLoading}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  placeholder="URGENT: Your account has been restricted"
                  className="font-mono bg-background"
                  value={subject}
                  onChange={(e) => { setSubject(e.target.value); clearResult(); }}
                  disabled={isLoading}
                  required
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Email Body *</Label>
              <Textarea
                id="body"
                placeholder="Paste the email body here…"
                className="min-h-[140px] font-mono bg-background resize-y"
                value={body}
                onChange={(e) => { setBody(e.target.value); clearResult(); }}
                disabled={isLoading}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!subject.trim() || !body.trim() || isLoading}
                className="w-full sm:w-auto font-mono"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Mail className="h-4 w-4 mr-2" />
                )}
                {isLoading ? 'Analyzing…' : 'Analyze'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* ── Loading state ── */}
      {isLoading && (
        <Card className="border-border border-dashed">
          <div className="flex flex-col items-center justify-center p-10 text-center text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="font-mono text-sm">Analyzing email — contacting threat detection backend…</p>
          </div>
        </Card>
      )}

      {/* ── Live result — only what the backend returned ── */}
      <AnimatePresence mode="wait">
        {result && !isLoading && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold font-mono">Scan Result</h2>
            <EmailScanResultPanel result={result} subject={scannedSubject} />
          </div>
        )}
      </AnimatePresence>

      {/* ── Email scan history from Supabase ── */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-mono">Recent Email Scans</h2>

        {historyLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-card rounded-lg border border-border" />
            ))}
          </div>
        ) : Array.isArray(history) && history.length > 0 ? (
          <div className="grid gap-3">
            {history.map((scan) => (
              <Card key={scan.id} className="border-border overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center p-4 gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-sm font-medium truncate" title={scan.subject}>
                        {scan.subject}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono shrink-0 ${historyStyle(scan.threat)}`}>
                        {scan.threat}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono flex-wrap">
                      {scan.sender && <span className="truncate">From: {scan.sender}</span>}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(scan.createdAt).toLocaleString()}
                      </span>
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
