import { FILM_DURATION_SEC, FILM_SCENES, type FilmSceneDefinition } from './scenes';

export interface PhotoPose {
  id: 'photo1' | 'photo2' | 'photo3';
  /** Normalized stage center X (0..1, 0.5 = center) */
  x: number;
  /** Normalized stage center Y (0..1, 0.5 = center) */
  y: number;
  /** Scale multiplier relative to base heirloom frame size */
  scale: number;
  /** In-plane rotation in radians */
  rotateZ: number;
  /** Simulated 3D Y-axis perspective yaw in radians (-0.35..0.35) */
  tiltY: number;
  /** Simulated 3D X-axis subtle pitch in radians (-0.15..0.15) */
  tiltX: number;
  /** Opacity (0..1) */
  opacity: number;
  /** Soft depth-of-field blur in base 1080p pixels */
  blurPx: number;
  /** Internal gentle Ken Burns zoom (>= 1.0) */
  kenBurnsZoom: number;
  /** Internal gentle pan offset in normalized image units (-0.06..0.06) */
  kenBurnsPanX: number;
  kenBurnsPanY: number;
  /** Warm specular highlight sweep position across frame (-0.5..1.5) */
  sheenPos: number;
  /** Rendering stack priority (higher renders on top) */
  zOrder: number;
}

export interface TextOverlayState {
  opacity: number;
  /** Subtle vertical rise offset in base 1080p pixels (positive = slightly lower) */
  offsetY: number;
  /** Accent hairline / glow reveal progress (0..1) */
  reveal: number;
}

