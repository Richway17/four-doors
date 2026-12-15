/**
 * Quiet Inheritance state machine (app layer).
 *
 * Honesty boundary:
 *   - REAL: beneficiary Pay Address generation/validation (AnomaPay SDK, see
 *     lib/anoma.ts). The release certificate digest below is a real SHA-256
 *     hash of the release payload, computed in the browser.
 *   - SIMULATED (Tier 1): the shielded deposit, the private release transfer
 *     and guardian alert delivery. Live shielded mint/transfer/burn on BSC
 *     needs Anoma Pay backend/indexer/Envio endpoint credentials (Tier 2).
 *     Every simulated step is labelled in the UI.
 *   - The timer, grace period and guardian threshold logic in this file is
 *     real application logic and is fully testable; in Tier 2 it would be
 *     enforced alongside the shielded transfer, not instead of it.
 */

export type VaultStatus =
  | "empty"
  | "sealing"
  | "active"
  | "grace"
  | "released"
  | "cancelled";

export interface Guardian {
  id: string;
  name: string;
  confirmed: boolean;
}

export interface Vault {
  asset: string;
  amount: number;
  beneficiaryAddress: string;
  intervalDays: number;
  graceDays: number;
  /** Days elapsed since the last owner check-in (demo clock). */
  daysSinceCheckIn: number;
  /** Days elapsed inside the grace period (demo clock). */
  graceDaysElapsed: number;
  guardians: Guardian[];
  threshold: number;
  status: VaultStatus;
  sealedAt: string;
}

export interface ReleaseCertificate {
  vaultId: string;
  beneficiaryAddress: string;
  asset: string;
  amount: number;
  guardiansConfirmed: number;
  threshold: number;
  releasedAt: string;
  /** Real SHA-256 digest of the certificate payload (app-layer hash). */
  digest: string;
  note: string;
}

export const GRACE_DAYS = 14;
export const GUARDIAN_THRESHOLD = 2;

export function defaultGuardians(): Guardian[] {
  return [
    { id: "g1", name: "Guardian A (sibling)", confirmed: false },
    { id: "g2", name: "Guardian B (close friend)", confirmed: false },
    { id: "g3", name: "Guardian C (family elder)", confirmed: false },
  ];
}

export function createVault(input: {
  asset: string;
  amount: number;
  beneficiaryAddress: string;
  intervalDays: number;
}): Vault {
  return {
    asset: input.asset,
    amount: input.amount,
    beneficiaryAddress: input.beneficiaryAddress,
    intervalDays: input.intervalDays,
    graceDays: GRACE_DAYS,
    daysSinceCheckIn: 0,
    graceDaysElapsed: 0,
    guardians: defaultGuardians(),
    threshold: GUARDIAN_THRESHOLD,
    status: "active",
    sealedAt: new Date().toISOString(),
  };
}

export function daysRemaining(vault: Vault): number {
  if (vault.status === "grace") {
    return Math.max(0, vault.graceDays - vault.graceDaysElapsed);
  }
  return Math.max(0, vault.intervalDays - vault.daysSinceCheckIn);
}

export function confirmedCount(vault: Vault): number {
  return vault.guardians.filter((g) => g.confirmed).length;
}

export function thresholdMet(vault: Vault): boolean {
  return confirmedCount(vault) >= vault.threshold;
}

/** Advance the demo clock. Returns the next vault state. */
export function advanceDays(vault: Vault, days: number): Vault {
  if (vault.status === "active") {
    const elapsed = vault.daysSinceCheckIn + days;
    if (elapsed >= vault.intervalDays) {
      const overflow = elapsed - vault.intervalDays;
      return {
        ...vault,
        status: "grace",
        daysSinceCheckIn: vault.intervalDays,
        graceDaysElapsed: Math.min(overflow, vault.graceDays),
      };
    }
    return { ...vault, daysSinceCheckIn: elapsed };
  }
  if (vault.status === "grace") {
    return {
      ...vault,
      graceDaysElapsed: Math.min(vault.graceDaysElapsed + days, vault.graceDays),
    };
  }
  return vault;
}

/** Owner check-in: proves the owner is alive and resets the timer. */
export function ownerCheckIn(vault: Vault): Vault {
  return {
    ...vault,
    status: "active",
    daysSinceCheckIn: 0,
    graceDaysElapsed: 0,
    guardians: vault.guardians.map((g) => ({ ...g, confirmed: false })),
  };
}

export function toggleGuardian(vault: Vault, guardianId: string): Vault {
  return {
    ...vault,
    guardians: vault.guardians.map((g) =>
      g.id === guardianId ? { ...g, confirmed: !g.confirmed } : g,
    ),
  };
}

export type ReleaseCheck =
  | { ok: true }
  | { ok: false; reason: string };

