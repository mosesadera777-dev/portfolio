"use client";

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Pose } from "@/lib/content";
import Puppet from "./PuppetAvatar";

// ✏️ Change these to restyle the avatar.
const COLORS = {
  skin: "#8a5a3c",
  skinDark: "#6f452d",
  hair: "#14110f",
  hoodie: "#4f46e5",
  hoodieDark: "#3a33b8",
  headphones: "#0f172a",
  accent: "#22d3ee",
  pedestal: "#111827",
};

const BASE_Y = -0.35;

type ArmTarget = { sx: number; sz: number; ex: number; ez: number };
type Targets = { L: ArmTarget; R: ArmTarget; jump: number };

// Arms are named by screen side: L is on the left of the screen, R on the right.
const REST_L: ArmTarget = { sx: 0, sz: -0.16, ex: -0.1, ez: 0 };
const REST_R: ArmTarget = { sx: 0, sz: 0.16, ex: -0.1, ez: 0 };

function getTargets(pose: Pose, t: number, calm: boolean): Targets {
  const k = calm ? 0 : 1;
  switch (pose) {
    case "wave":
      return {
        L: REST_L,
        R: { sx: 0, sz: 2.55, ex: 0, ez: 0.15 + Math.sin(t * 9) * 0.55 * k },
        jump: 0,
      };
    case "point":
      return { L: { sx: -0.25, sz: -1.55, ex: 0, ez: 0 }, R: REST_R, jump: 0 };
    case "think":
      return { L: REST_L, R: { sx: -0.55, sz: 0.35, ex: -2.1, ez: -0.35 }, jump: 0 };
    case "cheer":
      return {
        L: { sx: 0, sz: -2.7, ex: 0, ez: -0.2 + Math.sin(t * 10) * 0.2 * k },
        R: { sx: 0, sz: 2.7, ex: 0, ez: 0.2 + Math.sin(t * 10 + Math.PI) * 0.2 * k },
        jump: Math.abs(Math.sin(t * 5)) * 0.12 * k,
      };
    default:
      return { L: REST_L, R: REST_R, jump: 0 };
  }
}

function Arm({
  side,
  shoulderRef,
  elbowRef,
}: {
  side: 1 | -1;
  shoulderRef: RefObject<THREE.Group | null>;
  elbowRef: RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={shoulderRef} position={[side * 0.56, 0.36, 0]}>
      <mesh>
        <sphereGeometry args={[0.135, 24, 24]} />
        <meshStandardMaterial color={COLORS.hoodie} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.245, 0]}>
        <capsuleGeometry args={[0.105, 0.38, 8, 16]} />
        <meshStandardMaterial color={COLORS.hoodie} roughness={0.7} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.5, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.09, 0.32, 8, 16]} />
          <meshStandardMaterial color={COLORS.hoodie} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.56, 0]}>
          <sphereGeometry args={[0.115, 20, 20]} />
          <meshStandardMaterial color={COLORS.skin} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function Stars() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const r = 2.4 + Math.random() * 3;
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = Math.sin(a) * r - 2.5;
    }
    return arr;
  }, []);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.05;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#a5b4fc" sizeAttenuation transparent opacity={0.8} />
    </points>
  );
}

