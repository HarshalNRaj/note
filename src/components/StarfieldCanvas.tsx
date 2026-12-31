import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  hue: 'ivory' | 'gold' | 'ice' | 'rose';
  depth: number;
  diamond: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
  color: string;
}

interface NebulaPuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  color: string;
}

export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const starCount = Math.min(220, Math.floor((width * height) / 6400));
    const stars: Star[] = Array.from({ length: starCount }, () => {
      const roll = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.4,
        alpha: Math.random() * 0.7 + 0.25,
        twinkleSpeed: Math.random() * 0.032 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2,
        hue: roll < 0.28 ? 'gold' : roll < 0.5 ? 'ice' : roll < 0.68 ? 'rose' : 'ivory',
        depth: Math.random() * 0.8 + 0.25,
        diamond: Math.random() < 0.14,
      };
    });

    const motes: DustMote[] = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: -Math.random() * 0.42 - 0.12,
      r: Math.random() * 2.5 + 0.9,
      alpha: Math.random() * 0.34 + 0.12,
      color: i % 3 === 0 ? '232,196,138' : i % 2 === 0 ? '244,169,146' : '159,213,232',
    }));

    const puffs: NebulaPuff[] = [
      { x: width * 0.2, y: height * 0.28, r: 280, vx: 0.12, vy: 0.06, color: 'rgba(18, 92, 128, 0.14)' },
      { x: width * 0.78, y: height * 0.72, r: 300, vx: -0.1, vy: -0.05, color: 'rgba(244, 169, 146, 0.09)' },
      { x: width * 0.5, y: height * 0.45, r: 340, vx: 0.08, vy: -0.07, color: 'rgba(232, 196, 138, 0.06)' },
    ];

    let shootingStars: ShootingStar[] = [];
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / width - 0.5) * 26;
      targetPointerY = (e.clientY / height - 0.5) * 20;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId = 0;
    let tick = 0;

    const spawnShootingStar = () => {
      const startX = Math.random() * width * 0.7;
      const startY = Math.random() * height * 0.38;
      const angle = Math.PI * (0.14 + Math.random() * 0.16);
      const speed = 10 + Math.random() * 6;
      const colors = ['#F7E1B5', '#F4A992', '#9FD5E8'];
      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 46 + Math.random() * 24,
        length: 110 + Math.random() * 90,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const drawDiamond = (x: number, y: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r * 2.2 : r * 0.42;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
        else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    };

    const draw = () => {
      tick += 1;
      pointerX += (targetPointerX - pointerX) * 0.05;
      pointerY += (targetPointerY - pointerY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Slow drifting nebula clouds
      for (const p of puffs) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.color);
        g.addColorStop(1, 'rgba(4,11,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw stars + twinkling diamond stars
      for (const s of stars) {
        const twinkle = prefersReduced
          ? 0.85
          : 0.5 + 0.5 * Math.sin(tick * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.alpha * (0.35 + 0.65 * twinkle);
        const px = s.x + pointerX * s.depth;
        const py = s.y + pointerY * s.depth;

        const rgb =
          s.hue === 'gold'
            ? '232, 196, 138'
            : s.hue === 'ice'
              ? '159, 213, 232'
              : s.hue === 'rose'
                ? '244, 169, 146'
                : '250, 245, 236';

        const color = `rgba(${rgb}, ${alpha})`;

        if (s.diamond) {
          drawDiamond(px, py, s.r * (0.75 + twinkle * 0.55), color);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }

        if (s.r > 1.5 && twinkle > 0.72) {
          const glow = ctx.createRadialGradient(px, py, 0, px, py, s.r * 5.8);
          glow.addColorStop(0, `rgba(${rgb}, ${alpha * 0.55})`);
          glow.addColorStop(1, 'rgba(4,11,20,0)');
          ctx.beginPath();
          ctx.arc(px, py, s.r * 5.8, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        // Rising glowing fireflies / stardust motes
        for (const m of motes) {
          m.x += m.vx + Math.sin(tick * 0.015 + m.r) * 0.14;
          m.y += m.vy;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.4);
          grad.addColorStop(0, `rgba(${m.color}, ${m.alpha})`);
          grad.addColorStop(1, `rgba(${m.color}, 0)`);
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 3.4, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Frequent luminous shooting stars
        if (tick % 130 === 40 && shootingStars.length < 3) {
          spawnShootingStar();
        }

        shootingStars = shootingStars.filter((st) => st.life < st.maxLife);
        for (const st of shootingStars) {
          st.life += 1;
          st.x += st.vx;
          st.y += st.vy;

          const progress = st.life / st.maxLife;
          const opacity = Math.sin(progress * Math.PI) * 0.95;
          const mag = Math.hypot(st.vx, st.vy);
          const tailX = st.x - (st.vx / mag) * st.length;
          const tailY = st.y - (st.vy / mag) * st.length;

          const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
          grad.addColorStop(0, 'rgba(232, 196, 138, 0)');
          grad.addColorStop(0.65, `rgba(247, 225, 181, ${opacity * 0.5})`);
          grad.addColorStop(1, `rgba(255, 250, 238, ${opacity})`);

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();

          drawDiamond(st.x, st.y, 2.8, `rgba(255, 250, 238, ${opacity})`);
        }
      }

      if (!prefersReduced) {
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
