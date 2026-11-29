import React, { useEffect, useRef } from 'react';
import {
  createDriftingPetals,
  createGoldenParticles,
  getBotanicalSprites,
} from '../film/botanicals';

interface AmbientBackdropProps {
  /** 0 (sealed) .. 1 (finale climax) controls golden warmth & petal bloom */
  warmth: number;
  /** Subtle mouse parallax target in [-1..1] */
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

const PARTICLES = createGoldenParticles(64, 9082026);
const PETALS = createDriftingPetals(16, 4082026);

export function AmbientBackdrop({ warmth, pointerRef }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const warmthRef = useRef(warmth);
  warmthRef.current = warmth;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 720;
    let height = 450;
    let smoothX = 0;
    let smoothY = 0;
    let lastDrawMs = -100;

    const resize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(1, 900 / Math.max(vw, vh));
      width = Math.max(320, Math.floor(vw * scale));
      height = Math.max(320, Math.floor(vh * scale));
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    const startMs = performance.now();

    const render = (nowMs: number) => {
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }

      if (nowMs - lastDrawMs < 42) {
        return;
      }
      lastDrawMs = nowMs;

      const t = prefersReduced ? 4.2 : (nowMs - startMs) / 1000;
      const wLevel = warmthRef.current;

      smoothX += (pointerRef.current.x - smoothX) * 0.06;
      smoothY += (pointerRef.current.y - smoothY) * 0.06;

      // 1. Deep velvet obsidian-burgundy candlelit base
      const baseGrad = ctx.createLinearGradient(0, 0, width * 0.4, height);
      baseGrad.addColorStop(0, '#12080D');
      baseGrad.addColorStop(0.45, '#1B0D14');
      baseGrad.addColorStop(0.82, '#14090F');
      baseGrad.addColorStop(1, '#090407');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Warm golden candlelight glow following gentle motion & parallax
      const glowX = width * (0.5 + Math.sin(t * 0.14) * 0.08 - smoothX * 0.06);
      const glowY = height * (0.42 + Math.cos(t * 0.12) * 0.05 - smoothY * 0.05);
      const glowR = Math.max(width, height) * (0.58 + 0.12 * wLevel);
      const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowR);
      glow.addColorStop(0, `rgba(232, 174, 114, ${0.2 + 0.12 * wLevel})`);
      glow.addColorStop(0.36, `rgba(170, 68, 92, ${0.14 + 0.08 * wLevel})`);
      glow.addColorStop(0.7, 'rgba(66, 20, 36, 0.07)');
      glow.addColorStop(1, 'rgba(9, 4, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 3. Cached floating golden bokeh & blush light dust + drifting petals
      const sprites = getBotanicalSprites();
      if (sprites) {
        const scaleUnit = Math.min(1.0, Math.max(0.55, Math.min(width, height) / 620));
        ctx.save();
        for (const p of PARTICLES) {
          const rawY = (p.baseY - t * p.speedY * 0.85 + 10) % 1;
          const rawX =
            (p.baseX +
              Math.sin(t * p.driftFreq + p.phase) * p.driftAmp -
              smoothX * p.depth * 0.03 +
              10) %
            1;
          const px = rawX * width;
          const py = ((rawY - smoothY * p.depth * 0.025 + 1) % 1) * height;
          const twinkle = 0.42 + 0.58 * Math.sin(t * (1.1 + p.seed * 1.4) + p.phase);
          const r = p.radius * scaleUnit * 1.5;
          ctx.globalAlpha = (0.3 + 0.22 * wLevel) * twinkle;
          ctx.drawImage(
            p.warmth > 0.72 ? sprites.roseOrb : sprites.goldOrb,
            px - r,
            py - r,
            r * 2,
            r * 2
          );
        }

        for (const petal of PETALS) {
          const rawY = ((petal.baseY + t * petal.fallSpeed * 0.8) % 1.16) - 0.08;
          const rawX =
            (petal.baseX +
              Math.sin(t * petal.swayFreq + petal.phase) * petal.swayAmp -
              smoothX * petal.depth * 0.025 +
              10) %
            1;
          const edgeFade = Math.min(1, Math.min((rawY + 0.08) * 5, (1.08 - rawY) * 5));
          const alpha = Math.max(0, edgeFade) * (0.24 + 0.2 * wLevel) * petal.depth;
          if (alpha <= 0.01) continue;

          const sz = petal.size * scaleUnit * 1.75;
          ctx.save();
          ctx.translate(rawX * width, rawY * height);
          ctx.rotate(petal.phase + t * petal.spinSpeed);
          ctx.globalAlpha = alpha;
          ctx.drawImage(
            petal.hueShift > 0.45 ? sprites.petalPink : sprites.petalChampagne,
            -sz / 2,
            -sz / 2,
            sz,
            sz
          );
          ctx.restore();
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
