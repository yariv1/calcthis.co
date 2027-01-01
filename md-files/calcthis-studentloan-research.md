# Student loan payoff calculator research (2027-01-01)

Page: `/student-loan-payoff-calculator/`, Money & Finance. His chosen mix (HANDOFF). Status: REPORT GIVEN, waiting for "Approve all". Not built.

## Overlap decision (SEO first)
Loan payoff (v381), debt payoff (v403) and amortization exist. Student loans have their own intent and features none of them has: several loans at different rates, in-school interest, grace period and capitalization, federal plans (Tiered Standard, RAP, IBR), refinance check, forgiveness / discharge date. Own page, cross-link to loan payoff, debt payoff, amortization, DTI. Title idea "Student Loan Payoff Calculator: Extra Payments, RAP and Refinance" (<= 60 chars to check).

## Competitors opened LIVE 2027-01-01
- calculator.net/student-loan-calculator.html: three tools. (1) Simple: any three of balance / remaining term (years) / rate / monthly payment, result repayment, total interest, total payments, principal vs interest pie. (2) Repayment: balance, monthly payment, rate, options "Payoff altogether", "Repayment with extra payments" (per month, per year, one time), "Normal repayment"; shows new payoff time, months saved, interest saved, both schedules side by side. (3) Projection for students: years to graduate, loan per year, current balance, loan term, grace period (months), rate, "pay interest during school?" yes/no; shows repayment, amount borrowed, balance after graduation, balance after grace, total interest. No fees. Anchor: balance 40,000 example repayment 526.96 / borrowed 40,000 / after graduation 44,263.99 / after grace 45,790.44 / interest 23,234.95 (inputs read from page results, inputs not all visible: re-drive before build).
- omnicalculator.com/finance/student-loan: balance, remaining term (yrs/mos), rate, monthly payment (any three solve the fourth), 21 currencies, share result. Text explains in-school, grace, payback periods, daily interest accrual. No extra payments, no chart.
- studentloanplanner.com/student-loan-payoff-calculator: balance owed, current monthly payment, rate, extra payment amount with frequency (monthly, quarterly, yearly, one-time), refinance yes/no with new rate. Message "Your monthly payment is too small" (negative amortization). Assumes one weighted average rate (rounded UP to the nearest 1/8 %, example 5.71428% -> 5.75%). Page examples: 75,000 at 6%, 833/month, extra 167, refinance to 4.5% at 1,000 -> 88 months, interest 13,229. Paid-ahead warning for IDR/PSLF. Lender ads.
- ramseysolutions.com/debt/student-loan-payoff-calculator: loan balance, rate, monthly income, debt snowball framing; example 38,883 at 6.53%, 350 vs 550 a month, debt-free date. Works for federal, private, Parent PLUS. EveryDollar ads. Inputs not all read (form hidden).
- smartasset.com/student-loans/student-loan-calculator: several loans (Add a loan), each loan amount / rate / term / monthly prepayment, total monthly payment, lifetime cost, balance over time chart by loan, refinance hint line, lender ads.
- NOT opened: nerdwallet (404 on the guessed URL), studentaid.gov Repayment Calculator (tool needs sign-in / loading), Bankrate, SoFi, Undebt.it.
- Google results seen: Ramsey, studentaid.gov repayment calculator, Student Loan Planner, calculator.net, NerdWallet, SmartAsset, ECU, SoFi, CBBC.

## Sources READ (studentaid.gov, last updated Oct 30 2026; OBBBA)
- Repayment plans page: Tiered Standard Plan for loans disbursed on or after 1 Jul 2026 (default plan; 10-25 years by amount), Standard, Graduated, Extended (> 30,000), IDR plans IBR / RAP / ICR / PAYE; one new loan on or after 1 Jul 2026 removes access to IBR, ICR, PAYE; ICR and PAYE eliminated no later than 1 Jul 2028.
- IDR page: RAP payment = 1% to 10% of AGI / 12 minus 50 a month per dependent, 30 years; IBR 10% of discretionary income (first borrowed after 1 Jul 2014, 20 years) or 15% (before, 25 years); ICR 20%, 25 years; PAYE 10%, 20 years. Discharge may be taxable (except PSLF).
- Definitions page: RAP base payment by AGI (<= 10,000: 120 a year; 10,001-20,000 1%; to 100,000 at 1% steps up to 9%; above 100,000 10%), minimum 10 a month, minus 50 per dependent; interest subsidy (unpaid interest never grows the balance while payments are on time and in full); matching principal payment up to 50 a month; 360 qualifying payments to discharge; Tiered Standard Plan max term by balance (< 25,000: 10 y; 25,000-49,999: 15 y; 50,000-99,999: 20 y; >= 100,000: 25 y), minimum payment 50 a month; parent PLUS only Tiered Standard.
- NOT read: federal interest rates for 2026-27, origination fees, IBR discretionary income definition (150% of poverty line, current guideline), exact RAP spouse rule. Those must be typed by the user or read before the build.

## Parity list (match or beat all)
Inputs: balance, rate, term or remaining term (years/months), monthly payment (solve any of four), extra payment per month / per year / one-time / quarterly, refinance rate, multiple loans with own balance / rate / payment, in-school years, yearly borrowing, grace months, interest paid during school yes/no, current balance, loan term at graduation, monthly income (Ramsey), currency.
Outputs: payment, payoff date and time, months and interest saved, total interest and total paid, principal vs interest split, balance after graduation and after grace, balance chart, schedule, refinance savings, negative amortization warning.

## Differentiators (proposal)
Visual: balance-over-time chart per loan stacked (each loan a layer) with two lines, minimum-only vs your plan, the payoff dates marked and the year the balance first drops below what you borrowed; for a student, a "borrowing timeline" showing school years, grace, repayment with the balance climbing from unpaid interest and the amount capitalized marked.
Functional (none of the opened pages has all):
1. Several loans in one view with order of extra payments (highest rate first / smallest balance first / own), weighted average rate shown.
2. Student phase: borrow each year, in school, grace, interest paid or added to the balance (capitalization), balance at first payment, then payoff with extras, in one flow (calculator.net splits these in two tools).
3. Federal plan comparison from the sources read: Tiered Standard vs RAP (income and dependents typed) vs extra payment plan; RAP payment, minimum 10, subsidy and 50 matching principal, discharge after 30 years and a taxable-discharge note. Income-driven tables are only what studentaid.gov states; rates typed by the user.
4. Refinance check with typed new rate, fee and term, with a warning that refinancing federal loans gives up federal plans, PSLF and RAP (stated in sources read: PSLF qualifies only under IDR/RAP; to be sourced again before text).
5. "What would it take": extra per month to be done by a typed date, and what 25/50/100/200 a month more changes (same table style as debt payoff).
6. Interest accrued per day and the interest in the next payment (daily simple interest as Omni describes).
Default view stays short: balance, rate, monthly payment (or term), extra, result and the chart. Advanced: loans list, student phase, plans, refinance.

## Dated / caveats
- Federal rules changed 1 Jul 2026 (OBBBA); page carries "rules as of" date; re-check at each refresh. Court orders on professional degree list do not affect the maths.
- Rates and fees are typed by the user (no invented defaults unless read from studentaid.gov before the build).
