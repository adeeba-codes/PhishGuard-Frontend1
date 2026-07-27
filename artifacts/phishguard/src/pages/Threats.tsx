import { useState, memo } from 'react';
import { useGetThreats, useGetThreatSummary } from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, Search, Filter, AlertTriangle, Bug, Zap, Skull, Shield, Globe, Activity, WifiOff } from 'lucide-react';
import { Link } from 'wouter';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';
import { AnimatedContent } from '@/components/reactbits/AnimatedContent';
import { useTheme } from '@/contexts/ThemeContext';

// ── World map GeoJSON ─────────────────────────────────────────────────────────
const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// ── Map component ─────────────────────────────────────────────────────────────
const ThreatMap = memo(function ThreatMap() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  // Theme-aware colors
  const bg         = isDark ? '#04060d'   : '#f8fafc';
  const geoFill    = isDark ? '#0f1623'   : '#dde6f0';
  const geoHover   = isDark ? '#1a2840'   : '#c5d4e4';
  const geoStroke  = isDark ? '#1a2840'   : '#a0b4c8';
  const borderCls  = isDark ? 'border-white/8'   : 'border-border';
  const headerText = isDark ? 'text-white/70'     : 'text-foreground/70';
  const subText    = isDark ? 'text-white/30'     : 'text-foreground/30';

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border ${borderCls}`}
      style={{ backgroundColor: bg }}
    >
      {/* Header */}
      <div className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b ${borderCls}`}>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary shrink-0" />
          <span className={`text-xs font-mono ${headerText} uppercase tracking-widest`}>
            Global Cyber Threat Map
          </span>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-mono ${subText}`}>
          <WifiOff className="h-3 w-3" />
          No live feed connected
        </div>
      </div>

      {/* Map */}
      <div className="relative" style={{ height: 300 }}>
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 120, center: [10, 20] }}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup zoom={1} minZoom={0.8} maxZoom={4}>
            <Geographies geography={GEO_URL}>
              {({ geographies }: { geographies: any[] }) =>
                geographies.map((geo: any) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={geoFill}
                    stroke={geoStroke}
                    strokeWidth={0.4}
                    style={{
                      default: { outline: 'none' },
                      hover:   { fill: geoHover, outline: 'none' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* No live data overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className={`flex flex-col items-center gap-2 px-4 py-3 rounded-xl border backdrop-blur-sm ${
            isDark
              ? 'bg-black/60 border-white/10 text-white/50'
              : 'bg-white/80 border-border text-foreground/50'
          }`}>
            <WifiOff className="h-5 w-5" />
            <p className="text-xs font-mono text-center leading-snug">
              No live threat data available.<br />
              Connect a real-time threat feed to see attack markers.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={`flex items-center px-5 py-2.5 border-t ${borderCls}`}>
        <span className={`text-[10px] font-mono ${subText}`}>
          Scroll / pinch to zoom · No real-time data is currently connected
        </span>
      </div>
    </div>
  );
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function getSeverityColor(severity: string) {
  switch (severity) {
    case 'critical': return 'text-red-400 border-red-500/30 bg-red-500/8';
    case 'high':     return 'text-amber-400 border-amber-500/30 bg-amber-500/8';
    case 'medium':   return 'text-blue-400 border-blue-500/30 bg-blue-500/8';
    case 'low':      return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/8';
    default:         return 'text-muted-foreground border-border bg-muted/50';
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case 'phishing':   return <ShieldAlert className="h-4 w-4" />;
    case 'malware':    return <Bug className="h-4 w-4" />;
    case 'ransomware': return <Skull className="h-4 w-4" />;
    case 'scam':       return <AlertTriangle className="h-4 w-4" />;
    case 'botnet':     return <Zap className="h-4 w-4" />;
    default:           return <Shield className="h-4 w-4" />;
  }
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Threats() {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const { data: threats, isLoading } = useGetThreats({
    severity: severityFilter !== 'all' ? (severityFilter as any) : undefined,
  });

  const { data: summary, isLoading: summaryLoading } = useGetThreatSummary();

  const filteredThreats = threats?.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      (t.ioc ?? '').toLowerCase().includes(q)
    );
  });

  // ── Stat card ─────────────────────────────────────────────────────────────
  const StatCard = ({ label, value, colorClass }: { label: string; value: number | undefined; colorClass: string }) => (
    <SpotlightCard
      className="rounded-xl border border-border bg-card p-5"
      spotlightColor="rgba(16,185,129,0.08)"
    >
      <p className="text-xs font-mono text-muted-foreground mb-2 uppercase tracking-wider">{label}</p>
      {summaryLoading ? (
        <div className="h-7 w-16 bg-muted animate-pulse rounded" />
      ) : (
        <p className={`text-2xl font-bold font-mono ${colorClass}`}>{value ?? 0}</p>
      )}
    </SpotlightCard>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <AnimatedContent direction="up" distance={20} duration={0.5}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">Threat Intelligence</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live feed of active campaigns, zero-day indicators, and global threat intelligence.
          </p>
        </div>
      </AnimatedContent>

      {/* World map */}
      <AnimatedContent direction="up" distance={24} duration={0.6} delay={0.05}>
        <ThreatMap />
      </AnimatedContent>

      {/* Stats */}
      <AnimatedContent direction="up" distance={20} duration={0.5} delay={0.1}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Tracked"   value={summary?.total}    colorClass="text-foreground" />
          <StatCard label="Critical"        value={summary?.critical} colorClass="text-red-400"    />
          <StatCard label="High Severity"   value={summary?.high}     colorClass="text-amber-400"  />
          <StatCard label="Medium Severity" value={summary?.medium}   colorClass="text-blue-400"   />
        </div>
      </AnimatedContent>

      {/* Filters */}
      <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.15}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, IOC, or description…"
              className="pl-9 font-mono bg-background border-border text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[180px] font-mono bg-background border-border text-sm">
                <SelectValue placeholder="Severity" />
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
      </AnimatedContent>

      {/* Threat feed */}
      <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.2}>
        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-mono font-medium uppercase tracking-wider text-muted-foreground">
              Live Threat Feed
            </h2>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-card rounded-xl border border-border" />
            ))}
          </div>
        ) : filteredThreats && filteredThreats.length > 0 ? (
          <div className="space-y-3">
            {filteredThreats.map((threat, idx) => (
              <AnimatedContent key={threat.id} direction="up" distance={12} duration={0.4} delay={idx * 0.04}>
                <Link href={`/threats/${threat.id}`}>
                  <SpotlightCard
                    className="rounded-xl border border-border bg-card hover:border-primary/40 transition-colors cursor-pointer group"
                    spotlightColor="rgba(16,185,129,0.08)"
                  >
                    <div className="p-5">
                      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-secondary text-secondary-foreground shrink-0">
                            {getTypeIcon(threat.type)}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm group-hover:text-primary transition-colors font-mono">
                              {threat.name}
                            </h3>
                            <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-0.5">
                              {threat.type}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`font-mono uppercase text-[10px] tracking-widest shrink-0 ${getSeverityColor(threat.severity)}`}
                        >
                          {threat.severity}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                        {threat.description}
                      </p>

                      <div className="flex flex-wrap gap-2 items-center text-[10px] font-mono">
                        {threat.ioc && (
                          <span className="px-2 py-0.5 bg-secondary rounded border border-border text-foreground/70">
                            IOC: {threat.ioc}
                          </span>
                        )}
                        {threat.tags?.map((tag) => (
                          <span key={tag} className="text-muted-foreground/60">#{tag}</span>
                        ))}
                        <span className="ml-auto text-muted-foreground/40">
                          {new Date(threat.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              </AnimatedContent>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">
            <Shield className="h-10 w-10 mb-4 opacity-20" />
            <p className="font-mono text-sm">No threats found matching your criteria.</p>
          </div>
        )}
      </AnimatedContent>
    </div>
  );
}
