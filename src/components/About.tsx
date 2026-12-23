import { PROFILE } from "@/data/profile";
import styles from "./About.module.css";

export function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <h2 id="about-title">From Nairobi, heading for DevOps</h2>
      <div className={styles.columns}>
        <div className={styles.story}>
          {PROFILE.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl>
          {PROFILE.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
