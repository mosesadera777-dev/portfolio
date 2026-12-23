"use client";

import { useEffect, useRef, useState } from "react";
import { Action } from "@/components/Action";
import { prefersStill } from "@/field/controller";
import { PROBLEMS, transcript, type Problem } from "./recordings";
import shared from "./instrument.module.css";
import styles from "./Problems.module.css";

const TAGS = { ok: "[ OK ]", warn: "[WARN]", stop: "[STOP]", ask: ">>" } as const;
const LINE_EVERY = 110;

/** Replays the installer on a PC with the chosen problem, and waits for an answer where the script does. */
export default function Problems() {
  const [problem, setProblem] = useState(PROBLEMS[0]);
  const [answered, setAnswered] = useState(false);
  // The first problem is there in full. Lines arrive one by one from the reader's first choice on.
  const [shown, setShown] = useState(Infinity);
  const screen = useRef<HTMLDivElement>(null);
  const lines = transcript(problem, answered);
  const waiting = !!problem.reply && !answered;

  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
    if (shown >= lines.length) return;
    const timer = window.setTimeout(() => setShown(shown + 1), LINE_EVERY);
    return () => window.clearTimeout(timer);
  }, [shown, lines.length, problem]);

  function play(next: Problem, reply: boolean, from: number) {
    setProblem(next);
    setAnswered(reply);
    setShown(prefersStill() ? Infinity : from);
  }

  return (
    <section className={shared.instrument} aria-labelledby="problems-title">
      <h3 id="problems-title">Give it a problem</h3>
      <p className={shared.intro}>Pick what&rsquo;s wrong with the PC. You see what the script says about it, and it waits for your answer like it does on a real one.</p>
      <div className={styles.layout}>
        <fieldset className={styles.choices}>
          <legend>What&rsquo;s wrong with the PC?</legend>
          {PROBLEMS.map((p) => (
            <label key={p.label}>
              <input type="radio" name="problem" checked={p === problem} onChange={() => play(p, false, 0)} />
              <span>{p.label}</span>
            </label>
          ))}
        </fieldset>
        <div>
          <div ref={screen} className={styles.screen} role="log" aria-label="The script’s window" tabIndex={0}>
            {lines.slice(0, shown).map(([kind, text], i) => (
              // With its kind in the key, a line never changes style in place, which would be measured too early.
              <p key={i + kind} data-kind={kind}>
                {kind in TAGS && <b>{TAGS[kind as keyof typeof TAGS]} </b>}
                {text}
              </p>
            ))}
          </div>
          <div className={styles.controls}>
            <Action onClick={() => (waiting ? play(problem, true, problem.ends ? 0 : lines.length) : play(problem, false, 0))}>{waiting ? problem.reply : "Play it again"}</Action>
          </div>
        </div>
      </div>
      <p className={shared.note}>This is a replay. The lines were recorded from the script and shortened. Nothing on your device is checked or changed.</p>
    </section>
  );
}
