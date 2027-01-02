#!/usr/bin/env node
/* CalcThis static stamp — run before every deploy.
 *
 * What it does (output stays 100% static HTML, no runtime injection):
 *   1. Injects partials/header.html into every page between the markers
 *        <!--HEADER:START-->  ...  <!--HEADER:END-->
 *      and marks the current page's nav link with class="current".
 *   2. Bumps a shared cache-bust version and rewrites every
 *        /assets/style.css?v=N  and  /assets/app.js?v=N
 *      so browsers pick up CSS/JS changes immediately.
 *
 * Run from the repo root:  node build.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// slug = the page's canonical path; used to mark the current nav link.
const PAGES = [
  { file: 'index.html',                        slug: '/' },
  { file: 'board-foot-calculator/index.html',  slug: '/board-foot-calculator/' },
  { file: 'gravel-calculator/index.html',      slug: '/gravel-calculator/' },
  { file: 'sand-calculator/index.html',        slug: '/sand-calculator/' },
  { file: 'topsoil-calculator/index.html',     slug: '/topsoil-calculator/' },
  { file: 'mulch-calculator/index.html',       slug: '/mulch-calculator/' },
  { file: 'concrete-calculator/index.html',    slug: '/concrete-calculator/' },
  { file: 'flooring-calculator/index.html',    slug: '/flooring-calculator/' },
  { file: 'tile-calculator/index.html',        slug: '/tile-calculator/' },
  { file: 'square-footage-calculator/index.html', slug: '/square-footage-calculator/' },
  { file: 'tape-measure-fraction-calculator/index.html', slug: '/tape-measure-fraction-calculator/' },
  { file: 'stair-calculator/index.html', slug: '/stair-calculator/' },
  { file: 'paint-calculator/index.html', slug: '/paint-calculator/' },
  { file: 'wallpaper-calculator/index.html', slug: '/wallpaper-calculator/' },
  { file: 'pace-calculator/index.html',        slug: '/pace-calculator/' },
  { file: 'race-time-predictor/index.html',    slug: '/race-time-predictor/' },
  { file: 'vo2-max-calculator/index.html',     slug: '/vo2-max-calculator/' },
  { file: 'heart-rate-zone-calculator/index.html', slug: '/heart-rate-zone-calculator/' },
  { file: 'zone-2-heart-rate-calculator/index.html', slug: '/zone-2-heart-rate-calculator/' },
  { file: 'bmi-calculator/index.html',         slug: '/bmi-calculator/' },
  { file: 'body-fat-calculator/index.html',    slug: '/body-fat-calculator/' },
  { file: 'ideal-weight-calculator/index.html', slug: '/ideal-weight-calculator/' },
  { file: 'lean-body-mass-calculator/index.html', slug: '/lean-body-mass-calculator/' },
  { file: 'waist-to-hip-ratio-calculator/index.html', slug: '/waist-to-hip-ratio-calculator/' },
  { file: 'gmi-calculator/index.html', slug: '/gmi-calculator/' },
  { file: 'a1c-calculator/index.html', slug: '/a1c-calculator/' },
  { file: 'bmr-calculator/index.html',          slug: '/bmr-calculator/' },
  { file: 'calorie-deficit-calculator/index.html', slug: '/calorie-deficit-calculator/' },
  { file: 'calorie-calculator/index.html',      slug: '/calorie-calculator/' },
  { file: 'tdee-calculator/index.html',        slug: '/tdee-calculator/' },
  { file: 'one-rep-max-calculator/index.html', slug: '/one-rep-max-calculator/' },
  { file: 'sleep-calculator/index.html',       slug: '/sleep-calculator/' },
  { file: 'water-intake-calculator/index.html', slug: '/water-intake-calculator/' },
  { file: 'final-grade-calculator/index.html', slug: '/final-grade-calculator/' },
  { file: 'gpa-calculator/index.html',         slug: '/gpa-calculator/' },
  { file: 'grade-calculator/index.html',       slug: '/grade-calculator/' },
  { file: 'semester-grade-calculator/index.html', slug: '/semester-grade-calculator/' },
  { file: 'test-score-calculator/index.html', slug: '/test-score-calculator/' },
  { file: 'grade-curve-calculator/index.html', slug: '/grade-curve-calculator/' },
  // Legal & info pages
  { file: 'ratio-calculator/index.html', slug: '/ratio-calculator/' },
  { file: 'weighted-average-calculator/index.html', slug: '/weighted-average-calculator/' },
  { file: 'time-average-calculator/index.html', slug: '/time-average-calculator/' },
  { file: 'dice-average-calculator/index.html', slug: '/dice-average-calculator/' },
  { file: 'stock-average-calculator/index.html', slug: '/stock-average-calculator/' },
  { file: 'batting-average-calculator/index.html', slug: '/batting-average-calculator/' },
  { file: 'average-calculator/index.html', slug: '/average-calculator/' },
  { file: 'fraction-calculator/index.html', slug: '/fraction-calculator/' },
  { file: 'standard-deviation-calculator/index.html', slug: '/standard-deviation-calculator/' },
  { file: 'p-value-calculator/index.html',          slug: '/p-value-calculator/' },
  { file: 'confidence-interval-calculator/index.html',          slug: '/confidence-interval-calculator/' },
  { file: 'z-score-calculator/index.html',          slug: '/z-score-calculator/' },
  { file: 't-test-calculator/index.html',          slug: '/t-test-calculator/' },
  { file: 'correlation-coefficient-calculator/index.html',          slug: '/correlation-coefficient-calculator/' },
  { file: 'linear-regression-calculator/index.html',          slug: '/linear-regression-calculator/' },
  { file: 'chi-square-calculator/index.html',          slug: '/chi-square-calculator/' },
  { file: 'anova-calculator/index.html',          slug: '/anova-calculator/' },
  { file: 'scientific-notation-calculator/index.html', slug: '/scientific-notation-calculator/' },
  { file: 'percentage-calculator/index.html', slug: '/percentage-calculator/' },
  { file: 'percentage-change-calculator/index.html', slug: '/percentage-change-calculator/' },
  { file: 'age-calculator/index.html',         slug: '/age-calculator/' },
  { file: 'date-calculator/index.html',        slug: '/date-calculator/' },
  { file: 'time-calculator/index.html',        slug: '/time-calculator/' },
  { file: 'hours-calculator/index.html',       slug: '/hours-calculator/' },
  { file: 'seconds-to-hours-calculator/index.html',          slug: '/seconds-to-hours-calculator/' },
  { file: 'minutes-to-hours-calculator/index.html',          slug: '/minutes-to-hours-calculator/' },
  { file: 'seconds-to-minutes-calculator/index.html',          slug: '/seconds-to-minutes-calculator/' },
  { file: 'overtime-calculator/index.html',    slug: '/overtime-calculator/' },
  { file: 'no-tax-on-overtime-calculator/index.html',          slug: '/no-tax-on-overtime-calculator/' },
  { file: 'no-tax-on-tips-calculator/index.html',          slug: '/no-tax-on-tips-calculator/' },
  { file: 'roth-ira-calculator/index.html',          slug: '/roth-ira-calculator/' },
  { file: 'roi-calculator/index.html',          slug: '/roi-calculator/' },
  { file: 'future-value-calculator/index.html',          slug: '/future-value-calculator/' },
  { file: 'capital-gains-tax-calculator/index.html',          slug: '/capital-gains-tax-calculator/' },
  { file: '401k-calculator/index.html',          slug: '/401k-calculator/' },
  { file: 'cagr-calculator/index.html',          slug: '/cagr-calculator/' },
  { file: 'rule-of-72-calculator/index.html',  slug: '/rule-of-72-calculator/' },
  { file: 'raise-calculator/index.html',  slug: '/raise-calculator/' },
  { file: 'break-even-calculator/index.html',  slug: '/break-even-calculator/' },
  { file: 'property-tax-calculator/index.html',  slug: '/property-tax-calculator/' },
  { file: 'simple-interest-calculator/index.html',          slug: '/simple-interest-calculator/' },
  { file: 'credit-card-payoff-calculator/index.html',          slug: '/credit-card-payoff-calculator/' },
  { file: 'debt-payoff-calculator/index.html',          slug: '/debt-payoff-calculator/' },
  { file: 'car-lease-calculator/index.html',          slug: '/car-lease-calculator/' },
  { file: 'student-loan-payoff-calculator/index.html',          slug: '/student-loan-payoff-calculator/' },
  { file: 'rmd-calculator/index.html',          slug: '/rmd-calculator/' },
  { file: 'coast-fire-calculator/index.html',          slug: '/coast-fire-calculator/' },
  { file: 'loan-payoff-calculator/index.html',          slug: '/loan-payoff-calculator/' },
  { file: 'mortgage-payoff-calculator/index.html',          slug: '/mortgage-payoff-calculator/' },
  { file: 'present-value-calculator/index.html',          slug: '/present-value-calculator/' },
  { file: 'net-present-value-calculator/index.html',          slug: '/net-present-value-calculator/' },
  { file: 'cd-calculator/index.html',          slug: '/cd-calculator/' },
  { file: 'fers-retirement-calculator/index.html',          slug: '/fers-retirement-calculator/' },
  { file: 'california-tax-bracket-calculator/index.html',          slug: '/california-tax-bracket-calculator/' },
  { file: 'college-savings-calculator/index.html',          slug: '/college-savings-calculator/' },
  { file: 'solo-401k-calculator/index.html',          slug: '/solo-401k-calculator/' },
  { file: 'heloc-calculator/index.html',          slug: '/heloc-calculator/' },
  { file: 'dividend-calculator/index.html',          slug: '/dividend-calculator/' },
  { file: 'irr-calculator/index.html',          slug: '/irr-calculator/' },
  { file: 'down-payment-calculator/index.html',          slug: '/down-payment-calculator/' },
  { file: 'home-affordability-calculator/index.html',          slug: '/home-affordability-calculator/' },
  { file: 'debt-to-income-calculator/index.html',          slug: '/debt-to-income-calculator/' },
  { file: 'car-loan-payoff-calculator/index.html',          slug: '/car-loan-payoff-calculator/' },
  { file: 'net-worth-calculator/index.html',          slug: '/net-worth-calculator/' },
  { file: 'auto-loan-refinance-calculator/index.html',          slug: '/auto-loan-refinance-calculator/' },
  { file: 'cash-out-refinance-calculator/index.html',          slug: '/cash-out-refinance-calculator/' },
  { file: 'salary-calculator/index.html',      slug: '/salary-calculator/' },
  { file: 'markup-calculator/index.html',          slug: '/markup-calculator/' },
  { file: 'profit-margin-calculator/index.html',          slug: '/profit-margin-calculator/' },
  { file: 'discount-calculator/index.html',          slug: '/discount-calculator/' },
  { file: 'commission-calculator/index.html',          slug: '/commission-calculator/' },
  { file: 'realtor-commission-calculator/index.html',          slug: '/realtor-commission-calculator/' },
  { file: 'unit-price-calculator/index.html',          slug: '/unit-price-calculator/' },
  { file: 'compound-interest-calculator/index.html',          slug: '/compound-interest-calculator/' },
  { file: 'amortization-calculator/index.html',          slug: '/amortization-calculator/' },
  { file: 'self-employment-tax-calculator/index.html',          slug: '/self-employment-tax-calculator/' },
  { file: 'income-tax-calculator/index.html',          slug: '/income-tax-calculator/' },
  { file: 'income-tax-calculator/california/index.html',          slug: '/income-tax-calculator/california/' },
  { file: 'income-tax-calculator/texas/index.html',          slug: '/income-tax-calculator/texas/' },
  { file: 'mg-to-ml-calculator/index.html', slug: '/mg-to-ml-calculator/' },
  { file: 'dilution-calculator/index.html', slug: '/dilution-calculator/' },
  { file: 'retatrutide-dosage-calculator/index.html', slug: '/retatrutide-dosage-calculator/' },
  { file: 'serial-dilution-calculator/index.html', slug: '/serial-dilution-calculator/' },
  { file: 'triangle-calculator/index.html',    slug: '/triangle-calculator/' },
  { file: 'mortgage-calculator/index.html',    slug: '/mortgage-calculator/' },
  { file: 'loan-calculator/index.html',        slug: '/loan-calculator/' },
  { file: 'auto-loan-calculator/index.html',   slug: '/auto-loan-calculator/' },
  { file: 'car-sales-tax-calculator/index.html', slug: '/car-sales-tax-calculator/' },
  { file: 'tip-calculator/index.html',   slug: '/tip-calculator/' },
  { file: 'how-much-to-tip/index.html', slug: '/how-much-to-tip/' },
  { file: 'how-much-to-tip/hairdresser/index.html', slug: '/how-much-to-tip/hairdresser/' },
  { file: 'how-much-to-tip/barber/index.html', slug: '/how-much-to-tip/barber/' },
  { file: 'how-much-to-tip/tattoo-artist/index.html', slug: '/how-much-to-tip/tattoo-artist/' },
  { file: 'how-much-to-tip/massage-therapist/index.html', slug: '/how-much-to-tip/massage-therapist/' },
  { file: 'how-much-to-tip/dog-groomer/index.html', slug: '/how-much-to-tip/dog-groomer/' },
  { file: 'how-much-to-tip/uber-driver/index.html', slug: '/how-much-to-tip/uber-driver/' },
  { file: 'how-much-to-tip/movers/index.html', slug: '/how-much-to-tip/movers/' },
  { file: 'how-much-to-tip/valet/index.html', slug: '/how-much-to-tip/valet/' },
  { file: 'tipping-in/canada/index.html', slug: '/tipping-in/canada/' },
  { file: 'tipping-in/italy/index.html', slug: '/tipping-in/italy/' },
  { file: 'tipping-in/japan/index.html', slug: '/tipping-in/japan/' },
  { file: 'paycheck-calculator/index.html',   slug: '/paycheck-calculator/' },
  { file: 'sales-tax-calculator/chicago/index.html', slug: '/sales-tax-calculator/chicago/' },
  { file: 'sales-tax-calculator/las-vegas/index.html', slug: '/sales-tax-calculator/las-vegas/' },
  { file: 'sales-tax-calculator/los-angeles/index.html', slug: '/sales-tax-calculator/los-angeles/' },
  { file: 'sales-tax-calculator/michigan/index.html', slug: '/sales-tax-calculator/michigan/' },
  { file: 'sales-tax-calculator/north-carolina/index.html', slug: '/sales-tax-calculator/north-carolina/' },
  { file: 'sales-tax-calculator/virginia/index.html', slug: '/sales-tax-calculator/virginia/' },
  { file: 'sales-tax-calculator/florida/index.html', slug: '/sales-tax-calculator/florida/' },
  { file: 'sales-tax-calculator/new-york-city/index.html', slug: '/sales-tax-calculator/new-york-city/' },
  { file: 'sales-tax-calculator/texas/index.html', slug: '/sales-tax-calculator/texas/' },
  { file: 'sales-tax-calculator/california/index.html', slug: '/sales-tax-calculator/california/' },
  { file: 'tablespoons-to-teaspoons/index.html', slug: '/tablespoons-to-teaspoons/' },
  { file: 'acres-to-sq-ft/index.html', slug: '/acres-to-sq-ft/' },
  { file: 'tablespoons-to-ml/index.html', slug: '/tablespoons-to-ml/' },
  { file: 'mb-to-gb/index.html', slug: '/mb-to-gb/' },
  { file: 'kb-to-mb/index.html', slug: '/kb-to-mb/' },
  { file: 'cups-to-grams/index.html', slug: '/cups-to-grams/' },
  { file: 'feet-to-inches/index.html', slug: '/feet-to-inches/' },
  { file: 'yards-to-meters/index.html', slug: '/yards-to-meters/' },
  { file: 'liters-to-quarts/index.html', slug: '/liters-to-quarts/' },
  { file: 'celsius-to-kelvin/index.html', slug: '/celsius-to-kelvin/' },
  { file: 'knots-to-mph/index.html', slug: '/knots-to-mph/' },
  { file: 'cups-to-tablespoons/index.html', slug: '/cups-to-tablespoons/' },
  { file: 'cm-to-inches/index.html', slug: '/cm-to-inches/' },
  { file: 'kg-to-lbs/index.html', slug: '/kg-to-lbs/' },
  { file: 'celsius-to-fahrenheit/index.html', slug: '/celsius-to-fahrenheit/' },
  { file: 'mm-to-inches/index.html', slug: '/mm-to-inches/' },
  { file: 'grams-to-ounces/index.html', slug: '/grams-to-ounces/' },
  { file: 'ml-to-oz/index.html', slug: '/ml-to-oz/' },
  { file: 'random-number-generator/index.html', slug: '/random-number-generator/' },
  { file: 'random-number-generator-1-100/index.html', slug: '/random-number-generator-1-100/' },
  { file: 'random-number-generator-1-10/index.html', slug: '/random-number-generator-1-10/' },
  { file: 'random-number-generator-1-3/index.html', slug: '/random-number-generator-1-3/' },
  { file: 'random-number-generator-1-13/index.html', slug: '/random-number-generator-1-13/' },
  { file: 'random-number-generator-no-repeats/index.html', slug: '/random-number-generator-no-repeats/' },
  { file: 'random-number-generator-wheel/index.html', slug: '/random-number-generator-wheel/' },
  { file: 'unit-converter/index.html', slug: '/unit-converter/' },
  { file: 'length-converter/index.html', slug: '/length-converter/' },
  { file: 'weight-converter/index.html', slug: '/weight-converter/' },
  { file: 'volume-converter/index.html', slug: '/volume-converter/' },
  { file: 'temperature-converter/index.html', slug: '/temperature-converter/' },
  { file: 'area-converter/index.html', slug: '/area-converter/' },
  { file: 'speed-converter/index.html', slug: '/speed-converter/' },
  { file: 'data-storage-converter/index.html', slug: '/data-storage-converter/' },
  { file: 'cooking-converter/index.html', slug: '/cooking-converter/' },
  { file: 'px-to-rem-converter/index.html', slug: '/px-to-rem-converter/' },
  { file: 'sales-tax-calculator/minnesota/index.html', slug: '/sales-tax-calculator/minnesota/' },
  { file: 'sales-tax-calculator/ohio/index.html', slug: '/sales-tax-calculator/ohio/' },
  { file: 'sales-tax-calculator/missouri/index.html', slug: '/sales-tax-calculator/missouri/' },
  { file: 'sales-tax-calculator/index.html', slug: '/sales-tax-calculator/' },
  { file: 'sales-tax-calculator/new-jersey/index.html', slug: '/sales-tax-calculator/new-jersey/' },
  { file: 'recipe-converter/index.html',       slug: '/recipe-converter/' },
  { file: 'turkey-cooking-time-calculator/index.html', slug: '/turkey-cooking-time-calculator/' },
  { file: 'turkey-thawing-time-calculator/index.html', slug: '/turkey-thawing-time-calculator/' },
  { file: 'turkey-size-calculator/index.html', slug: '/turkey-size-calculator/' },
  { file: 'macro-calculator/index.html',      slug: '/macro-calculator/' },
  { file: 'peptide-reconstitution-calculator/index.html', slug: '/peptide-reconstitution-calculator/' },
  { file: 'steps-to-miles-calculator/index.html', slug: '/steps-to-miles-calculator/' },
  { file: 'dog-age-calculator/index.html', slug: '/dog-age-calculator/' },
  { file: 'cat-age-calculator/index.html', slug: '/cat-age-calculator/' },
  { file: 'calories-burned-calculator/index.html', slug: '/calories-burned-calculator/' },
  { file: 'calories-burned-walking-calculator/index.html', slug: '/calories-burned-walking-calculator/' },
  { file: 'calories-burned-running-calculator/index.html', slug: '/calories-burned-running-calculator/' },
  { file: 'keto-calculator/index.html', slug: '/keto-calculator/' },
  { file: 'net-carb-calculator/index.html', slug: '/net-carb-calculator/' },
  { file: 'intermittent-fasting-calculator/index.html', slug: '/intermittent-fasting-calculator/' },
  { file: 'bsa-calculator/index.html', slug: '/bsa-calculator/' },
  { file: 'dog-food-calculator/index.html', slug: '/dog-food-calculator/' },
  { file: 'ffmi-calculator/index.html', slug: '/ffmi-calculator/' },
  { file: 'bulking-calculator/index.html', slug: '/bulking-calculator/' },
  { file: 'weight-loss-calculator/index.html', slug: '/weight-loss-calculator/' },
  { file: 'weight-loss-percentage-calculator/index.html', slug: '/weight-loss-percentage-calculator/' },
  { file: 'max-heart-rate-calculator/index.html', slug: '/max-heart-rate-calculator/' },
  { file: 'caffeine-calculator/index.html', slug: '/caffeine-calculator/' },
  { file: 'caffeine-half-life-calculator/index.html', slug: '/caffeine-half-life-calculator/' },
  { file: 'fiber-calculator/index.html', slug: '/fiber-calculator/' },
  { file: 'creatine-calculator/index.html', slug: '/creatine-calculator/' },
  { file: 'vitamin-d-calculator/index.html', slug: '/vitamin-d-calculator/' },
  { file: 'body-recomposition-calculator/index.html', slug: '/body-recomposition-calculator/' },
  { file: 'protein-intake-calculator/index.html', slug: '/protein-intake-calculator/' },
  { file: 'blog/index.html',            slug: '/blog/' },
  { file: 'blog/how-much-gravel-do-i-need-for-a-driveway/index.html', slug: '/blog/how-much-gravel-do-i-need-for-a-driveway/' },
  { file: 'blog/how-much-mulch-do-i-need/index.html', slug: '/blog/how-much-mulch-do-i-need/' },
  { file: 'blog/how-much-topsoil-do-i-need/index.html', slug: '/blog/how-much-topsoil-do-i-need/' },
  { file: 'blog/how-much-concrete-do-i-need/index.html', slug: '/blog/how-much-concrete-do-i-need/' },
  { file: 'blog/how-much-sand-do-i-need/index.html', slug: '/blog/how-much-sand-do-i-need/' },
  { file: 'blog/how-much-flooring-do-i-need/index.html', slug: '/blog/how-much-flooring-do-i-need/' },
  { file: 'blog/how-to-calculate-your-macros/index.html', slug: '/blog/how-to-calculate-your-macros/' },
  { file: 'blog/what-is-zone-2-heart-rate/index.html',   slug: '/blog/what-is-zone-2-heart-rate/' },
  { file: 'blog/what-is-one-rep-max/index.html',         slug: '/blog/what-is-one-rep-max/' },
  { file: 'blog/how-to-calculate-your-tdee/index.html',  slug: '/blog/how-to-calculate-your-tdee/' },
  { file: 'blog/how-to-calculate-your-body-fat-percentage/index.html', slug: '/blog/how-to-calculate-your-body-fat-percentage/' },
  { file: 'blog/what-is-bmi/index.html', slug: '/blog/what-is-bmi/' },
  { file: 'blog/how-many-calories-to-lose-weight/index.html', slug: '/blog/how-many-calories-to-lose-weight/' },
  { file: 'blog/how-to-calculate-your-exact-age/index.html', slug: '/blog/how-to-calculate-your-exact-age/' },
  { file: 'blog/how-much-should-i-weigh/index.html', slug: '/blog/how-much-should-i-weigh/' },
  { file: 'blog/how-to-calculate-the-number-of-days-between-two-dates/index.html', slug: '/blog/how-to-calculate-the-number-of-days-between-two-dates/' },
  { file: 'blog/how-to-add-fractions-on-a-tape-measure/index.html', slug: '/blog/how-to-add-fractions-on-a-tape-measure/' },
  { file: 'blog/what-is-vo2-max/index.html', slug: '/blog/what-is-vo2-max/' },
  { file: 'blog/how-many-steps-are-in-a-mile/index.html', slug: '/blog/how-many-steps-are-in-a-mile/' },
  { file: 'blog/how-much-protein-do-i-need/index.html', slug: '/blog/how-much-protein-do-i-need/' },
  { file: 'blog/how-to-calculate-square-footage/index.html', slug: '/blog/how-to-calculate-square-footage/' },
  { file: 'blog/how-to-calculate-stair-rise-and-run/index.html', slug: '/blog/how-to-calculate-stair-rise-and-run/' },
  { file: 'blog/what-is-lean-body-mass/index.html', slug: '/blog/what-is-lean-body-mass/' },
  { file: 'blog/what-is-waist-to-hip-ratio/index.html', slug: '/blog/what-is-waist-to-hip-ratio/' },
  { file: 'blog/what-is-a-weighted-average/index.html', slug: '/blog/what-is-a-weighted-average/' },
  { file: 'blog/how-to-curve-grades/index.html', slug: '/blog/how-to-curve-grades/' },
  { file: 'about/index.html',           slug: '/about/' },
  { file: 'whats-new/index.html',       slug: '/whats-new/' },
  { file: 'contact/index.html',         slug: '/contact/' },
  { file: 'privacy-policy/index.html',  slug: '/privacy-policy/' },
  { file: 'terms-of-use/index.html',    slug: '/terms-of-use/' },
];
// paycheck state pages (generated by md-files/gen-paycheck-page.js)
try { fs.readdirSync(path.join(__dirname, 'paycheck-calculator'), { withFileTypes: true }).forEach(function (d) { if (d.isDirectory()) PAGES.push({ file: 'paycheck-calculator/' + d.name + '/index.html', slug: '/paycheck-calculator/' + d.name + '/' }); }); } catch (e) {}

// ---- MANDATORY unit-toggle gate — runs before anything else touches disk ----
// Enforces md-files/calcthis-blog-article.md Step 5.5 / Rule #0.5. This exists because
// the same mistake shipped repeatedly before anyone thought to check it in tooling
// instead of by hand — most recently 2026-09-15, when a whole reference table
// ("1 acre | 43,560 sq ft") shipped with zero .u wraps because it "looked like" it
// already covered both systems by listing several rows. It didn't: every row showed
// one fixed fact regardless of which toggle button was selected.
//
// This is a real tokenizer, not a flat regex strip. It walks blog-content tag by tag
// with a stack, so nesting (a table inside a list, a span inside a stat block, whatever
// future markup shape) is handled by true ancestry, not by hoping a lazy regex matches
// the right closing tag. It checks TWO separate things:
//
//   A. Every class="u" element (any tag) has both data-imp and data-met, data-met never
//      leaks a bare imperial word, and — for simple single-number values AND numeric
//      ranges ("4-6 inches") — the metric side is actually the correct conversion
//      (single value: >5% off fails; range: >25% off fails, since round-number ranges
//      are routinely restated as round numbers on both sides, e.g. "5-10 lb" / "2-5 kg").
//   B. Every unit-bearing number ANYWHERE in .blog-content is inside a .u element,
//      UNLESS it sits in one of exactly four structural positions — the only ones
//      Step A in the skill file allows to stay bare:
//        1. A heading (h1-h4) or <summary> (FAQ question) naming a unit without it
//           being a converted value.
//        2. Inside an <svg> — diagram label text is laid out by fixed x/y coordinates;
//           swapping it via JS would break the diagram, and this codebase has never
//           toggled diagram text.
//        3. Inside <div class="formula"> — formula-internal constants (Step A #1).
//        4. Column 0 of a <table class="dtable"> row — the row's label/unit name
//           (e.g. "1 acre"), not a converted value (Step A #2, proper-noun-like).
//
// Verified against every live article before being enabled (2026-09-15): found and
// fixed 11 genuine pre-existing gaps this way, then re-ran until it hit zero failures
// on the whole site, twice, including a deliberate sabotage test (stripped a real .u
// wrap back out of the square-footage table) to confirm the tokenizer actually catches
// the failure shape it's meant to catch, not just pass silently.
//
// Any violation stops the ENTIRE build — no pages are stamped, no version bump, no
// IndexNow ping — until it's fixed. This is deliberately not a warning. It does NOT
// (and cannot) verify whether a value should have been wrapped in the first place —
// that judgment call is still Step A in the skill file, done by hand, every article.
(function checkUnitToggles() {
  const blogDir = path.join(ROOT, 'blog');
  if (!fs.existsSync(blogDir)) return;
  const failures = [];
  const IMP_WORD = /\b(inch|inches|foot|feet|mile|miles|yard|yards|pound|pounds|lb|lbs|ton|tons)\b/i;
  const SPAN_RE = /<[a-zA-Z][\w-]*\b[^>]*\bclass=["'][^"']*\bu\b[^"']*["'][^>]*>/g;
  const ATTR_RE = /(data-imp|data-met)=(?:"([^"]*)"|'([^']*)')/g;
  const UNIT_RE = /\d[\d,.]*\s*(?:sq\s?ft|square\s+f(?:oot|eet)|ft²|feet|foot|inch(?:es)?|yards?|acres?|miles?|lbs?|pounds?|tons?|psi|sq\s?yd|cubic\s+yards?|yd³|m²|sq\s?m(?:etre|eter)?s?|square\s+met(?:re|er)s?|cm|mm|km|kg|hectares?|m³|cubic\s+met(?:re|er)s?)\b/gi;
  const VOID_TAGS = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'source', 'track', 'wbr']);
  const TOKEN_RE = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g;
  const TAGNAME_RE = /^<\/?([a-zA-Z][\w-]*)/;
  const CLASS_RE = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/;
  const FACTORS = { in: 2.54, inch: 2.54, inches: 2.54, ft: 30.48, foot: 30.48, feet: 30.48,
    lb: 0.453592, lbs: 0.453592, pound: 0.453592, pounds: 0.453592,
    mi: 1.609344, mile: 1.609344, miles: 1.609344, yd: 0.9144, yard: 0.9144, yards: 0.9144 };
  const TARGET_UNIT = { in: 'cm', inch: 'cm', inches: 'cm', ft: 'cm', foot: 'cm', feet: 'cm',
    lb: 'kg', lbs: 'kg', pound: 'kg', pounds: 'kg',
    mi: 'km', mile: 'km', miles: 'km', yd: 'm', yard: 'm', yards: 'm' };

  function hasClass(tagText, cls) {
    const m = CLASS_RE.exec(tagText);
    if (!m) return false;
    const val = m[1] !== undefined ? m[1] : m[2];
    return new RegExp('\\b' + cls + '\\b').test(val);
  }

  // Walks `body` (the .blog-content inner HTML) and returns every unit-bearing number
  // that is NOT inside one of: a .u-class element, <div class="formula">, <svg>, h1-h4,
  // <summary>, or table-column-0 — the exhaustive exemption list documented above.
  function findBareUnitText(body) {
    const tokens = body.match(TOKEN_RE) || [];
    const stack = [];
    let inDtable = 0, cellIndexInRow = -1;
    const hits = [];
    for (const tok of tokens) {
      if (tok[0] !== '<') {
        if (!stack.some(function (s) { return s.exempt; })) {
          UNIT_RE.lastIndex = 0;
          let m;
          while ((m = UNIT_RE.exec(tok))) hits.push(m[0]);
        }
        continue;
      }
      if (tok.slice(0, 4) === '<!--') continue;
      const isClose = tok[1] === '/';
      const nameM = TAGNAME_RE.exec(tok);
      const name = nameM ? nameM[1].toLowerCase() : '';
      const selfClose = /\/>\s*$/.test(tok) || VOID_TAGS.has(name);
      if (isClose) {
        for (let i = stack.length - 1; i >= 0; i--) {
          if (stack[i].name === name) { stack.length = i; break; }
        }
        if (name === 'table' && inDtable > 0) inDtable--;
        if (name === 'tr') cellIndexInRow = -1;
      } else {
        let exempt = false;
        if (hasClass(tok, 'u')) exempt = true;
        if (name === 'div' && hasClass(tok, 'formula')) exempt = true;
        if (name === 'svg') exempt = true;
        if (/^h[1-4]$/.test(name)) exempt = true;
        if (name === 'summary') exempt = true;
        if (name === 'table' && hasClass(tok, 'dtable')) inDtable++;
        if (name === 'tr' && inDtable > 0) cellIndexInRow = 0;
        if ((name === 'td' || name === 'th') && inDtable > 0 && cellIndexInRow >= 0) {
          if (cellIndexInRow === 0) exempt = true;
          cellIndexInRow++;
        }
        if (!selfClose) stack.push({ name: name, exempt: exempt });
      }
    }
    return hits;
  }

  function checkOneNumber(impVal, impUnit, metVal, metUnit, label, rel, dataImp, dataMet, tolerance) {
    const factor = FACTORS[impUnit];
    let expectedUnit = TARGET_UNIT[impUnit];
    if (!factor || !expectedUnit) return;
    let expected = impVal * factor;
    let actualMetUnit = metUnit;
    if (expectedUnit === 'cm' && actualMetUnit === 'mm') expected *= 10;
    if (expectedUnit === 'm' && actualMetUnit === 'km') expected /= 1000;
    if (expectedUnit === 'cm' && actualMetUnit === 'm') { expected /= 100; }
    else if (expectedUnit !== actualMetUnit && !(expectedUnit === 'cm' && actualMetUnit === 'mm')) {
      failures.push(rel + ': unit family mismatch' + label + ' -> data-imp="' + dataImp + '" data-met="' + dataMet + '"');
      return;
    }
    const pctOff = Math.abs(expected - metVal) / expected;
    if (pctOff > tolerance) {
      failures.push(rel + ': conversion looks wrong' + label + ' (off by ' + (pctOff * 100).toFixed(1) + '%) -> data-imp="' + dataImp + '" data-met="' + dataMet + '" (expected ~' + expected.toFixed(2) + ' ' + actualMetUnit + ')');
    }
  }

  function checkNumericPair(dataImp, dataMet, rel) {
    const impM = dataImp.trim().match(/^~?\s*([\d.]+)\s*(in|inch|inches|ft|foot|feet|lb|lbs|pound|pounds|mi|mile|miles|yd|yards?)\.?$/i);
    const metM = dataMet.trim().match(/^~?\s*([\d.]+)\s*(cm|mm|km|kg|g|m|metres?|meters?)\.?$/i);
    if (impM && metM) {
      const impUnit = impM[2].toLowerCase();
      const metUnit = metM[2].toLowerCase().replace(/s$/, '').replace(/^metre|^meter/, 'm');
      checkOneNumber(parseFloat(impM[1]), impUnit, parseFloat(metM[1]), metUnit, '', rel, dataImp, dataMet, 0.05);
      return;
    }
    // range: "4-6 inches" vs "10-15 cm" — both endpoints checked independently, wider
    // 25% tolerance since ranges are routinely restated as round numbers on both sides.
    const rangeImpM = dataImp.trim().match(/^~?\s*([\d.]+)\s*[-–]\s*([\d.]+)\s*(in|inch|inches|ft|foot|feet|lb|lbs|pound|pounds|mi|mile|miles|yd|yards?)\+?\.?$/i);
    const rangeMetM = dataMet.trim().match(/^~?\s*([\d.]+)\s*[-–]\s*([\d.]+)\s*(cm|mm|km|kg|g|m|metres?|meters?)\+?\.?$/i);
    if (rangeImpM && rangeMetM) {
      const impUnit = rangeImpM[3].toLowerCase();
      const metUnit = rangeMetM[3].toLowerCase().replace(/s$/, '').replace(/^metre|^meter/, 'm');
      checkOneNumber(parseFloat(rangeImpM[1]), impUnit, parseFloat(rangeMetM[1]), metUnit, ' (range low)', rel, dataImp, dataMet, 0.25);
      checkOneNumber(parseFloat(rangeImpM[2]), impUnit, parseFloat(rangeMetM[2]), metUnit, ' (range high)', rel, dataImp, dataMet, 0.25);
    }
    // otherwise: too ambiguous (compound ft+in, multi-clause sentences) — skip, same as always
  }

  for (const slug of fs.readdirSync(blogDir)) {
    const fp = path.join(blogDir, slug, 'index.html');
    if (!fs.existsSync(fp)) continue;
    const html = fs.readFileSync(fp, 'utf8');
    const rel = 'blog/' + slug + '/index.html';
    let m;
    SPAN_RE.lastIndex = 0;
    while ((m = SPAN_RE.exec(html))) {
      const tag = m[0];
      const attrs = {};
      let a;
      ATTR_RE.lastIndex = 0;
      while ((a = ATTR_RE.exec(tag))) attrs[a[1]] = a[2] !== undefined ? a[2] : a[3];
      if (!('data-imp' in attrs) || !('data-met' in attrs)) {
        failures.push(rel + ': a class="u" element is missing data-imp or data-met -> ' + tag.slice(0, 120));
        continue;
      }
      if (attrs['data-imp'] !== attrs['data-met'] && IMP_WORD.test(attrs['data-met'])) {
        failures.push(rel + ': data-met contains an imperial word ("inch"/"foot"/"feet") -> data-met="' + attrs['data-met'].slice(0, 140) + '"');
      }
      if (attrs['data-imp'] !== attrs['data-met']) {
        checkNumericPair(attrs['data-imp'], attrs['data-met'], rel);
      }
    }

    const contentMatch = html.match(/<div class="blog-content">([\s\S]*?)<\/div><!-- \/blog-content -->/);
    if (contentMatch) {
      findBareUnitText(contentMatch[1]).forEach(function (hit) {
        failures.push(rel + ': unit-bearing number left outside any class="u" element -> "' + hit + '" (wrap it in .u — see calcthis-blog-article.md Step A; "it looks exempt" is not a valid reason to skip this)');
      });
    }
  }

  if (failures.length) {
    console.error('\n⛔ UNIT TOGGLE GATE FAILED — build stopped, nothing was written.\n');
    failures.forEach(function (f) { console.error('  - ' + f); });
    console.error('\nSee md-files/calcthis-blog-article.md → Step 5.5. Fix every line above, then re-run node build.js.\n');
    process.exit(1);
  }
})();

// ---- MANDATORY field-height gate — runs before anything else touches disk ----
// Enforces md-files/calcthis-design-system.md "Any .csel-btn override — height MUST match".
// `.inp input`, `.csel-btn`, and `.sel select` (every text field, custom dropdown, and native
// select on the site) all get their box height from one shared token, `var(--field-h)` in
// `:root` — never from font-size + padding math. This is a structural fix, not a guideline:
// because height comes from an explicit `height:var(--field-h)` declaration, no page-specific
// font-size or padding override can ever shrink or grow the control's height, even by accident
// — only an explicit `height:` re-declaration in style.css could, and this gate forbids that.
//
// Found 2026-09-15 on `tape-measure-fraction-calculator`: a page-specific `.csel-btn` override
// dropped `font-size` from 16px to 14px to fit a narrow column, which (before this fix) shrank
// the button's line-height and therefore its total height 3px below the sibling Feet/Inches
// inputs and the Round-to dropdown — a visible misalignment the user caught from a screenshot.
// The one-off fix (drop the font-size override) closed that single instance; this gate closes
// the whole failure class by making height structurally independent of font-size/padding.
(function checkFieldHeight() {
  const cssPath = path.join(ROOT, 'assets', 'style.css');
  if (!fs.existsSync(cssPath)) return;
  const css = fs.readFileSync(cssPath, 'utf8');
  const RULE_RE = /([^{}]+)\{([^{}]*)\}/g;
  const TARGET_RE = /(^|[\s,>+~])(\.inp\s+input|\.csel-btn|\.sel\s+select)(\b|$)/;
  const failures = [];
  let m;
  while ((m = RULE_RE.exec(css))) {
    const selector = m[1].trim();
    const body = m[2];
    if (!TARGET_RE.test(selector)) continue;
    const heightM = /height\s*:\s*([^;]+)/.exec(body);
    if (heightM && heightM[1].trim() !== 'var(--field-h)') {
      failures.push('style.css: "' + selector + '" sets height:' + heightM[1].trim() + ' — every .inp input / .csel-btn / .sel select rule must use height:var(--field-h), or not declare height at all. See calcthis-design-system.md.');
    }
  }
  if (failures.length) {
    console.error('\n⛔ FIELD-HEIGHT GATE FAILED — build stopped, nothing was written.\n');
    failures.forEach(function (f) { console.error('  - ' + f); });
    console.error('\nFix every line above, then re-run node build.js.\n');
    process.exit(1);
  }
})();

// ---- MANDATORY field-spacing gate — runs before anything else touches disk ----
// Every .fld (a <label> OR a <div>) must get its bottom spacing from ONE global rule in
// style.css. It was once scoped to label.fld only, so any <div class="fld"> on a page without
// its own page-level fld rule shipped with NO gap at all (VO2 Max, then Standard Deviation,
// 2026-10-05, after the user had to point it out repeatedly). This gate fails the build if the
// base rule is ever narrowed back to label.fld or removed.
(function checkFldSpacing() {
  const cssPath = path.join(ROOT, 'assets', 'style.css');
  if (!fs.existsSync(cssPath)) return;
  const css = fs.readFileSync(cssPath, 'utf8');
  if (!/(^|\n)\s*\.fld\{[^}]*margin-bottom:\s*15px/.test(css)) {
    console.error('\n\u26d4 FIELD-SPACING GATE FAILED \u2014 build stopped, nothing was written.\n');
    console.error('  - style.css must contain the GLOBAL rule ".fld{display:block;margin-bottom:15px}" (not scoped to label.fld). See calcthis-design-system.md "Field spacing".\n');
    process.exit(1);
  }
})();

// ---- MANDATORY picker-design gate (2026-11-04) ----
// A STATE / COUNTRY / PLACE / COUNTY picker is ALWAYS the design-system typeahead (.st-ta: the field itself is the input, round clear
// X, type-to-filter list) exactly like the paycheck State field. The car sales tax page shipped a .csel[data-search] dropdown with a
// separate "Search state" box instead and the user had to point it out ("make sure this never happens again"). The only searchable
// .csel allowed are the currency pickers (#slCur, #mkCur, #pmCur, #dcCur, #cmCur, #rtCur, #upCur, #tpCur, #icCur, #amCur, #seCur, #fvCur, #roCur, #siCur, #rzCur, #beCur, #ptCur, #hcCur, #dvCur, #irCur). This gate fails the build if any page or app.js builds another one.
(function checkPickerDesign() {
  const failures = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'md-files' || e.name === 'assets') return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); return; }
      if (e.name !== 'index.html') return;
      const h = fs.readFileSync(full, 'utf8');
      const re = /<div class="csel[^"]*"[^>]*>/g; let m;
      while ((m = re.exec(h))) {
        if (!/data-search/.test(m[0])) continue;
        const id = (/id="([^"]+)"/.exec(m[0]) || [])[1];
        if (id !== 'slCur' && id !== 'slnCur' && id !== 'rmCur' && id !== 'seCur' && id !== 'mkCur' && id !== 'pmCur' && id !== 'dcCur' && id !== 'cmCur' && id !== 'rtCur' && id !== 'upCur' && id !== 'tpCur' && id !== 'icCur' && id !== 'amCur' && id !== 'itCur' && id !== 'fvCur' && id !== 'roCur' && id !== 'siCur' && id !== 'cdCur' && id !== 'lpCur' && id !== 'nwCur' && id !== 'rfCur' && id !== 'r72Cur' && id !== 'rzCur' && id !== 'beCur' && id !== 'ptCur' && id !== 'mpCur' && id !== 'prvCur' && id !== 'npvCur' && id !== 'cxCur' && id !== 'hcCur' && id !== 'dvCur' && id !== 'irCur' && id !== 'dpCur' && id !== 'afCur' && id !== 'dtCur' && id !== 'dbCur' && id !== 'lsCur' && id !== 'cfCur') failures.push(path.relative(ROOT, full) + ': .csel[data-search] id="' + (id || '?') + '" — a state / place / county / country picker must be the .st-ta typeahead (calcthis-design-system.md "Typeahead field")');
      }
    });
  })(ROOT);
  const appPath = path.join(ROOT, 'assets', 'app.js');
  if (fs.existsSync(appPath)) {
    const a = fs.readFileSync(appPath, 'utf8');
    ['Search state', 'Search country', 'Search county', 'Search place', 'Search city'].forEach(function (t) { if (a.indexOf('placeholder="' + t + '"') >= 0) failures.push('assets/app.js builds a "' + t + '" box inside a dropdown — use the .st-ta typeahead'); });
  }
  if (failures.length) {
    console.error('\n\u26d4 PICKER-DESIGN GATE FAILED \u2014 build stopped, nothing was written.\n');
    failures.forEach(function (f) { console.error('  - ' + f); });
    console.error('\nUse the paycheck State picker pattern (initPayCalc: pcStateIn / pcState hidden / pcStateList) and rerun node build.js.\n');
    process.exit(1);
  }
})();

// ---- MANDATORY calculator QA gate (2026-11-06) ----
// Every calculator page that is not grandfathered in md-files/qa/legacy.json needs a VALID pass record from
// `node md-files/qa/run.js <slug>`: real headless-Chrome run at 375px mobile AND desktop (every field typed key by key, every control,
// random chaos, floating-bar + page-width checks, screenshots) plus an independent re-implementation of the maths (the oracle).
// The record is bound to a hash of the page, its code, css, fixture, oracle and the harness, so ANY later change needs a new pass.
// This exists because prose rules ("do full QA") were skipped again and again; the user's time and usage are the cost.
(function checkQaPasses() {
  const QA = require('./md-files/qa/hash.js'), bad = [];
  QA.gated(ROOT).forEach(function (slug) { const r = QA.check(ROOT, slug); if (!r.ok) bad.push(slug + ': ' + r.why); });
  if (bad.length) {
    console.error('\n⛔ CALCULATOR QA GATE FAILED — build stopped, nothing was written.\n');
    bad.forEach(function (f) { console.error('  - ' + f); });
    console.error('\nA new calculator needs md-files/qa/fixtures/<slug>.json + md-files/qa/oracles/<slug>.js, then: node md-files/qa/run.js <slug> (must print QA PASS), then LOOK at the screenshots.\n');
    process.exit(1);
  }
})();

// ---- bump shared asset version ----
const verFile = path.join(ROOT, '.assetver');
let ver = 1;
try { ver = parseInt(fs.readFileSync(verFile, 'utf8').trim(), 10) || 1; } catch (e) {}
ver += 1;
fs.writeFileSync(verFile, String(ver));

// ---- load + prepare header partial ----
const headerRaw = fs.readFileSync(path.join(ROOT, 'partials', 'header.html'), 'utf8');

function headerFor(slug) {
  // add class="current" to the <a> whose href === slug (exact match)
  return headerRaw.replace(
    new RegExp('(<a href="' + slug.replace(/[/]/g, '\\/') + '")(>)'),
    '$1 class="current"$2'
  );
}

// ---- load footer partial ----
const footerRaw = fs.readFileSync(path.join(ROOT, 'partials', 'footer.html'), 'utf8');

const HDR_RE = /<!--HEADER:START-->[\s\S]*?<!--HEADER:END-->/;
const FTR_RE = /<!--FOOTER:START-->[\s\S]*?<!--FOOTER:END-->/;
const ASSET_RE = /(\/assets\/(?:style\.css|app\.js))(\?v=\d+)?/g;

/* ---- SEO stamp: every page gets the same crawler/social metadata, whichever tool wrote the page ----
   - og:site_name, og:locale, og:image (+ size/alt), twitter:card=summary_large_image, twitter:title/description/image
   - title: the " | CalcThis" suffix is dropped when the title is over 60 characters (search results cut it off anyway)
   - BreadcrumbList JSON-LD for blog posts (Home > Blog > article) and calculator pages (Home > page) when the page has none */
