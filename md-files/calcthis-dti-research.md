# DTI (debt-to-income) calculator: research (2026-12-30)

Ahrefs: his numbers still to confirm for `dti calculator` / `debt to income ratio calculator` (direction chosen by him, HANDOFF §2). Existing pages: `/home-affordability-calculator/` (uses 28/36, 45, 50, FHA 31/43, VA 41 as limits, takes debts as one box), `/mortgage-calculator/`, `/down-payment-calculator/`, `/paycheck-calculator/`. No DTI page. One intent = one page: "what is my DTI / is it good / how much more debt can I add".

## Competitors opened LIVE 2026-12-30
1. **calculator.net** (debt-ratio-calculator.html, typed a test case): income boxes (salary, pension / Social Security, investment, other), each per month or per year; debt boxes (rent, mortgage, property tax, HOA, home insurance, credit cards, student loan, auto loan, other), each per month or per year. Output: back-end DTI, front-end DTI, total income and debt, colour bar (safe / 36 / 50 very stressful), income breakdown pie (house debts, other debts, remaining), house price you could buy after dropping rent / mortgage (assumes 30 years, 7.303%, 20% down, 2% tax + insurance). Test: 60,000 salary, rent 1,200, cards 200, auto 250 = 33% back, 24% front.
2. **NerdWallet** (mortgages/calculators/debt-to-income-ratio): two pages. Page 1: home value, down payment, term, rate, mortgage payment, "Do you know your total monthly recurring debt?" Yes / No help me, total monthly debt incl. mortgage, gross monthly income. Result on page 2 (not opened). Article: front-end vs back-end, ideal under 36%, list of included (alimony, car, child support, co-signed, cards at minimum, mortgage with tax + insurance + PMI, personal, student) and excluded debts (car insurance, phone, food, health insurance, utilities). Last updated April 2025.
3. **Omnicalculator** (finance/dti, updated Sep 2026): income (month / year), recurring monthly debt, DTI %, "extra debt info": monthly debt limit % and additional debt you can still take; 22 currencies; share, embed, cite. Bands: <20 excellent, 20-36 healthy, 37-42 troubling, 43-49 dangerous, 50+ extremely dangerous.
4. **Wells Fargo** (goals-credit/debt-to-income-calculator): annual income before taxes, total monthly debt payments, "Itemize my debt"; print; says nontaxable income may be grossed up; alimony / child support income optional.

Not opened: Bankrate (human verification wall), Experian, Digital Confident (listing only). calculator.net and NerdWallet old URLs 404; real ones above.

## Every competitor input / output to match
Inputs: income by source (salary, pension / Social Security, investment, other) per month or year; debts itemised (rent, mortgage, property tax, HOA, insurance, cards, student, auto, other) per month or year; one total-debt box (Wells Fargo, NerdWallet); proposed home (price, down payment, term, rate) giving the new mortgage payment (NerdWallet); nontaxable income gross-up (Wells Fargo); currency (Omni).
Outputs: back-end DTI, front-end DTI, total income and debt, band wording, colour bar with 36 / 50, income breakdown (housing / other debts / remaining), extra debt you can still take at a limit, monthly debt limit, house price after dropping current housing (calculator.net), print.

## Differentiators (none of the four has them)
- **Visual:** a gross-income bar split into each debt (rent, cards, car ...) and what is left, with the lender limit lines (28 / 36, 43, 45, 50) drawn on it, and a "debt ladder" showing the DTI after each debt is paid off.
- **Functional:** (1) pays off one debt at a time: DTI after each, and which payoff drops it below 36 / 43 / 50 fastest (reuse debts of the user's own list); (2) "what if" new payment: type a car, student or home payment and see the new DTI and the lender it passes (conventional 36 / 45, FHA 43, VA 41, automated 50), each with a sourced limit and a pass / stretch / fail word; (3) room left: extra monthly debt allowed at each limit (Omni has one limit only); (4) income needed to reach a target DTI with the same debts; (5) proposed home: reuse the mortgage payment, PITI + PMI included, like NerdWallet but also showing front-end; (6) which debts count (list in words, cards at the minimum), with a note when a payment has fewer than 10 months left (Fannie Mae). Home affordability page cross-linked both ways.

## Dropped (needs his quoted sign-off)
Share link, embed, cite, print, CSV, per-field currency (picker stays top right), saved results, live rates, lender links, credit score lookups.

## Sources read
- CFPB "What is a debt-to-income ratio" (reviewed Nov 9 2026): DTI = monthly debt payments / gross monthly income; limits differ by product and lender; example 2,000 / 6,000 = 33%.
- Fannie Mae Selling Guide B3-6-02 (already read for home affordability): manual 36%, up to 45%, DU max 50%.
- calculator.net, Omnicalculator, NerdWallet, Wells Fargo pages as above (text and one typed test).

## Still to read before the build
HUD Handbook 4000.1 (FHA 31 / 43, compensating factors; PDF url 404, find current), VA Lenders Handbook ch. 4 (41% guideline, residual income; knowva redirect did not load), Fannie Mae rule on debts with fewer than 10 payments left, rule for how student loans with no payment are counted. Until read, FHA 31/43 and VA 41 stay labelled as competitor-sourced.

## Dated items
Florida surtaxes end 2026-12-31 (refresh not done); California 2026 CalEITC tables late December; IRS limits refresh each November.

## Not verified
Competitor numbers from page text; NerdWallet result page not opened; no Bankrate. calculator.net front-end 24% in test counts rent as housing.
