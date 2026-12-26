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
const SHA = 'ffc58721';
const addendum = `## Last session addendum 78 (2026-12-26, DEPLOYED v395 ${SHA}, Pages built, URL 200; Bing pending, GSC pending): CALIFORNIA TAX BRACKET \`/california-tax-bracket-calculator/\` (#19 third and last)
Research \`md-files/calcthis-cabracket-research.md\` ("Approve all"; federal + FICA + local take-home, other income types, share link, age and withheld taxes dropped). Engine \`CalcThis.cabEngine\` (block \`CABR\`, ids \`cab*\`, css \`p-cab\`), source \`md-files/cabr-block.js\` + \`cabr-splice.js\` (run after edits), generator \`gen-cabr-page.js\`. FTB 2026 rate schedules, standard deduction 5,900 / 11,800, exemption credit 158 / 316, dependent 491; 2025 booklet figures; 1% mental health tax. Gross pay or taxable income, four statuses, 2026 | 2025, itemized, credits, dependents, pre-tax savings (added to match SmartAsset). Ladder chart of 9 brackets, room before next rate, raise table, four statuses side by side, 2026 vs 2025. Gates PASS (222 oracle runs, final 60/90/64, viewed 12/12, preflight dup 0.1%). Not verified: real phone, other browsers, print, real clipboard; competitors compared from first-screen text; 2026 exemption phase-out uses 2025 limits (said on page); printed FTB table at or under 100,000 differs by a few dollars (said on page). Dated: CA 2026 CalEITC / young child credit tables due late December; Florida surtaxes expire 2026-12-31 (refresh not done); yearly IRS refresh. NEXT: ask him (college savings, solo 401k).

`;
edit('CLAUDE.md', t => {
  t = t.replace('(rewritten 2026-12-27, session #42;', '(rewritten 2026-12-26, session #43;');
  t = t.replace(/- \*\*State:\*\* LIVE v394, 277 pages\.[^\n]*/, '- **State:** LIVE v395, 278 pages. Nothing half-built, nothing waiting for deploy. Bing submit of mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator and california-tax-bracket-calculator pending.');
  t = t.replace(/- \*\*THE JOB:\*\*[^\n]*/, '- **THE JOB:** #19 niche pages are all done (cd, FERS, California tax bracket). Ask him which calculator is next (candidates: college savings, solo 401k; never the all-Hard list). Research report FIRST, wait for "Approve all". Full steps: HANDOFF.md §2.');
  t = t.replace('exactly "Synced: v394 live; ready for the next calculator."', 'exactly "Synced: v395 live; ready for the next calculator."');
  t = t.replace('- **Asset version:** v394 (live; FERS retirement calculator 2026-12-27)', '- **Asset version:** v395 (live; California tax bracket calculator 2026-12-26)');
  t = t.replace('- **Total pages:** 277 stamped at v394', '- **Total pages:** 278 stamped at v395');
  t = t.replace('## Last session addendum 77 (', addendum + '## Last session addendum 77 (');
  return t;
});
edit('HANDOFF.md', t => {
  t = t.replace(/^\*\*CURRENT HANDOFF:[^\n]*/, '**CURRENT HANDOFF: SESSION #43, written 2026-12-26 (end of the California tax bracket session). Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**');
  t = t.replace('exactly "Synced: v394 live; ready for the next calculator."', 'exactly "Synced: v395 live; ready for the next calculator."');
  const a = t.indexOf('# 1. Where we are');
  const b = t.indexOf('# 3. What the FERS page is');
  const mid = `# 1. Where we are (verified 2026-12-26)
- LIVE: asset version **v395**, **278 pages**, https://calcthis.co . Branch \`main\`. Code release **${SHA}** (California tax bracket calculator). Pages build \`built\`, https://calcthis.co/california-tax-bracket-calculator/ returns 200, IndexNow 278 URLs HTTP 200.
- Nothing is half-built. Nothing is waiting for deploy. No fault is open.
- Shipped in this run, all live: mortgage payoff (v391), present value + NPV (v392), CD (v393), FERS (v394), **California tax bracket (v395, last of the #19 niche pages)**.
- Untracked \`calcthis logo.png\` and \`listings images/\` are his: never commit them (\`git add -A -- . ':!calcthis logo.png' ':!listings images'\`).
- CLAUDE.md and the tracker are CRLF files: edit through a script that converts (see \`md-files/docs-cabr.js\`).

# 2. THE ONE JOB NOW: ask him which calculator is next
#19 is finished. Candidates he named earlier: college savings, solo 401k. Never build the "all Hard" list. Procedure: CLAUDE.md "CALCULATOR BUILD ORDER" (research report with competitors opened live, parity, visual + functional differentiators written to a research md first; wait for "Approve all"; build; gates in order; preview; "Deploy").
California tax bracket reference: \`md-files/calcthis-cabracket-research.md\`, engine \`CalcThis.cabEngine\`, source \`md-files/cabr-block.js\` + \`cabr-splice.js\`, generator \`gen-cabr-page.js\`. Unverified: real phone, other browsers, print, clipboard; 2026 exemption phase-out uses 2025 limits; printed FTB table at or under 100,000 differs by a few dollars. Dated: CA 2026 CalEITC / young child credit tables due late December (add to income tax + this page); Florida surtaxes expire 2026-12-31; yearly IRS refresh.

`;
  return t.slice(0, a) + mid + t.slice(b);
});
edit('md-files/calcthis-indexing-tracker.md', t => {
  const m = t.match(/^\*\*2026-12-27 \(v393 \+ v394\)[^\n]*\n/m);
  const line = '**2026-12-26 (v395): NEW PAGE /california-tax-bracket-calculator/. DEPLOYED (' + SHA + ', Pages built, URL 200, IndexNow 278 URLs HTTP 200). Bing manual submit: PENDING for SIX pages (mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator, california-tax-bracket-calculator; his sign-in). GSC on "Start queue": add at the end of the queue.**\n';
  if (m) t = t.replace(m[0], line + m[0]);
  t = t.replace('- 2026-12-27 v394:', '- 2026-12-26 v395: /california-tax-bracket-calculator/ deployed (' + SHA + ', Pages built, URL 200, IndexNow 278 URLs HTTP 200); Bing manual submit pending; GSC pending.\n- 2026-12-27 v394:');
  return t;
});
console.log('docs ok');
