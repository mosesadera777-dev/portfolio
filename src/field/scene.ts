import {
  BufferAttribute,
  BufferGeometry,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  Color,
} from "three";
import type { FieldState } from "./controller";
import { BRIDGE_HALF, BRIDGE_PITCH, BRIDGE_YAW, FORMS, TUNNEL_LENGTH, type FieldBuffers } from "./forms";
import { CAMERA_DISTANCE, CAMERA_FOV, GLOBE_PITCH, GLOBE_START } from "./still";

const f = (n: number) => n.toFixed(4);

/** One draw call. Each point carries its place in every form, and `uMix` blends between them. */
const VERTEX = /* glsl */ `
attribute vec4 aPitchedge, aStudybridge, aAtlas, aNebula, aInstaller;
attribute float aSeed;
uniform float uTime, uSize, uScale, uAspect, uDepth, uPush;
uniform vec2 uShift, uPointer;
uniform float uMix[${FORMS.length}];
varying float vTone, vFade;

vec3 yaw(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
vec3 pitch(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }

void main() {
  // Points leave at slightly different times. Any set of weights gives a valid blend, so a morph can be interrupted.
  float late = aSeed * 0.35;
  float w[${FORMS.length}];
  float total = 0.0;
  float most = 0.0;
  for (int i = 0; i < ${FORMS.length}; i++) {
    w[i] = smoothstep(late, late + 0.65, uMix[i]) + uMix[i] * 0.001;
    total += w[i];
  }
  for (int i = 0; i < ${FORMS.length}; i++) {
    w[i] /= total;
    most = max(most, w[i]);
  }

  vec3 towers = aPitchedge.xyz;

  vec3 bridge = aStudybridge.xyz;
  if (aStudybridge.w > 1.0) {
    float x = mod(bridge.x + uTime * (0.22 + aSeed * 0.16) + ${f(BRIDGE_HALF)}, ${f(BRIDGE_HALF * 2)}) - ${f(BRIDGE_HALF)};
    bridge.y += 0.16 * (bridge.x * bridge.x - x * x) / ${f(BRIDGE_HALF ** 2)};
    bridge.x = x;
  }
  bridge = pitch(yaw(bridge, ${f(BRIDGE_YAW)}), ${f(BRIDGE_PITCH)});

  vec3 globe = pitch(yaw(aAtlas.xyz, ${f(GLOBE_START)} + sin(uTime * 0.14) * 0.25 + uDepth * 0.9), ${f(GLOBE_PITCH)});
  float globeFade = mix(0.12, 1.0, smoothstep(-0.35, 0.35, globe.z));

  float along = mod(aNebula.z - uTime * 0.55 - uDepth * 3.0, ${f(TUNNEL_LENGTH)});
  float far = along / ${f(TUNNEL_LENGTH)};
  float turn = aNebula.x + uTime * 0.05;
  vec3 tunnel = vec3(
    cos(turn) * aNebula.y + sin(far * 2.6) * far * 2.7,
    sin(turn) * aNebula.y + sin(far * 3.4) * far * 0.9,
    2.4 - along);
  float tunnelFade = (1.0 - far * far) * smoothstep(0.0, 0.06, far);

  // The check marks appear step by step, stay for a while and start again.
  float mark = (aInstaller.w - 1.0) * 10.0;
  float beat = mod(uTime, 8.0);
  float markFade = mark > 0.5 ? smoothstep(mark * 0.55, mark * 0.55 + 0.3, beat) * (1.0 - smoothstep(7.5, 8.0, beat)) : 1.0;

  vec3 p = towers * w[0] + bridge * w[1] + globe * w[2] + tunnel * w[3] + aInstaller.xyz * w[4];
  float travel = 1.0 - most;
  p += travel * 0.55 * sin(vec3(1.7, 2.3, 1.1) * p.zxy + aSeed * 6.283 + uTime * 0.6);

  vTone = min(1.0, aPitchedge.w * w[0] + aStudybridge.w * w[1] + aAtlas.w * w[2] + aNebula.w * w[3] + aInstaller.w * w[4]);
  vFade = w[0] + w[1] + globeFade * w[2] + tunnelFade * w[3] + markFade * w[4];

  vec4 view = modelViewMatrix * vec4(p * uScale, 1.0);
  gl_Position = projectionMatrix * view;

  // The cursor parts the points around it, in screen space so it feels the same at any depth.
  vec2 ndc = gl_Position.xy / gl_Position.w + uShift;
  vec2 gap = (ndc - uPointer) * vec2(uAspect, 1.0);
  float near = exp(-dot(gap, gap) * 26.0) * uPush;
  ndc += normalize(gap + 1e-5) * near * 0.075 / vec2(uAspect, 1.0);
  gl_Position.xy = ndc * gl_Position.w;

  vTone = min(1.0, vTone + near * 0.7);
  gl_PointSize = uSize * (1.7 + vTone * 1.35 + near) * ${f(CAMERA_DISTANCE)} / -view.z;
}`;

