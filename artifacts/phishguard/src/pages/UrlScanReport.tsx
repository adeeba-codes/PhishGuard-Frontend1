import { useParams, Link } from 'wouter';
import { useGetUrlScan } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  ShieldCheck,
  Shield,
  AlertTriangle,
  Search,
  Clock,
  ExternalLink,
  Flag,
  Lightbulb,
  FileText,
  Activity,
} from 'lucide-react';

// ── Verdict helpers ─────────────────────────────────────────────────────────

function getVerdictLabel(threat: string) {
  const map: Record<string, string> = {
    safe: 'SAFE',
    suspicious: 'SUSPICIOUS',
    phishing: 'PHISHING',
    malicious: 'MALICIOUS',
    unknown: 'UNKNOWN',
    invalid_input: 'INVALID INPUT',
    unable_to_analyze: 'UNABLE TO ANALYZE',
  };
  return map[threat] ?? threat.toUpperCase();
}

function getVerdictColor(threat: string) {
  switch (threat) {
    case 'safe':
      return {
        badge: 'text-primary border-primary bg-primary/10',
        bar: 'bg-primary',
        glow: 'shadow-primary/20',
      };
    case 'suspicious':
      return {
        badge: 'text-chart-4 border-chart-4 bg-chart-4/10',
        bar: 'bg-chart-4',
        glow: 'shadow-chart-4/20',
      };
    case 'phishing':
    case 'malicious':
      return {
        badge: 'text-destructive border-destructive bg-destructive/10',
        bar: 'bg-destructive',
        glow: 'shadow-destructive/20',
      };
    default:
      return {
        badge: 'text-muted-foreground border-muted-foreground bg-muted',
        bar: 'bg-muted-foreground',
        glow: 'shadow-none',
      };
  }
}

function getVerdictIcon(threat: string) {
  switch (threat) {
    case 'safe':
      return <ShieldCheck className="h-8 w-8" />;
    case 'suspicious':
      return <AlertTriangle className="h-8 w-8" />;
    case 'phishing':
    case 'malicious':
      return <Shield className="h-8 w-8" />;
    default:
      return <Search className="h-8 w-8" />;
  }
}

// ── Confidence derived from risk score ───────────────────────────────────────
// Distance from the neutral midpoint (50) determines certainty.
// score=0 → 100% confident clean; score=50 → 50% uncertain; score=100 → 100% confident threat
function getConfidence(score: number) {
  return Math.round(50 + Math.abs(score - 50));
}

// ── Recommendations based on verdict ────────────────────────────────────────
function getRecommendations(threat: string): string[] {
  switch (threat) {
    case 'safe':
      return [
        'No action required — domain passed all heuristic checks.',
        'Continue to enforce HTTPS when visiting.',
        'Monitor for future domain ownership changes or re-classification.',
      ];
    case 'suspicious':
      return [
        'Do not submit credentials or personal information on this site.',
        'Verify the domain via a secondary threat intelligence source.',
        'Consider blocking at the network edge until fully verified.',
        'Escalate to your security team for deeper investigation.',
      ];
    case 'phishing':
      return [
        'Do not visit this URL under any circumstances.',
        'Block the domain immediately at DNS and firewall level.',
        'Submit as a phishing IOC to your threat-sharing platform.',
        'Alert users who may have already visited this URL.',
        'Run an endpoint scan on machines that accessed this host.',
      ];
    case 'malicious':
      return [
        'Immediately block at DNS, firewall, and proxy layers.',
        'Treat as a confirmed malware distribution point.',
        'Submit the URL/hash to VirusTotal, MISP, or equivalent.',
        'Perform forensic analysis on any system that connected to this host.',
        'Escalate to incident response team.',
      ];
    case 'invalid_input':
      return [
        'Re-enter a valid URL beginning with http:// or https://.',
        'Ensure the hostname contains a valid TLD (e.g., .com, .org, .net).',
      ];
    default:
      return ['Review the scan details manually and consult your security team.'];
  }
}

