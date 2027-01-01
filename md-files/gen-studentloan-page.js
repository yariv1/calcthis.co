const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /student-loan-payoff-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.slnEngine.
   Research: md-files/calcthis-studentloan-research.md. Run: node md-files/gen-studentloan-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* STUDENT-ENGINE:START */'), app.indexOf('/* STUDENT-ENGINE:END */')));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.slnEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
const loan = (bal, apr, min, extra) => Object.assign({ bal, apr: apr / 100, min, kind: 'loan', promoApr: 0, promoM: 0 }, extra || {});
const run = (ds, budget, order, o) => E.simulate(ds, Object.assign({ mode: 'budget', budget, order: order || 'high' }, o || {}));
const firstGone = (s) => Math.min.apply(null, s.per.map((p) => p.month));

const EX = [loan(9500, 4.99, 105), loan(14000, 6.54, 165), loan(7500, 8.2, 120)];
const FM = E.firstMonth(EX), P0 = FM.bal, XTRA = 100, BUD = FM.min + XTRA;
const AV = run(EX, BUD, 'high'), SN = run(EX, BUD, 'small'), MINS = E.simulate(EX, { mode: 'min' });
const P60 = E.neededFor(EX, 60), S60 = run(EX, P60);
const SAVED = MINS.interest - AV.interest, SN2 = SN.interest - AV.interest;
const ONE = [loan(28000, 6.5, 318)], O1 = E.simulate(ONE, { mode: 'min' }), O1b = run(ONE, 418);
const BF = E.before([{ bal: 14000, apr: 0.0654 }], { school: 24, grace: 6, pay: false }), BP = E.before([{ bal: 14000, apr: 0.0654 }], { school: 24, grace: 6, pay: true });
const BN = E.before([{ bal: 0, apr: 0.065 }], { school: 24, grace: 6, pay: false, borrow: 8000, borrowApr: 0.065 });
const FED = [loan(30000, 6.5, 0)], TR = E.tiered(FED), RP = E.rap(FED, { agi: 50000, dep: 0 }), RP2 = E.rap(FED, { agi: 50000, dep: 2 });
const LN = E.consolidate(P0, { rate: 0.055, months: 120, fee: 0 });
const MON1 = 14000 * 0.0654 / 12;

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Federal Student Aid, “Federal Student Loan Repayment Plans” and “Income-Driven Repayment Plans” (studentaid.gov, read on 2027-01-01): the fixed payment plans, RAP at 1% to 10% of adjusted gross income divided by 12 minus $50 for each dependent over 30 years, and the IBR, ICR and PAYE plans.</li>
          <li>Federal Student Aid, “One Big Beautiful Bill Act – Important Definitions” (studentaid.gov, page updated Oct. 30, 2026, read on 2027-01-01): the RAP base payment table, the $10 minimum, the interest subsidy, the matching principal payment of up to $50, discharge after 360 qualifying payments, and the Tiered Standard Plan repayment periods (10, 15, 20 and 25 years by balance, payments of at least $50 a month).</li>
          <li>The feature set was checked against the student loan calculators of calculator.net, Omnicalculator, Student Loan Planner, Ramsey and SmartAsset.</li>
        </ul>
        <p><small>Federal repayment rules changed on July 1, 2026 and can change again: check studentaid.gov for your own loans. This is an estimate from the numbers you type. Servicers work out interest daily and can round differently. It is not financial advice.</small></p>`;

const PG = {
  slug: 'student-loan-payoff-calculator', name: 'Student Loan Payoff Calculator', menu: 'Student Loan Payoff', body: 'p-bmr p-cc p-sln',
  title: 'Student Loan Payoff Calculator: Extra Payments and RAP',
  desc: 'Student loan payoff calculator: payoff date and interest with extra payments, several loans, time in school, Tiered Standard vs RAP and a refinance check.',
  h1: 'Student Loan Payoff Calculator', eyebrow: 'See your payoff date',
  lead: `Add each <strong>student loan</strong> with its balance, rate and monthly payment, then type what you can add. ${m0(P0)} across three loans with ${m0(XTRA)} extra a month is paid off in <strong>${span(AV.months)}</strong> and costs ${m2(AV.interest)} of interest, ${m2(SAVED)} less than paying only the typed payments. Still in school? Add the months and see what you will owe at your first payment.`,
  schema: 'Free student loan payoff calculator: payoff date and total interest for several loans, extra payments monthly, every 3 months, yearly or once, time in school and grace with interest added to the balance, borrowing each year, Tiered Standard Plan and Repayment Assistance Plan (RAP) comparison, refinance check, payment for a target date and a month by month schedule.',
  llms: 'Free student loan payoff calculator: payoff date and interest for several loans with extra payments, time in school and grace, Tiered Standard vs RAP comparison and a refinance check.',
  card: 'Student loan payoff date and interest, with extra payments, time in school and federal plans.',
  li: 'student loan payoff date and interest, with extra payments, time in school and federal plans',
  faqs: [
    ['How long will it take to pay off my student loans?', 'It depends on the balances, the rates and what you pay a month. The three loans in the example on this page (' + m0(P0) + ' in all) take ' + span(AV.months) + ' with ' + m0(XTRA) + ' extra a month and ' + span(MINS.months) + ' with only the typed payments.'],
    ['How much does an extra payment save?', 'In the example ' + m0(XTRA) + ' extra a month saves ' + m2(SAVED) + ' of interest and ends ' + span(MINS.months - AV.months) + ' sooner. A single ' + m0(28000) + ' loan at 6.5% with a ' + m0(318) + ' payment takes ' + span(O1.months) + '; adding ' + m0(100) + ' a month brings it to ' + span(O1b.months) + '. You can add an amount every month, every 3 months, every year or once.'],
    ['Which loan should get the extra money?', 'Both methods pay every payment on time and put the extra on one loan at a time. The highest rate first (the avalanche) adds the least interest; the smallest balance first (the snowball) closes a loan sooner. In the example the snowball costs ' + m2(SN2) + ' more interest. The page shows both side by side with the month the first loan is gone.'],
    ['What happens to interest while I am in school?', 'That depends on the loan. Under Go advanced, “Still in school?” takes the months in school and the grace months, and each loan has a choice of “Adds up” or “None” for interest before the first payment. Interest is simple here (balance × rate ÷ 12 a month). For ' + m0(14000) + ' at 6.54% with 24 months in school and 6 months of grace, ' + m2(BF.accrued) + ' is added, so ' + m2(14000 + BF.accrued) + ' is owed at the first payment; paying that interest as it comes costs ' + m2(BP.paid) + ' along the way and leaves the balance at ' + m0(14000) + '.'],
    ['Can I add loans I have not taken yet?', 'Yes. Under Go advanced type how much you will borrow at the start of each school year, its rate and how many years you will take to repay it. Borrowing ' + m0(8000) + ' a year for two years at 6.5% with 6 months of grace adds up to ' + m2(BN.nb.bal) + ' at the first payment.'],
    ['What is the Repayment Assistance Plan (RAP)?', 'Studentaid.gov describes RAP as a plan where the monthly payment is a share of your adjusted gross income divided by 12 (1% to 10% by income band, and $120 a year under $10,000), minus $50 for each dependent, never below $10. It lasts up to 360 qualifying payments. For ' + m0(30000) + ' at 6.5% and an income of ' + m0(50000) + ' the RAP payment is ' + m2(RP.first) + ', and this calculator shows ' + m2(RP.discharged) + ' still left after 360 payments.'],
    ['What is the Tiered Standard Plan?', 'It is a fixed payment plan where the repayment period depends on what you owe: 10 years under $25,000, 15 years under $50,000, 20 years under $100,000 and 25 years from $100,000, with payments of at least $50 a month. For ' + m0(30000) + ' at 6.5% that is ' + span(TR.term) + ' and ' + m2(TR.pay) + ' a month.'],
    ['Does RAP cost more or less than the standard plan?', 'It depends on income and how many dependents you have. With an income of ' + m0(50000) + ' the RAP payment for the ' + m0(30000) + ' example is ' + m2(RP.first) + ' a month against ' + m2(TR.pay) + ' on the Tiered Standard Plan, and with two dependents it is ' + m2(RP2.first) + '. The table under Go advanced shows the time and total paid of each plan for your own federal loans.'],
    ['Should I refinance my student loans?', 'Under Go advanced type a new rate, a term or payment and a fee to compare with your plan. For the example loans a ' + m0(P0) + ' loan at 5.5% for 120 months costs ' + m2(LN.pay) + ' a month and ' + m2(LN.interest) + ' of interest. Remember that the federal plans described on studentaid.gov cover federal loans only, so a private refinance loan is not repaid under them.'],
    ['How is interest worked out here?', 'Each month the balance is multiplied by the yearly rate and divided by 12: ' + m0(14000) + ' at 6.54% is ' + m2(MON1) + ' in the first month. Servicers usually work it out daily, so your statement will differ a little. The page also shows the interest per day for each loan.'],
    ['How is this different from the loan payoff and debt payoff calculators?', 'It is built for student loans: the time in school and grace with interest added to the balance, borrowing each year, federal loans marked apart from private ones, and the Tiered Standard and RAP comparison. For a mix of cards and other debts use the debt payoff calculator; for one ordinary loan use the loan payoff calculator.']
  ],
  pills: [['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 18L20 8M4 20h16"/>'], ['/debt-payoff-calculator/', 'Debt Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/debt-to-income-calculator/', 'Debt-to-Income Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 20V8M10 20V4M16 20v-9M22 20H2"/>']]
};
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[2] ? ' id="' + o[2] + '" style="display:none"' : ''}${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hid) => `          <div id="${id}">
            <p class="bm-h"${hid ? ' id="' + hid + '"' : ''}>${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;

function build() {
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
  if (headTop.indexOf('<!-- Google tag (gtag.js) -->') < 0) throw new Error('analytics marker missing');
  const head = headTop
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + PG.title + '</title>')
    .replace(/<meta name="description" content="[^"]*">/, () => '<meta name="description" content="' + esc(PG.desc) + '">')
    .replace(/<link rel="canonical" href="[^"]*">/, () => '<link rel="canonical" href="' + url + '">')
    .replace(/<meta property="og:title" content="[^"]*">/, () => '<meta property="og:title" content="' + esc(PG.title) + '">')
    .replace(/<meta property="og:description" content="[^"]*">/, () => '<meta property="og:description" content="' + esc(PG.desc) + '">')
    .replace(/<meta property="og:url" content="[^"]*">/, () => '<meta property="og:url" content="' + url + '">')
    .replace(/<meta name="twitter:title" content="[^"]*">/, () => '<meta name="twitter:title" content="' + esc(PG.title) + '">')
    .replace(/<meta name="twitter:description" content="[^"]*">/, () => '<meta name="twitter:description" content="' + esc(PG.desc) + '">');
  const jsonApp = { '@context': 'https://schema.org', '@type': 'WebApplication', name: PG.name, url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: PG.schema };
  const jsonFaq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: PG.faqs.map((q) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1].replace(/<[^>]+>/g, '') } })) };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'CalcThis', item: 'https://calcthis.co/' }, { '@type': 'ListItem', position: 2, name: PG.name, item: url }] };
  const ld = [jsonApp, jsonFaq, crumbs].map((j) => '<script type="application/ld+json">\n' + JSON.stringify(j, null, 2) + '\n</script>\n').join('');

  const curSel = `<div class="csel sl-cur" id="slnCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div id="slnMain">
        <div class="sl-head"><h2 class="card-h2">Your student loans</h2>${curSel}</div>
        <div id="slnLoans"></div>
        <p class="sln-add"><button class="linkbtn" id="slnAddLoan" type="button">+ Add a loan</button></p>
        <div class="proj-sep"></div>
        ${mkSeg('slnMode', 'How will you pay?', [['extra', 'Extra on top'], ['budget', 'Total a month'], ['time', 'In a set time']], 'extra')}
        ${note('slnModeNote')}
        <div id="slnExtraF">${tf('slnExtra', 'Extra a month on top of your payments (optional)', '$', 'e.g. 100', 'slnExtraNote')}</div>
        <div id="slnBudF" style="display:none">${tf('slnBud', 'You can pay a month, all loans together', '$', 'e.g. 500', 'slnBudNote')}</div>
        <div id="slnTimeF" style="display:none"><div class="sln-pair">${tf('slnYears', 'Years', '', 'e.g. 5', '', 'numeric')}${tf('slnMonths', 'Months', '', 'e.g. 6', '', 'numeric')}</div>${note('slnTimeNote')}</div>
        <div id="slnOrderF">${mkSeg('slnOrder', 'Which loan gets the extra money?', [['high', 'Highest rate'], ['small', 'Smallest balance'], ['mine', 'My order', 'slnMineBtn']], 'high')}${note('slnOrderNote')}</div>
        </div>
        <div class="res-hint" id="slnHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="slnAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Still in school?')}
          ${tf('slnSY', 'Years left in school', '', 'e.g. 2', 'slnSYNote')}
          ${tf('slnGM', 'Grace period after school, in months', '', 'e.g. 6', 'slnGMNote', 'numeric')}
          ${mkSeg('slnIP', 'Interest before your first payment', [['add', 'Let it add up'], ['pay', 'I pay it']], 'add')}
          ${note('slnIPNote')}
          ${tf('slnNB', 'Borrowing each school year (optional)', '$', 'e.g. 8,000', 'slnNBNote')}
          ${tf('slnNR', 'Rate of the new loans', '%', 'e.g. 6.5', 'slnNRNote')}
          ${tf('slnNT', 'Years to repay the new loans', '', 'e.g. 10', 'slnNTNote')}
          <div class="proj-sep"></div>
          ${grp('Extra payments')}
          ${mkSeg('slnRoll', 'When a loan is paid off', [['yes', 'Keep the same total'], ['no', 'Let the total shrink']], 'yes')}
          ${note('slnRollNote')}
          ${tf('slnQr', 'Extra every 3 months (optional)', '$', 'e.g. 300', 'slnQrNote')}
          ${tf('slnYr', 'Extra once a year (optional)', '$', 'e.g. 500', 'slnYrNote')}
          <div id="slnExtras"></div>
          <p class="sln-add"><button class="linkbtn" id="slnAddExtra" type="button">+ Add a one-off payment</button></p>
          <div class="proj-sep"></div>
          ${grp('Compare the federal plans')}
          ${tf('slnAGI', 'Your yearly income (adjusted gross income)', '$', 'e.g. 55,000', 'slnAGINote')}
          ${tf('slnDep', 'Dependents on your tax return (optional)', '', 'e.g. 1', 'slnDepNote', 'numeric')}
          ${tf('slnGr', 'Income rise each year (optional)', '%', 'e.g. 3', 'slnGrNote')}
          <div class="proj-sep"></div>
          ${grp('Check a refinance loan')}
          ${tf('slnLR', 'New loan interest rate', '%', 'e.g. 5.5', 'slnLRNote')}
          ${mkSeg('slnLK', 'What do you know about the loan?', [['term', 'Its term'], ['pay', 'Its payment']], 'term')}
          <div id="slnLTF">${tf('slnLT', 'New loan term in months', '', 'e.g. 120', 'slnLTNote', 'numeric')}</div>
          <div id="slnLPF" style="display:none">${tf('slnLP', 'New loan payment a month', '$', 'e.g. 340', 'slnLPNote')}</div>
          ${tf('slnLF', 'Upfront loan fee (optional)', '$', 'e.g. 300', 'slnLFNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="slnClear" type="button">Clear fields</button>
          <button class="advbtn" id="slnAdvBtn" type="button">
            <span id="slnAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="sln-ex"><button class="linkbtn" id="slnEx" type="button">See an example</button></p>`;
  const empty = 'Type each loan’s balance, rate and monthly payment.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="slnLab">Paid off in</div>
          <div class="res-big"><span id="slnBig">—</span></div>
          <div class="res-sub" id="slnSub">${empty}</div>
        </div>
        <div id="slnBody" style="display:none">
          <p class="res-tip adv-tip" id="slnTip"></p>
          <div class="sln-bar" id="slnBar" role="img" aria-label="Share of your payments that is interest"></div>
          <div class="sln-key" id="slnBarKey"><span><b class="sln-sw sln-p"></b>Pays down the loans</span><span><b class="sln-sw sln-i"></b>Interest</span></div>
          <p class="cb-note" id="slnBarNote"></p>
