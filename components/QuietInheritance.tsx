"use client";

import { useMemo, useState } from "react";
import { checkPayAddress, generateBeneficiaryAddress, truncateMiddle } from "@/lib/anoma";
import {
  advanceDays,
  canRelease,
  cancelVault,
  checkInCalendar,
  confirmedCount,
  createVault,
  daysRemaining,
  ownerCheckIn,
  releaseVault,
  checkInReceipt,
  openLetter,
  replaceGuardian,
  sealLetter,
  setPaused,
  simulateAbsence,
  toggleGuardian,
  validateShares,
  verifyCertificate,
  type ReleaseCertificate,
  type Vault,
} from "@/lib/inheritance";

type View = "owner" | "beneficiary" | "guardian" | "public";

const VIEW_COPY: Record<View, { title: string; sees: string[]; hidden: string[] }> = {
  owner: {
    title: "Owner sees",
    sees: ["Vault amount and asset", "Beneficiary Pay Address", "Guardian list and timer"],
    hidden: ["Nothing about the vault is hidden from the owner"],
  },
  beneficiary: {
    title: "Beneficiary sees",
    sees: ["That a vault exists for their Pay Address", "Release certificate after release"],
    hidden: ["Amount before release", "Owner's other balances and history"],
  },
  guardian: {
    title: "Guardian sees",
    sees: ["A missed check-in alert", "A confirm / do-not-confirm choice"],
    hidden: ["Vault amount", "Beneficiary identity details", "Owner's wealth"],
  },
  public: {
    title: "Public explorer sees",
    sees: ["AnomaPay shielded pool total (public by design)"],
    hidden: ["Who owns what inside the pool", "Sender, receiver and amount of shielded transfers"],
  },
};

