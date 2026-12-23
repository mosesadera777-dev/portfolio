"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import { PROJECTS, SHARED_STACK } from "@/data/projects";
import { gsap, MOTION, useGSAP, WIDE } from "@/lib/motion";
import styles from "./Stack.module.css";

/** Four coloured lines run down the table, one per project, with a stop at every tool it uses. */
export function Stack() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION, pinned: `${MOTION} and ${WIDE} and (min-height: 780px)` }, (context) => {
        if (!context.conditions?.motion) return;
        const pinned = !!context.conditions.pinned;
        const rows = gsap.utils.toArray<HTMLElement>("tbody tr");
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pinned ? ref.current : "table",
            start: pinned ? "top top" : "top 75%",
            end: pinned ? "+=110%" : "bottom 65%",
            pin: pinned,
            scrub: 0.5,
          },
        });
        timeline.from(`.${styles.lines} span`, { scaleY: 0, duration: rows.length });
        rows.forEach((row, i) => {
          const stops = row.querySelectorAll(`.${styles.stop}`);
          timeline.from(stops, { scale: 0, duration: 0.5, ease: "back.out(2.4)" }, i + 0.35);
        });
        timeline.to({}, { duration: 0.8 });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="stack" className={styles.section} aria-labelledby="stack-title">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <h2 id="stack-title">What each one runs on</h2>
          <p>Follow a colour down the page. Each stop is a tool that project uses.</p>
        </div>
        <div className={styles.frame}>
          <div className={styles.lines} aria-hidden="true">
            {PROJECTS.map((p) => (
              <span key={p.slug} style={{ background: p.signal }} />
            ))}
          </div>
          <table>
            <caption className="visually-hidden">Tools used by each project</caption>
            <thead>
              <tr>
                <th scope="col">Tool</th>
                {PROJECTS.map((p) => (
                  <th key={p.slug} scope="col" style={{ color: p.signal }}>
                    {/* Lets a joined name such as StudyBridge break between its words on a phone. */}
                    {p.name.split(/(?<=[a-z])(?=[A-Z])/).map((part) => (
                      <Fragment key={part}>
                        {part}
                        <wbr />
                      </Fragment>
                    ))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SHARED_STACK.map((row) => (
                <tr key={row.tool}>
                  <th scope="row">
                    <span>{row.tool}</span>
                    <small>{row.role}</small>
                  </th>
                  {row.used.map((used, i) => (
                    <td key={PROJECTS[i].slug} style={{ "--stop": PROJECTS[i].signal } as CSSProperties}>
                      {used && <span className={styles.stop} aria-hidden="true" />}
                      <span className="visually-hidden">{used ? "Yes" : "No"}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