${sec('slnPreWrap', 'Before your first payment', '            <div id="slnPre"></div>\n' + tb('slnPreT', 'slnPreNote'))}
${sec('slnChartWrap', 'What you still owe, loan by loan', '            <div id="slnChart"></div>')}
${sec('slnMotWrap', 'Highest rate or smallest balance first', tb('slnMotT', 'slnMotNote'))}
${sec('slnLoanWrap', 'Your loan', tb('slnLoanT'), 'slnLoanH')}
${sec('slnStepWrap', 'What to pay on each loan', '            <ul class="sln-steps" id="slnSteps"></ul>')}
${sec('slnPlWrap', 'Federal plans side by side', tb('slnPlT', 'slnPlNote'))}
${sec('slnLnWrap', 'Refinance check', tb('slnLnT', 'slnLnNote'))}
${sec('slnTrapWrap', 'Your payments only against a faster plan', tb('slnTrapT'))}
${sec('slnMoreWrap', 'If you paid more', tb('slnMoreT', 'slnMoreNote'))}
${sec('slnSchWrap', 'Month by month', tb('slnSchT') + '\n            <p><button class="linkbtn" id="slnAll" type="button" style="display:none">Show all months</button></p>')}
          <div class="cc-tools sln-tools" id="slnTools"><button class="linkbtn" type="button" data-copy="slnCopyTxt">Copy result</button></div>
          <div id="slnCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="slnHowH">How it is worked out</p>
          <ol class="cc-steps" id="slnHow"></ol>
        </div>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the student loan payoff calculator</h2>
        <p>Add each loan: a name if you like, the balance you owe, the yearly interest rate and the monthly payment from your statement. If you do not know the payment, choose <strong>Time left</strong> and type the years left instead. Press <strong>Add a loan</strong> for every other one. Then type an extra amount you can add each month, or choose a total a month or a time you want to be paid off in. The currency at the top changes how money is shown; it does not convert it.</p>
        <p>Under <strong>Go advanced</strong> you can add the months you are still in school, a grace period and loans you will still take, mark each loan as federal or private, pay in your own order, add extra payments every 3 months, every year or once, compare the Tiered Standard Plan with the Repayment Assistance Plan and check a refinance loan.</p>

        <h2 id="slnFormula">How student loan payoff is calculated</h2>
        <div class="formula">
          interest this month = balance × APR ÷ 12
          <small>new balance = old balance + interest − payment · repeated for every loan until all reach zero</small>
        </div>

        <h2 id="slnExample">Worked example: three loans, ${m0(XTRA)} extra a month</h2>
        <table class="dtable">
          <thead><tr><th>Loan</th><th>Balance</th><th>Rate</th><th style="white-space:nowrap">Payment</th></tr></thead>
          <tbody>
            ${row('Direct subsidized', m0(9500), '4.99%', m0(105))}
            ${row('Direct unsubsidized', m0(14000), '6.54%', m0(165))}
            ${row('Private loan', m0(7500), '8.2%', m0(120))}
          </tbody>
        </table>
        <p>Together they owe ${m0(P0)} and the payments add up to ${m0(FM.min)} a month. With ${m0(XTRA)} extra the payments come first and the extra ${m0(XTRA)} goes to one loan at a time.</p>
        <table class="dtable">
          <thead><tr><th>Plan</th><th>Paid off</th><th>Interest</th></tr></thead>
          <tbody>
            ${row('Highest rate first', span(AV.months), m2(AV.interest))}
            ${row('Smallest balance first', span(SN.months), m2(SN.interest))}
            ${row('Typed payments only', span(MINS.months), m2(MINS.interest))}
            ${row('Paid off in 5 years (' + m2(P60) + ' a month)', span(S60.months), m2(S60.interest))}
          </tbody>
        </table>
        <p>The private loan has the highest rate, so the avalanche sends the extra there first and closes it in month ${firstGone(AV)}. The snowball closes its smallest loan in month ${firstGone(SN)} and pays ${m2(SN2)} more interest.</p>

        <h2 id="slnSchool">Loans while you are still in school</h2>
        <p>Before the first payment the calculator adds simple interest each month: balance × rate ÷ 12. You choose for each loan whether interest adds up or not, and whether you pay it as it comes or let it be added to the balance at the first payment. ${m0(14000)} at 6.54% with 24 months in school and 6 months of grace gains ${m2(BF.accrued)} of interest (${m2(MON1)} in the first month), so ${m2(14000 + BF.accrued)} is owed when payments start. Paying that interest as it comes costs ${m2(BP.paid)} but leaves the balance at ${m0(14000)}.</p>`;
  const right = `
        <h2 id="slnPlans">Tiered Standard Plan and RAP</h2>
        <p>Federal Student Aid describes two plans open to borrowers with a loan first disbursed on or after July 1, 2026. The Tiered Standard Plan is a fixed payment over 10, 15, 20 or 25 years depending on the balance, with a payment of at least $50 a month. The Repayment Assistance Plan takes a share of your adjusted gross income, from 1% to 10%, divided by 12, minus $50 for each dependent, never less than $10, and lasts up to 360 qualifying payments. For ${m0(30000)} at 6.5%, the Tiered Standard Plan is ${m2(TR.pay)} a month for ${span(TR.term)}. RAP with an income of ${m0(50000)} is ${m2(RP.first)} a month, with ${m2(RP.discharged)} left at the end of 360 payments in this calculator; with two dependents it is ${m2(RP2.first)}.</p>
        <p>Studentaid.gov says that under RAP a payment that does not cover the interest does not let the balance grow, and that a payment that cuts the principal by less than $50 is matched up to $50. The calculator follows both rules. Income is held the same unless you type a yearly rise, and any balance discharged may be taxed.</p>

        <h2 id="slnRollH">Keep the same total or let it shrink?</h2>
        <p>When a loan is paid off, its payment can move to the next loan or simply stop. In the example ${m0(BUD)} a month for the whole time ends in ${span(AV.months)}. Keeping the total the same is what makes the extra money work harder.</p>

        <h2 id="slnLoan">Refinance or keep paying?</h2>
        <p>Compare the total of interest and fee, not only the monthly figure. A ${m0(P0)} loan at 5.5% for 120 months costs ${m2(LN.pay)} a month and ${m2(LN.interest)} of interest. Your plan at ${m0(BUD)} a month costs ${m2(AV.interest)} over ${span(AV.months)}. The federal plans above cover federal loans only.</p>

        <h2 id="slnOne">One loan only</h2>
        <p>With a single loan there is no order to choose. ${m0(28000)} at 6.5% takes ${span(O1.months)} at ${m0(318)} a month and ${span(O1b.months)} at ${m0(418)}, with interest falling from ${m2(O1.interest)} to ${m2(O1b.interest)}.</p>

        <h2>Related tools</h2>
        <p>For one ordinary loan use the <a href="/loan-payoff-calculator/">loan payoff calculator</a>. For cards and other debts together use the <a href="/debt-payoff-calculator/">debt payoff calculator</a>. To see how lenders view your payments use the <a href="/debt-to-income-calculator/">debt-to-income calculator</a>.</p>
        ${SRC}`;

  const body = `<body class="${PG.body}">
