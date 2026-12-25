# Property tax calculator: research (2026-12-25, roadmap 13e #15, Ahrefs >1000 Easy)

URL proposed: /property-tax-calculator/. One page. State pages (Texas, California, Florida) are a later decision (Ahrefs Medium or N/A).
Status: waiting for approval. No code written.

## Competitors opened live 2026-12-25

| Site | Inputs / modes | Outputs and extras |
|---|---|---|
| smartasset.com/taxes/property-taxes | location (city / county), assessed home value | annual tax, average county rate, county vs state vs national comparison, map, state table, county pages, ads for mortgages |
| zillow.com/mortgage-calculator/property-tax-calculator | county + state, property value | annual, monthly, average rate, top-50-metro table |
| miniwebtool.com/property-tax-calculator | market value, assessment ratio, rate (% or mills), homestead exemption, other exemptions, split by 4 authorities, appreciation rate, 4 presets | annual, monthly, split, 10-year projection, PDF / JPG, embed, state table |
| calculatorsoup.com property-tax-calculator | assessed value, rate %, start year, yearly increase %, number of years | yearly table, total |
| calculator.academy/property-tax-calculator | solve for tax / rate from tax / monthly escrow; assessed value or market value x ratio; rate % or mills; insurance (escrow) | annual, monthly, rate in both forms |

omnicalculator.com/finance/property-tax answered 404. calculator.net did not appear in the searches; not checked.

## Data (official)
US Census Bureau, American Community Survey, median real estate taxes paid (B25103) and median home value (B25077).
- 2024 5-year, every county: www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b25103.dat (15 MB) and -b25077.dat (18 MB). HTTP 200, dated 2026-01-29.
- 2025 1-year (states and large counties) b25103: HTTP 200, dated 2026-10-29. 2025 5-year: not released (401).
- Plan: 2024 5-year for counties, states and US from the same file, so all comparisons share one vintage. Files not downloaded yet.
- Effective rate = median tax paid / median home value. It is a typical paid rate (after exemptions, homeowners only), not the legal tax rate. The page must say so.
- Rate formula and Florida homestead "as much as $50,000": floridarevenue.com (read). Texas: "There is no state property tax" (comptroller.texas.gov, read). California reassesses to market value at a change of ownership (boe.ca.gov, read).

## Proposed page
Modes: Estimate my bill | Check my bill (rate from tax paid).
Inputs: state and county (.st-ta typeahead, optional), home value, tax rate (% or mills; filled from the county, editable).
Go advanced: assessment ratio, exemptions (homestead + other), tax credit, split by school / county / city / other, yearly value rise %, yearly cap on assessed value %, years, insurance for monthly escrow, currency picker top right.
Outputs: yearly and monthly tax, effective rate, rate in mills, escrow, multi-year table.

Visual differentiators (none of the five has them):
1. "From home value to bill" bar: market value, assessed value, exemptions cut off, taxable value, tax.
2. Scale of all counties in the user's state with the user's rate, county median and US median marked.

Functional differentiators:
1. Check my bill: effective rate against the county median, difference in money.
2. Purchase reassessment: seller's bill vs estimated bill after the sale (assessed value reset to the price).
3. Value cap: growth of assessed value limited per year, shown next to uncapped.
4. Compare two counties at the same home value.

## Parity
Matched: location lookup, comparisons, monthly, assessment ratio, % and mills, exemptions, authority split, projection, total, state table, rate from tax, escrow.
Proposed drops (need sign-off): PDF / JPG download, embed, preset example buttons, map, top-50-metro table, per-county landing pages.
Approved by the user 2026-12-25 ("Approve all"). Not included: state-by-state exemption amounts filled in automatically (user types their own).
