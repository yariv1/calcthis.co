# Raise calculator research (2026-12-25) — roadmap #13

Status: AWAITING APPROVAL. No code written.

## Demand (user's Ahrefs, roadmap)
raise calculator >1000 Easy, salary raise calculator >1000 Easy, pay raise calculator >1000 Medium,
percent raise >100 Easy, annual raise >100 Easy. ONE page: `/raise-calculator/`.

## Competitors opened live 2026-12-25
| Site | Inputs | Outputs |
|---|---|---|
| Omnicalculator pay-raise | hours/week; pay before (hourly/weekly/monthly/annual); raise as % or an amount per any period; pay after; ~20 currencies | any field solves the others |
| Inch Calculator | pay rate per hour/week/month/year; hours/week; raise by % / amount / new pay | % increase; current / raise / after table: hourly, weekly, bi-weekly, semi-monthly, monthly, annual |
| TheCalculatorSite | currency; pay per period (incl. daily in text); raise % / $ / new rate; hours/week | before / after / increase table |
| calculator.academy | solve for new pay, % from old and new, original pay; per year/month/2 weeks/week/workday/hour; % or amount; hours, workdays, weeks/year, projection years | result across periods + yearly projection |
| RemoteLaws | hourly or annual; hours; % / $ / new salary; filing status; inflation; separate projection: salary, annual raise, years, inflation | after-tax estimate (federal marginal + FICA), real raise, nominal vs inflation growth chart |
| pay-raise-calculator.pages.dev (over time) | currency; salary; period; % / $ / new salary; inflation; flat tax bracket (10-35%) | compounding over years, inflation-adjusted, saved history |

Indeed Flex page showed no calculator text (not used). Text mentions a scenario comparison on the last site; no such input was seen.

## Our salary page
Already takes one raise or cut % under Go advanced. The new page is about the raise itself; the two link to each other.

## Plan
Inputs: currency; current pay + period (hour, day, week, 2 weeks, half month, month, year); hours, days, weeks per year;
**What do you want to find?** New pay | Raise percent | Pay before the raise; raise as %, amount or new pay.
Go advanced: filing status + state (our paycheck engine, USD), inflation, years of raises (same or different each year), a second offer, one-time bonus.

Outputs: new pay in every period (before / after / difference), take-home change per paycheck, real raise after inflation,
the raise needed to keep up, yearly table, total extra earned.

Differentiators
- Visual 1: "where each raise dollar goes" bar (federal, Social Security + Medicare, state, you keep).
- Visual 2: two offers over the years with the gap shaded and the inflation line.
- Functional: take-home by state (competitors seen: none or a flat federal bracket); offer A vs offer B with total difference;
  raise vs one-time bonus; raise needed for a target take-home; a different raise each year.
Parity only: period table, % / amount / new pay, compounding, inflation.

Proposed drops: email alerts, cite button, saved calculation history, share link, embed widget.

## Test anchors
4,500 a month + 5% = 225 more, 54,000 -> 56,700 a year, hourly 25.96 -> 27.26 (TheCalculatorSite).
$20 an hour + 3% = $20.60 (Inch).
