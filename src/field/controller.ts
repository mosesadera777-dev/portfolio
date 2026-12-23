import gsap from "gsap";
import { FORMS } from "./forms";
import { PROJECTS } from "@/data/projects";

/** Values the renderers read every frame. GSAP tweens them directly, outside React. */
export interface FieldState {
  /** Weight of each form; settles on a single 1. */
  mix: number[];
  /** Centre of the field in clip space, -1 to 1. */
  x: number;
  y: number;
  scale: number;
  /** Scroll progress through the current section: 0 to 1 in the hero, -0.5 to 0.5 for each project. */
  depth: number;
  accent: { r: number; g: number; b: number };
}

export interface Placement {
  x: number;
  y: number;
  scale: number;
}

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

const state: FieldState = { mix: FORMS.map((_, i) => (i === 0 ? 1 : 0)), x: 0.42, y: 0, scale: 1, depth: 0, accent: rgb(PROJECTS[0].signal) };
let active = 0;
let paused = false;
/** Whether the 3D scene is drawing. The flat picture is drawn once per change, so it needs the final values at once. */
let animated = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const field = {
  state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  active: () => active,
  paused: () => paused,

  setPaused(next: boolean) {
    paused = next;
    emit();
  },

  setAnimated(next: boolean) {
    animated = next;
    // The flat picture takes over, so whatever was still on its way arrives now.
    if (!next) gsap.getTweensOf([state, state.mix, state.accent]).forEach((tween) => tween.progress(1));
  },

  /** Morph the field into a project's form and move the page's accent colour with it. */
  tune(index: number) {
    if (index === active) return;
    active = index;
    document.documentElement.dataset.signal = PROJECTS[index].slug;
    const target = Object.fromEntries(FORMS.map((_, i) => [i, i === index ? 1 : 0]));
    const colour = rgb(PROJECTS[index].signal);
    if (!animated || prefersStill()) {
      Object.assign(state.mix, target);
      Object.assign(state.accent, colour);
    } else {
      gsap.to(state.mix, { ...target, duration: 1.5, ease: "power2.inOut", overwrite: true });
      gsap.to(state.accent, { ...colour, duration: 0.9, overwrite: true });
    }
    emit();
  },

  place(p: Placement, instant = false) {
    if (instant || !animated || prefersStill()) {
      gsap.killTweensOf(state, "x,y,scale");
      Object.assign(state, p);
      emit();
    } else {
      gsap.to(state, { ...p, duration: 1.5, ease: "power2.inOut", overwrite: "auto" });
    }
  },
};
