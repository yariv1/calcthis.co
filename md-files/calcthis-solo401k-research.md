# Solo 401(k) calculator research (2026-12-27) — roadmap §13e, Ahrefs "solo 401k" >1000 Easy (his earlier screenshots; no exact volume stored)

## Sources READ (2026-12-27)
- IRS Pub 560 (2025) opened live: Deduction Worksheet for Self-Employed (steps 1-21), Rate Table / Rate Worksheet (plan rate r -> r/(1+r); 25% -> 0.200000), step 6 = compensation limit x plan rate, step 12 = half of (net earnings - deferrals), contribution deadline = due date of the return plus extensions, one-participant plan Form 5500-EZ (more than $250,000 at year end; final-year filing), Roth deferrals included in step 9, step 20 subtracts Roth to get the deductible amount.
- IRS "One-participant 401(k) plans" page: employee deferral up to 100% of compensation up to the limit; employer up to 25% of compensation, self-employed use the special computation (net earnings after half SE tax and own contributions); deferral limit is per person across all plans; no nondiscrimination testing without employees.
- Limits already read 2026-12-07 (Notice 2025-67 / 2026-66 in `calcthis-401k-research.md`): deferral 24,500 / 25,500 (2026 / 2027), catch-up 50+ 8,000 / 8,500, 60-63 11,250 / 11,750, 415(c) 72,000 / 75,000, compensation 360,000 / 375,000, Roth catch-up wage threshold 150,000 (2026).
- NOT read: S-corp / C-corp 25% base wording in Pub 560 chapter 4 (competitors use W-2 wages), partnership details beyond Pub 560 step 1 (K-1 box 14 code A), after-tax / mega backdoor plan rules (IRC 402A, plan document), loan rules (IRC 72(p)), Form 5500-EZ penalty. Unread = that part stays out or is labelled "from competitors".

## Competitors opened LIVE (2026-12-27), all computing the same Pub 560 maths
1. fedratecalc.com/solo-401k-calculator (strongest): tax year 2026 | 2027; business type sole prop / S or C corp W-2; net profit (loss allowed); age at year end; elective deferrals already made to other plans; shows SE tax, half SE tax, net earnings, employee deferral, employer contribution, total before catch-up, catch-up, total; limits table 2026 vs 2027 with IRS quotes. ANCHOR profit 100,000, age <50, 2026: SE tax 14,129.55, half 7,065, net earnings 92,935, employer 18,587, total 43,087.
2. freefincalc.net/solo-401k-calculator: 2026 | 2027; sole prop | S-corp; net income; age; federal bracket chips (10-37%) -> total, employee, employer, est. federal tax savings, effective net cost; "vs SEP IRA" line; limits by age table; Copy results, Share, PDF; 14 FAQs (loan, Form 5500, mega backdoor, Roth, deadline, other job plan).
3. coastfirecalculator.io/solo-401k-calculator: sole prop | S/C corp; net profit; age; deferred to other plans; W-2 wages from a job; output employee / employer / net earnings / binding limit; full Pub 560 worksheet steps table; limits 2026 vs 2025. ANCHOR profit 150,000, age <50, 2026: net earnings 139,403, employer 27,881, total 52,381.
4. taxstra.com (CPA firm): sole prop | S-corp; net income; age; already deferred at day job; marginal rate 22-37%; total + federal tax saved; Schedule SE steps; same anchor 150,000 -> 52,381, tax saved at 32% = 16,762. Lead-gen (book a call).
5. bestsolo401k.com: year 2026 | 2027; sole prop | S/C corp; age; net profit; employee, employer, total, SE tax deduction, earned income; Copy link; deadlines (elect by Dec 31, deposit by filing deadline). Affiliate links.
6. irafinancial.com: age, income, entity (corporation | partnership | sole proprietorship), plan year 2026 | 2025, PDF summary; provider lead-gen.
7. Carry solo 401(k) (opened 2026-12-07): tax year, entity (sole prop / S corp / C corp), net SE income, age, tax bracket, contribution type traditional / Roth / mixed -> employee, catch-up, employer, total, tax savings; stale years.
- Bankrate blocked (not bypassed); Fidelity, Schwab not opened.

