# California tax bracket calculator: research (session #43, 2026-12-26)

Ahrefs (his): california tax bracket calculator >100 searches, Easy. Report only; nothing built.

## Primary source READ
- FTB 2026 California Tax Rate Schedules (https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf, text read 2026-12-26). Schedules X/Y/Z equal the figures already in calcthis-incometax-sources.md (single tops 11456, 27157, 42861, 59498, 75197, 384109, 460927, 768213; joint 22912...1536426; head 22927...1044771). Cumulative tax at each bracket start printed (single: 114.56, 428.58, 1056.74, 2054.96, 3310.88, 32039.70, 39951.95, 74675.27). Used only above 100,000 taxable income (below: Tax Table, a few dollars apart).
- 1% mental health services tax over 1,000,000 taxable income (FTB, already in sources).
- Standard deduction 2026 5,900 / 11,800 and exemption credit 158 / 316 (FTB Tax News Oct 2026, already in sources).

## Competitors opened LIVE 2026-12-26
- SmartAsset California: income, location, status (4), standard/itemized, 401(k), IRA, credits, dependents, pre-tax. Outputs federal, FICA, state, local, take-home, marginal/effective. Bracket table (4 statuses, 2026) below the tool. Matches FTB.
- TaxBracketCalc.com California: gross income, 4 statuses, standard/itemized, salary chips; bracket-by-bracket table (taxable in bracket, rate, tax), effective, marginal, after-tax, CA vs federal comparison, formula, example. **Uses wrong figures** (standard deduction 5,540, brackets tops 10,412...): not FTB 2026.
- brackets.tax California 2026: income types (employment, capital gains, dividends, self-employment, other), federal + state stacked bracket chart/table, marginal curve on income, 13.3% shown as a separate bracket.
- NerdWallet federal tax calculator: federal only, effective + marginal. No California.
- Not readable: tax-brackets.org (bot challenge, not bypassed), Google (429), Treasury/NitTools (404).

## Overlap with our own page
`/income-tax-calculator/california/` already has: full 540 return, schedules single + joint, worked example, credits. The bracket page must be a different intent: "which bracket am I in, how much is taxed at each rate". Prose must not repeat the schedule paragraphs (duplicate gate 12%).

## Proposed page (one recommendation)
`/california-tax-bracket-calculator/` (own intent, one page).
Inputs (match every competitor field): income type (Gross pay | Taxable income), amount, filing status (single, joint, separate, head), standard deduction or own itemized, tick for dependents/age is NOT needed (credits shown as note). Year 2026 | 2025 toggle.
Outputs (match): tax by bracket table, total CA tax, effective rate, marginal rate, after-tax income, per month.
- Visual differentiator: a staircase bar of the user's income filled bracket by bracket, each slice labelled with rate and tax paid, marker at the marginal bracket. No competitor draws the user's own income in the bracket.
- Functional differentiators: (1) "Room left in this bracket" and the income at which the next rate starts; (2) "What an extra $1,000 / a raise really nets" (marginal rate applied, with 1% tax over 1M); (3) all four filing statuses side by side; (4) 2025 vs 2026 change in dollars; (5) bracket from taxable income (skips deduction) because the FTB form asks taxable income.
- Not duplicating federal: page may add a federal bracket line as in brackets.tax only if he wants; recommended NO (federal brackets belong to the income tax page, avoids overlap).
Dropped vs competitors (needs his sign-off): federal + FICA + local take-home (SmartAsset), other income types (brackets.tax), share link. All are covered by the existing income tax page, linked from this one.

## Dated items (one line for him)
Florida sales tax county surtaxes expire 2026-12-31 (refresh not done); CA 2026 CalEITC / young child credit tables due late December for the income tax page; 2027 IRS figures need a yearly refresh.
