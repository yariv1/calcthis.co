# Credit card payoff calculator research (2026-12-07)

Ahrefs (his screenshots 2026-12-03, roadmap §13b D1 / §13e #8): credit card payoff calculator >10K Medium; multiple cards Medium >100; snowball Medium >100; with extra payments Easy <100; with amortization Medium >100.

ONE page: `/credit-card-payoff-calculator/`, Money & Finance. One card and many cards are the same intent: one row by default, "Add card" for more. (calculator.net splits them into two pages.)

## Competitors opened live 2026-12-07
- calculator.net/credit-card-calculator.html (one card): balance, rate; pay a certain amount a month, or Interest + 1% of balance / 2% / 3% / 4% / 5% (these fill the payment box), or pay off within years + months. Outputs: time or payment needed, total interest, principal/interest donut, balance + interest graph. Text: interest methods (average daily, previous, adjusted balance), cash advances, balance transfers, card types.
- calculator.net/credit-card-payoff-calculator.html (many cards): monthly budget; rows of name, balance, minimum payment, rate (6, more up to 20). Avalanche only (snowball in text). Outputs: months, total paid, interest, donut, per-card payoff length, interest, total, month-by-month payment steps.
- omnicalculator.com/finance/credit-card-payoff: balance, APR, monthly payment, time, total paid (solves between them); currency picker (21); share, embed, cite.
- omnicalculator.com/finance/debt-payoff: 2 to 6 debts (balance, rate, payment), an aim selector. Only the top of the page was read.
- experian.com credit card payoff calculator: balance, APR, payment (estimated minimum fills in), Add card; debt-free month and year, number of payments, interest, total, principal/interest pie, payment schedule tab.
- creditcards.com/calculators/payoff: balance, APR, issuer (American Express, Chase, Citi, Other), monthly payment; states it uses 3% or $25, whichever is greater, as the minimum; balance transfer card recommendations. Results were not produced by my scripted typing: outputs NOT seen. Reopen and type by hand before the parity file.
- ajdesigner.com/debt-payoff-calculator: name, balance, APR, minimum per debt, total budget, load example, add debt; snowball AND avalanche side by side, interest saved, payoff order with months, balance chart of both, copy, share.
- magnifymoney.com snowball-avalanche: card balance, APR, minimum, add card, download payoff plan. Results not run.
- ramseysolutions.com credit card payoff: page text says balance, rate, minimum per card, debt-free date, snowball, extra monthly payment. The tool itself did not render: not counted for parity.
- NOT opened: bankrate.com (human check, not bypassed); nerdwallet.com and calculatorsoup.com (guessed URLs returned 404).

Anchors (calculator.net, read live):
- 8,000 at 18%, 200 a month: 62 months, interest 4,308.61.
- 8,000 at 18%, off in 24 months: 399.39 a month, interest 1,585.43.
- Cards 4,600/min 100/18.99; 3,900/90/19.99; 6,000/120/15.99; budget 500: 38 months, interest 4,471.24, total 18,971.20. Order: card 2 (month 16), card 1 (28), card 3 (38).
Recomputed 2026-12-07 in node with a monthly rate of APR/12:
- 24-month case: 399.39 and 1,585.43, exact match.
- 200 a month: 62 months matches; a month-by-month run gives interest 4,308.98 (4,308.95 rounding to cents each month). Their 4,308.61 equals the fractional month count (61.5431) x 200 - 8,000. We use the month-by-month figure and the oracle must not copy theirs.
- Three cards: 38 months, total 18,971.20 and the payoff months match; interest is 4,471.20 (total - balances); their page says 4,471.24, which does not add up with their own total.

## Parity list (all to be matched)
Per card: name, balance, APR, minimum payment (typed or from a formula). Pay: fixed amount; interest + 1%; 2/3/4/5% of balance; percent with a floor (3% or 25); target time in years and months; monthly budget across cards; extra payment. Strategy: avalanche, snowball, both compared. Outputs: debt-free month and year, number of payments, time, needed payment, total interest, total paid, principal/interest share, balance and interest chart, per-card payoff month / interest / total / payment steps, payoff order, interest saved between methods, month-by-month schedule, copy. Currency picker. Example button.

## Differentiators
Visual:
1. Payoff road map: one bar per card on a shared month line, showing when each card gets the spare money and when it reaches zero. None of the pages read draws this.
2. Balance chart of three paths: minimums only, your plan, the other method.

Functional:
1. 0% or low promo rate per card with months left and the rate after. None of the pages read takes one in the calculator.
2. Balance transfer check: new rate, promo months, fee %: saves or costs, and the payment that clears it inside the promo.
3. Minimum-payment trap against the 3-year payment: what minimums alone cost and what 36 months takes (the two figures US statements must show, 12 CFR 1026.7(b)(12)).
4. Shrinking minimum per card (formula follows the balance), with freed money rolled over in both methods. Warning when a payment does not cover the month's interest, naming the smallest payment that does.
5. Custom order (drag-free up/down), one-off extra payments by month, new spending per month.

Default view: card rows, "How much can you pay a month?" (or "Pay it off in"). Promo, transfer, new spending, one-offs, custom order behind Go advanced. Currency picker top-right, always visible.

Engine: new `CARD-ENGINE`; `loanEngine.pmt` for the target-time payment.

Model, to be stated on the page: interest = balance x APR / 12 each month, no grace period, payment at month end, no fees. Real statements use daily balances, so they differ.

## Sources
Read 2026-12-07 (through a fetch subagent; reread before writing page text):
- 12 CFR 1026 Appendix M1 (law.cornell.edu): assumptions for statement estimates (no grace period, no new credit, same APRs, monthly or daily periodic rate allowed); 36-month payment; example minimum "2 percent ... or $20", an example only.
- 12 CFR 1026.7(b)(12): minimum payment warning and 36-month disclosures.
- 12 CFR 1026.53: amount above the minimum goes to the highest-APR balance first on one card; deferred interest exception in the last two cycles.
- CFPB ask-51 (interest often daily on average daily balance; grace period) and ask-53 (a balance transfer fee is allowed on a 0% offer).
- Snowball / highest-rate: seen only in search results for CFPB "Reducing debt worksheet" and "Debt action plan tool" PDFs. READ them before writing.
- No official minimum payment formula exists in what was read: the user types the card's own, presets are labelled as examples.

## Overlap check
Loan and amortization pages are fixed-payment loans; the later loan payoff page (#9) must stay off cards. dup-check under 12%.

## Drops (need his sign-off)
Share link, embed, cite, PDF / CSV download of the plan; issuer picker (creditcards.com; no issuer formula verified); card recommendations / offers.

Title idea: "Credit Card Payoff Calculator: One Card or Several" (50 characters).

## Build decisions (2026-12-08)
Approval: "Approve all" then "Yes" to: build everything including embed, share link, CSV + Print, cite and the issuer picker for companies whose formula is verified; skip card offers.

### Issuer minimum payment formulas (agreements READ with pdftotext 2026-12-08)
- Chase, one cardmember agreement on the CFPB database (file "Amazon Visa Signature Agreement", copyright 2026): past due + plan payments + larger of $40 (or total owed if less) or 1% of new balance + interest + late fees. https://files.consumerfinance.gov/a/assets/credit-card-agreements/pdf/chase-bank-usa_Amazon%20Visa%20Signature%20Agreement.pdf
- Citi Diamond Preferred agreement: greater of $41 (balance if less) or 1% of balance (rounded to nearest dollar) + interest + late fee; never more than the balance. https://www.citi.com/CRD/PDF/CMA/cardAgreement/CMA_PID257_DiamPref.pdf
- Citi Simplicity agreement: same with $20, no late fee. https://www.citi.com/CRD/PDF/CMA/cardAgreement/CMA_SimplicityADA-3.pdf
- American Express Blue Cash Everyday, as of 09/30/2026: highest of interest + 1% of balance (excluding interest), 2% of balance, $40; never more than the balance. Their example: 2,900 balance, 29.57 interest -> 58.27. https://www.americanexpress.com/content/dam/amex/en-us/company/legal/cardmember-agreements/public-site-2026-q3-pdf-cmas/cps-lending/blue-cash-everyday-09-30-2026.pdf
- Other cards of the same issuer differ: the picker names the exact card agreement, never "all Chase cards".
CFPB PDFs read: Debt action plan (smallest debt first / highest rate first) and Reducing debt worksheet (highest interest rate method, snowball method).


## Added after the build (2026-12-08)
- The research missed the consolidation loan check on omnicalculator debt payoff; found at the side-by-side step and built.
- creditcards.com outputs seen; it has a payment slider, this page has a typed box, fill buttons and a pay-more table.
- State: all gates pass (run, viewed 12/12, final, parity, preflight). Not committed, not deployed.
