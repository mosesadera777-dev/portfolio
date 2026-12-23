"use client";

import { useEffect, useRef, useState } from "react";
import { Action } from "@/components/Action";
import { findStations, type Station } from "@/lib/radio";
import shared from "./instrument.module.css";
import styles from "./Teleport.module.css";

type Status = "idle" | "searching" | "connecting" | "playing" | "failed";
const CONNECT_LIMIT = 9000;
const MAX_TRIES = 4;

/** Resolves once sound starts; rejects if the station is dead, slow or the attempt is replaced. */
function connect(audio: HTMLAudioElement, stream: string, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = new AbortController();
    const finish = (run: () => void) => {
      done.abort();
      window.clearTimeout(timer);
      run();
    };
    const fail = () => finish(() => reject(new Error("The station didn’t answer")));
    const timer = window.setTimeout(fail, CONNECT_LIMIT);
    audio.addEventListener("playing", () => finish(resolve), { signal: done.signal });
    audio.addEventListener("error", fail, { signal: done.signal });
    signal.addEventListener("abort", fail, { signal: done.signal });
    audio.src = stream;
    audio.play().catch(fail);
  });
}

/** A one-button version of Atlas Radio: a random live station from somewhere in the world. */
export default function Teleport() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const attempt = useRef<AbortController | null>(null);
  const pool = useRef<Station[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [station, setStation] = useState<Station | null>(null);

  function silence() {
    attempt.current?.abort();
    attempt.current = null;
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    // Drop the connection, otherwise the browser keeps downloading the live stream.
    audio.removeAttribute("src");
    audio.load();
  }

  useEffect(() => {
    const audio = audioRef.current;
    // Closing the case study must stop the sound and the download.
    return () => {
      attempt.current?.abort();
      audio?.pause();
      audio?.removeAttribute("src");
    };
  }, []);

  async function teleport() {
    silence();
    const mine = new AbortController();
    attempt.current = mine;
    setStatus("searching");
    setStation(null);
    try {
      for (let i = 0; i < MAX_TRIES; i++) {
        if (!pool.current.length) pool.current = await findStations(mine.signal);
        const candidate = pool.current.shift()!;
        if (mine.signal.aborted) return;
        setStation(candidate);
        setStatus("connecting");
        try {
          await connect(audioRef.current!, candidate.stream, mine.signal);
          if (!mine.signal.aborted) setStatus("playing");
          return;
        } catch {
          if (mine.signal.aborted) return;
        }
      }
      throw new Error("No station played");
    } catch {
      if (mine.signal.aborted) return;
      silence();
      setStation(null);
      setStatus("failed");
    }
  }

  function stop() {
    silence();
    setStatus("idle");
    setStation(null);
  }

  const busy = status === "searching" || status === "connecting";
  const headline = station ? station.name : status === "searching" ? "Looking for a station" : status === "failed" ? "No station answered" : "Off air";
  const detail =
    status === "playing"
      ? `Live${station?.country ? ` from ${station.country}` : ""}`
      : status === "connecting"
        ? `Connecting${station?.country ? ` to ${station.country}` : ""}`
        : status === "failed"
          ? "Check your connection and try again."
          : status === "searching"
            ? "Asking the Radio Browser directory"
            : "Press Teleport to hear somewhere else.";

  return (
    <section className={shared.instrument} aria-labelledby="teleport-title">
      <h3 id="teleport-title">Teleport to a station</h3>
      <p className={shared.intro}>One press finds a random live station and plays it here. It uses the same open directory as Atlas Radio.</p>
      <div className={styles.receiver} data-status={status}>
        <div className={styles.band} aria-hidden="true">
          <i />
        </div>
        <div role="status" className={styles.display}>
          <strong>{headline}</strong>
          <span>{detail}</span>
        </div>
      </div>
      <div className={styles.controls}>
        <Action onClick={teleport}>{status === "idle" || status === "failed" ? "Teleport" : "Teleport again"}</Action>
        {(busy || status === "playing") && (
          <Action onClick={stop} quiet>
            Stop
          </Action>
        )}
      </div>
      <p className={shared.note}>Stations are independent broadcasters picked at random, and the sound comes straight from them.</p>
      {/* Live radio has no captions to offer. */}
      <audio ref={audioRef} preload="none" />
    </section>
  );
}
