import { useRef, useEffect, useState } from 'react';
import { motion, useAnimation, type Variants, type Easing } from 'framer-motion';

interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  duration?: number;
  delay?: number;
  ease?: string;
  initialOpacity?: number;
  scale?: number;
  threshold?: number;
  className?: string;
}

export function AnimatedContent({
  children,
  distance = 40,
  direction = 'up',
  duration = 0.6,
  delay = 0,
  ease = 'easeOut',
  initialOpacity = 0,
  scale = 1,
  threshold = 0.1,
  className = '',
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimation();
  const [hasAnimated, setHasAnimated] = useState(false);

  const getInitial = () => {
    const axis = direction === 'up' || direction === 'down' ? 'y' : 'x';
    const sign = direction === 'down' || direction === 'right' ? 1 : -1;
    return {
      opacity: initialOpacity,
      scale,
      [axis]: sign * distance,
    };
  };

  const variants: Variants = {
    hidden: getInitial() as any,
    visible: {
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      transition: { duration, delay, ease: ease as Easing },
    },
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          controls.start('visible');
          setHasAnimated(true);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [controls, hasAnimated, threshold]);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
