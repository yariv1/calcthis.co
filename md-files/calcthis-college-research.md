# College savings calculator: research (2026-12-27)

Target: `/college-savings-calculator/` (Ahrefs: college savings calculator >1000 Medium, roadmap §13e "later"). Overlap: no existing page. Future value / compound interest pages cover generic growth; this page's intent is "how much will college cost and how much must I save". One intent = one page.

## Competitors opened LIVE 2026-12-27

1. **calculator.net College Cost Calculator** (opened, run). Inputs: today's annual cost (own number or pick an average: private 67,610, in-state public 32,030, out-of-state public 52,470, 2-year public 22,000), cost increase rate (5%), years of college (4), percent of costs from savings (35), savings balance now, return rate, tax rate on return ("0% for 529"), college starts in N years. Outputs: total college cost (future and in today's money), equivalent monthly saving, freshman-year cost vs now, savings amount needed (future and today's money), amount needed in freshman year. Run: 32,030, 5%, 4 y, 35%, balance 0, 5% return, 25% tax, 3 y => total 159,814; today's money 135,226; needs 55,935; "642 per month for 7 years". No chart.
2. **Saving for College (savingforcollege.com) 529 College Savings Calculator** (opened). Inputs: child's age, household income (for average aid), years of college, type of college, scholarships and grants (own or average), cost increase % a year, current savings, monthly contribution, rate of return, slider "percent of cost covered" (solves the savings needed). Outputs: total cost in the start year, projected 529 savings, grants, college saving gap, percent covered, how to save tab, state 529 plan listing with ratings (affiliate), PDF download. Sample: age 1, in-state public, total 217,532, savings 101,376, grants 48,471, gap 67,685.
3. **Omnicalculator 529 Calculator** (opened). Inputs: current age, age at start of school, number of school years (0-12, so K-12 too), current annual cost, cost inflation, initial investment, annual investment return, custom number of years; currency picker (21 currencies); share result. Outputs: required monthly contribution. Long text on 529 types, qualified expenses, K-12 $10,000 (stale), Roth rollover.
4. **The College Investor 529 Plan and College Savings Calculator** (opened). Inputs: child's age (0-18), current savings, monthly contribution, rate of return (default 7%). Output: future value only. Text: 85% of first-year students get aid; saved range 37,000 to 245,000.
5. **Schwab College Savings Estimator** (opened, dialog + form read). Inputs: several children (tabs), name, state of residence, grade, specific school name (college database), cost lines Personal expenses / Books / Room and board (tick boxes), tuition inflation 4.87% (hypothetical), future cost, savings goal slider (percent of future cost), current savings, monthly contribution, rate of return (presets or custom), Generate Report. Results behind the report button, not read.
6. **Fidelity** college savings calculator: opens in a separate window / needs login for a saved plan; only the tools page was read (calculator, 529 plan comparison, 529 state tax deduction calculator). Not driven.
7. **Bankrate** college savings calculator: blocked by a bot challenge (405 Human Verification), not bypassed. Not read. Stated in the report.

## Primary sources READ

- College Board, Trends in College Pricing and Student Aid 2026 (PDF read, Table CP-1, Figure CP-1, Table CP-2): 2026-27 average budgets: public two-year in-district 22,000 (tuition 4,210 + housing and food 11,260 + books, transport, other 6,530); public four-year in-state 32,030 (12,290 + 14,430 + 5,310); public four-year out-of-state 52,470 (32,730 + 14,430 + 5,310); private nonprofit four-year 67,610 (46,350 + 16,570 + 4,690). 2025-26 tuition + housing: 14,960 / 25,840 / 45,520 / 60,630 (in-state / out-of-state / private; two-year 14,960), 2026-27: 15,470 / 26,720 / 47,160 / 62,920 => one-year published increases 3.4% (public 4-year in-state), 3.6% (out-of-state), 3.8% (private), 3.4% (two-year). Real (inflation-adjusted) published tuition has been flat to falling for a decade, so nominal growth is about inflation. Net tuition after grants: in-state public 1,920 (2026-27 est.), private 17,280.
- 26 U.S.C. 529 (Cornell LII text, includes Pub. L. 119-21 notes): K-12 tuition up to 20,000 a year (was 10,000); Roth rollover: account kept 15 years, only contributions older than 5 years, direct trustee-to-trustee, aggregate 35,000 per beneficiary, limited by the annual Roth IRA limit; five-year ratable election for excess over the annual exclusion; student loans 10,000 lifetime limit.
- IRS Pub. 970 (2025): non-qualified distributions: earnings are income plus a 10% additional tax (exceptions: death, disability, scholarship, etc.); Roth rollover conditions confirmed.
- IRS gift tax FAQ (updated December 2026): annual exclusion 19,000 (2026), 20,000 (2027), per donee, each spouse separately.
- NOT read: state 529 tax deductions (about 30 states), plan fees, FAFSA / Student Aid Index treatment, Pell. Not built.

## Parity map (every competitor input / output -> CalcThis)

| Competitor feature | CalcThis |
|---|---|
| Today's yearly cost, own number or averages (calc.net, SFC types, Schwab cost lines) | School type chips: public in-state, public out-of-state, private, two-year (College Board 2026-27 totals) or "My own yearly cost"; split into tuition / housing and food / books, transport, other with tick boxes (Schwab) in advanced |
| Years of college (calc.net, SFC, Omni) | Years of college 1-8, default 4 (2 for two-year) |
| Cost increase rate (calc.net 5%, Schwab 4.87%, SFC, Omni) | Cost growth default = College Board one-year change of the chosen school type (3.4% to 3.8%), editable, chips 3 / 4 / 5%; both competitor rates shown as chips so the user can compare |
| Child's age / start in N years (all) | Child's age (0-17) with "college starts at 18" or "starts in N years" |
| Current savings (all) | Current savings |
| Monthly contribution (SFC, Schwab, Omni, College Investor) | Monthly contribution, or solved |
| Rate of return (all) | Return a year (chips 4 / 6 / 7), 7% College Investor default shown |
| Percent covered slider (SFC, Schwab) | "I want savings to cover N%" chips 25 / 50 / 75 / 100 + own; solves the monthly amount; also shows percent covered by the typed contribution |
| Tax rate on return (calc.net) | Account type: 529 (tax-free) or taxable account with tax rate; side by side result |
| Scholarships and grants (SFC) | Grants and scholarships per year, typed (SFC uses income-based averages I cannot source; dropped with sign-off) |
| Today's money (calc.net) | Every amount shown in future dollars AND today's dollars |
| Several children (Schwab) | Up to 3 children, each own age, school type, savings and contribution, plus a family total (advanced) |
| K-12 years (Omni 0-12 school years) | NOT built (college intent; K-12 is another keyword; 20,000 K-12 limit mentioned in text) |
| Currency picker (Omni) | Dropped: College Board figures are US dollars (his earlier signed-off currency drops apply) |
| Share link, PDF download, saved plan (SFC, Omni, Fidelity) | Dropped |
| State 529 plan list, ratings, enroll buttons (SFC, Schwab) | Dropped (affiliate listings, not a calculation) |
| Specific school name database (Schwab) | Dropped (needs a college price database; link to each college's net price calculator in the text) |
| State tax deduction calculator (Fidelity, SFC separate tool) | Dropped (about 30 state rules, none read) |
| Household income -> average aid (SFC) | Dropped (no readable source for the aid averages) |
| Student-loan cost of the gap | Built (see functional differentiator) |

## Differentiators (neither exists at any competitor checked)

VISUAL: a two-part timeline of the money, to scale: the balance climbing from today to the first college day, then draining year by year as each year's bill is paid, with the yearly cost bars next to it and a marker on the year the money runs out (or the leftover at graduation). Competitors show numbers only (calc.net, College Investor, Omni) or a percent bar (SFC, Schwab).

FUNCTIONAL:
1. "Do the numbers really work?" The money is checked year by year, not as one lump: contributions stop when college starts (or continue, advanced), the account keeps earning while it is drawn down, and the page says which year the balance first fails and the shortfall that year (calc.net and SFC compare one future total with one future balance).
2. Three answers at once: the monthly amount for 100 / 75 / 50 / 25 % and the amount the typed contribution covers.
3. 529 vs taxable account side by side (tax drag in dollars) with the typed tax rate.
4. The gap as a loan: monthly payment and total paid if the gap is borrowed at a typed rate (reuse the loan engine).
5. Gift-tax check: yearly contribution above the 19,000 (2026) annual exclusion is flagged, five-year election 95,000 explained (IRS).
6. Leftover money: if savings exceed the bill, says what a Roth IRA rollover could take (15 years, 35,000 cap, IRS) and the 10% additional tax on non-qualified earnings.
7. Today's dollars shown everywhere, so 160,000 in 2043 is understood.

## Page plan

Page class `p-col` (body `p-bmr p-cc p-col`), ids `col*`, engine `CalcThis.colEngine`, block `COLLEGE`. Inputs default view: child's age, type of school (chips), current savings, monthly contribution, return. Go advanced: years, own yearly cost, cost lines, growth, grants, "cover N%" target, account type + tax rate, contributions continue in college, gap loan rate, extra children, today's money toggle. Result: headline (percent covered, gap), timeline chart, year table, monthly needed table, 529 vs taxable, gap as loan, gift-tax and rollover notes.
Title idea: "College Savings Calculator: How Much to Save by Age" (check <= 60 chars).

## Dated / unverified

- College Board figures are 2026-27 sector averages, not one school. 2027 gift exclusion 20,000. Yearly refresh each autumn (College Board Trends, IRS annual exclusion).
- calc.net anchor (160k total, 55,935 needed) uses a method for "monthly saving for 7 years" and "today's money" I have not reverse-engineered; at build time I match what its method states or say the page differs.
- Not verified: Bankrate, Fidelity and Schwab results, state tax rules, FAFSA.