let SEO_HAND = {};
try { SEO_HAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'md-files', 'seo-meta-hand.json'), 'utf8')); } catch (e) { console.warn('  ! md-files/seo-meta-hand.json not read: ' + e.message); }
function seoStamp(html, slug) {
  /* hand-written title / description overrides (md-files/seo-meta-hand.json) win over whatever a generator wrote */
  const ov = SEO_HAND[slug];
  if (ov) {
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    if (ov.t) { const t = esc(ov.t); html = html.replace(/<title>[^<]*<\/title>/, () => '<title>' + t + '</title>').replace(/(<meta property="og:title" content=")[^"]*(")/, (a, x, y) => x + t + y).replace(/(<meta name="twitter:title" content=")[^"]*(")/, (a, x, y) => x + t + y); }
    if (ov.d) { const d = esc(ov.d); html = html.replace(/(<meta name="description" content=")[^"]*(")/, (a, x, y) => x + d + y).replace(/(<meta property="og:description" content=")[^"]*(")/, (a, x, y) => x + d + y).replace(/(<meta name="twitter:description" content=")[^"]*(")/, (a, x, y) => x + d + y); }
  }
  const attr = (re) => { const m = html.match(re); return m ? m[1] : ''; };
  const dec = (t) => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  let title = attr(/<title>([^<]*)<\/title>/);
  if (!title) return html;
  const cleanT = title.replace(/\s*\|\s*CalcThis$/, '');
  if (dec(title).length > 60 && cleanT !== title) { html = html.replace('<title>' + title + '</title>', () => '<title>' + cleanT + '</title>'); title = cleanT; }
  let desc = attr(/<meta name="description" content="([^"]*)"/);
  if (desc && dec(desc).length > 160) {
    /* keep whole sentences up to 160 characters; hand-written descriptions should already fit (see the audit in md-files/calcthis-seo-checklist.md) */
    const parts = desc.split(/(?<=[.!?])\s+/); let out = '';
    for (const part of parts) { if (dec(out + (out ? ' ' : '') + part).length <= 160) out += (out ? ' ' : '') + part; else break; }
    if (dec(out).length < 90) { out = desc.slice(0, 157).replace(/[,;:—–-]?\s*\S*$/, '') + '…'; console.warn('  ! description cut mid-sentence: ' + slug); }
    html = html.split('content="' + desc + '"').join('content="' + out + '"'); desc = out;
  }
  const ogT = attr(/<meta property="og:title" content="([^"]*)"/) || title, ogD = attr(/<meta property="og:description" content="([^"]*)"/) || desc;
  const add = [];
  if (!/<meta property="og:site_name"/.test(html)) add.push('<meta property="og:site_name" content="CalcThis">');
  if (!/<meta property="og:locale"/.test(html)) add.push('<meta property="og:locale" content="en_US">');
  if (!/<meta property="og:image"/.test(html)) add.push('<meta property="og:image" content="https://calcthis.co/assets/og-default.png">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="CalcThis — free, purpose-built calculators">');
  if (!/<meta name="twitter:title"/.test(html)) add.push('<meta name="twitter:title" content="' + ogT + '">');
  if (!/<meta name="twitter:description"/.test(html) && ogD) add.push('<meta name="twitter:description" content="' + ogD + '">');
  if (!/<meta name="twitter:image"/.test(html)) add.push('<meta name="twitter:image" content="https://calcthis.co/assets/og-default.png">');
  if (/<meta name="twitter:card"/.test(html)) html = html.replace(/<meta name="twitter:card" content="[^"]*">/, '<meta name="twitter:card" content="summary_large_image">');
  else add.push('<meta name="twitter:card" content="summary_large_image">');
  if (add.length) html = html.replace('</head>', () => add.join('\n') + '\n</head>');
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, ''])[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const needCrumb = !/"@type":\s*"BreadcrumbList"/.test(html) && slug !== '/' && !/^\/(about|contact|terms-of-use|privacy-policy|zone-2-calculator)\/$/.test(slug) && h1;
  if (!/<script type="application\/ld\+json">/.test(html) && /^\/(about|contact|terms-of-use|privacy-policy)\/$/.test(slug)) {
    const kind = slug === '/about/' ? 'AboutPage' : slug === '/contact/' ? 'ContactPage' : 'WebPage';
    const ld = ['<script type="application/ld+json">', JSON.stringify({ '@context': 'https://schema.org', '@type': kind, name: dec(title), url: 'https://calcthis.co' + slug, description: dec(desc), inLanguage: 'en-US', isPartOf: { '@type': 'WebSite', name: 'CalcThis', url: 'https://calcthis.co/' } }, null, 2), '</script>', ''].join('\n');
    html = html.replace('</head>', () => ld + '</head>');
  }
  if (needCrumb) {
    const item = (n, name, url) => ({ '@type': 'ListItem', position: n, name, item: url });
    const els = [item(1, 'CalcThis', 'https://calcthis.co/')];
    if (/^\/blog\/.+/.test(slug)) { els.push(item(2, 'Blog', 'https://calcthis.co/blog/')); els.push(item(3, h1, 'https://calcthis.co' + slug)); }
    else els.push(item(2, h1, 'https://calcthis.co' + slug));
    const ld = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: els }, null, 2) + '\n</script>\n';
    html = html.replace('</head>', () => ld + '</head>');
  }
  return html;
}

