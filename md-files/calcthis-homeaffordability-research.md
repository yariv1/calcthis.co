# Home affordability calculator: research (2026-12-30)

Ahrefs: his numbers still to confirm for `home affordability calculator` / `how much house can i afford calculator` (direction chosen by him, HANDOFF §2). Existing pages: `/mortgage-calculator/` (payment, PMI), `/down-payment-calculator/`, `/property-tax-calculator/`, `/paycheck-calculator/`. No affordability page. DTI stays a separate later page; cross-link mortgage, down payment, property tax.

## Competitors opened LIVE 2026-12-30
1. **calculator.net** (house-affordability-calculator): two tools. (a) Income-based: annual income, term, rate, monthly debts, down payment (% or $), property tax, HOA, insurance (each % or $ per year), DTI rule (28/36 conventional, 31/43 FHA, 41 VA, or 10-50%). (b) Fixed monthly budget: budget, term, rate, down payment, tax / HOA / insurance / maintenance toggled into the budget. Text results, no chart. Adds 0.5% PMI under 20% down on custom DTI.
2. **NerdWallet** (calculators/how-much-house-can-i-afford): annual pretax income, monthly debts, recurring expenses (childcare etc.), monthly payment, down payment ($ with % shown), rate, term 30/20/15, "show other costs". Slider; result price, DTI 36% with Affordable / Stretch / Difficult bands, loan needed, monthly payment. Explainer on 28/36, FHA, VA.
3. **Omnicalculator** (finance/home-affordability): simple mode = maximum monthly payment, term, rate -> maximum loan; additional information (down payment, tax, insurance, DTI) in advanced; 22 currencies, share, reload.
4. **Zillow** (mortgage-calculator/house-affordability): annual income, calculate by payment or DTI, monthly debts, down payment, Advanced (rate, term in months, property tax, insurance, HOA); result home price + payment; table of salary -> price.

Not opened: Bankrate (bot check), SmartAsset, realtor.com.

## Every competitor input / output to match
Inputs: annual income (combined), monthly debts, down payment ($ or %), rate, term (15/20/30 or any), property tax, insurance, HOA, maintenance, recurring non-debt expenses, DTI rule (28/36, FHA 31/43, VA 41, custom), fixed monthly budget mode, currency.
Outputs: max home price, loan amount, monthly payment, DTI, band (affordable / stretch / difficult), housing share of income, price by salary table.

## Differentiators (nobody checked has them)
- **Visual:** a "where your pay goes" bar of gross monthly income (housing, other debts, left over) with the 28% and 36% (or chosen rule) lines, plus a price ladder from the comfortable price up to the lender maximum, each step showing payment and DTI.
- **Functional:** (1) three answers at once: comfortable (28/36), lender maximum (the user's rule: 43 / 45 / 50 sourced) and what the monthly budget allows; (2) take-home check: price as a share of take-home pay through the site's paycheck engine, not only gross; (3) rate sensitivity table (rate +-1 / 2 points -> price lost); (4) down payment and closing costs from savings: cash needed at the chosen price, linked to the down payment page; (5) shows which limit binds (front-end, back-end or cash) in words; (6) property tax from the existing Census county data.

## Dropped (needs his quoted sign-off)
Live rates feed, lender / pre-approval links, credit score lookups, share link, embed, CSV, print, per-field currency, saved results, slider-only entry.

## Sources read
- Fannie Mae Selling Guide B3-6-02 (published Dec 2026): manual underwriting max DTI 36%, up to 45% with credit and reserves; DU max 50%.
- CFPB "What is a debt-to-income ratio" (reviewed Nov 2026): DTI = monthly debts / gross monthly income; limits vary by product.
- calculator.net, NerdWallet text: 28/36 rule, FHA 31/43, VA 41, FHA 1.75% upfront premium.

## Still to read before the build
HUD Handbook 4000.1 (FHA 31/43 and compensating factors), VA pamphlet (41% is a guideline, residual income), PMI rate (typed, stated assumption), 2026 conforming limit (already read for down payment).

## Not verified
Competitor numbers from page text; no form typed into. FHA/VA ratios currently only from competitor pages.
