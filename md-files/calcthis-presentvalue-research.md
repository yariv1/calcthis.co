# Present value + net present value research (2026-12-26)

Ahrefs (his, roadmap §13 / §13e #18): present value calculator >1000 Medium; net present value calculator >1000 Medium. Roadmap note: "check whether one page covers both or two".

## Competitors opened live 2026-12-26
- **calculator.net /present-value-calculator.html**: two blocks. (1) PV of future money: future value FV, periods N, rate I/Y -> present value, total interest. (2) PV of periodic deposits: N, I/Y, payment PMT per period, payment at beginning or end -> present value, plus FV, total principal, total interest, principal/interest pie, accumulated deposits/interest chart, period table (deposits, interest, end balance). No compounding choice, no growth, no inflation, no uneven flows. Its /npv-calculator.html is a 404 (no NPV page).
- **omnicalculator.com /finance/present-value**: future value, number of periods, interest rate, currency (21) -> present value and total interest, share result. Text: stream of cash flows only in prose, formula PV = FV/(1+r)^n.
- **omnicalculator.com /finance/net-present-value**: discount rate, initial costs, annual cash flows Year 1-5 with "Show more annual cash flows", currency (21) -> NPV and "Expected cash flows" (sum of discounted inflows). Share result, reload, clear all. Text article: definition, how to calculate, example, FAQs. (Advanced mode with up to 10 flows is stated in search snippets only, not opened.)
- **inchcalculator.com /net-present-value-calculator/**: initial investment, discount rate, cash flows Year 1-5 -> NPV, net cash flow (NCF), ROI %, IRR %; share results, embed; worked example $5,000 / $1,300 x 5 at 10% = -$71.98 with table.
- **gigacalculator.com /calculators/npv-calculator.php**: initial investment, discount rate, "how many years" (up to 25 periods), cash flow per year -> NPV, IRR, gross return, net cash flow; share, embed; long text (choose the discount rate, WACC, example, caveats). Related: IRR, WACC, TVM calculators.
- Search snippets only (NOT opened, do not cite as read): Pearson NPV/IRR, Vertex42 spreadsheet, TI BA II Plus guide, Microsoft Excel NPV/XNPV page.

## Overlap on our own site
`/future-value-calculator/` already solves present value (solve for FV / PV / payment / time / rate, deposits or withdrawals, growing payments, inflation). `/compound-interest-calculator/` solves the starting amount. There is NO NPV, IRR or discount-a-future-amount page.

## SEO decision (his rule: one page per distinct intent)
Two intents, two SERPs: "present value" = discount one amount or an annuity to today (calculator.net, Omni); "net present value" = list of cash flows + IRR (Inch, Giga, Omni NPV, Excel). Both >1000 Medium on his Ahrefs. Recommendation: TWO pages on one shared engine, cross-linked, built one after the other, each with its own gates:
1. `/present-value-calculator/`
2. `/net-present-value-calculator/` (IRR is an output of this page, not a page of its own: nothing in his Ahrefs lists says otherwise).

## Parity list (every competitor input/output, to be mapped in the parity gate files)
PV page: FV, periods, rate; periodic payment, payment at start/end; outputs PV, total interest, FV of the stream, total principal, principal/interest split, growth chart, period schedule, currency picker, formula and worked example text. 
NPV page: initial investment/costs, discount rate, cash flows per year (5 / 10 / 25 periods), "show more" rows; outputs NPV, sum of discounted inflows, net cash flow, ROI, IRR, gross return; worked example table; currency picker; WACC advice text.

## Differentiators (none of the five checked has them)
PV page
- Visual: "what each future payment is worth today" bars: every future amount next to its today-value, with the shrink shown per year, plus a line of how the stream's present value builds up payment by payment.
- Functional: solve any one of PV / future amount / rate / periods / payment; one amount, a stream, a growing stream, a perpetuity and a growing perpetuity in one box set; payment at start or end; periods in years, months or days with any compounding; inflation so "worth in today's buying power" is shown; "Lump sum or payments?" comparison (take $X now or $Y a month for N months) with the discount rate where the two are equal; schedule table and Copy.
NPV page
- Visual: NPV against the discount rate curve (crosses zero at the IRR, marks the typed rate), plus a cumulative discounted cash-flow chart with payback and discounted-payback markers.
- Functional: unlimited rows, year / quarter / month periods, or real dates (XNPV style); paste a column from a spreadsheet; IRR with a warning when several sign changes can give more than one answer; modified IRR; payback and discounted payback; profitability index; compare two or three projects side by side; a sensitivity table of discount rates; what discount rate makes NPV zero; Copy.
Currency picker top right of the card (never in Go advanced); Go advanced holds compounding, inflation, growth, dates, MIRR.

## Proposed drops (need his "Approve all" or a quoted sign-off)
Share result, embed code (Inch, Giga), save/reload, advanced-mode "10 flows" cap (we exceed it). Nothing else.

## Sources to read at build (not read yet; no number is taken from them)
Formulas PV = FV/(1+r)^n, annuity and perpetuity factors, NPV = sum C_t/(1+r)^t: Wikipedia "Present value", "Net present value", "Internal rate of return" and Microsoft's XNPV page. Anchors from competitors (read live today): calculator.net $1,000 at 10 periods gives PV $558.39 for FV, PMT 100 end/begin example $736.01 (inputs not shown in the page text, so re-type them side by side at build); Inch: $5,000 + 5 x $1,300 at 10% = -$71.98; Giga: $500,000 invest, $50,000, 11% = -$4,504.50.

## Dated items to mention once
Florida sales tax surtaxes expire 2026-12-31; California 2026 CalEITC tables due late December; 2027 IRS figures need a refresh. Bing manual submit of /mortgage-payoff-calculator/ still pending.
