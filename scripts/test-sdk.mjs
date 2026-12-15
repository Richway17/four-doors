/**
 * Tier 1 SDK proof test. Run with: npm run test:sdk
 *
 * Proves, with the real @anomaorg/anoma-app-sdk v2.0.1:
 *   1. initSdk() initialises the WASM bindings
 *   2. createUserKeyring() derives a real keyring
 *   3. getPayAddressFromKeyring() produces a Pay Address
 *   4. isValidPayAddress() accepts it and rejects a tampered copy
 *   5. decodePayAddress() round-trips the public keys
 *   6. toUserKeyringJson()/fromUserKeyringJson() round-trip the keyring
 *
 * Output prints truncated addresses only. No private key material is printed.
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
} from "@anomaorg/anoma-app-sdk";

function truncate(value, keep = 12) {
  return value.length <= keep * 2 ? value : `${value.slice(0, keep)}…${value.slice(-keep)}`;
}

function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function assert(condition, label) {
  if (!condition) throw new Error(`FAILED: ${label}`);
  console.log(`PASS: ${label}`);
}

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Node's fetch cannot load file: URLs, which the SDK's WASM loader uses.
// In the browser this works natively; for this Node proof test we serve
// local files through fetch so the real SDK init path runs unchanged.
const nativeFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url && url.startsWith("file:")) {
    const bytes = await readFile(fileURLToPath(url));
    return new Response(bytes, { headers: { "content-type": "application/wasm" } });
  }
  return nativeFetch(input, init);
};

await initSdk();
console.log("PASS: initSdk() initialised ARM/WASM bindings");

const keyring = createUserKeyring();
const payAddress = getPayAddressFromKeyring(keyring);
console.log(`Pay Address (truncated): ${truncate(payAddress)}`);
console.log(`Pay Address length (chars): ${payAddress.length}`);
assert(typeof payAddress === "string" && payAddress.length > 100, "Pay Address generated");

assert(isValidPayAddress(payAddress) === true, "isValidPayAddress accepts generated address");

const tampered = payAddress.slice(0, -2) + (payAddress.endsWith("AA") ? "BB" : "AA");
assert(isValidPayAddress(tampered) === false, "isValidPayAddress rejects tampered address (CRC32)");
assert(isValidPayAddress("not-an-address") === false, "isValidPayAddress rejects garbage input");
assert(isValidPayAddress("") === false, "isValidPayAddress rejects empty input");

const decoded = decodePayAddress(payAddress);
const expected = getUserPublicKeysFromKeyring(keyring);
assert(hex(decoded.authorityPublicKey) === hex(expected.authorityPublicKey), "decode round-trip: authority public key");
assert(hex(decoded.discoveryPublicKey) === hex(expected.discoveryPublicKey), "decode round-trip: discovery public key");
assert(hex(decoded.encryptionPublicKey) === hex(expected.encryptionPublicKey), "decode round-trip: encryption public key");
assert(hex(decoded.nullifierKeyCommitment) === hex(expected.nullifierKeyCommitment), "decode round-trip: nullifier key commitment");
console.log(`Authority public key (truncated): ${truncate(hex(decoded.authorityPublicKey))}`);

const restored = fromUserKeyringJson(toUserKeyringJson(keyring));
assert(getPayAddressFromKeyring(restored) === payAddress, "keyring JSON round-trip preserves Pay Address");

const second = createUserKeyring();
assert(getPayAddressFromKeyring(second) !== payAddress, "independent keyrings produce distinct Pay Addresses");

console.log("\nALL SDK PROOF TESTS PASSED");