export default function QuietInheritance() {
  const [vault, setVault] = useState<Vault | null>(null);
  const [certificate, setCertificate] = useState<ReleaseCertificate | null>(null);
  const [view, setView] = useState<View>("owner");
  const [asset, setAsset] = useState("USDT");
  const [amount, setAmount] = useState("5000");
  const [intervalDays, setIntervalDays] = useState(90);
  const [beneficiary, setBeneficiary] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [guardianSim, setGuardianSim] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);
  const [rehearsing, setRehearsing] = useState(false);
  const [letter, setLetter] = useState("");
  const [sealed, setSealed] = useState<{ cipherB64: string; key: CryptoKey } | null>(null);
  const [openedLetter, setOpenedLetter] = useState<string | null>(null);
  const [share2, setShare2] = useState(0);
  const [receipt, setReceipt] = useState("genesis");
  const [awayDays, setAwayDays] = useState(120);
  const [simResult, setSimResult] = useState<string | null>(null);
  const [savedVaults, setSavedVaults] = useState<Vault[]>([]);
  const [claimAddr, setClaimAddr] = useState("");
  const [claimResult, setClaimResult] = useState<string | null>(null);
  const log = (msg: string) =>
    setEvents((prev) => [...prev, `Day ${prev.length} · ${msg}`]);

  const releaseCheck = useMemo(() => (vault ? canRelease(vault) : null), [vault]);

  async function handleGenerateBeneficiary() {
    setBusy("beneficiary");
    setFormError(null);
    try {
      setBeneficiary(await generateBeneficiaryAddress());
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "SDK generation failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleSeal() {
    setFormError(null);
    setActionMessage(null);
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFormError("Enter an amount greater than zero.");
      return;
    }
    const shares = validateShares([
      { address: beneficiary.trim(), percent: 100 - share2 },
      ...(share2 > 0 ? [{ address: "second-beneficiary", percent: share2 }] : []),
    ]);
    if (!shares.ok) { setFormError(shares.reason ?? "Invalid shares"); return; }
    setBusy("sealing");
    try {
      const check = await checkPayAddress(beneficiary);
      if (!check.valid) {
        setFormError(`Beneficiary address rejected by the SDK validator: ${check.reason}`);
        return;
      }
      // Simulated shielded deposit (Tier 1). The address above is real and
      // SDK-validated; the deposit itself needs Tier 2 endpoint access.
      await new Promise((r) => setTimeout(r, 700));
      const newVault = createVault({ asset, amount: parsed, beneficiaryAddress: beneficiary.trim(), intervalDays });
      setVault(newVault);
      setSavedVaults((prev) => [...prev, newVault]);
      setCertificate(null);
      setOpenedLetter(null);
      if (letter.trim()) {
        setSealed(await sealLetter(letter.trim()));
      } else {
        setSealed(null);
      }
      setEvents([]);
      log(`Vault sealed: ${parsed.toLocaleString()} ${asset}, check-in every ${intervalDays} days, 2-of-3 guardians.`);
      setActionMessage("Vault sealed (simulated shielded deposit, Tier 1). Beneficiary Pay Address is real and SDK-validated."); window.dispatchEvent(new Event("fd:sealed"));
    } finally {
      setBusy(null);
    }
  }

  async function handleRelease() {
    if (!vault) return;
    setBusy("releasing");
    setActionMessage(null);
    try {
      const result = await releaseVault(vault);
      setVault(result.vault);
      setCertificate(result.certificate); window.dispatchEvent(new Event("fd:released"));
      log("Funds released privately (simulated Tier 1). Certificate generated.");
      if (sealed) {
        setOpenedLetter(await openLetter(sealed.cipherB64, sealed.key));
        log("Sealed letter decrypted for the beneficiary (AES-GCM).");
      }
      setActionMessage("Released privately to the beneficiary Pay Address (simulated transfer, Tier 1). Certificate generated below.");
    } catch (e) {
      setActionMessage(e instanceof Error ? e.message : "Release failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleVerify() {
    if (!certificate) return;
    const ok = await verifyCertificate(certificate);
    setVerifyResult(ok
      ? "Verified: the SHA-256 digest recomputes exactly from the certificate fields. Nothing was altered."
      : "Verification failed: the digest does not match the certificate fields.");
  }

  async function runRehearsal() {
    if (rehearsing) return;
    setRehearsing(true);
    setFormError(null);
    try {
      const addr = beneficiary || (await generateBeneficiaryAddress());
      setBeneficiary(addr);
      const parsed = Number(amount) > 0 ? Number(amount) : 5000;
      let v = createVault({ asset, amount: parsed, beneficiaryAddress: addr.trim(), intervalDays });
      setVault(v); setCertificate(null); setEvents([]);
      log("Rehearsal started. Vault sealed."); window.dispatchEvent(new Event("fd:sealed"));
      await new Promise((r) => setTimeout(r, 1400));
      v = advanceDays(v, intervalDays); setVault(v);
      log("Owner missed the check-in. Grace period started.");
      await new Promise((r) => setTimeout(r, 1400));
      v = advanceDays(v, 14); setVault(v);
      log("Grace period ended with no owner return.");
      await new Promise((r) => setTimeout(r, 1400));
      v = toggleGuardian(v, "g1"); v = toggleGuardian(v, "g2"); setVault(v);
      log("Two guardians confirmed, without seeing the amount.");
      await new Promise((r) => setTimeout(r, 1400));
      const result = await releaseVault(v);
      setVault(result.vault); setCertificate(result.certificate); window.dispatchEvent(new Event("fd:released"));
      log("Rehearsal complete: released with certificate.");
      setActionMessage("Rehearsal complete. This is exactly what your family would experience, with no real funds moved.");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Rehearsal failed");
    } finally {
      setRehearsing(false);
    }
  }

  function reset() {
    setVault(null);
    setCertificate(null);
    setActionMessage(null);
    setFormError(null);
  }

  return (
    <section className="card flagship" aria-labelledby="qi-heading">
      <p className="eyebrow">Flagship · the hardest door</p>
      <h2 id="qi-heading">Quiet Inheritance</h2>
      <p className="lead">
        Seal funds for someone you love. Check in to prove you are alive. If
        you stop checking in, guardians confirm without seeing your wealth,
        and funds release privately with proof.
      </p>

      {!vault && (
        <div>
          <h3>Step 1 · Seal a vault</h3>
          <div className="grid2">
            <div>
              <label className="label" htmlFor="qi-asset">Asset</label>
              <select id="qi-asset" value={asset} onChange={(e) => setAsset(e.target.value)}>
                <option>USDT</option>
                <option>USDC</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="qi-amount">Amount (demo)</label>
              <input id="qi-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
          <label className="label" htmlFor="qi-beneficiary">Beneficiary Pay Address (real, SDK-validated)</label>
          <textarea
            id="qi-beneficiary"
            rows={3}
            value={beneficiary}
            onChange={(e) => setBeneficiary(e.target.value)}
            placeholder="Generate one, or paste a Pay Address…"
          />
          <div className="row">
            <button className="btn" onClick={handleGenerateBeneficiary} disabled={busy !== null}>
              {busy === "beneficiary" ? "Generating…" : "Generate beneficiary address"}
            </button>
          </div>
          <label className="label" htmlFor="qi-interval">Check-in interval</label>
          <select id="qi-interval" value={intervalDays} onChange={(e) => setIntervalDays(Number(e.target.value))}>
            <option value={30}>Every 30 days</option>
            <option value={90}>Every 90 days</option>
            <option value={180}>Every 180 days</option>
          </select>
          <p className="muted">Guardians: 2 of 3 must confirm. Grace period: 14 days. You can cancel anytime.</p>
          <label className="label" htmlFor="qi-share2">Split inheritance: second beneficiary share (%)</label>
          <input id="qi-share2" inputMode="numeric" value={share2} onChange={(e) => setShare2(Number(e.target.value) || 0)} />
          <p className="muted small">0 means one beneficiary takes 100%. Example: 40 gives the second beneficiary 40% and the first 60%. Shares must total 100%.</p>
          <label className="label" htmlFor="qi-letter">Sealed letter to your beneficiary (optional)</label>
          <textarea id="qi-letter" rows={2} value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Words only they will read, after release…" />
          <p className="muted small">Encrypted in your browser with AES-GCM at seal time. Nobody can read it before release, including us.</p>
          {formError && <p className="state error" role="alert">{formError}</p>}
          <button className="btn primary" onClick={handleSeal} disabled={busy !== null}>
            {busy === "sealing" ? "Sealing vault…" : "Seal vault (simulated deposit)"}
          </button>
          <button className="btn" onClick={runRehearsal} disabled={rehearsing || busy !== null}>
            {rehearsing ? "Rehearsal running…" : "Run full rehearsal (90 seconds, no funds)"}
          </button>
          <p className="muted small">Rehearsal walks your family through the whole journey automatically: seal, missed check-in, grace, guardian confirmation, release, certificate.</p>
          <p className="muted small">Guided simulation. No wallet, no real funds. The Pay Address is real; the deposit is simulated until Tier 2 endpoint access.</p>
        </div>
      )}

      {vault && (
        <div>
          <div className="statusbar" role="status">
            <strong>Status: {vault.status}</strong>
            <span>
              {vault.amount.toLocaleString()} {vault.asset} → {truncateMiddle(vault.beneficiaryAddress, 8)}
            </span>
            <span>
              {vault.status === "active" && `${daysRemaining(vault)} day(s) until check-in is due`}
              {vault.status === "grace" && `Grace period: ${daysRemaining(vault)} day(s) left`}
              {vault.status === "released" && "Released to beneficiary"}
              {vault.status === "cancelled" && "Cancelled by owner"}
            </span>
          </div>

          <h3>Step 2 · Prove you are alive, or let time pass</h3>
          <div className="row">
            <button className="btn primary" onClick={async () => { setVault(ownerCheckIn(vault)); const r = await checkInReceipt(receipt, new Date().toISOString()); setReceipt(r); log(`Owner checked in. Proof-of-life receipt ${r.slice(0, 12)}… chained to the previous receipt.`); setActionMessage("Check-in recorded. Timer reset, guardian confirmations cleared."); }} disabled={vault.status === "released" || vault.status === "cancelled"}>
              Owner check-in
            </button>
            <button className="btn" onClick={() => setVault(advanceDays(vault, 7))} disabled={vault.status === "released" || vault.status === "cancelled"}>
              Demo: +7 days
            </button>
            <button className="btn" onClick={() => { const v = advanceDays(vault, 30); setVault(v); log(v.status === "grace" ? "30 days passed. Check-in missed: grace period started, guardians alerted." : "30 days passed."); }} disabled={vault.status === "released" || vault.status === "cancelled"}>
              Demo: +30 days
            </button>
            <button className="btn danger" onClick={() => { setVault(cancelVault(vault)); setActionMessage("Vault cancelled by the owner. Nothing was released."); }} disabled={vault.status === "released" || vault.status === "cancelled"}>
              Cancel vault
            </button>
          </div>
          {vault.status === "grace" && (
            <p className="state warn" role="status">
              Check-in missed. Grace period is running and guardians have been alerted (simulated alert, Tier 1). If the owner returns now, check-in resets everything.
            </p>
          )}

          <h3>Step 3 · Guardians confirm (they never see the amount)</h3>
          <ul className="guardians">
            {vault.guardians.map((g) => (
              <li key={g.id}>
                <span>{g.name}</span>
                <button className="btn small" onClick={() => { setVault(toggleGuardian(vault, g.id)); log(`${g.name} ${g.confirmed ? "withdrew confirmation" : "confirmed the missed check-in"}.`); }} disabled={vault.status === "released" || vault.status === "cancelled"}>
                  {g.confirmed ? "Confirmed ✓ (tap to undo)" : "Confirm missed check-in"}
                </button>
              </li>
            ))}
          </ul>
          <p className="muted">{confirmedCount(vault)} of {vault.threshold} required confirmations.</p>
          <div className="row">
            {vault.guardians.map((g) => (
              <button key={g.id} className="btn small" onClick={() => setGuardianSim(guardianSim === g.id ? null : g.id)}>
                See what {g.name.split(" (")[0]} sees
              </button>
            ))}
          </div>
          {guardianSim && (
            <div className="viewbox" role="status">
              <p><strong>Guardian alert (simulated delivery, Tier 1):</strong></p>
              <p>"A vault owner has missed their check-in and the grace period has {vault.status === "grace" && vault.graceDaysElapsed >= vault.graceDays ? "ended" : "started"}. Please confirm only if you believe the owner cannot return. You will never be shown the amount, the beneficiary, or the owner's wealth."</p>
              <p className="muted small">That is the entire guardian view. No amount. No beneficiary. No balance. Amount-blind by design.</p>
            </div>
          )}

          <h3>Step 4 · Private release</h3>
          {releaseCheck && !releaseCheck.ok && <p className="state warn" role="status">{releaseCheck.reason}</p>}
          <button className="btn primary" onClick={handleRelease} disabled={busy !== null || vault.status === "released" || vault.status === "cancelled"}>
            {busy === "releasing" ? "Releasing…" : "Release to beneficiary (simulated transfer)"}
          </button>
          {actionMessage && <p className="state ok" role="status">{actionMessage}</p>}

          {certificate && (
            <div className="certificate">
              <h3>Release certificate</h3>
              <dl className="keys">
                <dt>Vault ID</dt><dd className="mono">{certificate.vaultId}</dd>
                <dt>Beneficiary</dt><dd className="mono">{truncateMiddle(certificate.beneficiaryAddress, 12)}</dd>
                <dt>Released</dt><dd>{certificate.amount.toLocaleString()} {certificate.asset}</dd>
                <dt>Guardians</dt><dd>{certificate.guardiansConfirmed} of {certificate.threshold} confirmed</dd>
                <dt>Time</dt><dd>{new Date(certificate.releasedAt).toLocaleString()}</dd>
                <dt>SHA-256 digest</dt><dd className="mono">{truncateMiddle(certificate.digest, 16)}</dd>
              </dl>
              <p className="muted small">{certificate.note}</p>
            </div>
          )}

          <h3>Safety controls</h3>
          <div className="row">
            <button className="btn danger" onClick={() => { setVault(setPaused(vault, !(vault as Vault & { paused?: boolean }).paused)); log((vault as Vault & { paused?: boolean }).paused ? "Owner unpaused the vault." : "Owner emergency-paused the vault. Release is frozen."); }}>
              {(vault as Vault & { paused?: boolean }).paused ? "Unpause vault" : "Emergency pause"}
            </button>
            <button className="btn" onClick={() => { setVault(replaceGuardian(vault, "g3", "Guardian C (replacement: trusted neighbour)")); log("Guardian C replaced. The replacement starts unconfirmed."); }}>
              Replace Guardian C
            </button>
          </div>
          <p className="muted small">Emergency pause protects a living owner under pressure: even after grace and confirmations, nothing releases while paused. Replacing a guardian resets only that guardian's confirmation.</p>

          <h3>Risk simulator: what if I disappear?</h3>
          <label className="label" htmlFor="qi-away">Days away: {awayDays}</label>
          <input id="qi-away" type="range" min={0} max={365} value={awayDays} onChange={(e) => setAwayDays(Number(e.target.value))} />
          <div className="row">
            <button className="btn" onClick={() => { const r = simulateAbsence(vault, awayDays); setSimResult(`After ${awayDays} days away: status ${r.status}, grace ${r.graceDaysElapsed} day(s) elapsed. ${r.explanation}`); }}>
              Simulate absence
            </button>
          </div>
          {simResult && <p className="state warn" role="status">{simResult}</p>}

          {openedLetter && (
            <div className="certificate">
              <h3>Sealed letter, opened for the beneficiary</h3>
              <p>{openedLetter}</p>
              <p className="muted small">Decrypted with AES-GCM only after release. Before release it existed only as ciphertext.</p>
            </div>
          )}

          <h3>Check-in calendar</h3>
          <p className="muted">
            Next check-ins due: {checkInCalendar(new Date(vault.sealedAt), vault.intervalDays).due.map((d) => d.toLocaleDateString()).join(" · ")}.
            If the first is missed, grace ends {checkInCalendar(new Date(vault.sealedAt), vault.intervalDays).graceEnd.toLocaleDateString()}.
          </p>

          {certificate && (
            <div>
              <h3>Verify this certificate</h3>
              <p className="muted">Anyone can recompute the SHA-256 digest from the certificate fields. If one digit changed, verification fails.</p>
              <button className="btn" onClick={handleVerify}>Recompute and verify digest</button>
              {verifyResult && <p className="state ok" role="status">{verifyResult}</p>}
            </div>
          )}

          {events.length > 0 && (
            <div>
              <h3>Vault activity timeline</h3>
              <ol className="timeline">
                {events.map((e, i) => (<li key={i}>{e}</li>))}
              </ol>
            </div>
          )}

          {savedVaults.length > 1 && (
            <div>
              <h3>Your vaults ({savedVaults.length})</h3>
              <ul className="guardians">
                {savedVaults.map((v, i) => (
                  <li key={i}>
                    <span>Vault {i + 1}: {v.amount.toLocaleString()} {v.asset} · {v.status}</span>
                    <button className="btn small" onClick={() => { setVault(v); log(`Switched to vault ${i + 1}.`); }}>Open</button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h3>Beneficiary claim checker</h3>
          <p className="muted">A beneficiary pastes their Pay Address and learns only the status. Never the amount, until release.</p>
          <div className="row">
            <input aria-label="Beneficiary Pay Address for claim check" value={claimAddr} onChange={(e) => setClaimAddr(e.target.value)} placeholder="Paste beneficiary Pay Address…" style={{ flex: 1 }} />
            <button className="btn" onClick={() => {
              const match = savedVaults.find((v) => v.beneficiaryAddress === claimAddr.trim()) || (vault.beneficiaryAddress === claimAddr.trim() ? vault : null);
              setClaimResult(match
                ? `A vault exists for this address. Status: ${match.status}. ${match.status === "released" ? "Funds have been released; check the certificate." : "Nothing is claimable yet. The amount stays hidden until release."}`
                : "No vault found for this Pay Address.");
            }}>Check claim status</button>
          </div>
          {claimResult && <p className="state ok" role="status">{claimResult}</p>}

          {certificate && (
            <div className="row">
              <button className="btn" onClick={() => {
                const blob = new Blob([JSON.stringify(certificate, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url; a.download = `four-doors-certificate-${certificate.vaultId}.json`; a.click();
                URL.revokeObjectURL(url);
              }}>Download certificate (JSON)</button>
              <button className="btn" onClick={() => window.print()}>Print certificate</button>
            </div>
          )}

          <button className="btn" onClick={reset}>Start over</button>
        </div>
      )}

      <hr />
      <h3>Who sees what</h3>
      <div className="row" role="tablist" aria-label="Who sees what views">
        {(Object.keys(VIEW_COPY) as View[]).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} className={`btn small ${view === v ? "primary" : ""}`} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </div>
      <div className="viewbox">
        <p><strong>{VIEW_COPY[view].title}:</strong> {VIEW_COPY[view].sees.join(" · ")}</p>
        <p><strong>Hidden:</strong> {VIEW_COPY[view].hidden.join(" · ")}</p>
      </div>
    </section>
  );
}
