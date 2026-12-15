"use client";

import { useEffect, useState } from "react";
import {
  checkPayAddress,
  createDemoIdentity,
  destroyDemoIdentity,
  restoreDemoIdentity,
  truncateMiddle,
  type DemoIdentity,
  type PayAddressCheck,
} from "@/lib/anoma";

export default function PayAddressPanel() {
  const [identity, setIdentity] = useState<DemoIdentity | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pasteValue, setPasteValue] = useState("");
  const [check, setCheck] = useState<PayAddressCheck | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    restoreDemoIdentity()
      .then(setIdentity)
      .catch((e) => setError(e instanceof Error ? e.message : "SDK failed to load"))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      setIdentity(await createDemoIdentity());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create demo identity");
    } finally {
      setCreating(false);
    }
  }

  function handleDestroy() {
    destroyDemoIdentity();
    setIdentity(null);
    setCopied(false);
  }

  async function handleCopy() {
    if (!identity) return;
    await navigator.clipboard.writeText(identity.payAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleCheck() {
    setChecking(true);
    try {
      setCheck(await checkPayAddress(pasteValue));
    } finally {
      setChecking(false);
    }
  }

  return (
    <section className="card" aria-labelledby="pay-address-heading">
      <p className="eyebrow">Real SDK integration · Tier 1</p>
      <h2 id="pay-address-heading">Your demo Pay Address identity</h2>
      <p className="muted">
        Generated in your browser with the real AnomaPay SDK
        (<code>@anomaorg/anoma-app-sdk</code> v2.0.1). The demo keyring lives
        only in <code>sessionStorage</code>, is never sent anywhere, and must
        never be funded. Closing this tab destroys it.
      </p>

      {loading && <p className="state">Loading SDK…</p>}
      {error && (
        <p className="state error" role="alert">
          {error}
        </p>
      )}

      {!loading && !identity && (
        <div className="empty">
          <p>No demo identity yet. Create one to see a real Pay Address.</p>
          <button className="btn primary" onClick={handleCreate} disabled={creating}>
            {creating ? "Generating keys…" : "Create demo Pay Address"}
          </button>
        </div>
      )}

      {identity && (
        <div>
          <p className="label">Pay Address (shareable, public)</p>
          <p className="mono wrap">{identity.payAddress}</p>
          <div className="row">
            <button className="btn" onClick={handleCopy}>
              {copied ? "Copied" : "Copy Pay Address"}
            </button>
            <button className="btn danger" onClick={handleDestroy}>
              Destroy demo keyring
            </button>
          </div>
          <details>
            <summary>Public keys inside this address (decoded by the SDK)</summary>
            <dl className="keys">
              <dt>Authority</dt>
              <dd className="mono">{truncateMiddle(identity.publicKeys.authorityPublicKey, 16)}</dd>
              <dt>Discovery</dt>
              <dd className="mono">{truncateMiddle(identity.publicKeys.discoveryPublicKey, 16)}</dd>
              <dt>Encryption</dt>
              <dd className="mono">{truncateMiddle(identity.publicKeys.encryptionPublicKey, 16)}</dd>
              <dt>Nullifier commitment</dt>
              <dd className="mono">{truncateMiddle(identity.publicKeys.nullifierKeyCommitment, 16)}</dd>
            </dl>
          </details>
        </div>
      )}

      <hr />
      <h3>Validate any Pay Address</h3>
      <p className="muted">
        Uses the SDK validator (<code>isValidPayAddress</code>) and decoder
        (<code>decodePayAddress</code>). Try pasting the address above, then
        change one character and watch it fail.
      </p>
      <label className="label" htmlFor="paste-address">
        Pay Address to check
      </label>
      <textarea
        id="paste-address"
        rows={3}
        value={pasteValue}
        onChange={(e) => setPasteValue(e.target.value)}
        placeholder="Paste a Pay Address…"
      />
      <button className="btn primary" onClick={handleCheck} disabled={checking}>
        {checking ? "Checking…" : "Validate with SDK"}
      </button>
      {check && (
        <p className={`state ${check.valid ? "ok" : "error"}`} role="status">
          {check.reason}
          {check.decoded &&
            ` Decoded ${check.decoded.byteLength} bytes: authority ${truncateMiddle(check.decoded.authorityPublicKey, 8)}, discovery ${truncateMiddle(check.decoded.discoveryPublicKey, 8)}, encryption ${truncateMiddle(check.decoded.encryptionPublicKey, 8)}, nullifier commitment ${truncateMiddle(check.decoded.nullifierKeyCommitment, 8)}.`}
        </p>
      )}
    </section>
  );
}
