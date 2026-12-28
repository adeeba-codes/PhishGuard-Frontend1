
import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  ShieldCheck,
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

// Backend URL
const RENDER_API =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'https://phishguard-backend-z9ce.onrender.com';

// Backend response type
interface BackendScan {
  id: string;
  input_type: string;
  input_preview: string;
  label: string;
  confidence: number;
  red_flags: string[];
  explanation: string;
  scanned_at: string;
}

// Types
type ThreatLevel = 'safe' | 'suspicious' | 'malicious' | 'phishing' | 'unknown';
type FilterType = 'all' | 'url' | 'email';

interface UrlEntry {
  kind: 'url';
  id: string;
  target: string;
  threat: ThreatLevel;
  score: number;
  categories?: string[];
  details?: string | null;
  createdAt: string;
}

interface EmailEntry {
  kind: 'email';
  id: string;
  target: string;
  sender?: string | null;
  threat: ThreatLevel;
  score: number;
  indicators?: string[];
  details?: string | null;
  createdAt: string;
}

type HistoryEntry = UrlEntry | EmailEntry;

// Threat styles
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

// Date formatting
function formatDate(iso: string) {
  const d = new Date(iso);

  return (
    d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) +
    ' · ' +
    d.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    })
  );
}

// History card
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
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-border bg-secondary text-muted-foreground uppercase tracking-wider">
                  {entry.kind === 'url' ? 'URL' : 'Email'}
                </span>

                {tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="text-[10px] font-mono text-muted-foreground/60"
                  >
                    #{tag}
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

          <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 shrink-0">
            <Badge
              variant="outline"
              className={`font-mono uppercase text-[10px] tracking-widest ${meta.badge}`}
            >
              {meta.label}
            </Badge>

            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full ${meta.bar}`}
                  style={{
                    width: `${Math.min(100, Math.max(0, entry.score))}%`,
                  }}
                />
              </div>

              <span className="text-[11px] font-mono text-muted-foreground tabular-nums w-8 text-right">
                {entry.score}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3 text-[10px] font-mono text-muted-foreground/50">
          <Clock className="h-3 w-3" />
          {formatDate(entry.createdAt)}
        </div>
      </div>
    </SpotlightCard>
  );
}

// Loading skeleton
function HistorySkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-28 rounded-xl border border-border bg-card"
        />
      ))}
    </div>
  );
}

// Filters
const FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'url', label: 'URL' },
  { value: 'email', label: 'Email' },
];

// Main page
export default function ScanHistory() {
  const { user } = useAuth();

  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [scans, setScans] = useState<BackendScan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch history from FastAPI / Supabase
  useEffect(() => {
    if (!user?.id) {
      setScans([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchHistory = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${RENDER_API}/history/${encodeURIComponent(user.id)}`
        );

        if (!response.ok) {
          throw new Error(`History request failed: ${response.status}`);
        }

        const data = await response.json();

        if (!cancelled) {
          setScans(Array.isArray(data.scans) ? data.scans : []);
        }
      } catch (err) {
        console.error('Failed to load scan history:', err);

        if (!cancelled) {
          setError('Unable to load scan history. Please try again.');
          setScans([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchHistory();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Convert backend data into UI entries
  const allEntries = useMemo<HistoryEntry[]>(() => {
    return scans
      .map((scan): HistoryEntry => {
        const kind =
          scan.input_type?.toLowerCase() === 'email' ? 'email' : 'url';

        const threatValue = scan.label?.toLowerCase();

        const threat: ThreatLevel = (
          ['safe', 'suspicious', 'malicious', 'phishing'].includes(threatValue)
            ? threatValue
            : 'unknown'
        ) as ThreatLevel;

        const common = {
          id: scan.id,
          threat,
          score: Math.round(Number(scan.confidence) * 100),
          details: scan.explanation,
          createdAt: scan.scanned_at,
        };

        if (kind === 'email') {
          return {
            ...common,
            kind: 'email',
            target: scan.input_preview || 'Email scan',
            indicators: scan.red_flags ?? [],
          };
        }

        return {
          ...common,
          kind: 'url',
          target: scan.input_preview || 'URL scan',
          categories: scan.red_flags ?? [],
        };
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [scans]);

  // Filter by type
  const typeFiltered = useMemo(
    () =>
      filter === 'all'
        ? allEntries
        : allEntries.filter((entry) => entry.kind === filter),
    [allEntries, filter]
  );

  // Search
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return typeFiltered;

    return typeFiltered.filter((entry) => {
      const base = entry.target.toLowerCase() + ' ' + entry.threat;

      const extra =
        entry.kind === 'url'
          ? (entry.categories ?? []).join(' ')
          : (entry.sender ?? '') +
            ' ' +
            (entry.indicators ?? []).join(' ');

      return (base + ' ' + extra).toLowerCase().includes(q);
    });
  }, [typeFiltered, search]);

  // Counts
  const urlCount = allEntries.filter(
    (entry) => entry.kind === 'url'
  ).length;

  const emailCount = allEntries.filter(
    (entry) => entry.kind === 'email'
  ).length;

  const countFor = (value: FilterType) => {
    if (value === 'all') return allEntries.length;
    if (value === 'url') return urlCount;
    return emailCount;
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
                  <span
                    className={`ml-1.5 tabular-nums ${
                      filter === value ? 'opacity-70' : 'opacity-40'
                    }`}
                  >
                    {countFor(value)}
                  </span>
                )}
              </button>
            ))}
          </div>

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

      {/* History list */}
      <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.1}>
        {isLoading ? (
          <HistorySkeleton />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
            <AlertTriangle className="h-10 w-10 mb-4 opacity-40" />
            <p className="font-mono text-sm">{error}</p>
          </div>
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
              {search
                ? 'No scans match your search.'
                : 'No scans yet.'}
            </p>
          </div>
        )}
      </AnimatedContent>
    </div>
  );
}
