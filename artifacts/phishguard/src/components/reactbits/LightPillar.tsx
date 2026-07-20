import { motion } from 'framer-motion';

interface PillarConfig {
  color: string;
  height: string;  // e.g. "60%"
  left: string;    // e.g. "20%"
  delay: number;
  duration: number;
  width?: string;
}

interface LightPillarProps {
  pillars?: PillarConfig[];
  className?: string;
  children?: React.ReactNode;
}

const DEFAULT_PILLARS: PillarConfig[] = [
  { color: '#10b981', height: '55%', left: '8%',  delay: 0,    duration: 3.2, width: '1px' },
  { color: '#059669', height: '80%', left: '22%', delay: 0.4,  duration: 4.0, width: '2px' },
  { color: '#34d399', height: '40%', left: '38%', delay: 0.8,  duration: 2.8, width: '1px' },
  { color: '#10b981', height: '70%', left: '52%', delay: 0.2,  duration: 3.6, width: '2px' },
  { color: '#6ee7b7', height: '50%', left: '65%', delay: 1.0,  duration: 3.0, width: '1px' },
  { color: '#059669', height: '90%', left: '78%', delay: 0.6,  duration: 4.4, width: '2px' },
  { color: '#10b981', height: '45%', left: '90%', delay: 0.3,  duration: 2.6, width: '1px' },
];

export function LightPillar({ pillars = DEFAULT_PILLARS, className = '', children }: LightPillarProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Pillars layer */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {pillars.map((p, i) => (
          <motion.div
            key={i}
            className="absolute bottom-0"
            style={{ left: p.left, width: p.width ?? '1px' }}
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: [0, p.height, p.height, 0],
              opacity: [0, 0.8, 0.6, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              repeatDelay: Math.random() * 2 + 1,
              ease: 'easeInOut',
            }}
          >
            {/* Main beam */}
            <div
              className="w-full h-full"
              style={{
                background: `linear-gradient(to top, ${p.color}cc, ${p.color}44, transparent)`,
              }}
            />
            {/* Bloom at base */}
            <div
              className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full blur-md"
              style={{
                width: '12px',
                height: '6px',
                backgroundColor: p.color,
                opacity: 0.8,
              }}
            />
          </motion.div>
        ))}

        {/* Floor glow line */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{
            background: 'linear-gradient(to right, transparent, rgba(16,185,129,0.4) 30%, rgba(16,185,129,0.6) 50%, rgba(16,185,129,0.4) 70%, transparent)',
            boxShadow: '0 0 20px rgba(16,185,129,0.3)',
          }}
        />
      </div>

      {/* Content on top */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
