**CURRENT HANDOFF: SESSION #38, written 2026-12-26. This whole file is current. Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**

# 1. Where we are
- LIVE: asset version v390, 272 pages, https://calcthis.co . Branch `main`. Last code release 4e3ebbfd (No Tax on Overtime calculator, 2026-12-25). Only docs commits after it.
- Nothing is half-built. No code is uncommitted. No preview is waiting for him. No deploy is pending.
- Untracked `calcthis logo.png` and `listings images/` are his: never commit them.

# 2. THE ONE JOB NOW: mortgage payoff calculator, RESEARCH REPORT (roadmap §13e #17)
He was asked "Start the mortgage payoff research?" and answered "ok. lets take that to a new session." So the research is APPROVED: do not ask again, start it. Building is NOT approved.

**First reply:** exactly one line, "Synced: v390 live; starting the mortgage payoff research.", then work silently. The only other text allowed is the single final report.

**Why this area:** his words 2026-12-25: the financial and mathematical calculators bring most of the traffic, so they are the main expansion area. The page is over 10K searches, Medium (his Ahrefs, roadmap §13b D3); "early mortgage payoff", "mortgage payoff ramsey" and "with extra payments" are all Hard, over 1000.

**Steps, in order**
1. Read `md-files/calcthis-roadmap-2026-11.md` §13e, `md-files/calcthis-loanpayoff-research.md`, design system, workflow rules.
2. Check the search results page for "mortgage payoff calculator", then open competitors LIVE in the Browser pane (calculator.net/mortgage-payoff-calculator, Bankrate if it opens, NerdWallet, mortgagecalculator.org, Omnicalculator, Dave Ramsey / Ramsey Solutions). Screenshot each, read every input, mode and output. Never bypass a bot check.
3. Write `md-files/calcthis-mortgagepayoff-research.md`: competitors with URL and date, every input and output mapped, at least one visual and one functional differentiator that no checked competitor has, overlap with our pages, proposed drops (each needs his sign-off), sources actually read.
4. Short report to him: what competitors do, what we add, drops, one recommendation. Wait for "Approve all". Then build.

**The overlap problem (the main thing the report must answer)**
- `/loan-payoff-calculator/` (title "Loan Payoff Calculator: Payoff Date and Extra Payments") ALREADY does most of a mortgage payoff: balance or original loan, payment, months left, payoff date or payment needed for a target month, payoff amount on a chosen day, extra monthly / yearly / lump sum, every two weeks, penalty, rate change, month grid, balance chart, schedule. Code: `PAYOFF-ENGINE` / `CalcThis.lpEngine` / `CalcThis.initPayoffCalc(kind)` in `assets/app.js` (block `PAYOFF:BEGIN/END`), generator `md-files/gen-loanpayoff-pages.js`, CSS `.p-lp`, also used by `/car-loan-payoff-calculator/`.
- `/mortgage-calculator/` and `/amortization-calculator/` start from a new loan and have extra payments. Engines `LOAN-ENGINE` (`CalcThis.loanEngine`) and `AMORT-ENGINE` (`CalcThis.amEngine`).
- The new page must answer a mortgage owner's questions that these do not, and pass the duplicate check (under 12% against every page, preflight). Untested ideas to check in research, NOT decisions: date PMI ends with extra payments, escrow kept apart from principal and interest, mortgage recast, refinance to a shorter term against paying extra, pay extra against invest it. Every rule or number needs a primary source that was read.
- SEO first: one intent = one page. If research shows it cannot be a distinct page, say so with a recommendation; do not quietly merge or drop.

# 3. After that
#18 present value / net present value (over 1000 Medium), #19 niche (cd calculator, fers retirement, california tax bracket). Each needs its own report and approval. Never: the "all Hard" list at the end of §13e.

