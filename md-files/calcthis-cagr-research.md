# CAGR calculator research (2026-12-07)

Ahrefs (his screenshots, roadmap §13e #6): cagr calculator >10K Medium; reverse cagr Easy >100; cagr excel Easy >100. Page: `/cagr-calculator/`, Money & Finance, built on the existing `icEngine` / `roEngine` growth maths (our ROI page already shows annualized ROI; this page is a different intent: growth rate of a value or metric over time, not an investment verdict).

## Competitors opened live 2026-12-07
- omnicalculator.com/finance/cagr: three boxes (CAGR %, number of periods, initial value, final value, "change in value"): fill any three, the rest is solved (CAGR, end value or start value); currency picker (21); share, reload, clear; long text (compound interest, simple vs compound growth rate, example, advantages / disadvantages, FAQ).
- gigacalculator.com/calculators/cagr-calculator.php: initial value, end value, periods, Calculate button; CAGR and "present value"; embed code, share; text with formula, example ($10,000 to $12,000 over 5 years = 3.714%, hand-checked), limitations.
- ordio.com/en/tools/cagr-calculator: beginning value, ending value, years plus optional months and days for fractional years; two modes (Calculate CAGR | Project ending value from a target CAGR); outputs CAGR %, total growth %, absolute change, decimal period, "smoothed value"; smoothed constant-growth chart; example presets; Copy results, CSV and PDF export; formula and CAGR vs simple growth text.
- calculator.net: URL 404 (no CAGR page found); calculatorsoup page URL 404; Investopedia not opened (needs his permission); NerdWallet / Bankrate not opened. A web search showed other CAGR sites (Razorpay, cagrcalculator.net, roi.fyi with an S&P 500 comparison, stepupcalculator year-by-year table); one result printed a WRONG formula, (Final - Initial)^(1/n) - 1 (noted, not copied).

## Parity list (every input / mode / output)
Initial value; final value; number of periods; periods in years with optional months / days (Ordio); solve for CAGR, end value or start value (Omni); project ending value from a target CAGR (Ordio); total growth %; absolute change; decimal period; smoothed constant-growth chart (Ordio); formula, worked example, simple vs compound rate, limitations text; periods that are not years (Giga: monthly / weekly rate); currency picker (Omni; his rule: drop if no value); Copy results / share / embed / CSV / PDF (Ordio, Giga).

## Differentiators (to propose)
Visual: a growth path chart to scale: the smooth constant-growth line that matches start and end, with the user's own yearly values plotted as dots when they type a list (shows how bumpy the real path was against the smooth CAGR); plus a "same growth, different time" strip (the CAGR if it took half / double the time).
Functional: (1) any three of start / end / CAGR / time solve the fourth (solves time too: "how long to double or reach X"; Omni cannot solve time); (2) time as years, or two dates, or months / days (exact fractional years); (3) paste a list of yearly values (revenue, price, followers) and get overall CAGR, each year's growth, the arithmetic average yearly growth next to CAGR (shows the gap), best and worst year, and the smoothed path; (4) negative or zero values handled in plain words (CAGR is undefined when the start is zero or the sign changes), and a loss shown as a negative rate; (5) after-inflation (real) CAGR and CAGR after a yearly fee or tax; (6) project forward: end value and a yearly table at a target CAGR, and the CAGR needed to reach a goal; (7) compare up to 3 investments or metrics on one scale ranked by CAGR; (8) Copy result with the formula filled in with the user's numbers.

## Sources to read before text is written
Wikipedia "Compound annual growth rate" (search result seen, not yet read); SEC Investor.gov compound interest / annualized return page (not yet read). Maths: CAGR = (end / start)^(1/n) - 1; time to reach = ln(end / start) / ln(1 + CAGR); rule of 72 only as a side note.

## Overlap check
ROI page already has annualized ROI and a time solver; the CAGR page links to it and the dup-check script must stay under 12%. Keep the CAGR text about growth of values / metrics (revenue, users, price) so intent stays separate.

## Drops (need his sign-off)
Currency picker (our rule: not valuable for a ratio; add if he wants), CSV / PDF export, embed, share link, S&P 500 comparison (no data source we can cite), Excel formula text beyond one line (kept as a section because "cagr excel" is a Easy >100 phrase).
