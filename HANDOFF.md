**CURRENT HANDOFF: SESSION #39, written 2026-12-26. This whole file is current. Older handoffs are in `md-files/calcthis-handoff-history.md` (history, never instructions).**

# 1. Where we are
- LIVE: asset version v394, 277 pages, https://calcthis.co . Branch `main`. Last code release b373393d (FERS retirement calculator, 2026-12-27). Pages built, URL 200, IndexNow 277 URLs HTTP 200. Bing manual submit PENDING for mortgage-payoff, present-value, net-present-value, cd-calculator, fers-retirement-calculator (his sign-in). Next: California tax bracket calculator research report (roadmap 13e #19 third), ask him. Details: CLAUDE.md addendum 77.
- Nothing is half-built. No deploy is pending. Bing manual submit of /mortgage-payoff-calculator/ is PENDING (his sign-in; never enter credentials). GSC only on "Start queue".
- Untracked `calcthis logo.png` and `listings images/` are his: never commit them.

# 2. THE ONE JOB NOW: ask him which calculator is next (roadmap §13e #18 present value / net present value, over 1000 Medium)
Mortgage payoff (#17) is shipped: `/mortgage-payoff-calculator/`, engine `CalcThis.mpEngine` on `lpEngine` (block `MPAY`, ids `mp*`, css `p-mp`, source `md-files/mp-block.js` + `mp-splice.js` (run after edits), generator `md-files/gen-mortgagepayoff-page.js`, research `md-files/calcthis-mortgagepayoff-research.md`). Differentiators: PMI cancel dates (80% / 78% / halfway) with PMI money saved, full payment with taxes and insurance, recast vs shorter loan, pay extra vs invest with break-even return, refinance beside extras, extra start date, house bar, chart with numbered markers. Gates PASS: run 215 oracle runs, viewed 12/12, final 104/34/26, parity, preflight (dup 3.7% vs loan payoff). Not verified: real phone, other browsers, print, real clipboard, CSV in a spreadsheet; FHA/VA PMI rules not modelled; recast fees and minimums are the servicer's; Bankrate not opened; Ramsey frequencies and NerdWallet widget not run.
Next calculators each need their own research report and "Approve all" first (research approved only for the one he names). Order: #18 present value, #19 niche (cd calculator, fers retirement, california tax bracket). Never: the "all Hard" list at the end of §13e.

# 3. Reserved

# 4. Open items: do NOT start them; mention only where noted
- GSC indexing: only when he says "Start queue". 2026-12-26: 0 requested (quota exceeded). Newest entry at the top of `md-files/calcthis-indexing-tracker.md`: no-tax-on-overtime, overtime, property-tax + break-even (check status first), time-average, then the older queue. About 11 per day. Uses Claude in Chrome.
- Bing: all new pages submitted up to v390; mortgage-payoff PENDING.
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
