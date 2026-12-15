# Four Doors: Private Money for Real Life

**Quiet Inheritance is the only inheritance flow where guardians can confirm without seeing wealth, and release proves itself without exposing history.**

Four Doors is a private money suite for the BNB Chain Privacy Hackathon (AnomaPay track: Onchain Privacy Made Easy), built by Richway. The flagship, Quiet Inheritance, solves private crypto inheritance. Three supporting doors cover family remittance pressure, anonymous source payments, and creator payouts with proof.

## Live links

- **Live app:** https://four-doors-tawny.vercel.app
- **Code:** https://github.com/Richway17/four-doors
- **Demo video:** coming with the X launch post (in production)

## Screenshots from the live app

Captured 15 December 2026 during an end-to-end verification run of the deployed app (full judge path passed: Pay Address generation, vault seal, grace period with early release blocked, guardian confirmations, release certificate).

| Real SDK Pay Address | Sealed vault |
| --- | --- |
| ![Pay Address](docs/screenshots/1-pay-address.png) | ![Sealed vault](docs/screenshots/2-sealed-vault.png) |

| Grace period, early release blocked | Release certificate |
| --- | --- |
| ![Grace blocked](docs/screenshots/3-grace-blocked.png) | ![Release certificate](docs/screenshots/4-release-certificate.png) |

## The problem

On a public chain, anyone who knows your address can see your balance, your history, your senders and your timing. That breaks real life:

- Crypto inheritance fails both ways: share your keys and your wealth is exposed and drainable; share nothing and your family loses everything when you die.
- Diaspora remittances become public events, and extended-family pressure follows visible money.
- Paying a whistleblower or anonymous source leaves a permanent public trail.
- Creators paid in stablecoins expose their whole income to every payer, fan and competitor.

Existing inheritance options do not solve this. Seed phrases in envelopes can be found and drained silently. Custodial inheritance services make a company the risk and show it your wealth. Simple dead man's switches leak public traces, trigger falsely, and offer no human confirmation or proof of correct release.

## The solution: Quiet Inheritance

1. **Seal.** The owner seals shielded funds for a beneficiary's AnomaPay Pay Address.
2. **Check in.** The owner checks in on a timer (30, 90 or 180 days) to prove they are alive. Check-in reveals no balances or activity.
3. **Grace.** A missed check-in opens a 14-day grace period and alerts guardians. The owner can return and cancel anytime.
4. **Confirm.** Guardians (2 of 3) confirm the missed check-in. They never see the amount or the owner's wealth.
5. **Release.** Only after grace expiry plus guardian threshold do funds release privately to the beneficiary.
6. **Prove.** A release certificate proves the release happened correctly, without exposing full history.

The hard problems, solved in one flow: proving the owner is alive without revealing activity; letting guardians confirm without seeing wealth; preventing early or false release; releasing without a public trail.

## Supporting doors

- **Family Shield:** send money home privately; the receiver proves receipt to the sender only.
- **SourceSafe:** pay an anonymous source with proof of payment and no public payer-source link.
- **Pay Private, Prove Public:** creators get paid privately and share selective proof receipts.

## What is real, what is simulated

This entry follows one rule: no fake features, no unsupported claims. Every feature below is demonstrable in the demo.

| Capability | Status | Evidence |
| --- | --- | --- |
| AnomaPay keyring creation in browser | **Real (SDK)** | `createUserKeyring()` from `@anomaorg/anoma-app-sdk` v2.0.1 |
| Pay Address generation | **Real (SDK)** | `getPayAddressFromKeyring()` |
| Pay Address validation (CRC32) | **Real (SDK)** | `isValidPayAddress()` accepts generated, rejects tampered |
| Pay Address decoding | **Real (SDK)** | `decodePayAddress()` round-trips all four public keys |
| Keyring persistence | **Real, demo only** | `sessionStorage` only, labelled DEMO ONLY, never transmitted, never funded |
| Inheritance timer / grace / guardian logic | **Real app logic** | State machine in `lib/inheritance.ts`, failure paths tested |
| Release certificate digest | **Real SHA-256 hash** | App-layer digest binding beneficiary, amount, guardians, time. Not an Anoma proof |
| Shielded deposit (mint) | **Simulated (Tier 1)** | Needs Anoma Pay backend/indexer/Envio credentials |
| Private release transfer | **Simulated (Tier 1)** | Same Tier 2 dependency; UI labels every simulated step |
| Guardian alerts | **Simulated (Tier 1)** | In-app state only; delivery channel is Tier 2 work |

**Tier 2** activates live shielded mint, transfer and burn on BNB Smart Chain if the organisers or Heliax provide hackathon endpoint access. Live claims will be made only with proven transaction hashes. Until then, Tier 1 stands on real SDK identity plus an honest guided simulation, which the AnomaPay track explicitly welcomes (technical builds, LLM-assisted projects and non-code entries).

## Target audience

Crypto holders with families, diaspora earners sending money home, journalists and platforms paying sensitive sources, and creators paid in stablecoins. The builder's testing pool is real: Gate Knights (153 creators), BiyaPay creator partnerships, and MEXC Africa Ambassador community work.

## Core features

