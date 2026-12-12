import { interpolate } from "remotion";

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
};

export const smootherstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Non-overshooting Catmull-Rom / Hermite spline ported from keep-warm/src/anim.py.
 * Guarantees monotonic segments never overshoot keyframe values.
 */
export const crSplineClamped = (
  keys: ReadonlyArray<readonly [number, number]>,
  frame: number
): number => {
  if (keys.length === 0) return 0;
  if (keys.length === 1) return keys[0][1];
  if (frame <= keys[0][0]) return keys[0][1];
  if (frame >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];

  let idx = 0;
  for (let i = 0; i < keys.length - 1; i++) {
    if (frame >= keys[i][0] && frame <= keys[i + 1][0]) {
      idx = i;
      break;
    }
  }

  const [t0, y0] = keys[idx];
  const [t1, y1] = keys[idx + 1];
  const dt = Math.max(1e-6, t1 - t0);
  const u = clamp01((frame - t0) / dt);

  const prev = idx > 0 ? keys[idx - 1] : [t0 - dt, y0];
  const next = idx + 2 < keys.length ? keys[idx + 2] : [t1 + dt, y1];

  let m0 = ((y1 - prev[1]) / Math.max(1e-6, t1 - prev[0])) * dt;
  let m1 = ((next[1] - y0) / Math.max(1e-6, next[0] - t0)) * dt;

  const dy = y1 - y0;
  if (Math.abs(dy) < 1e-6) {
    m0 = 0;
    m1 = 0;
  } else {
    const a = m0 / dy;
    const b = m1 / dy;
    if (a < 0) m0 = 0;
    if (b < 0) m1 = 0;
    const norm = Math.hypot(Math.max(0, a), Math.max(0, b));
    if (norm > 3) {
      const scale = 3 / norm;
      m0 *= scale;
      m1 *= scale;
    }
  }

  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return h00 * y0 + h10 * m0 + h01 * y1 + h11 * m1;
};

/**
 * Deterministic damped spring follow-through (no browser timers, frame-accurate).
 */
export const springFollow = (
  frame: number,
  startFrame: number,
  from: number,
  to: number,
  stiffness = 0.16,
  damping = 0.72
): number => {
  if (frame <= startFrame) return from;
  const steps = Math.min(240, Math.floor(frame - startFrame));
  let x = from;
  let v = 0;
  for (let i = 0; i < steps; i++) {
    const f = (to - x) * stiffness;
    v = (v + f) * damping;
    x += v;
  }
  return x;
};

export const parallaxOffset = (
  cameraX: number,
  cameraY: number,
  depth: number
): { x: number; y: number } => ({
  x: -cameraX * depth,
  y: -cameraY * depth,
});

export const clampedInterpolate = (
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number]
): number =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/**
 * Deterministic beat-synced pulse (0..1) that peaks on every musical beat.
 */
export const beatPulse = (frame: number, fps = 30, bpm = 120): number => {
  const framesPerBeat = (60 / bpm) * fps;
  const phase = (frame % framesPerBeat) / framesPerBeat;
  return Math.exp(-phase * 5.5);
};
