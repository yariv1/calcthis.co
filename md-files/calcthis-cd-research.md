# CD calculator research (2026-12-27) — roadmap §13e #19 first of three

Ahrefs (his, §13e): cd calculator / cd apy calculator >1000 EASY; apy head >10K Hard (not built). One page: `/cd-calculator/`.

## Competitors opened LIVE 2026-12-27
1. **calculator.net/cd-calculator.html** — inputs: initial deposit, interest rate, compound (annually (APY) / semiannually / quarterly / monthly (APR) / continuously), deposit length (years + months), marginal tax rate. Outputs: end balance, total interest, deposit-vs-interest percent bar, accumulation bar chart by year, annual and monthly schedule (year, deposit, interest, ending balance), print. Text: CD definition, taxes on CD gains, early withdrawal, FDIC.
2. **nerdwallet.com/banking/calculators/cd-calculator** — inputs: deposit amount, APY, term length (whole number) + unit months/years. Outputs: total interest, total balance, interest-earned line over months. Plus partner CD offers, glossary, how-to-choose text (early withdrawal fees, longer terms not always higher rates).
3. **omnicalculator.com/finance/cd** — inputs: initial deposit, interest rate, term (yrs / mos / weeks / yrs+mos), compounding (yearly, half-yearly, quarterly, monthly, weekly, daily), currency picker per box. Outputs: final balance, interest earned; share result, reload, clear. Text: what a CD is, how it works, formula.
4. **bankrate.com** — blocked by a human-verification page (not bypassed). Its feature list is UNREAD; sidebyside must say so.

## Sources READ
- FDIC "Understanding Deposit Insurance": insures deposits to at least $250,000 per depositor, per FDIC-insured bank, per ownership category; time deposits such as CDs covered; Treasury bills/bonds not covered.
- CFPB Ask: closing an interest-bearing account before the interest is credited generally forfeits that interest; the account agreement must disclose the policy.
- calculator.net text: CD interest taxable as income unless in a tax-deferred account (competitor claim, labelled as such).
- NOT read: the legal minimum early-withdrawal penalty (so the page takes the penalty as a typed number of months of interest and states bank agreements differ; no legal claim).

## Parity list (every competitor input / output)
Inputs: deposit; rate; compounding (5 on calculator.net, 6 on Omni); term in years + months (calc.net), months or years (NerdWallet), weeks (Omni); marginal tax rate (calc.net); currency (Omni). Outputs: ending balance; interest earned; deposit vs interest bar; yearly chart; annual schedule; monthly schedule; interest-by-month line; share/reload/clear (Omni); print (calc.net); offers (NerdWallet, dropped: ads).

## Proposed build (one page `/cd-calculator/`)
Default view (minimal): deposit, rate typed as **APY** (the number banks advertise) with a one-tap switch to "stated rate (APR)" + compounding, term (number + months/years), result: ending balance, interest earned, maturity date (optional start date), balance chart.
Go advanced: marginal tax rate (after-tax interest), inflation (real value), interest paid out monthly instead of compounding (cash received vs compounded), early withdrawal (month you cash out + penalty in months of interest -> what you actually get, break-even month versus a lower-rate shorter CD), what-if renewal at a new rate, FDIC $250,000 flag, decimals.
Differentiators:
- VISUAL: balance line over the term with the penalty zone shaded and your cash-out marker; "rate ladder" bars comparing the CDs side by side.
- FUNCTIONAL: (a) compare up to 3 CDs of different rate and term on the SAME horizon (shorter CD rolled over at a rate you choose) — no competitor does it; (b) early withdrawal result with break-even; (c) APY ↔ APR both shown; (d) solve for the deposit needed or APY needed for a goal; (e) CD ladder: split a total over rungs (e.g. 1-5 years), blended APY and yearly maturities.
Dropped (needs his sign-off): offers/ads, share link, weeks term (months cover it), per-box currency (one picker top right kept).

## Overlap check
Compound interest page exists (`/compound-interest-calculator/`): CD page framed on APY, fixed term, maturity, penalty, ladder; preflight duplicate limit 12%.
