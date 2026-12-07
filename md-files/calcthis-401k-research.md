# 401k calculator research (2026-12-07) — roadmap §13e #5, Ahrefs >100K Medium

## Sources READ (2026-12-07)
- IRS Notice 2025-67 (2026 limits) and Notice 2026-66 (2027 limits), PDFs downloaded and read: 
  - Deferral limit 402(g): 2025 $23,500 | 2026 $24,500 | 2027 $25,500.
  - Catch-up 50+: 2025 $7,500 | 2026 $8,000 | 2027 $8,500. Age 60-63: 2025 $11,250 | 2026 $11,250 | 2027 $11,750.
  - Total annual additions 415(c) (employee deferral without catch-up + match + employer): 2025 $70,000 | 2026 $72,000 | 2027 $75,000 (page: $80,000 / $83,250 with catch-up in 2026).
  - Compensation limit 401(a)(17): 2025 $350,000 | 2026 $360,000 | 2027 $375,000.
  - Roth catch-up wage threshold (prior-year FICA wages above it = catch-up must be Roth): applies from 2026, $150,000 for 2026 (from $145,000 prior-year base), $155,000 for 2027.
  - HCE threshold 414(q): 2027 $170,000 (2026 $160,000).
- IRS "401(k) and profit-sharing plan contribution limits" page (2026 figures, aggregate across plans, catch-up only if plan allows, plan may set lower limit).
- IRS IR-2025-111, search result for final Roth catch-up regulations (T.D. 10033, IRB 2025-40): not opened in full.
- NOT read: Pub 560 solo 401(k) formula (20% of net earnings after half SE tax), vesting rules (IRC 411), early withdrawal 10% penalty exceptions (Pub 575 / 590-B), RMD age 73/75 tables (SECURE 2.0). Needed before those parts are built; otherwise leave out.

## Competitors opened live (2026-12-07)
- calculator.net/401k-calculator.html: THREE tools. (1) Main: current age, annual salary, current balance, contribution % of salary, employer match % + match limit %, retirement age, life expectancy, salary increase, return, inflation; IRS limit applied (hideirslimit=0). Output: balance at retirement (and in today's purchasing power), employee / match / returns split, stacked chart by age, schedule table, withdrawals three ways (fixed purchasing power monthly, fixed amount monthly, fixed amount yearly) until life expectancy. (2) Early withdrawal costs: amount, federal / state / local rate, employed Yes/No, disability, other exemptions -> amount received after 10% penalty and taxes. (3) Maximize employer match: age, salary, match 1 + limit, match 2 + limit -> contribution % window to get the full match without hitting the IRS limit. Text: 2026 limits, vesting, hardship, RMD, Roth 401(k), solo 401(k).
  ANCHOR: age 30, salary 75,000, balance 35,000, 10%, match 50% up to 3%, retire 65, life 85, raise 3%, return 6%, inflation 3% = $1,711,800 at 65 ($608,345 today), employee 488,466, match 68,020, returns 1,155,315; withdrawals $9,494 / month rising 3%, $12,264 / month fixed, $149,243 / year fixed.
- Omnicalculator /finance/401k (updated Sep 2026): salary, current age, retirement age, current balance, contribution rate, employer match + limit, return; currency (21); advanced: salary growth, contribution timing, compounding; payout phase: years in retirement, income tax, withdrawal frequency (5), return in retirement, timing, inflation. Modes: "how much can I withdraw" / "how long will my balance last". Output: monthly 401(k) contribution, balance at first withdrawal, withdrawal after tax, totals, number of withdrawals, last withdrawal date. No chart.
- NerdWallet /retirement/calculators/401k-calculator: current age, annual income, starting balance, monthly contribution ($ or % of income, shows % of income), employer match + limit, retirement age, return, total fees (%). Assumes 2% income growth. Output: balance at retirement + stacked chart (contributions / match / returns). Text lists 2026 and 2027 IRS limits (matches the IRS notices above).
- Carry solo 401(k) calculator: tax year, business type (sole prop / S corp / C corp), net SE income, age, tax bracket, contribution type (traditional / Roth / mixed). Output: employee deferral, catch-up, employer limit (20% of net SE income or 25% of W-2 wages), total, tax savings. Only 2024/2025 in the tool (stale: we can be current).
- Bankrate: bot wall, not bypassed. AARP / Fidelity not opened.

## Gap versus competitors (what none does)
- Nobody caps the contribution by the IRS limit AND shows how close you are, nobody shows 2027, nobody handles the 60-63 higher catch-up or the new mandatory-Roth catch-up for high earners.
- Nobody shows the money you lose by contributing below the match ("free money left on the table" per year and over a career).
- Nobody puts traditional vs Roth side by side in the same tool.
- NerdWallet / Omni show no per-year table with the IRS limit; calculator.net's schedule has no limit marker.

## Proposed page (one hub, `/401k-calculator/`)
Inputs (match or exceed all): age, salary, balance, contribution % OR $ per paycheck/month (toggle), employer match % + limit % (+ second tier under Go advanced), retirement age, life expectancy, salary growth, return, inflation, total fees %. Go advanced: tax year 2025 / 2026 / 2027, contribution timing, compounding, vesting, Roth vs traditional (current and retirement tax rate), second match tier, retirement-phase return, withdrawals (fixed amount / fixed purchasing power / 4% rule / "how long will it last"), early withdrawal costs (amount, rates, exceptions), employer profit sharing %.
Visual: stacked growth chart (you / employer / returns) with the today's-money line, the IRS-limit meter (your contribution vs limit for the year and age, with 50+ and 60-63 steps), "match left on the table" bar.
Functional: match maximiser (percentage to reach the full match; what you lose per year at your current %), goal solver (contribution needed for a target monthly income), traditional vs Roth side by side, per-year table that flags the year the limit binds, withdrawal choices at retirement.
Drops needing his sign-off: currency picker (401(k) is a US-only product; ROI and Future Value dropped it already), Omni's 21 currencies, compounding frequencies other than monthly/yearly (if unread), early withdrawal tool details beyond tax + 10% (exceptions list needs Pub 575, unread).
SEPARATE PAGE: solo 401(k) calculator (>1000 Easy, own intent: maximum contribution by business type and net earnings, reuse self-employment engine). Build after the hub (needs Pub 560 read).
Not verified: Bankrate, Fidelity, AARP unopened; vesting / RMD / penalty rules unread.
