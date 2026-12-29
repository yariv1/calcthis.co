const fs = require('fs');
const D = '2026-12-28';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/irr-calculator.html', inputs: ['fixed: initial investment', 'fixed: holding years and months', 'fixed: ending balance', 'fixed: deposit or withdraw regular amount', 'fixed: frequency annually to weekly (7 options)', 'fixed: at beginning or end of period', 'irregular: initial investment', 'irregular: Year 1 to 8 cash flows with show more fields', 'result: IRR'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/internal-rate-of-return', inputs: ['initial investment', 'up to 30 yearly cash flows appearing as you type', 'currency per field', 'result: IRR', 'reload and clear', 'share result', 'example'] },
  { name: 'inchcalculator.com', url: 'https://www.inchcalculator.com/irr-calculator/', inputs: ['initial investment', 'Year 1 to 5 cash flows', 'result: IRR', 'result: ROI', 'result: net cash flow', 'share and embed', 'worked example two projects'] },
  { name: 'gigacalculator.com', url: 'https://www.gigacalculator.com/calculators/irr-calculator.php', inputs: ['initial investment', 'number of years up to 25', 'cash flow per year', 'result: IRR', 'result: gross return', 'result: net cash flow', 'share and embed'] },
  { name: 'dqydj.com', url: 'https://dqydj.com/irr-calculator/', inputs: ['period and amount rows', 'XIRR: date and amount rows', 'result: IRR', 'result: XIRR'] },
  { name: 'snowball-analytics.com', url: 'https://snowball-analytics.com/tools/calculator/investment/irr', inputs: ['measure IRR or XIRR or MIRR', 'frequency yearly quarterly monthly', 'cash flows at end or beginning of period', 'initial investment', 'rows with amount', 'repeat times N', 'plus minus button', 'add a cash flow', 'paste a list', 'discount rate for NPV', 'result: IRR yearly', 'result: NPV at your rate', 'result: MIRR', 'result: net cash flow', 'result: total returned', 'result: time covered', 'NPV profile curve', 'multiple IRR warning', 'step table', 'CSV copy link print'] }
];
const f = (covers, status, ids, signoff) => Object.assign({ covers, status }, ids ? { ids } : {}, signoff ? { signoff } : {});
const so = { quote: 'Approve all', date: D };
const features = [
  f(['calculator.net: irregular: initial investment', 'omnicalculator.com: initial investment', 'inchcalculator.com: initial investment', 'gigacalculator.com: initial investment', 'snowball-analytics.com: initial investment', 'dqydj.com: period and amount rows'], 'match', ['irC0', 'irMode']),
  f(['calculator.net: irregular: Year 1 to 8 cash flows with show more fields', 'omnicalculator.com: up to 30 yearly cash flows appearing as you type', 'inchcalculator.com: Year 1 to 5 cash flows', 'gigacalculator.com: number of years up to 25', 'gigacalculator.com: cash flow per year', 'snowball-analytics.com: rows with amount', 'snowball-analytics.com: add a cash flow', 'snowball-analytics.com: plus minus button'], 'exceed', ['irC1', 'irAdd', 'irDel']),
  f(['snowball-analytics.com: frequency yearly quarterly monthly', 'snowball-analytics.com: cash flows at end or beginning of period'], 'match', ['irPU', 'irTim']),
  f(['dqydj.com: XIRR: date and amount rows', 'snowball-analytics.com: measure IRR or XIRR or MIRR', 'dqydj.com: result: XIRR'], 'exceed', ['irDt0', 'irAm0', 'irDAdd']),
  f(['calculator.net: fixed: initial investment', 'calculator.net: fixed: holding years and months', 'calculator.net: fixed: ending balance', 'calculator.net: fixed: deposit or withdraw regular amount', 'calculator.net: fixed: frequency annually to weekly (7 options)', 'calculator.net: fixed: at beginning or end of period'], 'match', ['irInit', 'irYrs', 'irMos', 'irEnd', 'irAmt', 'irDW', 'irFq', 'irWhen']),
  f(['snowball-analytics.com: repeat times N', 'snowball-analytics.com: paste a list'], 'exceed', ['irPaste']),
  f(['snowball-analytics.com: discount rate for NPV', 'snowball-analytics.com: result: NPV at your rate'], 'match', ['irHur']),
  f(['snowball-analytics.com: result: MIRR'], 'match', ['irFin', 'irRein']),
  f(['calculator.net: result: IRR', 'omnicalculator.com: result: IRR', 'inchcalculator.com: result: IRR', 'gigacalculator.com: result: IRR', 'dqydj.com: result: IRR', 'snowball-analytics.com: result: IRR yearly'], 'match', ['irBig', 'irNumT']),
  f(['inchcalculator.com: result: ROI', 'gigacalculator.com: result: gross return'], 'match', ['irNumT']),
  f(['inchcalculator.com: result: net cash flow', 'gigacalculator.com: result: net cash flow', 'snowball-analytics.com: result: net cash flow', 'snowball-analytics.com: result: total returned', 'snowball-analytics.com: result: time covered'], 'match', ['irNumT']),
  f(['snowball-analytics.com: NPV profile curve'], 'exceed', ['irChart2']),
  f(['snowball-analytics.com: multiple IRR warning'], 'match', ['irSub', 'irNumT']),
  f(['snowball-analytics.com: step table', 'inchcalculator.com: worked example two projects'], 'exceed', ['irHow', 'irFlowT']),
  f(['omnicalculator.com: example', 'omnicalculator.com: reload and clear'], 'match', ['irEx', 'irClear']),
  f(['omnicalculator.com: currency per field'], 'dropped', null, so),
  f(['snowball-analytics.com: CSV copy link print'], 'dropped', null, so),
  f(['omnicalculator.com: share result', 'inchcalculator.com: share and embed', 'gigacalculator.com: share and embed'], 'dropped', null, so)
];
fs.writeFileSync(__dirname + '/parity/irr-calculator.json', JSON.stringify({
  slug: 'irr-calculator', research: 'md-files/calcthis-irr-research.md',
  competitors: comps.map((c) => ({ name: c.name, url: c.url, openedLive: true, date: D, inputs: c.inputs })), features
}, null, 1));
console.log('ok');
