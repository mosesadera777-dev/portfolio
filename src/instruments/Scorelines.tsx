"use client";

import { useState, type CSSProperties } from "react";
import { percent, scoreline } from "@/lib/scoreline";
import shared from "./instrument.module.css";
import styles from "./Scorelines.module.css";

const SHOWN = [0, 1, 2, 3, 4, 5];

/** The scoreline model from PitchEdge, with its three inputs exposed. */
export default function Scorelines() {
  const [home, setHome] = useState(1.6);
  const [away, setAway] = useState(1.1);
  const [rho, setRho] = useState(-0.1);
  const result = scoreline(home, away, rho);
  const peak = Math.max(...result.grid.flat());
  const outcomes = [
    { label: "Home win", p: result.home },
    { label: "Draw", p: result.draw },
    { label: "Away win", p: result.away },
  ];

  return (
    <section className={shared.instrument} aria-labelledby="scorelines-title">
      <h3 id="scorelines-title">Try the model</h3>
      <p className={shared.intro}>Set how many goals each side is expected to score. This runs the same scoreline maths as PitchEdge, in your browser.</p>
      <div className={styles.layout}>
        <div>
          <div className={styles.sliders}>
            <label>
              <span>Home expected goals</span>
              <output>{home.toFixed(2)}</output>
              <input type="range" min={0.2} max={3.5} step={0.05} value={home} onChange={(e) => setHome(Number(e.target.value))} />
            </label>
            <label>
              <span>Away expected goals</span>
              <output>{away.toFixed(2)}</output>
              <input type="range" min={0.2} max={3.5} step={0.05} value={away} onChange={(e) => setAway(Number(e.target.value))} />
            </label>
            <label>
              <span>Low-score correction</span>
              <output>{rho.toFixed(2).replace("-", "−")}</output>
              <input type="range" min={-0.2} max={0.1} step={0.01} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
            </label>
          </div>
          <p className={styles.hint}>Goals alone make 0–0 and 1–1 look too rare. A negative correction, called Dixon-Coles, puts them back.</p>
          <dl className={styles.outcomes}>
            {outcomes.map((o) => (
              <div key={o.label}>
                <dt>{o.label}</dt>
                <dd>{percent(o.p)}</dd>
                <span aria-hidden="true" style={{ transform: `scaleX(${o.p})` }} />
              </div>
            ))}
          </dl>
        </div>
        <table className={styles.grid}>
          <caption>Chance of each score</caption>
          <thead>
            <tr>
              <td />
              {SHOWN.map((a) => (
                <th key={a} scope="col">
                  <span className="visually-hidden">Away </span>
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SHOWN.map((h) => (
              <tr key={h}>
                <th scope="row">
                  <span className="visually-hidden">Home </span>
                  {h}
                </th>
                {SHOWN.map((a) => {
                  const p = result.grid[h][a];
                  const heat = p / peak;
                  return (
                    <td key={a} data-hot={heat >= 0.63 || undefined} style={{ "--heat": `${Math.round(heat * 100)}%` } as CSSProperties}>
                      {p < 0.0005 ? "0" : (p * 100).toFixed(1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={7}>Percent. Home goals run down, away goals run across.</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
