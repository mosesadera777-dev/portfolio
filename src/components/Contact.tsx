"use client";

import { useRef, useState, type FormEvent } from "react";
import { EMAIL, gmailFor, mailtoFor, MESSAGE_MAX, validateContact, type ContactErrors, type ContactFields } from "@/lib/contact";
import { gsap, MOTION, SplitText, useGSAP } from "@/lib/motion";
import { GITHUB } from "@/lib/site";
import { Action, OutArrow } from "./Action";
import styles from "./Contact.module.css";

const EMPTY: ContactFields = { name: "", email: "", message: "" };
const ORDER = ["name", "email", "message"] as const;

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [tried, setTried] = useState(false);
  const [drafted, setDrafted] = useState(false);
  const [copied, setCopied] = useState("");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        SplitText.create("h2", {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          aria: "none",
          autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: ref.current, start: "top 65%", once: true } }),
        });
      });
    },
    { scope: ref },
  );

  function update(key: keyof ContactFields, value: string) {
    const next = { ...fields, [key]: value };
    setFields(next);
    setDrafted(false);
    // Stay quiet until the first attempt, then clear each error as soon as it is fixed.
    if (tried) setErrors(validateContact(next));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validateContact(fields);
    setTried(true);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      setDrafted(false);
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    window.location.href = mailtoFor(fields);
    setDrafted(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied("Copied");
    } catch {
      setCopied("Couldn’t copy. Select the address instead.");
    }
    window.setTimeout(() => setCopied(""), 2600);
  }

  const describe = (key: keyof ContactFields) => ({
    name: key,
    id: `contact-${key}`,
    value: fields[key],
    onChange: (e: { target: { value: string } }) => update(key, e.target.value),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
    "aria-required": true,
  });
  const error = (key: keyof ContactFields) =>
    errors[key] && (
      <p id={`contact-${key}-error`} className={styles.error}>
        {errors[key]}
      </p>
    );

  return (
    <section ref={ref} id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.grid}>
        <div>
          <h2 id="contact-title">Tell me what you&rsquo;re building.</h2>
          <p className={styles.invite}>A project, an internship, or just to say hi.</p>
          <dl className={styles.ways}>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <button type="button" onClick={copy}>
                  Copy<span className="visually-hidden"> email address</span>
                </button>
                <span role="status">{copied}</span>
              </dd>
            </div>
            <div>
              <dt>GitHub</dt>
              <dd>
                <a href={GITHUB} target="_blank" rel="noopener">
                  mosesadera777-dev <OutArrow />
                </a>
              </dd>
            </div>
            <div>
              <dt>Telegram</dt>
              <dd>
                <a href="https://t.me/pitchedgeai" target="_blank" rel="noopener">
                  @pitchedgeai <OutArrow />
                </a>
                <a href="https://t.me/StudyBridge7_bot" target="_blank" rel="noopener">
                  @StudyBridge7_bot <OutArrow />
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <form onSubmit={submit} noValidate className={styles.form}>
          <div>
            <label htmlFor="contact-name">Your name</label>
            <input type="text" autoComplete="name" {...describe("name")} />
            {error("name")}
          </div>
          <div>
            <label htmlFor="contact-email">Your email</label>
            <input type="email" autoComplete="email" inputMode="email" {...describe("email")} />
            {error("email")}
          </div>
          <div>
            <label htmlFor="contact-message">Message</label>
            <textarea rows={5} {...describe("message")} />
            {error("message")}
            {fields.message.length > MESSAGE_MAX * 0.8 && (
              <p className={styles.count}>
                {fields.message.length} of {MESSAGE_MAX} characters
              </p>
            )}
          </div>
          <div className={styles.send}>
            <Action type="submit">Write the email</Action>
            <p>This opens a draft in your email app. Nothing is sent from this page.</p>
          </div>
          <p role="status" className={styles.status}>
            {drafted && (
              <>
                Your email app should have a draft ready to send. Nothing opened?{" "}
                <a href={gmailFor(fields)} target="_blank" rel="noopener">
                  Open the draft in Gmail
                </a>
              </>
            )}
          </p>
        </form>
      </div>
      <footer className={styles.foot}>
        <p>© {new Date().getFullYear()} Moses Adera</p>
        <a href="#top">Back to the top</a>
      </footer>
    </section>
  );
}
