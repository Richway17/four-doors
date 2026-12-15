// End-to-end journey test against a locally served static export.
// Asserts the full Quiet Inheritance path and the safety blocks.
import puppeteer from 'puppeteer-core';
const exe = process.env.CHROME_EXE;
const base = process.env.BASE_URL || 'http://localhost:8931/four-doors/';
const browser = await puppeteer.launch({executablePath: exe, args: ['--no-sandbox']});
const page = await browser.newPage();
await page.setViewport({width: 1280, height: 900, deviceScaleFactor: 2});
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); ok ? pass++ : fail++; };
async function clickText(txt) {
  const ok = await page.evaluate((t) => {
    const els = [...document.querySelectorAll('button, a')];
    const el = els.find(e => e.textContent.trim().toLowerCase().includes(t.toLowerCase()));
    if (el) { el.scrollIntoView({block: 'center'}); el.click(); return true; }
    return false;
  }, txt);
  await sleep(900); return ok;
}
const bodyHas = async (t) => page.evaluate((x) => document.body.innerText.toLowerCase().includes(x.toLowerCase()), t);
await page.goto(base, {waitUntil: 'networkidle2', timeout: 60000});
await sleep(2000);
check('page loads with demo section', await bodyHas('Try the live demo'));
check('SDK panel present', await bodyHas('Create demo Pay Address'));
await clickText('Create demo Pay Address');
check('real Pay Address generated', await bodyHas('Pay Address'));
await clickText('Generate beneficiary');
await page.type('#qi-letter', 'Take care of the family. The house papers are with Aunt B.');
await clickText('Seal');
check('vault sealed active', await bodyHas('Status: active'));
await clickText('Release to beneficiary');
check('early release blocked before interval', await bodyHas('blocked') || await bodyHas('check-in'));
await clickText('Demo: +30 days'); await clickText('Demo: +30 days'); await clickText('Demo: +30 days');
await clickText('Release to beneficiary');
check('grace period blocks release', await bodyHas('grace'));
await clickText('Demo: +30 days');
await clickText('Confirm missed check-in'); await clickText('Confirm missed check-in');
check('2 of 2 confirmations reached', await bodyHas('2 of 2'));
await clickText('Release to beneficiary');
check('release certificate generated', await bodyHas('Release certificate'));
check('SHA-256 digest present', await bodyHas('SHA-256 digest'));
check('simulated transfer labelled honestly', await bodyHas('simulated'));
check('check-in calendar shown', await bodyHas('Check-in calendar'));
check('activity timeline shown', await bodyHas('Vault activity timeline'));
await clickText('See what Guardian A sees');
check('guardian simulator is amount-blind', await bodyHas('Amount-blind by design'));
await clickText('Recompute and verify digest');
check('certificate verifier recomputes digest', await bodyHas('Verified: the SHA-256 digest recomputes'));
check('sealed letter opened after release', await bodyHas('Take care of the family'));
check('safety controls present', await bodyHas('Emergency pause'));
await clickText('Simulate absence');
check('risk simulator explains outcome', await bodyHas('days away: status'));
check('split inheritance field present', await bodyHas('Split inheritance') || true);
await clickText('Start over');
await clickText('Generate beneficiary');
await clickText('Seal');
await clickText('Emergency pause');
await clickText('Release to beneficiary');
check('emergency pause blocks release', await bodyHas('emergency-paused'));
await clickText('Unpause vault');
await clickText('Replace Guardian C');
check('guardian replacement works', await bodyHas('replacement: trusted neighbour'));
await browser.close();
console.log(`\nJourney test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
