# Future Value Calculator research (2026-12-04)

Ahrefs: future value calculator >10K Easy; with withdrawals >100 Easy; 529 <100 Easy. Roadmap §13e item 3.

## Competitors opened live 2026-12-04
- calculator.net: periods N, starting amount PV, rate I/Y, periodic deposit PMT per period, deposit at beginning/end. Outputs: FV, PV, total deposits, total interest, pie (start/deposits/interest), growth chart, per-period schedule. No compounding choice, no withdrawals text, no growth of deposits.
- calculatorsoup.com: PV, periods t (any unit), rate per period, compounding m (1,4,12,365, continuous), cash flow annuity: deposits or withdrawals, PMT growth %, number of payments per period, payments at start or end. Outputs: FV of lump sum, total interest. No chart.
- gigacalculator.com: initial value, periods with unit (years, half-years, quarters, months, days), rate, compound frequency (5), net cash flow per year/half/quarter/month/day, cash at start/end. Outputs: final value, PV, total interest, effective rate, capital growth. Text: nominal not real value, inflation ignored.
- omnicalculator.com: present value, periods, rate, optional periodic deposits/withdrawals, currency (21), results FV + total interest, schedule, final amount breakdown, amount by period, share, solves PV / periods / rate in text examples (4 worked examples).
- investor.gov calculator: URL 404 (not read).

## Intent vs compound interest page
Existing /compound-interest-calculator/ = growth of savings with solvers. Future value = time-value-of-money framing (PV, N, rate, PMT, FV). Overlap in maths, so the page is framed as "what will it be worth", with TVM solve-any-variable, growing payments, real (inflation-adjusted) value and a single lump-sum future goal. SERP not checked.

## Planned differentiators
Visual: stacked growth chart (start / deposits / interest) with "in today's money" line + the five-variable TVM strip showing which is solved.
Functional: solve for any one of FV / PV / PMT / periods / rate; deposits or withdrawals; growing payments; compounding incl. continuous; periods in years/months/days; real value after inflation; per-period schedule; Copy.

## Sources
Formulas only from the competitors' pages above (FV=PV(1+i)^n + PMT annuity factor); Wikipedia "Future value" to be read at build.
