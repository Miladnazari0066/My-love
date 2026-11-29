export interface ParticleSpec {
  seed: number;
  baseX: number;
  baseY: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  depth: number; // 0.3 (far) .. 1.3 (near)
  warmth: number; // 0 = champagne gold, 1 = soft blush rose
}

export interface PetalSpec {
  baseX: number;
  baseY: number;
  size: number;
  fallSpeed: number;
  swayAmp: number;
  swayFreq: number;
  spinSpeed: number;
  phase: number;
  depth: number;
  hueShift: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGoldenParticles(count = 72, seed = 8032026): ParticleSpec[] {
  const rand = mulberry32(seed);
  const items: ParticleSpec[] = [];
  for (let i = 0; i < count; i++) {
    items.push({
      seed: rand(),
      baseX: rand(),
      baseY: rand(),
      radius: 1.8 + Math.pow(rand(), 2.2) * 16,
      speedY: 0.008 + rand() * 0.022,
      driftAmp: 0.012 + rand() * 0.03,
      driftFreq: 0.35 + rand() * 0.7,
      phase: rand() * Math.PI * 2,
      depth: 0.35 + rand() * 0.95,
      warmth: rand(),
    });
  }
  return items;
}

export function createDriftingPetals(count = 16, seed = 3081999): PetalSpec[] {
  const rand = mulberry32(seed);
  const items: PetalSpec[] = [];
  for (let i = 0; i < count; i++) {
    items.push({
      baseX: rand(),
      baseY: rand(),
      size: 12 + rand() * 18,
      fallSpeed: 0.015 + rand() * 0.022,
      swayAmp: 0.03 + rand() * 0.05,
      swayFreq: 0.45 + rand() * 0.6,
      spinSpeed: (rand() - 0.5) * 0.7,
      phase: rand() * Math.PI * 2,
      depth: 0.45 + rand() * 0.75,
      hueShift: rand(),
    });
  }
  return items;
}

/**
 * Draws a softly shaded velvet rose blossom using concentric layered cubic-Bezier petals.
 */
export function drawVelvetRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  alpha: number,
  tone: 'crimson' | 'blush' | 'champagne' = 'crimson'
): void {
  if (alpha <= 0.005 || radius <= 1) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha *= alpha;

  const palettes = {
    crimson: {
      outer: '#5C1829',
      mid: '#9C2D46',
      inner: '#D4667B',
      highlight: '#F6C6CC',
    },
    blush: {
      outer: '#7E3548',
      mid: '#BD6276',
      inner: '#E5A3B0',
      highlight: '#FCE3E7',
    },
    champagne: {
      outer: '#7A593A',
      mid: '#B68A5D',
      inner: '#DFBA8F',
      highlight: '#FAF0DF',
    },
  }[tone];

  // Soft ambient halo beneath the rose
  const halo = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.35);
  halo.addColorStop(0, 'rgba(216, 152, 130, 0.22)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();

  // Draw 4 concentric rings of organic overlapping rose petals (outer -> inner bud)
  const rings = [
    { count: 6, r: radius * 0.96, w: radius * 0.68, colorA: palettes.outer, colorB: palettes.mid, offset: 0 },
    { count: 5, r: radius * 0.74, w: radius * 0.56, colorA: palettes.mid, colorB: palettes.inner, offset: 0.52 },
    { count: 5, r: radius * 0.5, w: radius * 0.4, colorA: palettes.mid, colorB: palettes.highlight, offset: 1.05 },
    { count: 4, r: radius * 0.28, w: radius * 0.24, colorA: palettes.inner, colorB: palettes.highlight, offset: 1.6 },
  ];

  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      const ang = ring.offset + (i / ring.count) * Math.PI * 2;
      ctx.save();
      ctx.rotate(ang);

      const grad = ctx.createRadialGradient(0, -ring.r * 0.25, ring.r * 0.08, 0, -ring.r * 0.55, ring.r);
      grad.addColorStop(0, ring.colorA);
      grad.addColorStop(0.72, ring.colorB);
      grad.addColorStop(1, palettes.highlight);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -ring.w,
        -ring.r * 0.22,
        -ring.w * 0.85,
        -ring.r * 1.05,
        0,
        -ring.r
      );
      ctx.bezierCurveTo(
        ring.w * 0.85,
        -ring.r * 1.05,
        ring.w,
        -ring.r * 0.22,
        0,
        0
      );
      ctx.closePath();
      ctx.fill();

      // Delicate champagne edge highlight on petal lip
      ctx.strokeStyle = 'rgba(255, 238, 224, 0.24)';
      ctx.lineWidth = Math.max(0.8, radius * 0.018);
      ctx.stroke();

      ctx.restore();
    }
  }

  // Tight velvet bud spiral at heart
  ctx.fillStyle = palettes.outer;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a delicate antique botanical leaf sprig in muted olive-gold.
 */
