const fs = require('fs');
const root = 'C:/Users/yariv/Utility Website/calcthis/';
function edit(f, fn) { let t = fs.readFileSync(root + f, 'utf8'); const crlf = t.includes('\r\n'); t = t.replace(/\r\n/g, '\n'); t = fn(t); if (crlf) t = t.replace(/\n/g, '\r\n'); fs.writeFileSync(root + f, t); }
const SHA = 'e2973307';
const addendum = `## Last session addendum 80 (2026-12-27, DEPLOYED v397 ${SHA}, Pages built, URL 200; Bing pending, GSC pending): SOLO 401(k) \`/solo-401k-calculator/\` (#13e)
Research \`md-files/calcthis-solo401k-research.md\` ("Approve all"; Share/PDF, provider links, name field, book a call, currency picker, loans dropped). Engine \`CalcThis.skEngine\` (block \`SOLO401K\`, ids \`sk*\`, css \`p-sk\`), source \`md-files/sk-block.js\` + \`sk-splice.js\` (run after edits), generator \`gen-sk-page.js\`. Pub 560 deduction worksheet for the self-employed (employer part 20% of net earnings), W-2 corporation owners (25% of pay), limits 2025-2027 (Notices 2025-67 / 2026-66, SSA wage base), catch-up 50+ and 60-63, other-plan deferrals, job wages, Roth share + mandatory Roth catch-up check, tax saved from filing status (seEngine tables, 2026 for all years), SEP IRA comparison, goal solver, spouse, growth, deadlines, 5500-EZ check. Catch-up exists only above the regular deferral limit (oracle lesson). Gates PASS (253 oracle runs, final 90/94/44, viewed 12/12, preflight dup 0.3%). Not verified: real phone, other browsers, print, clipboard; Bankrate/Fidelity/Schwab unread; S-corp 25% base, after-tax room, 5500-EZ and Roth catch-up rule from notices/competitors; loss shows words not $0; tax saved uses 2026 tables for every year and the engine QBI rules. Dated: IRS limits refresh each November. NEXT: ask him.

`;
edit('CLAUDE.md', t => {
  t = t.replace('(rewritten 2026-12-27, session #44;', '(rewritten 2026-12-27, session #45;');
  t = t.replace(/- \*\*State:\*\* LIVE v396, 279 pages\.[^\n]*/, '- **State:** LIVE v397, 280 pages. Nothing half-built, nothing waiting for deploy. Bing submit of mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator, california-tax-bracket-calculator, college-savings-calculator and solo-401k-calculator pending.');
  t = t.replace(/- \*\*THE JOB:\*\*[^\n]*/, '- **THE JOB:** solo 401(k) is done. Ask him which calculator is next (never the all-Hard list). Research report FIRST, wait for "Approve all". Full steps: HANDOFF.md §2.');
  t = t.replace('exactly "Synced: v396 live; ready for the next calculator."', 'exactly "Synced: v397 live; ready for the next calculator."');
  t = t.replace('- **Asset version:** v396 (live; college savings calculator 2026-12-27)', '- **Asset version:** v397 (live; solo 401(k) calculator 2026-12-27)');
  t = t.replace('- **Total pages:** 279 stamped at v396', '- **Total pages:** 280 stamped at v397');
  t = t.replace('## Last session addendum 79 (', addendum + '## Last session addendum 79 (');
  return t;
});
edit('HANDOFF.md', t => {
  t = t.replace(/^\*\*CURRENT HANDOFF:[^\n]*/, '**CURRENT HANDOFF: SESSION #45, written 2026-12-27 (end of the solo 401(k) session). Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**');
  t = t.replace('exactly "Synced: v396 live; ready for the next calculator."', 'exactly "Synced: v397 live; ready for the next calculator."');
  const a = t.indexOf('# 1. Where we are'), b = t.indexOf('# 3. What the FERS page is');
  const mid = `# 1. Where we are (verified 2026-12-27)
- LIVE: asset version **v397**, **280 pages**, https://calcthis.co . Branch \`main\`. Code release **${SHA}** (solo 401(k) calculator). Pages build \`built\`, https://calcthis.co/solo-401k-calculator/ returns 200, IndexNow 280 URLs HTTP 200.
- Nothing is half-built. Nothing is waiting for deploy. No fault is open.
- Shipped in this run, all live: mortgage payoff (v391), present value + NPV (v392), CD (v393), FERS (v394), California tax bracket (v395), college savings (v396), **solo 401(k) (v397)**.
- Untracked \`calcthis logo.png\` and \`listings images/\` are his: never commit them (\`git add -A -- . ':!calcthis logo.png' ':!listings images'\`).
- CLAUDE.md and the tracker are CRLF files: edit through a script that converts (see \`md-files/docs-sk.js\`).

# 2. THE ONE JOB NOW: ask him which calculator is next
Solo 401(k) is finished. Never build the "all Hard" list. Procedure: CLAUDE.md "CALCULATOR BUILD ORDER" (research report with competitors opened live, parity, visual + functional differentiators written to a research md first; wait for "Approve all"; build; gates in order; preview; "Deploy").
Solo 401(k) reference: \`md-files/calcthis-solo401k-research.md\`, engine \`CalcThis.skEngine\`, source \`md-files/sk-block.js\` + \`sk-splice.js\`, generator \`gen-sk-page.js\`. Unverified: real phone, other browsers, print, clipboard; Bankrate/Fidelity/Schwab unread; S-corp 25% base, after-tax room, 5500-EZ and Roth catch-up rule from notices and competitors; tax saved uses 2026 tables for every year. Dated: IRS limits refresh each November; CA 2026 CalEITC tables due late December; Florida surtaxes expire 2026-12-31.

`;
  t = t.slice(0, a) + mid + t.slice(b);
  t = t.replace('SEVEN pages:** /mortgage-payoff-calculator/, /present-value-calculator/, /net-present-value-calculator/, /cd-calculator/, /fers-retirement-calculator/, /california-tax-bracket-calculator/, /college-savings-calculator/.', 'EIGHT pages:** /mortgage-payoff-calculator/, /present-value-calculator/, /net-present-value-calculator/, /cd-calculator/, /fers-retirement-calculator/, /california-tax-bracket-calculator/, /college-savings-calculator/, /solo-401k-calculator/.');
  return t;
});
edit('md-files/calcthis-indexing-tracker.md', t => {
  const m = t.match(/^\*\*2026-12-27 \(v396\)[^\n]*\n/m);
  const line = '**2026-12-27 (v397): NEW PAGE /solo-401k-calculator/. DEPLOYED (' + SHA + ', Pages built, URL 200, IndexNow 280 URLs HTTP 200). Bing manual submit: PENDING for EIGHT pages (mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator, california-tax-bracket-calculator, college-savings-calculator, solo-401k-calculator; his sign-in). GSC on "Start queue": add at the end of the queue.**\n';
  if (m) t = t.replace(m[0], line + m[0]);
  return t;
});
const mem = 'C:/Users/yariv/.claude/projects/C--Users-yariv-Utility-Website-calcthis/memory/';
fs.writeFileSync(mem + 'calcthis-session45-solo401k-live.md', `---
name: calcthis-session45-solo401k-live
description: CURRENT handoff (2026-12-27): v397 live, solo 401(k) calculator deployed; next calculator = ask him; read HANDOFF.md first
metadata:
  type: project
---

v397 live, 280 pages, solo 401(k) calculator deployed (${SHA}, Pages built, URL 200). Bing manual submit pending for eight pages (his sign-in); GSC only on "Start queue". Next calculator: ask him (never the all-Hard list). Read HANDOFF.md (session #45) first.

**Why:** the one job is the next calculator; build order research report, "Approve all", build, gates, preview, "Deploy".
**How to apply:** first reply "Synced: v397 live; ready for the next calculator." then work silently. Oracle lesson: catch-up exists only above the regular deferral limit. Previous: [[calcthis-session44-college-live]].
`);
let mi = fs.readFileSync(mem + 'MEMORY.md', 'utf8');
mi = mi.replace(/^- \[Session #44 college savings live\]\(calcthis-session44-college-live\.md\) — CURRENT:/m, '- [Session #44 college savings live](calcthis-session44-college-live.md) — (older, superseded by #45):');
mi = mi.replace(/\s*$/, '\n') + '- [Session #45 solo 401(k) live](calcthis-session45-solo401k-live.md) — CURRENT: v397 live; solo 401(k) deployed; next calculator = ask him; HANDOFF.md first\n';
fs.writeFileSync(mem + 'MEMORY.md', mi);
console.log('docs ok');
