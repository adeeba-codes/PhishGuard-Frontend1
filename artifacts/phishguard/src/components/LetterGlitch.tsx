import { useEffect, useRef } from 'react';

interface LetterGlitchProps {
  glitchColors?: string[];
  glitchSpeed?: number;
  centerVignette?: boolean;
  outerVignette?: boolean;
  smooth?: boolean;
}

export default function LetterGlitch({
  glitchColors = ['#2b4539', '#61dca3', '#61b3dc'],
  glitchSpeed = 50,
  centerVignette = false,
  outerVignette = true,
  smooth = true,
}: LetterGlitchProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastGlitchTime = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?/\\~`"\'';
    const fontSize = 16;
    const lineHeight = 20;

    let columns: number;
    let rows: number;
    let grid: { char: string; color: string; targetColor: string; colorProgress: number }[][] = [];

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      columns = Math.ceil(canvas.width / (fontSize * 0.6));
      rows = Math.ceil(canvas.height / lineHeight);
      grid = Array.from({ length: rows }, () =>
        Array.from({ length: columns }, () => ({
          char: chars[Math.floor(Math.random() * chars.length)],
          color: glitchColors[Math.floor(Math.random() * glitchColors.length)],
          targetColor: glitchColors[Math.floor(Math.random() * glitchColors.length)],
          colorProgress: Math.random(),
        }))
      );
    };

    const lerpColor = (a: string, b: string, t: number): string => {
      const parse = (hex: string) => {
        // Expand shorthand hex
        if (hex.length === 4) {
          hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
        }
        const h = hex.replace('#', '');
        return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
      };
      
      try {
        const [r1,g1,b1] = parse(a);
        const [r2,g2,b2] = parse(b);
        const r = Math.round(r1 + (r2-r1)*t);
        const g = Math.round(g1 + (g2-g1)*t);
        const bl = Math.round(b1 + (b2-b1)*t);
        return `rgb(${r},${g},${bl})`;
      } catch (e) {
        return a;
      }
    };

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;
      grid.forEach((row, r) => {
        row.forEach((cell, c) => {
          ctx.fillStyle = smooth ? lerpColor(cell.color, cell.targetColor, cell.colorProgress) : cell.color;
          ctx.fillText(cell.char, c * (fontSize * 0.6), r * lineHeight + fontSize);
        });
      });

      if (outerVignette) {
        const vg = ctx.createRadialGradient(
          canvas.width/2, canvas.height/2, canvas.height*0.3,
          canvas.width/2, canvas.height/2, canvas.height*0.9
        );
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.92)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (centerVignette) {
        const vg = ctx.createRadialGradient(
          canvas.width/2, canvas.height/2, 0,
          canvas.width/2, canvas.height/2, canvas.height*0.6
        );
        vg.addColorStop(0, 'rgba(0,0,0,0.8)');
        vg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    const update = (timestamp: number) => {
      if (timestamp - lastGlitchTime.current > glitchSpeed) {
        lastGlitchTime.current = timestamp;
        const numGlitches = Math.floor(Math.random() * 12) + 1;
        for (let i = 0; i < numGlitches; i++) {
          const r = Math.floor(Math.random() * rows);
          const c = Math.floor(Math.random() * columns);
          if (grid[r] && grid[r][c]) {
            grid[r][c].char = chars[Math.floor(Math.random() * chars.length)];
            grid[r][c].targetColor = glitchColors[Math.floor(Math.random() * glitchColors.length)];
          }
        }
      }
      if (smooth) {
        grid.forEach(row => row.forEach(cell => {
          cell.colorProgress = Math.min(1, cell.colorProgress + 0.05);
          if (cell.colorProgress >= 1) {
            cell.color = cell.targetColor;
            cell.colorProgress = 0;
            cell.targetColor = glitchColors[Math.floor(Math.random() * glitchColors.length)];
          }
        }));
      }
      drawGrid();
      animationRef.current = requestAnimationFrame(update);
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvas);
    animationRef.current = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(animationRef.current);
      ro.disconnect();
    };
  }, [glitchColors, glitchSpeed, centerVignette, outerVignette, smooth]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