/* ---- page dates: md-files/lastmod.json = { slug: { hash, date } }. New slugs are seeded from the sitemap's existing <lastmod> (or today); the date moves only when the page body changes ---- */
const LASTMOD_FILE = path.join(ROOT, 'md-files', 'lastmod.json');
let LASTMOD = {};
try { LASTMOD = JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')); } catch (e) {}
const TODAY = new Date().toISOString().slice(0, 10);
const smDate = {};
try { for (const m of fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/calcthis\.co([^<]*)<\/loc>\s*<lastmod>([^<]*)<\/lastmod>/g)) smDate[m[1]] = m[2]; } catch (e) {}

let changed = 0, warned = 0;
for (const p of PAGES) {
  const fp = path.join(ROOT, p.file);
  let html;
  try { html = fs.readFileSync(fp, 'utf8'); }
  catch (e) { console.warn('  ! missing: ' + p.file); warned++; continue; }

  // 1. header
  if (HDR_RE.test(html)) {
    const block = '<!--HEADER:START-->\n' + headerFor(p.slug) + '  <!--HEADER:END-->';
    html = html.replace(HDR_RE, block);
  } else {
    console.warn('  ! no HEADER markers in ' + p.file + ' (skipped header stamp)');
    warned++;
  }

  // 2. footer
  if (FTR_RE.test(html)) {
    const block = '<!--FOOTER:START-->\n' + footerRaw + '<!--FOOTER:END-->';
    html = html.replace(FTR_RE, block);
  } else {
    console.warn('  ! no FOOTER markers in ' + p.file + ' (skipped footer stamp)');
    warned++;
  }

  // 3. cache-bust
  html = html.replace(ASSET_RE, '$1?v=' + ver);

  // 4. SEO head stamp (idempotent): shared social tags + title length + breadcrumbs, same on every page
  html = seoStamp(html, p.slug);

  // 5. page "last updated" date (2026-11-18): only moves when the page's own content changes (header, footer, asset version excluded)
  {
    const core = html.replace(HDR_RE, '').replace(FTR_RE, '').replace(/\?v=\d+/g, '').replace(/\r\n/g, '\n');
    const hash = require('crypto').createHash('sha1').update(core).digest('hex').slice(0, 16);
    const prev = LASTMOD[p.slug];
    if (!prev) LASTMOD[p.slug] = { hash: hash, date: smDate[p.slug] || TODAY };
    else if (prev.hash !== hash) LASTMOD[p.slug] = { hash: hash, date: TODAY };
    const d = LASTMOD[p.slug].date;
    const nice = new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    html = html.split('<!--UPDATED-->').join('Page last updated: <time datetime="' + d + '">' + nice + '</time>.');
  }

  fs.writeFileSync(fp, html);
  changed++;
  console.log('  \u2713 ' + p.file + '  (current=' + p.slug + ')');
}