<div class="wrap">

${hdr}

  <section class="hero">
    <div class="eyebrow">${PG.eyebrow}</div>
    <h1>${PG.h1}</h1>
    <p>${PG.lead}</p>
  </section>

  <div class="grid">

    <!-- INPUT -->
    <div class="card">
      <div class="card-pad">${input}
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
    <span class="mbar-lab" id="slnMLab">Paid off in</span>
    <div class="mbar-vals"><b id="slnMVal">—</b></div>
  </div>

  <div class="related-calcs">
    <p class="related-calcs-h">More calculators that may interest you</p>
    <div class="pills">
${PG.pills.map((q) => pill(q[0], q[1], q[2])).join('\n')}
    </div>
  </div>

  <section class="content">
    <div class="grid2">
      <div>${left}
      </div>

      <div>${right}
      </div>
    </div>

    <h2 id="slnFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initStudentCalc();</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + PG.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(PG.slug, 'written; title', PG.title.length, 'desc', PG.desc.length);
}
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }
build();

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
const prev = { slug: 'car-lease-calculator', menu: 'Car Lease', name: 'Car Lease Calculator', llms: 'Car Lease Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const cardHtml = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="4" y="8" width="24" height="16" rx="3" stroke="#37503F" stroke-width="2"/><path d="M4 13h24" stroke="#B5761F" stroke-width="2.6"/><path d="M8 19h7" stroke="#8F5C13" stroke-width="2" stroke-linecap="round"/></svg>
      </span>
      <h3>${PG.name}</h3>
      <p>${PG.card}</p>
      <span class="go">Open calculator
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </a>

`;
      h = h.replace('    <a class="calc" href="' + ps2 + '">', () => cardHtml + '    <a class="calc" href="' + ps2 + '">');
    }
    const li = '<a href="' + slug + '">' + PG.menu + '</a><span>';
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — ' + PG.li + '</span></li>\n');
    return h;
  });
}