const FRAGMENT = /* glsl */ `
precision mediump float;
uniform vec3 uAccent;
varying float vTone, vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float dot_ = 1.0 - smoothstep(0.32, 0.5, d);
  vec3 colour = mix(vec3(0.765, 0.796, 0.788), uAccent, smoothstep(0.1, 0.45, vTone));
  gl_FragColor = vec4(colour, dot_ * (0.32 + vTone * 0.68) * vFade);
}`;

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  buffers: FieldBuffers;
  state: FieldState;
  /** Accept software rendering. Only for screenshots and debugging. */
  force: boolean;
  /** Called when the device can't keep up even after the scene has been thinned. */
  onTooSlow: () => void;
}

/** Throws if WebGL is unavailable, so the caller can keep the still image. */
export function createScene({ canvas, buffers, state, force, onTooSlow }: SceneOptions) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !force });
  renderer.setClearColor(0x000000, 0);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(buffers.count * 3), 3));
  for (const name of FORMS) geometry.setAttribute(`a${name[0].toUpperCase()}${name.slice(1)}`, new BufferAttribute(buffers.forms[name], 4));
  geometry.setAttribute("aSeed", new BufferAttribute(buffers.seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 1 },
    uScale: { value: 1 },
    uAspect: { value: 1 },
    uDepth: { value: 0 },
    uPush: { value: 0 },
    uShift: { value: new Vector2() },
    uPointer: { value: new Vector2(9, 9) },
    uMix: { value: state.mix },
    uAccent: { value: new Color() },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 40);
  camera.position.z = CAMERA_DISTANCE;

  const pointer = { x: 9, y: 9, over: 0, leanX: 0, leanY: 0 };
  let dprCap = 1.75;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
    uniforms.uSize.value = dpr * Math.min(1.35, Math.max(1, h / 800));
  }

  // Watches real frame times: first draws fewer points, then hands back to the still image.
  let frames = 0;
  let spent = 0;
  let thinned = false;
  function governor(ms: number) {
    if (force || ms > 250) return;
    if (++frames <= 20) return;
    spent += ms;
    if (frames < 110) return;
    const average = spent / 90;
    frames = 0;
    spent = 0;
    if (average < 24) return;
    if (thinned) return onTooSlow();
    thinned = true;
    dprCap = 1;
    geometry.setDrawRange(0, Math.floor(buffers.count * 0.55));
    resize();
  }

  return {
    resize,
    pointer(x: number, y: number, over: boolean) {
      pointer.over = over ? 1 : 0;
      if (over) {
        // Jump to the entry point instead of sweeping in from the last position.
        if (uniforms.uPush.value < 0.02) uniforms.uPointer.value.set(x, y);
        pointer.x = x;
        pointer.y = y;
      }
    },
    /** Restart frame timing after a pause, so the gap isn't counted as a slow frame. */
    resume() {
      frames = 0;
      spent = 0;
    },
    render(ms: number, moving: boolean) {
      const dt = Math.min(ms, 50) / 1000;
      const ease = 1 - Math.exp(-dt * 9);
      if (moving) uniforms.uTime.value += dt;
      const at = uniforms.uPointer.value;
      at.x += (pointer.x - at.x) * ease;
      at.y += (pointer.y - at.y) * ease;
      uniforms.uPush.value += (pointer.over - uniforms.uPush.value) * ease * 0.6;
      pointer.leanX += ((pointer.over ? pointer.x - state.x : 0) - pointer.leanX) * ease * 0.25;
      pointer.leanY += ((pointer.over ? pointer.y - state.y : 0) - pointer.leanY) * ease * 0.25;
      // Eased, because the target jumps when one section hands over to the next.
      const depth = (uniforms.uDepth.value += (state.depth - uniforms.uDepth.value) * ease * 0.5);
      points.rotation.y = pointer.leanX * 0.22 + depth * 0.5;
      points.rotation.x = -pointer.leanY * 0.14;
      uniforms.uShift.value.set(state.x, state.y);
      uniforms.uScale.value = state.scale * (1 + depth * 0.14);
      // Raw values on purpose: the shader writes straight to the screen without colour conversion.
      uniforms.uAccent.value.r = state.accent.r;
      uniforms.uAccent.value.g = state.accent.g;
      uniforms.uAccent.value.b = state.accent.b;
      renderer.render(scene, camera);
      governor(ms);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type FieldScene = ReturnType<typeof createScene>;
