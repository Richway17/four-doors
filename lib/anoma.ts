/**
 * Real AnomaPay SDK integration (Tier 1).
 *
 * SDK: @anomaorg/anoma-app-sdk v2.0.1 (official npm package).
 * APIs used here are the package's actual documented exports, verified against
 * its shipped type definitions (dist/index.d.ts):
 *   - initSdk()                     initialise the ARM/WASM bindings once
 *   - createUserKeyring(seed?)      derive authority/discovery/encryption/nullifier keys
 *   - getPayAddressFromKeyring()    encode the shareable Pay Address
 *   - getUserPublicKeysFromKeyring()
 *   - isValidPayAddress(address)    CRC32 + structure validation
 *   - decodePayAddress(address)     decode the four public keys inside an address
 *   - toUserKeyringJson() / fromUserKeyringJson()  serialise a keyring for storage
 *
 * Safety rules (from the official AnomaPay guide):
 *   - A serialised keyring contains private key material. It is stored ONLY in
 *     sessionStorage, labelled DEMO ONLY, never transmitted over the network,
 *     and must never be funded. Closing the tab destroys it.
 *   - Tier 1 performs NO mint, transfer or burn. Those need backend/indexer/
 *     Envio endpoint credentials (Tier 2) and are simulated, clearly labelled.
 */
import {
  createUserKeyring,
  decodePayAddress,
  fromUserKeyringJson,
  getPayAddressFromKeyring,
  getUserPublicKeysFromKeyring,
  initSdk,
  isValidPayAddress,
  toUserKeyringJson,
  type UserKeyring,
  type UserPublicKeys,
} from "@anomaorg/anoma-app-sdk";

const SESSION_KEY = "four-doors-demo-keyring-v1";

let initPromise: Promise<void> | null = null;

/** Initialise the SDK's WASM bindings exactly once. */
export function ensureSdkReady(): Promise<void> {
  if (!initPromise) {
    initPromise = Promise.resolve(initSdk()).then(() => undefined);
  }
  return initPromise;
}

export interface DemoIdentity {
  payAddress: string;
  publicKeys: {
    authorityPublicKey: string;
    discoveryPublicKey: string;
    encryptionPublicKey: string;
    nullifierKeyCommitment: string;
  };
  createdAt: string;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function identityFromKeyring(keyring: UserKeyring): DemoIdentity {
  const publicKeys: UserPublicKeys = getUserPublicKeysFromKeyring(keyring);
  return {
    payAddress: getPayAddressFromKeyring(keyring),
    publicKeys: {
      authorityPublicKey: toHex(publicKeys.authorityPublicKey),
      discoveryPublicKey: toHex(publicKeys.discoveryPublicKey),
      encryptionPublicKey: toHex(publicKeys.encryptionPublicKey),
      nullifierKeyCommitment: toHex(publicKeys.nullifierKeyCommitment),
    },
    createdAt: new Date().toISOString(),
  };
}

/**
 * Create a fresh DEMO keyring in the browser and persist it to sessionStorage
 * only. Returns the public identity (Pay Address + public keys). Private key
 * material never leaves this function except into sessionStorage.
 */
export async function createDemoIdentity(): Promise<DemoIdentity> {
  await ensureSdkReady();
  const keyring = createUserKeyring();
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(toUserKeyringJson(keyring)));
  return identityFromKeyring(keyring);
}

/** Restore the demo identity from sessionStorage, if one exists. */
export async function restoreDemoIdentity(): Promise<DemoIdentity | null> {
  await ensureSdkReady();
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const keyring = fromUserKeyringJson(JSON.parse(raw));
    return identityFromKeyring(keyring);
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

/** Destroy the demo keyring. The Pay Address becomes unusable for receiving. */
export function destroyDemoIdentity(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export interface PayAddressCheck {
  valid: boolean;
  reason: string;
  decoded?: {
    authorityPublicKey: string;
    discoveryPublicKey: string;
    encryptionPublicKey: string;
    nullifierKeyCommitment: string;
    byteLength: number;
  };
}

/**
 * Validate a Pay Address with the SDK's real validator, then decode it.
 * A Pay Address is 135 bytes: 33 authority + 33 discovery + 33 encryption
 * public keys, a 32-byte nullifier key commitment, and a 4-byte CRC32 checksum,
 * Base64URL-encoded.
 */
export async function checkPayAddress(address: string): Promise<PayAddressCheck> {
  await ensureSdkReady();
  const trimmed = address.trim();
  if (!trimmed) {
    return { valid: false, reason: "Paste a Pay Address first." };
  }
  if (!isValidPayAddress(trimmed)) {
    return {
      valid: false,
      reason:
        "Invalid Pay Address. The SDK validator rejected it (structure or CRC32 checksum). Check for missing or extra characters.",
    };
  }
  try {
    const decoded = decodePayAddress(trimmed);
    return {
      valid: true,
      reason: "Valid Pay Address. SDK validation and CRC32 checksum passed.",
      decoded: {
        authorityPublicKey: toHex(decoded.authorityPublicKey),
        discoveryPublicKey: toHex(decoded.discoveryPublicKey),
        encryptionPublicKey: toHex(decoded.encryptionPublicKey),
        nullifierKeyCommitment: toHex(decoded.nullifierKeyCommitment),
        byteLength: 135,
      },
    };
  } catch (error) {
    return {
      valid: false,
      reason: `SDK decode failed: ${error instanceof Error ? error.message : "unknown error"}`,
    };
  }
}

/** Generate a standalone beneficiary Pay Address (real SDK keyring, discarded). */
export async function generateBeneficiaryAddress(): Promise<string> {
  await ensureSdkReady();
  const keyring = createUserKeyring();
  return getPayAddressFromKeyring(keyring);
}

export function truncateMiddle(value: string, keep = 10): string {
  if (value.length <= keep * 2 + 1) return value;
  return `${value.slice(0, keep)}…${value.slice(-keep)}`;
}
