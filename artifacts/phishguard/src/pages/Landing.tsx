import { useState, useRef, useEffect } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  ShieldAlert, Search, Mail, BarChart2, Lock, Clock, Globe, Crosshair, Radar,
  ChevronRight, ExternalLink, Github, FileText, BookOpen, Info, Shield,
  AlertTriangle, ShieldCheck, CheckCircle, Zap, Eye, Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import LetterGlitch from '@/components/LetterGlitch';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';
import { MagicBento, type BentoItem } from '@/components/reactbits/MagicBento';
import { AnimatedContent } from '@/components/reactbits/AnimatedContent';
import { LightPillar } from '@/components/reactbits/LightPillar';
import { Aurora } from '@/components/reactbits/Aurora';

// ── Types ────────────────────────────────────────────────────────────────────
interface ScanResult {
  id: string;
  url: string;
  threat: string;
  score: number;
  details?: string | null;
  categories?: string[];
  createdAt: string;
}

// ── Feature bento items ──────────────────────────────────────────────────────
const BENTO_ITEMS: BentoItem[] = [
  {
    icon: <Crosshair className="h-6 w-6 text-emerald-400" />,
    title: 'AI URL Scanner',
    description: 'Scan suspicious URLs in real time with heuristic-based threat scoring and domain reputation analysis.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
  {
    icon: <Mail className="h-6 w-6 text-emerald-400" />,
    title: 'Email Threat Detection',
    description: 'Detect phishing emails, spoofed senders, and malicious payloads before they reach your inbox.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
  {
    icon: <Globe className="h-6 w-6 text-emerald-400" />,
    title: 'Threat Intelligence',
    description: 'Access live threat feeds, IOC reports, and global cyber-attack insights updated in real time.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
  {
    icon: <BarChart2 className="h-6 w-6 text-emerald-400" />,
    title: 'Real-Time Analytics',
    description: 'Monitor threat trends, scan statistics, and risk scores across your organisation with interactive charts.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
  {
    icon: <Lock className="h-6 w-6 text-emerald-400" />,
    title: 'Secure Authentication',
    description: 'Enterprise-grade account management backed by Supabase email and password authentication.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
  {
    icon: <Clock className="h-6 w-6 text-emerald-400" />,
    title: 'Scan History',
    description: 'Review, filter, and export all previous URL and email scans from a centralised audit log.',
    spotlightColor: 'rgba(16,185,129,0.14)',
  },
];

// ── About features list ──────────────────────────────────────────────────────
const ABOUT_FEATURES = [
  { icon: <Zap className="h-4 w-4 text-emerald-400" />, text: 'AI-powered phishing detection.' },
  { icon: <Lock className="h-4 w-4 text-emerald-400" />, text: 'Privacy-first architecture.' },
  { icon: <Globe className="h-4 w-4 text-emerald-400" />, text: 'Real-time threat intelligence.' },
  { icon: <Shield className="h-4 w-4 text-emerald-400" />, text: 'Enterprise-grade security.' },
  { icon: <Eye className="h-4 w-4 text-emerald-400" />, text: 'Modern and intuitive cybersecurity dashboard.' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function getThreatColor(threat: string) {
  switch (threat) {
    case 'safe': return { badge: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10', bar: 'bg-emerald-500' };
    case 'suspicious': return { badge: 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10', bar: 'bg-yellow-500' };
    case 'phishing':
    case 'malicious': return { badge: 'text-red-400 border-red-500/40 bg-red-500/10', bar: 'bg-red-500' };
    case 'invalid_input': return { badge: 'text-white/40 border-white/20 bg-white/5', bar: 'bg-white/20' };
    default: return { badge: 'text-white/40 border-white/20 bg-white/5', bar: 'bg-white/20' };
  }
}

function getThreatLabel(threat: string) {
  const m: Record<string, string> = {
    safe: 'SAFE', suspicious: 'SUSPICIOUS', phishing: 'PHISHING',
    malicious: 'MALICIOUS', invalid_input: 'INVALID INPUT', unable_to_analyze: 'UNABLE TO ANALYZE',
  };
  return m[threat] ?? threat.toUpperCase();
}

function getThreatIcon(threat: string) {
  switch (threat) {
    case 'safe': return <ShieldCheck className="h-5 w-5 text-emerald-400" />;
    case 'suspicious': return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
    case 'phishing':
    case 'malicious': return <Shield className="h-5 w-5 text-red-400" />;
    default: return <Search className="h-5 w-5 text-white/40" />;
  }
}

// ── Cyber Shield Illustration ────────────────────────────────────────────────
function CyberShieldIllustration() {
  return (
    <div className="relative w-72 h-72 lg:w-[360px] lg:h-[360px] select-none" aria-hidden="true">
      {/* Glow backdrop */}
      <div className="absolute inset-0 rounded-full bg-emerald-500/5 blur-3xl scale-125" />

      {/* Outer orbit ring */}
      <div
        className="absolute inset-0 rounded-full border border-emerald-500/12"
        style={{ animation: 'spin 24s linear infinite' }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.9)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)]" />
      </div>

      {/* Middle orbit ring */}
      <div
        className="absolute inset-[44px] rounded-full border border-emerald-500/18"
        style={{ animation: 'spin 16s linear infinite reverse' }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_7px_rgba(250,204,21,0.8)]" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full bg-red-400 shadow-[0_0_7px_rgba(248,113,113,0.8)]" />
      </div>

      {/* Inner orbit ring */}
      <div
        className="absolute inset-[88px] rounded-full border border-emerald-500/25"
        style={{ animation: 'spin 9s linear infinite' }}
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
      </div>

      {/* Scanning sweep line */}
      <div className="absolute inset-0 rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"
          animate={{ top: ['8%', '92%', '8%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Central shield */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-500/25 rounded-full blur-2xl scale-[2]" />
          <ShieldAlert className="relative h-20 w-20 lg:h-24 lg:w-24 text-emerald-400 drop-shadow-[0_0_28px_rgba(16,185,129,0.7)]" />
        </div>
      </div>

      {/* Floating status labels */}
      <motion.div
        className="absolute top-6 right-2 text-[10px] font-mono text-red-400 bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-md whitespace-nowrap"
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, times: [0, 0.15, 0.8, 1], repeatDelay: 3.5 }}
      >
        ⚠ THREAT DETECTED
      </motion.div>

      <motion.div
        className="absolute bottom-10 left-0 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-md whitespace-nowrap"
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, times: [0, 0.15, 0.8, 1], repeatDelay: 4, delay: 2 }}
      >
        ✓ NEUTRALIZED
      </motion.div>

      <motion.div
        className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1 text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded-md whitespace-nowrap"
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, times: [0, 0.15, 0.8, 1], repeatDelay: 5, delay: 4 }}
      >
        AI ANALYZING…
      </motion.div>

      {/* Corner score badge */}
      <div className="absolute bottom-4 right-4 text-[10px] font-mono text-emerald-400 bg-black/60 border border-emerald-500/20 px-2 py-1 rounded-md">
        <div className="text-white/40 text-[9px] uppercase tracking-wider mb-0.5">Threat Score</div>
        <div className="font-bold">87 / 100</div>
      </div>
    </div>
  );
}

// ── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-white/10 bg-black/80 backdrop-blur-lg' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-emerald-400" />
          <span className="font-bold tracking-widest uppercase font-mono text-white">PhishGuard</span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {[
            { label: 'Features', id: 'features' },
            { label: 'Scanner', id: 'scanner-demo' },
            { label: 'Dashboard', id: 'dashboard-preview' },
            { label: 'About', id: 'about' },
          ].map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors font-mono rounded-lg hover:bg-white/5"
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/5 font-mono">
              Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="sm" className="font-mono bg-emerald-500 hover:bg-emerald-400 text-black font-bold">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

// ── Live Scanner Demo ─────────────────────────────────────────────────────────
function ScannerDemo() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setResult(null);
    setError('');

    let target = url.trim();
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;

    try {
      const res = await fetch('/api/scan/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      if (!res.ok) throw new Error('Scan failed');
      const data: ScanResult = await res.json();
      setResult(data);
    } catch {
      setError('Scan request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const colors = result ? getThreatColor(result.threat) : null;

  return (
    <SpotlightCard
      className="rounded-2xl border border-white/10 bg-white/5 p-8 md:p-10"
      spotlightColor="rgba(16,185,129,0.1)"
    >
      <form onSubmit={handleScan} className="space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://suspicious-domain.com"
              className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-white/30 font-mono text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
              disabled={loading}
            />
          </div>
          <Button
            type="submit"
            disabled={!url.trim() || loading}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold px-6 shrink-0"
          >
            {loading ? (
              <div className="h-4 w-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </form>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      {result && colors && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-6 space-y-4"
        >
          {/* Verdict row */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-black/30 border border-white/8">
            <div className={`flex items-center justify-center h-12 w-12 rounded-xl border ${colors.badge} shrink-0`}>
              {getThreatIcon(result.threat)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <span className={`text-xs px-2.5 py-1 rounded-full border font-mono font-semibold tracking-widest ${colors.badge}`}>
                  {getThreatLabel(result.threat)}
                </span>
              </div>
              <p className="text-xs text-white/40 font-mono truncate">{result.url}</p>
            </div>
          </div>

          {/* Risk score bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-white/50">
              <span>Risk Score</span>
              <span className="text-white font-bold">{result.score} / 100</span>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${colors.bar}`}
                initial={{ width: 0 }}
                animate={{ width: `${result.score}%` }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              />
            </div>
          </div>

          {/* Analysis */}
          {result.details && (
            <p className="text-xs text-white/50 font-mono leading-relaxed bg-black/20 rounded-xl p-4 border border-white/5">
              {result.details}
            </p>
          )}

          {/* Red flags */}
          {result.categories && result.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {result.categories.map((cat) => (
                <span
                  key={cat}
                  className="text-xs px-2.5 py-1 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 font-mono uppercase tracking-wider"
                >
                  {cat.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
          )}

          {/* Full report link */}
          <Link href={`/scan/url/${result.id}`}>
            <Button
              variant="outline"
              size="sm"
              className="w-full font-mono text-xs border-white/10 text-white/60 hover:text-white hover:border-emerald-500/30 hover:bg-emerald-500/5"
            >
              View Full Report <ChevronRight className="h-3 w-3 ml-2" />
            </Button>
          </Link>
        </motion.div>
      )}
    </SpotlightCard>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden selection:bg-emerald-500/20">
      <Navbar />

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* LetterGlitch background — opacity reduced for readability */}
        <div className="absolute inset-0 z-0 opacity-[0.22]">
          <LetterGlitch
            glitchColors={['#10b981', '#059669', '#34d399', '#6ee7b7']}
            glitchSpeed={50}
            centerVignette={false}
            outerVignette={false}
          />
        </div>

        {/* Dark gradient overlay — ensures text readability */}
        <div className="absolute inset-0 z-[1] pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/65 to-black/90" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_60%_50%,rgba(0,0,0,0.15)_0%,rgba(0,0,0,0.55)_100%)]" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-24 pb-20 lg:pt-32 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* ── Left: Hero content ── */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center lg:items-start text-center lg:text-left"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live AI Phishing Protection
              </div>

              {/* Heading */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.18] mb-5 max-w-xl">
                Detect Phishing
                <br />
                Before It Becomes
                <br />
                <span className="text-emerald-400 font-mono">A Threat.</span>
              </h1>

              {/* Subheading */}
              <p className="text-sm md:text-base text-white/55 mb-8 max-w-lg font-mono leading-relaxed">
                AI-powered phishing detection and threat intelligence platform for individuals,
                businesses, and security teams. Detect malicious URLs, phishing emails, and
                cyber threats in real time.
              </p>

              {/* CTAs — row on sm+, stacked on mobile */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10 w-full sm:w-auto">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="h-11 px-8 bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold w-full sm:w-auto"
                  >
                    Start Scanning
                  </Button>
                </Link>
                <button
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  className="h-11 px-8 border border-white/20 text-white hover:bg-white/5 font-mono text-sm rounded-lg transition-colors w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  Learn More <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 sm:gap-10 pt-6 border-t border-white/8 w-full sm:w-auto justify-center lg:justify-start">
                {[
                  { value: '99.8%', label: 'Detection Accuracy' },
                  { value: '24/7', label: 'Threat Monitoring' },
                  { value: 'Real-Time', label: 'Threat Intelligence' },
                ].map(({ value, label }) => (
                  <div key={label} className="text-center lg:text-left">
                    <div className="text-base font-medium font-mono text-emerald-400">{value}</div>
                    <div className="text-xs text-white/40 font-mono mt-0.5 whitespace-nowrap">{label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ── Right: Cybersecurity illustration (desktop only) ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.25 }}
              className="hidden lg:flex items-center justify-center"
            >
              <CyberShieldIllustration />
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10">
          <div className="w-px h-10 bg-gradient-to-b from-emerald-400/60 to-transparent mx-auto" />
        </div>
      </section>

      {/* ── FEATURES (MagicBento) ─────────────────────────────────────── */}
      <section id="features" className="py-28 bg-black border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedContent direction="up" distance={32} duration={0.6} className="text-center mb-16">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              Capabilities
            </p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Everything You Need To Stay Protected
            </h2>
            <p className="text-white/50 mt-4 max-w-xl mx-auto font-mono text-sm leading-relaxed">
              Advanced phishing detection and cybersecurity tools built to keep individuals
              and security teams protected.
            </p>
          </AnimatedContent>

          <AnimatedContent direction="up" distance={24} duration={0.7} delay={0.15}>
            <MagicBento items={BENTO_ITEMS} />
          </AnimatedContent>
        </div>
      </section>

      {/* ── LIVE SCANNER DEMO ─────────────────────────────────────────── */}
      <section id="scanner-demo" className="py-28 bg-black border-t border-white/8">
        <div className="max-w-5xl mx-auto px-6">
          <AnimatedContent direction="up" distance={32} duration={0.6} className="text-center mb-12">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              Live Scanner
            </p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Scan Any Link Instantly
            </h2>
            <p className="text-white/50 mt-4 max-w-xl mx-auto font-mono text-sm leading-relaxed">
              Paste a suspicious URL and receive an AI-powered phishing analysis report in seconds.
            </p>
          </AnimatedContent>

          <AnimatedContent direction="up" distance={24} duration={0.7} delay={0.1}>
            <ScannerDemo />
          </AnimatedContent>

          {/* Feature pills */}
          <AnimatedContent direction="up" distance={16} duration={0.6} delay={0.25} className="mt-8">
            <div className="flex flex-wrap justify-center gap-3">
              {['Threat Score', 'Risk Level', 'AI Analysis', 'Detection Results', 'Full Report'].map((label) => (
                <span
                  key={label}
                  className="text-xs px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-white/50 font-mono"
                >
                  {label}
                </span>
              ))}
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* ── DASHBOARD PREVIEW (LightPillar) ──────────────────────────── */}
      <section id="dashboard-preview" className="py-28 border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedContent direction="up" distance={32} duration={0.6} className="text-center mb-16">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              Dashboard Preview
            </p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Real-Time Protection Dashboard
            </h2>
            <p className="text-white/50 mt-4 max-w-xl mx-auto font-mono text-sm leading-relaxed">
              Monitor phishing threats, scan activity, analytics, and threat intelligence from
              a single dashboard.
            </p>
          </AnimatedContent>

          <AnimatedContent direction="up" distance={24} duration={0.8} delay={0.1}>
            <LightPillar className="rounded-2xl border border-white/10 bg-[#080808] min-h-[340px]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8">
                {[
                  { label: 'Total Scans', value: '—', icon: <BarChart2 className="h-5 w-5 text-emerald-400" />, sub: 'From your history' },
                  { label: 'Threats Detected', value: '—', icon: <AlertTriangle className="h-5 w-5 text-red-400" />, sub: 'Phishing & malicious' },
                  { label: 'Safe Rate', value: '—', icon: <ShieldCheck className="h-5 w-5 text-emerald-400" />, sub: 'Of all scans' },
                  { label: 'High-Risk Findings', value: '—', icon: <Shield className="h-5 w-5 text-yellow-400" />, sub: 'Score ≥ 70' },
                ].map(({ label, value, icon, sub }) => (
                  <SpotlightCard
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/5 p-5"
                    spotlightColor="rgba(16,185,129,0.1)"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-white/40 font-mono">{label}</span>
                      {icon}
                    </div>
                    <div className="text-2xl font-bold font-mono text-white/30">{value}</div>
                    <p className="text-xs text-white/25 font-mono mt-1">{sub}</p>
                  </SpotlightCard>
                ))}
              </div>

              <div className="px-8 pb-8">
                <div className="rounded-xl border border-white/8 bg-white/3 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-white/40 font-mono uppercase tracking-wider">Recent Scan Activity</span>
                  </div>
                  <div className="flex flex-col items-center justify-center py-6 gap-2 text-center">
                    <Search className="h-8 w-8 text-white/15" />
                    <p className="text-xs text-white/30 font-mono">Sign in to see your scan history and live statistics.</p>
                    <Link href="/login">
                      <Button size="sm" variant="outline" className="mt-2 font-mono text-xs border-white/10 text-white/40 hover:text-white hover:border-emerald-500/30">
                        Sign In <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </LightPillar>
          </AnimatedContent>

          <AnimatedContent direction="up" distance={16} duration={0.5} delay={0.3} className="mt-6 text-center">
            <Link href="/login">
              <Button
                variant="outline"
                className="font-mono border-white/10 text-white/60 hover:text-white hover:border-emerald-500/30 hover:bg-emerald-500/5"
              >
                Open Dashboard <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </AnimatedContent>
        </div>
      </section>

      {/* ── THREAT INTELLIGENCE (SpotlightCards) ─────────────────────── */}
      <section className="py-28 border-t border-white/8 bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedContent direction="up" distance={32} duration={0.6} className="text-center mb-16">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              Threat Intelligence
            </p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Global Threat Intelligence
            </h2>
            <p className="text-white/50 mt-4 max-w-xl mx-auto font-mono text-sm leading-relaxed">
              Stay informed about the latest phishing campaigns, malicious domains, and cyber
              threats happening across the globe.
            </p>
          </AnimatedContent>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <Globe className="h-6 w-6 text-emerald-400" />,
                title: 'Interactive Threat Map',
                description: 'Visualise active phishing campaigns and attack origins on a live global map.',
              },
              {
                icon: <BarChart2 className="h-6 w-6 text-emerald-400" />,
                title: 'Global Threat Statistics',
                description: 'Track threat volumes, top attack vectors, and regional risk scores updated in real time.',
              },
              {
                icon: <Radar className="h-6 w-6 text-emerald-400" />,
                title: 'Live Threat Feed',
                description: 'Consume a continuous stream of IOCs, threat signatures, and active campaign indicators.',
              },
              {
                icon: <FileText className="h-6 w-6 text-emerald-400" />,
                title: 'Recent Threat Reports',
                description: 'Browse structured threat intelligence reports for the latest phishing campaigns.',
              },
              {
                icon: <Zap className="h-6 w-6 text-emerald-400" />,
                title: 'AI Insights',
                description: 'Machine-learning pattern recognition surfaces novel attack vectors before they spread.',
              },
              {
                icon: <Users className="h-6 w-6 text-emerald-400" />,
                title: 'Community Intelligence',
                description: 'Crowdsourced threat data from thousands of security operators worldwide.',
              },
            ].map((card, i) => (
              <AnimatedContent key={i} direction="up" distance={24} duration={0.6} delay={i * 0.07}>
                <SpotlightCard
                  className="rounded-xl border border-white/10 bg-white/5 p-6 h-full"
                  spotlightColor="rgba(16,185,129,0.12)"
                >
                  <div className="h-10 w-10 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center mb-4">
                    {card.icon}
                  </div>
                  <h3 className="font-bold font-mono mb-2">{card.title}</h3>
                  <p className="text-sm text-white/50 leading-relaxed">{card.description}</p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ──────────────────────────────────────────────────────── */}
      <section id="about" className="py-28 border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <AnimatedContent direction="left" distance={40} duration={0.7}>
              <div className="space-y-6">
                <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest">
                  About PhishGuard
                </p>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
                  Why Choose PhishGuard?
                </h2>
                <p className="text-white/55 font-mono text-sm leading-relaxed">
                  PhishGuard combines AI-powered threat analysis and real-time intelligence to detect
                  phishing attacks before they compromise sensitive information.
                </p>
                <ul className="space-y-3">
                  {ABOUT_FEATURES.map(({ icon, text }) => (
                    <li key={text} className="flex items-center gap-3 text-sm font-mono text-white/70">
                      <span className="shrink-0">{icon}</span>
                      {text}
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button className="mt-2 font-mono bg-emerald-500 hover:bg-emerald-400 text-black font-bold">
                    Get Started Free
                  </Button>
                </Link>
              </div>
            </AnimatedContent>

            <AnimatedContent direction="right" distance={40} duration={0.7} delay={0.1}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'URLs Analyzed', value: 'Unlimited', icon: <ExternalLink className="h-5 w-5 text-emerald-400" /> },
                  { label: 'Response Time', value: '< 2s', icon: <Zap className="h-5 w-5 text-emerald-400" /> },
                  { label: 'Threat Database', value: 'Live', icon: <Globe className="h-5 w-5 text-emerald-400" /> },
                  { label: 'Uptime SLA', value: '99.9%', icon: <CheckCircle className="h-5 w-5 text-emerald-400" /> },
                ].map(({ label, value, icon }) => (
                  <SpotlightCard
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/5 p-5"
                    spotlightColor="rgba(16,185,129,0.12)"
                  >
                    <div className="flex items-center gap-2 mb-2">{icon}</div>
                    <div className="text-xl font-bold font-mono text-emerald-400">{value}</div>
                    <div className="text-xs text-white/40 font-mono mt-0.5">{label}</div>
                  </SpotlightCard>
                ))}
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* ── AUTH / CTA SECTION ─────────────────────────────────────────── */}
      <section className="py-28 border-t border-white/8 bg-black">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <AnimatedContent direction="up" distance={32} duration={0.7}>
            <div className="inline-flex items-center gap-2 border border-emerald-500/30 bg-emerald-500/8 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider mb-8">
              Secure & Simple Authentication
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-5">
              Ready To Protect Yourself?
            </h2>
            <p className="text-white/50 font-mono text-sm leading-relaxed mb-10 max-w-lg mx-auto">
              Join PhishGuard and take control of your cybersecurity with real-time phishing detection
              and intelligent threat monitoring. Create your account using Supabase email and password
              authentication.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="font-mono bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-base px-8 h-12 w-full sm:w-auto"
                >
                  Get Started Now
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="font-mono border-white/15 text-white/70 hover:text-white hover:bg-white/5 text-base px-8 h-12 w-full sm:w-auto"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* ── FOOTER (Aurora) ───────────────────────────────────────────── */}
      <Aurora
        colorStops={['#10b98150', '#05966930', '#6ee7b720']}
        amplitude={0.7}
        blend={0.6}
        speed={0.6}
        className="border-t border-white/8"
      >
        <footer className="py-16">
          <div className="max-w-7xl mx-auto px-6">
            {/* Logo row */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-emerald-400" />
                <span className="font-bold tracking-widest uppercase font-mono text-white">PhishGuard</span>
              </div>
              <div className="flex flex-wrap gap-6 text-sm font-mono text-white/40">
                <a href="https://github.com" className="hover:text-white transition-colors flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" /> GitHub
                </a>
                <a href="#" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> Documentation
                </a>
                <a href="#" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <FileText className="h-4 w-4" /> API Reference
                </a>
                <a href="#about" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Info className="h-4 w-4" /> About Us
                </a>
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
                <a href="#" className="hover:text-white transition-colors">Contact</a>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-white/8 mb-6" />

            {/* Bottom row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-white/25">
              <p>© {new Date().getFullYear()} PhishGuard Security. For operator use only.</p>
              <p>Built with AI-powered threat intelligence.</p>
            </div>
          </div>
        </footer>
      </Aurora>
    </div>
  );
}
