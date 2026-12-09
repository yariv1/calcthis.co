const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /auto-loan-refinance-calculator/ and /cash-out-refinance-calculator/ and registers them under Money & Finance (sitemap, build.js PAGES,
   llms.txt, header/footer partials, homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.rfEngine.
   Run: node md-files/gen-refinance-pages.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['REFI-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));
const E = CalcThis.rfEngine;
const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m2 = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));
const m0 = (x) => (x < 0 ? '−' : '') + '$' + Math.round(Math.abs(x)).toLocaleString('en-US');
const pc = (x) => (Math.round(x * 1000) / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '%';
const span = (mo) => { const y = Math.floor(mo / 12), m = mo % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !o.length) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };

/* worked examples (the "See an example" button types the same numbers) */
const AI = { B: 18000, a1: 0.12, p1: 450, a2: 0.055, n2: 48, fees: 300, rolled: true, cash: 0, down: 0 };
const AR = E.refi(AI), AK = E.keepTerm(AR.N, AI.a2, AI.p1);
const A60 = E.refi(Object.assign({}, AI, { n2: 60 })), A36 = E.refi(Object.assign({}, AI, { n2: 36 }));
const AWANT = E.rateFor(AI, 1500);
const CB = 220000, CV = 400000, CRATE = 0.07, CPAY = 1500, CCLOSE = 6000;
const CMAX = E.maxCash(CV, 80, CB, CCLOSE, 0, false), CMAXR = E.maxCash(CV, 80, CB, CCLOSE, 0, true);
const CI = { B: CB, a1: CRATE, p1: CPAY, a2: 0.06, n2: 360, fees: CCLOSE, rolled: false, cash: CMAX, down: 0 };
const CR = E.refi(CI), C0 = E.refi(Object.assign({}, CI, { cash: 0 }));
const CHEL = E.pmt(CMAX, 0.08, 180), CHELI = CHEL * 180 - CMAX;

const NOTE = '<p><small>This calculator uses the figures you type. Your lender’s rate, fees, limits and rules decide what you can actually get, and quotes can change. It is for planning, not financial advice.</small></p>';
const SRC = (what) => `<h2>Sources</h2>
        <ul>
          <li>The feature set was checked against the refinance calculators of calculator.net, NerdWallet, Omnicalculator, mortgagecalculator.org, LendingTree${what}, opened on 2026-12-09. SoFi’s calculator widget could not be read and Bankrate showed a human check, so those were not used.</li>
          <li>The maths is the standard level-payment loan formula, shown step by step under every result. No lender rates or program limits are built in: you type the rate you were quoted.</li>
        </ul>
        ${NOTE}`;

