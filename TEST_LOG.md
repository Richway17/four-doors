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

## End-to-end journey test — 2026-12-15 22:05 WAT

Automated browser test (`scripts/test-journey.mjs`, puppeteer-core + headless Chrome) against the static export of the current build. Result: **10 passed, 0 failed**.

- PASS page loads with demo section
- PASS SDK panel present
- PASS real Pay Address generated
- PASS vault sealed active
- PASS early release blocked before interval
- PASS grace period blocks release
- PASS 2 of 2 confirmations reached
- PASS release certificate generated
- PASS SHA-256 digest present
- PASS simulated transfer labelled honestly

Safety states verified visually in high-resolution captures (docs/screenshots/5-8): sealed vault, grace-period block, release certificate, early-release refusal. The shielded transfer remains Tier 1 simulated and labelled; Tier 2 live transfer awaits organiser endpoint access (request drafted in TIER2_REQUEST.md for Dec 22 office hours).

## Standout features — 2026-12-15 22:20 WAT

Added five demonstrable features, all covered by the journey test (now **14 passed, 0 failed**):

1. **Rehearsal mode** — one click runs the full family journey automatically (seal, missed check-in, grace, guardian confirmation, release, certificate) with no funds moved.
2. **Guardian view simulator** — "See what Guardian A sees" shows the exact amount-blind alert a guardian receives: no amount, no beneficiary, no balance.
3. **Certificate verifier** — anyone can recompute the SHA-256 digest from the certificate fields in the browser; tampering fails verification.
4. **Check-in calendar** — next three check-in due dates plus the grace-end date, computed from the seal date.
5. **Vault activity timeline** — every vault event logged in order, from seal to release.

Evidence: docs/screenshots/9-guardian-simulator.png, docs/screenshots/10-certificate-verifier.png. All Tier 1 honesty labels unchanged.

## Scarce features round 2 — 2026-12-15 22:25 WAT

Six more demonstrable features; journey test now **20 passed, 0 failed**:

1. **Sealed letter** — beneficiary message encrypted with real AES-GCM (WebCrypto) at seal time; decrypts only after release. Verified end to end.
2. **Split inheritance** — second beneficiary share with 100% total validation.
3. **Emergency pause** — owner freezes release even after grace + confirmations; only the owner unpauses. Protects a living owner under pressure.
4. **Guardian replacement** — swap a guardian mid-vault; only that guardian's confirmation resets.
5. **Proof-of-life receipt chain** — each check-in produces a SHA-256 receipt chained to the previous one.
6. **Risk simulator** — "what if I disappear for N days?" slider explains the exact vault outcome.

Evidence: docs/screenshots/11-safety-simulator.png, docs/screenshots/12-sealed-letter.png.

## Round 3 features + final audit — 2026-12-15 22:35 WAT

Added: multi-vault list with switching, beneficiary claim checker (status only, amount hidden until release), certificate JSON download and print. Journey test now **22 passed, 0 failed**. Final evidence audit written to FINAL_AUDIT.md: **90/100** internal score (technical 21/25 with 4 points withheld for Tier 2 live transfer; impact completes as tester quotes land; presentation completes when the demo video posts on Ridwan's go).