console.log('\nStamped ' + changed + ' page(s) at asset v=' + ver + (warned ? ('  [' + warned + ' warning(s)]') : ''));

/* ---- write the page dates and mirror them into sitemap.xml <lastmod> ---- */
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(LASTMOD, null, 1) + '\n');
try {
  const smFile = path.join(ROOT, 'sitemap.xml');
  let sm = fs.readFileSync(smFile, 'utf8'), n = 0;
  sm = sm.replace(/(<loc>https:\/\/calcthis\.co([^<]*)<\/loc>\s*<lastmod>)([^<]*)(<\/lastmod>)/g, (a, x, slug, old, y) => { const e = LASTMOD[slug]; if (e && e.date !== old) { n++; return x + e.date + y; } return a; });
  if (n) fs.writeFileSync(smFile, sm);
  console.log('sitemap lastmod updated for ' + n + ' URL(s)');
} catch (e) { console.warn('  ! sitemap lastmod not updated: ' + e.message); }


/* ===== INDEXNOW:START ===== auto-submit all sitemap URLs to IndexNow (Bing/Yandex) ===== */
(function () {
  try {
    var fs = require('fs'), https = require('https');
    var KEY = '80b8eca625ef5ad5e2c6eead557eb625';
    var HOST = 'calcthis.co';
    var sm = fs.readFileSync('sitemap.xml', 'utf8');
    var urls = (sm.match(/<loc>([^<]+)<\/loc>/g) || []).map(function (m) {
      return m.replace(/<\/?loc>/g, '').trim();
    });
    if (!urls.length) { console.log('IndexNow: no <loc> URLs in sitemap.xml - skipped.'); return; }
    var payload = JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: 'https://' + HOST + '/' + KEY + '.txt',
      urlList: urls
    });
    var req = https.request({
      hostname: 'api.indexnow.org', path: '/indexnow', method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(payload) }
    }, function (res) { console.log('IndexNow: submitted ' + urls.length + ' URLs -> HTTP ' + res.statusCode); res.resume(); });
    req.on('error', function (e) { console.log('IndexNow: skipped (network) - ' + e.message); });
    req.write(payload); req.end();
  } catch (e) { console.log('IndexNow: skipped - ' + e.message); }
})();
/* ===== INDEXNOW:END ===== */