/** Release is only possible after the grace period AND guardian threshold. */
export function canRelease(vault: Vault): ReleaseCheck {
  if ((vault as Vault & { paused?: boolean }).paused) {
    return { ok: false, reason: "Release blocked. The owner has emergency-paused this vault. Only the owner can unpause." };
  }
  if (vault.status === "released") {
    return { ok: false, reason: "This vault has already been released." };
  }
  if (vault.status === "cancelled") {
    return { ok: false, reason: "This vault was cancelled by the owner." };
  }
  if (vault.status === "active") {
    return {
      ok: false,
      reason: `Early release blocked. The owner check-in timer still has ${daysRemaining(vault)} day(s) left. Guardians cannot release early.`,
    };
  }
  if (vault.graceDaysElapsed < vault.graceDays) {
    return {
      ok: false,
      reason: `Release blocked. The grace period still has ${daysRemaining(vault)} day(s) left, so a living owner can still return and cancel.`,
    };
  }
  if (!thresholdMet(vault)) {
    return {
      ok: false,
      reason: `Release blocked. ${confirmedCount(vault)} of ${vault.threshold} required guardian confirmations received.`,
    };
  }
  return { ok: true };
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

/**
 * Release the vault (simulated private transfer in Tier 1) and produce a
 * release certificate. The digest is a real SHA-256 hash binding the
 * beneficiary address, amount, guardian count and release time. It is an
 * app-layer certificate, NOT an Anoma validity proof; the UI says so.
 */
export async function releaseVault(
  vault: Vault,
): Promise<{ vault: Vault; certificate: ReleaseCertificate }> {
  const check = canRelease(vault);
  if (!check.ok) throw new Error(check.reason);
  const releasedAt = new Date().toISOString();
  const payload = [
    "four-doors-quiet-inheritance-release-v1",
    vault.beneficiaryAddress,
    vault.asset,
    String(vault.amount),
    String(confirmedCount(vault)),
    String(vault.threshold),
    releasedAt,
  ].join("|");
  const digest = await sha256Hex(payload);
  return {
    vault: { ...vault, status: "released" },
    certificate: {
      vaultId: digest.slice(0, 12),
      beneficiaryAddress: vault.beneficiaryAddress,
      asset: vault.asset,
      amount: vault.amount,
      guardiansConfirmed: confirmedCount(vault),
      threshold: vault.threshold,
      releasedAt,
      digest,
      note: "Simulated release (Tier 1). Digest is a real SHA-256 app-layer hash, not an Anoma proof. Live release needs Tier 2 endpoint access.",
    },
  };
}

export function cancelVault(vault: Vault): Vault {
  return { ...vault, status: "cancelled" };
}

/** Recompute a certificate digest from its fields and compare. Real SHA-256. */
export async function verifyCertificate(input: {
  beneficiaryAddress: string;
  asset: string;
  amount: number;
  guardiansConfirmed: number;
  threshold: number;
  releasedAt: string;
  digest: string;
}): Promise<boolean> {
  const payload = [
    "four-doors-quiet-inheritance-release-v1",
    input.beneficiaryAddress,
    input.asset,
    String(input.amount),
    String(input.guardiansConfirmed),
    String(input.threshold),
    input.releasedAt,
  ].join("|");
  const recomputed = await sha256Hex(payload);
  return recomputed === input.digest.trim().toLowerCase();
}

/** The next check-in due dates from a base date, plus the grace end date. */
export function checkInCalendar(base: Date, intervalDays: number, count = 3) {
  const due: Date[] = [];
  for (let i = 1; i <= count; i++) {
    due.push(new Date(base.getTime() + i * intervalDays * 86400000));
  }
  const graceEnd = new Date(due[0].getTime() + GRACE_DAYS * 86400000);
  return { due, graceEnd };
}

/* ---- Scarce features (2026-12-15) ---- */

export interface BeneficiaryShare { address: string; percent: number }

export function validateShares(shares: BeneficiaryShare[]): { ok: boolean; reason?: string } {
  const total = shares.reduce((a, s) => a + s.percent, 0);
  if (shares.some((s) => s.percent <= 0)) return { ok: false, reason: "Every share must be above zero." };
  if (total !== 100) return { ok: false, reason: `Shares must total 100%. They total ${total}%.` };
  return { ok: true };
}

/** Replace a guardian mid-vault. The replacement starts unconfirmed. */
export function replaceGuardian(vault: Vault, guardianId: string, newName: string): Vault {
  return {
    ...vault,
    guardians: vault.guardians.map((g) =>
      g.id === guardianId ? { ...g, name: newName, confirmed: false } : g),
  };
}

/** Emergency pause: a living owner under pressure can freeze release. */
export function setPaused(vault: Vault, paused: boolean): Vault & { paused?: boolean } {
  return { ...vault, paused } as Vault & { paused?: boolean };
}

/** A check-in receipt: real SHA-256 hash chained to the previous receipt. */
export async function checkInReceipt(previousDigest: string, at: string): Promise<string> {
  return sha256Hex(`four-doors-checkin|${previousDigest}|${at}`);
}

/** Sealed letter: real AES-GCM encryption in the browser (WebCrypto).
 *  The key lives in app state for this demo and is used only at release;
 *  in Tier 2 the key would be wrapped to the beneficiary Pay Address. */
export async function sealLetter(plaintext: string): Promise<{ cipherB64: string; key: CryptoKey }> {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  const bytes = new Uint8Array(iv.length + cipher.byteLength);
  bytes.set(iv, 0); bytes.set(new Uint8Array(cipher), iv.length);
  return { cipherB64: btoa(String.fromCharCode(...bytes)), key };
}

export async function openLetter(cipherB64: string, key: CryptoKey): Promise<string> {
  const bytes = Uint8Array.from(atob(cipherB64), (c) => c.charCodeAt(0));
  const iv = bytes.slice(0, 12); const cipher = bytes.slice(12);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  return new TextDecoder().decode(plain);
}

/** Risk simulator: what happens if the owner is away N days? */
export function simulateAbsence(vault: Vault, daysAway: number) {
  let v = advanceDays(vault, daysAway);
  const check = canRelease(v);
  return {
    status: v.status,
    graceDaysElapsed: v.graceDaysElapsed,
    releasePossible: check.ok,
    explanation: check.ok
      ? "Release would be possible if guardians also confirm."
      : check.reason,
  };
}
