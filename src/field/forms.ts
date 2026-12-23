import { scoreline } from "@/lib/scoreline";
import { LAND_BITS, LAND_SAMPLES } from "./land";

/**
 * The shapes the point field can take, one per project. Every point is [x, y, z, tone],
 * where tone runs from 0 (quiet, neutral) to 1 (the project's colour).
 * Pure and deterministic, so the WebGL scene and the still fallback draw the same thing.
 */
export const FORMS = ["pitchedge", "studybridge", "atlas", "nebula", "installer"] as const;
export type FormName = (typeof FORMS)[number];

export type P = [number, number, number, number];

/** How far the tunnel runs away from the viewer before its rings wrap round. */
export const TUNNEL_LENGTH = 11;
export const BRIDGE_HALF = 2.5;
/** Applied when drawing, not here, so travellers can move along the untilted deck. */
export const BRIDGE_YAW = 0.46;
export const BRIDGE_PITCH = 0.2;

/** Small seeded generator (mulberry32): the same field on every visit. */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tilt([x, y, z, tone]: P, yaw: number, pitch: number): P {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cx = Math.cos(pitch);
  const sx = Math.sin(pitch);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx, tone];
}

/** Every score from 0-0 to 6-6 as a tower, its height the probability from the real model. */
function scorelineTowers(): P[] {
  const { grid } = scoreline(1.6, 1.1, -0.1);
  const cells = 7;
  const pitch = 0.5;
  const half = 0.17;
  const step = 0.062;
  const out: P[] = [];
  for (let h = 0; h < cells; h++) {
    for (let a = 0; a < cells; a++) {
      const cx = (h - (cells - 1) / 2) * pitch;
      const cz = (a - (cells - 1) / 2) * pitch;
      const height = grid[h][a] * 18;
      const tone = h > a ? 1 : h === a ? 0.6 : 0.26;
      const layers = Math.max(1, Math.round(height / step));
      for (let l = 0; l <= layers; l++) {
        const y = l * step;
        for (let k = 0; k < 4; k++) {
          const t = -half + (k * 2 * half) / 4;
          out.push([cx + t, y, cz - half, tone], [cx + half, y, cz + t, tone], [cx - t, y, cz + half, tone], [cx - half, y, cz - t, tone]);
        }
      }
      for (let i = 1; i < 4; i++)
        for (let j = 1; j < 4; j++) out.push([cx - half + (i * half) / 2, layers * step, cz - half + (j * half) / 2, tone]);
    }
  }
  return out.map(([x, y, z, tone]) => tilt([x, y - 0.95, z, tone], -0.72, 0.42));
}

/** A tied-arch bridge. Points with a tone above 1 are travellers, which the shader moves along the deck. */
function bridge(): P[] {
  const out: P[] = [];
  const deck = (x: number) => 0.16 * (1 - (x / BRIDGE_HALF) ** 2) - 0.35;
  const arch = (x: number) => 1.75 * (1 - (x / 2.1) ** 2) - 0.35;
  for (let i = 0; i <= 150; i++) {
    const x = -BRIDGE_HALF + (i / 150) * BRIDGE_HALF * 2;
    for (let j = 0; j <= 6; j++) out.push([x, deck(x), -0.42 + j * 0.14, j === 0 || j === 6 ? 0.75 : 0.2]);
    for (const z of [-0.42, 0.42]) out.push([x, deck(x) - 0.08, z, 0.4]);
  }
  for (let i = 0; i <= 260; i++) {
    const x = -2.1 + (i / 260) * 4.2;
    for (const z of [-0.42, 0.42]) for (const lift of [0, 0.05, 0.1]) out.push([x, arch(x) + lift, z, 1]);
  }
  for (let i = 1; i < 18; i++) {
    const x = -2.1 + (i / 18) * 4.2;
    const top = arch(x);
    const bottom = deck(x);
    for (const z of [-0.42, 0.42]) for (let y = bottom; y < top; y += 0.07) out.push([x, y, z, 0.35]);
  }
  for (const x of [-2.1, 2.1])
    for (let y = -0.35; y > -1.1; y -= 0.05)
      for (let k = 0; k < 8; k++) out.push([x + Math.cos((k * Math.PI) / 4) * 0.1, y, Math.sin((k * Math.PI) / 4) * 0.42, 0.45]);
  // Still water under the span.
  for (let row = 0; row < 9; row++)
    for (let i = 0; i < 90; i++) out.push([-3 + (i / 89) * 6, -1.12 + Math.sin(i * 0.5 + row) * 0.012, -1.6 + row * 0.4, 0.06]);
  const rand = seeded(7);
  for (let i = 0; i < 320; i++) {
    const x = (rand() * 2 - 1) * BRIDGE_HALF;
    out.push([x, deck(x) + 0.1 + rand() * 0.16, (rand() * 2 - 1) * 0.34, 1.4]);
  }
  return out;
}

