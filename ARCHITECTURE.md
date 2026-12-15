# Four Doors Architecture

Honest architecture: what runs where, what is on-chain, what is app-layer, and what is simulated in Tier 1.

## System overview

```
Browser (Next.js client)
|
|-- AnomaPay SDK (@anomaorg/anoma-app-sdk v2.0.1, WASM ARM bindings)
|     initSdk() -> createUserKeyring() -> getPayAddressFromKeyring()
|     isValidPayAddress() / decodePayAddress()
|     toUserKeyringJson() / fromUserKeyringJson()  (sessionStorage only)
|
|-- Quiet Inheritance state machine (lib/inheritance.ts, pure TypeScript)
|     seal -> active -> (check-in resets) -> grace -> guardian threshold
|          -> release -> SHA-256 release certificate
|
|-- UI (app/page.tsx + components)
      landing, Pay Address panel, flagship journey, who-sees-what views,
      competitor comparison, judging map, live-vs-simulated table

Tier 2 (not active without credentials):
Browser -> Anoma Pay backend / indexer / Envio endpoints -> BSC Protocol
Adapter + forwarder contracts -> shielded pool (mint / transfer / burn)
```

## On-chain parts (AnomaPay, Tier 2)

AnomaPay V1 is live on BNB Smart Chain. The Anoma Protocol Adapter contract controls shielded funds through forwarder contracts and verifies the proofs that authorise transfers. Once assets are shielded, internal transfers are visible only to the involved users; the total pool balance is public, but ownership inside the pool is private. Gas can be paid in the transferred token (gas abstraction).

Tier 2 flow, per the official Build a Simple App guide:

1. Create or restore a keyring (passkey PRF in production).
2. Register discovery keys with the Indexer.
3. Fetch private balance from encrypted resources.
4. Mint: deposit ERC20 (USDT/USDC on BSC) into the shielded pool.
5. Transfer: send privately to a beneficiary Pay Address.
6. Poll transaction status until Proven, Failed or Unprocessable.
7. Burn: withdraw back to an EVM wallet when needed.

Prerequisite stated by the official guide: backend, indexer and Envio endpoint access via Heliax. Four Doors does not claim any of steps 2 to 7 as live until credentials exist and transactions are proven.

## App-layer parts (real today)

### Identity (real SDK calls)

- `ensureSdkReady()` calls `initSdk()` once (initialises the Rust/WASM ARM bindings).
- `createDemoIdentity()` calls `createUserKeyring()`, which derives authority, discovery, encryption and nullifier key pairs via PRF domain separation, then `getPayAddressFromKeyring()` encodes the shareable Pay Address.
- Persistence uses `toUserKeyringJson()` / `fromUserKeyringJson()` into `sessionStorage` only. Per official guidance, a serialised keyring contains private key material: it is never transmitted, never logged, and the UI labels it DEMO ONLY with a destroy action. Tab close destroys it.
- `checkPayAddress()` calls `isValidPayAddress()` (135-byte structure + CRC32) and `decodePayAddress()` to expose the four public keys. Beneficiary sealing is blocked unless SDK validation passes.

Pay Address format (from SDK documentation): 33-byte authority public key + 33-byte discovery public key + 33-byte encryption public key + 32-byte nullifier key commitment + 4-byte CRC32 = 135 bytes, Base64URL-encoded.

### Inheritance logic (real application logic)

`lib/inheritance.ts` is a pure, testable state machine:

- `createVault` seals with asset, amount, SDK-validated beneficiary address, interval (30/90/180 days), 14-day grace, 2-of-3 guardian threshold.
- `advanceDays` moves the demo clock; crossing the interval enters grace.
- `ownerCheckIn` resets timer and clears guardian confirmations (owner-return path).
- `canRelease` enforces release safety with explicit block reasons: active timer, unfinished grace, unmet threshold, already released, cancelled.
- `releaseVault` requires `canRelease` to pass, then computes a real SHA-256 digest over `version | beneficiary | asset | amount | confirmed | threshold | releasedAt` via WebCrypto. The digest binds the certificate fields; it is an app-layer hash, explicitly not an Anoma validity proof.
- `cancelVault` lets the owner cancel anytime before release.

In Tier 2, this state machine gates the real shielded transfer: release calls the SDK transfer flow to the beneficiary Pay Address and records the proven transaction hash in the certificate.

### Presentation

- Landing: one-sentence competitive advantage, Seal/Check in/Release/Prove strip, 2-minute judge path.
- Pay Address panel: create/restore/destroy identity, copy address, decoded public keys, standalone validator with tamper demonstration.
- Flagship journey: seal form with SDK validation gate, status bar, time controls, guardian toggles, release with block reasons, certificate view, who-sees-what tabs (owner, beneficiary, guardian, public explorer).
- Evidence sections: competitor comparison, judging-criteria map, live-vs-simulated table.
- Loading, empty, error, warning and success states on every async or gated action. No placeholder content; every button performs its labelled action.

## Data handling

- No server, no database, no analytics, no network transmission of key material.
- Only browser storage used: `sessionStorage` key `four-doors-demo-keyring-v1` (demo keyring JSON).
- Public keys and Pay Addresses are public by design and safe to display; private keys are never rendered or logged.

## Security notes

- Demo keyrings must never be funded; the UI states this at creation and in the footer.
- Production identity should use `createUserKeyringFromPasskey()` with WebAuthn PRF and encrypted vault storage, per SDK guidance.
- No secrets exist in the repository. `.env.example` contains Tier 2 endpoint placeholders only.
- Input validation: amounts must be positive numbers; beneficiary addresses must pass SDK validation; release requires grace expiry and guardian threshold.

## Build notes

- Node.js 22+ required (SDK engine requirement).
- The SDK's ARM bindings locate their `.wasm` binary relative to `import.meta.url`. `next.config.mjs` enables webpack `asyncWebAssembly` so the binary is emitted and loaded correctly. (The SDK README documents the equivalent one-line fix for Vite dev mode; production bundlers resolve the asset natively.)
- Peer dependencies `viem` and `zod` are declared in `package.json`.

## Testing

- `scripts/test-sdk.mjs` (`npm run test:sdk`) proves SDK initialisation, keyring generation, Pay Address generation, validation accept/reject (including CRC32 tamper rejection), decode round-trip for all four public keys, keyring JSON round-trip, and distinct addresses per keyring. Output is truncated; no private material is printed.
- Inheritance failure paths are exercised in the UI and mirrored by the state machine guards: early release blocked, grace-incomplete blocked, threshold-unmet blocked, owner return resets, cancel prevents release.
- Recorded evidence lives in `TEST_LOG.md`.
