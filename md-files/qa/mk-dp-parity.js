const fs = require('fs'), path = require('path');
const D = '2026-12-30';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/down-payment-calculator.html', openedLive: true, date: D, inputs: [
    'upfront cash available', 'home price', 'down payment percentage', 'down payment amount', 'include closing costs percent', 'include closing costs amount', 'interest rate', 'loan term in years',
    'result: affordable home price', 'result: cash needed', 'result: down payment percentage', 'result: loan amount', 'result: monthly payment', 'result: closing costs', 'PMI warning under 20%',
    'article: lowest down payment by loan type', 'article: FHA 3.5% and upfront premium', 'article: where to get down payment funds'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/down-payment', openedLive: true, date: D, inputs: [
    'purchase amount', 'loan amount', 'down payment', 'down payment percentage', 'down payment savings', 'currency per field', 'share result', 'reload calculator', 'clear all changes', 'any two fields solve the rest'] },
  { name: 'zillow.com', url: 'https://www.zillow.com/mortgage-calculator/down-payment-calculator/', openedLive: true, date: D, inputs: [
    'home price', 'down payment percentage chips 3 3.5 5 10 20 other', 'result: down payment amount', 'table: minimum down payment by loan type and property use', 'FAQ: 20% and PMI', 'FAQ: closing costs versus down payment'] },
  { name: 'smartasset.com', url: 'https://smartasset.com/mortgage/down-payment-calculator', openedLive: true, date: D, inputs: [
    'home value', 'location', 'credit score', 'result: 3.5% FHA 5% conforming 20% side by side', 'result: mortgage amount per option', 'result: monthly payment with mortgage insurance per option', 'result: closing costs per option', 'FHA upfront premium in closing costs', 'local loan limits', 'lender rate offers'] },
  { name: 'rocketmortgage.com', url: 'https://www.rocketmortgage.com/calculators/down-payment-calculator', openedLive: true, date: D, inputs: [
    'purchase location', 'purchase price', 'yearly income before taxes', 'credit profile', 'down payment programs from 1%', 'closing costs 3% to 5% note'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const so = { quote: 'Approve all (the report listed lender, location, credit and income lookups, share, embed, CSV, print and saved results as dropped)', date: D };
const features = [
  f(['calculator.net: home price', 'omnicalculator.com: purchase amount', 'zillow.com: home price', 'smartasset.com: home value', 'rocketmortgage.com: purchase price'], 'match', ['dpPrice'], 'Cash needed and Down payment % modes'),
  f(['calculator.net: upfront cash available'], 'exceed', ['dpCash', 'dpMode'], 'cash buys a home price, or gives the percentage'),
  f(['calculator.net: down payment percentage', 'calculator.net: down payment amount', 'omnicalculator.com: down payment', 'omnicalculator.com: down payment percentage', 'zillow.com: down payment percentage chips 3 3.5 5 10 20 other', 'zillow.com: result: down payment amount'], 'exceed', ['dpDown', 'dpDU', 'dpTblT'], 'percent or amount, and the table shows 3, 3.5, 5, 10, 15 and 20% at once'),
  f(['calculator.net: include closing costs percent', 'calculator.net: include closing costs amount'], 'match', ['dpClose', 'dpCU']),
  f(['calculator.net: interest rate', 'calculator.net: loan term in years'], 'match', ['dpRate', 'dpTerm']),
  f(['calculator.net: result: affordable home price', 'calculator.net: result: cash needed', 'calculator.net: result: down payment percentage', 'omnicalculator.com: any two fields solve the rest', 'omnicalculator.com: loan amount'], 'match', ['dpMode', 'dpBig', 'dpNumT']),
  f(['calculator.net: result: loan amount', 'calculator.net: result: monthly payment', 'calculator.net: result: closing costs', 'smartasset.com: result: mortgage amount per option', 'smartasset.com: result: closing costs per option', 'smartasset.com: result: monthly payment with mortgage insurance per option', 'smartasset.com: result: 3.5% FHA 5% conforming 20% side by side'], 'exceed', ['dpNumT', 'dpTblT', 'dpChart'], 'every down payment from 0.5% to 30% on one chart, plus the table'),
  f(['calculator.net: PMI warning under 20%', 'zillow.com: FAQ: 20% and PMI'], 'exceed', ['dpNumT', 'dpPmi', 'dpChart'], 'PMI in the payment, the date it can be dropped and the 20% line on the chart'),
  f(['calculator.net: article: lowest down payment by loan type', 'zillow.com: table: minimum down payment by loan type and property use', 'rocketmortgage.com: down payment programs from 1%'], 'match', ['dpType', 'dpNumT'], 'lowest down payment for the loan type, compared with yours; table in the text'),
  f(['calculator.net: article: FHA 3.5% and upfront premium', 'smartasset.com: FHA upfront premium in closing costs'], 'match', ['dpType', 'dpUf', 'dpMip']),
  f(['smartasset.com: local loan limits'], 'match', ['dpNumT'], 'the 2026 conforming loan limit (FHFA) is checked for USD'),
  f(['omnicalculator.com: down payment savings', 'calculator.net: article: where to get down payment funds'], 'exceed', ['dpHave', 'dpSave', 'dpRet', 'dpGrow', 'dpSavT'], 'how long to save it, with a rising home price'),
  f(['zillow.com: FAQ: closing costs versus down payment', 'rocketmortgage.com: closing costs 3% to 5% note'], 'match', ['dpClose', 'dpCloseNote'], 'note under the field and FAQ'),
  f(['omnicalculator.com: clear all changes', 'omnicalculator.com: reload calculator'], 'match', ['dpClear', 'dpEx']),
  f(['omnicalculator.com: currency per field'], 'dropped', null, 'one currency picker for the whole page', so),
  f(['omnicalculator.com: share result'], 'dropped', null, 'share link', so),
  f(['smartasset.com: location', 'rocketmortgage.com: purchase location'], 'dropped', null, 'lookups tied to live lender data', so),
  f(['smartasset.com: credit score', 'rocketmortgage.com: credit profile', 'rocketmortgage.com: yearly income before taxes', 'smartasset.com: lender rate offers'], 'dropped', null, 'credit, income and lender offers need live rates and lender data', so)
];
const out = { slug: 'down-payment-calculator', research: 'md-files/calcthis-downpayment-research.md', competitors: comps, features };
fs.writeFileSync(path.join(__dirname, 'parity/down-payment-calculator.json'), JSON.stringify(out, null, 1) + '\n');

/* fixture */
const set = (id, v) => ['set', id, v], seg = (id, v) => ['seg', id, v];
const fx = {
  slug: 'down-payment-calculator', bodyClass: 'p-dp', blocks: ['DPAY'], result: { big: 'dpBig', body: 'dpBody', hint: 'dpHint' },
  required: ['dpPrice', 'dpDown', 'dpCash'],
  fill: [['click', 'dpClear'], seg('dpMode', 'need'), seg('dpDU', 'pct'), seg('dpCU', 'pct'), set('dpType', 'conv'), set('dpPrice', '400000'), set('dpDown', '10')],
  optionalSamples: {
    dpClose: ['3', '0'], dpRate: ['6.5', '0'], dpTerm: ['30', '15'], dpPmi: ['0.5', '0'], dpUf: ['1.75'], dpMip: ['0.55'], dpHave: ['15000', '0'], dpSave: ['1000'], dpRet: ['4', '0'], dpGrow: ['3', '0']
  },
  variants: [
    [seg('dpDU', 'usd'), set('dpDown', '40000')],
    [seg('dpCU', 'usd'), set('dpClose', '9000')],
    [set('dpClose', '3'), set('dpRate', '6.5'), set('dpTerm', '30')],
    [seg('dpMode', 'afford'), set('dpCash', '100000'), set('dpDown', '20'), set('dpClose', '3')],
    [seg('dpMode', 'pct'), set('dpCash', '60000'), set('dpClose', '3')],
    [['click', 'dpAdvBtn'], set('dpType', 'fha'), set('dpRate', '6.5'), set('dpTerm', '30'), set('dpUf', '1.75'), set('dpMip', '0.55')],
    [['click', 'dpAdvBtn'], set('dpType', 'va'), set('dpRate', '6.5'), set('dpTerm', '30')],
    [['click', 'dpAdvBtn'], set('dpClose', '3'), set('dpRate', '6.5'), set('dpTerm', '30'), set('dpPmi', '0.8')],
    [['click', 'dpAdvBtn'], set('dpClose', '3'), set('dpHave', '15000'), set('dpSave', '1000'), set('dpRet', '4'), set('dpGrow', '3')]
  ],
  scrollTo: 'dpBody', errorState: [set('dpPrice', 'abc')],
  pools: { dpPrice: ['1', '1000', '400000', '2500000', '999999999'], dpDown: ['0', '3.5', '10', '20', '50', '100'], dpClose: ['0', '3', '5', '20'], dpRate: ['0', '3', '6.5', '12'], dpTerm: ['1', '15', '30', '40'], dpCash: ['1', '5000', '60000', '900000'] }
};
fs.writeFileSync(path.join(__dirname, 'fixtures/down-payment-calculator.json'), JSON.stringify(fx, null, 1) + '\n');
console.log('written');
