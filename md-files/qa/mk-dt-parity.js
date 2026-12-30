/* Builds md-files/qa/parity/debt-to-income-calculator.json from the competitor lists opened live on 2026-12-30 (research: md-files/calcthis-dti-research.md). Run: node md-files/qa/mk-dt-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2026-12-30';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/debt-ratio-calculator.html', openedLive: true, date: D, inputs: [
    'income: salary and earned income, per month or year', 'income: pension and Social Security', 'income: investment and savings', 'income: other income',
    'debt: rental cost', 'debt: mortgage', 'debt: property tax', 'debt: HOA fees', 'debt: homeowner insurance', 'debt: credit cards', 'debt: student loan', 'debt: auto loan', 'debt: other loans and liabilities',
    'each box per month or per year',
    'result: back-end DTI', 'result: front-end DTI', 'result: total income and total debt', 'result: colour bar safe 36% very stressful 50%', 'result: income breakdown pie (housing, other debts, remaining)', 'result: house price you could buy after dropping rent and mortgage'] },
  { name: 'nerdwallet.com', url: 'https://www.nerdwallet.com/mortgages/calculators/debt-to-income-ratio', openedLive: true, date: D, inputs: [
    'home value', 'down payment', 'loan term', 'annual interest rate', 'mortgage payment', 'do you know your total monthly recurring debt: yes or help me', 'total monthly debt payments including mortgage costs', 'gross monthly income',
    'result: back-end DTI', 'article: front-end versus back-end ratio', 'article: debts that count and debts that do not count'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/dti', openedLive: true, date: D, inputs: [
    'income per month or year', 'recurring monthly debt', 'result: DTI percent', 'extra debt info: monthly debt limit percent', 'extra debt info: additional debt you can take', 'currency 22', 'share result', 'reload calculator and clear all changes', 'embed and cite', 'bands: excellent healthy troubling dangerous extremely dangerous'] },
  { name: 'wellsfargo.com', url: 'https://www.wellsfargo.com/goals-credit/debt-to-income-calculator/', openedLive: true, date: D, inputs: [
    'annual income before taxes', 'total monthly debt payments', 'itemize my debt', 'print', 'nontaxable income grossed up', 'alimony and child support income optional'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['calculator.net: income: salary and earned income, per month or year', 'wellsfargo.com: annual income before taxes', 'omnicalculator.com: income per month or year', 'nerdwallet.com: gross monthly income'], 'match', ['dtSal', 'dtIP']),
  f(['calculator.net: income: pension and Social Security'], 'match', ['dtPen']),
  f(['calculator.net: income: investment and savings'], 'match', ['dtInv']),
  f(['calculator.net: income: other income', 'wellsfargo.com: alimony and child support income optional'], 'match', ['dtOi']),
  f(['wellsfargo.com: nontaxable income grossed up'], 'match', ['dtNT', 'dtGU'], 'gross-up % is typed by the user (no rate read from a source), empty adds nothing'),
  f(['calculator.net: debt: rental cost', 'calculator.net: debt: mortgage'], 'match', ['dtRent']),
  f(['calculator.net: debt: property tax'], 'match', ['dtTax']),
  f(['calculator.net: debt: HOA fees'], 'match', ['dtHoa']),
  f(['calculator.net: debt: homeowner insurance'], 'match', ['dtIns']),
  f(['calculator.net: debt: credit cards'], 'match', ['dtCard']),
  f(['calculator.net: debt: student loan'], 'match', ['dtStu']),
  f(['calculator.net: debt: auto loan'], 'match', ['dtAuto']),
  f(['calculator.net: debt: other loans and liabilities'], 'match', ['dtOth']),
  f(['calculator.net: each box per month or per year', 'omnicalculator.com: income per month or year'], 'match', ['dtIP', 'dtDP'], 'two toggles, one for income and one for debts'),
  f(['omnicalculator.com: recurring monthly debt', 'wellsfargo.com: total monthly debt payments', 'nerdwallet.com: total monthly debt payments including mortgage costs', 'nerdwallet.com: do you know your total monthly recurring debt: yes or help me', 'wellsfargo.com: itemize my debt'], 'exceed', ['dtRent', 'dtCard', 'dtStu', 'dtAuto', 'dtOth', 'dtNumT'], 'debts always itemised in boxes, total shown in the numbers table'),
  f(['calculator.net: result: back-end DTI', 'nerdwallet.com: result: back-end DTI', 'omnicalculator.com: result: DTI percent'], 'match', ['dtBig']),
  f(['calculator.net: result: front-end DTI', 'nerdwallet.com: article: front-end versus back-end ratio'], 'match', ['dtNumT', 'dtHomeH']),
  f(['calculator.net: result: total income and total debt'], 'match', ['dtNumT']),
  f(['calculator.net: result: colour bar safe 36% very stressful 50%', 'calculator.net: result: income breakdown pie (housing, other debts, remaining)'], 'exceed', ['dtBar', 'dtBarWrap'], 'one bar per debt type with 36 / 43 / 50 marks'),
  f(['nerdwallet.com: home value', 'nerdwallet.com: down payment', 'nerdwallet.com: loan term', 'nerdwallet.com: annual interest rate', 'nerdwallet.com: mortgage payment'], 'exceed', ['dtHP', 'dtHD', 'dtHT', 'dtHR', 'dtHomeT', 'dtPlanT'], 'also property tax, insurance, HOA and PMI, and the ratio before and after'),
  f(['nerdwallet.com: article: debts that count and debts that do not count'], 'match', ['dtCountH']),
  f(['omnicalculator.com: extra debt info: monthly debt limit percent', 'omnicalculator.com: extra debt info: additional debt you can take'], 'exceed', ['dtLimT', 'dtTgt'], 'room left each month at five lender limits plus your own target, not one limit'),
  f(['omnicalculator.com: bands: excellent healthy troubling dangerous extremely dangerous'], 'match', ['dtTip', 'dtSub'], 'wording follows the lender limits (36 / 45 / 50) instead of invented bands'),
  f(['omnicalculator.com: currency 22'], 'exceed', ['dtCur'], 'about 150 currencies'),
  f(['omnicalculator.com: reload calculator and clear all changes'], 'match', ['dtClear']),
  f(['calculator.net: result: house price you could buy after dropping rent and mortgage'], 'exceed', ['dtBudT', 'dtBudWrap', 'dtHR'], 'price your 28/36 budget fits, with your own rate, term, down payment, tax, insurance, HOA and PMI (calculator.net uses fixed assumptions)'),
  f(['omnicalculator.com: share result', 'omnicalculator.com: embed and cite', 'wellsfargo.com: print'], 'dropped', null, 'share link, embed, cite, print were on the dropped list of the report', SO)
];
const out = { slug: 'debt-to-income-calculator', research: 'md-files/calcthis-dti-research.md', competitors: comps, features };
fs.writeFileSync(ROOT + 'md-files/qa/parity/debt-to-income-calculator.json', JSON.stringify(out, null, 1) + '\n');
console.log('wrote parity', features.length, 'features');
