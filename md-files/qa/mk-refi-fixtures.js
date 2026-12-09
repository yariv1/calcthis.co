/* writes the two fixtures for the refinance pages: node md-files/qa/mk-refi-fixtures.js */
const fs = require('fs'), path = require('path');
const set = (id, v) => ['set', id, v], seg = (id, v) => ['seg', id, v], click = (id) => ['click', id];
const base = { bodyClass: 'p-rf', blocks: ['REFI'], result: { big: 'rfBig', body: 'rfBody', hint: 'rfHint' }, scrollTo: 'rfBody', errorState: [set('rfBal', 'abc')] };
const auto = Object.assign({ slug: 'auto-loan-refinance-calculator' }, base, {
  required: ['rfBal', 'rfPay', 'rfRate', 'rfNRate', 'rfNTerm', 'rfAmt', 'rfTerm', 'rfLeft'],
  fill: [click('rfClear'), seg('rfKnow', 'bal'), seg('rfRoll', 'yes'), set('rfBal', '14000'), set('rfRate', '9'), set('rfPay', '400'), set('rfNRate', '5.9'), set('rfNTerm', '48')],
  optionalSamples: { rfFees: ['300', '150'], rfCash: ['1000', '500'], rfDown: ['500', '250'], rfCar: ['12500', '9000'], rfDays: ['20', '45'], rfWant: ['1000', '500'] },
  variants: [
    [seg('rfKnow', 'orig'), set('rfAmt', '25000'), set('rfTerm', '72'), set('rfLeft', '40')],
    [set('rfFees', '300'), seg('rfRoll', 'no')],
    [set('rfFees', '300'), set('rfCash', '2000'), set('rfDown', '500')],
    [set('rfCar', '12000'), set('rfDays', '20'), set('rfWant', '800'), set('rfFees', '200')],
    [set('rfNRate', '12'), set('rfFees', '400')],
    [set('rfNRate', '0'), set('rfRate', '0'), set('rfPay', '500')],
    [set('rfNTerm', '12'), set('rfBal', '2500000'), set('rfPay', '100000')]
  ],
  pools: { rfBal: ['0', '100', '14000', '230000', '5000000'], rfPay: ['0', '10', '420', '5000'], rfAmt: ['0', '25000', '900000'], rfTerm: ['1', '60', '600'], rfLeft: ['1', '36', '700'], rfRate: ['0', '4.5', '9', '36', '100'], rfNRate: ['0', '3', '12', '100'], rfNTerm: ['1', '48', '84', '600'], rfFees: ['0', '25', '900'], rfCash: ['0', '1000', '100000'], rfDown: ['0', '500', '90000'], rfCar: ['0', '500', '12500', '90000'], rfDays: ['0', '20', '4000'], rfWant: ['0', '500', '100000'] }
});
const cash = Object.assign({ slug: 'cash-out-refinance-calculator' }, base, {
  required: ['rfBal', 'rfPay', 'rfRate', 'rfNRate', 'rfNTerm', 'rfAmt', 'rfTerm', 'rfLeft', 'rfValue'],
  fill: [click('rfClear'), seg('rfKnow', 'bal'), seg('rfRoll', 'no'), set('rfValue', '400000'), set('rfBal', '220000'), set('rfRate', '7'), set('rfPay', '1500'), set('rfNRate', '6'), set('rfNTerm', '30')],
  optionalSamples: { rfLtv: ['80', '70'], rfCash: ['50000', '20000'], rfPts: ['1', '0.5'], rfFees: ['6000', '3000'], rfHeloc: ['8', '9.5'], rfHTerm: ['15', '10'], rfTax: ['400', '300'], rfIns: ['120', '90'], rfHoa: ['60', '40'], rfPmi: ['150', '100'] },
  variants: [
    [seg('rfKnow', 'orig'), set('rfAmt', '250000'), set('rfTerm', '30'), set('rfLeft', '24')],
    [set('rfFees', '6000'), seg('rfRoll', 'yes')],
    [set('rfFees', '6000'), set('rfPts', '1'), set('rfCash', '30000')],
    [set('rfLtv', '70'), set('rfFees', '4000')],
    [set('rfHeloc', '8'), set('rfHTerm', '15'), set('rfFees', '6000')],
    [set('rfTax', '400'), set('rfIns', '120'), set('rfHoa', '60'), set('rfPmi', '150')],
    [set('rfValue', '100000')],
    [set('rfNRate', '0'), set('rfRate', '0'), set('rfPay', '1000')]
  ],
  pools: { rfBal: ['0', '100', '220000', '5000000'], rfPay: ['0', '10', '1500', '50000'], rfAmt: ['0', '250000', '900000'], rfTerm: ['1', '30', '50'], rfLeft: ['1', '24', '70'], rfRate: ['0', '4.5', '7', '36', '100'], rfNRate: ['0', '3', '6', '100'], rfNTerm: ['1', '30', '50', '60'], rfValue: ['0', '1000', '400000', '90000000'], rfLtv: ['0', '60', '80', '100', '150'], rfCash: ['0', '20000', '900000'], rfPts: ['0', '1', '100'], rfFees: ['0', '3000', '90000'], rfHeloc: ['0', '8', '100'], rfHTerm: ['1', '15', '60'], rfTax: ['0', '400'], rfIns: ['0', '120'], rfHoa: ['0', '60'], rfPmi: ['0', '150'] }
});
[auto, cash].forEach((f) => fs.writeFileSync(path.join(__dirname, 'fixtures', f.slug + '.json'), JSON.stringify(f, null, 1) + '\n'));
console.log('fixtures written');
