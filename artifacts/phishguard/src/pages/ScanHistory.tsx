import { useState, useMemo } from 'react';
import { useGetUrlScanHistory, useGetEmailScanHistory } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Link as LinkIcon,
  Mail,
  Clock,
  Search,
  AlertTriangle,
  Shield,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AnimatedContent } from '@/components/reactbits/AnimatedContent';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';

// ── Types ─────────────────────────────────────────────────────────────────────
type ThreatLevel = 'safe' | 'suspicious' | 'malicious' | 'phishing' | 'unknown';
type FilterType = 'all' | 'url' | 'email';

interface UrlEntry {
  kind: 'url';
  id: string;
  target: string;       // url
  threat: ThreatLevel;
  score: number;
  categories?: string[];
  details?: string | null;
  createdAt: string;
}

interface EmailEntry {
  kind: 'email';
  id: string;
  target: string;       // subject
  sender?: string | null;
  threat: ThreatLevel;
  score: number;
  indicators?: string[];
  details?: string | null;
  createdAt: string;
}

type HistoryEntry = UrlEntry | EmailEntry;

// ── Helpers ───────────────────────────────────────────────────────────────────
function threatMeta(threat: ThreatLevel) {
  switch (threat) {
    case 'safe':
      return {
        label: 'Safe',
        icon: <ShieldCheck className="h-4 w-4" />,
        badge: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/8',
        bar: 'bg-emerald-500',
        dot: 'bg-emerald-400',
      };
    case 'suspicious':
      return {
        label: 'Suspicious',
        icon: <AlertTriangle className="h-4 w-4" />,
        badge: 'text-amber-400 border-amber-500/30 bg-amber-500/8',
        bar: 'bg-amber-500',
        dot: 'bg-amber-400',
      };
    case 'malicious':
    case 'phishing':
      return {
        label: threat === 'phishing' ? 'Phishing' : 'Malicious',
        icon: <ShieldX className="h-4 w-4" />,
        badge: 'text-red-400 border-red-500/30 bg-red-500/8',
        bar: 'bg-red-500',
        dot: 'bg-red-400',
      };
    default:
      return {
        label: 'Unknown',
        icon: <Shield className="h-4 w-4" />,
        badge: 'text-muted-foreground border-border bg-muted/50',
        bar: 'bg-muted',
        dot: 'bg-muted-foreground',
      };
  }
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

// ── Card ──────────────────────────────────────────────────────────────────────
function HistoryCard({ entry }: { entry: HistoryEntry }) {
  const meta = threatMeta(entry.threat);

  const tags =
    entry.kind === 'url'
      ? entry.categories ?? []
      : entry.indicators ?? [];

  return (
    <SpotlightCard
      className="rounded-xl border border-border bg-card"
      spotlightColor="rgba(16,185,129,0.07)"
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
          {/* Left: icon + target */}
          <div className="flex items-start gap-3 min-w-0">
            <div className="shrink-0 mt-0.5 p-2 rounded-lg bg-secondary text-secondary-foreground">
              {entry.kind === 'url' ? (
                <LinkIcon className="h-4 w-4" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p
                className="text-sm font-mono font-medium truncate text-foreground"
                title={entry.target}
              >
                {entry.target}
              </p>
              {entry.kind === 'email' && entry.sender && (
                <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate">
                  From: {entry.sender}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {/* Type pill */}
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-border bg-secondary text-muted-foreground uppercase tracking-wider">
                  {entry.kind === 'url' ? 'URL' : 'Email'}
                </span>
                {/* Tags */}
                {tags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono text-muted-foreground/60"
                  >
                    #{t}
                  </span>
                ))}
                {tags.length > 3 && (
                  <span className="text-[10px] font-mono text-muted-foreground/40">
                    +{tags.length - 3} more
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: threat badge + score */}
          <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 shrink-0">
            <Badge
              variant="outline"
              className={`font-mono uppercase text-[10px] tracking-widest ${meta.badge}`}
            >
              {meta.label}
            </Badge>
            {/* Score bar */}
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full ${meta.bar}`}
                  style={{ width: `${entry.score}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-muted-foreground tabular-nums w-8 text-right">
                {entry.score}
              </span>
            </div>
          </div>
        </div>

        {/* Timestamp */}
        <div className="flex items-center gap-1.5 mt-3 text-[10px] font-mono text-muted-foreground/50">
          <Clock className="h-3 w-3" />
          {formatDate(entry.createdAt)}
        </div>
      </div>
    </SpotlightCard>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function HistorySkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-28 rounded-xl border border-border bg-card" />
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
const FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all',   label: 'All' },
  { value: 'url',   label: 'URL' },
  { value: 'email', label: 'Email' },
];

export default function ScanHistory() {
  const { user } = useAuth();
  const [filter, setFilter]   = useState<FilterType>('all');
  const [search, setSearch]   = useState('');

  const { data: urlHistory, isLoading: urlLoading } = useGetUrlScanHistory(
    { userId: user?.id, limit: 200 },
    { query: { enabled: !!user?.id } as any },
  );

  const { data: emailHistory, isLoading: emailLoading } = useGetEmailScanHistory(
    { userId: user?.id, limit: 200 },
    { query: { enabled: !!user?.id } as any },
  );

  const isLoading = urlLoading || emailLoading;

  // Merge + normalise
  const allEntries = useMemo<HistoryEntry[]>(() => {
    const urls: UrlEntry[] = (urlHistory ?? []).map((s) => ({
      kind: 'url',
      id: s.id,
      target: s.url,
      threat: s.threat as ThreatLevel,
      score: s.score,
      categories: s.categories,
      details: s.details,
      createdAt: s.createdAt,
    }));

    const emails: EmailEntry[] = (emailHistory ?? []).map((s) => ({
      kind: 'email',
      id: s.id,
      target: s.subject,
      sender: s.sender,
      threat: s.threat as ThreatLevel,
      score: s.score,
      indicators: s.indicators,
      details: s.details,
      createdAt: s.createdAt,
    }));

    return [...urls, ...emails].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [urlHistory, emailHistory]);

  // Filter by type
  const typeFiltered = useMemo(
    () =>
      filter === 'all'
        ? allEntries
        : allEntries.filter((e) => e.kind === filter),
    [allEntries, filter],
  );

  // Filter by search
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return typeFiltered;
    return typeFiltered.filter((e) => {
      const base = e.target.toLowerCase() + ' ' + (e.threat ?? '');
      const extra =
        e.kind === 'url'
          ? (e.categories ?? []).join(' ')
          : (e.sender ?? '') + ' ' + (e.indicators ?? []).join(' ');
      return (base + ' ' + extra).includes(q);
    });
  }, [typeFiltered, search]);

  // Counts for tab labels
  const urlCount   = allEntries.filter((e) => e.kind === 'url').length;
  const emailCount = allEntries.filter((e) => e.kind === 'email').length;

  const countFor = (v: FilterType) => {
    if (v === 'all')   return allEntries.length;
    if (v === 'url')   return urlCount;
    if (v === 'email') return emailCount;
    return 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <AnimatedContent direction="up" distance={20} duration={0.5}>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">
            Scan History
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            All previous URL and email scans, sorted by newest first.
          </p>
        </div>
      </AnimatedContent>

      {/* Controls */}
      <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.05}>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Type filter tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg border border-border bg-card self-start">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                  filter === value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}
              >
                {label}
                {!isLoading && (
                  <span className={`ml-1.5 tabular-nums ${filter === value ? 'opacity-70' : 'opacity-40'}`}>
                    {countFor(value)}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by URL, subject, sender, or tag…"
              className="pl-9 font-mono bg-background border-border text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </AnimatedContent>

      {/* List */}
      <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.1}>
        {isLoading ? (
          <HistorySkeleton />
        ) : visible.length > 0 ? (
          <div className="space-y-3">
            {visible.map((entry, idx) => (
              <AnimatedContent
                key={entry.id}
                direction="up"
                distance={10}
                duration={0.35}
                delay={Math.min(idx * 0.03, 0.3)}
              >
                <HistoryCard entry={entry} />
              </AnimatedContent>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
            <ShieldCheck className="h-10 w-10 mb-4 opacity-20" />
            <p className="font-mono text-sm">
              {search ? 'No scans match your search.' : 'No scans yet.'}
            </p>
          </div>
        )}
      </AnimatedContent>
    </div>
  );
}
