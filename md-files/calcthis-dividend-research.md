# Dividend calculator: research (2026-12-28)

Ahrefs (his screenshots 2026-12-27): `dividend calculator` >10,000 Medium. Phrases still unchecked (offer to him): `drip calculator`, `dividend reinvestment calculator`, `dividend yield calculator`, `dividend tax calculator`. One page covers the head; a separate yield-only page only if his numbers justify it.

Site check: no dividend, DRIP or yield page in the sitemap. Nearest: compound interest, future value, ROI, CAGR (link to them).

## Competitors opened LIVE 2026-12-28
1. omnicalculator.com/finance/dividend (read, page text)
2. marketbeat.com/dividends/calculator (read, example table)
3. dripcalc.com (read, example table)
4. dividenddata.com/dividend-calculator (read, income-goal table)
Not opened (search snippets only, UNREAD): M1, TipRanks, Calcinum, SmarterDividends, MerryDiv, Finlo, InsiderFinance. calculator.net has no dividend page (404).

## What each offers
Omnicalculator: share price, annual dividend per share, money invested, years, compound frequency (yearly...daily), currency picker (21). Outputs: dividend yield, final balance, overall growth %, profit from dividends. Text: yield formula, DRIP = compound interest, how to choose stocks.
MarketBeat: ticker lookup, Portfolio or Individual stock, distribution frequency (annual...weekly, every four weeks), DRIP yes/no, starting principal, annual contribution, dividend tax rate, tax-exempt dividend allowance per year, initial yield, yearly dividend increase %, yearly price appreciation %, years. Outputs: ending balance, total return %, average annual return, annual dividend income, total dividends, yield on cost; year table (principal, dividend, after tax, yield, yield on cost, after-DRIP value, principal increase, contribution, new balance, cumulative dividends). Anchor: 100,000 start, 20,000 a year, 5% yield, growth 6% (inferred from the table: yield stays 5.00%, 20 years) -> 1,248,101.26.
DripCalc: ticker lookup (price, dividend, frequency auto), projection chips 5-40 years, initial investment, share price, dividend per payment, frequency (weekly...yearly), annual dividend increase, share price increase, extra investment + its frequency (weekly...yearly), years. Outputs: year table (start balance and shares, price, dividend per share, yield, yield on cost, annual dividend, total dividends, end shares, end balance), chart End balance vs No DRIP vs Investment, saved results (7 days, login-free), popular ticker list, safety rating (paid).
DividendData: stock or fund or custom yield, starting amount, monthly contribution, years, income goal per month, assumptions (dividend growth 8%, price growth 8%, tax 0%). Outputs: when dividends cover the monthly goal; "how much to invest for each monthly income" table at 3% / 4% / the fund's yield.

## Feature map (each competitor item -> CalcThis)
- Share price, dividend per share, money invested / shares, years -> match
- Yield typed instead of dollars per share -> match
- Frequency weekly...yearly, every four weeks -> match
- DRIP yes/no -> exceed (both side by side, not a switch)
- Starting amount, extra investment with its own frequency -> match
- Dividend growth, price growth -> match
- Tax rate, tax-free allowance per year -> match
- Year table with shares, yield, yield on cost, income, cumulative -> match
- Yield, final balance, growth %, profit from dividends, total return, average annual return -> match
- Currency picker (Omni) -> match (top-right picker)
- Income goal per month and when it is reached (DividendData) -> exceed (solves both directions)
- Amount to invest for a monthly income table (DividendData) -> match, with the user's own yield
- Chart DRIP vs no DRIP vs invested (DripCalc) -> exceed (see visual)
- Ticker lookup with live price and dividend (MarketBeat, DripCalc, DividendData) -> DROP, needs his sign-off: requires a paid live data feed, goes stale, and a typed price/dividend gives the same answer
- Saved results (DripCalc), safety rating (paid), popular ticker pages -> DROP, needs sign-off
- Share result (Omni) -> his earlier drops for share links apply unless he says otherwise

## Differentiators (proposed)
Visual: the dividend snowball. One chart, year by year: bars for what you paid in, dividends reinvested and price growth, a line for yearly dividend income, a dashed line for your income goal, and a marker on the year the dividends first cover it. Competitors draw only a balance bar chart (DripCalc) or nothing.
Functional (none of the four has these):
1. Work backwards: type a monthly (or yearly) dividend income you want and see how much to invest today, or what monthly contribution reaches it by a year, and the year dividends cover it.
2. DRIP vs cash side by side: ending value, income and shares with reinvesting and with taking the dividends, plus the gap.
3. Dividend cut test (Go advanced): what if the dividend is cut by X% in year N. Shows the income hole and how long to recover.
4. Yield on cost milestone: the year it passes 2x the starting yield; real (after inflation) income in today's money under Go advanced.
Default view stays: starting amount or shares, price, dividend (or yield), frequency, years, DRIP. Everything else behind Go advanced.

## Maths and sources to read before building
- Dividend per payment grows once a year (as MarketBeat/DripCalc); price grows yearly; reinvest buys shares at that period's price (shares model, fractional).
- Tax: a typed rate on dividends (default 0, we do not state US qualified rates unless I read IRS Topic 409 first).
- Yield on cost = annual dividend / total money paid in (MarketBeat/Calcinum definition; per-share variants differ, said on the page).
- Sources to read: IRS Topic 409 (if tax rates shown), SEC Investor.gov dividend / DRIP pages.
- Anchors to match: MarketBeat example above, DripCalc example (10,000, price 50, 8.16% yield).

## Not verified yet
M1, TipRanks, Calcinum, SmarterDividends, MerryDiv, Finlo, InsiderFinance unread (to open before build). Reopen all competitors side by side at the end of the build.
