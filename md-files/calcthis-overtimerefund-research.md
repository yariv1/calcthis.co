# Overtime tax refund calculator (#16) — research, 2026-12-25. APPROVED 2026-12-25 ("approve all + you do not handoff without 100% QA and debug and all error findings fixed!!"); drops: share link, print/PDF, example presets

## Phrases
- overtime tax refund calculator >1000 Easy (his Ahrefs). no tax on overtime calculator >10K Easy (now a secondary target of /overtime-calculator/).
- Searches for both return dedicated deduction calculators (TurboTax is on both) = one intent. A general overtime PAY calculator is a different intent.

## Recommendation
New page `/no-tax-on-overtime-calculator/` (title also says "Overtime Tax Refund"). Retitle /overtime-calculator/ to pay only, keep its short deduction block, link to the new page. One intent = one page. Not checked: GSC queries for the overtime page.

## Competitors opened live (2026-12-25)
- TurboTax (iframe wizard, walked to the result): filing status (single, joint, separate, head), exempt yes/no, W-2 box 14 has premium yes/no, year-end stub time-and-a-half total + double-time total. Output: qualified overtime amount only, no tax saved.
- realtakehomepay.com: by hours (rate, hours/week, weeks, 1.5x|2x) or by W-2/stub (box 1 wages; code TT | total overtime 1.5x | 2x), filing (single, joint, head), children under 17, federal tax withheld. Output: added refund, premium, tax with/without, FICA still owed, W-4 line 1b amount, W-2 box map.
- overtimetaxcalc.com: rate, OT hours/week, weeks, tax year 2025|2026, filing (4), MAGI, pay frequency. Output: OT pay, premium, phaseout reduction, deduction, tax saved; example, share link; scenario tables.
- clockspot.com: filing (single/head, joint), rate, OT hours/week, weeks, MAGI, 3 scenarios. Output: savings, step maths, W-2 code TT amount.
- calculateyogi.com: tax year, rate, hours/week, weeks, total income, filing, pre-tax deductions, state tax rate, 5 examples.
- keepmathcalc.com: filing (2), total income, premium per year or rate + hours + weeks. Output: tax with/without, saved, simple tax bar, print/PDF.
- obbbacalculators.com/overtime: filing (2), rate, annual OT hours, MAGI. Output: deduction, savings, bracket.
- thefinancebuff.com: bot check, not opened.

## Feature plan
Match: three ways in (hours | last pay stub | W-2 box 12 TT), 1.5x and 2x, 4 filing statuses (separate = not eligible), tax year 2025|2026, exempt question, income/MAGI, pre-tax deductions, children, federal withheld, state tax note/rate (advanced), W-2 box map, W-4 line 1b.
Beat (functional): pay stub from any month projected to year end; W-2 code TT checked against the stub figure; two spouses' overtime sharing one 25,000 cap; refund change AND extra take-home per paycheck if the W-4 is updated.
Beat (visual): one overtime hour split into taxed base and deductible half; phase-out line with "you are here"; tax with vs without bar.
Proposed drops: share link, print/PDF, example presets.
Engine: reuse CalcThis.itEngine (federal 2025 + 2026 incl. Schedule 1-A); do not edit the ITAX block.

## Sources
- IRS Q&A FS-2026-01 (opened; marked superseded by FS-2026-13, NOT read yet). Qualified = FLSA-required part above the regular rate.
- IRS Notice 2025-69 (search summary only, read the PDF before building): 2025 stub total at 1.5x / 3, at 2x / 4; premium shown separately may be used as is.
- Cap 12,500 / 25,000 joint; phase-out 100 per 1,000 of MAGI over 150,000 / 300,000; 2025-2028 (26 USC 225, already used on the site).