// ── Component ────────────────────────────────────────────────────────────────
export default function UrlScanReport() {
  const params = useParams();
  const id = params.id as string;

  const { data: scan, isLoading, isError } = useGetUrlScan(id);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/scan/url">
            <Button variant="ghost" size="sm" className="font-mono gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-mono">Scan Report</h1>
          </div>
        </div>
        <div className="space-y-4 animate-pulse">
          <div className="h-40 bg-card rounded-lg border border-border" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-32 bg-card rounded-lg border border-border" />
            <div className="h-32 bg-card rounded-lg border border-border" />
          </div>
          <div className="h-48 bg-card rounded-lg border border-border" />
        </div>
      </div>
    );
  }

  // ── Error / Not found ────────────────────────────────────────────────────
  if (isError || !scan) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/scan/url">
            <Button variant="ghost" size="sm" className="font-mono gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
        </div>
        <Card className="border-destructive/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Shield className="h-12 w-12 text-destructive/40 mb-4" />
            <h2 className="text-xl font-bold font-mono mb-2">Report Not Found</h2>
            <p className="text-muted-foreground text-sm font-mono">
              Scan ID <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{id}</code> could not be retrieved.
            </p>
            <Link href="/scan/url">
              <Button className="mt-6 font-mono" variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" /> Return to Scanner
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Derived values ───────────────────────────────────────────────────────
  const colors = getVerdictColor(scan.threat);
  const confidence = getConfidence(scan.score);
  const recommendations = getRecommendations(scan.threat);
  const categories: string[] = Array.isArray(scan.categories) ? scan.categories : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/scan/url">
          <Button variant="ghost" size="sm" className="font-mono gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">Scan Report</h1>
          <p className="text-muted-foreground mt-0.5 text-sm font-mono">
            ID: <span className="opacity-60">{scan.id}</span>
          </p>
        </div>
      </div>

      {/* ── Verdict Hero ──────────────────────────────────────────────────── */}
      <Card className={`border-border shadow-lg ${colors.glow}`}>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Icon + verdict badge */}
            <div className={`flex items-center justify-center h-20 w-20 rounded-2xl border-2 shrink-0 ${colors.badge}`}>
              {getVerdictIcon(scan.threat)}
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`text-sm px-3 py-1 rounded-full border font-mono font-semibold tracking-widest uppercase ${colors.badge}`}>
                  {getVerdictLabel(scan.threat)}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  Status: {scan.status.toUpperCase()}
                </span>
              </div>

              {/* Risk score bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <span>Risk Score</span>
                  <span className="font-bold text-foreground">{scan.score} / 100</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${colors.bar}`}
                    style={{ width: `${scan.score}%` }}
                  />
                </div>
              </div>

              {/* Confidence bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <span>Confidence</span>
                  <span className="font-bold text-foreground">{confidence}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary/70 transition-all duration-700"
                    style={{ width: `${confidence}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Scanned URL + Timestamp ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono flex items-center gap-2 text-muted-foreground font-normal uppercase tracking-wider">
              <ExternalLink className="h-4 w-4" /> Scanned URL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-sm break-all text-foreground">{scan.url}</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono flex items-center gap-2 text-muted-foreground font-normal uppercase tracking-wider">
              <Clock className="h-4 w-4" /> Scan Timestamp
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-sm text-foreground">
              {new Date(scan.createdAt).toLocaleString(undefined, {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Analysis (details) ──────────────────────────────────────────── */}
      <Card className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-mono flex items-center gap-2 text-muted-foreground font-normal uppercase tracking-wider">
            <FileText className="h-4 w-4" /> Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-mono leading-relaxed text-foreground">
            {scan.details ?? 'No detailed analysis available for this scan.'}
          </p>
        </CardContent>
      </Card>

      {/* ── Red Flags ────────────────────────────────────────────────────── */}
      <Card className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-mono flex items-center gap-2 text-muted-foreground font-normal uppercase tracking-wider">
            <Flag className="h-4 w-4" /> Red Flags Detected
          </CardTitle>
        </CardHeader>
        <CardContent>
          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-mono uppercase tracking-wider ${colors.badge}`}
                >
                  {cat.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm font-mono text-muted-foreground">
              No specific threat indicators flagged.
            </p>
          )}
        </CardContent>
      </Card>

      {/* ── Recommendations ──────────────────────────────────────────────── */}
      <Card className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-mono flex items-center gap-2 text-muted-foreground font-normal uppercase tracking-wider">
            <Lightbulb className="h-4 w-4" /> Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-3 text-sm font-mono">
                <Activity className={`h-4 w-4 mt-0.5 shrink-0 ${scan.threat === 'safe' ? 'text-primary' : scan.threat === 'suspicious' ? 'text-chart-4' : 'text-destructive'}`} />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
