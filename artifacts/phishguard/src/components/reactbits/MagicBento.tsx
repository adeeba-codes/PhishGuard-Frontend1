import {
  useRef,
  useState,
  useCallback,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export interface BentoItem {
  icon: ReactNode;
  title: string;
  description: string;
  /** Tailwind col-span / row-span classes, e.g. "md:col-span-2" */
  className?: string;
  spotlightColor?: string;
}

interface MagicBentoProps {
  items: BentoItem[];
  className?: string;
}

interface BentoCardProps {
  item: BentoItem;
}

function BentoCard({ item }: BentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  // Springs for smooth tilt
  const rotateX = useSpring(0, { stiffness: 200, damping: 20 });
  const rotateY = useSpring(0, { stiffness: 200, damping: 20 });
  const translateX = useSpring(0, { stiffness: 300, damping: 25 });
  const translateY = useSpring(0, { stiffness: 300, damping: 25 });
  const scale = useSpring(1, { stiffness: 300, damping: 25 });

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    // Spotlight position
    setSpotlight({ x, y });

    // Tilt (max ±8 degrees)
    const tiltX = -((y - cy) / cy) * 8;
    const tiltY = ((x - cx) / cx) * 8;
    rotateX.set(tiltX);
    rotateY.set(tiltY);

    // Magnetic pull (max ±6px)
    translateX.set(((x - cx) / cx) * 6);
    translateY.set(((y - cy) / cy) * 6);
  }, [rotateX, rotateY, translateX, translateY]);

  const handleMouseEnter = () => {
    setHovered(true);
    scale.set(1.02);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    translateX.set(0);
    translateY.set(0);
    scale.set(1);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        translateX,
        translateY,
        scale,
        transformStyle: 'preserve-3d',
        transformPerspective: 800,
      }}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 cursor-default ${item.className ?? ''}`}
    >
      {/* Spotlight radial gradient */}
      <div
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(500px circle at ${spotlight.x}px ${spotlight.y}px, ${item.spotlightColor ?? 'rgba(16,185,129,0.12)'}, transparent 50%)`,
        }}
      />

      {/* Border glow on hover */}
      <div
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          boxShadow: `inset 0 0 0 1px ${item.spotlightColor?.replace('0.12', '0.4') ?? 'rgba(16,185,129,0.3)'}`,
        }}
      />

      {/* Content */}
      <div className="relative z-20 p-8 flex flex-col h-full">
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/8 border border-white/10">
          {item.icon}
        </div>
        <h3 className="text-lg font-bold font-mono mb-2 text-white">{item.title}</h3>
        <p className="text-sm text-white/60 leading-relaxed">{item.description}</p>
      </div>
    </motion.div>
  );
}

export function MagicBento({ items, className = '' }: MagicBentoProps) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}
      style={{ perspective: '1000px' }}
    >
      {items.map((item, i) => (
        <BentoCard key={i} item={item} />
      ))}
    </div>
  );
}