## Parity list (every input / output the competitors show)
Inputs: tax year 2026 / 2027 (+2025); business type sole prop / S or C corp / partnership; net profit (or W-2 wages); age at year end; deferrals already made to other plans; W-2 wages from a job; marginal tax bracket; contribution type traditional / Roth / mixed.
Outputs: total max, employee deferral, catch-up (50+, 60-63), employer contribution, net earnings, SE tax and half, binding limit, tax saved / net cost, limits table by age, 2026 vs 2027 table, worksheet steps, deadlines, Copy / Share / PDF, FAQ (SEP IRA compare, loans, Form 5500-EZ, mega backdoor Roth, employees rule, other job's 401(k)).

## Gaps nobody covers (our differentiators)
VISUAL
- A contribution ladder bar: employee deferral + catch-up + employer piece drawn to scale against the overall limit, with the binding limit marked ("your profit is the limit" / "the deferral cap" / "the 415(c) cap"). Competitors show numbers only.
- A "profit vs contribution" curve from 0 to 400,000 of profit: where the deferral alone fills your profit, where the employer 20% takes over, where the 72,000 cap is reached, with a dot at the user's profit. Nobody draws it.
FUNCTIONAL
- Reverse mode: "I want to put in X" -> profit needed, and "what profit reaches the maximum" (nobody has it).
- Tax saved at the real tax brackets of the user (reuse `CalcThis.itEngine` / `seEngine`: filing status, state) with and without the contribution, instead of a typed marginal-rate guess; also shows that SE tax is NOT reduced (freefincalc only says it in the FAQ).
- Roth vs traditional split of the employee part (mixed), tax saved now vs Roth tax-free; mandatory-Roth catch-up check for S-corp owners above the wage threshold (nobody computes it).
- Solo 401(k) vs SEP IRA side by side in dollars at the user's profit (freefincalc one line only).
- S-corp salary what-if table: employer part and total at several salaries (Taxstra mentions the trade-off, no table).
- Spouse as second participant (doubles the room), other-job deferrals and W-2 wages (SS wage base effect on SE tax) in one place.
- After-tax room left up to the overall limit (mega backdoor Roth space) shown as "only if your plan allows".
- Deadlines table with dates for the chosen year, 5500-EZ flag when the balance passes 250,000 (typed balance).
- Optional growth: what the yearly maximum grows to at a return (reuse `CalcThis.k4Engine` growth maths or `fvEngine`).

## Proposed page `/solo-401k-calculator/` (Money & Finance, after college savings)
Default view: business type (sole prop / partner | S or C corp owner), net profit or W-2 wages, age, year (2026 default, 2027, 2025). Result: total you can put in, split employee / catch-up / employer, "limited by" line, ladder bar, tip sentence.
Go advanced: deferrals made elsewhere, W-2 job wages, filing status + state for real tax saved, Roth share, spouse in the plan, S-corp salary table, SEP IRA compare, growth, reverse goal, plan balance for 5500-EZ.
Gates as usual (fixture, oracle independent of the engine, parity, text, sidebyside, run, viewed, final, preflight).
Drops needing his sign-off: Copy link / Share / PDF (competitors have Copy / PDF; we keep Copy result, drop Share + PDF as on earlier pages), provider lead-gen and affiliate links, "book a call", name field, currency picker (US-only product), loan calculator for solo plans (no source read).
Risks: our `/self-employment-tax-calculator/` and `/401k-calculator/` overlap on the maths; duplicate-content check must stay under 12%; one intent = one page (solo 401(k) maximum contribution) is separate from the employee 401(k) growth page.
Not verified yet: S-corp 25% base wording, after-tax/mega backdoor rules, loans, Bankrate / Fidelity.