- Real AnomaPay Pay Address identity: create, copy, validate, decode, destroy demo keyring.
- Quiet Inheritance end-to-end journey with demo time controls.
- Failure-path safety: early release blocked with reasons, owner return during grace, owner cancel anytime.
- Who-sees-what views: owner, beneficiary, guardian, public explorer.
- Loading, empty and error states throughout; every button functional.
- Competitor comparison and judging-criteria mapping inside the entry.

## Technology stack

- Next.js (App Router) + React + TypeScript
- `@anomaorg/anoma-app-sdk` v2.0.1 (official AnomaPay SDK, Rust/WASM ARM bindings)
- `viem` + `zod` (SDK peer dependencies)
- WebCrypto SHA-256 for release-certificate digests
- No backend, no database, no wallet connection in Tier 1

## Setup

Requirements: Node.js 22 or higher.

```bash
npm install
npm run dev
```

Open the printed local URL. No environment variables are needed for Tier 1 (see `.env.example` for Tier 2 placeholders).

### Verify the SDK proof

```bash
npm run test:sdk
```

This runs `scripts/test-sdk.mjs`, which initialises the SDK, generates a keyring and Pay Address, validates it, verifies tampered addresses are rejected, round-trips decoding and keyring serialisation, and prints truncated outputs only (no private material). See `TEST_LOG.md` for recorded evidence.

### Production build

```bash
npm run build
npm start
```

## How AnomaPay is used

AnomaPay V1 is live on BNB Smart Chain. Shielded ERC20 transfers are visible only to the involved users; the pool total is public while ownership inside the pool stays private. Four Doors uses Pay Addresses as private receiving identity, shielded transfers as the payment and release rail, and selective proof receipts as the project layer on top. A Pay Address encodes an authority public key, discovery public key, encryption public key and nullifier key commitment (135 bytes with CRC32), Base64URL-encoded. Full detail in `ARCHITECTURE.md`.

## Known limitations

- Tier 1 has no live on-chain transfer. Deposit, release transfer and guardian alert delivery are simulated and labelled.
- The release certificate is an app-layer SHA-256 digest, not an Anoma validity proof. Tier 2 replaces the simulated release with a proven shielded transfer.
- Demo keyrings are for demonstration only. They are stored in `sessionStorage`, destroyed on tab close, and must never receive real funds.
- Guardian identity verification, legal inheritance execution and multi-device owner recovery are productisation work beyond hackathon scope.

## Roadmap

1. Tier 2 live BSC transfer with endpoint access; publish transaction evidence.
2. Guardian alert delivery (email/Telegram) and guardian onboarding.
3. Family Shield and Pay Private, Prove Public full flows with Gate Knights testers.
4. Passkey-based keyring creation (`createUserKeyringFromPasskey`) for production identity.
5. Legal-review mode: optional executor co-confirmation for regulated estates.

## Hackathon submission

- Track: AnomaPay, Onchain Privacy Made Easy ($10,000)
- Deadline: 15 January 2027, 23:59 UTC
- Builder: Richway (X @Richwa_y, GitHub Richway17)

## License

Hackathon entry. AnomaPay SDK is Apache-2.0.

## Verification (reproducible)

- SDK identity test: `npm run test:sdk` — 12/12 assertions pass (init, Pay Address generation, CRC32 tamper rejection, decode round-trip, keyring round-trip). Raw outputs in TEST_LOG.md.
- End-to-end journey test: `node scripts/test-journey.mjs` — 22/22 checks pass: seal, early-release block, grace-period block, 2-of-2 guardian confirmation, release certificate with SHA-256 digest, honest simulated-transfer labelling, check-in calendar, activity timeline, amount-blind guardian simulator, and certificate digest verification.
- High-resolution evidence captures in docs/screenshots/ (sealed vault, grace block, certificate, early-release refusal).
- Tier 2 (live shielded transfer) is pending organiser endpoint access; the request is drafted in TIER2_REQUEST.md. Until then the transfer is simulated and labelled as such everywhere it appears.

## Standout features

- **Rehearsal mode:** one click walks a family through the entire inheritance journey automatically, no funds moved.
- **Guardian view simulator:** see the exact amount-blind alert a guardian receives. No amount, no beneficiary, no balance.
- **Certificate verifier:** recompute the release certificate's SHA-256 digest in the browser; any tampering fails.
- **Check-in calendar:** next three check-in dates and the grace-end date from the seal date.
- **Vault activity timeline:** every vault event in order, seal to release.
- **Sealed letter:** a message to your beneficiary, encrypted with real AES-GCM in the browser at seal time, readable only after release.
- **Split inheritance:** share percentages across beneficiaries, validated to total 100%.
- **Emergency pause:** a living owner under pressure can freeze release; only the owner unpauses.
- **Guardian replacement:** swap a guardian mid-vault; only that confirmation resets.
- **Proof-of-life receipt chain:** every check-in hashes into a chained SHA-256 receipt.
- **Risk simulator:** slide "days away" and see exactly what your vault would do.
- **Multi-vault dashboard:** seal several vaults and switch between them.
- **Beneficiary claim checker:** paste a Pay Address, learn only the status. The amount stays hidden until release.
- **Certificate download:** export the release certificate as JSON or print it.
