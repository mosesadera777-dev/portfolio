"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { field, prefersStill } from "./controller";
import type { FieldScene } from "./scene";
import styles from "./Field.module.css";

/** Phones and modest laptops get fewer points; the shapes stay readable at half density. */
function pointCount(): number {
  const small = window.matchMedia("(max-width: 860px)").matches;
  const modest = (navigator.hardwareConcurrency ?? 8) <= 4;
  return small ? 4600 : modest ? 6000 : 8600;
}

/** Renderers that draw on the processor. Browsers offer them as ordinary WebGL, so the name is the only sign. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function hasGraphicsChip(): boolean {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true, powerPreference: "low-power" });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !SOFTWARE.test(name);
}

/** Skip downloading three.js entirely when it won't be used. */
function wantsStill(): boolean {
  const { deviceMemory, connection } = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return prefersStill() || (deviceMemory ?? 8) <= 2 || connection?.saveData === true || !hasGraphicsChip();
}

/**
 * The stage behind the hero and the work section. It draws a still image first, then swaps in
 * the WebGL scene once the page is idle. The loop runs only while the stage is on screen, the
 * tab is visible and no case study is open.
 */
export function Field() {
  const stillRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = stillRef.current!;
    const host = liveRef.current!;
    const stage = stageRef.current!;
    const forced = new URLSearchParams(window.location.search).get("field") === "on";
    const cleanup = new AbortController();
    const { signal } = cleanup;

    let scene: FieldScene | null = null;
    let onScreen = true;
    let looping = false;
    let redraw = () => {};
    let stopWatching = () => {};

    const tick = (_t: number, delta: number) => scene?.render(delta, !field.paused());

    function updateLoop() {
      const should = !!scene && onScreen && !document.hidden && !document.querySelector("dialog[open]");
      if (should === looping) return;
      looping = should;
      if (should) {
        scene?.resume();
        gsap.ticker.add(tick);
      } else gsap.ticker.remove(tick);
    }

    function dropScene() {
      gsap.ticker.remove(tick);
      looping = false;
      scene?.dispose();
      scene = null;
      field.setAnimated(false);
      host.replaceChildren();
      still.style.opacity = "1";
      redraw();
    }

    async function start() {
      const [{ buildFieldInSlices }, { drawStill }] = await Promise.all([import("./forms"), import("./still")]);
      if (signal.aborted) return;
      const buffers = await buildFieldInSlices(pointCount());
      if (signal.aborted) return;
      let queued = 0;
      redraw = () => {
        if (scene || queued) return;
        queued = requestAnimationFrame(() => {
          queued = 0;
          drawStill(still, buffers, field.state, field.active(), Math.min(window.devicePixelRatio || 1, 2));
        });
      };
      redraw();
      gsap.fromTo(still, { opacity: 0 }, { opacity: 1, duration: prefersStill() ? 0 : 0.8 });

      if (!forced && wantsStill()) return;
      const { createScene } = await import("./scene");
      if (signal.aborted) return;
      // The canvas is made here, not by React, because a lost WebGL context can't be reused on the same element.
      const canvas = document.createElement("canvas");
      host.replaceChildren(canvas);
      try {
        scene = createScene({ canvas, buffers, state: field.state, force: forced, onTooSlow: dropScene });
      } catch {
        host.replaceChildren();
        return; // No usable WebGL: the still image stays.
      }
      field.setAnimated(true);
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (scene) dropScene(); }, { signal });
      scene.resize();
      updateLoop();
      gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.9 });
      gsap.to(still, { opacity: 0, duration: 0.9 });
    }

    const resize = new ResizeObserver(() => {
      scene?.resize();
      redraw();
    });
    resize.observe(stage);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      updateLoop();
    });
    visibility.observe(stage);
    const dialogs = new MutationObserver(updateLoop);
    dialogs.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", updateLoop, { signal });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      scene?.pointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2, true);
    };
    window.addEventListener("pointermove", move, { signal, passive: true });
    document.documentElement.addEventListener("pointerleave", () => scene?.pointer(0, 0, false), { signal });

    // The still image only needs a new frame when the form or its place changes.
    stopWatching = field.subscribe(() => redraw());

    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const pending = idle(() => void start(), { timeout: 1500 });

    return () => {
      cleanup.abort();
      cancelIdle(pending);
      resize.disconnect();
      visibility.disconnect();
      dialogs.disconnect();
      stopWatching();
      redraw = () => {};
      gsap.ticker.remove(tick);
      gsap.killTweensOf([still, ...host.children]);
      scene?.dispose();
      scene = null;
      field.setAnimated(false);
      host.replaceChildren();
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <canvas ref={stillRef} className={styles.still} />
      <div ref={liveRef} className={styles.live} />
    </div>
  );
}
