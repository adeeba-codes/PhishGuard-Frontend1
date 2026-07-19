import LetterGlitch from '@/components/LetterGlitch';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { ShieldAlert, Crosshair, Radar, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 font-sans flex flex-col">
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-primary" />
            <span className="font-bold tracking-widest uppercase font-mono">PhishGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:text-primary hover:bg-white/5 font-mono">Log In</Button>
            </Link>
            <Link href="/signup">
              <Button className="font-mono bg-primary text-primary-foreground hover:bg-primary/90">Get Access</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col justify-center items-center overflow-hidden pt-16">
        <div className="absolute inset-0 z-0">
          <LetterGlitch 
            glitchColors={['#10b981', '#059669', '#34d399', '#ffffff']} 
            glitchSpeed={40}
            centerVignette={true}
            outerVignette={true}
          />
        </div>
        
        <div className="relative z-10 text-center max-w-4xl px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-block border border-primary/30 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider mb-6">
              Precision Intelligence
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Surgical precision for <br />
              <span className="text-primary font-mono inline-block mt-2">Threat Detection</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto font-mono">
              Advanced heuristics and live environment detonation for identifying phishing kits, malicious payloads, and sophisticated attacks before they breach your perimeter.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="h-14 px-8 text-lg bg-primary hover:bg-primary/80 text-black font-mono w-full sm:w-auto">
                  Deploy PhishGuard
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/20 text-white hover:bg-white/5 font-mono w-full sm:w-auto">
                View Capabilities <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </div>
        
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-white/30 z-10">
          <div className="w-1 h-8 rounded-full bg-gradient-to-b from-primary/50 to-transparent mx-auto" />
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-black border-t border-white/10 relative z-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 border border-white/10 bg-white/5 rounded-xl hover:border-primary/50 transition-colors">
              <Crosshair className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold mb-3 font-mono">URL Analysis</h3>
              <p className="text-gray-400 leading-relaxed">
                Deep-scan domains through our isolated headless browsers. We detect obfuscation techniques, credential harvesting forms, and malicious redirects instantly.
              </p>
            </div>
            <div className="p-8 border border-white/10 bg-white/5 rounded-xl hover:border-primary/50 transition-colors">
              <Radar className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold mb-3 font-mono">Email Payload Detonation</h3>
              <p className="text-gray-400 leading-relaxed">
                Parse EML files and raw headers to identify spoofed senders, DKIM/SPF anomalies, and weaponized attachments before delivery.
              </p>
            </div>
            <div className="p-8 border border-white/10 bg-white/5 rounded-xl hover:border-primary/50 transition-colors">
              <ShieldAlert className="h-10 w-10 text-primary mb-6" />
              <h3 className="text-xl font-bold mb-3 font-mono">Global Threat Feed</h3>
              <p className="text-gray-400 leading-relaxed">
                Access a live stream of zero-day indicators of compromise (IOCs) cross-referenced against global security exchanges.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 text-center text-sm text-gray-600 font-mono border-t border-white/10 bg-black relative z-20">
        <p>© {new Date().getFullYear()} PhishGuard Security. For operator use only.</p>
      </footer>
    </div>
  );
}
