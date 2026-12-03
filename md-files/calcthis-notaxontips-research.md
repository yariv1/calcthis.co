# No Tax on Tips Calculator: research report (2026-12-03) — roadmap v2 #10

Status: research only. Waiting for his "Approve all" (or edits). Nothing built.

## Demand (his Ahrefs 2026-11-07)
`no tax on tips calculator` >1000 Medium (2 keywords only; the reddit variant <100). One intent, one page: `/no-tax-on-tips-calculator/`. Tax filing season starts January 2027, so timing is good. "Is my job eligible", "service charge", "self-employed" = sections on the same page, no extra pages.

## Sources READ (2026-12-03)
- IRS IR-2026-49 (April 10 2026), final regulations TD 10044: list of occupations, qualified tips definition, forms W-2 / 1099-NEC / 1099-MISC / 1099-K / Form 4137, self-employed limited to net income.
- Federal Register 91 FR 19026 (April 13 2026, effective June 12 2026), full text read in the browser: the 71-occupation list with codes 101 to 810 (8 groups: beverage and food, entertainment, hospitality, home services, personal services, personal appearance and wellness, recreation and instruction, transportation and delivery); section 224 rules: cash tips (or card, check, gift card, tokens, electronic payment) paid voluntarily and not negotiated, determined by the payer; service charges and automatic gratuities are NOT qualified tips unless the customer may disregard or change them; tips received through tip pools / tip sharing count; not received in a specified service trade or business (section 199A(d)(2), employees treated by their employer's business; Notice 2025-69 gave transition relief for 2025); SSN required (issued by the due date); married people must file jointly (married filing separately gets nothing); no deduction after tax year 2028; self-employed: deduction limited to gross income of the business minus its deductible expenses (worked examples: Manicurist M $25,000 allowed, Manicurist O $15,000 allowed of $20,000 tips); platform fees kept by a platform are not tips.
- Our own `md-files/calcthis-incometax-sources.md` (Schedule 1-A, read 2026-11-28): cap $25,000, minus $100 per $1,000 of income (MAGI) over $150,000 ($300,000 joint); same for 2025 and 2026.
- NOT read: the IRS Schedule 1-A instructions text for the occupation worksheet (we use the form lines already read); state conformity (no official source read yet: see state decision below).

## Competitors opened LIVE (2026-12-03)
1. **davemanuel.com** (the strongest): inputs = filing status (4), total income, pay from work, state (51), children under 17, itemized deductions, tips, "my job is on the IRS list" checkbox, overtime (3 ways to enter), 65+ self and spouse, car loan interest. Outputs = federal saved, state saved, per-deduction table (entered, after cap, phase-out, deduction, tax saved), Schedule 1-A line by line, payroll tax still due, savings-vs-income chart (0 to 400,000), "does your state follow" table with sources (8 states tips + overtime, 3 tips only, 2 small, others taxed), copy link, CSV download, reset. Misses: no occupation list/picker, no service-charge or SSTB or self-employed net-income check, no 2025 vs 2026 switch, no refund / per-paycheck view, no "what would one more $1,000 of tips save".
2. **taxbracketcalc.com**: inputs = status (4), base wages, tips, typed state rate %, other income, quick tip chips. Outputs = deductible amount, federal saved, state saved, with/without table, tips optimiser table (5k to 50k), tipped vs non-tipped comparison, formula, FAQ, copy link, share. Errors seen: states that self-employed and 1099 workers do not qualify (the IRS says they can); federal saving = deduction x marginal rate only; example text and result on the page disagree ($16,100 vs $15,000).
3. **yourincomecalculator.com**: inputs = tips, wages, state (51), status (4). Outputs = deduction, federal saving, state saving, FICA on tips (still due), before/after breakdown, effective rate, FAQ, save with login, email alerts. Thin.
4. **thefinancebuff.com** and **ustax.tools**: blocked by a Cloudflare bot check (not bypassed). Need his screenshot if he wants them in the parity file (rule: ask for a screenshot).
Also seen in search: OnPay tip tax calculator (employer withholding, different intent), Fidelity and TurboTax articles (explainers, no calculator).

## Parity list (every competitor input / output, mapped)
Inputs: filing status x4 (match; MFS shows "not allowed" instead of a number), total income / wages + other income (match, income tax engine), tips (match), state (see decision), children under 17 and itemized deductions (match through the income tax engine), "job on the list" (EXCEED: searchable list of all 71 official occupations), overtime / senior / car loan interest entry (match through the same "+ Add" list as the income tax page; user can leave empty), typed state rate (match).
Outputs: deductible amount, federal saved, state saved, per-step table (cap, phase-out), Schedule 1-A lines, payroll tax still due (FICA on tips), savings vs income chart, savings vs tips table, with / without comparison, effective rate before / after, copy link (match), CSV (see drops), FAQ (match).

## Differentiators (neither one exists in any competitor opened)
- VISUAL: "From your tips to your tax saving" — one stacked bar to scale: tips you received, minus what does not count (service charges, over $25,000 cap, phase-out), the deduction, the tax it saves (bracket by bracket, not one rate), and the FICA still due; plus a curve of tax saved against tips with your point on it and the cap marked.
- FUNCTIONAL (a): "Is my job on the list?" searchable picker of the 71 official occupations (code, title, examples), saying qualifies / not on the list / check the business rule; list shown as a reference table on the page (long-tail SEO: server, hairdresser, rideshare, nail tech, dancer...).
- FUNCTIONAL (b): "Do my tips count?" checklist from the final regulations (voluntary and not negotiated, service charge vs tip with option to change, cash or card or tip pool, shown on W-2 / 1099 / Form 4137, specified service business, SSN, married filing jointly) that removes non-qualifying amounts from the deduction and says why, in the user's own words.
- FUNCTIONAL (c): self-employed mode: enter business income and expenses; deduction limited to net income with the IRS worked-example rule.
- FUNCTIONAL (d): exact saving via our income tax engine (credits, AMT, bracket by bracket) for 2025 and 2026, with "what one more $1,000 of tips saves" and where the phase-out starts; refund view: shows the saving arrives at filing, not in each paycheck (no extra source needed: IRS says it is a deduction on Schedule 1-A).

## Decisions for him
1. State tax saving: typed state tax rate box (like taxbracketcalc) plus California (our engine, taxed in full as before) and the no-tax states; NO "does my state follow" table for the other states, because I have not read an official source for each state (Dave Manuel's table comes from one site). A table can be added later state by state from official sources.
2. Drops (need his quoted OK): CSV download, share buttons, save with login, email alerts, the separate "tipped vs non-tipped worker" table (covered by with / without).
3. thefinancebuff and ustax.tools: send a screenshot, or accept them as unopened (listed as unverified).

## Build plan after "Approve all"
Engine reuse `CalcThis.itEngine` + new `NOTIPS` block (occupation table, qualifying checks); init `CalcThis.initNoTipsCalc` (ids `nt*`); css `.p-nt`; generator `md-files/gen-notaxontips-page.js` (chains after income tax; menu next to Overtime); QA fixtures + oracle (independent Schedule 1-A maths), parity, text, sidebyside; run.js, viewed.js, final.js, preflight.js; preview only.
Not verified at this stage: real phone, other browsers, print; thefinancebuff / ustax.tools contents; state conformity.