export interface FilmFrameState {
  timeSec: number;
  progress: number;
  activeScene: FilmSceneDefinition;
  /** Ambient camera drift for parallax bokeh & light shafts */
  cameraDriftX: number;
  cameraDriftY: number;
  cameraZoom: number;
  /** Warmth & rose tint balance across the film arc (0..1) */
  warmthIntensity: number;
  /** Music emotional swell curve (0..1), peaking in Final Scene */
  musicIntensity: number;
  /** Luxury finale greeting card frame & corner rose bloom (0..1) */
  finaleCardReveal: number;
  /** Three photo poses evaluated continuously */
  photos: [PhotoPose, PhotoPose, PhotoPose];
  /** Individual typography reveal states */
  openingTitle: TextOverlayState;
  photo1Caption: TextOverlayState;
  photo2Caption: TextOverlayState;
  photo3Caption: TextOverlayState;
  finalTitle: TextOverlayState;
  finalBody: TextOverlayState;
  finalSignature: TextOverlayState;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Computes a clean fade-in -> hold -> fade-out reveal state for cinematic text.
 */
function evalTextWindow(
  t: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  risePx = 28
): TextOverlayState {
  const fadeIn = smootherstep(inStart, inEnd, t);
  const fadeOut = outEnd > outStart ? 1 - smootherstep(outStart, outEnd, t) : 1;
  const opacity = clamp(fadeIn * fadeOut, 0, 1);
  const riseIn = (1 - fadeIn) * risePx;
  const driftOut = outEnd > outStart ? smootherstep(outStart, outEnd, t) * (-risePx * 0.55) : 0;
  return {
    opacity,
    offsetY: riseIn + driftOut,
    reveal: fadeIn,
  };
}

/**
 * Pure aspect-preserving focal cover-crop calculator.
 * Guarantees zero stretching/distortion while keeping the verified facial
 * focal point cleanly centered inside the cropped source rectangle.
 */
export function computeFocalCropRect(
  imgW: number,
  imgH: number,
  frameW: number,
  frameH: number,
  zoom: number,
  focusX: number,
  focusY: number,
  panX = 0,
  panY = 0
): CropRect {
  const safeZoom = Math.max(1, zoom);
  const targetAspect = frameW / frameH;
  const imgAspect = imgW / imgH;

  let baseW: number;
  let baseH: number;
  if (imgAspect > targetAspect) {
    baseH = imgH;
    baseW = imgH * targetAspect;
  } else {
    baseW = imgW;
    baseH = imgW / targetAspect;
  }

  const sw = baseW / safeZoom;
  const sh = baseH / safeZoom;

  const targetCenterX = clamp(focusX + panX, 0, 1) * imgW;
  const targetCenterY = clamp(focusY + panY, 0, 1) * imgH;

  const sx = clamp(targetCenterX - sw / 2, 0, Math.max(0, imgW - sw));
  const sy = clamp(targetCenterY - sh / 2, 0, Math.max(0, imgH - sh));

  return { sx, sy, sw, sh };
}

/**
 * Evaluates the entire 3D cinematic greeting card film at any timestamp [0..34s].
 * All transitions are continuous C2 smooth interpolations with zero abrupt cuts.
 */
export function evaluateFilmState(rawTimeSec: number): FilmFrameState {
  const t = clamp(rawTimeSec, 0, FILM_DURATION_SEC);
  const progress = t / FILM_DURATION_SEC;

  // Active scene lookup
  let activeScene = FILM_SCENES[0];
  for (let i = FILM_SCENES.length - 1; i >= 0; i--) {
    if (t >= FILM_SCENES[i].startSec) {
      activeScene = FILM_SCENES[i];
      break;
    }
  }

  // Smooth transition weights
  const p1In = smootherstep(5.2, 7.0, t);
  const p1Out = smootherstep(12.2, 13.8, t);

  const p2In = smootherstep(12.4, 14.0, t);
  const p2Out = smootherstep(18.8, 20.4, t);

  const p3In = smootherstep(19.0, 20.6, t);

  // Seamless zoom-out into the luxury 3-photo greeting card triptych
  const finaleZoomOut = smootherstep(25.6, 28.4, t);
  const finaleCardReveal = smootherstep(26.2, 29.0, t);

  // Gentle breathing motion after settling in finale
  const finaleBreath = Math.sin((t - 28.4) * 0.55) * 0.004 * smootherstep(28.0, 30.0, t);

  // --- PHOTO 1 POSE (Sunset under the tree) ---
  let p1: PhotoPose;
  if (t < 24.5) {
    // Solo feature in Scene 2 + seamless approach from Scene 1 + glide left to Scene 3
    const soloProgress = clamp((t - 6.2) / 6.8, 0, 1);
    const x = lerp(0.56, 0.5, p1In) + lerp(0, -0.82, p1Out);
    const y = lerp(0.45, 0.39, p1In) + lerp(0, -0.04, p1Out);
    const scale = lerp(0.76, 0.98, p1In) + soloProgress * 0.055 - p1Out * 0.16;
    const tiltY = lerp(-0.18, -0.055, p1In) + soloProgress * 0.12 + p1Out * 0.18;
    const tiltX = lerp(0.05, 0.015, p1In) - soloProgress * 0.03;
    const rotateZ = lerp(-0.025, -0.008, p1In) + soloProgress * 0.016 - p1Out * 0.03;
    const opacity = clamp(p1In * (1 - p1Out), 0, 1);
    const blurPx = (1 - p1In) * 14 + p1Out * 10;
    p1 = {
      id: 'photo1',
      x,
      y,
      scale,
      rotateZ,
      tiltY,
      tiltX,
      opacity,
      blurPx,
      kenBurnsZoom: 1.0 + soloProgress * 0.075,
      kenBurnsPanX: lerp(-0.02, 0.015, soloProgress),
      kenBurnsPanY: lerp(0.01, -0.01, soloProgress),
      sheenPos: lerp(-0.4, 1.35, soloProgress),
      zOrder: 2,
    };
  } else {
    // Finale zoom-out entrance from upper-left into harmonious triptych left slot
    const f1 = smootherstep(25.9, 28.5, t);
    p1 = {
      id: 'photo1',
      x: lerp(0.14, 0.305, f1),
      y: lerp(0.14, 0.222, f1),
      scale: lerp(0.32, 0.415 + finaleBreath, f1),
      rotateZ: lerp(-0.1, -0.044, f1),
      tiltY: lerp(0.14, 0.025, f1),
      tiltX: 0,
      opacity: f1,
      blurPx: 0,
      kenBurnsZoom: 1.03,
      kenBurnsPanX: 0.01,
      kenBurnsPanY: 0,
      sheenPos: lerp(-0.3, 1.4, smootherstep(28.0, 33.5, t)),
      zOrder: 1,
    };
  }

  // --- PHOTO 2 POSE (Warm sunlit smile in golden bokeh) ---
  let p2: PhotoPose;
  if (t < 24.5) {
    const soloProgress = clamp((t - 13.0) / 6.6, 0, 1);
    const x = lerp(1.32, 0.5, p2In) + lerp(0, -0.45, p2Out);
    const y = lerp(0.41, 0.39, p2In) + lerp(0, -0.52, p2Out);
    const scale = lerp(0.82, 0.97, p2In) + soloProgress * 0.065 - p2Out * 0.14;
    const tiltY = lerp(-0.22, -0.05, p2In) + soloProgress * 0.11 + p2Out * 0.12;
    const tiltX = lerp(-0.03, 0.01, p2In) - soloProgress * 0.025;
    const rotateZ = lerp(0.03, 0.008, p2In) - soloProgress * 0.016 - p2Out * 0.02;
    const opacity = clamp(p2In * (1 - p2Out), 0, 1);
    const blurPx = (1 - p2In) * 10 + p2Out * 10;
    p2 = {
      id: 'photo2',
      x,
      y,
      scale,
      rotateZ,
      tiltY,
      tiltX,
      opacity,
      blurPx,
      kenBurnsZoom: 1.0 + soloProgress * 0.08,
      kenBurnsPanX: lerp(-0.018, 0.016, soloProgress),
      kenBurnsPanY: lerp(0.012, -0.012, soloProgress),
      sheenPos: lerp(-0.4, 1.35, soloProgress),
      zOrder: 3,
    };
  } else {
    // Finale zoom-out entrance from upper-right into harmonious triptych right slot
    const f2 = smootherstep(26.0, 28.6, t);
    p2 = {
      id: 'photo2',
      x: lerp(0.86, 0.695, f2),
      y: lerp(0.14, 0.222, f2),
      scale: lerp(0.32, 0.415 + finaleBreath, f2),
      rotateZ: lerp(0.1, 0.044, f2),
      tiltY: lerp(-0.14, -0.025, f2),
      tiltX: 0,
      opacity: f2,
      blurPx: 0,
      kenBurnsZoom: 1.03,
      kenBurnsPanX: 0,
      kenBurnsPanY: -0.005,
      sheenPos: lerp(-0.3, 1.4, smootherstep(28.3, 33.8, t)),
      zOrder: 2,
    };
  }

  // --- PHOTO 3 POSE (Couple portrait — flows seamlessly from Scene 4 straight into Finale centerpiece!) ---
  const solo3Progress = clamp((t - 19.6) / 6.2, 0, 1);
  const solo3X = 0.5;
  const solo3Y = lerp(0.58, 0.39, p3In);
  const solo3Scale = lerp(0.8, 0.96, p3In) + solo3Progress * 0.085;
  const solo3TiltY = lerp(0.12, 0.04, p3In) - solo3Progress * 0.07;
  const solo3TiltX = lerp(0.04, 0.01, p3In) - solo3Progress * 0.02;
  const solo3RotateZ = lerp(-0.015, 0.004, solo3Progress);

  const p3: PhotoPose = {
    id: 'photo3',
    x: lerp(solo3X, 0.5, finaleZoomOut),
    y: lerp(solo3Y, 0.462, finaleZoomOut),
    scale: lerp(solo3Scale, 0.455 + finaleBreath * 1.1, finaleZoomOut),
    rotateZ: lerp(solo3RotateZ, 0, finaleZoomOut),
    tiltY: lerp(solo3TiltY, 0, finaleZoomOut),
    tiltX: lerp(solo3TiltX, 0, finaleZoomOut),
    opacity: p3In,
    blurPx: (1 - p3In) * 10,
    kenBurnsZoom: lerp(1.0 + solo3Progress * 0.085, 1.02, finaleZoomOut),
    kenBurnsPanX: 0,
    kenBurnsPanY: lerp(0.01, -0.012, solo3Progress) * (1 - finaleZoomOut),
    sheenPos:
      t < 26.0
        ? lerp(-0.4, 1.35, solo3Progress)
        : lerp(-0.3, 1.4, smootherstep(28.5, 34.0, t)),
    zOrder: 4, // Always foreground centerpiece in finale triptych
  };

  // Continuous ambient camera drift for multi-plane parallax particles & sunbeams
  const cameraDriftX =
    Math.sin(t * 0.24) * 0.035 +
    p2In * 0.06 -
    p2Out * 0.04 -
    finaleZoomOut * 0.02;
  const cameraDriftY =
    Math.cos(t * 0.19) * 0.025 -
    p1In * 0.02 -
    p3In * 0.03 +
    finaleZoomOut * 0.05;
  const cameraZoom =
    1.0 +
    smootherstep(0, 6.2, t) * 0.08 +
    smootherstep(19.6, 25.6, t) * 0.07 -
    finaleZoomOut * 0.14;

  // Emotional warmth & music swell envelope (rises steadily across scenes, peaks in Scene 5)
  const musicIntensity = clamp(
    0.26 +
      0.16 * smootherstep(4.5, 11.5, t) +
      0.18 * smootherstep(12.5, 19.0, t) +
      0.18 * smootherstep(19.5, 25.5, t) +
      0.22 * smootherstep(25.8, 30.2, t) -
      0.06 * smootherstep(32.5, 34.0, t),
    0,
    1
  );

  const warmthIntensity = clamp(
    0.45 + 0.2 * smootherstep(5.5, 13.0, t) + 0.35 * finaleCardReveal,
    0,
    1
  );

  // Typography reveal windows (staggered, spacious, never colliding across transitions)
  const openingTitle = evalTextWindow(t, 0.45, 2.0, 4.7, 5.9, 34);
  const photo1Caption = evalTextWindow(t, 6.8, 8.2, 11.7, 12.6, 26);
  const photo2Caption = evalTextWindow(t, 13.7, 15.0, 18.3, 19.2, 26);
  const photo3Caption = evalTextWindow(t, 20.3, 21.6, 24.9, 25.8, 26);

  // Final scene staggered luxury greeting card messages (stay visible through ending!)
  const finalTitle = evalTextWindow(t, 27.2, 28.7, 0, 0, 26);
  const finalBody = evalTextWindow(t, 28.2, 29.8, 0, 0, 22);
  const finalSignature = evalTextWindow(t, 29.4, 30.9, 0, 0, 18);

  return {
    timeSec: t,
    progress,
    activeScene,
    cameraDriftX,
    cameraDriftY,
    cameraZoom,
    warmthIntensity,
    musicIntensity,
    finaleCardReveal,
    photos: [p1, p2, p3],
    openingTitle,
    photo1Caption,
    photo2Caption,
    photo3Caption,
    finalTitle,
    finalBody,
    finalSignature,
  };
}