export function drawBotanicalLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  angle: number,
  alpha: number
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= alpha;

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, 'rgba(78, 86, 66, 0.72)');
  grad.addColorStop(0.65, 'rgba(136, 128, 92, 0.55)');
  grad.addColorStop(1, 'rgba(216, 186, 134, 0.45)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Fine gold central vein
  ctx.strokeStyle = 'rgba(232, 206, 156, 0.42)';
  ctx.lineWidth = Math.max(0.8, length * 0.016);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length * 0.9, 0);
  ctx.stroke();

  ctx.restore();
}

interface BotanicalSpriteCache {
  roseCluster: HTMLCanvasElement;
  goldOrb: HTMLCanvasElement;
  roseOrb: HTMLCanvasElement;
  petalPink: HTMLCanvasElement;
  petalChampagne: HTMLCanvasElement;
}

let cachedSprites: BotanicalSpriteCache | null = null;

function makeOrbSprite(inner: string, mid: string, outer: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.42, mid);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function makePetalSprite(isPink: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  drawSingleDriftingPetal(g, 32, 32, 24, 0, 1, isPink ? 0.8 : 0.2);
  return c;
}

export function getBotanicalSprites(): BotanicalSpriteCache | null {
  if (typeof document === 'undefined') return null;
  if (!cachedSprites) {
    const roseCluster = document.createElement('canvas');
    roseCluster.width = 240;
    roseCluster.height = 240;
    const rc = roseCluster.getContext('2d')!;
    rc.save();
    rc.translate(36, 36);
    drawBotanicalLeaf(rc, 16, 20, 114, 23, 0.18, 0.88);
    drawBotanicalLeaf(rc, 18, 24, 106, 21, 1.28, 0.85);
    drawBotanicalLeaf(rc, 46, 10, 84, 16, -0.08, 0.74);
    drawBotanicalLeaf(rc, 12, 50, 80, 15, 1.55, 0.74);
    drawBotanicalLeaf(rc, 32, 32, 92, 18, 0.72, 0.66);
    drawVelvetRose(rc, 90, 22, 30, 0.35, 0.9, 'blush');
    drawVelvetRose(rc, 22, 88, 28, -0.5, 0.88, 'champagne');
    drawVelvetRose(rc, 34, 34, 46, 0.15, 0.96, 'crimson');
    rc.restore();

    cachedSprites = {
      roseCluster,
      goldOrb: makeOrbSprite(
        'rgba(255, 244, 214, 1)',
        'rgba(234, 188, 120, 0.48)',
        'rgba(216, 162, 92, 0)'
      ),
      roseOrb: makeOrbSprite(
        'rgba(255, 224, 228, 1)',
        'rgba(236, 146, 164, 0.45)',
        'rgba(236, 146, 164, 0)'
      ),
      petalPink: makePetalSprite(true),
      petalChampagne: makePetalSprite(false),
    };
  }
  return cachedSprites;
}

/**
 * Draws a cached corner bouquet of layered velvet roses & delicate botanical leaves
 * for the luxury Women's Day greeting card corners (50x faster than redrawing paths per frame).
 */
