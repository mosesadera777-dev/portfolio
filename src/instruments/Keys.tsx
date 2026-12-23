"use client";

import { useState } from "react";
import { Action } from "@/components/Action";
import { generateKeypair, type Keypair } from "@/lib/keypair";
import shared from "./instrument.module.css";
import styles from "./Keys.module.css";

/** Makes a real WireGuard key pair and shows which half would leave the device. */
export default function Keys() {
  const [pair, setPair] = useState<Keypair | null>(null);
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState("");

  async function make() {
    try {
      setPair(await generateKeypair());
      setProblem("");
    } catch {
      setPair(null);
      setProblem("This browser can’t create X25519 keys. A current version of Chrome, Edge, Firefox or Safari can.");
    }
    setVisible(false);
  }

  return (
    <section className={shared.instrument} aria-labelledby="keys-title">
      <h3 id="keys-title">Make a key pair</h3>
      <p className={shared.intro}>Adding a device to NebulaVPN starts like this. Your browser creates both keys, and only one of them is ever sent.</p>
      <div className={styles.halves}>
        <div className={styles.kept}>
          <h4>Stays on your device</h4>
          <code>{pair ? (visible ? pair.privateKey : "•".repeat(44)) : "No key yet"}</code>
          {pair && (
            <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible}>
              {visible ? "Hide private key" : "Show private key"}
            </button>
          )}
        </div>
        <div className={styles.sent}>
          <h4>Sent to the server</h4>
          <code>{pair ? pair.publicKey : "No key yet"}</code>
        </div>
      </div>
      <div className={styles.controls}>
        <Action onClick={make}>{pair ? "Make another pair" : "Make a key pair"}</Action>
      </div>
      <p role="status" className={styles.problem}>
        {problem}
        <span className="visually-hidden">{pair ? "New key pair ready" : ""}</span>
      </p>
      <p className={shared.note}>These are real WireGuard keys, made in this tab and forgotten when you close it. Nothing is sent from this page.</p>
    </section>
  );
}
