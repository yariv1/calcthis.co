# Mortgage payoff calculator research (2026-12-26, awaiting approval)

Ahrefs (roadmap 13b D3 / 13e #17): mortgage payoff calculator >10K Medium; early mortgage payoff, ramsey, with extra payments all Hard >1000.
SERP 2026-12-26 (web search): calculator.net, NerdWallet (early-mortgage-payoff), Ramsey, Omnicalculator, Inch Calculator, Experian, AARP, Citi, HSH (goal-date, extra needed), Cal HFA, Schwab, MoneyGeek, Credible, PNC, Lower, plus many banks. One intent: how much sooner and how much interest saved with extra payments.

## Competitors opened live 2026-12-26
- calculator.net/mortgage-payoff-calculator: (a) original amount, original term, rate, remaining term; (b) unpaid balance, monthly payment, rate. Options: payback altogether, extra per month / per year / one time, biweekly, normal. Outputs: payoff time, time saved, interest saved, original vs with-payoff table, balance chart, amortization table. Text: prepayment penalties (FHA/VA none), opportunity cost vs investing, refinance to shorter term.
- omnicalculator.com/finance/mortgage-payoff: amount, rate, term (yrs/mos), capitalization (monthly US/UK, semi-annual Canada), start day; extra: frequency (monthly, bi-weekly, accelerated bi-weekly, weekly, accelerated weekly), amount, from day; one-time extra + day; 21 currencies. Outputs: payoff date, payment, number of payments, term, total interest, total payment, graph original vs accelerated, table monthly/yearly, share.
- ramseysolutions.com/real-estate/mortgage-payoff-calculator: original loan (or "use current balance"), first payment date, term, rate -> monthly payment; then extra amount, frequency (dropdown, options not read), start date. Balance chart to payoff year ("Beat December 2049"), total principal+interest. Ads/leads (EveryDollar, agents, Churchill).
- nerdwallet.com/mortgages/calculators/early-mortgage-payoff: mortgage amount, balance, years from now to be paid off -> extra principal per month needed, interest saved. Text: 1/12 rule, savings account 13th payment, biweekly, refinance (widget outputs not run).
- Not opened: bankrate (human check, not bypassed). 404 URLs: mortgagecalculator.org guess, nerdwallet guess (real URL found via search). Not opened: Experian, AARP, Citi, HSH, MoneyGeek, Inch (from search summaries only).

Anchors (calculator.net, run live in the page default): 400,000, 30y, 6%, 25 years left: balance 372,217.43, payment 2,398.20, +500/month: 17y3m, interest saved 122,306. Balance form: 207,677.36 interest, +500 -> 113,122.63, 14y4m. Our loan payoff page already equals the second.

## Overlap
`/loan-payoff-calculator/` already does balance+payment+rate, extra monthly/yearly/lump, every two weeks, target month, payoff amount on a date, penalty, month grid, chart. A mortgage page of the same maths fails the 12% duplicate check and cannibalises. Mortgage-specific things we do not do yet are what justify a separate page (SEO: the mortgage head term is a distinct intent from "loan payoff", competitors all have separate pages).

## Differentiators (proposed, not built)
Visual: (1) "Your mortgage as a house bar": principal left, interest left, PMI/escrow separately, with the original vs new payoff dates on one timeline; (2) dated markers on the balance chart: PMI ends (80% / 78%), halfway point, payoff.
Functional (none of the competitors read has them):
1. PMI end date with extra payments: balance reaches 80% (request) and 78% (automatic) of original value earlier; shows the monthly PMI saved. Source read: CFPB ask-cfpb PMI page (reviewed 2026-08-28): 80% request, 78% automatic, midpoint rule, written request, good payment history, no junior liens, original value = lower of price or appraisal. FHA/VA differ (page says so).
2. Full payment (PITI) view: taxes, insurance, HOA, PMI kept apart from principal+interest, so "pay off date" is not distorted; note that extra must be marked "principal" (NerdWallet/search note on escrow, primary source still to read).
3. Goal date: extra needed per month to finish by a year (HSH/NerdWallet have it; we match and show interest saved table).
4. Recast alternative: lump sum kept as payment cut vs shorter term (needs a primary source on recast rules: still to read before build).
5. Pay extra vs invest it: break-even return (the user's rate vs entered return), clearly labelled assumption.
6. Refinance to shorter term vs extra payments side by side (links to our refinance pages).
7. Biweekly shown as real 26 half payments and as 1/12 extra (both anchored to NerdWallet/calculator.net).

## Parity list (to map into parity json at build)
original+term+rate+remaining, or balance+payment+rate; extra monthly/yearly/one time with start date; biweekly, accelerated biweekly, weekly, accelerated weekly (Omni); semi-annual compounding (Omni, Canada); currency picker; payback altogether; original vs new table; payoff date; term saved; interest saved; chart; amortization table monthly/yearly; first payment date (Ramsey); share; goal years -> extra needed (NerdWallet).

## Proposed drops (need his sign-off)
Ramsey lead forms / app links; Omni "share result" and 21-currency list (our picker covers); calculator.net save-calculation.

## Still to read before build
Recast rules (primary); escrow and extra principal handling; FHA MIP end rules (page will only say FHA/VA differ); Homeowners Protection Act text (CFPB page read).

## Titles (draft)
"Mortgage Payoff Calculator: Pay Off Early, Drop PMI" (49).

## Dated items to tell him once
Florida surtaxes expire 2026-12-31 and refresh not done; California 2026 tax tables due late December; 2027 IRS figures need refresh.
