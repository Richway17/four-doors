import PayAddressPanel from "@/components/PayAddressPanel";
import QuietInheritance from "@/components/QuietInheritance";

const COMPETITORS = [
  {
    approach: "Seed phrase in an envelope / shared with family",
    weakness: "Anyone who finds it can drain everything, early and silently. No proof of correct handover, no timing control.",
    fourDoors: "Funds stay sealed. Release needs timer expiry plus guardian confirmation, and produces a verifiable certificate.",
  },
  {
    approach: "Custodial inheritance services",
    weakness: "A company holds or co-controls the assets. Trust, fees, jurisdiction and company survival all become risks; wealth is visible to the custodian.",
    fourDoors: "No custodian sees amounts. Guardians confirm a fact (missed check-in), never a balance.",
  },
  {
    approach: "Simple dead man's switches",
    weakness: "Often a single timer with public on-chain traces, no grace period, no human confirmation, and false triggers from travel or illness.",
    fourDoors: "Timer plus 14-day grace plus 2-of-3 guardian confirmation, with owner cancel and return paths tested in the demo.",
  },
  {
    approach: "Doing nothing (most holders today)",
    weakness: "Keys die with the owner. Families lose everything or fight over visible balances.",
    fourDoors: "A plan exists before it is needed, private by default, provable when it matters.",
  },
];

const JUDGING_MAP = [
  {
    criterion: "AnomaPay integration and use",
    evidence: "Real SDK Pay Address generation, validation and decoding run in this page (Tier 1). Shielded mint/transfer/burn are wired as labelled simulation pending Tier 2 endpoint access; the exact SDK calls are documented in ARCHITECTURE.md.",
  },
  {
    criterion: "Real user value",
    evidence: "Crypto inheritance is a scarce, painful, unsolved problem. The flagship solves alive-proof, guardian confirmation without wealth visibility, false-release protection and provable release in one flow.",
  },
  {
    criterion: "Ease of use",
    evidence: "One guided journey: seal, check in, grace, confirm, release, certificate. Plain English at every step, who-sees-what views, and a 2-minute judge path below.",
  },
  {
    criterion: "Quality",
    evidence: "Complete state machine with tested failure paths (early release blocked, owner return, cancel), loading/empty/error states, honest live-vs-simulated labelling, public repo and architecture docs.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="hero">
        <p className="eyebrow">BNB Chain Privacy Hackathon · AnomaPay track</p>
        <h1>Four Doors: Private Money for Real Life</h1>
        <p className="sub">
          On a public chain, anyone who knows your address can see your
          balance, your history and who pays you. That breaks remittances,
          source payments, inheritance and creator income. Four Doors fixes
          four scarce privacy problems on AnomaPay, led by the hardest one.
        </p>
        <p className="advantage">
          Quiet Inheritance is the only inheritance flow where guardians can
          confirm without seeing wealth, and release proves itself without
          exposing history.
        </p>
        <div className="steps" aria-label="How Quiet Inheritance works">
          <div><strong>1 · Seal</strong>Lock funds for a beneficiary Pay Address.</div>
          <div><strong>2 · Check in</strong>Prove you are alive on a timer.</div>
          <div><strong>3 · Release</strong>Grace plus guardians, then private release.</div>
          <div><strong>4 · Prove</strong>A certificate proves correct release.</div>
        </div>
        <p className="muted">
          <strong>Judge path (2 minutes):</strong> create a demo Pay Address,
          generate a beneficiary address, seal a vault, advance time past the
          interval, try an early release (blocked), confirm with two
          guardians, release, and read the certificate.
        </p>
      </header>

      <PayAddressPanel />
      <QuietInheritance />

      <section className="card" aria-labelledby="problem-heading">
        <p className="eyebrow">Problem first</p>
        <h2 id="problem-heading">Why existing inheritance options fail</h2>
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Approach today</th><th>Weakness</th><th>Quiet Inheritance</th></tr>
            </thead>
            <tbody>
              {COMPETITORS.map((row) => (
                <tr key={row.approach}>
                  <td>{row.approach}</td>
                  <td>{row.weakness}</td>
                  <td>{row.fourDoors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="doors-heading">
        <h2 id="doors-heading">The supporting doors</h2>
        <div className="doors">
          <article className="door">
            <h3>Family Shield</h3>
            <p>Send money home privately. The receiver proves receipt to the sender only; amount, timing and balance stay hidden from everyone else, so family pressure loses its fuel.</p>
            <p className="muted small">Supporting module. Same shielded-transfer pattern as the flagship; full flow ships after flagship testing.</p>
          </article>
          <article className="door">
            <h3>SourceSafe</h3>
            <p>Pay an anonymous source or whistleblower with proof of payment and no public link between payer and source.</p>
            <p className="muted small">Supporting module. Reuses Pay Address identity and selective proof receipts.</p>
          </article>
          <article className="door">
            <h3>Pay Private, Prove Public</h3>
            <p>Creators get paid privately and share proof receipts that reveal only what they choose: paid status, date, and amount only if they decide.</p>
            <p className="muted small">Supporting module. Built for the Gate Knights creator testing pool.</p>
          </article>
          <article className="door">
            <h3>One suite, one shielded pool</h3>
            <p>All four doors share AnomaPay Pay Addresses and shielded transfers on BNB Smart Chain. The pool total is public; who owns what inside it stays private.</p>
            <p className="muted small">Tier 1 today: real identity, simulated transfers. Tier 2: live transfers with endpoint access.</p>
          </article>
        </div>
      </section>

      <section className="card" aria-labelledby="judging-heading">
        <p className="eyebrow">Built for the judging criteria</p>
        <h2 id="judging-heading">How this entry maps to AnomaPay judging</h2>
        <div className="tablewrap">
          <table>
            <thead><tr><th>Criterion</th><th>Evidence in this entry</th></tr></thead>
            <tbody>
              {JUDGING_MAP.map((row) => (
                <tr key={row.criterion}><td>{row.criterion}</td><td>{row.evidence}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3>What is real, what is simulated</h3>
        <ul>
          <li><strong>Real:</strong> AnomaPay SDK keyring creation, Pay Address generation, validation (CRC32) and decoding in your browser; inheritance timer/grace/guardian logic; SHA-256 release-certificate digest.</li>
          <li><strong>Simulated (labelled):</strong> shielded deposit, private release transfer and guardian alerts. Live mint/transfer/burn on BSC needs Anoma Pay backend, indexer and Envio endpoint credentials (Tier 2).</li>
          <li><strong>Never claimed:</strong> no live transfer, no on-chain proof and no real funds are claimed anywhere in this demo.</li>
        </ul>
      </section>

      <footer>
        <p>
          Four Doors by Richway for the BNB Chain Privacy Hackathon, AnomaPay
          track (Onchain Privacy Made Easy). Guided simulation: no wallet, no
          real funds. Demo keyrings live only in sessionStorage and must never
          be funded. AnomaPay V1 is live on BNB Smart Chain; Tier 2 live
          transfers activate only with organiser/Heliax endpoint access and
          proven transactions.
        </p>
      </footer>
    </main>
  );
}