const PGS = [
  {
    kind: 'auto', slug: 'auto-loan-refinance-calculator', name: 'Auto Loan Refinance Calculator', menu: 'Auto Refinance', body: 'p-bmr p-cc p-rf',
    title: 'Auto Loan Refinance Calculator: Payment and Savings',
    desc: 'Auto loan refinance calculator: see your new car payment, interest saved, break-even month, payoff amount and car value check. Free, no sign-up.',
    h1: 'Auto Loan Refinance Calculator', eyebrow: 'Car refinance: new payment, savings, break-even',
    lead: `Type what you owe on the car, your payment and rate, then the new rate and term. In the example, refinancing ${m0(AI.B)} from ${pc(AI.a1 * 100)} to ${pc(AI.a2 * 100)} over ${span(AI.n2)} cuts the payment from ${m0(AI.p1)} to <strong>${m2(AR.p2)}</strong> a month and saves <strong>${m0(AR.net)}</strong> over the loan, even after ${m0(AI.fees)} of fees.`,
    schema: 'Free auto loan refinance calculator: new car payment, interest saved, break-even month, payoff amount, balance chart of both loans, shortest term that keeps your payment, the rate needed for a savings goal and a car value check.',
    llms: 'Free auto loan refinance calculator: new payment, interest saved, break-even, payoff amount, a two-loan balance chart and a car value check.',
    card: 'New payment, interest saved, break-even, payoff amount and a car value check.',
    menuText: 'new car payment, interest saved, break-even and payoff amount',
    faqs: [
      ['How does an auto loan refinance calculator work?', 'It compares your current loan with a new one. You type the balance, payment and rate you have now, then the rate and term you are offered. In the example, ' + m0(AI.B) + ' at ' + pc(AI.a1 * 100) + ' paid at ' + m0(AI.p1) + ' a month costs ' + m0(AR.cur.I) + ' of interest, and the new loan costs ' + m0(AR.nw.I) + '.'],
      ['How much can I save by refinancing a car loan?', 'It depends on the rate drop, the term and the fees. With the example numbers over ' + span(AI.n2) + ' the new payment is ' + m2(AR.p2) + ' and the net saving is ' + m2(AR.net) + '. Over ' + span(60) + ' the payment falls to ' + m2(A60.p2) + ', but the net saving is ' + m2(A60.net) + ', because a longer loan collects more interest.'],
      ['What is the break-even point of an auto refinance?', 'It is how many months of lower payments it takes to earn back the fees. The fees of ' + m0(AI.fees) + ' divided by the monthly saving of ' + m2(AR.s) + ' give ' + AR.be + ' months. If you plan to sell or pay off the car sooner, the refinance does not pay off.'],
      ['Should I roll the fees into the new loan?', 'Rolling fees in means you pay nothing now, but you pay interest on them. Paying them in cash keeps the loan smaller. The calculator has a switch for both and shows the difference in the net figure.'],
      ['Can I refinance if I owe more than the car is worth?', 'Often it is harder, because the loan is large compared with the car. Type the car value under Go advanced and the calculator shows the new loan as a share of the value and flags when you would owe more than the car is worth. Your lender sets the actual limit.'],
      ['What is a payoff amount?', 'It is the balance plus the interest that has built up since your last payment. The new lender pays this amount to the old one. Under Go advanced, type the days since your last payment: at ' + pc(AI.a1 * 100) + ' on ' + m0(AI.B) + ', 20 days add ' + m2(E.payoff(AI.B, AI.a1, 20) - AI.B) + '. Ask your lender for the exact figure.'],
      ['Which term keeps my payment the same?', 'The calculator shows the shortest new term that keeps your payment at or below what you pay now. For the example, paying ' + m0(AI.p1) + ' a month clears the new loan in ' + span(AK) + ', so you keep the payment and finish sooner.'],
      ['What rate do I need to save a certain amount?', 'Under Go advanced, type the saving you want. In the example, saving ' + m0(1500) + ' over the loan needs a new rate of ' + pc(Math.round(AWANT * 100000) / 1000) + ' or lower.'],
      ['Does refinancing hurt my credit?', 'A lender usually checks your credit, which can lower your score a little for a short time, and a new loan changes the age of your accounts. The calculator only shows the money side.']
    ],
    pills: [['/auto-loan-calculator/', 'Auto Loan Calculator', '<path d="M3 13l2-6h14l2 6M5 13h14v5H5zM7.5 18v2M16.5 18v2"/>'], ['/car-loan-payoff-calculator/', 'Car Loan Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 19V9M10 19V5M16 19v-8M22 19H2"/>']]
  },
  {
    kind: 'cash', slug: 'cash-out-refinance-calculator', name: 'Cash-Out Refinance Calculator', menu: 'Cash-Out Refinance', body: 'p-bmr p-cc p-rf',
    title: 'Cash-Out Refinance Calculator: Cash, Payment, Break-Even',
    desc: 'Cash-out refinance calculator: see how much cash you can take at your LTV limit, the cash after closing costs, the new payment and break-even. Free.',
    h1: 'Cash-Out Refinance Calculator', eyebrow: 'Cash out: how much cash, what it costs',
    lead: `Type your home value, mortgage balance, payment and rate, then the new rate and term. In the example, a ${m0(CV)} home with a ${m0(CB)} mortgage at ${pc(CRATE * 100)} can free up <strong>${m0(CMAX)}</strong> at an 80% loan limit. After ${m0(CCLOSE)} of closing costs you hold <strong>${m0(CMAX - CCLOSE)}</strong>, and the new payment is ${m2(CR.p2)} a month.`,
    schema: 'Free cash-out refinance calculator: the most cash you can take at your loan-to-value limit, cash after closing costs, new payment, interest, break-even, the true cost of the cash and a side-by-side with a home equity loan.',
    llms: 'Free cash-out refinance calculator: most cash at an LTV limit, cash after closing costs, new payment, break-even, the cost of the cash and a home equity loan comparison.',
    card: 'Cash you can take out, cash after closing costs, new payment and break-even.',
    menuText: 'cash you can take out, closing costs, new payment and break-even',
    faqs: [
      ['What is a cash-out refinance?', 'You replace your mortgage with a bigger one and take the difference in cash. In the example, a ' + m0(CB) + ' mortgage is replaced by a ' + m0(CR.N) + ' loan, and you receive ' + m0(CMAX) + ' before closing costs.'],
      ['How much cash can I take out of my home?', 'Take the home value times the loan-to-value (LTV) limit and subtract your balance. At 80% of ' + m0(CV) + ' the limit is ' + m0(CV * 0.8) + ', so ' + m0(CV * 0.8) + ' − ' + m0(CB) + ' = ' + m0(CMAX) + '. Lenders set their own limit, and it can differ by lender and loan type, so type the limit you were given.'],
      ['Are closing costs taken out of the cash?', 'Usually they are either paid from the proceeds or added to the new loan. The calculator has a switch for both. In the example, ' + m0(CCLOSE) + ' of costs paid from the cash leave ' + m0(CMAX - CCLOSE) + ' in hand. Added to the loan instead, the most you could take falls to ' + m0(CMAXR) + '.'],
      ['What does the cash really cost?', 'The extra interest on the larger loan. In the example, the same refinance without cash costs ' + m0(C0.nw.I) + ' of interest and with cash ' + m0(CR.nw.I) + ', so ' + m0(CMAX) + ' of cash costs ' + m0(CR.nw.I - C0.nw.I) + ' of extra interest.'],
      ['Is a cash-out refinance better than a home equity loan?', 'It depends on your current rate. A cash-out refinance replaces your whole mortgage at the new rate, while a home equity loan leaves it alone and adds a second payment. Type the second loan’s rate under Go advanced to see both side by side. In the example, a ' + m0(CMAX) + ' home equity loan at 8% over 15 years adds ' + m2(CHEL) + ' a month and ' + m0(CHELI) + ' of interest.'],
      ['What is the break-even point of a refinance?', 'It is the number of months of lower payments needed to earn back the closing costs. If the new payment is not lower, as in a cash-out, the costs never pay back from the payment, and the calculator says so.'],
      ['Does the new payment include taxes and insurance?', 'The payment shown is principal and interest. Under Go advanced you can type property tax, insurance, HOA dues and PMI a month to see the payment with them.'],
      ['What are points?', 'One point is 1% of the loan, paid to the lender to lower the rate. Type the points in the Points box and they are added to the closing costs.'],
      ['Does this tell me if I qualify?', 'No. Qualifying depends on your credit, income, debts and the home’s appraisal, which only a lender can check.']
    ],
    pills: [['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 19V9M10 19V5M16 19v-8M22 19H2"/>'], ['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/capital-gains-tax-calculator/', 'Capital Gains Tax Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
  }
];

const tf = (id, label, unit, ph, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div><p class="av-note" id="${id}Note" style="display:none"></p>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner) => `          <div id="${id}">\n            <p class="bm-h">${head}</p>\n${inner}\n          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

function build(PG) {
  const CASH = PG.kind === 'cash';
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length + ' ' + PG.title);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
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
  const curSel = `<div class="csel sl-cur" id="rfCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const seg = (id, a, b, def) => `<div class="seg" id="${id}" role="group"><button type="button" data-v="${a[0]}"${def === a[0] ? ' class="on"' : ''}>${a[1]}</button><button type="button" data-v="${b[0]}"${def === b[0] ? ' class="on"' : ''}>${b[1]}</button></div>`;
  const chips = CASH ? [['120', '10 years'], ['180', '15 years'], ['240', '20 years'], ['360', '30 years']].map((q) => [String(+q[0] / 12), q[1]]) : [['36', '36 months'], ['48', '48 months'], ['60', '60 months'], ['72', '72 months'], ['84', '84 months']];
  const U = CASH ? 'years' : 'months';
  const input = `
        <div id="rfMain">
        <div class="sl-head"><h2 class="card-h2">Your loan and the new offer</h2>${curSel}</div>
        ${grp('Your current ' + (CASH ? 'mortgage' : 'car loan'))}
        <div class="fld"><span class="lab">I know my</span>${seg('rfKnow', ['bal', 'Balance and payment'], ['orig', 'Original loan'], 'bal')}</div>
        <div id="rfBalF">
        ${tf('rfBal', CASH ? 'Mortgage balance you owe' : 'Amount still owed', '$', CASH ? 'e.g. 220,000' : 'e.g. 18,000')}
        ${tf('rfPay', 'Payment you make now', '$', CASH ? 'e.g. 1,500' : 'e.g. 420')}
        </div>
        <div id="rfOrigF" style="display:none">
        ${tf('rfAmt', 'Amount you borrowed', '$', CASH ? 'e.g. 250,000' : 'e.g. 25,000')}
        ${tf('rfTerm', 'Original loan term', U, CASH ? 'e.g. 30' : 'e.g. 60', CASH ? 'decimal' : 'numeric')}
        ${tf('rfLeft', CASH ? 'Years left' : 'Months left', '', CASH ? 'e.g. 24' : 'e.g. 36', CASH ? 'decimal' : 'numeric')}
        </div>
        ${tf('rfRate', 'Current interest rate', '%', 'e.g. 7')}
        ${grp('The new loan')}
        ${tf('rfNRate', 'New interest rate', '%', 'e.g. 5.9')}
        ${tf('rfNTerm', 'New loan term', U, CASH ? 'e.g. 30' : 'e.g. 48', CASH ? 'decimal' : 'numeric')}
        <div class="chips rf-chips" id="rfChips"><span>Quick terms:</span> ${chips.map((q) => `<button type="button" data-v="${q[0]}">${q[1]}</button>`).join('')}</div>
        ${CASH ? tf('rfValue', 'Home value', '$', 'e.g. 400,000') + tf('rfLtv', 'Loan-to-value limit', '%', 'e.g. 80') + tf('rfCash', 'Cash you want', '$', 'e.g. 50,000') + tf('rfPts', 'Points', '%', 'e.g. 1') : tf('rfCash', 'Extra cash you want', '$', 'e.g. 1,000') + tf('rfDown', 'Cash you put in', '$', 'e.g. 500')}
        ${tf('rfFees', CASH ? 'Closing costs' : 'Fees', '$', CASH ? 'e.g. 6,000' : 'e.g. 300')}
        <div class="fld"><span class="lab">Fees are</span>${seg('rfRoll', ['yes', 'Added to the new loan'], ['no', CASH ? 'Taken from the cash' : 'Paid in cash'], CASH ? 'no' : 'yes')}</div>
        <div class="res-hint" id="rfHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        </div>
        <div id="rfAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${CASH ? grp('Compare with a home equity loan') + tf('rfHeloc', 'Second loan rate', '%', 'e.g. 8') + tf('rfHTerm', 'Second loan term', 'years', 'e.g. 15') + grp('Monthly costs on top') + tf('rfTax', 'Property tax a month', '$', 'e.g. 400') + tf('rfIns', 'Insurance a month', '$', 'e.g. 120') + tf('rfHoa', 'HOA dues a month', '$', 'e.g. 60') + tf('rfPmi', 'PMI on the new loan a month', '$', 'e.g. 150') : grp('Payoff and car value') + tf('rfDays', 'Days since your last payment', '', 'e.g. 20', 'numeric') + tf('rfCar', 'What the car is worth', '$', 'e.g. 12,000') + grp('Savings goal') + tf('rfWant', 'I want to save', '$', 'e.g. 1,500')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="rfClear" type="button">Clear fields</button>
          <button class="advbtn" id="rfAdvBtn" type="button">
            <span id="rfAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="rf-ex"><button class="linkbtn" id="rfEx" type="button">See an example</button></p>`;
  const empty = CASH ? 'Type your mortgage, the new rate and term, and the home value. Boxes you leave empty are skipped.' : 'Type what you owe, your payment and rate, then the new rate and term.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="rfLab">${CASH ? 'Cash in hand' : 'New monthly payment'}</div>
          <div class="res-big"><span id="rfBig">—</span></div>
          <div class="res-sub" id="rfSub">${empty}</div>
        </div>
        <div id="rfBody" style="display:none">
          <p class="res-tip adv-tip" id="rfTip"></p>
${sec('rfCmpWrap', 'Your current loan against the new one', tb('rfCmpT', 'rfCmpKey'))}
${sec('rfBarWrap', 'Where the money goes', '            <div id="rfBar"></div>\n            <div class="rf-key" id="rfBarKey"></div>\n            <p class="cb-note" id="rfBarNote"></p>')}
${sec('rfChartWrap', 'What you owe, month by month', '            <div id="rfChart"></div>')}
          <div id="rfKeepWrap"><p class="cb-note" id="rfKeepNote" style="display:none"></p></div>
${sec('rfLadWrap', 'Other terms for the same offer', tb('rfLadT', 'rfLadKey'))}
${CASH ? sec('rfCashWrap', 'How much cash you can take', tb('rfCashT', 'rfCashKey')) + '\n' + sec('rfTrueWrap', 'What the cash costs', tb('rfTrueT', 'rfTrueKey')) + '\n' + sec('rfHelWrap', 'Against a home equity loan', tb('rfHelT', 'rfHelKey')) : sec('rfNowWrap', 'Payoff amount', tb('rfNowT', 'rfNowKey')) + '\n' + sec('rfCarWrap', 'Car value against the new loan', tb('rfCarT', 'rfCarKey')) + '\n          <div id="rfWantWrap"><p class="bm-h">The rate for your savings goal</p><p class="cb-note" id="rfWantKey" style="display:none"></p></div>'}
          <div class="cc-tools rf-tools" id="rfTools"><button class="linkbtn" type="button" data-copy="rfCopyTxt">Copy result</button><button class="linkbtn" id="rfPrint" type="button">Print or save as PDF</button></div>
          <div id="rfCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="rfHowH">How it is worked out</p>
          <ol class="cc-steps rf-steps" id="rfHow"></ol>
        </div>`;
  const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  let left, right;
  if (!CASH) {
    left = `
        <h2>How to use the auto loan refinance calculator</h2>
        <p>Type what you still owe on the car, your monthly payment and your interest rate. Then type the rate and term of the new loan you were offered, and any fees. If you do not know the balance, switch to <strong>Original loan</strong> and type the amount you borrowed, the term and the months left. The result shows your new payment, how much interest you save, and the month the fees pay back.</p>
        <p>Choose whether the fees are added to the new loan or paid in cash. <strong>Go advanced</strong> adds the payoff amount on a date, a car value check and the rate you need to reach a savings goal.</p>

        <h2 id="rfFormula">The refinance formula</h2>
        <div class="formula">
          Payment = loan × r ÷ (1 − (1 + r)<sup>−n</sup>)
          <small>r = yearly rate ÷ 12 · n = number of monthly payments · New loan = balance − cash put in + cash taken out + fees added to the loan</small>
        </div>

        <h2 id="rfExample">Worked example</h2>
        <table class="dtable">
          <thead><tr><th></th><th>Current loan</th><th>New loan</th></tr></thead>
          <tbody>
            ${row('Loan amount', m2(AI.B), m2(AR.N))}
            ${row('Interest rate', pc(AI.a1 * 100), pc(AI.a2 * 100))}
            ${row('Time left', span(AR.cur.n), span(AI.n2))}
            ${row('Monthly payment', m2(AI.p1), m2(AR.p2))}
            ${row('Total interest', m2(AR.cur.I), m2(AR.nw.I))}
          </tbody>
        </table>
        <p>The ${m0(AI.fees)} of fees are added to the loan, so the new loan is ${m2(AI.B)} + ${m2(AI.fees)} = ${m2(AR.N)}. The payment drops by ${m2(AR.s)} a month, the interest by ${m2(AR.cur.I - AR.nw.I)}, and the net saving is <strong>${m2(AR.net)}</strong>. The fees pay back after ${AR.be} months.</p>`;
    right = `
        <h2 id="rfBreak">The break-even point</h2>
        <p>A refinance has a cost: fees, and sometimes a longer loan. The break-even point is the fees divided by what you save each month: ${m2(AI.fees)} ÷ ${m2(AR.s)} = ${AR.be} months in the example. Keep the car and the loan longer than that and the refinance pays off; sell or pay off sooner and it does not.</p>

        <h2 id="rfTermH">Shorter or longer term</h2>
        <p>A longer term lowers the payment but adds interest. With the example numbers, ${span(36)} gives a payment of ${m2(A36.p2)} and a net saving of ${m2(A36.net)}, ${span(48)} gives ${m2(AR.p2)} and ${m2(AR.net)}, and ${span(60)} gives ${m2(A60.p2)} and ${m2(A60.net)}. Paying ${m0(AI.p1)} a month clears the new loan in ${span(AK)}, which is the shortest term that keeps your payment. The page lists more terms in a table you can click.</p>

        <h2 id="rfWhen">When refinancing a car loan makes sense</h2>
        <p>It tends to help when rates have dropped since you took the loan, when your credit has improved, or when you want a lower payment. It helps less late in the loan, when most of each payment is already principal, and when the new term is much longer. Check the car value too: a loan larger than the car is worth can be hard to refinance. For the loan you have now, see the <a href="/car-loan-payoff-calculator/">car loan payoff calculator</a>, and for a new purchase the <a href="/auto-loan-calculator/">auto loan calculator</a>.</p>
        ${SRC(', The Zebra and Omnicalculator')}`;
  } else {
    left = `
        <h2>How to use the cash-out refinance calculator</h2>
        <p>Type your home value, your mortgage balance, payment and rate. Then type the new rate and term, the closing costs and the loan-to-value (LTV) limit you were given. Leave <strong>Cash you want</strong> empty to see the most cash you can take, or type an amount. If you do not know the balance, switch to <strong>Original loan</strong> and type the amount you borrowed, the term and the years left.</p>
        <p>Choose whether the closing costs come out of the cash or are added to the new loan. <strong>Go advanced</strong> compares the refinance with a home equity loan and adds property tax, insurance, HOA dues and PMI to the payment.</p>

        <h2 id="rfFormula">The cash-out formula</h2>
        <div class="formula">
          Most cash = home value × LTV − mortgage balance
          <small>New loan = balance + cash (+ costs added to the loan) · Cash in hand = cash − costs taken from the cash</small>
        </div>

        <h2 id="rfExample">Worked example</h2>
        <table class="dtable">
          <thead><tr><th></th><th>Current mortgage</th><th>After the cash-out</th></tr></thead>
          <tbody>
            ${row('Loan amount', m2(CB), m2(CR.N))}
            ${row('Interest rate', pc(CRATE * 100), pc(6))}
            ${row('Monthly payment', m2(CPAY), m2(CR.p2))}
            ${row('Total interest', m2(CR.cur.I), m2(CR.nw.I))}
          </tbody>
        </table>
        <p>At an 80% limit the new loan can be ${m2(CV * 0.8)}, so the cash is ${m2(CV * 0.8)} − ${m2(CB)} = ${m2(CMAX)}. The ${m0(CCLOSE)} of closing costs come out of it, leaving <strong>${m2(CMAX - CCLOSE)}</strong>. The payment goes from ${m2(CPAY)} to ${m2(CR.p2)}.</p>`;
    right = `
        <h2 id="rfLtvH">The loan-to-value limit</h2>
        <p>LTV is the new loan divided by the home’s value. A lender will only lend up to a share of the value, often around 80% for a cash-out refinance, but the limit depends on the lender, the loan type and the home, so type the limit you were quoted. At ${pc(80)} of ${m0(CV)} the limit is ${m0(CV * 0.8)}; the cash is what is left after your balance of ${m0(CB)}.</p>

        <h2 id="rfCost">What the cash costs</h2>
        <p>The cash is borrowed against the home, so it costs interest for as long as the loan runs. In the example the same refinance without cash would cost ${m0(C0.nw.I)} of interest, and with ${m0(CMAX)} of cash it costs ${m0(CR.nw.I)}, so the cash adds ${m0(CR.nw.I - C0.nw.I)}. The page shows this for your numbers, and it also counts the closing costs.</p>

        <h2 id="rfHel">Cash-out refinance or a home equity loan</h2>
        <p>A cash-out refinance changes your whole mortgage, so it makes most sense when the new rate is lower than your current one. A home equity loan leaves your mortgage alone and adds a second loan at its own rate. In the example, borrowing ${m0(CMAX)} on a home equity loan at 8% over 15 years costs ${m2(CHEL)} a month and ${m0(CHELI)} of interest. Under Go advanced, type that rate and compare the two with your own numbers. For the full picture of the loan, see the <a href="/mortgage-calculator/">mortgage calculator</a> and the <a href="/amortization-calculator/">amortization calculator</a>.</p>
        ${SRC(' and Lower')}`;
  }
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
    <span class="mbar-lab" id="rfMLab">${CASH ? 'Cash in hand' : 'New monthly payment'}</span>
    <div class="mbar-vals"><b id="rfMVal">—</b></div>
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

    <h2 id="rfFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initRefiCalc('${PG.kind}');</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + PG.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(PG.slug, 'written; title', PG.title.length, 'desc', PG.desc.length);
}
PGS.forEach(build);

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
let prev = { slug: 'net-worth-calculator', menu: 'Net Worth', name: 'Net Worth Calculator', llms: 'Net Worth Calculator' };
PGS.forEach((PG) => {
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => { let r = s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"); if (r.indexOf("id !== 'rfCur'") < 0) r = r.replace("id !== 'nwCur')", () => "id !== 'nwCur' && id !== 'rfCur')"); return r; });
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/[()]/g, '\\$&').replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M6 12h17l-4-4M26 20H9l4 4" stroke="#37503F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="3" fill="#B5761F"/></svg>
      </span>
      <h3>${PG.name}</h3>
      <p>${PG.card}</p>
      <span class="go">Open calculator
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </a>

`;
      h = h.replace('    <a class="calc" href="' + ps2 + '">', () => card + '    <a class="calc" href="' + ps2 + '">');
    }
    const li = '<a href="' + slug + '">' + PG.menu + '</a><span>';
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — ' + PG.menuText + '</span></li>\n');
    return h;
  });
  prev = { slug: PG.slug, menu: PG.menu, name: PG.name, llms: PG.title.split(':')[0] };
});
