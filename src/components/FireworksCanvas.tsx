import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  trail: Array<{ x: number; y: number }>;
  sparkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

const PALETTE = ['#F7E1B5', '#E8C48A', '#FFF4DC', '#F4A992', '#9FD5E8', '#D9F0FA'];

interface FireworksCanvasProps {
  active?: boolean;
  intensity?: 'gentle' | 'celebration';
  burstSignal?: number;
  className?: string;
}

export function FireworksCanvas({
  active = true,
  intensity = 'celebration',
  burstSignal = 0,
  className = '',
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (burstSignal > 0 && burstRef.current) {
      burstRef.current();
      setTimeout(() => burstRef.current?.(), 180);
      setTimeout(() => burstRef.current?.(), 420);
    }
  }, [burstSignal]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let rockets: Rocket[] = [];
    let particles: Particle[] = [];
    let shockwaves: Shockwave[] = [];

    const explode = (x: number, y: number, color: string) => {
      const count = intensity === 'celebration' ? 56 : 36;
      const style = Math.random();
      shockwaves.push({
        x,
        y,
        r: 4,
        maxR: intensity === 'celebration' ? 76 : 52,
        alpha: 0.42,
        color,
      });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed =
          style > 0.45
            ? 2.2 + Math.random() * 4.2
            : (2.6 + (i % 2) * 1.6) * (0.85 + Math.random() * 0.3);
        const accent = Math.random() < 0.25 ? '#FFF8E8' : color;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: accent,
          size: Math.random() * 1.8 + 1.1,
          trail: [],
          sparkle: Math.random() < 0.4,
        });
      }
    };

    const launchRocket = (forceX?: number) => {
      const x = forceX ?? width * (0.14 + Math.random() * 0.72);
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(6.5 + Math.random() * 3.8),
        targetY: height * (0.14 + Math.random() * 0.34),
        color,
        trail: [],
      });
    };

    burstRef.current = () => {
      explode(
        width * (0.2 + Math.random() * 0.6),
        height * (0.18 + Math.random() * 0.3),
        PALETTE[Math.floor(Math.random() * PALETTE.length)]
      );
    };

    // Opening volley
    launchRocket(width * 0.28);
    setTimeout(() => launchRocket(width * 0.72), 260);
    if (intensity === 'celebration') {
      setTimeout(() => launchRocket(width * 0.5), 520);
    }

    const spawnIntervalMs = intensity === 'celebration' ? 1150 : 2100;
    const launcher = setInterval(() => {
      if (rockets.length < 4 && particles.length < 480) {
        launchRocket();
      }
    }, spawnIntervalMs);

    window.addEventListener('resize', resize);
    let frameId = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Update rockets
      rockets = rockets.filter((r) => {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.99;

        // Draw rocket tail
        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let i = 1; i < r.trail.length; i++) {
            ctx.lineTo(r.trail[i].x, r.trail[i].y);
          }
          ctx.strokeStyle = 'rgba(246, 226, 179, 0.55)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF7E0';
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.1) {
          explode(r.x, r.y, r.color);
          return false;
        }
        return true;
      });

      // Update shockwaves
      shockwaves = shockwaves.filter((sw) => {
        sw.r += 2.6;
        sw.alpha *= 0.92;
        if (sw.alpha < 0.02 || sw.r >= sw.maxR) return false;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        return true;
      });

      // Update particles
      particles = particles.filter((p) => {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.055;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) return false;

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.42;
          ctx.lineWidth = p.size * 0.72;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        const flicker = p.sparkle ? (Math.random() > 0.35 ? 1 : 0.35) : 1;
        ctx.globalAlpha = p.alpha * flicker;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        return true;
      });

      frameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      clearInterval(launcher);
      window.removeEventListener('resize', resize);
      burstRef.current = null;
    };
  }, [active, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