function landBits(): Uint8Array {
  const raw = atob(LAND_BITS);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Natural Earth land on an evenly sampled sphere, with a thin scatter of sea. */
function globe(): P[] {
  const bits = landBits();
  const land: P[] = [];
  const sea: P[] = [];
  const rand = seeded(3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const radius = 1.8;
  for (let i = 0; i < LAND_SAMPLES; i++) {
    const y = 1 - (2 * (i + 0.5)) / LAND_SAMPLES;
    const r = Math.sqrt(1 - y * y);
    const lon = golden * i;
    const p: P = [Math.sin(lon) * r * radius, y * radius, Math.cos(lon) * r * radius, 1];
    if (bits[i >> 3] & (1 << (i & 7))) land.push(p);
    else if (rand() < 0.22) sea.push([p[0], p[1], p[2], 0.05]);
  }
  return [...land, ...sea];
}

/** Rings down a curving tunnel, stored as [angle, radius, distance], with packets travelling along the wall. */
function tunnel(): P[] {
  const out: P[] = [];
  const rings = 46;
  for (let r = 0; r < rings; r++) {
    const marker = r % 6 === 0;
    const count = marker ? 150 : 84;
    for (let i = 0; i < count; i++) out.push([(i / count) * Math.PI * 2, marker ? 1.5 : 1.42, (r / rings) * TUNNEL_LENGTH, marker ? 0.9 : 0.16]);
  }
  // Packets: dashes that run along the wall, which also shows how the tunnel bends.
  for (let lane = 0; lane < 10; lane++)
    for (let i = 0; i < 330; i++) if ((i + lane * 13) % 55 < 24) out.push([((lane + 0.5) / 10) * Math.PI * 2, 1.36, (i / 330) * TUNNEL_LENGTH, 1]);
  return out;
}

/**
 * Five steps up, with a check mark standing on each. A mark's tone is 1.1 on the first step to 1.5 on
 * the last, which tells the shader in which order they appear.
 */
function stairs(): P[] {
  const run = 0.72;
  const rise = 0.4;
  const half = 0.7;
  const out: P[] = [];
  const marks: P[] = [];
  const turn = ([x, y, z, tone]: P): P => {
    const [tx, ty, tz] = tilt([x, y - 1.05, z, 0], 0.52, 0.36);
    return [tx + 0.12, ty, tz, tone];
  };
  for (let s = 0; s < 5; s++) {
    const left = (s - 2.5) * run;
    const top = (s + 1) * rise;
    for (let j = 0; j <= 25; j++) {
      const z = -half + (j / 25) * half * 2;
      for (let i = 1; i <= 14; i++) out.push([left + (i / 14) * run, top, z, 0.2]);
      for (let i = 1; i < 8; i++) out.push([left, top - (i / 8) * rise, z, 0.3]);
    }
    // The edge you would step on, then the outline of both sides.
    for (let j = 0; j <= 80; j++) for (const drop of [0, 0.018]) out.push([left, top - drop, -half + (j / 80) * half * 2, 0.95]);
    for (const z of [-half, half]) {
      const tone = z > 0 ? 0.8 : 0.4;
      for (let i = 0; i <= 30; i++) out.push([left + (i / 30) * run, top, z, tone]);
      for (let i = 0; i <= 15; i++) out.push([left, top - (i / 15) * rise, z, tone]);
    }
    for (let i = 0; i < 10; i++) for (let y = 0.04; y < top; y += 0.08) out.push([left + ((i + 0.5) / 10) * run, y, half, 0.14]);
    // Drawn after the turn, so every mark faces the reader.
    const [cx, cy, cz] = turn([left + run / 2, top + 0.17, 0, 0]);
    const corners = [[-0.17, 0], [-0.05, -0.13], [0.19, 0.17]];
    for (const [leg, count] of [[0, 14], [1, 30]]) {
      const [ax, ay] = corners[leg];
      const [bx, by] = corners[leg + 1];
      for (let i = 0; i <= count; i++) for (let k = 0; k < 5; k++) marks.push([cx + ax + ((bx - ax) * i) / count, cy + ay + ((by - ay) * i) / count + k * 0.017, cz, 1.1 + s * 0.1]);
    }
  }
  return [...out.map(turn), ...marks];
}

const BUILDERS: Record<FormName, () => P[]> = { pitchedge: scorelineTowers, studybridge: bridge, atlas: globe, nebula: tunnel, installer: stairs };

/** Turns a stored tunnel point into a position. The vertex shader repeats this with time added. */
export function tunnelPosition(angle: number, radius: number, distance: number): [number, number, number] {
  const far = distance / TUNNEL_LENGTH;
  return [
    Math.cos(angle) * radius + Math.sin(far * 2.6) * far * 2.7,
    Math.sin(angle) * radius + Math.sin(far * 3.4) * far * 0.9,
    2.4 - distance,
  ];
}

function fit(points: P[], count: number, rand: () => number): P[] {
  if (points.length >= count) return Array.from({ length: count }, (_, i) => points[Math.floor((i * points.length) / count)]);
  // Spare points become faint dust around the shape, which gives the scene depth.
  const dust: P[] = Array.from({ length: count - points.length }, () => {
    const angle = rand() * Math.PI * 2;
    const r = 2.4 + rand() * 2.6;
    return [Math.cos(angle) * r, (rand() * 2 - 1) * 2.2, Math.sin(angle) * r - 1, 0.02];
  });
  return [...points, ...dust];
}

export interface FieldBuffers {
  count: number;
  forms: Record<FormName, Float32Array>;
  seeds: Float32Array;
}

function* steps(count: number): Generator<void, FieldBuffers> {
  const rand = seeded(20261);
  // One shared shuffle, so drawing only the first part of the buffers thins every shape evenly.
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const forms = {} as Record<FormName, Float32Array>;
  for (const name of FORMS) {
    // Sorting left to right first means points travel short distances between shapes.
    const points = fit(BUILDERS[name](), count, rand);
    const across = (p: P) => (name === "nebula" && p[3] !== 0.02 ? Math.cos(p[0]) * p[1] : p[0]);
    points.sort((a, b) => across(a) - across(b));
    const data = new Float32Array(count * 4);
    points.forEach((p, i) => {
      const dusty = name === "nebula" && p[3] === 0.02;
      data.set(dusty ? [Math.atan2(p[1], p[0]), Math.hypot(p[0], p[1]) + 0.4, rand() * TUNNEL_LENGTH, 0.02] : p, order[i] * 4);
    });
    forms[name] = data;
    yield;
  }
  return { count, forms, seeds: Float32Array.from({ length: count }, () => rand()) };
}

export function buildField(count: number): FieldBuffers {
  const work = steps(count);
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
}

/** The same result, giving the browser a turn after each shape so scrolling and taps stay responsive. */
export async function buildFieldInSlices(count: number): Promise<FieldBuffers> {
  const work = steps(count);
  let step = work.next();
  while (!step.done) {
    await new Promise((resume) => setTimeout(resume));
    step = work.next();
  }
  return step.value;
}
