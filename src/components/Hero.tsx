"use client";

import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/data/projects";
import { field, prefersStill } from "@/field/controller";
import { useActiveForm, useFieldPaused } from "@/field/useField";
import { gsap, MOTION, ScrollTrigger, SplitText, useGSAP, WIDE } from "@/lib/motion";
import { Action } from "./Action";
import { ProjectName } from "./ProjectName";
import styles from "./Hero.module.css";

const TURN_EVERY = 6500;

/** A tuning scale with a stop for each project. The needle and the point field follow it. */
function Dial({ inView }: { inView: boolean }) {
  const active = useActiveForm();
  const paused = useFieldPaused();
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!inView || paused || held || prefersStill()) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) field.tune((field.active() + 1) % PROJECTS.length);
    }, TURN_EVERY);
    return () => window.clearInterval(timer);
  }, [inView, paused, held]);

  return (
    <nav className={styles.dial} aria-label="Projects" data-intro data-dial>
      <div className={styles.reading}>
        <p>{PROJECTS[active].reading}</p>
        <button type="button" className={styles.pause} onClick={() => field.setPaused(!paused)}>
          {paused ? "Play motion" : "Pause motion"}
        </button>
      </div>
      <div className={styles.scale} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
        <span className={styles.ticks} aria-hidden="true" />
        <span className={styles.needle} aria-hidden="true" style={{ width: `${100 / PROJECTS.length}%`, transform: `translateX(${active * 100}%)` }} />
        <ul>
          {PROJECTS.map((p, i) => (
            <li key={p.slug}>
              <a
                href={`#${p.slug}`}
                data-active={i === active || undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && field.tune(i)}
                onFocus={() => {
                  setHeld(true);
                  field.tune(i);
                }}
                onBlur={() => setHeld(false)}
              >
                <ProjectName name={p.name} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ wide: WIDE, narrow: "(max-width: 860px)" }, (context) => {
        const spot = context.conditions?.wide ? { x: 0.44, y: 0.09, scale: 1.08 } : { x: 0, y: 0.52, scale: 0.47 };
        const atTop = window.scrollY < window.innerHeight * 0.4;
        if (atTop) field.place(spot, true);
        ScrollTrigger.create({
          trigger: ref.current,
          start: "top top",
          end: "bottom 55%",
          // Not onToggle: jumping straight past the hero would never report it as active.
          onLeave: () => setInView(false),
          onEnterBack: () => {
            setInView(true);
            field.place(spot);
          },
          onUpdate: (self) => {
            if (!prefersStill()) field.state.depth = self.progress;
          },
        });
      });

      mm.add(`${MOTION} and ${WIDE}`, () => {
        const root = document.documentElement;
        if (!root.classList.contains("intro")) return;
        const split = SplitText.create("h1", { type: "lines", mask: "lines", linesClass: "line", aria: "none" });
        root.classList.remove("intro");
        gsap
          .timeline({ defaults: { ease: "power4.out" }, onComplete: () => split.revert() })
          .from(split.lines, { yPercent: 105, duration: 1.25, stagger: 0.09 })
          .from("[data-rise]", { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.55)
          .from("[data-dial]", { autoAlpha: 0, duration: 0.8 }, 0.7)
          .from(`.${styles.ticks}`, { clipPath: "inset(0 100% 0 0)", duration: 1.6, ease: "power3.inOut" }, 0.7);
      });

      // The scroll cue drains as the reader leaves the top of the page.
      mm.add(MOTION, () => {
        gsap.fromTo(`.${styles.cue} i`, { scaleY: 1 }, { scaleY: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "45% top", scrub: 0.4 } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.words}>
        <h1 id="hero-title" data-intro>
          I build software that has to work live.
        </h1>
        <p className={styles.lead} data-intro data-rise>
          I&rsquo;m Moses Adera, a student from Nairobi working towards DevOps. These are my five projects: football forecasts, translated lectures, world radio, a private network and an Office installer.
        </p>
        <div className={styles.actions} data-intro data-rise>
          <Action href="#work">See the work</Action>
          <Action href="#contact" quiet>
            Write to me
          </Action>
        </div>
      </div>
      <a className={styles.cue} href="#work" data-intro data-rise>
        <span>Scroll</span>
        <i aria-hidden="true" />
      </a>
      <Dial inView={inView} />
    </section>
  );
}
