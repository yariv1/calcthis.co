# Coast FIRE calculator research (2027-01-02)

Page: `/coast-fire-calculator/`, Money & Finance. Ahrefs (his screenshots 2027-01-02): coast fire calculator >10,000 Easy; barista fire >100 Easy, fat fire >100 Easy, lean fire >100 Easy (modes, not pages; "fire calculator" itself is Hard >10,000, skipped). Status: APPROVED ("Approve all", 2027-01-02); BUILT, preview pending, not deployed.

## Competitors opened LIVE 2027-01-02
- nerdwallet.com/investing/calculators/coast-fire-calculator: annual spending in retirement, target retirement age, current age, amount invested today, expected annual return. Outputs: Coast FIRE number, retirement target, years to retirement, progress bar. Anchor: 60,000 spending, 65, age 30, 50,000 invested, 6% -> target 1.5M (25x, 4% rule), coast number 195K (1.5M / 1.06^35 = 195.2K), progress 26%. Tips on spending (70-90% of income) and return (5-7%). No chart, no table, no monthly saving.
- miniwebtool.com/coast-fire-calculator: current age, target retirement age, currently invested, monthly contribution, annual retirement spending (today's money), pension or Social Security per year, currency (10), 4 presets, assumptions 4% withdrawal / 7% return / 3% inflation (fixed in the tool text). Outputs: coast number in today's money, crossover age, chart portfolio vs rising coast line, "coast sooner" monthly amount for 3/5/10 years, real return, formula steps, coast number by age table, embed widget. Worked example: 40,000 spending, 4%, 7%/3% -> real 3.88%, 35 years, coast 263,600 (1,000,000 / 3.79). 3 free calculations a day.
- clark.com/coast-fire-calculator: current age, life expectancy, current balance, current monthly savings, savings rate after coast (0% = stop), planned retirement age, annual pre-tax income needed (today's dollars), increase monthly savings each year, monthly Social Security + start age, additional income sources, lump sum in future, pre- and post-retirement return, inflation, final balance target %, single or couple. Outputs: on track verdict, coast age, balance at retirement vs needed, surplus, year-by-year table (contribution, growth, coast target, balance; post-retirement withdrawals), show in future dollars.
- NOT opened: choosefi.com and ustax.tools (bot check "Just a moment", not bypassed), Bankrate, Jean Galea, Calculate NZ.

## Sources
- The 4% rule / 25x spending is a competitor convention (NerdWallet states it); Trinity study / Bengen primary text NOT read. The page will make the withdrawal rate a typed box with the default shown as an assumption, and say so.
- Compound growth maths is standard (no source needed); real return = (1+r)/(1+i)-1 (miniwebtool, checked by hand: 1.07/1.03-1 = 3.88%).

## Parity list (every competitor input / output)
Inputs: current age, retirement age, invested today, annual spending (today's money), expected return, monthly contribution, pension or Social Security per year, Social Security monthly + start age, additional income, lump sum later, life expectancy, savings after coast, yearly increase of saving, pre/post return, inflation, withdrawal rate, final balance target, currency, single/couple.
Outputs: coast number, retirement target (FIRE number), years left, progress %, crossover age, chart of portfolio vs coast line, coast-sooner monthly for 3/5/10 years, formula steps, coast number by age table, year-by-year table to life expectancy, on-track verdict and surplus, future dollars toggle.

## Proposal
Visual: crossing chart (your portfolio vs the rising coast line by age, flag at the crossover, shaded gap) AND a "stopping ladder" bar strip showing the coast number for every retirement age 50-70 beside your balance (you see which retirement ages you already coast to).
Functional (none of the three has all):
1. "Can I stop saving today?" verdict with the EARLIEST retirement age your balance already coasts to, and the most yearly spending it supports at your retirement age (reverse solve).
2. Coast number for several retirement ages and several returns side by side (4 / 5 / 6 / 7%).
3. Barista mode: part-time income after coast (covers barista / lean / fat FIRE phrases as spending presets).
4. Pension / Social Security with start age that may come later than retirement (bridge years), other income, lump sum.
5. Monthly saving needed to coast in 3 / 5 / 10 years or by a chosen age.
6. Today's money vs future money toggle, year-by-year table to life expectancy, formula steps with his numbers.
Default view short: age, retirement age, invested today, spending in retirement -> coast number, % there, coast age if monthly saving typed. Advanced: return, inflation, withdrawal rate, pension / SS, barista income, lump sum, life expectancy, couple (one combined balance, said plainly).

## Proposed drops (need "Approve all")
Embed widget, share link, presets, 3-per-day limit (not applicable), single/couple switch (we say: combine the balances).

## Dated
Yearly: none for this page (no IRS numbers). Social Security figure is typed by the user.
