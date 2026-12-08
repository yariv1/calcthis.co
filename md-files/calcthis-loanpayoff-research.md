# Loan payoff calculator research (2026-12-08, awaiting approval)

Ahrefs (roadmap §13b D2 / §13e #9): loan payoff calculator >10K Medium; car loan payoff and auto loan payoff Easy >1000 each; early loan payoff Medium >1000; home loan payoff Medium >1000; remaining car loan Medium >1000; student loan Hard >1000; mortgage loan payoff Hard >1000.

## Pages (proposed)
1. `/loan-payoff-calculator/`: any loan; also answers "early loan payoff".
2. `/car-loan-payoff-calculator/`: car + auto + remaining car loan (one intent). Easy difficulty, and dedicated car payoff pages came up for the search (Bankrate, The Zebra, Grow Financial, OneAZ).
Not built: student loan page (Hard), mortgage payoff (roadmap #17).

## Overlap with our pages
Loan, auto loan, mortgage and amortization pages start from a NEW loan; each has an extra-payment box. None of their titles targets payoff. The new pages start from the loan someone already has: balance today, payoff date, payoff amount. Dup check under 12%; link both ways.

## Competitors opened live 2026-12-08
- calculator.net/repayment-calculator: balance, rate, compounding (9), pay frequency (8), fixed time (years + months) or fixed installment. Payment, total, interest, principal/interest share, schedule.
- calculator.net/mortgage-payoff-calculator: (a) original amount, original term, rate, remaining term; (b) unpaid balance, monthly payment, rate. Pay altogether, extra monthly / yearly / one time, biweekly, normal. Payoff time, time saved, interest saved, remaining balance, comparison table, chart, schedule, print.
- omnicalculator.com/finance/early-loan-payoff: balance, decreasing payments switch, remaining term, rate, compounding (yearly to monthly), balloon payment, extra monthly; 21 currencies; chart, yearly table, share.
- inchcalculator.com/loan-payoff-calculator: balance, payment, rate ("find rate"). Payoff month, time, interest, total, schedule, share, embed.
- miniwebtool.com/loan-payoff-calculator (car URL redirects here): balance, payment, rate, extra; 4 examples; payoff date, payments, interest, total, pie, yearly bars, balance line, schedule, too-low-payment warning, embed.
- nerdwallet.com/personal-loans/calculators/loan-payoff: balance, rate, payment, extra, +100/+250/+500; interest saved, months sooner, new payment, comparison.
- thezebra.com auto loan payoff: loan amount, rate, term, months left, additional payment. Months cut, interest saved, schedule (from page text; not run).
- growfinancial.org auto payoff: vehicle price and sliders including added monthly amount (from page text; widget not run).
- accuratecalculators.com/loan-payoff-calculator: dated payments, missed and extra payments, rate changes, fees, 14 compounding options, normal / Canadian / Rule of 78s / US Rule, currency and date format, charts, XLSX and DOCX export.
- Not opened: bankrate.com (human check, not bypassed); calculatorsoup.com (guessed URL 404).

Anchors (recomputed in node, month by month, APR/12):
- calculator.net: 230,000 at 6%, 1,500 a month: 292 months, interest 207,677.36; +500: 172 months, 113,122.63. Match.
- calculator.net: 400,000, 30 years, 6%, 25 years left: payment 2,398.20, balance 372,217.43. Match.
- Inch: 5,000 at 4.5%, 250 a month: 21 months; interest 207.24 here, 207.25 there.

## Parity
All of the above inputs and outputs, except the drops below.

## Differentiators
Visual:
1. Month grid: one square for every payment left; squares your extra removes are struck out, with the new last month marked.
2. Balance chart: as now against your plan, saved interest shaded. Car page: car value line against what you owe.

Functional:
1. Payoff amount on a chosen date (balance plus daily interest, plus any penalty), next to the balance.
2. Name the date you want to be done: the extra needed each month. Pay-more table.
3. Prepayment penalty and precomputed-interest check: what early payoff really saves.
4. Same money, two ways: lump sum now against spreading it monthly.
5. Car page: car worth today against the payoff amount (money left over, or still owed).

None of the pages read has 1 as a single chosen-date figure except accuratecalculators' ledger; none showed 3's penalty net, 4 or 5. Recheck at side-by-side.

## Default view and advanced
Default: "I know my balance" (balance, rate, payment) | "I know the original loan" (amount, rate, term, payments made); extra a month. Currency picker top-right.
Go advanced: yearly and one-time extras, every two weeks, payment frequency, compounding, balloon, fixed principal, penalty, precomputed, skipped months, rate change, start date, share link, CSV, print, embed.

## Sources read 2026-12-08
- CFPB ask-205: payoff amount differs from current balance; interest to the payoff day, unpaid fees, possible penalty (mortgage page).
- CFPB ask-841: precomputed against simple interest on auto loans.
- CFPB ask-843: contract and state law decide auto loan prepayment penalties.
- 15 U.S.C. 1615: refund of unearned interest; Rule of 78s not allowed for precomputed loans over 61 months consummated after 1993-09-30.
## Still to read before building
- A source for the Rule of 78 refund formula; if none is found, that option is not built and I ask.
- Day count for daily interest: lenders differ; the page states the one used (365).

## Drops (need sign-off)
Dated transaction ledger with missed-payment dates, escrow / savings schedule types, XLSX and DOCX export, file save (accuratecalculators); vehicle-price sliders (Grow; the auto loan page does that).

Titles: "Loan Payoff Calculator: Payoff Date and Extra Payments" (54); "Car Loan Payoff Calculator: Pay It Off Early" (44).

## Rule of 78 sources (read 2026-12-08, added during the build)
- Code of Virginia 6.2-403 https://law.lis.virginia.gov/vacode/6.2-403/ : rebate = original interest x sum(1..months remaining) / sum(1..term).
- Wisconsin DFI https://dfi.wi.gov/Pages/ConsumerServices/WisconsinConsumerAct/Ruleof78s.aspx : $1,000 financed, $90.44 charge, 12 payments; unearned after 1/2/3/6 payments = $76.53 / $63.77 / $52.18 / $24.35.
- Daily interest on a 365-day year is this page's own assumption (said on the page).
