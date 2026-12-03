# Roth IRA calculator research (2026-12-03) — roadmap §13e #1, Ahrefs >100K Easy

## Sources READ (2026-12-03)
- IRS IR-2025-111 (https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500), Notice 2025-67: 2026 IRA limit $7,500; catch-up (50+) $1,100 (total $8,600); Roth MAGI phase-out single/HoH $153,000-$168,000; married joint $242,000-$252,000; married separate (lived with spouse) $0-$10,000 (not indexed). 2025: $7,000, $1,000, $150,000-$165,000, $236,000-$246,000. Saver's Credit income limit 2026: $80,500 joint, $60,375 HoH, $40,250 single/MFS.
- NOT yet read (needed before build): Pub 590-A phase-out formula + rounding (reduce in $10 steps, minimum $200), contribution limited to taxable compensation, spousal IRA rule, Pub 590-B (5-year rule, ordering of withdrawals, qualified distributions, penalty exceptions).

## Competitors opened live
- calculator.net: current balance, annual contribution, maximize contributions Yes/No, return %, current age, retirement age, marginal tax rate. Output Roth vs taxable account (balance, principal, interest, tax), chart, yearly table. Text: limits, 5-year rule, pros/cons. No MAGI eligibility, no catch-up automatically shown in tool.
- Omnicalculator (updated Sep 2026): MAGI, currency (21), current age, retirement age, tax filing status (3), income tax rate, return rate. Outputs: max contribution, eligible contribution (phase-out), after-tax eligible contribution, balance at retirement. No chart, no yearly table.
- NerdWallet: URL 404. Bankrate: human-verification wall (not bypassed). Need user screenshot or skip with his sign-off.

## Proposed differentiators
Visual: growth chart split into contributions / growth, with the taxable-account line and a "tax-free at 59½" marker; MAGI phase-out bar showing where the user sits between full and zero.
Functional: eligibility from MAGI + filing status with the exact reduced limit (IRS rule); catch-up at 50; Roth vs traditional side by side at the same take-home cost; inflation-adjusted balance; "what you can withdraw tax-free before 59½" (contributions only) shown beside the balance; goal solver (monthly amount needed for a target balance).
