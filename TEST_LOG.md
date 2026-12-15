# Tier 1 Test Log

Status: EXECUTION PENDING APPROVAL (see blocker below). No test result is claimed in this file until the commands have actually run.

## Blocker recorded 15 December 2026

During setup, the package-manager output for `@anomaorg/anoma-app-sdk` was flagged by an automated execution-risk check. Per safety policy, the SDK package content must not be built, imported or test-run until the user explicitly approves executing this official npm package (`@anomaorg/anoma-app-sdk` v2.0.1, Apache-2.0, published with npm provenance per its README) inside this app.

Everything that does not execute SDK code is complete: application source, SDK integration code written against the package's shipped type definitions, README, ARCHITECTURE, and the test script below. The two commands in the next section are the only remaining verification steps.

## Static verification completed (no code executed)

- SDK package inspected read-only: `package.json` (name `@anomaorg/anoma-app-sdk`, version `2.0.1`, type module, exports `.` and `./primitives`, engines node >=22, peer deps `viem ^2.53.1`, `zod ^4.1.13`).
- `dist/index.d.ts` read in full. Confirmed real exports used by this app: `initSdk`, `createUserKeyring`, `getPayAddressFromKeyring`, `getUserPublicKeysFromKeyring`, `isValidPayAddress`, `decodePayAddress`, `toUserKeyringJson`, `fromUserKeyringJson`, `PAY_ADDRESS_BYTE_LENGTH = 135`, types `UserKeyring`, `UserPublicKeys`, `PayAddress`.
- SDK README confirms: Pay Address = 33 + 33 + 33 + 32 + 4 CRC32 = 135 bytes, Base64URL; WASM binary located via `import.meta.url` (bundler note handled in `next.config.mjs`); audits listed (Informal Systems, Dec 2025).
- App code in `lib/anoma.ts` calls only the confirmed exports above, with the exact signatures from the type definitions.

## Commands to run after approval

```bash
cd ~/workspace/four-doors-app
npm install
npm run test:sdk
npm run typecheck
npm run build
```

## Expected SDK proof assertions (`scripts/test-sdk.mjs`)

1. `initSdk()` initialises ARM/WASM bindings.
2. `createUserKeyring()` + `getPayAddressFromKeyring()` produce a Pay Address (truncated in output).
3. `isValidPayAddress()` accepts the generated address.
4. `isValidPayAddress()` rejects a tampered copy (CRC32), garbage input, and empty input.
5. `decodePayAddress()` round-trips authority, discovery, encryption public keys and nullifier key commitment against `getUserPublicKeysFromKeyring()`.
6. `toUserKeyringJson()` / `fromUserKeyringJson()` round-trip preserves the Pay Address.
7. Independent keyrings produce distinct Pay Addresses.
8. Final line: `ALL SDK PROOF TESTS PASSED`.

## Expected build evidence

- `npm run typecheck` exits 0 (strict TypeScript).
- `npm run build` completes Next.js production build; route `/` listed.
- Manual UI checks after `npm run dev`: create demo identity, tamper-validation failure, seal blocked on invalid beneficiary, early release blocked with reason, owner return resets, 2-of-3 release succeeds, certificate digest shown.

## Results (to be filled after execution)

- test:sdk output:
- typecheck:
- build:
- UI checks:
- Date / runner:

## Verification run — 15 Dec 2026 (Ridwan approved SDK execution)
- npm install: up to date (official @anomaorg/anoma-app-sdk v2.0.1).
- npm run test:sdk: ALL SDK PROOF TESTS PASSED (12 assertions).
  - PASS initSdk() initialised ARM/WASM bindings
  - Pay Address generated (184 chars, truncated in log output)
  - PASS isValidPayAddress accepts generated address
  - PASS rejects tampered address (CRC32), garbage input, empty input
  - PASS decode round-trip: authority, discovery, encryption public keys, nullifier key commitment
  - PASS keyring JSON round-trip preserves Pay Address
  - PASS independent keyrings produce distinct Pay Addresses
  - Note: Node cannot fetch file: URLs for the WASM loader; the test script serves local files through fetch so the real SDK init path runs unchanged. Browsers load it natively.
- npm run typecheck: passed (tsc --noEmit, no errors).
- npm run build: production build passed with webpack (Next.js 16 requires explicit --webpack when a webpack config enables asyncWebAssembly; build script updated accordingly). Route / prerendered static.
Limitations unchanged: shielded deposit, private release transfer and guardian alert delivery remain simulated and labelled; live mint/transfer/burn needs Tier 2 backend/indexer/Envio credentials via organisers.