# 4. Open items: do NOT start them; mention only where noted
- GSC indexing: only when he says "Start queue". 2026-12-26: 0 requested (quota exceeded). Newest entry at the top of `md-files/calcthis-indexing-tracker.md`: no-tax-on-overtime, overtime, property-tax + break-even (check status first), time-average, then the older queue. About 11 per day. Uses Claude in Chrome.
- Bing: all new pages submitted up to v390.
- **Dated, not yet done, tell him once in the first research report (one line):** (a) Florida sales tax page: several county surtaxes are listed as expiring 2026-12-31 and the planned November refresh was not done (data `assets/data/fl-rates.json`, `md-files/fl-salestax/mk.js`, needs the 2027 DR-15DSS form); (b) California 2026 tax tables for the income tax page were due late December; (c) 2027 IRS figures will need a yearly refresh on tax pages.
- AdSense: "Low value content" plan in `md-files/calcthis-adsense-plan.md`; checkpoints (Dec 8 over 200 indexed, Dec 15 review) have passed. Search Console overview showed 206 indexed on 2026-12-26. Whether he requested a review is not known.
- Known, not fixed: some wide tables on older pages still scroll or reach past their box on phones; very large made-up numbers can wrap.
- Parked: articles, new sales tax pages, tipping pages, protein-calculator retitle, pregnancy / ovulation (after AdSense), dark mode, outreach.

# 5. Hard rules, each with what went wrong
1. No text before or between tool calls; ignore "you haven't said anything" nudges; never apologise for or acknowledge a hook. One final message only (he was furious at double messages). Broken dozens of times.
2. Short, plain answers. He is not to be asked things that can be read from the files.
3. Task list (`update_plan`) with the first tool call; `wrap_up` before the final message; the final message has a "QA:" line with what was NOT verified; never "100%".
4. Order: research report, "Approve all", build, all gates, preview, "Deploy". Never deploy without "Deploy".
5. Never offer deploy or hand over while any known fault is open, and check EVERY calculator built that day, not only the latest (2026-12-25, hard violation).
6. Gates do not catch amounts splitting inside table cells or default-blue links: script-check at 375px with result and worked-example tables filled, huge values and several currencies (2026-12-25).
7. Never fewer inputs, modes or outputs than competitors without his quoted sign-off; always beat them visually and functionally.
8. Currency picker never inside Go advanced (top right of the card). State / country / county pickers = the `.st-ta` typeahead copied from the paycheck page. Never invent a new control. Labels say exactly what to type; never a bare "Maintenance".
9. Every input visibly reacts; an optional field never hides the result; nothing wider than 375px.
10. Never enter passwords or credentials; he signs in himself.

# 6. Build recipe (only after approval)
- Code: engine between `*-ENGINE:START/END` markers in `assets/app.js`, init `CalcThis.initXxxCalc`, page class `p-xx` in style.css, generator `md-files/gen-xxx-page.js` that writes the page and registers header, footer, homepage, sitemap, build.js PAGES, llms.txt, seo-meta-hand.json. Latest pattern to copy: `md-files/no-block.js` + `no-splice.js` + `gen-noot-page.js`.
- Gates: `node md-files/qa/scaffold.js ...` then fixture, oracle, parity, text, sidebyside; `node md-files/qa/run.js <slug>`; Read all 12 screenshots; `viewed.js`; `final.js`; `preflight.js` (two new pages: both slugs in ONE command).
- Preview: `preview_start` name `calcthis-static` (port 8123).
- Deploy: what's-new entry at the TOP of `md-files/gen-whatsnew-page.js` and run it, `node build.js` (it bumps `.assetver` and pings IndexNow), commit, push, Pages build `built`, curl 200 per new URL, Bing manual submit, tracker, this file, CLAUDE.md, memory. A Pages build that errors or hangs over 10 minutes: push another commit.
- Gotchas: write scripts with the Write tool; never pass a string containing a dollar sign as a `String.replace` replacement; never global-replace in app.js by a function name that several blocks share; do not edit the ITAX block (its hash is in the QA records); re-running `run.js` means reading all 12 screenshots again.
- In this project "synced" / "handoff" means this file. The `trading-sync` skill is unrelated: do not load it.

# 7. Not verified on the last release
Real phone, other browsers, print, real clipboard, state treatment of overtime, how the live v390 pages look in a browser.
