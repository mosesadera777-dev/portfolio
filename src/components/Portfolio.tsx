"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { bubbles, nav, profile, projects, skillGroups, type Pose } from "@/lib/content";

// WebGL only runs in the browser, so the 3D scene is loaded client-side only.
// This keeps `npm run build` free of "window is not defined" errors.
const Avatar3D = dynamic(() => import("./Avatar3D"), {
  ssr: false,
  loading: () => <div className="stage-note">Loading 3D avatar…</div>,
});

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const SECTION_POSE: Record<string, Pose> = {
  home: "wave",
  about: "idle",
  projects: "point",
  skills: "think",
  contact: "cheer",
};

// Poses that return to idle on their own after this many milliseconds.
const SECTION_HOLD: Record<string, number> = {
  home: 4500,
  about: 0,
  projects: 0,
  skills: 0,
  contact: 3500,
};

const CHIPS: { pose: Pose; label: string }[] = [
  { pose: "wave", label: "👋 Wave" },
  { pose: "point", label: "👉 Point" },
  { pose: "think", label: "🙌 Present" },
  { pose: "cheer", label: "🎉 Cheer" },
];

const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent("Hello Moses")}`;

function Fallback() {
  return (
    <div className="stage-note">
      <div className="fallback-emoji">🧑‍💻</div>
      <p>3D is not available on this device, but the portfolio works the same.</p>
    </div>
  );
}

export default function Portfolio() {
  const [pose, setPose] = useState<Pose>("idle");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cycle = useRef(0);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  const play = useCallback((next: Pose, holdMs = 0) => {
    window.clearTimeout(timer.current);
    setPose(next);
    if (holdMs > 0) {
      timer.current = window.setTimeout(() => setPose("idle"), holdMs);
    }
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onSection = useCallback(
    (id: string) => {
      play(SECTION_POSE[id] ?? "idle", SECTION_HOLD[id] ?? 0);
    },
    [play],
  );

  // Change pose as sections scroll into the middle of the screen.
  useEffect(() => {
    const els = nav
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) onSection(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onSection]);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    onSection(id);
  };

  const onAvatarClick = useCallback(() => {
    const order: Pose[] = ["wave", "cheer", "think", "point"];
    const next = order[cycle.current % order.length];
    cycle.current += 1;
    play(next, 3500);
  }, [play]);

  const onReady = useCallback(() => play("wave", 4500), [play]);

  return (
    <div className="app">
      <header className="nav">
        <button className="brand" onClick={() => go("home")} aria-label="Back to top">
          MA<span>.</span>
        </button>
        <nav aria-label="Sections">
          {nav.map((n) => (
            <button key={n.id} onClick={() => go(n.id)}>
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="layout">
        <aside className="stage" aria-label="Interactive 3D avatar">
          <div className="bubble" key={pose} role="status">
            {bubbles[pose]}
          </div>
          <div className="canvas-wrap" aria-hidden="true">
            {webgl === null ? (
              <div className="stage-note">Loading…</div>
            ) : webgl ? (
              <SceneBoundary fallback={<Fallback />}>
                <Avatar3D pose={pose} onAvatarClick={onAvatarClick} onReady={onReady} />
              </SceneBoundary>
            ) : (
              <Fallback />
            )}
          </div>
          <div className="chips">
            {CHIPS.map((c) => (
              <button key={c.pose} className={pose === c.pose ? "active" : ""} onClick={() => play(c.pose, 3500)}>
                {c.label}
              </button>
            ))}
          </div>
        </aside>

        <main className="content">
          <section id="home" className="section hero">
            <p className="eyebrow">Hello, world</p>
            <h1>
              I am <span className="grad">{profile.name}</span>
            </h1>
            <p className="role">{profile.role}</p>
            <p className="lead">{profile.tagline}</p>
            <div className="actions">
              <button className="btn primary" onClick={() => go("projects")}>
                View projects
              </button>
              <button className="btn ghost" onClick={() => go("contact")}>
                Get in touch
              </button>
            </div>
            <p className="hint">Tip: click the avatar, or hover around. He follows your cursor.</p>
          </section>

          <section id="about" className="section">
            <h2>About</h2>
            {profile.about.map((p) => (
              <p key={p} className="body">
                {p}
              </p>
            ))}
          </section>

          <section id="projects" className="section">
            <h2>Projects</h2>
            <div className="cards">
              {projects.map((p) => (
                <article key={p.title} className="card">
                  <div className="card-head">
                    <h3>{p.title}</h3>
                    <span className="status">{p.status}</span>
                  </div>
                  <p>{p.description}</p>
                  <div className="tags">
                    {p.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="links">
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      Visit site ↗
                    </a>
                    {p.repo && (
                      <a href={p.repo} target="_blank" rel="noopener noreferrer">
                        Source code ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="skills" className="section">
            <h2>Skills</h2>
            <div className="skill-grid">
              {skillGroups.map((g) => (
                <div key={g.title} className="card">
                  <h3>{g.title}</h3>
                  <div className="tags">
                    {g.items.map((i) => (
                      <span key={i} className="tag">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="contact" className="section">
            <h2>Contact</h2>
            <p className="body">
              Have a project, an internship, or just want to say hi? Write to me at{" "}
              <strong className="selectable">{profile.email}</strong>.
            </p>
            <div className="actions">
              <a className="btn primary" href={gmailLink} target="_blank" rel="noopener noreferrer">
                Write in Gmail ↗
              </a>
              <a className="btn ghost" href={`mailto:${profile.email}`}>
                Open mail app
              </a>
              <a className="btn ghost" href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            </div>
          </section>

          <footer className="footer">© 2026 {profile.name}. Built with Next.js and React Three Fiber.</footer>
        </main>
      </div>
    </div>
  );
}
