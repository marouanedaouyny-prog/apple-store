import { useEffect, useRef } from 'react';
import { ThemeMode } from '../../types';

interface DragonGoldBackgroundProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

/**
 * Continuous, sinuous molten-gold dragon spine & silk filaments gliding
 * across the obsidian background and undulating smoothly with scroll.
 */
export function DragonGoldBackground({
  theme,
  reducedMotion,
}: DragonGoldBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let scrollTarget = window.scrollY;
    let scrollCurrent = window.scrollY;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onScroll = () => {
      scrollTarget = window.scrollY;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const drawDragon = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;
      const scrollPhase = scrollCurrent * 0.0022;
      const t = timeSec * 0.55;

      const segments = 120;
      const headX = width * (0.5 + 0.36 * Math.sin(t * 0.38 + scrollPhase * 0.7));
      const baseAlpha = theme === 'dark' ? 1 : 0.68;

      const computePoint = (u: number, filamentOffset: number, phaseShift: number) => {
        // u goes 0 (tail) -> 1 (dragon head crest)
        const spanX = width * 1.24;
        const driftX = (Math.sin(t * 0.28) * 0.06) * width;
        const x = -width * 0.12 + u * spanX + driftX;

        const baseY =
          height * (0.68 - 0.36 * u) +
          Math.sin(u * 4.4 - t * 1.15 + scrollPhase + phaseShift) * (height * 0.11) +
          Math.cos(u * 8.2 - t * 1.75 - scrollPhase * 0.6 + phaseShift) * (height * 0.036) +
          filamentOffset * (14 + 22 * Math.sin(u * Math.PI));

        return { x, y: baseY };
      };

      // 1. Subtle ambient gold aura ribbon behind main dragon spine
      ctx.save();
      const grad = ctx.createLinearGradient(0, height * 0.75, width, height * 0.2);
      grad.addColorStop(0, `rgba(154, 123, 28, ${0.06 * baseAlpha})`);
      grad.addColorStop(0.35, `rgba(212, 175, 55, ${0.26 * baseAlpha})`);
      grad.addColorStop(0.65, `rgba(252, 231, 156, ${0.42 * baseAlpha})`);
      grad.addColorStop(1, `rgba(212, 175, 55, ${0.08 * baseAlpha})`);

      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const pt = computePoint(u, 0, 0);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = `rgba(212, 175, 55, ${0.14 * baseAlpha})`;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 2. Twin delicate silk whisker filaments weaving around the spine
      for (const f of [
        { offset: -1, phase: 0.45, alpha: 0.32, width: 1.05 },
        { offset: 1, phase: -0.5, alpha: 0.24, width: 0.85 },
      ]) {
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const pt = computePoint(u, f.offset, f.phase);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = `rgba(240, 208, 107, ${f.alpha * baseAlpha})`;
        ctx.lineWidth = f.width;
        ctx.stroke();
      }

      // 3. Variable-thickness tapered gold dragon spine (tail -> muscular crest -> head)
      let prev = computePoint(0, 0, 0);
      for (let i = 1; i <= segments; i++) {
        const u = i / segments;
        const curr = computePoint(u, 0, 0);
        // Taper profile: thin tail, thick crest around u=0.78, graceful head taper
        const crestFactor = Math.sin(Math.pow(u, 0.85) * Math.PI);
        const w = 0.8 + crestFactor * 3.8;

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.stroke();
        prev = curr;
      }

      // 4. Luminous travelling golden energy crest sliding along the dragon's spine
      const crestU = (timeSec * 0.14 + scrollPhase * 0.15) % 1;
      const crestPt = computePoint(crestU, 0, 0);
      const headHalo = ctx.createRadialGradient(
        crestPt.x,
        crestPt.y,
        0,
        crestPt.x,
        crestPt.y,
        56
      );
      headHalo.addColorStop(0, `rgba(255, 243, 196, ${0.65 * baseAlpha})`);
      headHalo.addColorStop(0.35, `rgba(212, 175, 55, ${0.28 * baseAlpha})`);
      headHalo.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = headHalo;
      ctx.beginPath();
      ctx.arc(crestPt.x, crestPt.y, 56, 0, Math.PI * 2);
      ctx.fill();

      // Secondary subtle shimmer motes near the crest
      for (let m = 1; m <= 5; m++) {
        const mu = Math.max(0.02, (crestU - m * 0.045 + 1) % 1);
        const mpt = computePoint(mu, Math.sin(t * 2 + m) * 0.35, 0.2 * m);
        ctx.fillStyle = `rgba(252, 231, 156, ${(0.55 - m * 0.09) * baseAlpha})`;
        ctx.beginPath();
        ctx.arc(mpt.x, mpt.y, Math.max(1, 2.8 - m * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // Suppress unused warning on headX while keeping subtle horizontal phase anchor
      void headX;
      ctx.restore();
    };

    if (reducedMotion) {
      drawDragon(1.2);
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('scroll', onScroll);
      };
    }

    const start = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) {
        drawDragon((now - start) / 1000);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
