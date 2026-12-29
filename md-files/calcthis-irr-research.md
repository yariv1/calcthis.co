# IRR calculator: research (2026-12-28)

Ahrefs (his numbers): `irr calculator` >1000 Easy. Intent: a rate from a list of cash flows. Existing pages: `/net-present-value-calculator/` already outputs every IRR, MIRR, payback (rows in years / quarters / months, no dates), `/roi-calculator/` (money-weighted yearly rate with added payments), `/cagr-calculator/` (two values). No page is ranked for "irr calculator" yet; one intent = one page, cross-linked, text written separately (duplicate check limit 12%).

## Competitors opened LIVE 2026-12-28
1. **calculator.net** (irr-calculator.html): two tools. Fixed cash flow: initial investment, holding years + months, ending balance, deposit or withdraw amount, frequency (annually, semiannually, quarterly, monthly, semimonthly, biweekly, weekly), at beginning or end of each period. Irregular: initial investment + Year 1-8, "Show more input fields". Text only, no chart.
2. **omnicalculator.com** (internal-rate-of-return): initial investment, up to 30 yearly cash flows (rows appear as you type), currency list per field, example, share result, reload, clear; IRR vs MIRR explainer. No chart.
3. **inchcalculator.com** (irr-calculator): initial investment + Year 1-5; outputs IRR, ROI, net cash flow; share, embed; worked example (two projects at 12% hurdle). No chart.
4. **gigacalculator.com** (irr-calculator): initial investment, "how many years" (max 25), per-year flows; outputs IRR, gross return, net cash flow; share, embed; links XIRR and NPV. Text shows an NPV-vs-rate figure in the article only.
5. **dqydj.com** (irr-calculator and xirr-calculator): rows of period + amount (negative in, positive out), periodic IRR; XIRR: date + amount rows, annualised; Excel =IRR / =XIRR how-to; default example 26.079% (IRR) and 18.21% (XIRR).
6. **snowball-analytics.com** (investment/irr): measure IRR | XIRR | MIRR; frequency yearly / quarterly / monthly; flows at end or beginning of period; initial investment; rows with amount, repeat x N, +/- button; add a cash flow, paste a list; discount rate for NPV; outputs IRR (yearly), NPV at your rate, MIRR, net cash flow, total returned, time covered, NPV profile, step-by-step table, multiple-IRR warning; CSV, copy link, print. Closest competitor.

Not opened (search snippets only, do not cite): thecalculatorsite, accuratecalculators, pelcro, godigit, vedantu, coefficient.

## Every competitor input / output to match
Inputs: initial investment; cash flows by year (8 / 5 / 25 / 30 rows, grows as typed); quarterly and monthly periods; flows at start or end of period; exact dates (XIRR); fixed recurring deposit or withdrawal with 7 frequencies; holding time in years + months; ending balance; paste a column; repeat a flow N times; sign flip button; discount rate for NPV; MIRR rates; currency.
Outputs: IRR (periodic and yearly); gross return / ROI; net cash flow; total returned; time covered; NPV at your rate; MIRR; NPV profile curve; multiple-IRR warning; step table; CSV, copy link, print, share, embed, example.

## Differentiators (nobody checked has them)
- **Visual:** "the account at your IRR": a chart of the balance if your money earned exactly the IRR each period (investment grows, each payout is taken out, ends at zero), with the real cash flows as bars below the line. It shows what IRR means; no competitor draws it (Snowball draws only the NPV profile).
- **Functional:** (1) one page for three entry styles: list by period, exact dates (XIRR), or start value + regular deposits + end value (calculator.net's fixed mode); (2) "what would it take": final payout needed for a target IRR, and IRR if the exit comes N periods earlier or later or the payout is 10-30% lower (small table); (3) IRR beside the simple average return and multiple of money, each explained; (4) every IRR when several exist, plus MIRR; (5) hurdle-rate verdict in words; (6) paste from Excel with automatic sign handling.

## Dropped (needs his quoted sign-off)
Share link, embed, per-field currency lists (use ONE currency picker), saved results, CSV, print: say in the report; ask.

## Sources still to read before the build
Excel IRR / XIRR documentation (Microsoft) for the 365-day convention and guess behaviour; the oracle will be an independent bisection on NPV.

## Not verified
Competitor numbers were read from page text, not typed into their forms (only Snowball's own example 18.03% and DQYDJ's 26.079% / 18.21% are anchors to reproduce).
