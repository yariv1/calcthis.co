/* Builds md-files/qa/parity/debt-payoff-calculator.json from the competitor lists opened live on 2026-12-31 (research: md-files/calcthis-debtpayoff-research.md). Run: node md-files/qa/mk-db-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2026-12-31';
const comps = [
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/debt-payoff', openedLive: true, date: D, inputs: [
    'number of debts two to six', 'balance, rate and payment for each debt', 'currency picker', 'aim: pay the minimum', 'aim: snowball', 'aim: avalanche', 'aim: consolidate with a new monthly payment', 'aim: consolidate with a new payoff term',
    'increase the monthly payment by an extra amount', 'result: weighted average APR', 'result: monthly payment', 'result: payoff term', 'result: total payable', 'result: total interest', 'result: difference against minimum', 'result: repayment schedule table', 'share result', 'reload calculator and clear all changes'] },
  { name: 'calculator.net', url: 'https://www.calculator.net/debt-payoff-calculator.html', openedLive: true, date: D, inputs: [
    'name, balance, payment and rate for each debt', 'more than six debts', 'extra payment per month', 'extra payment per year', 'one-time extra payment in month N', 'fixed total payment yes or no', 'result: debt-free date and months', 'result: total interest', 'result: payoff order with month each debt ends', 'result: payment schedule'] },
  { name: 'ramseysolutions.com', url: 'https://www.ramseysolutions.com/debt/debt-calculator', openedLive: true, date: D, inputs: [
    'debt type picker fills an average rate', 'name, balance and minimum payment per debt', 'optional household income', 'optional extra per month', 'result: snowball plan', 'result: debt-free date', 'argument: snowball quick wins'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['omnicalculator.com: number of debts two to six', 'calculator.net: more than six debts', 'omnicalculator.com: balance, rate and payment for each debt', 'calculator.net: name, balance, payment and rate for each debt', 'ramseysolutions.com: name, balance and minimum payment per debt'], 'exceed', ['dbDebts', 'dbAddDebt'], 'any number of debts, each with name, balance, rate and minimum; loan or card kind per debt'),
  f(['omnicalculator.com: currency picker'], 'match', ['dbCur']),
  f(['omnicalculator.com: aim: pay the minimum', 'omnicalculator.com: result: difference against minimum'], 'match', ['dbTip', 'dbTrapT']),
  f(['omnicalculator.com: aim: snowball', 'ramseysolutions.com: result: snowball plan', 'ramseysolutions.com: argument: snowball quick wins'], 'exceed', ['dbOrder', 'dbMotT'], 'snowball next to avalanche with the month of the first win and the extra interest'),
  f(['omnicalculator.com: aim: avalanche'], 'match', ['dbOrder']),
  f(['omnicalculator.com: aim: consolidate with a new monthly payment', 'omnicalculator.com: aim: consolidate with a new payoff term'], 'exceed', ['dbLR', 'dbLK', 'dbLT', 'dbLP', 'dbLF', 'dbLnT'], 'term or payment plus an upfront fee, APR by bisection'),
  f(['omnicalculator.com: increase the monthly payment by an extra amount', 'calculator.net: extra payment per month', 'ramseysolutions.com: optional extra per month'], 'match', ['dbMode', 'dbExtra', 'dbBud']),
  f(['calculator.net: extra payment per year'], 'match', ['dbYr']),
  f(['calculator.net: one-time extra payment in month N'], 'match', ['dbExtras', 'dbAddExtra']),
  f(['calculator.net: fixed total payment yes or no'], 'match', ['dbRoll']),
  f(['omnicalculator.com: result: weighted average APR'], 'match', ['dbBarNote']),
  f(['omnicalculator.com: result: monthly payment'], 'match', ['dbSub', 'dbSteps']),
  f(['omnicalculator.com: result: payoff term', 'calculator.net: result: debt-free date and months', 'ramseysolutions.com: result: debt-free date'], 'match', ['dbBig', 'dbSub']),
  f(['omnicalculator.com: result: total payable', 'omnicalculator.com: result: total interest', 'calculator.net: result: total interest'], 'match', ['dbSub', 'dbBar']),
  f(['calculator.net: result: payoff order with month each debt ends'], 'exceed', ['dbDebtT', 'dbChart'], 'table plus a stacked chart with each payoff date'),
  f(['omnicalculator.com: result: repayment schedule table', 'calculator.net: result: payment schedule'], 'match', ['dbSchT', 'dbAll']),
  f(['omnicalculator.com: reload calculator and clear all changes'], 'match', ['dbClear']),
  f(['omnicalculator.com: share result'], 'dropped', null, 'share link', SO),
  f(['ramseysolutions.com: debt type picker fills an average rate'], 'dropped', null, 'national average rate by debt type: needs a source read; kind picker loan or card is built instead', SO),
  f(['ramseysolutions.com: optional household income'], 'dropped', null, 'income was only used for the budgeting app link', SO)
];
const out = { slug: 'debt-payoff-calculator', research: 'md-files/calcthis-debtpayoff-research.md', competitors: comps, features };
fs.writeFileSync(path.join(ROOT, 'md-files/qa/parity/debt-payoff-calculator.json'), JSON.stringify(out, null, 2) + '\n');
console.log('written', features.length, 'features');