export function drawCornerRoseCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flipX: number,
  flipY: number,
  bloom: number,
  timeSec: number
): void {
  if (bloom <= 0.01) return;
  const sprites = getBotanicalSprites();
  const sway = Math.sin(timeSec * 0.75 + flipX * 1.4 + flipY) * 0.025;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX * scale * (0.85 + 0.15 * bloom), flipY * scale * (0.85 + 0.15 * bloom));
  ctx.rotate(sway);
  ctx.globalAlpha *= bloom;

  if (sprites) {
    ctx.drawImage(sprites.roseCluster, -36, -36, 240, 240);
  } else {
    drawVelvetRose(ctx, 34, 34, 46, 0.15, 0.96, 'crimson');
  }

  ctx.restore();
}

/**
 * Draws a single gently tumbling translucent rose petal in flight.
 */
export function drawSingleDriftingPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  alpha: number,
  hueShift: number
): void {
  if (alpha <= 0.008) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= alpha;

  const grad = ctx.createRadialGradient(-size * 0.15, -size * 0.15, size * 0.1, 0, 0, size);
  if (hueShift > 0.45) {
    grad.addColorStop(0, 'rgba(246, 188, 198, 0.88)');
    grad.addColorStop(0.65, 'rgba(196, 86, 110, 0.65)');
    grad.addColorStop(1, 'rgba(116, 34, 56, 0.25)');
  } else {
    grad.addColorStop(0, 'rgba(252, 224, 196, 0.84)');
    grad.addColorStop(0.65, 'rgba(216, 146, 142, 0.58)');
    grad.addColorStop(1, 'rgba(146, 70, 78, 0.22)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.85);
  ctx.bezierCurveTo(size * 0.95, -size * 0.65, size * 0.85, size * 0.65, 0, size * 0.92);
  ctx.bezierCurveTo(-size * 0.85, size * 0.65, -size * 0.95, -size * 0.65, 0, -size * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws an elegant ruby-champagne heart ornament inline with editorial typography.
 */
export function drawHeartEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha *= alpha;

  const glow = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 1.4);
  glow.addColorStop(0, 'rgba(232, 92, 118, 0.45)');
  glow.addColorStop(1, 'rgba(232, 92, 118, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.4, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(-size * 0.5, -size * 0.7, size * 0.5, size * 0.8);
  grad.addColorStop(0, '#F59BB0');
  grad.addColorStop(0.45, '#D94362');
  grad.addColorStop(1, '#8C1D36');

  ctx.fillStyle = grad;
  ctx.beginPath();
  const s = size * 0.52;
  ctx.moveTo(0, s * 0.95);
  ctx.bezierCurveTo(-s * 1.45, s * 0.15, -s * 1.35, -s * 1.05, 0, -s * 0.32);
  ctx.bezierCurveTo(s * 1.35, -s * 1.05, s * 1.45, s * 0.15, 0, s * 0.95);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a subtle antique champagne-gold hairline flourish ornament.
 */
export function drawGoldDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfWidth: number,
  alpha: number,
  scaleUnit: number
): void {
  if (alpha <= 0.01 || halfWidth <= 2) return;
  ctx.save();
  ctx.globalAlpha *= alpha;

  const grad = ctx.createLinearGradient(cx - halfWidth, cy, cx + halfWidth, cy);
  grad.addColorStop(0, 'rgba(216, 178, 122, 0)');
  grad.addColorStop(0.25, 'rgba(216, 178, 122, 0.75)');
  grad.addColorStop(0.5, 'rgba(248, 226, 186, 0.95)');
  grad.addColorStop(0.75, 'rgba(216, 178, 122, 0.75)');
  grad.addColorStop(1, 'rgba(216, 178, 122, 0)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = Math.max(1, 1.6 * scaleUnit);
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, cy);
  ctx.lineTo(cx - 14 * scaleUnit, cy);
  ctx.moveTo(cx + 14 * scaleUnit, cy);
  ctx.lineTo(cx + halfWidth, cy);
  ctx.stroke();

  // Small central diamond jewel
  const d = 5.5 * scaleUnit;
  ctx.fillStyle = '#F2D6A7';
  ctx.beginPath();
  ctx.moveTo(cx, cy - d);
  ctx.lineTo(cx + d, cy);
  ctx.lineTo(cx, cy + d);
  ctx.lineTo(cx - d, cy);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
