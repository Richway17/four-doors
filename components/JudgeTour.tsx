"use client";
import { useState } from "react";

const STEPS = [
  { label: "Create a real Pay Address (SDK)", target: "demo" },
  { label: "Lock a vault for a beneficiary", target: "demo" },
  { label: "Try early release. Watch it get blocked", target: "demo" },
  { label: "Confirm with 2 guardians, release, read the certificate", target: "demo" },
  { label: "See why existing options fail", target: "problem-heading" },
  { label: "Check the judging map and real-vs-simulated honesty", target: "judging-heading" },
];

export default function JudgeTour() {
  const [done, setDone] = useState<boolean[]>(STEPS.map(() => false));
  const go = (i: number) => {
    const el = document.getElementById(STEPS[i].target);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setDone((d) => d.map((v, j) => (j === i ? true : v)));
  };
  const count = done.filter(Boolean).length;
  return (
    <div className="tour" role="region" aria-label="Two-minute judge tour">
      <div className="tour-head">
        <strong>Judge tour · 2 minutes</strong>
        <span className="tour-count">{count}/{STEPS.length}</span>
      </div>
      <div className="tour-bar"><span style={{ width: `${(count / STEPS.length) * 100}%` }} /></div>
      <ol className="tour-steps">
        {STEPS.map((s, i) => (
          <li key={s.label}>
            <button type="button" className={done[i] ? "done" : ""} onClick={() => go(i)}>
              <span className="tour-dot">{done[i] ? "✓" : i + 1}</span> {s.label}
            </button>
          </li>
        ))}
      </ol>
      {count === STEPS.length && <p className="tour-fin">Tour complete. Every step above is live in this page, nothing is a mockup.</p>}
    </div>
  );
}
