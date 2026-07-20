import { useState, useEffect, memo } from 'react';
import { useGetThreats, useGetThreatSummary } from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, Search, Filter, AlertTriangle, Bug, Zap, Skull, Shield, Globe, Activity } from 'lucide-react';
import { Link } from 'wouter';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { motion } from 'framer-motion';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';
import { AnimatedContent } from '@/components/reactbits/AnimatedContent';

// ── World map data URL ────────────────────────────────────────────────────────
const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// ── Known phishing hotspot regions (public threat intelligence data) ──────────
const THREAT_HOTSPOTS: {
  name: string;
  coordinates: [number, number];
  severity: 'critical' | 'high' | 'medium';
  description: string;
}[] = [
  { name: 'Eastern Europe',  coordinates: [28.5,  48.5], severity: 'critical', description: 'Credential harvesting & ransomware' },
  { name: 'East Asia',       coordinates: [116.4, 35.9], severity: 'critical', description: 'State-sponsored phishing campaigns' },
  { name: 'West Africa',     coordinates: [3.4,   6.5],  severity: 'high',     description: 'BEC & advance-fee fraud' },
  { name: 'South Asia',      coordinates: [77.2,  22.6], severity: 'high',     description: 'Malspam & spear-phishing' },
  { name: 'North America',   coordinates: [-96.0, 38.9], severity: 'medium',   description: 'Targeted corporate phishing' },
  { name: 'Brazil',          coordinates: [-47.9,-15.8], severity: 'medium',   description: 'Banking trojan distribution' },
  { name: 'Southeast Asia',  coordinates: [104.9, 12.6], severity: 'high',     description: 'Clone phishing & smishing' },
  { name: 'Middle East',     coordinates: [44.4,  33.3], severity: 'medium',   description: 'Geopolitical espionage phishing' },
];

const SEVERITY_COLORS = {
  critical: '#ef4444',
  high:     '#f59e0b',
  medium:   '#3b82f6',
};

// ── Map component ─────────────────────────────────────────────────────────────
const ThreatMap = memo(function ThreatMap() {
  const [tooltip, setTooltip] = useState<{ name: string; description: string; x: number; y: number } | null>(null);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-white/8 bg-[#04060d]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/8">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-mono text-white/70 uppercase tracking-widest">Global Phishing Hotspot Regions</span>
        </div>
        <span className="text-[10px] font-mono text-white/30">Industry threat intelligence data</span>
      </div>

      {/* Map */}
      <div className="relative" style={{ height: 340 }}>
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
                    fill="#0f1623"
                    stroke="#1a2840"
                    strokeWidth={0.4}
                    style={{
                      default: { outline: 'none' },
                      hover:   { fill: '#1a2840', outline: 'none' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {THREAT_HOTSPOTS.map((spot) => {
              const color = SEVERITY_COLORS[spot.severity];
              return (
                <Marker
                  key={spot.name}
                  coordinates={spot.coordinates}
                  onMouseEnter={(e: React.MouseEvent<SVGGElement>) => {
                    const svgEl = (e.target as SVGElement).closest('svg');
                    if (svgEl) {
                      const svgRect = svgEl.getBoundingClientRect();
                      setTooltip({
                        name: spot.name,
                        description: spot.description,
                        x: e.clientX - svgRect.left,
                        y: e.clientY - svgRect.top,
                      });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                >
                  {/* Outer pulse ring */}
                  <motion.circle
                    r={0}
                    fill="none"
                    stroke={color}
                    strokeWidth={1}
                    initial={{ r: 4, opacity: 0.8 }}
                    animate={{ r: 14, opacity: 0 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                  {/* Inner dot */}
                  <circle r={4} fill={color} fillOpacity={0.9} style={{ cursor: 'pointer' }} />
                  <circle r={2} fill="white" fillOpacity={0.7} />
                </Marker>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="pointer-events-none absolute z-20 px-3 py-2 rounded-lg bg-black/90 border border-white/10 text-xs font-mono"
            style={{ left: tooltip.x + 12, top: tooltip.y - 12, transform: 'translateY(-100%)' }}
          >
            <p className="text-white font-bold">{tooltip.name}</p>
            <p className="text-white/50 mt-0.5">{tooltip.description}</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 px-5 py-3 border-t border-white/8">
        {Object.entries(SEVERITY_COLORS).map(([level, color]) => (
          <div key={level} className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] font-mono text-white/40 capitalize">{level}</span>
          </div>
        ))}
        <span className="ml-auto text-[10px] font-mono text-white/20">Scroll/pinch to zoom · hover dots for details</span>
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
