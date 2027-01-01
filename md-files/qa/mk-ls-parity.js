/* Builds md-files/qa/parity/car-lease-calculator.json from the competitor lists opened live on 2027-01-01 (research: md-files/calcthis-carlease-research.md). Run: node md-files/qa/mk-ls-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2027-01-01';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/auto-lease-calculator.html', openedLive: true, date: D, inputs: [
    'auto price', 'lease term in months', 'rate as interest rate or money factor', 'down payment', 'trade-in value', 'sales tax', 'residual value in dollars', 'tab: monthly payment to total price (reverse)',
    'result: monthly payment', 'result: monthly depreciation', 'result: monthly interest (rent charge)', 'result: monthly tax', 'result: money factor equivalent APR', 'result: upfront tax', 'result: total of payments', 'result: total cost to own after lease ends', 'result: if purchased block (payment, tax, upfront, loan, interest, total)'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/car-lease', openedLive: true, date: D, inputs: [
    'MSRP', 'negotiated price', 'term in months or years', 'sales tax', 'residual factor as percent of MSRP', 'money factor or lease charge', 'dealer fee', 'registration fee', 'down payment', 'trade-in', 'other reductions', 'currency picker',
    'result: net capitalized cost', 'result: residual value', 'result: payment before tax and monthly tax', 'result: formulas shown', 'share, reload and clear'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['calculator.net: auto price', 'omnicalculator.com: negotiated price'], 'match', ['lsP']),
  f(['omnicalculator.com: MSRP', 'omnicalculator.com: residual factor as percent of MSRP'], 'match', ['lsM', 'lsS']),
  f(['calculator.net: lease term in months', 'omnicalculator.com: term in months or years'], 'match', ['lsT'], 'months, with the years shown in the note under the field'),
  f(['calculator.net: rate as interest rate or money factor', 'omnicalculator.com: money factor or lease charge'], 'exceed', ['lsRT', 'lsR'], 'money factor, APR or the total rent charge'),
  f(['calculator.net: down payment', 'omnicalculator.com: down payment'], 'match', ['lsD']),
  f(['calculator.net: trade-in value', 'omnicalculator.com: trade-in'], 'exceed', ['lsTr', 'lsOw'], 'trade-in with what is still owed: negative equity is added to the lease'),
  f(['omnicalculator.com: other reductions'], 'match', ['lsRb']),
  f(['calculator.net: sales tax', 'omnicalculator.com: sales tax'], 'exceed', ['lsX', 'lsTX'], 'tax on the payment, on the payment and the cash down, or once at signing'),
  f(['calculator.net: residual value in dollars'], 'match', ['lsS', 'lsRes']),
  f(['omnicalculator.com: dealer fee', 'omnicalculator.com: registration fee'], 'exceed', ['lsAq', 'lsRg', 'lsFee'], 'fees added to the lease or paid at signing'),
  f(['omnicalculator.com: currency picker'], 'match', ['lsCur']),
  f(['calculator.net: tab: monthly payment to total price (reverse)'], 'exceed', ['lsMode', 'lsTP'], 'price for a payment, and a third mode: the money factor hidden in a quote'),
  f(['calculator.net: result: monthly payment', 'omnicalculator.com: result: payment before tax and monthly tax'], 'match', ['lsBig', 'lsSub']),
  f(['calculator.net: result: monthly depreciation', 'calculator.net: result: monthly interest (rent charge)', 'calculator.net: result: monthly tax'], 'exceed', ['lsTip', 'lsBar'], 'a coloured bar of each payment: car losing value, rent charge, tax'),
  f(['calculator.net: result: money factor equivalent APR'], 'match', ['lsRN', 'lsSub']),
  f(['calculator.net: result: upfront tax', 'calculator.net: result: total of payments'], 'match', ['lsSignT', 'lsCostT']),
  f(['calculator.net: result: total cost to own after lease ends'], 'match', ['lsCostT']),
  f(['calculator.net: result: if purchased block (payment, tax, upfront, loan, interest, total)'], 'exceed', ['lsBuyT', 'lsBR', 'lsRV', 'lsChart'], 'loan rate and resale typed by the user, cash and cost-after-resale month by month, the month buying starts to cost less'),
  f(['omnicalculator.com: result: net capitalized cost', 'omnicalculator.com: result: residual value'], 'match', ['lsBarNote', 'lsResN']),
  f(['omnicalculator.com: result: formulas shown'], 'match', ['lsHow']),
  f(['omnicalculator.com: share, reload and clear'], 'match', ['lsClear'], 'reload and clear are covered by the Clear button; the share link is dropped (next line)'),
  f(['omnicalculator.com: share, reload and clear'], 'dropped', null, 'share link', SO)
];
const out = { slug: 'car-lease-calculator', research: 'md-files/calcthis-carlease-research.md', competitors: comps, features };
fs.writeFileSync(path.join(ROOT, 'md-files/qa/parity/car-lease-calculator.json'), JSON.stringify(out, null, 2) + '\n');
console.log('written', features.length, 'features');
