const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /simple-interest-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.siEngine.
   Run: node md-files/gen-simpleinterest-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['SINT-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.siEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const D = (s) => E.parseDate(s);
const EX = { P: 5000, r: 0.06, t: 3 }; EX.I = E.interest(EX.P, EX.r, EX.t); EX.A = EX.P + EX.I;
const I18 = E.interest(8000, 0.09, 18 / 12);
const DAY = E.interest(10000, 0.07, 1 / 365);
const D1 = D('2026-01-01'), D2 = D('2026-07-01'), D3 = D('2026-04-01');
const B = {}; ['a365', 'a360', 'b360'].forEach((k) => { B[k] = { n: E.count(D1, D2, k), I: E.interest(10000, 0.07, E.frac(D1, D2, k)) }; });
const ST = E.statement(10000, 0.08, D1, D2, [{ ms: D3, amt: 3000, kind: 'pay' }], 'a365');
const NOPAY = E.interest(10000, 0.08, E.frac(D1, D2, 'a365'));
const C10 = E.compound(10000, 0.05, 10, 1), S10 = 10000 + E.interest(10000, 0.05, 10);
const PRIN = E.principalFromTotal(10000, 0.05, 4);
const RATE = E.rateOf(900, 4000, 3) * 100;
const TIME = E.timeOf(1000, 4000, 0.05);
const MON = E.interest(2000, 0.015 * 12, 4 / 12);
const D90 = E.interest(3000, 0.1, 90 / 365), D90b = E.interest(3000, 0.1, 90 / 360);
const SHORT = E.compound(10000, 0.05, 0.5, 1), SHORTS = 10000 + E.interest(10000, 0.05, 0.5);

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Wikipedia, “Interest (economics)”, section on simple interest, read 2026-12-07: interest on the principal only, as principal × rate × time.</li>
          <li>Wikipedia, “Day count convention”, read 2026-12-07: actual days ÷ 365, actual days ÷ 360, and the 30/360 bond basis with its month-end rule.</li>
          <li>Consumer Financial Protection Bureau, “What’s the difference between a simple interest rate and precomputed interest on an auto loan?” and “Is it better to pay off the interest or principal on my auto loan?”, read 2026-12-07: simple interest follows the outstanding balance, and payments generally go to fees, then interest, then principal.</li>
          <li>Consumer Financial Protection Bureau, “What is a daily periodic rate on a credit card?”, read 2026-12-07: card interest added to the daily balance compounds daily.</li>
          <li>The feature set was checked against the simple interest calculators of calculator.net, Omnicalculator, CalculatorSoup and Inch Calculator, opened on 2026-12-07.</li>
        </ul>
        <p><small>This calculator does the arithmetic you describe. Your loan or contract decides the real day basis, the order payments are applied in, fees and any legal limit on interest. It is not legal or financial advice.</small></p>`;

const PG = {
  slug: 'simple-interest-calculator', name: 'Simple Interest Calculator', menu: 'Simple Interest', body: 'p-bmr p-cc p-si',
  title: 'Simple Interest Calculator: Daily, Monthly, Yearly',
  desc: 'Simple interest calculator: interest, total, principal, rate or time. By days, months or years, between two dates, with part payments. Free.',
  h1: 'Simple Interest Calculator', eyebrow: 'Interest = principal × rate × time',
  lead: `Type the <strong>principal</strong>, the <strong>interest rate</strong> and the <strong>time</strong> to see the simple interest and the total. ${m0(EX.P)} at ${EX.r * 100}% a year for ${EX.t} years earns <strong>${m2(EX.I)}</strong>, a total of ${m2(EX.A)}. You can also solve for the principal, rate or time, use two dates and add part payments.`,
  schema: 'Free simple interest calculator: interest, total amount, principal, rate or time from days, weeks, months, quarters or years, two dates with three day count bases, part payments with a running statement, and a comparison with compound interest.',
  llms: 'Free simple interest calculator: interest, total, principal, rate or time, between two dates with actual/365, actual/360 or 30/360, with part payments and a compound interest comparison.',
  card: 'Interest, total, principal, rate or time, for days, months or years, with dates and part payments.',
  faqs: [
    ['What is simple interest?', 'Simple interest is charged on the principal only. Interest that has built up does not earn more interest, so every year adds the same amount. On ' + m0(EX.P) + ' at ' + EX.r * 100 + '% that is ' + m2(EX.P * EX.r) + ' a year.'],
    ['What is the simple interest formula?', 'I = P × r × t, where P is the principal, r the yearly rate as a decimal and t the time in years. The total is A = P × (1 + r × t). For ' + m0(EX.P) + ' at ' + EX.r * 100 + '% for ' + EX.t + ' years: ' + EX.P.toLocaleString('en-US') + ' × 0.06 × 3 = ' + m2(EX.I) + '.'],
    ['How do I calculate simple interest for days?', 'Divide the days by the length of the year first. ' + m0(3000) + ' at 10% for 90 days is ' + m2(D90) + ' on a 365-day year and ' + m2(D90b) + ' on a 360-day year. Pick “Days (365 a year)” or “Days (360 a year)” next to the time box.'],
    ['How do I calculate simple interest with a monthly rate?', 'Switch the rate to “Per month”. The calculator multiplies it by 12 to get the yearly rate. ' + m0(2000) + ' at 1.5% a month for 4 months is ' + m2(MON) + ' of interest.'],
    ['How do I find the principal, rate or time?', 'Pick it in the first box. To have ' + m0(10000) + ' after 4 years at 5% you need ' + m2(PRIN) + ' today. Earning ' + m0(900) + ' on ' + m0(4000) + ' in 3 years takes ' + f2(RATE) + '% a year. Earning ' + m0(1000) + ' on ' + m0(4000) + ' at 5% takes ' + TIME + ' years.'],
    ['What is the difference between simple and compound interest?', 'Compound interest also earns interest on earlier interest. ' + m0(10000) + ' at 5% for 10 years is ' + m2(S10) + ' with simple interest and ' + m2(C10) + ' compounded once a year. The chart draws both for your numbers. To plan savings that compound, use the <a href="/compound-interest-calculator/">compound interest calculator</a>.'],
    ['Can compound interest ever be lower than simple interest?', 'Yes, for less than one compounding period with the formula used here. ' + m0(10000) + ' at 5% for half a year is ' + m2(SHORTS) + ' simple and ' + m2(SHORT) + ' compounded once a year.'],
    ['How are part payments applied?', 'Interest that has built up is paid first and the rest reduces the principal. The Consumer Financial Protection Bureau says auto loan payments generally go to fees, then interest, then principal; fees are not modelled here, and your contract may differ.'],
    ['What do actual/365, actual/360 and 30/360 mean?', 'They are ways to turn two dates into years. Actual/365 counts every day and divides by 365; actual/360 divides by 360; 30/360 treats each month as 30 days. For ' + m0(10000) + ' at 7% from 1 January to 1 July 2026 the interest is ' + m2(B.a365.I) + ', ' + m2(B.a360.I) + ' and ' + m2(B.b360.I) + '.'],
    ['Is a car loan or a credit card simple interest?', 'The CFPB describes simple interest auto loans as charging interest on the outstanding balance, daily or monthly. Credit cards that add daily interest to the balance compound it daily, so this calculator understates card interest. For a loan with fixed monthly payments use the <a href="/loan-calculator/">loan calculator</a>.'],
    ['How much interest is that per day?', 'Multiply the principal by the yearly rate and divide by 365. ' + m0(10000) + ' at 7% is ' + m2(DAY) + ' a day. The strip under the result shows the day, week, month and year for your numbers.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/date-calculator/', 'Date Calculator', '<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>']]
};
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const wrapF = (id, inner) => `<div id="${id}">${inner}</div>`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${String(o[0]) === String(def) ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}"></p>` : ''}`;

function build() {
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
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


  const money = (id, label, ph, noteId) => tf(id, label, '$', ph, noteId);
  const curSel = `<div class="csel sl-cur" id="siCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div id="siMain">
        <div class="sl-head"><h2 class="card-h2">Your numbers</h2>${curSel}</div>
        ${csel('siFind', 'What do you want to find?', [['total', 'Total amount'], ['interest', 'Interest'], ['principal', 'Principal'], ['rate', 'Interest rate'], ['time', 'Time']])}
        ${note('siFindNote')}
        ${wrapF('siPF', money('siP', 'Principal', 'e.g. 5,000', 'siPNote'))}
        ${wrapF('siKnowF', mkSeg('siKnow', 'The amount you know', [['total', 'Total amount'], ['interest', 'Interest only']], 'total'))}
        ${wrapF('siAmtF', `<div class="fld"><label class="lab" for="siAmt"><span id="siAmtLab">Total amount</span> <span class="unit">$</span></label><div class="inp"><input id="siAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 5,900"></div></div>${note('siAmtNote')}`)}
        ${wrapF('siRateF', tf('siRate', 'Interest rate', '%', 'e.g. 6', 'siRateNote'))}
        ${wrapF('siRUF', mkSeg('siRU', 'The rate is', [['year', 'Per year'], ['month', 'Per month']], 'year'))}
        ${wrapF('siTimeF', csel('siTU', 'Time in', [['years', 'Years'], ['months', 'Months'], ['ym', 'Years and months'], ['quarters', 'Quarters'], ['weeks', 'Weeks'], ['d365', 'Days (365 a year)'], ['d360', 'Days (360 a year)']]) + `<div class="fld"><label class="lab" for="siT" id="siTLab">How long</label><div class="inp"><input id="siT" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 3"></div></div>` + wrapF('siTmF', tf('siTm', 'Extra months', '', 'e.g. 6')) + note('siTNote'))}
        </div>
        <div class="res-hint" id="siHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="siAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Between two dates')}
          ${tf('siD1', 'Start date', '', 'e.g. 1 January 2026', 'siD1Note', 'text')}
          ${tf('siD2', 'End date', '', 'e.g. 1 July 2026', 'siD2Note', 'text')}
          ${mkSeg('siBasis', 'Day basis', [['a365', 'Actual/365'], ['a360', 'Actual/360'], ['b360', '30/360']], 'a365')}
          ${note('siBasisNote')}
          ${grp('Payments along the way')}
          ${note('siPaysNote')}
          <div id="siPays"></div>
          <p class="si-add"><button class="linkbtn" id="siAddPay" type="button">+ Add a payment</button></p>
          ${grp('Compare a second offer')}
          ${tf('siBR', 'Offer B rate', '%', 'e.g. 7', 'siBRNote')}
          ${tf('siBT', 'Offer B time', '', 'e.g. 4', 'siBTNote')}
          ${grp('Compound comparison')}
          ${csel('siComp', 'Compare with interest compounded', [['annual', 'Yearly'], ['semi', 'Twice a year'], ['quarterly', 'Quarterly'], ['monthly', 'Monthly'], ['daily', 'Daily']])}
          ${note('siCompNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="siClear" type="button">Clear fields</button>
          <button class="advbtn" id="siAdvBtn" type="button">
            <span id="siAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="si-ex"><button class="linkbtn" id="siEx" type="button">See an example</button></p>`;
  const empty = 'Type the principal, the interest rate and the time.';
  const secH = (id, hid, head, inner) => `          <div id="${id}">
            <p class="bm-h" id="${hid}">${head}</p>
${inner}
          </div>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="siLab">Total amount</div>
          <div class="res-big"><span id="siBig">—</span></div>
          <div class="res-sub" id="siSub">${empty}</div>
        </div>
        <div id="siBody" style="display:none">
          <p class="res-tip adv-tip" id="siTip"></p>
${secH('siChartWrap', 'siChartH', 'Simple against compound interest', '            <div id="siChart"></div>\n            <p class="cb-note" id="siChartKey"></p>')}
${sec('siStripWrap', 'What the interest costs over time', '            <div id="siStrip"></div>\n            <p class="cb-note" id="siStripKey"></p>')}
${sec('siStmtWrap', 'Statement', tb('siStmtT', 'siStmtKey'))}
${sec('siNumWrap', 'The numbers', '            <div id="siBarWrap"><div class="si-bar" id="siBar" role="img" aria-label="Principal and interest as shares of the total"></div><div class="si-key"><span><b class="si-sw si-p"></b>Principal</span><span><b class="si-sw si-i"></b>Interest</span></div></div>\n' + tb('siNumT'))}
${sec('siBasisWrap', 'The same dates on each day basis', tb('siBasisT', 'siBasisKey'))}
${sec('siCmpWrap', 'Compare two offers', tb('siCmpT', 'siCmpKey'))}
${secH('siSchWrap', 'siSchH', 'Balance over time', tb('siSchT', 'siSchKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="siCopyTxt">Copy result</button></div>
          <div id="siCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="siHow"></ol>
        </div>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the simple interest calculator</h2>
        <p>Pick what you want to find, then fill the other boxes. The rate can be per year or per month, and the time can be in years, months, years and months, quarters, weeks or days. The currency at the top changes how money is shown; it does not convert it.</p>
        <p>Under <strong>Go advanced</strong> you can type a start and an end date instead of a time, add payments or extra money lent with their dates, compare a second rate or time, and choose how often the compound line on the chart compounds.</p>

        <h2 id="siFormula">The simple interest formula</h2>
        <div class="formula">
          I = P × r × t &nbsp;·&nbsp; A = P × (1 + r × t)
          <small>I = interest, A = total, P = principal, r = yearly rate as a decimal, t = years · P = A ÷ (1 + r × t) · r = I ÷ (P × t) · t = I ÷ (P × r)</small>
        </div>

        <h2 id="siExample">Worked example: ${m0(EX.P)} at ${EX.r * 100}% for ${EX.t} years</h2>
        <table class="dtable">
          <thead><tr><th>Year</th><th>Interest that year</th><th>Total owed</th></tr></thead>
          <tbody>
            ${[1, 2, 3].map((y) => row(y, m2(EX.P * EX.r), m2(EX.P + E.interest(EX.P, EX.r, y)))).join('\n            ')}
          </tbody>
        </table>
        <p>The interest is the same ${m2(EX.P * EX.r)} every year. A part year counts in proportion: ${m0(8000)} at 9% for 18 months is ${m2(I18)} of interest.</p>

        <h2 id="siDaily">Daily simple interest</h2>
        <p>One day of interest is principal × rate ÷ 365. On ${m0(10000)} at 7% that is ${m2(DAY)}. Some contracts divide by 360 instead, which makes each day a little dearer.</p>`;
  const right = `
        <h2 id="siDates">Interest between two dates</h2>
        <p>${m0(10000)} at 7% from 1 January 2026 to 1 July 2026 gives three answers, depending on the day basis:</p>
        <table class="dtable">
          <thead><tr><th>Day basis</th><th>Days</th><th>Interest</th></tr></thead>
          <tbody>
            ${row('Actual/365', B.a365.n, m2(B.a365.I))}
            ${row('Actual/360', B.a360.n, m2(B.a360.I))}
            ${row('30/360', B.b360.n, m2(B.b360.I))}
          </tbody>
        </table>

        <h2 id="siPayments">Simple interest with part payments</h2>
        <p>Each payment lowers what the later interest is charged on. Take ${m0(10000)} lent at 8% on 1 January 2026 with ${m0(3000)} paid back on 1 April. By then ${m2(ST.rows[0].interest)} of interest has built up, so ${m2(ST.rows[0].toPri)} of the payment reduces the principal to ${m2(ST.rows[0].pri)}. On 1 July the borrower owes ${m2(ST.owed)}, with ${m2(ST.interest)} of interest charged in total against ${m2(NOPAY)} with no payment.</p>

        <h2 id="siVs">Simple or compound?</h2>
        <p>Simple interest grows in a straight line and compound interest bends upwards. Over short times they are close; over long times they part: ${m0(10000)} at 5% for 10 years is ${m2(S10)} simple and ${m2(C10)} compounded yearly.</p>

        <h2 id="siUses">Where simple interest turns up</h2>
        <p>Personal loans between people, notes and invoices that charge interest on late payment, some auto loans, and short-term lending are often written as simple interest. Savings accounts and credit cards usually compound. Check the wording of the agreement.</p>

        <h2>Related tools</h2>
        <p>For fixed monthly repayments use the <a href="/loan-calculator/">loan calculator</a> or the <a href="/amortization-calculator/">amortization calculator</a>; to count days between dates, the <a href="/date-calculator/">date calculator</a>.</p>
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
    <span class="mbar-lab" id="siMLab">Total</span>
    <div class="mbar-vals"><b id="siMVal">—</b></div>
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

    <h2 id="siFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/datepicker.min.js"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initSiCalc();</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + PG.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head.replace('<link rel="stylesheet" href="/assets/style.css', () => '<link rel="stylesheet" href="/assets/datepicker.min.css">\n<link rel="stylesheet" href="/assets/style.css') + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(PG.slug, 'written; title', PG.title.length, 'desc', PG.desc.length);
}
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }
build();

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
const prev = { slug: 'cagr-calculator', menu: 'CAGR', name: 'CAGR Calculator', llms: 'CAGR Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/[()]/g, '\\$&').replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name.replace(/[()]/g, '\\$&') + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><path d="M6 21L26 9" stroke="#B5761F" stroke-width="2.6" stroke-linecap="round"/><circle cx="26" cy="9" r="2.4" fill="#8F5C13"/><circle cx="6" cy="21" r="2.4" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — interest, total, principal, rate or time, between two dates and with part payments</span></li>\n');
    return h;
  });
}
