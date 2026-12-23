"use client";

import { useRef } from "react";
import { PROJECTS, type Project } from "@/data/projects";
import { field, prefersStill } from "@/field/controller";
import { openCase, useOpenCase } from "@/lib/caseRoute";
import { FINE_POINTER, gsap, MOTION, ScrollTrigger, useGSAP, WIDE } from "@/lib/motion";
import { GITHUB } from "@/lib/site";
import { Action } from "./Action";
import { CaseStudy } from "./CaseStudy";
import styles from "./Work.module.css";

function Plate({ project }: { project: Project }) {
  const [first] = project.links;
  return (
    <article className={styles.plate} data-plate>
      <h2 id={`${project.slug}-title`}>{project.name}</h2>
      <p className={styles.line}>{project.line}</p>
      <dl>
        {project.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.actions}>
        <Action onClick={() => openCase(project.slug)} aria-haspopup="dialog" aria-describedby={`${project.slug}-title`}>
          Open the case study
        </Action>
        <Action href={first.href} quiet>
          {first.href.startsWith(GITHUB) ? "See it on GitHub" : "Visit the live site"}
          <span className="visually-hidden"> for {project.name}</span>
        </Action>
      </div>
    </article>
  );
}

export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const open = useOpenCase();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const sections = gsap.utils.toArray<HTMLElement>("[data-project]");

      // The field takes each project's shape as its section arrives, on the side its plate leaves free.
      mm.add({ wide: WIDE, narrow: "(max-width: 860px)" }, (context) => {
        const wide = !!context.conditions?.wide;
        sections.forEach((section, i) => {
          const enter = () => {
            field.tune(i);
            field.place(wide ? { x: i % 2 ? -0.42 : 0.42, y: 0, scale: 1.12 } : { x: 0, y: 0.42, scale: 0.56 });
          };
          ScrollTrigger.create({
            trigger: section,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: enter,
            onEnterBack: enter,
            onUpdate: (self) => {
              // Zero when the section is centred, so each form faces the reader head on there.
              if (!prefersStill()) field.state.depth = self.progress - 0.5;
            },
          });
        });
      });

      mm.add(MOTION, () => {
        sections.forEach((section) => {
          const plate = section.querySelector("[data-plate]");
          // It plays only once anyway. `once: true` would remove the trigger while GSAP is still counting
          // them, which crashes the page when it opens or reloads further down.
          gsap
            .timeline({ scrollTrigger: { trigger: plate, start: "top 82%" } })
            .from(plate, { clipPath: "inset(0 0 100% 0)", y: 40, duration: 1.1, ease: "power4.out", clearProps: "clipPath,transform" })
            .from(plate!.querySelectorAll("h2, p, dl > div, [class*=actions]"), { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", clearProps: "all" }, 0.2);
        });
      });

      // The hairline nearest the cursor brightens.
      mm.add(FINE_POINTER, () => {
        const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
        const move = (e: PointerEvent) => {
          const el = e.currentTarget as HTMLElement;
          const box = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - box.left}px`);
          el.style.setProperty("--my", `${e.clientY - box.top}px`);
        };
        plates.forEach((el) => el.addEventListener("pointermove", move));
        return () => plates.forEach((el) => el.removeEventListener("pointermove", move));
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} id="work" className={styles.work}>
      {PROJECTS.map((project, i) => (
        <section key={project.slug} id={project.slug} data-project data-side={i % 2 ? "right" : "left"} aria-labelledby={`${project.slug}-title`} className={styles.project}>
          <Plate project={project} />
          <p className={styles.reading}>{project.reading}</p>
        </section>
      ))}
      {PROJECTS.map((project, i) => (
        <CaseStudy key={project.slug} project={project} next={PROJECTS[(i + 1) % PROJECTS.length]} open={open === project.slug} />
      ))}
    </div>
  );
}
