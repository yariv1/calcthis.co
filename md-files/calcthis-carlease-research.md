# Car lease calculator research (2027-01-01)

Page: `/car-lease-calculator/`, Money & Finance. His chosen mix (HANDOFF). Ahrefs: he chose it; no fresh numbers given.

## Overlap decision (SEO first)
Auto loan calculator (v169) already has price, rate, term, down, trade-in, tax, fees. Lease is a different intent (money factor, residual, mileage, buy-out). Own page, cross-link both ways, the lease page shows "if you bought it instead" using the loan logic. Must stay under 12% duplicate vs auto loan.

## Competitors opened LIVE 2027-01-01
- calculator.net/auto-lease-calculator.html (opened, driven with 50,000 / 36 / MF 0.00208 / 10,000 down / 7% tax / 24,000 residual): inputs auto price, lease term, rate type (Interest rate % or Money factor), rate, down payment, trade-in, sales tax, residual value (dollars); two tabs Total price / Monthly payment (reverse). Outputs: monthly payment 617.99, monthly depreciation 444.44, monthly interest 133.12, monthly tax 40.43, money factor equivalent APR 4.99%, down payment, upfront tax 700, total of 36 payments 22,247.78, total cost to own after lease ends 58,627.78, plus a "if purchased" block (payment, sales tax, upfront, loan amount, interest, total cost). Text: mileage caps 10-15K, overage 5-20 cents, wear and tear, early exit options.
- omnicalculator.com/finance/car-lease (opened, read in full): MSRP, negotiated price, term (months / years), sales tax, residual FACTOR (percent of MSRP), money factor or lease charge, dealer fee, registration fee, down payment, trade-in, other reductions; 21 currencies. Outputs: net capitalized cost, residual value, monthly depreciation, monthly lease fee, payment excl. tax, monthly tax, payment incl. tax; share, reload, clear. Formulas stated: net cap cost, residual = MSRP x residual %, depreciation = (cap - residual) / term, MF = APR / 2400, interest = (cap + residual) x MF, tax = (dep + interest) x rate.
- FTC consumer.ftc.gov/articles/financing-or-leasing-car (read): lease = paying for expected depreciation plus a rent charge, taxes and fees; most standard leases 15,000 miles a year or less; excess mileage fee, excess wear, early termination charge can be substantial; get the out-the-door price in writing; do not look only at the monthly payment; negative equity on a trade-in raises what you finance or lease.
- Google results seen (titles and snippets only, not opened): lease vs buy tools with mileage overage (thecapitalintelligence, profit-owl, praxiscalc, hikcalc, leasemileagecalculator.com). Formula seen in a snippet: overage miles = max(0, actual - allowed) x per-mile fee.
- NOT readable: edmunds (404), nerdwallet (404), leasehackr (404), bankrate (human check, not bypassed), cars.com (403).

## Parity list (match or beat all)
Inputs: price (MSRP and negotiated), term in months or years, rate as APR or money factor, down payment, trade-in, other reductions, sales tax, residual as dollars or percent, dealer fee, registration fee, monthly-payment-to-price reverse mode, currency picker, clear.
Outputs: monthly payment before and after tax, net cap cost, residual value, depreciation part, rent charge part, monthly tax, money factor equivalent APR, upfront tax, total of payments, total cost to own after lease, buy-it-instead comparison, formulas shown, share / reload (share = drop unless he signs).

## Differentiators (proposal)
Visual: "where the lease money goes" bar (depreciation / rent charge / tax / due at signing / fees) PLUS a cumulative-cost chart of lease vs buy month by month, crossover month marked, dot where the buy option's car value overtakes the lease outlay.
Functional (none of the opened pages has these):
1. Mileage: miles a year allowed, miles you expect, per-mile fee -> overage bill at turn-in, and whether the buy-out beats paying the overage.
2. Due at signing built up line by line (first payment, down, acquisition and dealer fees, registration, tax paid upfront vs rolled in; refundable deposit shown apart).
3. "What price for my payment": type the payment you want, get the negotiated price; plus table of payment change for each $1,000 off the price and each +/-0.0005 money factor.
4. Is this quote sane: type the quote (payment, down, term); the page backs out the money factor and APR hidden in it (payment includes tax switch), so a padded quote shows.
5. Lease vs buy with typed loan rate and typed resale value at the end (no invented resale numbers).
Default view stays short: price, term, down, money factor or APR, residual percent, tax, result and the two bars. Advanced: fees, mileage, trade-in, reverse modes, buy comparison.

## Sources still to read before page text
Federal Reserve Regulation M / CFPB lease disclosure rules (what a lease must disclose; gross cap cost, rent charge); money factor x 2400 = APR (read on both competitors, confirm against a primary source). No average money factors or residuals used: user types them.

## Drops needing sign-off
Share link, 21-currency list beyond our one currency picker (picker kept), embed, cite, lender links.

Status (2027-01-01): "Approve all" given (share link, embed, cite dropped). BUILT, not deployed. Engine CalcThis.lsEngine (block LEASE, ids ls*, css p-ls, currency lsCur), source md-files/ls-block.js + ls-splice.js (run after edits), generator gen-carlease-page.js, parity md-files/qa/mk-ls-parity.js. Rate input also accepts the total rent charge. Gates PASS: run (239 oracle runs), viewed 12/12, final 108/64/32, audit-silent ok, preflight (dup 0.8% vs credit card payoff). Not verified: real phone, other browsers, print, clipboard.
