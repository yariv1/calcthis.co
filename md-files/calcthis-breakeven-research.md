# Break even calculator research (2026-12-25)

Status: report sent, awaiting approval. Nothing built.
Demand (his Ahrefs data, roadmap §13e #14): break even calculator >1000 Easy. One page `/break-even-calculator/`; "break even point calculator" is the same intent.
Refinance break even is already on the refinance pages. Social Security break even is skipped (needs SSA sources).
Overlap: `/profit-margin-calculator/` already shows break-even REVENUE from a fixed cost. The new page is units-first; link both ways.

## Competitors opened live 2026-12-25
| Site | Inputs | Outputs / extras |
|---|---|---|
| Omnicalculator /finance/break-even | revenue per unit, cost per unit, fixed costs; "Margin and markup" section (margin, markup); currency per box | units, revenue; share |
| GigaCalculator | fixed costs, cost per unit, expecting to sell (units a month, optional); ONE of revenue per unit / margin % / markup % | units, revenue, margin, markup, time to break even, chart (from page text: the results did not render in our browser); embed, share, cite |
| LivePlan (bplans redirects there) | monthly fixed costs, variable cost per unit, selling price | units, revenue, contribution margin and %, text sentences, revenue vs cost chart |
| MiniWebtool /break-even-calculator/ | fixed costs, price, variable cost, target profit (optional); 4 business presets | contribution margin and ratio, chart with loss/profit zones, scenarios 25%-200%, embed; 3 free uses a day (inputs from page text) |
| AccurateCalculators | price per unit, fixed cost lines, variable (period) cost lines, component cost per unit lines; unit can be a billable hour | units, sales, % of sales table, save/open file, print (from page text; tabs not clicked through) |

404 or not found: CalculatorSoup, Inch Calculator, BDC (tried URLs).

## Formula sources read
OpenStax, Principles of Accounting vol. 2: 3.2 (units = fixed / contribution margin per unit; dollars = fixed / CM ratio; target profit; after-tax target converted to pre-tax), 3.4 (sales mix, composite unit), 3.5 (margin of safety, operating leverage).

## Proposed page
Default: fixed costs (per month), price per unit, variable cost per unit, expected units a month (optional). Currency picker top right.
Instead of price: margin % or markup %.
Outputs: break-even units (rounded up to whole units) and revenue, contribution margin and ratio, profit or loss at expected sales, margin of safety, units for a target profit, what-if table.
Visual differentiator: revenue/cost chart with loss and profit areas, a slider to move units and read profit at that point, expected sales and margin of safety marked.
Functional differentiators: solve backwards (price, variable cost or fixed cost that breaks even at the expected units); several products with a sales mix; itemised cost lines that add up.
Go advanced: target profit before or after tax, several products, cost lines, operating leverage, start-up cost and months to earn it back.
Proposed drops (need sign-off): share link, save/open file, cite, embed widget, AI-written analysis (plain sentences instead).
