const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates the income tax pages (hub + one per state in STATES_PAGES) and registers them under Money & Finance.
   Every number in the text comes from CalcThis.itEngine. Figures and their addresses: md-files/calcthis-incometax-sources.md.
   Add a state: one entry in PAGES below (and its state rules in the engine if it needs a full return).
   Run: node md-files/gen-incometax-page.js, then node build.js. Yearly upkeep: new IRS / FTB figures in ITAX-ENGINE, then re-run. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'ITAX-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));
const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.itEngine;
const m = (x) => (x < -0.004 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
const pc = (x) => (Math.round(x * 1000) / 10) + '%';
const run = (o) => E.all(Object.assign({ year: 2026, status: 'single', age: 35 }, o));
const A = run({ wages: 80000, fedW: 9000 });
const A25 = run({ wages: 80000, year: 2025 });
const J = run({ status: 'mfj', wages: 80000, kids: 2 });
const H = run({ status: 'hoh', wages: 35000, kids: 2, age: 30 });
const K = run({ wages: 80000, k401: 8000 });
const AMTX = run({ wages: 200000, iso: 150000 });
const OT = run({ wages: 70000, overtime: 5000 });
const CC = run({ status: 'mfj', wages: 70000, spWages: 40000, kids: 2, care: { exp: 8000, num: 2 } });
const CC0 = run({ status: 'mfj', wages: 70000, spWages: 40000, kids: 2 });
const GA = run({ wages: 60000, gainLT: 10000 });
const SE = run({ biz: 60000 });
const PAYS = [30000, 50000, 80000, 100000, 150000, 200000, 400000];
const CA = run({ wages: 80000, state: 'CA' }), CA25 = run({ wages: 80000, state: 'CA', year: 2025 });
const CAJ = run({ status: 'mfj', wages: 60000, spWages: 30000, kids: 2, state: 'CA', ca: { rent: true } });
const CAE = run({ year: 2025, status: 'hoh', wages: 22000, kids: 2, age: 30, state: 'CA', ca: { young: true, rent: true } });
const CAM = run({ wages: 1500000, state: 'CA' });
const TX = run({ wages: 80000, state: 'TX' });
const TXJ = run({ status: 'mfj', wages: 90000, spWages: 60000, kids: 1, state: 'TX', saltProp: 9000, mortgage: 16000, charCash: 3000 });
const TXSE = run({ biz: 90000, state: 'TX' });
const TXOT = run({ wages: 65000, overtime: 8000, state: 'TX' });

const names = { single: 'Single', mfj: 'Married filing jointly', mfs: 'Married filing separately', hoh: 'Head of household' };
const bracketRows = (year, st) => { const t = E.Y[year].tops[E.idx(st)]; return E.RATE.map((r, i) => '<tr><td>' + pc(r) + '</td><td>' + (i === 0 ? '$0 to ' + m0(t[0]) : i === 6 ? 'over ' + m0(t[5]) : m0(t[i - 1]) + ' to ' + m0(t[i])) + '</td></tr>').join(''); };
const caRows = (year, i) => { const t = E.CA[year].tops[i]; return E.CARATE.map((r, k) => '<tr><td>' + pc(r) + '</td><td>' + (k === 0 ? '$0 to ' + m0(t[0]) : k === 8 ? 'over ' + m0(t[7]) : m0(t[k - 1]) + ' to ' + m0(t[k])) + '</td></tr>').join(''); };
const table = (head, rows) => '<table class="dtable it-ex-t"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table>';
const rowsOf = (list) => list.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('');

const SRCFED = `<li>IRS Rev. Proc. 2025-32 (2026 brackets, standard deduction, gains breakpoints, earned income credit, alternative minimum tax) and Rev. Proc. 2024-40 with the 2025 law changes for 2025.</li>
          <li>IRS Form 1040 instructions (2025), Schedule 1-A, Schedule A, Schedule 8812, Schedule H and Forms 2441, 5695, 6251, 8863, 8880, 8936, 8960 and 8962 with their instructions; Publications 505 (2026), 590-A, 596, 926 and 969.</li>
          <li>26 U.S.C. §§ 21, 55 and 68; Rev. Proc. 2025-25 and the HHS poverty guidelines for the health insurance credit.</li>`;

const PAGES = [];
/* ================= HUB ================= */
PAGES.push({
  slug: 'income-tax-calculator', state: '', name: 'Income Tax Calculator', menu: 'Income Tax',
  title: 'Income Tax Calculator 2026: Federal Tax & Refund',
  desc: 'Income tax calculator for 2026 and 2025: federal refund or tax to pay, credits and deductions with what each one saves, state estimate and take-home pay.',
  h1: 'Income Tax Calculator', eyebrow: '2026 and 2025 · refund · credits · alternative minimum tax',
  lead: `Type your pay and see your <strong>federal refund or tax to pay</strong> for 2026 or 2025, then add expenses to see what each one saves. A single person with <strong>${m0(80000)}</strong> of pay owes <strong>${m0(A.f.fedNet)}</strong> of federal income tax for 2026.`,
  schema: 'Free income tax calculator for tax years 2026 and 2025: federal income tax, alternative minimum tax, child, earned income, education, child care and other credits, newer deductions, self-employment and investment taxes, state estimate, refund planner, married joint against separate and take-home pay.',
  llms: 'Free 2026 and 2025 US income tax calculator: federal refund or tax due, every added credit or deduction with what it saves, alternative minimum tax, state estimate, refund planner and take-home pay.',
  card: 'Your 2026 or 2025 refund, and what each credit and deduction saves you.',
  homeLi: 'federal refund or tax for 2026 and 2025 and what each credit and deduction saves',
  faqs: [
    ['How is federal income tax calculated?', 'Add up your income, subtract adjustments to get adjusted gross income, subtract the standard or itemized deduction and a few others to get taxable income, apply the brackets, then take off credits. On ' + m0(80000) + ' of pay, single, 2026, taxable income is ' + m0(A.f.taxable) + ' and the tax is ' + m0(A.f.fedNet) + '.'],
    ['Will I get a refund?', 'You get a refund when your withholding, estimated payments and refundable credits are more than your tax. With ' + m0(9000) + ' withheld on the example above, the refund is ' + m0(A.f.refund) + '.'],
    ['What is the standard deduction for 2026?', m0(16100) + ' for single or married filing separately, ' + m0(32200) + ' married filing jointly and ' + m0(24150) + ' head of household. People 65 or older or blind get more.'],
    ['What is the alternative minimum tax?', 'A second tax calculation that adds some deductions and benefits back, subtracts a large exemption and applies 26% or 28%. You pay the higher of the two. Exercising incentive stock options is a common trigger: ' + m0(200000) + ' of pay plus ' + m0(150000) + ' of option spread gives ' + m0(AMTX.f.amt) + ' of alternative minimum tax for a single person in 2026.'],
    ['Which tax bracket am I in?', 'Your bracket is the rate on your last dollar of ordinary taxable income, not on all of it. The staircase in the calculator shows how many dollars fall in each step and where the next dollar goes.'],
    ['Is it better to take the standard deduction or itemize?', 'Whichever gives less tax. The calculator compares them for you: add mortgage interest, property taxes, medical costs or gifts from the list and the savings line says whether itemizing now beats the standard deduction.'],
    ['Do tips and overtime get taxed in 2026?', 'They are still income, but there is a deduction for qualified tips (up to ' + m0(25000) + ') and for the overtime premium (up to ' + m0(12500) + ', ' + m0(25000) + ' joint), shrinking above ' + m0(150000) + ' of income. On ' + m0(70000) + ' of pay with ' + m0(5000) + ' of overtime premium, tax is ' + m0(OT.f.fedNet) + '.'],
    ['What changed for 2026?', 'Brackets and the standard deduction went up, the home energy and clean vehicle credits ended, the child care credit rate rose to as much as 50%, people who do not itemize can deduct some cash gifts, and the health insurance credit stops above 400% of the poverty line.'],
    ['Can I use it for 2025?', 'Yes. Switch the tax year to 2025 to check a return you filed or still have to file. The same ' + m0(80000) + ' single example owes ' + m0(A25.f.fedNet) + ' for 2025.'],
    ['Does it include state income tax?', 'Pick a state. California is worked out from its yearly return rules, states without a wage tax show nothing, and other states are an estimate from their paycheck formulas for 2026, or your own rate.']
  ],
  left: () => `
        <h2>How to use the income tax calculator</h2>
        <p>Pick the tax year and your filing status, then type your pay before taxes: by the year, the month or the paycheck, or add it up month by month if your pay changes. Add the federal tax already withheld to see the <strong>refund or balance</strong>. Then press <strong>Add an expense or tax</strong> and search for what applies to you: child care, college, retirement saving, home energy, marketplace health insurance, donations and more. Each one asks only what its rule needs and shows what it saves, or why it saves nothing.</p>
        <p><strong>Go advanced</strong> holds business and investment income, retirement income, 401(k) money and other payments. The refund planner turns your result into an amount to change on each paycheck.</p>

        <h2 id="itFormula">The formula, step by step</h2>
        <div class="formula">
          Tax = brackets(income − adjustments − deductions) − credits + other taxes
          <small>Refund = withholding + payments + refundable credits − tax</small>
        </div>

        <h2 id="itExample">Worked example: ${m0(80000)} of pay, single, 2026</h2>
        ${table(['Step', 'Amount'], rowsOf([['Pay', m0(80000)], ['Standard deduction', m0(A.f.deduction)], ['Taxable income', m0(A.f.taxable)], ['Federal income tax', m(A.f.fedNet)], ['Effective rate', pc(A.effective)], ['Top bracket', pc(A.f.bracket)], ['Social Security and Medicare', m(A.fica)], ['Refund with ' + m0(9000) + ' withheld', m(A.f.refund)]]))}
        <p>Putting ${m0(8000)} of that pay into a 401(k) lowers the federal tax to ${m(K.f.fedNet)}. A married couple with the same ${m0(80000)} and two children owes ${m(J.f.fedNet)}.</p>

        <h2 id="itByPay">Federal income tax by pay, 2026</h2>
        ${table(['Pay', 'Single', 'Married, joint'], rowsOf(PAYS.map((x) => [m0(x), m0(run({ wages: x }).f.fedNet), m0(run({ wages: x, status: 'mfj' }).f.fedNet)])))}
        <p>Pay only, under 65, no children, standard deduction. Includes the extra 0.9% Medicare tax above $200,000.</p>`,
  right: () => `
        <h2 id="itBrackets">2026 tax brackets, single</h2>
        ${table(['Rate', 'Taxable income'], bracketRows(2026, 'single'))}
        <h2 id="itBracketsJ">2026 tax brackets, married filing jointly</h2>
        ${table(['Rate', 'Taxable income'], bracketRows(2026, 'mfj'))}
        <h2 id="itBracketsH">2026 tax brackets, head of household</h2>
        ${table(['Rate', 'Taxable income'], bracketRows(2026, 'hoh'))}

        <h2 id="itCredits">Credits and deductions you can add</h2>
        <p><strong>Children:</strong> ${m0(2200)} for each child under 17 and $500 for other dependents. A head of household with ${m0(35000)} of pay and two children gets a ${m(H.f.refund)} refund before any withholding, from the refundable credits. <strong>Child care:</strong> a couple earning ${m0(110000)} with two children and ${m0(8000)} of care costs saves ${m(CC0.f.fedNet - CC.f.fedNet)}.</p>
        <p><strong>Gains:</strong> long-term gains and qualified dividends are taxed at 0%, 15% or 20%. With ${m0(60000)} of pay and ${m0(10000)} of long-term gain the tax is ${m(GA.f.fedNet)}. <strong>Self-employment:</strong> ${m0(60000)} of business profit brings ${m(SE.f.seTax)} of self-employment tax and ${m(SE.f.incomeTaxAfter)} of income tax; the <a href="/self-employment-tax-calculator/">self-employment tax calculator</a> shows the quarterly payments.</p>

        <h2 id="itLimits">What it does not work out</h2>
        <p>Federal returns for nonresidents, rental losses, special gain rates on collectibles and building depreciation, carryovers from earlier years and the printed tax table (under ${m0(100000)} the official table can differ by a few dollars). Health insurance and foreign tax credits need the figures from your tax forms. State results other than California are estimates.</p>

        <h2>Related tools</h2>
        <p>State pages: <a href="/income-tax-calculator/california/">California income tax calculator</a> and <a href="/income-tax-calculator/texas/">Texas income tax calculator</a>. For one paycheck use the <a href="/paycheck-calculator/">paycheck calculator</a>; for extra hours the <a href="/overtime-calculator/">overtime calculator</a>; to turn hourly pay into yearly the <a href="/salary-calculator/">salary calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          ${SRCFED}
          <li>State estimates use the paycheck withholding formulas listed on each <a href="/paycheck-calculator/">paycheck calculator</a> page; California uses the Franchise Tax Board rules listed on its page.</li>
          <li>Compared with the calculators of calculator.net, NerdWallet, AARP, SmartAsset and talent.com, opened on 2026-11-28.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice or a tax return.</small></p>`,
  pills: [['/income-tax-calculator/california/', 'California Income Tax'], ['/income-tax-calculator/texas/', 'Texas Income Tax'], ['/paycheck-calculator/', 'Paycheck Calculator'], ['/self-employment-tax-calculator/', 'Self-Employment Tax']]
});
/* ================= CALIFORNIA ================= */
PAGES.push({
  slug: 'income-tax-calculator/california', state: 'CA', name: 'California Income Tax Calculator', menu: 'California Income Tax',
  title: 'California Income Tax Calculator 2026',
  desc: 'California income tax calculator for 2026 and 2025: state and federal refund or tax, exemption and renter credits, 1% over $1 million, SDI and take-home.',
  h1: 'California Income Tax Calculator', eyebrow: 'Franchise Tax Board rules · 2026 and 2025 · federal included',
  lead: `Get your <strong>California state tax and federal tax</strong> in one go, worked out from the state’s yearly return rules. A single Californian with <strong>${m0(80000)}</strong> of pay owes <strong>${m0(CA.s.tax)}</strong> of state income tax for 2026 and ${m0(CA.f.fedNet)} federal.`,
  schema: 'Free California income tax calculator for tax years 2026 and 2025: Form 540 style state tax with standard or itemized deductions, exemption credits, renter and child care credits, earned income and young child credits for 2025, California alternative minimum tax, behavioral health services tax, SDI, federal tax and take-home pay.',
  llms: 'Free California income tax calculator for 2026 and 2025 from Franchise Tax Board rules, with federal tax, state refund, credits, SDI and take-home pay.',
  card: 'California and federal tax together, from the state’s yearly return rules.',
  homeLi: 'California state and federal tax together, with the state credits and take-home pay',
  faqs: [
    ['How much is California income tax on $80,000?', 'For a single person with only pay, ' + m(CA.s.tax) + ' for 2026 and ' + m(CA25.s.tax) + ' for 2025, after the standard deduction and the personal exemption credit.'],
    ['What is the California standard deduction?', 'For 2026 it is ' + m0(5900) + ' single or married filing separately and ' + m0(11800) + ' joint, head of household or surviving spouse. For 2025 it was ' + m0(5706) + ' and ' + m0(11412) + '.'],
    ['What are exemption credits?', 'Amounts taken straight off the tax: ' + m0(158) + ' for each filer (2026) and ' + m0(491) + ' for each dependent. They shrink at high incomes.'],
    ['Does California tax Social Security or unemployment?', 'No. Both are left out of California income, even when part of your Social Security is taxable on the federal return.'],
    ['Does California have no tax on tips or overtime?', 'The federal deductions for tips, overtime, car loan interest and people 65 or older are not part of the California return, so the calculator leaves them out of state taxable income.'],
    ['Is an HSA deductible in California?', 'No. Health savings account contributions are added back to California income.'],
    ['What is the 1% extra tax?', 'The behavioral health services tax adds 1% on taxable income above $1 million. On ' + m0(1500000) + ' of pay, single, 2026, it is ' + m(CAM.s.bhs) + '.'],
    ['What is SDI and is it income tax?', 'State disability insurance is a payroll deduction, not income tax: 1.3% of all wages in 2026 and 1.2% in 2025. It is shown in take-home pay.'],
    ['Who gets the renter’s credit?', 'Renters of a California home for half the year or more with state adjusted gross income up to ' + m0(55830) + ' single or ' + m0(111660) + ' joint in 2026. It is $60 or $120.'],
    ['Are the 2026 California numbers final?', 'The Franchise Tax Board published the 2026 brackets, standard deduction and exemption credits in October 2026. The complete tables, including phase-out limits, the alternative minimum tax exemption and the earned income credit, are due in late December.']
  ],
  left: () => `
        <h2>How to use the California income tax calculator</h2>
        <p>California is already picked as your state. Type your pay, add federal and state tax withheld, and the page shows the federal result and the <strong>California refund or balance due</strong> in its own table. Under <strong>Add an expense or tax</strong> you will find the state items too: rent, the young child credit and the foster youth credit, beside mortgage interest, property taxes, donations, medical costs and child care.</p>

        <h2 id="caSteps">How California figures your tax</h2>
        <div class="formula">
          State tax = rate schedule(California AGI − deduction) − exemption credits − other credits
          <small>plus the alternative minimum tax and 1% above $1 million of taxable income</small>
        </div>

        <h2 id="caExample">Worked example: ${m0(80000)} of pay, single, 2026</h2>
        ${table(['Step', 'Amount'], rowsOf([['California adjusted gross income', m0(CA.s.agi)], ['Standard deduction', m0(CA.s.deduction)], ['Taxable income', m0(CA.s.taxable)], ['Tax from the rate schedule', m(CA.s.schedule)], ['Exemption credit', m(CA.s.exemption)], ['California income tax', m(CA.s.tax)], ['State disability insurance', m(CA.s.sdi)], ['Federal income tax', m(CA.f.fedNet)], ['Take-home pay', m(CA.takeHome)]]))}
        <p>A married couple with ${m0(60000)} and ${m0(30000)} of pay and two children who rent owes ${m(CAJ.s.tax)} of California tax for 2026.</p>

        <h2 id="caByPay">California and federal tax by pay, 2026</h2>
        ${table(['Pay', 'California', 'Federal'], rowsOf(PAYS.map((x) => { const r = run({ wages: x, state: 'CA' }); return [m0(x), m0(r.s.tax), m0(r.f.fedNet)]; })))}
        <p>Single, under 65, pay only; the federal column includes the extra 0.9% Medicare tax above $200,000. Printed tax tables, used by the state for taxable income of $100,000 or less, can differ by a few dollars.</p>`,
  right: () => `
        <h2 id="caRates">California 2026 rate schedule, single</h2>
        ${table(['Rate', 'Taxable income'], caRows(2026, 0))}
        <h2 id="caRatesJ">California 2026 rate schedule, joint</h2>
        ${table(['Rate', 'Taxable income'], caRows(2026, 1))}

        <h2 id="caCredits">California credits in the calculator</h2>
        <p><strong>Earned income and young child credits (2025):</strong> a head of household with two children, one under 6, and ${m0(22000)} of pay gets ${m0(CAE.s.eitc)} of California earned income credit and ${m0(CAE.s.yctc)} for the young child. The 2026 table is not published yet.</p>
        <p><strong>Child and dependent care:</strong> available up to $100,000 of federal adjusted gross income, as a share of the federal style amount. <strong>Itemizing:</strong> California allows no deduction for state income tax, has no $40,000 cap on property taxes and keeps the $1,000,000 mortgage limit.</p>

        <h2 id="caDiff">Where California differs from the federal return</h2>
        <p>Capital gains are taxed like other income. There is no business income deduction. Teacher expenses and HSA contributions are not deductible. State tax refunds are not income.</p>

        <h2>Related tools</h2>
        <p>Compare with the <a href="/income-tax-calculator/">federal income tax calculator</a> for every state, or see one paycheck with the <a href="/paycheck-calculator/california/">California paycheck calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>Franchise Tax Board Tax News, October 2026: 2026 rate schedules, standard deduction, exemption and renter’s credit limits.</li>
          <li>2025 Personal Income Tax Booklet (Form 540), Schedule CA, Schedule P, Forms FTB 3506 and 3514, and the 2026 Form 540-ES instructions; Employment Development Department disability insurance rates.</li>
          ${SRCFED}
          <li>Compared with SmartAsset, talent.com, calculator.net and the Franchise Tax Board’s own tax calculator, opened on 2026-11-28.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice. Full-year residents only.</small></p>`,
  pills: [['/income-tax-calculator/', 'Income Tax Calculator'], ['/paycheck-calculator/california/', 'California Paycheck'], ['/income-tax-calculator/texas/', 'Texas Income Tax'], ['/self-employment-tax-calculator/', 'Self-Employment Tax']]
});
/* ================= TEXAS ================= */
PAGES.push({
  slug: 'income-tax-calculator/texas', state: 'TX', name: 'Texas Income Tax Calculator', menu: 'Texas Income Tax',
  title: 'Texas Income Tax Calculator 2026',
  desc: 'Texas income tax calculator for 2026 and 2025: no state income tax, so see your federal refund or tax, credits, Social Security, Medicare and take-home.',
  h1: 'Texas Income Tax Calculator', eyebrow: 'No state income tax · federal 2026 and 2025',
  lead: `Texas takes <strong>no state income tax</strong>, so a Texan’s income tax return is the federal one. A single Texan with <strong>${m0(80000)}</strong> of pay owes <strong>${m0(TX.f.fedNet)}</strong> federal for 2026 and keeps <strong>${m0(TX.takeHome)}</strong> after Social Security and Medicare.`,
  schema: 'Free Texas income tax calculator for 2026 and 2025: no Texas state income tax, federal refund or tax due, credits and deductions with their savings, Social Security and Medicare, take-home pay and married filing comparison.',
  llms: 'Free Texas income tax calculator for 2026 and 2025: Texas has no individual income tax; federal refund or tax, credits, payroll taxes and take-home pay.',
  card: 'No state income tax in Texas: your federal tax and take-home pay.',
  homeLi: 'federal refund, payroll taxes and take-home pay for Texans, who pay no state income tax',
  faqs: [
    ['Does Texas have a state income tax?', 'No. Article 8, section 24-a of the Texas Constitution, added in 2019, says the legislature may not tax the net incomes of individuals.'],
    ['Does Texas tax capital gains?', 'No. Section 24-b of the same article prohibits a state tax on the capital gains of individuals, families, estates and trusts. Federal tax on gains still applies.'],
    ['How much tax do I pay on $80,000 in Texas?', 'For a single person in 2026: ' + m(TX.f.fedNet) + ' of federal income tax and ' + m(TX.fica) + ' of Social Security and Medicare, leaving ' + m(TX.takeHome) + '.'],
    ['What is $80,000 a year after taxes in Texas, per month?', 'About ' + m(TX.takeHome / 12) + ' a month, or ' + m(TX.takeHome / 26) + ' every two weeks, with no other deductions from pay.'],
    ['Do Texans file a state return?', 'There is no Texas individual income tax return. You still file the federal Form 1040.'],
    ['Can Texans deduct sales tax?', 'If you itemize, the federal return lets you deduct state and local general sales taxes in place of income taxes, together with property taxes, up to the federal cap of ' + m0(40400) + ' for 2026.'],
    ['Is overtime taxed in Texas?', 'Only federally. Up to ' + m0(12500) + ' of the overtime premium (' + m0(25000) + ' joint) can be deducted: ' + m0(65000) + ' of pay including ' + m0(8000) + ' of premium leaves ' + m(TXOT.f.fedNet) + ' of federal tax.'],
    ['What about self-employed Texans?', 'No state income tax, but federal self-employment tax still applies: ' + m0(90000) + ' of profit means ' + m(TXSE.f.seTax) + ' of self-employment tax and ' + m(TXSE.f.incomeTaxAfter) + ' of income tax in 2026.'],
    ['Which taxes do Texans pay instead?', 'Sales and property taxes. They are not part of an income tax calculation; the Texas sales tax page works out the first.']
  ],
  left: () => `
        <h2>How to use the Texas income tax calculator</h2>
        <p>Texas is picked as your state, so no state tax is added. Type your pay and the federal tax your employer withheld to see whether a <strong>refund</strong> is coming. Self-employed, investing or retired: open <strong>Go advanced</strong>. Homeowners can add property taxes, sales tax and mortgage interest from the list and see whether itemizing is worth it.</p>

        <h2 id="txPays">What comes out of a Texas paycheck</h2>
        <div class="formula">
          Take-home = pay − federal income tax − 6.2% Social Security − 1.45% Medicare
          <small>Social Security stops at $184,500 of wages in 2026; an extra 0.9% Medicare applies at high pay</small>
        </div>

        <h2 id="txByPay">Texas take-home pay by salary, 2026</h2>
        ${table(['Pay', 'Federal tax', 'FICA', 'Take-home', 'A month'], rowsOf(PAYS.map((x) => { const r = run({ wages: x, state: 'TX' }); return [m0(x), m0(r.f.fedNet), m0(r.fica), m0(r.takeHome), m0(r.takeHome / 12)]; })))}
        <p>Single, under 65, no children, no deductions from pay. Federal tax includes the extra 0.9% Medicare tax above $200,000; FICA is the 6.2% and 1.45% taken from pay.</p>`,
  right: () => `
        <h2 id="txExample">Example: a Texas family that owns its home</h2>
        <p>A married couple with ${m0(90000)} and ${m0(60000)} of pay, one child, ${m0(9000)} of property tax, ${m0(16000)} of mortgage interest and ${m0(3000)} of cash gifts:</p>
        ${table(['Line', 'Amount'], rowsOf([['Itemized total', m0(TXJ.f.itemized)], ['Standard deduction', m0(TXJ.f.std)], ['Deduction used', m0(TXJ.f.deduction)], ['Taxable income', m0(TXJ.f.taxable)], ['Child tax credit', m0(TXJ.f.ctc)], ['Federal income tax', m(TXJ.f.fedNet)], ['Take-home pay', m(TXJ.takeHome)]]))}
        <p>When the standard deduction is larger, the home costs save nothing on income tax; the calculator says so beside each one.</p>

        <h2 id="txState">No income tax, by constitution</h2>
        <p>Many states without an income tax could add one by statute. In Texas the ban on taxing individual net income is written into the constitution (article 8, section 24-a), next to a ban on taxing capital gains (section 24-b) and on a state property tax (section 1-e). Local governments still levy property taxes.</p>

        <h2 id="txMove">Moving between states</h2>
        <p>Pick another state in the calculator to see the same pay with its tax. California on ${m0(80000)} costs ${m0(CA.s.tax)} of state income tax and ${m0(CA.s.sdi)} of disability insurance a year, single, 2026.</p>

        <h2>Related tools</h2>
        <p>One paycheck: the <a href="/paycheck-calculator/texas/">Texas paycheck calculator</a>. Purchases: the <a href="/sales-tax-calculator/texas/">Texas sales tax calculator</a>. Any state: the <a href="/income-tax-calculator/">income tax calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>Texas Constitution, article 8, sections 1-e, 24-a and 24-b (statutes.capitol.texas.gov).</li>
          ${SRCFED}
          <li>Compared with SmartAsset, talent.com and calculator.net, opened on 2026-11-28.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice.</small></p>`,
  pills: [['/income-tax-calculator/', 'Income Tax Calculator'], ['/paycheck-calculator/texas/', 'Texas Paycheck'], ['/sales-tax-calculator/texas/', 'Texas Sales Tax'], ['/income-tax-calculator/california/', 'California Income Tax']]
});

/* ---------- the calculator card ---------- */
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const tfld = (id, label, unit, ph, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note(id + 'Note')}`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts, def) => { const d = opts.find((o) => o[0] === def) || opts[0]; return `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${d[0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${d[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o) => `<button type="button" class="csel-opt${o === d ? ' on' : ''}" role="option" aria-selected="${o === d}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`; };
const ta = (hid, inId, list, label, ph, labId) => `<div class="fld"><span class="lab"${labId ? ' id="' + labId + '"' : ''}>${label}</span><div class="st-ta"><div class="inp"><input id="${inId}" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${list}" aria-label="${label}" placeholder="${ph}"><input id="${hid}" type="hidden" value=""></div><div class="st-ta-list" id="${list}" role="listbox" style="display:none"></div></div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const months = (pre, btn, wrap, fill, noteId) => `<p class="it-mlink"><button class="linkbtn" id="${btn}" type="button" aria-expanded="false">Add it up month by month</button></p>
        <div id="${wrap}" style="display:none">
          ${[0, 2, 4, 6, 8, 10].map((i) => '<div class="cc-two">' + `<div>${tfld(pre + (i + 1), MN[i], '$', 'e.g. 6,500').replace(note(pre + (i + 1) + 'Note'), '')}</div><div>${tfld(pre + (i + 2), MN[i + 1], '$', 'e.g. 6,500').replace(note(pre + (i + 2) + 'Note'), '')}</div>` + '</div>').join('\n          ')}
          ${mkSeg(fill, 'Months left empty', [['zero', 'Count as nothing'], ['avg', 'Use my average']], 'zero')}
          ${note(noteId)}
        </div>`;
const PER = [['year', 'A year'], ['month', 'A month'], ['check', 'A paycheck']];
const FQ = [['w', 'Weekly (52 a year)'], ['b', 'Every two weeks (26 a year)'], ['s', 'Twice a month (24 a year)'], ['m', 'Monthly (12 a year)'], ['d', 'Per day (260 days a year)'], ['h', 'Per hour (2,080 hours a year)']];
function card(P) {
  return `
        <div class="sl-head"><h2 class="card-h2" id="itH2">Your 2026 return</h2><div class="csel sl-cur" id="itCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div></div>
        <div id="itFxW" style="display:none">
          <div class="fld"><label class="lab" for="itFx"><span id="itFxLab">1 EUR in US dollars</span> <span class="unit">USD</span></label><div class="inp"><input id="itFx" type="text" inputmode="decimal" autocomplete="off" placeholder="type the exchange rate"></div></div>
          ${note('itFxNote')}
        </div>
        ${mkSeg('itYear', 'Tax year', [['2026', '2026'], ['2025', '2025']], '2026')}
        ${csel('itStatus', 'Filing status', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['mfs', 'Married filing separately'], ['hoh', 'Head of household'], ['qss', 'Surviving spouse']])}
        ${note('itStatusNote')}
        ${ta('itState', 'itStateIn', 'itStateList', 'State', P.state === 'CA' ? 'California (type to change)' : P.state === 'TX' ? 'Texas (type to change)' : 'Type to pick a state')}
        ${note('itStateNote')}
        <div id="itCountyFld" style="display:none">
          ${ta('itCounty', 'itCountyIn', 'itCountyList', 'County', 'Type your county', 'itCountyLab')}
          ${note('itCountyNote')}
        </div>
        <div id="itRateFld" style="display:none">
          ${tfld('itStRate', 'Your state tax rate', '%', 'e.g. 4.5')}
        </div>
        <div class="cc-two"><div>${tfld('itAge', 'Your age', '', 'e.g. 35', 'numeric')}</div><div id="itSpAgeF" class="it-off">${tfld('itSpAge', 'Spouse’s age', '', 'e.g. 33', 'numeric')}</div></div>
        <div class="cc-two"><div>${tfld('itKids', 'Children under 17', '', 'e.g. 2', 'numeric')}</div><div>${tfld('itDeps', 'Other dependents', '', 'e.g. 1', 'numeric')}</div></div>
        ${tfld('itPay', 'Your pay before taxes', '$', 'e.g. 80,000')}
        ${mkSeg('itPer', 'That pay is', PER, 'year')}
        <div id="itFreqF" style="display:none">${csel('itFreq', 'How often you are paid', FQ, 'b')}</div>
        ${months('itMo', 'itMoBtn', 'itMoIn', 'itMoFill', 'itMoNote')}
        <div id="itSpPayW" class="it-off">
          ${tfld('itSpPay', 'Spouse’s pay before taxes', '$', 'e.g. 55,000')}
          ${mkSeg('itSpPer', 'Spouse’s pay is', PER, 'year')}
          <div id="itSpFreqF" style="display:none">${csel('itSpFreq', 'How often your spouse is paid', FQ, 'b')}</div>
        </div>
        ${tfld('itFedW', 'Federal tax withheld this year', '$', 'e.g. 9,000')}
        <div id="itStWF">${tfld('itStW', 'State tax withheld this year', '$', 'e.g. 3,000')}</div>
        <div class="res-hint" id="itHint" style="display:none;text-align:left;margin:0 0 15px"></div>
        <div id="itItems"></div>
        <button class="it-add" id="itAddBtn" type="button" aria-expanded="false">+ Add an expense or tax</button>
        <div id="itAddW" style="display:none">
          <div class="fld"><label class="lab" for="itFind">Search the list</label><div class="inp"><input id="itFind" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. child care"></div></div>
          <div id="itList"></div>
        </div>
        <div id="itAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Pay details')}
          ${tfld('itK401', 'Your 401(k) money taken from pay', '$', 'e.g. 8,000')}
          <div id="itSpK401F" class="it-off">${tfld('itSpK401', 'Spouse’s 401(k) money', '$', 'e.g. 5,000')}</div>
          ${tfld('itMed', 'Your Medicare wages, if different from pay', '$', 'e.g. 78,000')}
          <div id="itSpMedF" class="it-off">${tfld('itSpMed', 'Spouse’s Medicare wages', '$', 'e.g. 50,000')}</div>
          ${grp('Business and farm')}
          ${tfld('itBiz', 'Your business profit', '$', 'e.g. 30,000')}
          ${months('itBm', 'itBmBtn', 'itBmIn', 'itBmFill', 'itBmNote')}
          <div id="itSpBizF" class="it-off">${tfld('itSpBiz', 'Spouse’s business profit', '$', 'e.g. 10,000')}</div>
          ${tfld('itFarm', 'Farm profit or loss', '$', 'e.g. 5,000')}
          ${mkSeg('itSstb', 'Health, law, consulting or similar service business?', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('itSstbNote')}
          ${grp('Savings and investments')}
          ${tfld('itInt', 'Taxable interest', '$', 'e.g. 900')}
          ${tfld('itExInt', 'Tax-exempt interest', '$', 'e.g. 500')}
          ${tfld('itDivO', 'All dividends (ordinary)', '$', 'e.g. 1,200')}
          ${tfld('itDivQ', 'Of those, qualified dividends', '$', 'e.g. 1,000')}
          ${tfld('itGainS', 'Short-term gain or loss', '$', 'e.g. 2,000')}
          ${tfld('itGainL', 'Long-term gain or loss', '$', 'e.g. 5,000')}
          ${tfld('itGainO', 'Other gains or losses', '$', 'e.g. 1,000')}
          ${tfld('itRent2', 'Rental and royalty profit', '$', 'e.g. 6,000')}
          ${grp('Retirement and benefits')}
          ${tfld('itIraD', 'Taxable IRA withdrawals', '$', 'e.g. 10,000')}
          ${tfld('itPension', 'Taxable pension and annuity income', '$', 'e.g. 18,000')}
          ${tfld('itUnemp', 'Unemployment pay', '$', 'e.g. 4,000')}
          ${tfld('itSS', 'Social Security benefits', '$', 'e.g. 24,000')}
          ${grp('Other income')}
          ${tfld('itRefundSt', 'Taxable state tax refund', '$', 'e.g. 400')}
          ${tfld('itAlimIn', 'Alimony received (pre-2019 agreement)', '$', 'e.g. 6,000')}
          ${tfld('itOther', 'Any other taxable income', '$', 'e.g. 1,000')}
          ${grp('Other payments')}
          ${tfld('itLocW', 'Local tax withheld', '$', 'e.g. 600')}
          ${tfld('itEst', 'Estimated federal tax paid', '$', 'e.g. 2,000')}
          ${tfld('itOtherPay', 'Other federal payments', '$', 'e.g. 500')}
          ${grp('Deductions')}
          ${mkSeg('itDed', 'Which deduction', [['auto', 'Best for me'], ['std', 'Standard'], ['item', 'Itemized']], 'auto')}
          ${note('itDedNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="itClear" type="button">Clear fields</button>
          <button class="advbtn" id="itAdvBtn" type="button">
            <span id="itAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="it-exbtn"><button class="linkbtn" id="itEx" type="button">See an example</button></p>`;
}
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}"></p>` : ''}`;
const result = `
        <div class="bf-res">
          <div class="res-lab" id="itLab">Your 2026 refund or tax</div>
          <div class="res-big"><span id="itBig">—</span></div>
          <div class="res-sub" id="itSub">Type your pay (or another income) to see your refund or tax.</div>
        </div>
        <div id="itBody" style="display:none">
          <p class="res-tip adv-tip" id="itTip"></p>
${tb('itKey')}
${sec('itCaW', 'Your California return', tb('itCa', 'itCaKey'), true)}
${sec('itStairW', 'Your bracket staircase', '            <div id="itStairs"></div>\n            <p class="cb-note" id="itStairKey"></p>')}
${sec('itSavesW', 'What your additions change', tb('itSaves'), true)}
${sec('itTakeW', 'Take-home pay', tb('itTake', 'itTakeKey'))}
${sec('itPlanW', 'Refund planner', `            ${tfld('itWant', 'Refund you want at the end', '$', 'e.g. 1,000').replace(note('itWantNote'), '')}
            ${tfld('itChecks', 'Paychecks left this year', '', 'e.g. 10', 'numeric').replace(note('itChecksNote'), '')}
            <p class="av-note" id="itPlanOut"></p>`)}
${sec('itMovesW', 'What moves your tax', tb('itMoves', 'itMovesKey'))}
${sec('itJsW', 'Married: joint or separate', tb('itJs', 'itJsKey'), true)}
${sec('itStatesW', 'The same return in other states', `            <p class="it-mlink2"><button class="linkbtn" id="itStatesBtn" type="button" aria-expanded="false">Compare all states</button></p>\n            <div id="itStatesT" style="display:none">\n${tb('itStates')}\n            </div>\n            <p class="cb-note" id="itStatesKey" style="display:none"></p>`)}
${sec('itStepW', 'Line by line', tb('itSteps'))}
${sec('itTabW', 'Tax by pay', tb('itTab', 'itTabKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="itCopyTxt">Copy result</button></div>
          <div id="itCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="itHow"></ol>
        </div>`;

const PIC = '<path d="M4 6h16v12H4zM4 10h16"/>';
function pill(href, label) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC}</svg>\n        ${label}\n      </a>`; }
function build(P) {
  if (P.title.length > 60) throw new Error('title too long ' + P.title.length);
  if (P.desc.length > 158) throw new Error('desc too long ' + P.desc.length);
  const url = 'https://calcthis.co/' + P.slug + '/';
  const head = headTop
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + esc(P.title) + '</title>')
    .replace(/<meta name="description" content="[^"]*">/, () => '<meta name="description" content="' + esc(P.desc) + '">')
    .replace(/<link rel="canonical" href="[^"]*">/, () => '<link rel="canonical" href="' + url + '">')
    .replace(/<meta property="og:title" content="[^"]*">/, () => '<meta property="og:title" content="' + esc(P.title) + '">')
    .replace(/<meta property="og:description" content="[^"]*">/, () => '<meta property="og:description" content="' + esc(P.desc) + '">')
    .replace(/<meta property="og:url" content="[^"]*">/, () => '<meta property="og:url" content="' + url + '">')
    .replace(/<meta name="twitter:title" content="[^"]*">/, () => '<meta name="twitter:title" content="' + esc(P.title) + '">')
    .replace(/<meta name="twitter:description" content="[^"]*">/, () => '<meta name="twitter:description" content="' + esc(P.desc) + '">');
  const jsonApp = { '@context': 'https://schema.org', '@type': 'WebApplication', name: P.name, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: P.schema };
  const jsonFaq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: P.faqs.map((q) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1].replace(/<[^>]+>/g, '') } })) };
  const items = [{ '@type': 'ListItem', position: 1, name: 'CalcThis', item: 'https://calcthis.co/' }];
  if (P.state) items.push({ '@type': 'ListItem', position: 2, name: 'Income Tax Calculator', item: 'https://calcthis.co/income-tax-calculator/' });
  items.push({ '@type': 'ListItem', position: items.length + 1, name: P.name, item: url });
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
  const ld = [jsonApp, jsonFaq, crumbs].map((j) => '<script type="application/ld+json">\n' + JSON.stringify(j, null, 2) + '\n</script>\n').join('');
  const body = `<body class="p-bmr p-cc p-it">
<div class="wrap">

${hdr}

  <section class="hero">
    <div class="eyebrow">${P.eyebrow}</div>
    <h1>${P.h1}</h1>
    <p>${P.lead}</p>
  </section>

  <div class="grid">

    <!-- INPUT -->
    <div class="card" data-state="${P.state}">
      <div class="card-pad">${card(P)}
      </div>
    </div>

    <!-- RESULT -->
    <div class="card">
      <div class="card-pad">${result}
      </div>
    </div>

  </div>

  <!-- mobile sticky bar -->
  <div class="mbar" id="mbar">
    <span class="mbar-lab" id="itMLab">Refund</span>
    <div class="mbar-vals"><b id="itMVal">—</b></div>
  </div>

  <div class="related-calcs">
    <p class="related-calcs-h">More calculators that may interest you</p>
    <div class="pills">
${P.pills.map((q) => pill(q[0], q[1])).join('\n')}
    </div>
  </div>

  <section class="content">
    <div class="grid2">
      <div>${P.left()}
      </div>

      <div>${P.right()}
      </div>
    </div>

    <h2 id="itFaq" style="margin-top:36px">Common questions</h2>
${P.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initIncomeTaxCalc();</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + P.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(P.slug, 'written; title', P.title.length, 'desc', P.desc.length);
}
PAGES.forEach(build);

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
let prev = { slug: 'self-employment-tax-calculator', menu: 'Self-Employment Tax', name: 'Self-Employment Tax Calculator' };
PAGES.forEach((P) => {
  const url = 'https://calcthis.co/' + P.slug + '/', slug = '/' + P.slug + '/', ps2 = '/' + prev.slug + '/';
  const pv = prev;
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + reEsc(pv.slug) + "\\/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + P.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes('](' + url + ')') ? lt : lt.replace(new RegExp('(- \\[[^\\n]*\\]\\(https:\\/\\/calcthis\\.co' + reEsc(ps2) + '\\)[^\\n]*\\n)'), (mm) => mm + '- [' + P.title + '](' + url + '): ' + P.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + pv.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + P.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + reEsc(ps2) + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + P.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "/self-employment-tax-calculator/": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(P.title) + ',\n    "d": ' + JSON.stringify(P.desc) + '\n  },\n  "/self-employment-tax-calculator/": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + P.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + pv.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + P.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + P.name + '</h3>')) {
      const card2 = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><path d="M6 27v-6h6v-6h6V9h8v18" stroke="#37503F" stroke-width="2" stroke-linejoin="round"/><rect x="19" y="10" width="6" height="17" fill="#B5761F"/></svg>
      </span>
      <h3>${P.name}</h3>
      <p>${P.card}</p>
      <span class="go">Open calculator
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </a>

`;
      h = h.replace('    <a class="calc" href="/self-employment-tax-calculator/">', () => card2 + '    <a class="calc" href="/self-employment-tax-calculator/">');
    }
    const li = '<a href="' + slug + '">' + P.menu + '</a><span>';
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + reEsc(ps2) + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + P.menu + '</a><span> — ' + P.homeLi + '</span></li>\n');
    return h;
  });
  prev = { slug: P.slug, menu: P.menu, name: P.name };
});
