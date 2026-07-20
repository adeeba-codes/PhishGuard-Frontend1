import { useEffect, useRef } from 'react';

interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  speed?: number;
  className?: string;
  children?: React.ReactNode;
}

export function Aurora({
  colorStops = ['#10b98180', '#05966940', '#34d39930'],
  amplitude = 1.0,
  blend = 0.5,
  speed = 1.0,
  className = '',
  children,
}: AuroraProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const parseColor = (hex: string): [number, number, number, number] => {
      const full = hex.replace('#', '');
      if (full.length === 8) {
        return [
          parseInt(full.slice(0, 2), 16),
          parseInt(full.slice(2, 4), 16),
          parseInt(full.slice(4, 6), 16),
          parseInt(full.slice(6, 8), 16) / 255,
        ];
      }
      if (full.length === 6) {
        return [
          parseInt(full.slice(0, 2), 16),
          parseInt(full.slice(2, 4), 16),
          parseInt(full.slice(4, 6), 16),
          1,
        ];
      }
      return [16, 185, 129, 0.5];
    };

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      colorStops.forEach((stop, i) => {
        const [r, g, b, a] = parseColor(stop);
        const phase = (i / colorStops.length) * Math.PI * 2;
        const cx = W * (0.3 + 0.4 * Math.sin(t * speed * 0.4 + phase));
        const cy = H * (0.3 + 0.35 * Math.cos(t * speed * 0.3 + phase * 1.3)) * amplitude;
        const rx = W * (0.4 + 0.15 * Math.sin(t * speed * 0.2 + i));
        const ry = H * (0.25 + 0.1 * Math.cos(t * speed * 0.25 + i * 1.5));

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
        grad.addColorStop(0, `rgba(${r},${g},${b},${(a * blend).toFixed(2)})`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},${(a * blend * 0.4).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, t * speed * 0.05 + i, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      t += 0.016;
      animRef.current = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [colorStops, amplitude, blend, speed]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
