/* Builds md-files/qa/parity/coast-fire-calculator.json from competitor lists opened live 2027-01-02 (research: md-files/calcthis-coastfire-research.md). Run: node md-files/qa/mk-cf-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2027-01-02';
const comps = [
  { name: 'nerdwallet.com', url: 'https://www.nerdwallet.com/investing/calculators/coast-fire-calculator', openedLive: true, date: D, inputs: ['annual spending in retirement', 'target retirement age', 'current age', 'amount invested today', 'expected annual return', 'result: Coast FIRE number', 'result: retirement target (25 times spending)', 'result: progress percent'] },
  { name: 'miniwebtool.com', url: 'https://miniwebtool.com/coast-fire-calculator/', openedLive: true, date: D, inputs: ['current age', 'target retirement age', 'currently invested', 'monthly contribution', 'annual retirement spending in today\'s money', 'pension or Social Security per year', 'currency picker', 'assumptions 4% withdrawal 7% return 3% inflation', 'quick example presets', 'result: Coast FIRE number', 'result: chart of portfolio against the coast line with the crossover age', 'result: monthly amount to coast in 3, 5 or 10 years', 'result: formula steps', 'embed widget'] },
  { name: 'clark.com', url: 'https://clark.com/coast-fire-calculator/', openedLive: true, date: D, inputs: ['current age', 'life expectancy', 'current retirement savings balance', 'current monthly savings', 'savings rate after reaching Coast FIRE', 'planned retirement age', 'annual pre-tax income needed in retirement', 'increase monthly savings each year', 'monthly Social Security', 'age to start Social Security', 'additional sources of retirement income', 'lump sum in the future', 'pre-retirement rate of return', 'post-retirement rate of return', 'inflation rate', 'final balance target percent', 'result: coast age and years to get there', 'result: what you will have against what you need at retirement', 'result: year-by-year table contributions growth target balance', 'show results in future dollars', 'single or couple'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['nerdwallet.com: current age', 'miniwebtool.com: current age', 'clark.com: current age'], 'match', ['cfAge']),
  f(['nerdwallet.com: target retirement age', 'miniwebtool.com: target retirement age', 'clark.com: planned retirement age'], 'match', ['cfRetAge']),
  f(['nerdwallet.com: annual spending in retirement', 'miniwebtool.com: annual retirement spending in today\'s money', 'clark.com: annual pre-tax income needed in retirement'], 'match', ['cfSpend']),
  f(['nerdwallet.com: amount invested today', 'miniwebtool.com: currently invested', 'clark.com: current retirement savings balance'], 'match', ['cfInv']),
  f(['miniwebtool.com: monthly contribution', 'clark.com: current monthly savings'], 'match', ['cfMonth']),
  f(['nerdwallet.com: expected annual return', 'miniwebtool.com: assumptions 4% withdrawal 7% return 3% inflation', 'clark.com: pre-retirement rate of return'], 'exceed', ['cfRate', 'cfInfl', 'cfWr'], 'return, inflation and withdrawal rate are all typed boxes with the default said in the note'),
  f(['clark.com: post-retirement rate of return'], 'match', ['cfPost']),
  f(['clark.com: inflation rate'], 'match', ['cfInfl']),
  f(['clark.com: life expectancy', 'clark.com: final balance target percent'], 'match', ['cfLife', 'cfLeave'], 'plan the money to last to an age and leave a share'),
  f(['miniwebtool.com: pension or Social Security per year', 'clark.com: monthly Social Security', 'clark.com: age to start Social Security'], 'exceed', ['cfSs', 'cfSsAge'], 'benefit per year with a start age that may be later than retirement'),
  f(['clark.com: additional sources of retirement income'], 'match', ['cfOth', 'cfPart', 'cfPartAge'], 'one other-income amount plus part-time income that stops at an age'),
  f(['clark.com: savings rate after reaching Coast FIRE'], 'match', ['cfAfter']),
  f(['clark.com: increase monthly savings each year'], 'match', ['cfRise']),
  f(['clark.com: lump sum in the future'], 'match', ['cfLump', 'cfLumpAge']),
  f(['miniwebtool.com: currency picker'], 'match', ['cfCur']),
  f(['nerdwallet.com: result: Coast FIRE number', 'miniwebtool.com: result: Coast FIRE number', 'nerdwallet.com: result: retirement target (25 times spending)', 'nerdwallet.com: result: progress percent'], 'match', ['cfBig', 'cfSub', 'cfTip', 'cfKeyT']),
  f(['miniwebtool.com: result: chart of portfolio against the coast line with the crossover age', 'clark.com: result: coast age and years to get there'], 'exceed', ['cfChart', 'cfChartKey'], 'both lines on one chart with the crossover flag, plus the coast number for every retirement age as bars'),
  f(['miniwebtool.com: result: monthly amount to coast in 3, 5 or 10 years'], 'match', ['cfSoonT']),
  f(['miniwebtool.com: result: formula steps'], 'match', ['cfHow']),
  f(['clark.com: result: what you will have against what you need at retirement'], 'match', ['cfKeyT']),
  f(['clark.com: result: year-by-year table contributions growth target balance', 'clark.com: show results in future dollars'], 'match', ['cfSchT', 'cfFut']),
  f(['miniwebtool.com: quick example presets'], 'dropped', null, 'four preset buttons; the page has one See an example button', SO),
  f(['miniwebtool.com: embed widget'], 'dropped', null, 'embed widget, same stance as earlier pages (copy result button is built)', SO),
  f(['clark.com: single or couple'], 'dropped', null, 'single or couple switch; the page says to combine balances and benefits', SO)
];
const out = { slug: 'coast-fire-calculator', research: 'md-files/calcthis-coastfire-research.md', competitors: comps, features };
fs.writeFileSync(path.join(ROOT, 'md-files/qa/parity/coast-fire-calculator.json'), JSON.stringify(out, null, 2) + '\n');
console.log('written', features.length, 'features');
