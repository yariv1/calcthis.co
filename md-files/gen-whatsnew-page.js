/* Generates /wha  ['2026-12-27', 'December 27, 2026', [
    'New: ' + A('cd-calculator', 'CD Calculator') + ' — the balance and interest of a certificate of deposit from the deposit, APY or stated rate and term, with a chart that shades what cashing out early costs, the months a higher-rate CD needs to make up the penalty, up to three CDs compared over the same period, a CD ladder, tax, inflation and the deposit or APY needed for a goal.',
  ]],
ts-new/ (release log + corrections). Copies the About page shell (header/footer markers, p-legal) and replaces head + main.
   Add a new entry at the TOP of ENTRIES for every release, then run: node md-files/gen-whatsnew-page.js && node build.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + path.sep;
const A = (slug, name) => { if (!fs.existsSync(ROOT + slug + '/index.html')) throw new Error('missing page ' + slug); return '<a href="/' + slug + '/">' + name + '</a>'; };
const ENTRIES = [
  ['2027-01-02', 'January 2, 2027', [
    'New: ' + A('coast-fire-calculator', 'Coast FIRE Calculator') + ' — the amount to have invested today so growth alone funds your retirement, your progress, the age you reach Coast FIRE, the monthly saving to get there sooner, the coast number for every retirement age, Social Security or a pension that starts later, part-time income, a plan to a set age and a year-by-year table in today\'s or future money.',
  ]],
  ['2027-01-01', 'January 1, 2027', [
    'New: ' + A('rmd-calculator', 'RMD Calculator') + ' — your required minimum distribution for any year from 2022 on, with the start age set by your birth year, the IRS uniform and joint life tables, several accounts at once, the tax on the withdrawal, a gift to charity, a shortfall and penalty check, taking the first one now against waiting, and a year-by-year table.',
    'New: ' + A('student-loan-payoff-calculator', 'Student Loan Payoff Calculator') + ' — payoff date and interest for several student loans at once, with extra payments every month, quarter or year, school and grace-period interest, loans you will still borrow, highest rate first against smallest balance first, a chart of every loan paying down, the federal Tiered Standard Plan against the new income-based RAP, and a private refinance check.',
    'New: ' + A('car-lease-calculator', 'Car Lease Calculator') + ' — the monthly lease payment, the price that fits a payment, money factor or APR from a quote, due at signing, tax on the payment, negative equity, the mileage bill, lease against buying and a payment ladder.',
  ]],
  ['2026-12-31', 'December 31, 2026', [
    'New: ' + A('debt-payoff-calculator', 'Debt Payoff Calculator') + ' — loans and credit cards together, paid with a budget, an extra amount or a set time, highest rate against smallest balance first, a stacked balance chart, promo months, one-off extras and a consolidation check.',
  ]],
  ['2026-12-30', 'December 30, 2026', [
    'New: ' + A('debt-to-income-calculator', 'Debt-to-Income Ratio Calculator') + ' — your debt-to-income ratio from income and debts by type, front-end and back-end, the room you have left at five lender limits (conventional 36 / 45 / 50, FHA, VA) and your own target, the ratio with a new payment or a home you plan to buy, a payoff ladder, the income needed for a target ratio, and the home price your budget fits.',
    'Fixed: text links under the calculators now use the site colour instead of the browser default blue.',
    'New: ' + A('home-affordability-calculator', 'Home Affordability Calculator') + ' — the home price that fits the 28/36 rule from your income, debts and down payment, the price a lender may allow under conventional, FHA, VA or your own ratios, the price for a monthly payment you choose, what stops each answer, a picture of where your income goes, and the price at other rates and incomes.',
    'New: ' + A('down-payment-calculator', 'Down Payment Calculator') + ' — the cash needed at closing, the home price your cash buys or the down payment percentage it makes, with closing costs, PMI and the month it can be dropped, a chart of every down payment from 0.5% to 30%, the lowest down payment by loan type, and how long it takes to save.',
  ]],
  ['2026-12-29', 'December 29, 2026', [
    'New: ' + A('irr-calculator', 'IRR Calculator') + ' — the internal rate of return of cash flows by year, quarter or month, on exact dates (XIRR) or from a start amount, regular deposits and an ending balance, a chart of the money still invested at the IRR, every IRR when there are several, modified IRR, and what the last payment must be for a target rate.',
  ]],
  ['2026-12-28', 'December 28, 2026', [
    'New: ' + A('heloc-calculator', 'HELOC Calculator') + ' — the draw-period and repayment payments of a home equity line of credit, how much you can borrow against your home, the cost of a rate change and the total interest.',
    'New: ' + A('dividend-calculator', 'Dividend Calculator') + ' — dividend income and the value of your shares with reinvesting and taking the cash side by side, a chart of money paid in, dividends and price growth, an income goal solver, a dividend cut test, yield on cost and income in today\'s money.',
  ]],
  ['2026-12-27', 'December 27, 2026', [
    'New: ' + A('solo-401k-calculator', 'Solo 401(k) Calculator') + ' — the most you can put in as the employee and the employer for 2025, 2026 or 2027, with catch-up, Roth, income tax saved, a SEP IRA comparison, a ladder bar against the overall limit, a curve by profit, the profit needed for a goal, a spouse in the plan and deadlines.',
    'New: ' + A('college-savings-calculator', 'College Savings Calculator') + ' — how much of the bill your savings cover, with built-in College Board 2026-27 prices for four school types, a timeline of the account against each year\'s bill, the year money runs out, the monthly amount for 25, 50, 75 and 100 percent, 529 against a taxable account, the gap as a student loan and up to three children.',
  ]],
  ['2026-12-26', 'December 26, 2026', [
    'New: ' + A('california-tax-bracket-calculator', 'California Tax Bracket Calculator') + ' — your California tax bracket, tax in each bracket, effective and marginal rate from gross pay or taxable income for 2026 and 2025, with a ladder chart of the nine brackets, room before the next rate, the effect of a raise, all four filing statuses side by side and optional deductions, credits and pre-tax savings.',
    'New: ' + A('present-value-calculator', 'Present Value Calculator') + ' — what future money is worth today for a lump sum or regular payments, solving for any one of present value, future value, payment, rate or time, with inflation, the cost of waiting, a chart of each year\'s money in today\'s terms and an every-payment table.',
    'New: ' + A('net-present-value-calculator', 'Net Present Value Calculator') + ' — NPV of any series of cash flows in years, quarters or months with every IRR, payback and discounted payback, profitability index, modified IRR, NPV at nearby rates, and charts of NPV at every rate and of when the project pays back.',
    'New: ' + A('mortgage-payoff-calculator', 'Mortgage Payoff Calculator') + ' — when your mortgage ends and what extra payments save, with the dates PMI can be cancelled, the full payment with taxes and insurance, a recast against a shorter loan, paying extra against investing, a refinance beside the extras and a chart of what you still owe.',
  ]],
  ['2026-12-25', 'December 25, 2026', [
    'New: ' + A('no-tax-on-overtime-calculator', 'No Tax on Overtime Calculator') + ' — the federal tax you save on overtime for 2025 and 2026 from your hours, a pay stub or your W-2, with your refund or amount owed, the income limit on a chart and the extra per paycheck if you update your W-4.',
    'Changed: the ' + A('overtime-calculator', 'Overtime Calculator') + ' is now about overtime pay and take-home, and links to the new tax page.',
    'Fixed: amounts in tables no longer break in the middle on phones, two content tables fit the screen, and a script error on the ' + A('final-grade-calculator', 'Final Grade Calculator') + ' is gone.',
    'New: ' + A('property-tax-calculator', 'Property Tax Calculator') + ' — the yearly and monthly bill from your home value with typical rates for every US state and county or your own rate in percent or mills, a check of the bill you pay, exemptions, future years with a value cap and a comparison with the seller.',
    'New: ' + A('break-even-calculator', 'Break Even Calculator') + ' — how many units or how much in sales covers your fixed costs, from the price, margin or markup, with a loss-and-profit chart, expected profit and safety margin, and the price or sales needed for a target.',
    'Fixed: the ' + A('raise-calculator', 'Raise') + ' and ' + A('rule-of-72-calculator', 'Rule of 72') + ' calculators no longer cut off chart labels in some currencies or break large numbers on phones, the ' + A('profit-margin-calculator', 'Profit Margin') + ' tables fit large figures, and currency symbols no longer overlap the number while you type.',
    'New: ' + A('raise-calculator', 'Raise Calculator') + ' — your new pay by the hour, week, month and year, the raise percent or the old pay, take-home after tax by state, what each raise dollar goes to, inflation, a multi-year chart of two offers, a raise against a one-time bonus and the raise needed for a target paycheck.',
    'New: ' + A('rule-of-72-calculator', 'Rule of 72 Calculator') + ' — how long money takes to double, the rate you need, or when inflation halves what it buys, with the exact figure beside the shortcut, a chart of how far off each rule is, any multiple or target amount, fees and inflation, and two rates to compare.',
  ]],
  ['2026-12-10', 'December 10, 2026', [
    'New: ' + A('auto-loan-refinance-calculator', 'Auto Loan Refinance Calculator') + ' — the new payment, savings and break-even when you refinance a car loan, with a chart of your current loan against the new one, fees rolled in or paid in cash, the payoff amount on a date, the shortest term that keeps your payment and the rate needed for a savings goal.',
    'New: ' + A('cash-out-refinance-calculator', 'Cash-Out Refinance Calculator') + ' — how much cash you can take at your loan-to-value limit, the cash left after closing costs, the new payment, the true cost of the cash and a comparison with a home equity loan.',
  ]],
  ['2026-12-09', 'December 9, 2026', [
    'New: ' + A('net-worth-calculator', 'Net Worth Calculator') + ' — assets minus debts with any number of named assets and debts, the loan and equity on each home or car, liquid net worth, a projection with a goal, saved snapshots in your browser and a comparison with US families by age, education or income.',
  ]],
  ['2026-12-08', 'December 8, 2026', [
    'New: ' + A('loan-payoff-calculator', 'Loan Payoff Calculator') + ' — when a loan you already have ends, with a square for every payment left, extra, yearly and one-time payments, the payment needed to finish by a chosen month, the payoff amount on a date, prepayment penalties and precomputed interest.',
    'New: ' + A('car-loan-payoff-calculator', 'Car Loan Payoff Calculator') + ' — when your car is fully yours, what paying extra saves, the payoff amount on a date, and what the car is worth against what you still owe.',
  ]],
  ['2026-12-08', 'December 8, 2026', [
    'New: ' + A('credit-card-payoff-calculator', 'Credit Card Payoff Calculator') + ' — when one card or several are paid off from the balance, rate and monthly payment, or the payment needed for a date, with a payoff road map card by card, highest rate against smallest balance against your own order, minimum payments, promo rates, new spending and one-off payments, and a balance transfer or consolidation loan checked against your plan.',
  ]],
  ['2026-12-07', 'December 7, 2026', [
    'New: ' + A('simple-interest-calculator', 'Simple Interest Calculator') + ' — simple interest and the total from principal, rate and time, or the principal, rate or time worked out, with a chart against compound interest, the cost per day, week, month and year, interest between two dates on three day counts, part payments with a statement and a second offer to compare.',
    'New: ' + A('cagr-calculator', 'CAGR Calculator') + ' — the compound annual growth rate from a starting value, an ending value and the time between them, or any of those three worked out from the other three, with time in years, months, days or two dates, a list of values over time, fees and inflation, a forecast, a goal and a ranked comparison of up to three growths.',
    'New: ' + A('401k-calculator', '401(k) Calculator') + ' — your balance at retirement from age, pay, what you put in and your employer match, checked against the 2025, 2026 and 2027 IRS limits including catch-up at 50 and at 60 to 63, with the free match you leave on the table, a goal solver, traditional against Roth, how long the money lasts and the cost of an early withdrawal.',
  ]],
  ['2026-12-06', 'December 6, 2026', [
    'New: ' + A('capital-gains-tax-calculator', 'Capital Gains Tax Calculator') + ' — type your total profit from stocks, crypto or funds (or go sale by sale) and see the federal and state tax for 2025 and 2026, with short-term and long-term gains, losses that offset gains, the 3.8% investment income tax, the home sale exclusion and depreciation on rental property.',
  ]],
  ['2026-12-04', 'December 4, 2026', [
    'Updated: the ' + A('roi-calculator', 'ROI Calculator') + ' and the ' + A('future-value-calculator', 'Future Value Calculator') + ' now have a currency picker, and the Future Value Calculator shows the time and its unit side by side.',
  ]],
  ['2026-12-04', 'December 4, 2026', [
    'New: ' + A('future-value-calculator', 'Future Value Calculator') + ' — what a starting amount and regular deposits or withdrawals grow to, with payments that rise each year, seven compounding options, the result in today\'s money after inflation, and a solver for the starting amount, payment, time or rate you need to reach a goal.',
  ]],
  ['2026-12-03', 'December 3, 2026', [
    'New: ' + A('roi-calculator', 'ROI Calculator') + ' — return on investment and annualized ROI from any two of amount invested, final value, gain and ROI, with fees, income, tax and money added along the way, a comparison of up to three investments, rental property ROI (cap rate and cash-on-cash) and marketing ROI, and an embed code for other sites.',
  ]],
  ['2026-12-03', 'December 3, 2026', [
    'New: ' + A('roth-ira-calculator', 'Roth IRA Calculator') + ' — your 2026 contribution limit from income and filing status (including the 50 and older catch-up), the balance at retirement, Roth against a taxable account and a traditional IRA, a goal solver, and an embed code for other sites.',
    'New: ' + A('no-tax-on-tips-calculator', 'No Tax on Tips Calculator') + ' — the federal deduction on qualified tips, with the official list of jobs and what the final rules exclude.',
  ]],
  ['2026-11-28', 'November 28, 2026', [
    'New: ' + A('income-tax-calculator', 'Income Tax Calculator') + ' — federal refund or tax for 2026 and 2025 with the alternative minimum tax, a searchable list of expenses and taxes that shows what each one saves, a bracket staircase, a refund planner per paycheck, married joint against separate and take-home pay, in your own currency at the rate you type.',
    'New: ' + A('income-tax-calculator/california', 'California Income Tax Calculator') + ' — California and federal tax together from the Franchise Tax Board yearly rules, with the state credits, disability insurance and take-home pay.',
    'New: ' + A('income-tax-calculator/texas', 'Texas Income Tax Calculator') + ' — Texas has no state income tax: the federal refund or tax, payroll taxes and take-home pay.',
  ]],
  ['2026-11-27', 'November 27, 2026', [
    'New: ' + A('self-employment-tax-calculator', 'Self-Employment Tax Calculator') + ' — 2026 self-employment, income and state tax for 1099 and freelance income, by year or month by month, in your own currency at the rate you type; a picture of where the money goes, the Social Security limit, quarterly payments, the income to bill for the take-home pay you want and what to set aside from a payment.',
    'New: ' + A('anova-calculator', 'ANOVA Calculator') + ' — one-way ANOVA, Welch and Kruskal-Wallis from your values or summary numbers, a picture of which groups differ, Tukey, Games-Howell, Bonferroni and Dunn comparisons, assumption checks, the result with each group left out, power and the p-value or critical value from F.',
  ]],
  ['2026-11-26', 'November 26, 2026', [
    'New: ' + A('chi-square-calculator', 'Chi Square Calculator') + ' — test of independence and goodness of fit from a typed table, a pasted table or raw answers, with the p-value, a picture of where the difference comes from, Fisher, Yates and McNemar, effect size, power and the critical value.',
  ]],
  ['2026-11-24', 'November 24, 2026', [
    'New: ' + A('linear-regression-calculator', 'Linear Regression Calculator') + ' — the best-fit line from your X and Y numbers (or pairs, or summary sums) with slope and intercept intervals, R², p-value, predictions in both directions, a scatter plot with the errors drawn as squares, and the points that steer the line.',
    'New: ' + A('correlation-coefficient-calculator', 'Correlation Coefficient Calculator') + ' — Pearson, Spearman and Kendall side by side from your X and Y numbers, with the p-value, interval, a scatter plot with the best-fit line, the points that carry the correlation, the pairs it would take, a prediction from the line and a test against a correlation other than 0.',
  ]],
  ['2026-11-22', 'November 22, 2026', [
    'New: ' + A('serial-dilution-calculator', 'Serial Dilution Calculator') + ' — the concentration of every tube drawn as a row of tubes, the volume to take and diluent to add in each one, a series from X down to Y or your own list, the error along the series, and the count back from a plate.',
    'New: ' + A('retatrutide-dosage-calculator', 'Retatrutide Dosage Calculator') + ' — syringe units from the vial, the water and a dose you type, with your own steps and weeks, vials needed and a syringe drawn to scale. It does arithmetic only and never suggests a dose.',
    'New: ' + A('t-test-calculator', 'T-Test Calculator') + ' — one-sample, paired and two-sample (Welch and pooled side by side) t-tests from pasted numbers or summary statistics, with the p-value, confidence interval, effect size, a picture of your data and how many more people it would take.',
    'New: ' + A('dilution-calculator', 'Dilution Calculator') + ' — concentrate and water for any strength, ratio (1:10, 1 in 10, 10x) or factor, in percent, ppm, mg/mL, molar or fold units, with a flask drawn to scale, the mixing order and the same batch at other ratios.',
    'Fixed: on the ' + A('mg-to-ml-calculator', 'mg to mL Calculator') + ', the error message under the volume box now sits under the whole row instead of half the width.',
    'Changed: the menu group Medication &amp; Dosage is now called Medication &amp; Lab; it holds the mg to mL, dilution and peptide reconstitution calculators.',
  ]],
  ['2026-11-21', 'November 21, 2026', [
    'New: ' + A('mg-to-ml-calculator', 'mg to mL Calculator') + ' — type a dose and the strength printed on the label and see the milliliters on a to-scale syringe, with mL to mg, strength, teaspoons, tablespoons and label strengths read on DailyMed.',
    'New: a Medication &amp; Dosage group in the menu, with the mg to mL calculator and the peptide reconstitution calculator.',
  ]],
  ['2026-11-20', 'November 20, 2026', [
    'Improved: the contact address is now help@calcthis.co on every page, and the feedback button and contact form send to it.',
  ]],
  ['2026-11-14', 'November 14, 2026', [
    'New: ' + A('amortization-calculator', 'Amortization Calculator') + ' — a chart of every payment split into principal and interest, ten payment frequencies, extra payments and a full schedule.',
  ]],
  ['2026-11-13', 'November 13, 2026', [
    'New: ' + A('compound-interest-calculator', 'Compound Interest Calculator') + ' and ' + A('z-score-calculator', 'Z-Score Calculator') + '.',
  ]],
  ['2026-11-12', 'November 12, 2026', [
    'Improved: the 18 unit-conversion pages (for example ' + A('cm-to-inches', 'cm to inches') + ' and ' + A('kg-to-lbs', 'kg to lbs') + ') now have a worked example, a mental shortcut with its measured error, common mistakes and a longer reference table. Definitions come from NIST publications read on this date.',
  ]],
  ['2026-11-11', 'November 11, 2026', [
    'Correction: the ' + A('paycheck-calculator/alaska', 'Alaska paycheck calculator') + ' now withholds the employee unemployment-insurance share (0.50% of wages up to $54,200, at most $271 a year). It was missing before.',
    'Improved: the paycheck pages for states without a wage income tax explain what still comes out of pay; the pages for taxed states show take-home pay at the state minimum wage (US Department of Labor table updated November 5, 2026).',
    'Improved: the random-number pages for 1-3, 1-10, 1-13 and 1-100 now show the average, the spread and the odds of repeats, calculated exactly.',
  ]],
  ['2026-11-10', 'November 10, 2026', [
    'New: ' + A('p-value-calculator', 'P-Value Calculator') + ', ' + A('confidence-interval-calculator', 'Confidence Interval Calculator') + ', ' + A('seconds-to-hours-calculator', 'Seconds to Hours') + ', ' + A('minutes-to-hours-calculator', 'Minutes to Hours') + ' and ' + A('seconds-to-minutes-calculator', 'Seconds to Minutes') + ' calculators.',
  ]],
  ['2026-11-09', 'November 9, 2026', [
    'New: ' + A('unit-price-calculator', 'Unit Price Calculator') + ' — compare products by price per unit and see the best buy.',
    'Improved: twelve existing calculators gained options that other well-known calculators offer.',
  ]],
  ['2026-11-08', 'November 8, 2026', [
    'New: ' + A('markup-calculator', 'Markup') + ', ' + A('profit-margin-calculator', 'Profit Margin') + ', ' + A('discount-calculator', 'Discount') + ', ' + A('commission-calculator', 'Commission') + ' and ' + A('realtor-commission-calculator', 'Realtor Commission') + ' calculators.',
    'Improved: money fields show the currency symbol inside the box, and results follow the same symbol and side as the chosen currency.',
  ]],
  ['2026-11-07', 'November 7, 2026', [
    'New: ' + A('caffeine-calculator', 'Caffeine Calculator') + ', ' + A('caffeine-half-life-calculator', 'Caffeine Half Life') + ', ' + A('fiber-calculator', 'Fiber') + ', ' + A('creatine-calculator', 'Creatine') + ', ' + A('vitamin-d-calculator', 'Vitamin D') + ' and ' + A('body-recomposition-calculator', 'Body Recomposition') + ' calculators.',
    'Improved: a field that depends on another now says so when the other one is empty, instead of staying silent (FFMI, dog food, caffeine half life, fiber, keto, net carbs, calories burned).',
  ]],
  ['2026-11-06', 'November 6, 2026', [
    'New: ' + A('weight-loss-calculator', 'Weight Loss Calculator by Date') + ', ' + A('weight-loss-percentage-calculator', 'Weight Loss Percentage') + ', ' + A('max-heart-rate-calculator', 'Max Heart Rate') + ', ' + A('bulking-calculator', 'Bulking') + ' and ' + A('ffmi-calculator', 'FFMI') + ' calculators.',
  ]],
  ['2026-11-05', 'November 5, 2026', [
    'New: ' + A('dog-food-calculator', 'Dog Food') + ', ' + A('bsa-calculator', 'Body Surface Area') + ', ' + A('intermittent-fasting-calculator', 'Intermittent Fasting') + ', ' + A('keto-calculator', 'Keto') + ', ' + A('net-carb-calculator', 'Net Carb') + ' and ' + A('calories-burned-calculator', 'Calories Burned') + ' calculators.',
  ]],
];
const TITLE = 'What’s New on CalcThis — Updates and Corrections';
const DESC = 'A dated list of the calculators, features and corrections added to CalcThis, newest first, including every fix to a published number.';
const URL = 'https://calcthis.co/whats-new/';
let html = fs.readFileSync(ROOT + 'about/index.html', 'utf8');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
html = html.replace(/<title>[^<]*<\/title>/, '<title>' + esc(TITLE) + '</title>')
  .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + URL + '$2')
  .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + esc(TITLE) + '$2').replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + esc(TITLE) + '$2')
  .replace(/(<meta name="description" content=")[^"]*(")/, '$1' + esc(DESC) + '$2').replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + esc(DESC) + '$2').replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + esc(DESC) + '$2')
  .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + URL + '$2')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: TITLE.replace(/’/g, "'"), url: URL, description: DESC, inLanguage: 'en-US', isPartOf: { '@type': 'WebSite', name: 'CalcThis', url: 'https://calcthis.co/' } }, null, 2) + '\n</script>');
const main = '<main class="legal-page">\n  <div class="legal-content">\n    <h1>What’s new on CalcThis</h1>\n    <p>Every calculator, improvement and correction, newest first. If you find a wrong number, write to <a href="mailto:help@calcthis.co">help@calcthis.co</a>; fixes to published numbers are listed here as corrections.</p>\n' +
  ENTRIES.map((e) => '\n    <h2><time datetime="' + e[0] + '">' + e[1] + '</time></h2>\n    <ul>\n' + e[2].map((x) => '      <li>' + x + '</li>').join('\n') + '\n    </ul>').join('\n') + '\n  </div>\n</main>';
html = html.replace(/<main class="legal-page">[\s\S]*?<\/main>/, main);
fs.mkdirSync(ROOT + 'whats-new', { recursive: true });
fs.writeFileSync(ROOT + 'whats-new/index.html', html);
console.log('ok whats-new', html.length);
