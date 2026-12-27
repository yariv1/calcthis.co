const fs = require('fs');
const root = 'C:/Users/yariv/Utility Website/calcthis/';
function edit(f, fn) { let t = fs.readFileSync(root + f, 'utf8'); const crlf = t.includes('\r\n'); t = t.replace(/\r\n/g, '\n'); t = fn(t); if (crlf) t = t.replace(/\n/g, '\r\n'); fs.writeFileSync(root + f, t); }
const NEWMSG = 'Synced: v397 live; the money roadmap is finished; ready to research new calculators.';
const sec2 = `# 2. THE ONE JOB NOW: RESEARCH NEW CALCULATORS (he moved to a new session for exactly this)
**What happened at the end of session #45:** he asked "Do we still have calculators on our roadmap?" and I answered: NO. The Money & Finance master order (\`md-files/calcthis-roadmap-2026-11.md\` §13e, 19 items plus college savings and solo 401(k)) is 100% live. The "NEVER" list (all Hard: savings, inflation, retirement head, social security, tax refund head, tax bracket head, VAT, rent vs buy, apy head) stays unbuilt. I asked him which direction (a new Money & Finance batch, a new vertical, or the deferred articles); he did not answer, he said: "we have first to move to a new session. And we will continue the research for new calculators in the new session." So the new session CONTINUES THE RESEARCH FOR NEW CALCULATORS. Nothing is decided yet. No calculator is chosen.

**How to start (do exactly this):**
1. First reply, exactly: "${NEWMSG}" Then silently read: this file, \`md-files/calcthis-roadmap-2026-11.md\` (§13e = what is done), \`md-files/calcthis-ahrefs-2026-11.md\`, \`md-files/calcthis-calculator-roadmap.md\`, and the sitemap (\`sitemap.xml\`, 280 pages) so you NEVER propose something that already exists (memory: check-before-proposing; a pair and its reverse = one page).
2. Then ask him ONE short question: where should the next batch come from — (a) a new Money & Finance batch, (b) a new vertical, (c) he sends fresh Ahrefs numbers. His method: HE runs Ahrefs on phrase lists I give him (group by group: "the exact phrases to check in Ahrefs") and sends screenshots; only \`{x} calculator\` phrases justify pages; SEO and traffic first; one intent = one page; start with the EASY and most searched, across groups; never the all-Hard list. If useful, offer a concrete list of candidate phrases to paste into Ahrefs (verified against the sitemap that none exists yet) so he can come back with numbers. Do not make him re-explain anything below.
3. When a candidate is chosen: research report FIRST (competitors opened LIVE, every input/mode/output listed, parity, one visual + one functional differentiator no competitor has, primary sources READ for any tax/limit/medical figure, written into a research md BEFORE building), SHORT report in chat, wait for "Approve all". Then the build recipe in §6 and the gate order in CLAUDE.md. Preview only after every gate; deploy only on his word "Deploy".

**Dated items to mention once, one line, in the first research report:** see §4 (Florida surtaxes expire 2026-12-31; California 2026 CalEITC tables; IRS limits refresh each November; College Board figures each autumn).
**Reference for the last calculators (do not re-research):** solo 401(k) \`md-files/calcthis-solo401k-research.md\` (engine \`CalcThis.skEngine\`, \`sk-block.js\` + \`sk-splice.js\`, \`gen-sk-page.js\`); college savings \`md-files/calcthis-college-research.md\`. Unverified on solo 401(k): real phone, other browsers, print, clipboard; Bankrate/Fidelity/Schwab unread; S-corp 25% base, after-tax room, 5500-EZ and Roth catch-up rule from notices and competitors; tax saved uses 2026 tables for every year.

**What is IMPORTANT now:** finding the next calculators with real search demand (Ahrefs numbers from him), beating competitors on visual AND functional value, zero open faults at handoff. **What is NOT important now (never propose):** articles (deferred), new sales tax pages (paused), tipping pages, protein-calculator retitle, pregnancy/ovulation (after AdSense), dark mode, outreach, listings, Reddit, unit pairs, more paycheck states, GSC unless he says "Start queue".

`;
edit('HANDOFF.md', t => {
  t = t.replace(/^\*\*CURRENT HANDOFF:[^\n]*/, '**CURRENT HANDOFF: SESSION #46 start, written 2026-12-27 (end of session #45, the solo 401(k) session). Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**');
  t = t.replace(/\*\*First reply of the new session: exactly "[^"]*"/, '**First reply of the new session: exactly "' + NEWMSG + '"');
  const a = t.indexOf('# 2. THE ONE JOB NOW'), b = t.indexOf('# 3. What the FERS page is');
  if (a < 0 || b < 0) throw new Error('markers');
  t = t.slice(0, a) + sec2 + t.slice(b);
  return t;
});
edit('CLAUDE.md', t => {
  t = t.replace('(rewritten 2026-12-27, session #45;', '(rewritten 2026-12-27, end of session #45 for session #46;');
  t = t.replace(/- \*\*THE JOB:\*\*[^\n]*/, '- **THE JOB:** the Money & Finance roadmap (§13e) is FINISHED (answered him: no calculators left on it). He moved to a new session to CONTINUE THE RESEARCH FOR NEW CALCULATORS; nothing is chosen. Read HANDOFF.md §2: ask ONE short question (new Money & Finance batch / new vertical / he sends fresh Ahrefs numbers), check the sitemap so nothing existing is proposed, offer Ahrefs phrase lists if useful; never the all-Hard list. Research report FIRST, wait for "Approve all".');
  t = t.replace(/- \*\*First reply:\*\* exactly "[^"]*"/, '- **First reply:** exactly "' + NEWMSG + '"');
  return t;
});
edit('md-files/calcthis-roadmap-2026-11.md', t => t.replace('## 13e. MASTER BUILD ORDER', '> **STATUS 2026-12-27: EVERYTHING BELOW IS LIVE (items 1-19, college savings, solo 401(k), v397). No Money & Finance calculators are left on this roadmap; the NEVER list stays unbuilt. The next batch needs new Ahrefs numbers from him (session #46 research).**\n\n## 13e. MASTER BUILD ORDER'));
const mem = 'C:/Users/yariv/.claude/projects/C--Users-yariv-Utility-Website-calcthis/memory/';
let s = fs.readFileSync(mem + 'calcthis-session45-solo401k-live.md', 'utf8');
s = s.replace(/description:.*/, 'description: CURRENT handoff (2026-12-27): v397 live, roadmap 13e finished; new session = RESEARCH NEW CALCULATORS (nothing chosen); read HANDOFF.md first');
s = s.replace(/Next calculator: ask him[^\n]*/, 'Roadmap §13e is finished (all live). He moved to a new session to continue research for new calculators; nothing chosen. First reply "' + NEWMSG + '", then ONE short question (new Money & Finance batch / new vertical / his fresh Ahrefs numbers), check sitemap first, never the all-Hard list. Read HANDOFF.md §2.');
fs.writeFileSync(mem + 'calcthis-session45-solo401k-live.md', s);
let mi = fs.readFileSync(mem + 'MEMORY.md', 'utf8');
mi = mi.replace(/- \[Session #45 solo 401\(k\) live\][^\n]*/, '- [Session #45 solo 401(k) live](calcthis-session45-solo401k-live.md) — CURRENT: v397 live; money roadmap finished; next session = research NEW calculators (ask for his Ahrefs numbers); HANDOFF.md first');
mi = mi.replace(/- \[Roadmap status\]\([^)]*\) — [^\n]*/, '- [Roadmap status](calcthis-roadmap-status.md) — CURRENT (2026-12-27): money roadmap §13e FINISHED, v397; new calculators need his fresh Ahrefs numbers');
fs.writeFileSync(mem + 'MEMORY.md', mi);
console.log('ok');
