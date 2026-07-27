import { memo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { Globe, Rss, WifiOff } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { AnimatedContent } from '@/components/reactbits/AnimatedContent';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';

// ── World map GeoJSON ─────────────────────────────────────────────────────────
const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// ── Map component ─────────────────────────────────────────────────────────────
const ThreatMap = memo(function ThreatMap() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const bg        = isDark ? '#04060d'  : '#f8fafc';
  const geoFill   = isDark ? '#0f1623'  : '#dde6f0';
  const geoHover  = isDark ? '#1a2840'  : '#c5d4e4';
  const geoStroke = isDark ? '#1a2840'  : '#a0b4c8';
  const border    = isDark ? 'border-white/8' : 'border-border';
  const headText  = isDark ? 'text-white/70'  : 'text-foreground/70';
  const subText   = isDark ? 'text-white/30'  : 'text-foreground/30';

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border ${border}`}
      style={{ backgroundColor: bg }}
    >
      {/* Header bar */}
      <div className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b ${border}`}>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary shrink-0" />
          <span className={`text-xs font-mono ${headText} uppercase tracking-widest`}>
            Global Cyber Threat Map
          </span>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-mono ${subText}`}>
          <WifiOff className="h-3 w-3" />
          No live feed connected
        </div>
      </div>

      {/* Map canvas */}
      <div className="relative" style={{ height: 320 }}>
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
      </div>

      {/* Footer bar */}
      <div className={`flex items-center px-5 py-2.5 border-t ${border}`}>
        <span className={`text-[10px] font-mono ${subText}`}>
          Scroll or pinch to zoom · No threat markers are shown until a live feed is connected
        </span>
      </div>
    </div>
  );
});

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Threats() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <AnimatedContent direction="up" distance={20} duration={0.5}>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">
            Threat Intelligence
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Real-time phishing campaigns, zero-day indicators, and global threat feeds.
          </p>
        </div>
      </AnimatedContent>

      {/* World map */}
      <AnimatedContent direction="up" distance={24} duration={0.6} delay={0.05}>
        <ThreatMap />
      </AnimatedContent>

      {/* Coming-soon panel */}
      <AnimatedContent direction="up" distance={20} duration={0.55} delay={0.1}>
        <SpotlightCard
          className="rounded-2xl border border-border bg-card"
          spotlightColor="rgba(16,185,129,0.07)"
        >
          <div className="flex flex-col items-center text-center gap-4 px-6 py-14 sm:py-20">
            {/* Icon */}
            <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
              <Rss className="h-6 w-6" />
            </div>

            {/* Heading */}
            <div className="space-y-2 max-w-md">
              <h2 className="text-lg sm:text-xl font-bold font-mono tracking-tight">
                Live Threat Intelligence integration coming soon.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This page will display live phishing campaigns, malicious URL feeds, and
                global cyber threat indicators once an external threat intelligence provider
                is configured. The world map above will update in real time with geolocated
                attack markers as data becomes available.
              </p>
            </div>

            {/* Status badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-muted text-[11px] font-mono text-muted-foreground uppercase tracking-widest">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Provider not yet configured
            </span>
          </div>
        </SpotlightCard>
      </AnimatedContent>
    </div>
  );
}
