# RMD calculator research (2027-01-01)

Page: `/rmd-calculator/` (slug to confirm), Money & Finance, LAST of his mix. Status: APPROVED ("Approve all", 2027-01-01); BUILT, all gates pass, waiting for his preview and "Deploy".

## Sources READ 2027-01-01
- irs.gov Retirement topics RMDs: age 73; IRA first RMD due April 1 of the year after the year you reach the age; later ones by Dec 31; workplace plan (401k, 403b, profit sharing) = later of the age year or retirement (not for 5% owners: competitor text only); balance at end of the prior year / distribution period; Uniform Lifetime Table default, Table II when the sole beneficiary is a spouse more than 10 years younger, Table I for beneficiaries; Roth IRAs no lifetime RMD, Roth 401k no lifetime RMD (same page); penalty 25% of the shortfall, 10% if fixed within 2 years (Form 5329); taking the first RMD by Dec 31 of the age year avoids two RMDs in one year.
- IRS Pub 590-B (2025) Appendix B: Table III Uniform Lifetime read in full (72 = 27.4 ... 100 = 6.4 ... 120+ = 2.0); Table I single life (age 0-120+) and Table II joint life (ages 20-120 grid) present on the page. QCD exclusion $108,000 (2025) (2026 figure also stated in the 2026 worked example: re-read before build).
- IRS RMD FAQs: 10-year rule for beneficiaries, exceptions (spouse, minor child, disabled or chronically ill, not more than 10 years younger).
- Age 75 for people born 1960 or later: found only through a search summary of the final regulations (T.D., section 1.401(a)(9)-2) and calculator.net text. NOT yet read in the primary text. Birth year 1959 is flagged ambiguous in that footnote. MUST read the Federal Register / IRB 2024-33 text before the build.
- NOT read: Table I beneficiary rules details beyond the FAQ, aggregation rules (IRA yes, 403b yes, 401k no), QCD 2027 limit, Roth 401k rule after 2024 in full text.

## Competitors opened LIVE 2027-01-01
- calculator.net/rmd-calculator.html: year of birth, year of RMD (2025-2028), balance at 12/31 of prior year, spouse primary beneficiary yes/no + spouse birth year, optional return rate. Output: RMD for the year, distribution period, formula line, chart of balance and RMD by age, table by year to age 120 (age, period, RMD, end balance). Anchor: born 1952, 300,000, RMD year 2027 -> 24.6, 12,195.12; 5% return: 2028 12,776.58 ... 2072 369.15. Text: age 73 to 75 "in 2033", first RMD April 1 delay. No multiple accounts, no tax, no QCD, no inherited.
- omnicalculator.com/finance/rmd: spouse >10 years younger yes/no, age 70-115, life factor (shown), balance, 21 currencies, share. Text OUTDATED (age 72, 50% penalty, CARES Act 2020): a visible gap to beat.
- schwab.com/ira/ira-calculators/rmd: date of birth, balance 12/31, spouse primary beneficiary + spouse DOB; RMD this year; link to 10-year projection and a separate inherited IRA RMD calculator; FAQ list (penalty, aggregation, QCD, 10-year rule). Outputs not re-driven.
- NOT opened: Bankrate (bot check, not bypassed), SmartAsset (guessed URL 404), Fidelity, Vanguard, Investor.gov, NerdWallet.

## Parity list
Inputs: birth year or date, RMD year, prior year-end balance, spouse sole beneficiary + spouse birth, return rate, multi-year table to 120, chart, inherited IRA calculator (Schwab), currency (Omni).
Outputs: RMD, distribution period, formula, yearly table, balance chart, first-RMD deadline explanation, penalty.

## Proposal
Visual: balance vs yearly RMD chart with the RMD as a share of the balance line (percent rising from 3.6% at 73 to 50% at 120), plus a "deadline ribbon" showing the first-RMD date and the two-RMDs-in-one-year trap.
Functional (no opened competitor has all):
1. Several accounts in one view (IRAs added together, each 403(b) separate, each 401(k) separate, with the aggregation rule stated from Pub 590-B once read), total RMD and where you may take it from.
2. Delay first RMD to April 1 vs take it in the age year: both years' RMD and the extra taxable income, with your typed tax rate and a bracket-free "extra income" figure.
3. Tax on the RMD (typed rate or filing status via the income tax engine), QCD that reduces the taxable part (limit read), and the amount left after tax.
4. Penalty check: amount missed -> 25% / 10% excise tax.
5. Age rules handled by birth year: 73 for 1951-1959, 75 for 1960+, shown with the date of the first RMD (1959 flagged until read).
6. Inherited IRA: 10-year rule and yearly Table I for eligible designated beneficiaries (as a later mode, only if sources read).
7. What-if: return rate, yearly withdrawals above the RMD, when the account runs out, inflation (today's money) for the table.
Default view short: birth year, balance, spouse yes/no -> RMD this year + first deadline + table. Advanced: accounts list, tax, QCD, return, inherited.

## Dated / caveats
Yearly: QCD limit and Pub 590-B refresh. Florida surtaxes expire 2026-12-31, CA 2026 CalEITC tables due late December (other pages).
