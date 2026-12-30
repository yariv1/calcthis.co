# Down payment calculator: research (2026-12-30)

Ahrefs (his numbers): `down payment calculator` >10K Medium. Existing pages: `/mortgage-calculator/` (payment, PMI ends at 80%), `/mortgage-payoff-calculator/`, `/heloc-calculator/`, `/college-savings-calculator/` (savings engine). No down payment page. One intent = one page; cross-link mortgage; home affordability and DTI stay separate pages later.

## Competitors opened LIVE 2026-12-30
1. **calculator.net** (down-payment-calculator.html): three tools. (a) upfront cash available + down payment % -> affordable home price; (b) home price + down payment (% or $) -> cash needed; (c) home price + cash available -> down payment %. Each: include closing costs (% or $), interest rate, loan term. Outputs: home price, down payment, closing costs, loan amount, monthly payment; PMI sentence under 20%. Text only. Article: FHA 3.5% + 1.75% upfront premium, VA / USDA 0%, piggyback 80-10-10, assistance, gifts, IRA $10,000 first-home exclusion.
2. **omnicalculator.com** (finance/down-payment): purchase amount, loan amount, down payment, down payment %, "down payment savings" (any two solve the rest); currency per field; share, reload, clear. No chart.
3. **zillow.com** (mortgage-calculator/down-payment-calculator): home price, chips 3 / 3.5 / 5 / 10 / 20 / other %; output one number. Table of minimums by loan type (conventional 3-5% / 10% second / 20% investment; jumbo 20 / 25 / 25; FHA 3.5%; VA 0; USDA 0). FAQ.
4. **smartasset.com**: home value, location, credit score; shows 3.5% FHA, 5% conforming, 20% with mortgage amount, monthly payment with mortgage insurance, closing costs (FHA upfront premium included); local loan limits. Lender ads.
5. **rocketmortgage.com**: location, price, yearly income, credit profile; calculate button; 1% down programs; average down payment 6%; closing costs 3-5%.

Not opened: NerdWallet (404 at the guessed address), Bankrate (bot check, not bypassed), realtor.com (needs your OK for that site, not requested), Inch Calculator (no page).

## Every competitor input / output to match
Inputs: home price; down payment as % or $; cash available (solve price); loan amount; closing costs % or $; interest rate; term; location (state); credit score band; income; chips of common percentages; currency.
Outputs: down payment $, %, cash needed, affordable price, loan amount, closing costs, monthly payment, PMI / mortgage insurance in the payment, FHA upfront premium, minimums by loan type and property use, savings time (Omni label), local loan limit.

## Differentiators (nobody checked has them)
- **Visual:** "the 20% ladder": a bar from 0 to 30% down with the user's choice marked, showing the monthly payment (with PMI) at each step and the cliff where PMI stops; markers at 3 / 3.5 / 5 / 10 / 20%.
- **Functional:** (1) one page for all three solves (price, cash, percent) in one set of boxes, any two fill the rest; (2) side-by-side table of 3.5 / 5 / 10 / 20% (cash to close incl. closing costs, loan, payment with PMI, months until PMI ends, interest over the loan); (3) "how long to save it": monthly saving + start balance + return -> the month you reach the target, with a rising price option (nobody does); (4) closing costs included in "cash needed" by default; (5) minimum by loan type table, sourced.

## Dropped (needs his quoted sign-off)
Location / credit / income look-ups tied to lender ads (need live rates and lender data), live rates feed, share link, embed, CSV, print, per-field currency lists (one currency picker), saved results.

## Sources still to read before the build
FHA 3.5% and upfront / annual premium (HUD handbook 4000.1), Fannie Mae HomeReady / 3% minimum, VA and USDA zero-down pages, FHFA conforming loan limit 2026, IRS Pub 590-B first-home $10,000 exclusion. PMI rate bands: no primary source (use a typed rate with a stated default).

## Not verified
Competitor numbers read from page text; forms not typed into (only calculator.net's default example: 434,783 price, 347,826 loan, 2,370 payment).
