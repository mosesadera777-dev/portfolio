"use client";

import { useState } from "react";
import { LANGUAGES, SENTENCES, type LanguageCode } from "./sentences";
import shared from "./instrument.module.css";
import styles from "./Translation.module.css";

/** Real mathematical markup, defined once and used on both sides. */
function Formula() {
  return (
    <math display="block" className={styles.formula}>
      <mrow>
        <msubsup>
          <mo largeop="true">∫</mo>
          <mi>a</mi>
          <mi>b</mi>
        </msubsup>
        <mi>f</mi>
        <mo stretchy="false">(</mo>
        <mi>x</mi>
        <mo stretchy="false">)</mo>
        <mspace width="0.17em" />
        <mi>d</mi>
        <mi>x</mi>
        <mo>=</mo>
        <mi>F</mi>
        <mo stretchy="false">(</mo>
        <mi>b</mi>
        <mo stretchy="false">)</mo>
        <mo>−</mo>
        <mi>F</mi>
        <mo stretchy="false">(</mo>
        <mi>a</mi>
        <mo stretchy="false">)</mo>
      </mrow>
    </math>
  );
}

function Side({ label, code, onChange }: { label: string; code: LanguageCode; onChange: (code: LanguageCode) => void }) {
  return (
    <div className={styles.side}>
      <label>
        <span>{label}</span>
        <select value={code} onChange={(e) => onChange(e.target.value as LanguageCode)}>
          {Object.entries(LANGUAGES).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.page}>
        <p key={code} lang={code} dir={code === "ar" ? "rtl" : "ltr"}>
          {SENTENCES[code]}
        </p>
        <Formula />
      </div>
    </div>
  );
}

export default function Translation() {
  const [from, setFrom] = useState<LanguageCode>("ru");
  const [to, setTo] = useState<LanguageCode>("en");
  return (
    <section className={shared.instrument} aria-labelledby="translation-title">
      <h3 id="translation-title">Change the language, keep the maths</h3>
      <p className={shared.intro}>Pick the language a lecture is given in and the one you think in. The words change. The formula doesn&rsquo;t.</p>
      <div className={styles.sides}>
        <Side label="Lecture" code={from} onChange={setFrom} />
        <Side label="You read" code={to} onChange={setTo} />
      </div>
      <p className={shared.note}>These seven sentences were written for this page. StudyBridge translates your own lectures.</p>
    </section>
  );
}
