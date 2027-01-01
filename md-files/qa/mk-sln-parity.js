/* Builds md-files/qa/parity/student-loan-payoff-calculator.json from the competitor lists opened live on 2027-01-01 (research: md-files/calcthis-studentloan-research.md). Run: node md-files/qa/mk-sln-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2027-01-01';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/student-loan-calculator.html', openedLive: true, date: D, inputs: [
    'simple: any three of balance, remaining term, rate and payment', 'extra payment per month', 'extra payment per year', 'one-time extra payment', 'payoff altogether option', 'result: new payoff time', 'result: months saved and interest saved',
    'result: total interest and total payments', 'result: principal versus interest pie', 'result: both schedules side by side', 'projection: years to graduate', 'projection: loan per year', 'projection: current balance', 'projection: loan term after school',
    'projection: grace period in months', 'projection: pay interest during school yes or no', 'result: balance after graduation and after grace'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/student-loan', openedLive: true, date: D, inputs: [
    'loan balance', 'interest rate', 'loan term', 'monthly payment', 'extra monthly payment', 'currency picker', 'result: payoff time', 'result: total interest', 'result: interest saved by extra payments', 'result: amortization schedule'] },
  { name: 'studentloanplanner.com', url: 'https://www.studentloanplanner.com/student-loan-payoff-calculator/', openedLive: true, date: D, inputs: [
    'federal or private loans', 'several loans with balance and rate', 'income-driven repayment plan comparison', 'payment under the standard plan', 'extra payment', 'result: payoff time and total paid', 'warning about paying ahead on income-driven plans'] },
  { name: 'ramseysolutions.com', url: 'https://www.ramseysolutions.com/debt/student-loan-payoff-calculator', openedLive: true, date: D, inputs: [
    'loan balance', 'interest rate', 'monthly income', 'monthly payment', 'extra payment', 'result: debt-free date', 'argument: snowball', 'budgeting app link'] },
  { name: 'smartasset.com', url: 'https://smartasset.com/student-loans/student-loan-calculator', openedLive: true, date: D, inputs: [
    'loan amount', 'interest rate', 'loan term', 'result: monthly payment', 'result: total interest', 'lender or refinance offers'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['calculator.net: simple: any three of balance, remaining term, rate and payment', 'omnicalculator.com: loan balance', 'omnicalculator.com: interest rate', 'omnicalculator.com: loan term', 'omnicalculator.com: monthly payment', 'studentloanplanner.com: several loans with balance and rate', 'ramseysolutions.com: loan balance', 'ramseysolutions.com: interest rate', 'ramseysolutions.com: monthly payment', 'smartasset.com: loan amount', 'smartasset.com: interest rate', 'smartasset.com: loan term'], 'exceed', ['slnLoans', 'slnAddLoan'], 'any number of loans, each with balance, rate and either its payment or its time left'),
  f(['omnicalculator.com: currency picker'], 'match', ['slnCur']),
  f(['calculator.net: extra payment per month', 'omnicalculator.com: extra monthly payment', 'studentloanplanner.com: extra payment', 'ramseysolutions.com: extra payment'], 'match', ['slnMode', 'slnExtra', 'slnBud']),
  f(['calculator.net: extra payment per year'], 'match', ['slnYr']),
  f(['calculator.net: one-time extra payment'], 'match', ['slnExtras', 'slnAddExtra']),
  f(['calculator.net: payoff altogether option'], 'match', ['slnMode', 'slnTimeF']),
  f(['calculator.net: result: new payoff time', 'omnicalculator.com: result: payoff time', 'studentloanplanner.com: result: payoff time and total paid', 'ramseysolutions.com: result: debt-free date'], 'match', ['slnBig', 'slnSub']),
  f(['calculator.net: result: months saved and interest saved', 'omnicalculator.com: result: interest saved by extra payments'], 'match', ['slnTrapT', 'slnTip']),
  f(['calculator.net: result: total interest and total payments', 'omnicalculator.com: result: total interest', 'smartasset.com: result: total interest'], 'match', ['slnSub']),
  f(['calculator.net: result: principal versus interest pie'], 'match', ['slnBar', 'slnBarKey']),
  f(['calculator.net: result: both schedules side by side'], 'exceed', ['slnTrapT', 'slnChart'], 'your payments only against a faster plan in a table, plus a stacked balance chart loan by loan'),
  f(['omnicalculator.com: result: amortization schedule'], 'match', ['slnSchT', 'slnAll']),
  f(['smartasset.com: result: monthly payment'], 'match', ['slnLoanT', 'slnSteps']),
  f(['calculator.net: projection: years to graduate', 'calculator.net: projection: grace period in months', 'calculator.net: projection: pay interest during school yes or no', 'calculator.net: result: balance after graduation and after grace'], 'exceed', ['slnSY', 'slnGM', 'slnIP', 'slnPreT', 'slnPre'], 'interest before the first payment added or paid, per loan, with a chart of the balance while in school and the date of the first payment'),
  f(['calculator.net: projection: loan per year', 'calculator.net: projection: current balance', 'calculator.net: projection: loan term after school'], 'exceed', ['slnNB', 'slnNR', 'slnNT', 'slnLoans'], 'current loans and borrowing each year together, with a rate and repayment years for the new loans'),
  f(['studentloanplanner.com: federal or private loans'], 'match', ['slnLoans'], 'Federal or Private per loan under Go advanced'),
  f(['studentloanplanner.com: income-driven repayment plan comparison', 'studentloanplanner.com: payment under the standard plan'], 'exceed', ['slnPlT', 'slnPlNote', 'slnAGI', 'slnDep', 'slnGr'], 'your payments, Tiered Standard Plan and RAP side by side with time, total paid and what is discharged'),
  f(['ramseysolutions.com: argument: snowball'], 'exceed', ['slnOrder', 'slnMotT'], 'snowball next to avalanche with the month of the first win and the extra interest'),
  f(['smartasset.com: lender or refinance offers'], 'exceed', ['slnLR', 'slnLK', 'slnLT', 'slnLP', 'slnLF', 'slnLnT'], 'refinance check with your own rate, term or payment and fee, with a warning that a private loan leaves the federal plans'),
  f(['ramseysolutions.com: monthly income'], 'match', ['slnAGI'], 'yearly income is used for the RAP payment'),
  f(['studentloanplanner.com: warning about paying ahead on income-driven plans'], 'dropped', null, 'paid-ahead IDR warning: the page states RAP rules read on studentaid.gov instead', SO),
  f(['ramseysolutions.com: budgeting app link'], 'dropped', null, 'advertising link to a budgeting app', SO)
];
const out = { slug: 'student-loan-payoff-calculator', research: 'md-files/calcthis-studentloan-research.md', competitors: comps, features };
fs.writeFileSync(path.join(ROOT, 'md-files/qa/parity/student-loan-payoff-calculator.json'), JSON.stringify(out, null, 2) + '\n');
console.log('written', features.length, 'features');
