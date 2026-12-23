"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import { closeCase, openCase } from "@/lib/caseRoute";
import { gsap, useGSAP } from "@/lib/motion";
import { prefersStill } from "@/field/controller";
import { Action, OutArrow } from "./Action";
import styles from "./CaseStudy.module.css";

/** Each project's working model. Loaded the first time its case study opens. */
const INSTRUMENTS = {
  "pitchedge-ai": dynamic(() => import("@/instruments/Scorelines"), { ssr: false }),
  studybridge: dynamic(() => import("@/instruments/Translation"), { ssr: false }),
  "atlas-radio": dynamic(() => import("@/instruments/Teleport"), { ssr: false }),
  "nebula-vpn": dynamic(() => import("@/instruments/Keys"), { ssr: false }),
  "office-installer": dynamic(() => import("@/instruments/Problems"), { ssr: false }),
};

export function CaseStudy({ project, next, open }: { project: Project; next: Project; open: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  if (open && !shown) setShown(true);
  const Instrument = INSTRUMENTS[project.slug];
  const id = `case-${project.slug}`;

  useGSAP(
    () => {
      const dialog = ref.current!;
      const panel = dialog.firstElementChild as HTMLElement;
      const still = prefersStill();
      if (open) {
        if (!dialog.open) dialog.showModal();
        panel.scrollTop = 0;
        // Focus the scroll area, so the arrow keys and Page Down work straight away.
        panel.focus({ preventScroll: true });
        if (still) {
          // Not "all": that would also take the project's colour off the dialog.
          gsap.set([dialog, panel], { clearProps: "--veil,transform" });
          return;
        }
        gsap
          .timeline()
          .fromTo(dialog, { "--veil": 0 }, { "--veil": 1, duration: 0.5, ease: "none" })
          .fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.85, ease: "power4.out", clearProps: "transform" }, 0)
          .fromTo("[data-enter]", { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.07, ease: "power3.out", clearProps: "all" }, 0.28)
          .fromTo(`.${styles.route} li`, { "--drawn": 0 }, { "--drawn": 1, duration: 0.5, stagger: 0.14, ease: "power2.inOut" }, 0.7);
      } else if (dialog.open) {
        const finish = () => {
          dialog.close();
          setShown(false);
        };
        if (still) return finish();
        gsap.timeline({ onComplete: finish }).to(panel, { xPercent: 100, duration: 0.45, ease: "power3.in" }).to(dialog, { "--veil": 0, duration: 0.3 }, 0.12);
      }
    },
    { scope: ref, dependencies: [open] },
  );

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      style={{ "--signal": project.signal } as CSSProperties}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        closeCase();
      }}
      onClick={(e) => e.target === ref.current && closeCase()}
    >
      <div className={styles.panel} tabIndex={-1}>
        <header className={styles.head}>
          <button type="button" className={styles.close} onClick={closeCase}>
            Close
          </button>
          <h2 id={id} data-enter>
            {project.name}
          </h2>
          <p data-enter>{project.summary}</p>
          <ul className={styles.links} data-enter>
            {project.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener">
                  {l.label}
                  <OutArrow />
                </a>
              </li>
            ))}
          </ul>
        </header>

        <div className={styles.body}>
          <div className={styles.instrument} data-enter>
            {shown && <Instrument />}
          </div>

          <section aria-labelledby={`${id}-route`}>
            <h3 id={`${id}-route`}>How it fits together</h3>
            <ol className={styles.route}>
              {project.path.map((step) => (
                <li key={step.name}>
                  <strong>{step.name}</strong>
                  <span>{step.does}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby={`${id}-choices`}>
            <h3 id={`${id}-choices`}>Engineering decisions</h3>
            <div className={styles.highlights}>
              {project.highlights.map((h) => (
                <div key={h.title}>
                  <h4>{h.title}</h4>
                  <p>{h.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby={`${id}-stack`}>
            <h3 id={`${id}-stack`}>Built with</h3>
            <ul className={styles.stack}>
              {project.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            {project.note && <p className={styles.note}>{project.note}</p>}
          </section>

          <footer className={styles.foot}>
            <Action onClick={() => openCase(next.slug)}>Next: {next.name}</Action>
            <Action onClick={closeCase} quiet>
              Back to the page
            </Action>
          </footer>
        </div>
      </div>
    </dialog>
  );
}
