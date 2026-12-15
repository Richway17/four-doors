"use client";
import { useEffect, useState } from "react";

type Stage = "idle" | "sealed" | "grace" | "released";

export default function TrackerStrip() {
  const [stage, setStage] = useState<Stage>("idle");
  const [stamp, setStamp] = useState<string>("");
  useEffect(() => {
    const on = (s: Stage) => () => { setStage(s); setStamp(new Date().toLocaleTimeString()); };
    const a = on("sealed"), b = on("grace"), c = on("released");
    window.addEventListener("fd:sealed", a);
    window.addEventListener("fd:grace", b);
    window.addEventListener("fd:released", c);
    return () => { window.removeEventListener("fd:sealed", a); window.removeEventListener("fd:grace", b); window.removeEventListener("fd:released", c); };
  }, []);
  const steps: { id: Stage; label: string }[] = [
    { id: "sealed", label: "Vault sealed" },
    { id: "grace", label: "Grace protected" },
    { id: "released", label: "Released + certificate" },
  ];
  const idx = stage === "idle" ? -1 : steps.findIndex((s) => s.id === stage);
  return (
    <div className="tracker" role="region" aria-label="Live vault tracker">
      <div className="tracker-head"><strong>Live vault tracker</strong><span>{stage === "idle" ? "Waiting for your first vault below" : `Updated ${stamp}`}</span></div>
      <div className="tracker-steps">
        {steps.map((s, i) => (
          <div key={s.id} className={`tstep ${i <= idx ? "on" : ""}`}><span className="tdot">{i <= idx ? "✓" : i + 1}</span>{s.label}</div>
        ))}
      </div>
      <p className="muted small">This tracker updates live as you use the demo. It is the same state machine the automated tests verify.</p>
    </div>
  );
}
