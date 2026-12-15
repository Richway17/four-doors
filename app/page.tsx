import PayAddressPanel from "@/components/PayAddressPanel";
import QuietInheritance from "@/components/QuietInheritance";
import JudgeTour from "@/components/JudgeTour";
import TrackerStrip from "@/components/TrackerStrip";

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
      <nav className="topnav" aria-label="Sections">
        <span className="brand"><span className="brand-doors" aria-hidden="true"><i /><i /><i /><i /></span>Four Doors</span>
        <span className="navlinks"><a href="#demo">Live demo</a><a href="#how">How it works</a><a href="#problem-heading">Why it wins</a><a href="#judging-heading">Judging map</a></span>
      </nav>
      <header className="hero">
        <p className="eyebrow light">Private money for real life</p>
        <h1>If I die tonight,<br />my crypto dies with me.</h1>
        <p className="sub light">
          Four Doors fixes that. Seal a vault for your family, check in
          every few months to prove you are fine, and if anything happens,
          your guardians confirm it without ever seeing your balance. Your
          family receives privately, and the release proves itself.
        </p>
        <p className="cta-row">
          <a className="cta" href="#demo">Try the live demo ↓</a>
          <a className="cta ghost" href="https://github.com/Richway17/four-doors" target="_blank" rel="noreferrer">View the code</a>
        </p>
        <div className="numstrip" aria-label="The numbers that matter">
          <div><b>14 days</b><span>grace before anything can move</span></div>
          <div><b>2 of 3</b><span>guardians must confirm</span></div>
          <div><b>0</b><span>balances your guardians ever see</span></div>
          <div><b>1</b><span>certificate that proves it all</span></div>
        </div>
        <ul className="badges" aria-label="Proof points">
          <li>Real AnomaPay SDK, running in your browser</li>
          <li>22/22 automated journey tests passing</li>
          <li>No wallet, no real funds, 2-minute tour</li>
        </ul>
      </header>
      <JudgeTour />
      <TrackerStrip />

      <section id="demo" aria-label="Live demo">
        <PayAddressPanel />
        <QuietInheritance />
      </section>

      <section className="card" aria-labelledby="use-heading">
        <p className="eyebrow">How to use it</p>
        <h2 id="use-heading">Three steps, two minutes</h2>
        <div className="steps" style={{gridTemplateColumns: 'repeat(3, 1fr)'}}>
          <div><strong>Step 1 · Create your Pay Address</strong>Tap "Create demo Pay Address". The real AnomaPay SDK generates your private receiving identity in your browser.</div>
          <div><strong>Step 2 · Seal your vault</strong>Pick a beneficiary, set a check-in timer (30, 90 or 180 days), add a sealed letter if you want. Your vault is locked.</div>
          <div><strong>Step 3 · Live your life</strong>Check in to prove you are fine. If you ever cannot, grace protects you first, guardians confirm, and your family receives privately with proof.</div>
        </div>
        <p className="muted">Try the safety paths too: release early and watch it get blocked. Pause the vault. Replace a guardian. Verify a certificate digest yourself. Everything on this page works.</p>
      </section>

      <section className="card" id="how" aria-label="How it works">
        <div className="steps" aria-label="How Quiet Inheritance works">
          <div><strong>1 · Seal</strong>Lock funds for a beneficiary Pay Address.</div>
          <div><strong>2 · Check in</strong>Prove you are alive on a timer.</div>
          <div><strong>3 · Release</strong>Grace plus guardians, then private release.</div>
          <div><strong>4 · Prove</strong>A certificate proves correct release.</div>
        </div>
        <p className="muted" style={{marginTop: 14}}>
          <strong>Judge path (2 minutes):</strong> create a demo Pay Address,
          seal a vault, advance time, try an early release (blocked), confirm
          with two guardians, release, read the certificate.
        </p>
      </section>

      <section className="card" aria-labelledby="features-heading">
        <p className="eyebrow">Demonstrable, not decorative</p>
        <h2 id="features-heading">14 features judges can test right now</h2>
        <div className="featgrid">
          {["Real SDK Pay Address identity","Sealed vault + check-in timer","14-day grace, early release blocked","2-of-3 guardian confirmation","Amount-blind guardian view","SHA-256 release certificate","Certificate verifier (recompute the digest)","Rehearsal mode: full journey auto-run","Sealed letter (AES-GCM encrypted)","Split inheritance with 100% validation","Emergency pause + guardian replacement","Proof-of-life receipt chain","Risk simulator + check-in calendar","Beneficiary claim checker (status only, amount hidden)"].map((f) => (
            <div className="feat" key={f}><span aria-hidden="true">✓</span>{f}</div>
          ))}
        </div>
        <p className="muted small">Every item above is implemented and covered by the automated journey test in the public repo. Simulated transfers are labelled wherever they appear.</p>
      </section>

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
        <p className="footcta">Try it now: <strong>richway17.github.io/four-doors</strong></p>
        <p>
          Four Doors: private money for real life. Built by Richway for the BNB Chain Privacy Hackathon, AnomaPay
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