// Expanding rings behind the avatar, like a radio broadcast.
function Waves() {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t * 0.3 + i / 3) % 1;
      m.scale.setScalar(0.7 + phase * 1.5);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.3;
    });
  });
  return (
    <group position={[0, 0.45, -1.4]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el;
          }}
        >
          <ringGeometry args={[0.97, 1, 72]} />
          <meshBasicMaterial color={COLORS.accent} transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function Avatar({ pose, onAvatarClick }: { pose: Pose; onAvatarClick: () => void }) {
  const gl = useThree((s) => s.gl);

  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const pupilL = useRef<THREE.Mesh>(null);
  const pupilR = useRef<THREE.Mesh>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const shL = useRef<THREE.Group>(null);
  const elL = useRef<THREE.Group>(null);
  const shR = useRef<THREE.Group>(null);
  const elR = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]);

  const poseRef = useRef<Pose>(pose);
  const calm = useRef(false);
  const mouse = useRef({ x: 0, y: 0, last: 0 });
  const blink = useRef({ next: 2, until: 0 });

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Track the pointer anywhere on the page, relative to the avatar.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.35;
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
    const p = poseRef.current;

    // Where to look: the pointer, or a slow wander when it has been still for a while.
    const wander = performance.now() - mouse.current.last > 4000;
    const tx = wander ? Math.sin(t * 0.5) * 0.35 : mouse.current.x;
    const ty = wander ? Math.sin(t * 0.37) * 0.12 : mouse.current.y;

    const g = getTargets(p, t, calm.current);

    if (root.current) {
      const breathe = Math.sin(t * 1.6) * 0.012;
      root.current.position.y = D(root.current.position.y, BASE_Y + g.jump + breathe, 8, dt);
      root.current.rotation.y = D(root.current.rotation.y, tx * 0.18, 4, dt);
    }

    if (torso.current) {
      const s = Math.sin(t * 1.6) * 0.012;
      torso.current.scale.set(1.1 * (1 + s * 0.4), 1 + s, 0.85 * (1 + s * 0.4));
    }

    if (head.current) {
      head.current.rotation.y = D(head.current.rotation.y, tx * 0.7, 6, dt);
      head.current.rotation.x = D(head.current.rotation.x, ty * 0.4, 6, dt);
      head.current.rotation.z = D(head.current.rotation.z, -tx * 0.06 + (p === "think" ? 0.12 : 0), 5, dt);
    }

    for (const pupil of [pupilL.current, pupilR.current]) {
      if (!pupil) continue;
      pupil.position.x = D(pupil.position.x, tx * 0.035, 10, dt);
      pupil.position.y = D(pupil.position.y, -ty * 0.03, 10, dt);
    }

    // Blink
    if (t > blink.current.next) {
      blink.current.until = t + 0.12;
      blink.current.next = t + 2.5 + Math.random() * 3.5;
    }
    const closed = t < blink.current.until;
    for (const eye of [eyeL.current, eyeR.current]) {
      if (eye) eye.scale.y = D(eye.scale.y, closed ? 0.08 : 1, 30, dt);
    }

    // Bigger smile when excited
    if (mouth.current) {
      const target = p === "cheer" || p === "wave" ? 1.35 : 1;
      mouth.current.scale.x = D(mouth.current.scale.x, target, 8, dt);
      mouth.current.scale.y = D(mouth.current.scale.y, target, 8, dt);
    }

    // Arms
    const sway = Math.sin(t * 1.3) * 0.02;
    const moveArm = (sh: THREE.Group | null, el: THREE.Group | null, a: ArmTarget, sign: number) => {
      if (!sh || !el) return;
      sh.rotation.x = D(sh.rotation.x, a.sx, 7, dt);
      sh.rotation.z = D(sh.rotation.z, a.sz + sway * sign, 7, dt);
      el.rotation.x = D(el.rotation.x, a.ex, 7, dt);
      el.rotation.z = D(el.rotation.z, a.ez, 12, dt);
    };
    moveArm(shL.current, elL.current, g.L, -1);
    moveArm(shR.current, elR.current, g.R, 1);

    // Equalizer bars on the hoodie
    bars.current.forEach((b, i) => {
      if (b) b.scale.y = 0.6 + (Math.sin(t * (3 + i * 1.7) + i) * 0.5 + 0.5) * 1.4;
    });
  });

  return (
    <group
      ref={root}
      position={[0, BASE_Y, 0]}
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
      {/* Pedestal */}
      <mesh position={[0, -0.86, 0]}>
        <cylinderGeometry args={[0.95, 1.05, 0.12, 48]} />
        <meshStandardMaterial color={COLORS.pedestal} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, -0.795, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.018, 12, 72]} />
        <meshStandardMaterial color={COLORS.accent} emissive={COLORS.accent} emissiveIntensity={1.6} />
      </mesh>

      {/* Torso (hoodie) */}
      <mesh ref={torso} position={[0, -0.05, 0]}>
        <capsuleGeometry args={[0.46, 0.5, 12, 24]} />
        <meshStandardMaterial color={COLORS.hoodie} roughness={0.75} />
      </mesh>

      {/* Equalizer bars */}
      {[-0.07, 0, 0.07].map((x, i) => (
        <mesh
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          position={[x, 0.02, 0.4]}
        >
          <boxGeometry args={[0.035, 0.08, 0.02]} />
          <meshStandardMaterial color={COLORS.accent} emissive={COLORS.accent} emissiveIntensity={1.8} />
        </mesh>
      ))}

      {/* Collar + neck */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.07, 12, 32]} />
        <meshStandardMaterial color={COLORS.hoodieDark} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.25, 20]} />
        <meshStandardMaterial color={COLORS.skinDark} roughness={0.6} />
      </mesh>

      {/* Arms */}
      <Arm side={-1} shoulderRef={shL} elbowRef={elL} />
      <Arm side={1} shoulderRef={shR} elbowRef={elR} />

      {/* Head */}
      <group ref={head} position={[0, 1.18, 0]}>
        <mesh scale={[1, 1.05, 0.98]}>
          <sphereGeometry args={[0.48, 40, 40]} />
          <meshStandardMaterial color={COLORS.skin} roughness={0.55} />
        </mesh>

        {/* Hair */}
        <mesh position={[0, 0.1, -0.01]}>
          <sphereGeometry args={[0.5, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          <meshStandardMaterial color={COLORS.hair} roughness={0.9} />
        </mesh>

        {/* Ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.47, 0, 0]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.6} />
          </mesh>
        ))}

        {/* Eyes */}
        <group ref={eyeL} position={[-0.17, 0.06, 0.41]}>
          <mesh>
            <sphereGeometry args={[0.085, 20, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh ref={pupilL} position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color="#0b0b0f" roughness={0.2} />
            <mesh position={[0.015, 0.018, 0.035]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </mesh>
        </group>
        <group ref={eyeR} position={[0.17, 0.06, 0.41]}>
          <mesh>
            <sphereGeometry args={[0.085, 20, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh ref={pupilR} position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color="#0b0b0f" roughness={0.2} />
            <mesh position={[0.015, 0.018, 0.035]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </mesh>
        </group>

        {/* Nose + smile */}
        <mesh position={[0, -0.04, 0.46]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color={COLORS.skinDark} roughness={0.6} />
        </mesh>
        <mesh ref={mouth} position={[0, -0.12, 0.46]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.1, 0.014, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#2a1410" roughness={0.5} />
        </mesh>

        {/* Headphones */}
        <mesh position={[0, 0.02, 0]}>
          <torusGeometry args={[0.6, 0.03, 12, 56, Math.PI]} />
          <meshStandardMaterial color={COLORS.headphones} roughness={0.4} metalness={0.5} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.17, 0.17, 0.12, 28]} />
              <meshStandardMaterial color={COLORS.headphones} roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[0, -s * 0.065, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.02, 28]} />
              <meshStandardMaterial color={COLORS.accent} emissive={COLORS.accent} emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// If the photo pieces are missing or fail to load, fall back to the cartoon avatar.
class PuppetBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Props = {
  pose: Pose;
  onAvatarClick: () => void;
  onReady?: () => void;
};

export default function Avatar3D({ pose, onAvatarClick, onReady }: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.6], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onReady?.()}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[2.5, 3.5, 4]} intensity={2.2} />
      <pointLight position={[-3, 1.5, 2]} intensity={25} color="#22d3ee" />
      <pointLight position={[2.5, 2, -3]} intensity={30} color="#6366f1" />
      <Stars />
      <Waves />
      <PuppetBoundary fallback={<Avatar pose={pose} onAvatarClick={onAvatarClick} />}>
        <Suspense fallback={null}>
          <Puppet pose={pose} onAvatarClick={onAvatarClick} />
        </Suspense>
      </PuppetBoundary>
    </Canvas>
  );
}
