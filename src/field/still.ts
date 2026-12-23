import { BRIDGE_PITCH, BRIDGE_YAW, FORMS, tilt, tunnelPosition, type FieldBuffers } from "./forms";
import type { FieldState } from "./controller";

/** Matches the WebGL camera: 35 degree field of view, nine units back. */
export const CAMERA_DISTANCE = 9;
export const CAMERA_FOV = 35;
const FOCAL = 1 / Math.tan((CAMERA_FOV * Math.PI) / 360);

/** Turns the globe so that it opens on East Africa. */
export const GLOBE_START = -0.85;
export const GLOBE_PITCH = 0.32;

/**
 * Draws one frame of the field on a 2D canvas. Used when motion is reduced, WebGL is missing
 * or the device is too slow, and to fill the stage before the 3D code has loaded.
 */
export function drawStill(canvas: HTMLCanvasElement, field: FieldBuffers, state: FieldState, active: number, dpr: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const name = FORMS[active];
  const data = field.forms[name];
  const { r, g, b } = state.accent;
  const lit = `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;
  const cosP = Math.cos(GLOBE_PITCH);
  const sinP = Math.sin(GLOBE_PITCH);

  for (let i = 0; i < field.count; i++) {
    let x = data[i * 4];
    let y = data[i * 4 + 1];
    let z = data[i * 4 + 2];
    const tone = Math.min(1, data[i * 4 + 3]);
    let fade = 1;
    if (name === "atlas") {
      const spunX = x * Math.cos(GLOBE_START) + z * Math.sin(GLOBE_START);
      const spunZ = -x * Math.sin(GLOBE_START) + z * Math.cos(GLOBE_START);
      x = spunX;
      z = y * sinP + spunZ * cosP;
      y = y * cosP - spunZ * sinP;
      fade = z < 0 ? 0.12 : 1;
    } else if (name === "studybridge") {
      [x, y, z] = tilt([x, y, z, 0], BRIDGE_YAW, BRIDGE_PITCH);
    } else if (name === "nebula") {
      fade = 1 - (z / 11) ** 2;
      [x, y, z] = tunnelPosition(x, y, z);
    }
    const depth = CAMERA_DISTANCE - z * state.scale;
    if (depth < 0.5) continue;
    const px = (((FOCAL * x * state.scale) / depth) * h) / 2 + (w / 2) * (1 + state.x);
    const py = (h / 2) * (1 - state.y) - (((FOCAL * y * state.scale) / depth) * h) / 2;
    const size = ((1.45 + tone * 1.15) * CAMERA_DISTANCE) / depth;
    ctx.globalAlpha = (0.32 + tone * 0.68) * fade;
    ctx.fillStyle = tone > 0.3 ? lit : "#c3cbc9";
    ctx.fillRect(px - size / 2, py - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}
