"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Pose } from "@/lib/content";

// Your character is cut into 6 pieces (public/avatar/*.png). These numbers are the
// position of each piece inside the original 1264x1264 picture, in pixels.
type Box = { x: number; y: number; w: number; h: number };
const PARTS: Record<string, Box> = {
  body: { x: 429, y: 240, w: 404, h: 995 },
  head: { x: 550, y: 30, w: 149, h: 242 },
  armL_up: { x: 412, y: 292, w: 112, h: 297 },
  armL_fore: { x: 396, y: 542, w: 90, h: 250 },
  armR_up: { x: 739, y: 290, w: 111, h: 299 },
  armR_fore: { x: 777, y: 542, w: 90, h: 250 },
};

// Joints (pivot points), same pixel coordinates.
type P = readonly [number, number];
const NECK: P = [628, 262];
const SH_L: P = [508, 322];
const EL_L: P = [445, 565];
const SH_R: P = [752, 322];
const EL_R: P = [812, 565];

const FILES = ["body", "head", "armL_up", "armL_fore", "armR_up", "armR_fore"];
const URLS = FILES.map((n) => `/avatar/${n}.png`);

const CX = 631; // horizontal centre of the character in the picture
const FEET_Y = 1233; // y of the soles in the picture
const HEIGHT = 2.6; // character height in scene units
const S = HEIGHT / 1203; // pixels -> scene units
const STAND_Y = -1.4; // where the feet are in the scene
const DEG = Math.PI / 180;

// A point of the picture, relative to the feet (y up).
const rel = (p: P): [number, number] => [(p[0] - CX) * S, (FEET_Y - p[1]) * S];
const pos3 = (p: P, z: number): [number, number, number] => {
  const [x, y] = rel(p);
  return [x, y, z];
};
const between = (child: P, parent: P): [number, number, number] => [
  (child[0] - parent[0]) * S,
  (parent[1] - child[1]) * S,
  0.02,
];

function Piece({ tex, name, pivot, order }: { tex: THREE.Texture; name: string; pivot: P; order: number }) {
  const b = PARTS[name];
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  return (
    <mesh position={[(cx - pivot[0]) * S, (pivot[1] - cy) * S, 0]} renderOrder={order}>
      <planeGeometry args={[b.w * S, b.h * S]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

export default function Puppet({ pose, onAvatarClick }: { pose: Pose; onAvatarClick: () => void }) {
  const gl = useThree((s) => s.gl);
  const textures = useLoader(THREE.TextureLoader, URLS);

  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
    });
  }, [textures]);

  const root = useRef<THREE.Group>(null);
  const headG = useRef<THREE.Group>(null);
  const luG = useRef<THREE.Group>(null);
  const lfG = useRef<THREE.Group>(null);
  const ruG = useRef<THREE.Group>(null);
  const rfG = useRef<THREE.Group>(null);

  const poseRef = useRef<Pose>(pose);
  const calm = useRef(false);
  const mouse = useRef({ x: 0, y: 0, last: 0 });

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.3;
      mouse.current.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1);
      mouse.current.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1);
      mouse.current.last = performance.now();
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.body.style.cursor = "";
    };
  }, [gl]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const D = THREE.MathUtils.damp;
    const k = calm.current ? 0 : 1;
    const p = poseRef.current;

    // Joint targets in degrees. Positive = counter-clockwise on screen.
    let LU = -3 + Math.sin(t * 1.3) * 1.5 * k;
    let RU = 3 - Math.sin(t * 1.3) * 1.5 * k;
    let LF = 0;
    let RF = 0;
    let head = 0;
    let jump = 0;

    switch (p) {
      case "wave":
        RU = 150;
        RF = 12 + Math.sin(t * 9) * 22 * k;
        head = 5;
        break;
      case "point":
        LU = -80;
        LF = Math.sin(t * 3) * 3 * k;
        head = -6;
        break;
      case "think": // open-arms "presenting" gesture
        LU = -42;
        RU = 42;
        LF = -28;
        RF = 28;
        head = -6;
        break;
      case "cheer":
        LU = -150;
        RU = 150;
        LF = -12 + Math.sin(t * 10) * 12 * k;
        RF = 12 + Math.sin(t * 10 + Math.PI) * 12 * k;
        jump = Math.abs(Math.sin(t * 5)) * 0.1 * k;
        break;
      default:
        break;
    }

    // Where to look: the pointer, or a slow wander when it has been still for a while.
    const wander = performance.now() - mouse.current.last > 4000;
    const dx = wander ? Math.sin(t * 0.5) * 0.35 : mouse.current.x;
    const dy = wander ? Math.sin(t * 0.37) * 0.12 : mouse.current.y;

    if (root.current) {
      root.current.position.y = D(root.current.position.y, jump, 8, dt);
      root.current.scale.y = 1 + Math.sin(t * 1.6) * 0.006 * k;
      // Slight turn toward the cursor gives the flat pieces a feeling of depth.
      root.current.rotation.y = D(root.current.rotation.y, dx * 0.22, 4, dt);
      root.current.rotation.x = D(root.current.rotation.x, dy * 0.05, 4, dt);
    }
    if (headG.current) {
      headG.current.rotation.z = D(headG.current.rotation.z, head * DEG - dx * 0.12, 6, dt);
    }
    const joint = (g: THREE.Group | null, deg: number, lambda: number) => {
      if (g) g.rotation.z = D(g.rotation.z, deg * DEG, lambda, dt);
    };
    joint(luG.current, LU, 7);
    joint(lfG.current, LF, 10);
    joint(ruG.current, RU, 7);
    joint(rfG.current, RF, 10);
  });

  return (
    <group position={[0, STAND_Y, 0]}>
      {/* Pedestal */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.95, 1.05, 0.12, 48]} />
        <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.018, 12, 72]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}>
        <circleGeometry args={[0.45, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      <group
        ref={root}
        onClick={(e) => {
          e.stopPropagation();
          onAvatarClick();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <group position={[0, 0, 0]}>
          <Piece tex={textures[0]} name="body" pivot={[CX, FEET_Y]} order={1} />
        </group>

        <group ref={headG} position={pos3(NECK, 0.06)}>
          <Piece tex={textures[1]} name="head" pivot={NECK} order={2} />
        </group>

        <group ref={luG} position={pos3(SH_L, 0.1)}>
          <Piece tex={textures[2]} name="armL_up" pivot={SH_L} order={3} />
          <group ref={lfG} position={between(EL_L, SH_L)}>
            <Piece tex={textures[3]} name="armL_fore" pivot={EL_L} order={4} />
          </group>
        </group>

        <group ref={ruG} position={pos3(SH_R, 0.1)}>
          <Piece tex={textures[4]} name="armR_up" pivot={SH_R} order={5} />
          <group ref={rfG} position={between(EL_R, SH_R)}>
            <Piece tex={textures[5]} name="armR_fore" pivot={EL_R} order={6} />
          </group>
        </group>
      </group>
    </group>
  );
}
