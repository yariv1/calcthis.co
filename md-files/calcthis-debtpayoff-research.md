# Debt payoff calculator research (2026-12-31)

Ahrefs: debt payoff calculator = Hard head (his chosen mix, HANDOFF). Page: `/debt-payoff-calculator/`, Money & Finance.

## Overlap decision (SEO first)
Credit card payoff page (v380) already has several cards, avalanche / snowball / custom, promo, transfer, consolidation. Loan payoff / car loan / mortgage payoff are single loans. Debt payoff = the head keyword for MIXED debts (cards + car + student + personal + medical in one plan). Separate page, own intent, cross-linked both ways; page text and inputs focus on mixed types, fixed-payment loans and the order question. dup-check must stay under 12% vs credit card payoff.

## Competitors opened live 2026-12-31
- omnicalculator.com/finance/debt-payoff (read in full): 2 to 6 debts (balance, rate, payment); aim = minimum / snowball / avalanche / consolidate with new payment / consolidate with new term; currency picker (21); outputs weighted-average APR, monthly payment, payoff term, total payable, total interest vs minimum, difference column; repayment schedule table; share result, reload, clear.
- calculator.net/debt-payoff-calculator.html (read): up to 6 debts shown (more via "Show more"), name, balance, payment, rate; extra per month, per year, one-time at month N; "fixed total payment" Yes / No (freed payments roll over or not); avalanche only (says snowball is not used); text on consolidation, counseling, settlement, bankruptcy.
- ramseysolutions.com/debt/debt-calculator (text read; widget not drivable): debt type picker fills a national average rate when the rate is unknown; name; balance; minimum; optional household income; optional extra per month; snowball only; debt-free date. Argument: snowball = quick wins, behaviour beats math.
- Earlier opened (credit card research 2026-12-07): ajdesigner debt payoff (snowball and avalanche side by side, interest saved, order, chart), experian, creditcards.com, magnifymoney.
- NOT readable: nerdwallet (404 on guessed URL), unbury.me (site not found), bankrate (human check, not bypassed).

## Parity list (all to be matched or beaten)
Inputs: name, balance, rate, minimum payment per debt; any number of debts (they stop at 6 / 20); debt type; extra per month; extra per year; one-time extra in month N; fixed total payment yes/no; income (optional); currency picker; example button.
Strategies: minimum only, snowball, avalanche, both side by side, consolidation by new payment or by new term.
Outputs: debt-free date, payoff term, total interest, total paid, weighted-average APR, difference vs minimum, payoff order with month each debt ends, per-debt interest, repayment schedule, share / reload / clear.
Not matched without his sign-off: share link, embed, cite, "rate unknown -> national average by type" (needs a source I have read).

## Differentiators
Visual: stacked balance chart, one coloured band per debt, shrinking over time, dot where each debt ends, with the snowball and avalanche paths overlaid as two lines. (Credit card page draws a road map of bars per card; this is a different picture.)
Functional:
1. "Cost of motivation": snowball vs avalanche in one line: extra interest in money and months, AND the month of the first win in each (answers the Ramsey argument with numbers, none of the pages read shows it).
2. Custom order with up / down (not only the two fixed orders), plus a hybrid result row.
3. Fixed-payment loans (car, student, personal) with a known end date, so freed payments roll over correctly; promo / 0% months per debt.
4. "What would it take": extra needed to be debt-free by a chosen date, and months saved per +50 / +100 a month table.
5. Monthly-budget mode: type the total you can pay, extra is worked out as budget minus minimums; warning when the budget is below minimums.
6. Consolidation check on the same page (new rate, fee, term): saves or costs, as Omnicalculator but with the fee.

Default view: debt rows + "How much can you pay a month in total?" + result with both orders. Advanced: one-offs, yearly extra, custom order, promo, consolidation, goal date.

Engine: reuse the card engine's month loop for the order logic; fixed-payment loans use the loan payment logic. Model stated on page: interest = balance x APR / 12, payment at month end.

## Sources to read before page text
CFPB Debt action plan and Reducing debt worksheet (already read for the credit card page). No new figures needed beyond that; no national average rates unless a Fed G.19 table is read.

## Drops needing sign-off
Share link, embed, cite, national average rate by debt type, income-based budgeting app link.

Status: approved ("Approve all", 2026-12-31) and BUILT, not deployed. Engine CalcThis.dbEngine (block DEBT, ids db*, css p-db), source md-files/db-block.js + db-splice.js, generator gen-debtpayoff-page.js, parity md-files/qa/mk-db-parity.js. Build decisions: chart shows the plan bands plus a dashed minimums-only line (snowball/avalanche are compared in a table, not as two overlaid lines); income box and debt-type average rates dropped with the Approve all quote; weighted average rate added after reopening Omnicalculator. Gates: run PASS (242 oracle runs), viewed 12/12, final 90/34/38, audit-silent ok, preflight dup 7.9% vs credit card payoff.
