# FERS retirement calculator research (2026-12-27) — roadmap §13e #19 second of three

Ahrefs: `fers retirement calculator` >1000 Easy (one page, one intent).

## Sources READ live 2026-12-27 (opm.gov)
- Computation: basic annuity = high-3 x years of service x 1.0%; 1.1% if age 62 or older at separation with 20+ years. Special provision (air traffic controllers, firefighters, law enforcement, Capitol/Supreme Court police, nuclear couriers): 1.7% of high-3 x first 20 years + 1.0% x years over 20. Service for computation drops fractional months. Survivor: 50% survivor costs 10% of the annuity, 25% costs 5%. MRA+10: 5/12 of 1% per full month under 62 (5% a year), not applied with 30 years or with 20 years and annuity starting at 60+; postponing the start reduces or removes the cut. High-3 = highest average basic pay over 3 consecutive years (no overtime or bonuses).
- Eligibility: MRA table by birth year (55 before 1948 ... 56 for 1953-1964 ... 57 for 1970+). Immediate: 62/5, 60/20, MRA/30, MRA/10. Early (involuntary / reorganization): 50/20 or any age/25. Deferred: 5 years, benefit at 62, MRA/30, MRA/10. Disability: 18 months any age.
- Annuity supplement: paid when retiring on an unreduced immediate annuity (MRA+30, 60/20) before 62; not for MRA+10, deferred or disability; ends at 62 or when Social Security eligibility would start; = estimated full-career (40 years) Social Security x FERS years / 40; earnings test $1 per $2 over the Social Security exempt amount; no COLA.
- COLA (OPM page, Dec 2026): FERS COLA 2.6% from Dec 1 2026 (CSRS 3.6%); if CPI change exceeds 3%, FERS = CSRS minus 1 point; none until age 62 except disability/survivor/special provisions; proration table by month annuity began.
- Ballpark Estimator page (OPM): voluntary rules only, no MRA+10, no special categories, planning tool not an annuity estimate.
NOT read: sick leave credit page (2,087 hours = 1 year, ~174 hours = 1 month is from competitors only), exact 2027 Social Security earnings-test exempt amount ($25,560 is a competitor's figure), the 2% FERS COLA band for inflation 2-3%, TSP rules.

## Competitors opened LIVE 2026-12-27
- fedtools.com: high-3, birth date, SSA at 62, timing by date or target age, years of service (start date or total, current + future), advanced: retirement scenario (immediate / MRA+10 reduced or postponed / deferred), survivor none/25%/50%, sick leave hours, military deposit, estimate-my-SSA, planner (birth, SCD, planned date, high-3, SSA) giving eligibility verdict + 3 dates side by side. Outputs: annual + monthly pension, multiplier, % of high-3 replaced, survivor and early reductions, service credit incl. sick leave, MRA, supplement, share, free workbook (email).
- fedpayscale.org: birth year, high-3, age at retirement (years + months), service (years + months), sick leave hours, survivor none/partial/full, SSA at 62. Outputs: annual + monthly, eligibility rule, MRA, multiplier, service counted, early reduction, supplement, print, COLA text.
- fedratecalc.com: birth date, service start, planned date, high-3 (+ 3-year helper), military deposit years + months, sick leave, survivor, special category tickbox (1.7%), SSA at 62, expected earnings after retirement. Outputs: type of retirement, gross + net annual and monthly, step-by-step computation, survivor's monthly amount, supplement + earnings-test effect + end date, MRA / 60 / 62 comparison table, earliest dates you qualify, COLA note.
- OPM Federal Ballpark Estimator: planning tool with TSP; interactive wizard not driven (multi-step form).

## Parity list (every input / output must map)
birth date, service start (or years), planned retirement date or age, high-3, sick leave hours, survivor none/25%/50%, SSA at 62, military deposit, special-category 1.7%, retirement scenario (immediate / MRA+10 / postponed / deferred), earnings after retirement; outputs annual + monthly, % of high-3, multiplier, retirement type, reductions, supplement and end date, earnings test, comparison MRA / 60 / 62, earliest dates, step-by-step, survivor amount, COLA note, print.

## Proposed build
Default: birth date, date you started (or years of service), planned retirement date, high-3, sick leave hours, survivor choice, SSA at 62 (optional, for the supplement). Result: monthly and annual annuity, which retirement type you qualify for in plain words, reductions, % of high-3.
Visual differentiator: a lifeline from age 50 to 70 marking MRA, 60, 62 and your date, the supplement window shaded, the age-62 COLA start and the 1.1% jump; bars of annuity for each possible retirement date.
Functional differentiators (none of the three has all): "what one more year does" table (annuity, supplement, reduction per extra year, the +0.1% jump at 62/20), postpone-the-start slider for MRA+10 showing the cut falling to zero, income replacement against your high-3 including supplement and typed SSA/TSP amounts, annuity over time with COLA from 62 using a typed inflation, survivor election in dollars to the spouse and the cost over 20 years, earnings test on supplement.
Go advanced: military deposit, special category 1.7%, earnings after retirement, inflation for COLA, TSP balance and typed withdrawal rate (no return assumptions).
Dropped unless he objects: disability, phased retirement, CSRS / CSRS-Offset / transferred, SSA estimate by us (user types it), share link, workbook, email gate.
Overlap check: none of our pages (income tax, 401k) overlap; dup limit 12%.
