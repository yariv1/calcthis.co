/* Builds md-files/qa/parity/rmd-calculator.json from competitor lists opened live 2027-01-01 (research: md-files/calcthis-rmd-research.md). Run: node md-files/qa/mk-rm-parity.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const D = '2027-01-01';
const comps = [
  { name: 'calculator.net', url: 'https://www.calculator.net/rmd-calculator.html', openedLive: true, date: D, inputs: ['year of birth', 'RMD year', 'balance on 12/31 of the prior year', 'spouse is the primary beneficiary yes or no', 'spouse birth year', 'expected return rate', 'result: RMD and distribution period', 'result: formula line', 'result: chart of balance and RMD', 'result: table by age to 120 with period, RMD and end balance'] },
  { name: 'omnicalculator.com', url: 'https://www.omnicalculator.com/finance/rmd', openedLive: true, date: D, inputs: ['spouse more than 10 years younger yes or no', 'age', 'account balance', 'currency picker', 'result: life expectancy factor', 'result: RMD', 'share result'] },
  { name: 'schwab.com', url: 'https://www.schwab.com/ira/ira-calculators/rmd', openedLive: true, date: D, inputs: ['date of birth', 'balance on 12/31', 'spouse primary beneficiary', 'spouse date of birth', 'result: RMD this year', 'link: 10 year or lifetime projection', 'link: inherited IRA calculator', 'FAQ list'] }
];
const f = (covers, status, ids, note, signoff) => { const o = { covers, status }; if (ids) o.ids = ids; if (note) o.note = note; if (signoff) o.signoff = signoff; return o; };
const SO = { quote: 'Approve all', date: D };
const features = [
  f(['calculator.net: year of birth', 'omnicalculator.com: age', 'schwab.com: date of birth'], 'match', ['rmBorn'], 'birth year sets the age and the start age (73 or 75) by law'),
  f(['calculator.net: RMD year'], 'exceed', ['rmYear'], 'any year 2022 to 2100, empty means this year'),
  f(['calculator.net: balance on 12/31 of the prior year', 'omnicalculator.com: account balance', 'schwab.com: balance on 12/31'], 'match', ['rmBal', 'rmBalLab']),
  f(['calculator.net: spouse is the primary beneficiary yes or no', 'omnicalculator.com: spouse more than 10 years younger yes or no', 'schwab.com: spouse primary beneficiary'], 'match', ['rmSp', 'rmSpNote']),
  f(['calculator.net: spouse birth year', 'schwab.com: spouse date of birth'], 'match', ['rmSpBorn']),
  f(['calculator.net: expected return rate'], 'match', ['rmRet']),
  f(['omnicalculator.com: currency picker'], 'match', ['rmCur']),
  f(['calculator.net: result: RMD and distribution period', 'omnicalculator.com: result: life expectancy factor', 'omnicalculator.com: result: RMD', 'schwab.com: result: RMD this year'], 'match', ['rmBig', 'rmSub', 'rmTip']),
  f(['calculator.net: result: formula line'], 'match', ['rmHow', 'rmSub']),
  f(['calculator.net: result: chart of balance and RMD'], 'exceed', ['rmChart', 'rmChart2', 'rmChartKey'], 'balance curve and RMD bars with the share of the balance, plus the deadline ribbon'),
  f(['calculator.net: result: table by age to 120 with period, RMD and end balance', 'schwab.com: link: 10 year or lifetime projection'], 'exceed', ['rmSchT', 'rmAll'], 'year-by-year table to age 100 or 120, with yearly withdrawal and today\'s money column'),
  f(['schwab.com: FAQ list'], 'match', ['rmFormula', 'rmStart'], 'the page text answers the common questions and the FAQ block'),
  f(['schwab.com: link: inherited IRA calculator'], 'dropped', null, 'inherited IRA rules (10-year rule) were not read in enough depth; the FAQ says the page is for your own accounts', SO),
  f(['omnicalculator.com: share result'], 'dropped', null, 'share link, same stance as earlier pages (copy result button is built)', SO)
];
const out = { slug: 'rmd-calculator', research: 'md-files/calcthis-rmd-research.md', competitors: comps, features };
fs.writeFileSync(path.join(ROOT, 'md-files/qa/parity/rmd-calculator.json'), JSON.stringify(out, null, 2) + '\n');
console.log('written', features.length, 'features');
