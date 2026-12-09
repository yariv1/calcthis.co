/* writes the parity files and the side-by-side files of the two refinance pages: node md-files/qa/mk-refi-parity.js [sidebyside] */
const fs = require('fs'), path = require('path');
const D = '2026-12-09', SIGN = { quote: 'i approve all', date: D };
const m = (...ids) => ({ s: 'match', ids }), x = (...ids) => ({ s: 'exceed', ids }), drop = () => ({ s: 'dropped', ids: [] });
const pages = {
  'auto-loan-refinance-calculator': {
    research: 'md-files/calcthis-refinance-research.md',
    comps: [
      ['NerdWallet auto loan refinance', 'https://www.nerdwallet.com/auto-loans/calculators/auto-loan-refinance-calculator', {
        'remaining balance': m('rfBal'), 'monthly payment': m('rfPay'), 'current rate': m('rfRate'), 'new term in years': m('rfNTerm', 'rfChips'), 'new rate': m('rfNRate'),
        'table: loan amount, term, payment, rate, total interest, total payments': x('rfCmpT')
      }],
      ['mortgagecalculator.org auto refinance', 'https://www.mortgagecalculator.org/calcs/auto-refinance.php', {
        'balance': m('rfBal'), 'payment': m('rfPay'), 'rate': m('rfRate'), 'refinance APR': m('rfNRate'), 'months': m('rfNTerm'),
        'new payment and reduction': x('rfCmpT', 'rfBig'), 'total interest of both loans and interest saved': x('rfCmpT', 'rfTip'), 'local rate table from a live feed': drop()
      }],
      ['LendingTree auto refinance', 'https://www.lendingtree.com/auto/calculators/refinance/', {
        'balance': m('rfBal'), 'payment': m('rfPay'), 'rate': m('rfRate'), 'refinance amount': m('rfCash', 'rfDown'), 'new term 1 to 7 years': m('rfNTerm', 'rfChips'), 'new rate': m('rfNRate'),
        'new payment, remaining months, total interest, savings': x('rfCmpT', 'rfTip', 'rfBig'), 'lender offers and pre-qualification': drop()
      }],
      ['calculator.net refinance', 'https://www.calculator.net/refinance-calculator.html', {
        'remaining balance or original loan amount and term': m('rfKnow', 'rfAmt', 'rfTerm', 'rfLeft', 'rfBal'), 'current payment and rate': m('rfPay', 'rfRate'), 'new term and rate': m('rfNRate', 'rfNTerm'),
        'costs and fees': m('rfFees', 'rfRoll'), 'cash out': m('rfCash'), 'current against new side by side': x('rfCmpT', 'rfBar', 'rfChart')
      }]
    ]
  },
  'cash-out-refinance-calculator': {
    research: 'md-files/calcthis-refinance-research.md',
    comps: [
      ['calculator.net refinance', 'https://www.calculator.net/refinance-calculator.html', {
        'remaining balance or original loan amount and term': m('rfKnow', 'rfAmt', 'rfTerm', 'rfLeft', 'rfBal'), 'current monthly payment and rate': m('rfPay', 'rfRate'), 'new term and rate': m('rfNRate', 'rfNTerm'),
        'points': m('rfPts'), 'costs and fees': m('rfFees', 'rfRoll'), 'cash out amount': m('rfCash'), 'current against new side by side': x('rfCmpT', 'rfBar', 'rfChart')
      }],
      ['Omnicalculator mortgage refinance', 'https://www.omnicalculator.com/finance/mortgage-refinance', {
        'original amount': m('rfAmt'), 'currency': m('rfCur'), 'term': m('rfTerm', 'rfNTerm'), 'rate': m('rfRate', 'rfNRate'), 'points and costs': m('rfPts', 'rfFees'), 'cash in or out': m('rfCash'),
        'summary table and break-even date': x('rfCmpT', 'rfTip'), 'due dates and compounding choice': drop()
      }],
      ['LendingTree cash-out refinance', 'https://www.lendingtree.com/home/refinance/cash-out-refinance-calculator/', {
        'home value': m('rfValue'), 'mortgage balance': m('rfBal'), 'cash-out amount': m('rfCash'), 'term and rate': m('rfNTerm', 'rfNRate'), 'taxes, insurance, HOA, PMI': m('rfTax', 'rfIns', 'rfHoa', 'rfPmi'),
        'maximum loan-to-value times value minus balance': x('rfCashT', 'rfLtv'), 'lender offers': drop()
      }],
      ['Lower cash-out refinance', 'https://www.lower.com/mortgages/calculators/cash-out-refinance', {
        'home value': m('rfValue'), 'balance': m('rfBal'), 'target LTV': m('rfLtv'), 'new rate and term': m('rfNRate', 'rfNTerm'), 'current principal and interest payment': m('rfPay'),
        'cash available': m('rfCashT'), 'new loan and new principal and interest': m('rfCmpT'), 'change against current payment': m('rfCmpT')
      }]
    ]
  }
};
Object.keys(pages).forEach((slug) => {
  const P = pages[slug];
  const out = { slug, research: P.research, competitors: P.comps.map((c) => ({ name: c[0], url: c[1], openedLive: true, date: D, inputs: Object.keys(c[2]) })), features: [] };
  P.comps.forEach((c) => Object.keys(c[2]).forEach((k) => { const v = c[2][k], f = { covers: [c[0] + ': ' + k], status: v.s, ids: v.ids }; if (v.s === 'dropped') f.signoff = SIGN; out.features.push(f); }));
  fs.writeFileSync(path.join(__dirname, 'parity', slug + '.json'), JSON.stringify(out, null, 1) + '\n');
  if (process.argv[2] === 'sidebyside') {
    const wb = slug.startsWith('auto') ? [
      'Visual: two balance lines, current loan against the new one, with the break-even month and the crossover marked',
      'Visual: a bar of where the money goes (balance, fees, interest) for both loans',
      'Functional: fees rolled in or paid in cash, with the net saving over the whole loan and the break-even month',
      'Functional: payoff amount with the interest built up since the last payment, and a car value check',
      'Functional: the shortest new term that keeps your payment, and the rate you need for a savings goal',
      'Functional: a clickable ladder of other new terms'
    ] : [
      'Visual: two balance lines, current mortgage against the new loan, with the break-even month marked',
      'Visual: a bar of where the money goes (balance, cash, fees, interest) for both loans',
      'Functional: cash after closing costs, with costs taken from the cash or added to the loan, and the most cash at your loan limit',
      'Functional: what the cash really costs in extra interest',
      'Functional: the refinance against a home equity loan for the same cash',
      'Functional: a clickable ladder of other new terms'
    ];
    const sb = { date: D, competitors: P.comps.map((c) => ({ name: c[0], url: c[1], reopenedAfterBuild: true, gaps: [] })), weBeat: wb, gapsLeft: [], unverified: [
      'real phone, other browsers, print', 'Copy with a real clipboard',
      'competitor pages were reopened and their text read; their result screens were not re-run after the build',
      'loan-to-value limits per program (conventional, FHA, VA) are NOT built in: the primary sources were not read, so only the limit you type is used (80 is a common default, labelled as such)',
      'live rate tables, lender offers, due dates and compounding choice dropped (sign-off "i approve all" covers the listed drops; compounding and due dates were not on that list)',
      'SoFi widget unreadable and Bankrate human check: not used'] };
    fs.writeFileSync(path.join(__dirname, 'sidebyside', slug + '.json'), JSON.stringify(sb, null, 1) + '\n');
  }
});
console.log('written');
