import { GITHUB } from "@/lib/site";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <a href="#top" className={styles.name}>
        Moses Adera
      </a>
      <nav aria-label="Main">
        <a href="#work">Work</a>
        <a href="#stack">Stack</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <a href={GITHUB} target="_blank" rel="noopener" className={styles.github}>
          GitHub
        </a>
      </nav>
    </header>
  );
}
