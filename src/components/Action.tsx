"use client";

import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { FINE_POINTER, gsap, MOTION, useGSAP } from "@/lib/motion";
import styles from "./Action.module.css";

type Shared = { children: ReactNode; quiet?: boolean };
type ActionProps = Shared & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

const isExternal = (href: string) => href.startsWith("http");

export function OutArrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Link or button. The solid kind leans towards the cursor; its label leans a little further. */
export function Action({ children, quiet = false, ...rest }: ActionProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const el = ref.current;
      if (!el || quiet || !contextSafe) return;
      const mm = gsap.matchMedia();
      mm.add(`${MOTION} and ${FINE_POINTER}`, () => {
        const label = el.firstElementChild;
        const spring = { duration: 0.5, ease: "power3.out" };
        const x = gsap.quickTo(el, "x", spring);
        const y = gsap.quickTo(el, "y", spring);
        const lx = gsap.quickTo(label, "x", spring);
        const ly = gsap.quickTo(label, "y", spring);
        const move = (e: PointerEvent) => {
          const box = el.getBoundingClientRect();
          const dx = e.clientX - (box.left + box.width / 2);
          const dy = e.clientY - (box.top + box.height / 2);
          x(dx * 0.18);
          y(dy * 0.28);
          lx(dx * 0.08);
          ly(dy * 0.12);
        };
        const leave = () => [x, y, lx, ly].forEach((to) => to(0));
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref, dependencies: [quiet] },
  );

  const className = quiet ? styles.quiet : styles.solid;
  if (rest.href !== undefined) {
    const out = isExternal(rest.href);
    return (
      <a {...rest} ref={ref as React.RefObject<HTMLAnchorElement>} className={className} {...(out ? { target: "_blank", rel: "noopener" } : {})}>
        <span>{children}</span>
        {out && <OutArrow />}
      </a>
    );
  }
  return (
    <button type="button" {...rest} ref={ref as React.RefObject<HTMLButtonElement>} className={className}>
      <span>{children}</span>
    </button>
  );
}
