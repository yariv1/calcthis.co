# Refinance calculators: research report (2026-12-09, job #11 of roadmap 13e)

Ahrefs (his screenshots, roadmap D4): cash-out refinance >1000 Easy; auto / car refinance, car loan refinance, auto loan refinance each >1000 Easy; home refinance >1000 Medium; head "refinance calculator" and "mortgage refinance calculator" Hard (skipped); refinance break even >100 Easy (fold in).

## Competitors opened live 2026-12-09
- calculator.net refinance (inputs read from the page): known as remaining balance OR original loan amount (+ original term years/months), monthly payment, current rate; new term, new rate, points, costs and fees, cash-out amount. Side-by-side current vs new.
- NerdWallet mortgage refinance: balance type (remaining or original), balance, payment, rate; new term, rate, points, fees, cash-out. Result: payment +/-, lifetime cost +/-, break-even period; table current / new / difference (amount, term, payment, rate, total interest, total payments, upfront fees).
- NerdWallet auto loan refinance: remaining balance, payment, rate; new term (years), new rate. Table loan amount, term, payment, rate, total interest, total payments. No fees, no break-even, no payoff amount.
- Omnicalculator mortgage refinance (the cash-out URL redirects here): original amount, currency, due date, term, rate, compounding; new due date, term, rate, compounding, points %, costs, cash in/out. Summary table + break-even date. No chart seen.
- mortgagecalculator.org auto refinance: balance, payment, rate; refi APR, months. Output: new payment, reduction, total interest both, interest saved. Local rate table (live feed, we cannot match).
- SoFi auto refinance: text/lender marketplace page; calculator widget not readable; pros/cons, cosigner removal, equity.
- LendingTree auto refinance: balance, payment, rate, refinance amount, new term 1-7 years, new rate; outputs new payment, remaining months, total interest, savings.
- LendingTree cash-out: home value, mortgage balance, cash-out amount, term (30/15), rate; advanced taxes, insurance, HOA, PMI; steps: max LTV x value - balance.
- Lower cash-out: home value, balance, target LTV (80% default), new rate, current P&I, term. Outputs cash available (closing costs NOT netted out, they say so), new loan, new P&I, change vs current P&I.
- NerdWallet cash-out: widget not readable (page text only: 80% LTV rule, HELOC alternatives).
- Bankrate: human check, not opened (not bypassed). Credit Karma, Clark, Navy Federal, Dupaco, Credible, Zillow: seen only as search results.

## What every one of them lacks
- No chart of the two loans over time, no visual of where the money goes.
- Auto pages ignore fees, payoff amount (interest accrued), the car's value vs loan, and break-even; none shows the new payoff date.
- Cash-out pages ignore closing costs (Lower says so) and show no true cost of the cash (extra interest on the whole balance at the new rate vs the old rate).
- None compares cash-out against a HELOC / home equity loan side by side on the same numbers.

## Proposed pages (SEO: separate intent, separate page each)
1. `/auto-loan-refinance-calculator/` (also targets car refinance, car loan refinance, auto refinance).
2. `/cash-out-refinance-calculator/` (also home refinance / refinance break even as sections; mortgage refinance head stays unbuilt).

### Match every competitor input/output
Auto: remaining balance, payment, rate (or original amount, rate, term, start to work out balance and payment), new rate, new term (months or years), fees, cash in (pay down) / extra cash out; outputs new payment, change, total interest both, interest saved, total payments, months left, new payoff date, break-even.
Cash-out: home value, balance, current payment/rate/remaining term, target LTV (80% default, chips conventional 80 / FHA 85 / VA 100 as stated limits, sources to read), cash wanted or "maximum", new rate, new term, points, closing costs (% or amount), taxes/insurance/HOA/PMI optional; outputs max cash, cash after costs, new loan, new P&I, change vs current, total interest, break-even, side-by-side table.

### Visual differentiator
A two-line balance chart (current loan vs new loan over time) with the crossover and the break-even month marked, plus a "where the money goes" bar (interest, fees, principal) per loan.

### Functional differentiators
- Auto: payoff amount on a date (interest accrued), fees rolled into the loan or paid cash, the car value line (negative equity warning), "shortest term that keeps your payment" and "rate needed to save X" solver, ladder of new rates/terms (click a row).
- Cash-out: cash AFTER closing costs, true cost of the cash (interest on the old balance at the new rate vs the cash itself), compare against a second mortgage / home equity loan with the same cash (user types its rate), maximum cash by LTV rule, what a lower rate would do.

## Gaps and risks
- LTV limits per program (FHA / VA / conventional) need the primary source read before any number is stated (HUD, VA, Fannie Mae). Not read yet: build waits.
- Live rate tables, lender marketplaces, Bankrate: dropped unless he objects.
- Needs his "Approve all" (or per-item answers) before any code.

## Approval
He answered "i approve all" on 2026-12-09: every differentiator and every listed drop approved. Build order: auto loan refinance first, then cash-out refinance. Read the LTV limits (Fannie Mae / HUD / VA) from primary sources before stating any.

## Build (2026-12-09)
Approval "i approve all" recorded at the start of the build. Competitor URLs reopened live 2026-12-09: NerdWallet auto (shows loan term in months, e.g. 44 vs 48), mortgagecalculator.org auto, LendingTree auto, calculator.net, Omnicalculator mortgage refinance, LendingTree cash-out, Lower cash-out. NerdWallet mortgage refinance dropped from the parity list (calculator URL not confirmed). LTV program limits (conventional / FHA / VA) NOT built in: primary sources not read; LendingTree pages even disagree on VA (90 vs 100), so only the typed limit is used (80 default, labelled common).
