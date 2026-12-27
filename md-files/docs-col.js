const fs = require('fs');
const root = 'C:/Users/yariv/Utility Website/calcthis/';
function edit(f, fn) {
  let t = fs.readFileSync(root + f, 'utf8');
  const crlf = t.includes('\r\n');
  t = t.replace(/\r\n/g, '\n');
  t = fn(t);
  if (crlf) t = t.replace(/\n/g, '\r\n');
  fs.writeFileSync(root + f, t);
}
const SHA = '5fad52e9';
const addendum = `## Last session addendum 79 (2026-12-27, DEPLOYED v396 ${SHA}, Pages built, URL 200; Bing pending, GSC pending): COLLEGE SAVINGS \`/college-savings-calculator/\` (#13e)
Research \`md-files/calcthis-college-research.md\` ("Approve all"; currency picker, share/PDF/saved plan, 529 plan listings, school-name database, state tax deduction, income-based aid, K-12 dropped). Engine \`CalcThis.colEngine\` (block \`COLLEGE\`, ids \`col*\`, css \`p-col\`), source \`md-files/col-block.js\` + \`col-splice.js\` (run after edits), generator \`gen-col-page.js\`. College Board 2026-27 averages (public in-state 32,030, out-of-state 52,470, private 67,610, two-year 22,000) with one-year price growth, return default 6% (assumption), 529 vs taxable, gap as loan, up to 3 children, gift-tax and Roth-rollover notes. Timeline chart with first-shortfall dot, year-by-year table, monthly saving for 25/50/75/100%. Gates PASS (227 oracle runs, final 96/48/40, viewed 12/12, preflight dup 0.1%). Not verified: real phone, other browsers, print, real clipboard; Bankrate and Fidelity unread; calculator.net "today's money" method not reproduced; FAFSA/aid and state deductions not built. Dated: College Board and IRS figures refresh each autumn; Florida surtaxes expire 2026-12-31; CA 2026 CalEITC tables due late December. NEXT: ask him (solo 401k candidate).

`;
edit('CLAUDE.md', t => {
  t = t.replace('(rewritten 2026-12-26, session #43;', '(rewritten 2026-12-27, session #44;');
  t = t.replace(/- \*\*State:\*\* LIVE v395, 278 pages\.[^\n]*/, '- **State:** LIVE v396, 279 pages. Nothing half-built, nothing waiting for deploy. Bing submit of mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator, california-tax-bracket-calculator and college-savings-calculator pending.');
  t = t.replace(/- \*\*THE JOB:\*\*[^\n]*/, '- **THE JOB:** college savings is done. Ask him which calculator is next (candidate: solo 401k; never the all-Hard list). Research report FIRST, wait for "Approve all". Full steps: HANDOFF.md §2.');
  t = t.replace('exactly "Synced: v395 live; ready for the next calculator."', 'exactly "Synced: v396 live; ready for the next calculator."');
  t = t.replace('- **Asset version:** v395 (live; California tax bracket calculator 2026-12-26)', '- **Asset version:** v396 (live; college savings calculator 2026-12-27)');
  t = t.replace('- **Total pages:** 278 stamped at v395', '- **Total pages:** 279 stamped at v396');
  t = t.replace('## Last session addendum 78 (', addendum + '## Last session addendum 78 (');
  return t;
});
edit('HANDOFF.md', t => {
  t = t.replace(/^\*\*CURRENT HANDOFF:[^\n]*/, '**CURRENT HANDOFF: SESSION #44, written 2026-12-27 (end of the college savings session). Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**');
  t = t.replace('exactly "Synced: v395 live; ready for the next calculator."', 'exactly "Synced: v396 live; ready for the next calculator."');
  const a = t.indexOf('# 1. Where we are');
  const b = t.indexOf('# 3. What the FERS page is');
  const mid = `# 1. Where we are (verified 2026-12-27)
- LIVE: asset version **v396**, **279 pages**, https://calcthis.co . Branch \`main\`. Code release **${SHA}** (college savings calculator). Pages build \`built\`, https://calcthis.co/college-savings-calculator/ returns 200, IndexNow 279 URLs HTTP 200.
- Nothing is half-built. Nothing is waiting for deploy. No fault is open.
- Shipped in this run, all live: mortgage payoff (v391), present value + NPV (v392), CD (v393), FERS (v394), California tax bracket (v395), **college savings (v396)**.
- Untracked \`calcthis logo.png\` and \`listings images/\` are his: never commit them (\`git add -A -- . ':!calcthis logo.png' ':!listings images'\`).
- CLAUDE.md and the tracker are CRLF files: edit through a script that converts (see \`md-files/docs-col.js\`).

# 2. THE ONE JOB NOW: ask him which calculator is next
College savings is finished. Candidate he named earlier: solo 401k. Never build the "all Hard" list. Procedure: CLAUDE.md "CALCULATOR BUILD ORDER" (research report with competitors opened live, parity, visual + functional differentiators written to a research md first; wait for "Approve all"; build; gates in order; preview; "Deploy").
College savings reference: \`md-files/calcthis-college-research.md\`, engine \`CalcThis.colEngine\`, source \`md-files/col-block.js\` + \`col-splice.js\`, generator \`gen-col-page.js\`. Unverified: real phone, other browsers, print, clipboard; Bankrate and Fidelity unread; FAFSA/aid and state 529 deductions not built; return (6%) and price growth are assumptions. Dated: College Board and IRS figures refresh each autumn; CA 2026 CalEITC / young child credit tables due late December (add to income tax + California bracket pages); Florida surtaxes expire 2026-12-31.

`;
  t = t.slice(0, a) + mid + t.slice(b);
  t = t.replace('PENDING (his sign-in; never enter credentials) for FIVE pages:** /mortgage-payoff-calculator/, /present-value-calculator/, /net-present-value-calculator/, /cd-calculator/, /fers-retirement-calculator/.', 'PENDING (his sign-in; never enter credentials) for SEVEN pages:** /mortgage-payoff-calculator/, /present-value-calculator/, /net-present-value-calculator/, /cd-calculator/, /fers-retirement-calculator/, /california-tax-bracket-calculator/, /college-savings-calculator/.');
  return t;
});
edit('md-files/calcthis-indexing-tracker.md', t => {
  const m = t.match(/^\*\*2026-12-26 \(v395\)[^\n]*\n/m);
  const line = '**2026-12-27 (v396): NEW PAGE /college-savings-calculator/. DEPLOYED (' + SHA + ', Pages built, URL 200, IndexNow 279 URLs HTTP 200). Bing manual submit: PENDING for SEVEN pages (mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator, california-tax-bracket-calculator, college-savings-calculator; his sign-in). GSC on "Start queue": add at the end of the queue.**\n';
  if (m) t = t.replace(m[0], line + m[0]);
  t = t.replace('- 2026-12-26 v395:', '- 2026-12-27 v396: /college-savings-calculator/ deployed (' + SHA + ', Pages built, URL 200, IndexNow 279 URLs HTTP 200); Bing manual submit pending; GSC pending.\n- 2026-12-26 v395:');
  return t;
});
console.log('docs ok');
