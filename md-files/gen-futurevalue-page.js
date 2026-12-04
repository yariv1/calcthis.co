const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /future-value-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.fvEngine.
   Run: node md-files/gen-roi-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['COMPOUND-ENGINE','FV-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.fvEngine;
const g = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const m2 = (x) => (x < -0.004 ? '−$' : '$') + g(Math.abs(x), 2);
const m0 = (x) => (x < -0.5 ? '−$' : '$') + g(Math.abs(Math.round(x)), 0);
const pf = (x) => (Math.round(x * 100) < 0 ? '−' : '') + g(Math.abs(Math.round(x * 100) / 100), 2) + '%';
const run = (o) => E.run(Object.assign({ pv: 0, pmt: 0, dir: 'd', freq: 'none', begin: false, inc: 0, rate: 0.06, comp: 'annual', months: 120 }, o));
const LUMP = run({ pv: 1000 }), MON = run({ pv: 1000, pmt: 100, freq: 'monthly', comp: 'monthly', rate: 0.06 });
const BEG = run({ pv: 1000, pmt: 100, freq: 'annual', begin: true }), END = run({ pv: 1000, pmt: 100, freq: 'annual' });
const SOLP = E.solvePV({ pv: 0, pmt: 0, dir: 'd', freq: 'none', begin: false, inc: 0, rate: 0.06, comp: 'annual', months: 120 }, 10000);
const SOLD = E.solvePmt({ pv: 0, pmt: 0, dir: 'd', freq: 'monthly', begin: false, inc: 0, rate: 0.06, comp: 'monthly', months: 120 }, 10000);
const SOLN = E.solveMonths({ pv: 1000, pmt: 0, dir: 'd', freq: 'none', begin: false, inc: 0, rate: 0.06, comp: 'annual', months: 0 }, 2000);
const SOLR = E.solveRate({ pv: 1000, pmt: 0, dir: 'd', freq: 'none', begin: false, inc: 0, rate: 0, comp: 'annual', months: 120 }, 2000);
const GROW = run({ pv: 1000, pmt: 100, freq: 'annual', inc: 0.03 });
const INFL = E.real(LUMP.bal, 0.025, 10);
const CONT = run({ pv: 1000, comp: 'cont' }), DAILY = run({ pv: 1000, comp: 'daily' });
const WD = run({ pv: 50000, pmt: 400, dir: 'w', freq: 'monthly', comp: 'monthly', months: 120 });
const yrsTxt = (mo) => (Math.floor(mo / 12) ? Math.floor(mo / 12) + ' years' : '') + (mo % 12 ? ' ' + (mo % 12) + ' months' : '');
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Wikipedia, “Future value”: future value is the value of a current sum of money or stream of cash flows at a specified date in the future, given an assumed rate of return; with simple interest FV = PV(1 + rt), and a nominal future value does not adjust for inflation (read 2026-12-04).</li>
          <li>The feature set was compared with the future value calculators of calculator.net, CalculatorSoup, GigaCalculator and Omnicalculator, opened on 2026-12-04. The Investor.gov calculator address returned an error and was not read.</li>
        </ul>
        <p><small>An estimate for planning, not investment advice. Real returns are not steady and are not guaranteed. Payments are assumed to be made at the end of each period unless you choose the start, interest is added at the rate and frequency you choose, and tax and fees are not included.</small></p>`;

const PG = {
  slug: 'future-value-calculator', name: 'Future Value Calculator', menu: 'Future Value', body: 'p-bmr p-cc p-fv',
  title: 'Future Value Calculator: What Your Money Will Be Worth',
  desc: 'Future value calculator: what a starting amount and regular payments will be worth. Solve for any one of FV, PV, payment, time or rate. Free.',
  h1: 'Future Value Calculator', eyebrow: 'future value · present value · payments · inflation',
  lead: `Type a starting amount, a rate and a time to see its <strong>future value</strong>: ${m2(1000)} at 6% for 10 years grows to <strong>${m2(LUMP.bal)}</strong>. Add regular deposits or withdrawals, let the payments grow, and see the result in today's money. Or turn the question around and solve for the starting amount, the payment, the time or the rate you need to reach a goal.`,
  schema: 'Free future value calculator: the future value of a starting amount with regular deposits or withdrawals, any compounding frequency, growing payments and inflation, and the starting amount, payment, time or rate needed to reach a goal.',
  llms: 'Free future value calculator: future value of a starting amount and regular payments, or solve for the present value, payment, time or rate needed to reach a goal.',
  card: 'What a starting amount and regular payments will be worth, or what you need to reach a goal.',
  faqs: [
    ['What is future value?', 'Future value (FV) is what a sum of money, or a stream of payments, will be worth on a date in the future if it earns an assumed rate of return. ' + m2(1000) + ' earning 6% a year, added once a year, is worth ' + m2(LUMP.bal) + ' after 10 years.'],
    ['What is the future value formula?', 'For a single amount with interest added once a period, FV = PV × (1 + r)^n, where PV is the starting amount, r the rate per period and n the number of periods. With regular payments of PMT at the end of each period, add PMT × ((1 + r)^n − 1) ÷ r. ' + m2(1000) + ' plus ' + m2(100) + ' a year for 10 years at 6% is ' + m2(END.bal) + '.'],
    ['How do I find the future value with regular payments?', 'Type the starting amount, the rate and the time, then the amount you add and how often. ' + m2(1000) + ' with ' + m2(100) + ' added at the end of every month and 6% added monthly grows to ' + m2(MON.bal) + ' in 10 years, of which ' + m2(MON.put) + ' is money you put in.'],
    ['Can I solve for the starting amount, the payment, the time or the rate?', 'Yes. Choose what you want to find at the top, then type the future value you want. To have ' + m2(10000) + ' in 10 years at 6% you need ' + m2(SOLP) + ' today, or ' + m2(SOLD) + ' a month. ' + m2(1000) + ' doubles to ' + m2(2000) + ' in ' + yrsTxt(SOLN) + ' at 6%, or at ' + pf(SOLR * 100) + ' a year in 10 years.'],
    ['What is the difference between payments at the start and at the end of a period?', 'A payment at the start of a period earns interest for one more period. ' + m2(1000) + ' plus ' + m2(100) + ' a year for 10 years at 6% is ' + m2(END.bal) + ' with payments at the end and ' + m2(BEG.bal) + ' with payments at the start.'],
    ['How does compounding frequency change the future value?', 'The more often interest is added, the more the balance grows, with diminishing returns. ' + m2(1000) + ' at 6% for 10 years is ' + m2(LUMP.bal) + ' with interest once a year, ' + m2(DAILY.bal) + ' added daily and ' + m2(CONT.bal) + ' with continuous compounding. Choose the frequency under Go advanced.'],
    ['How do I include inflation?', 'Type the yearly inflation rate under Go advanced. The calculator shows the future value in today\'s money by dividing it by (1 + inflation)^years. ' + m2(LUMP.bal) + ' in 10 years with 2.5% inflation buys what ' + m2(INFL) + ' buys today.'],
    ['Can the payments grow every year?', 'Yes. Under Go advanced type the yearly rise, for example after a pay rise. ' + m2(1000) + ' plus ' + m2(100) + ' a year that rises 3% each year grows to ' + m2(GROW.bal) + ' in 10 years instead of ' + m2(END.bal) + '.'],
    ['How do I model withdrawals?', 'Switch Deposits to Withdrawals. ' + m2(50000) + ' at 6% added monthly with ' + m2(400) + ' withdrawn at the end of every month leaves ' + m2(WD.bal) + ' after 10 years. If the withdrawals would use up the money before the time ends, the calculator says so.'],
    ['What is the difference between future value and present value?', 'They are the same relationship from two ends. Future value looks forward from today\'s money; present value is the amount you need today to reach a future goal. Choose Starting amount needed at the top to get the present value.'],
    ['How do I calculate future value in Excel?', 'Use =FV(rate, nper, pmt, pv, type): for ' + m2(1000) + ' at 6% for 10 years use =FV(0.06,10,0,-1000), which returns ' + m2(LUMP.bal) + '. Add a payment in the third argument (negative for a deposit) and set type to 1 for payments at the start.'],
    ['What does future value leave out?', 'Taxes, fees, changing rates and the risk that returns are lower than assumed. The result is only as good as the rate you type; small changes in the rate make large differences over long periods. Compare a few rates to see the range.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
};

const tfld = (id, label, unit, ph, note, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note ? `<p class="av-note" id="${note}" style="display:none"></p>` : ''}`;
const curSel = `<div class="csel sl-cur" id="fvCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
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

  const input = `
        <div class="sl-head"><h2 class="card-h2">Your savings</h2>${curSel}</div>
        ${csel('fvFind', 'What do you want to find?', [['fv', 'Future value'], ['pv', 'Starting amount needed'], ['pmt', 'Payment needed'], ['n', 'Time needed'], ['rate', 'Interest rate needed']])}
        <div id="fvPVw">${tfld('fvPV', 'Starting amount', '$', 'e.g. 1,000', 'fvPVNote')}</div>
        <div id="fvFVw" style="display:none">${tfld('fvFV', 'Future value you want', '$', 'e.g. 10,000', 'fvFVNote')}</div>
        <div id="fvRatew">${tfld('fvRate', 'Interest rate a year', '%', 'e.g. 6', 'fvRateNote')}</div>
        <div id="fvTw"><div class="fv-tr">${tfld('fvT', 'How long it grows', '', 'e.g. 10', '')}${csel('fvTU', 'In', [['years', 'Years'], ['half', 'Half-years'], ['quarters', 'Quarters'], ['months', 'Months'], ['days', 'Days']])}</div><p class="av-note" id="fvTNote" style="display:none"></p></div>
        <div id="fvPmtw">${tfld('fvPmt', 'Payment each time', '$', 'e.g. 100', 'fvPmtNote')}</div>
        ${mkSeg('fvDir', 'The payments are', [['d', 'Deposits'], ['w', 'Withdrawals']], 'd')}
        ${csel('fvPmtF', 'How often', [['monthly', 'Every month'], ['none', 'No payments'], ['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['quarterly', 'Every 3 months'], ['annual', 'Every year']])}
        ${mkSeg('fvWhen', 'Paid at the', [['end', 'End of period'], ['start', 'Start of period']], 'end')}
        <div class="res-hint" id="fvHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="fvAdv" style="display:none">
          <div class="proj-sep"></div>
          ${csel('fvComp', 'Interest is added', [['annual', 'Once a year'], ['semi', 'Twice a year'], ['quarterly', 'Every 3 months'], ['monthly', 'Every month'], ['weekly', 'Every week'], ['daily', 'Every day'], ['cont', 'Continuously']])}
          ${tfld('fvInc', 'Payment rises each year by', '%', 'e.g. 3', 'fvIncNote')}
          ${tfld('fvInfl', 'Inflation a year', '%', 'e.g. 2.5', 'fvInflNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="fvClear" type="button">Clear fields</button>
          <button class="advbtn" id="fvAdvBtn" type="button">
            <span id="fvAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="fv-ex"><button class="linkbtn" id="fvEx" type="button">See an example</button></p>`;
  const empty = 'Type the starting amount (or a payment), the rate and the time.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="fvLab">Future value</div>
          <div class="res-big"><span id="fvBig">—</span></div>
          <div class="res-sub" id="fvSub">${empty}</div>
        </div>
        <div id="fvBody" style="display:none">
          <p class="res-tip adv-tip" id="fvTip"></p>
${sec('fvChartWrap', 'How the balance grows', '            <div id="fvChart"></div>\n            <p class="cb-note" id="fvChartKey"></p>')}
${sec('fvNumWrap', 'Your numbers', tb('fvNumT'))}
${sec('fvYearWrap', 'Year by year', tb('fvYearT', 'fvYearKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="fvCopyTxt">Copy result</button></div>
          <div id="fvCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="fvHow"></ol>
        </div>`;
  const row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
  const left = `
        <h2>How to use the future value calculator</h2>
        <p>Type the starting amount, the yearly interest rate and how long the money grows. The calculator shows the future value, how much of it is money you put in and how much is interest, a chart of the balance year by year and a table of every year.</p>
        <p>To add regular payments, type the amount and choose how often, and whether they are deposits or withdrawals. To work backwards, choose what to find at the top: the <strong>starting amount</strong>, the <strong>payment</strong>, the <strong>time</strong> or the <strong>rate</strong> you need to reach the future value you type. Under <strong>Go advanced</strong> you can change how often interest is added, let the payments rise every year and see the result in today's money after inflation.</p>

        <h2 id="fvFormula">The future value formula</h2>
        <div class="formula">
          FV = PV × (1 + r)^n
          <small>With payments at the end of each period: FV = PV × (1 + r)^n + PMT × ((1 + r)^n − 1) ÷ r</small>
        </div>
        <p>PV is the starting amount, r the interest rate for one period and n the number of periods. Payments at the start of each period are multiplied by one more (1 + r).</p>

        <h2 id="fvExample">Worked example: ${m2(1000)} at 6% for 10 years</h2>
        <table class="dtable fv-ex-t">
          <thead><tr><th>Case</th><th>Future value</th></tr></thead>
          <tbody>
            ${row('Starting amount only, interest once a year', m2(LUMP.bal))}
            ${row('Interest added daily', m2(DAILY.bal))}
            ${row('Continuous compounding', m2(CONT.bal))}
            ${row('Plus ' + m2(100) + ' at the end of every year', m2(END.bal))}
            ${row('Plus ' + m2(100) + ' at the start of every year', m2(BEG.bal))}
            ${row('Plus ' + m2(100) + ' a year, rising 3% each year', m2(GROW.bal))}
          </tbody>
        </table>
        <p>The ${m2(1000)} plus ${m2(100)} at the end of every year row is the example that calculator.net shows for the same inputs (6%, 10 periods) and the result is the same to the cent.</p>

        <h2 id="fvSolve">Working backwards from a goal</h2>
        <table class="dtable fv-ex-t">
          <thead><tr><th>Goal: ${m2(10000)} in 10 years at 6%</th><th>You need</th></tr></thead>
          <tbody>
            ${row('A single amount today (once a year)', m2(SOLP))}
            ${row('A payment at the end of every month (added monthly)', m2(SOLD))}
            ${row('Time for ' + m2(1000) + ' to reach ' + m2(2000), yrsTxt(SOLN))}
            ${row('Rate for ' + m2(1000) + ' to reach ' + m2(2000) + ' in 10 years', pf(SOLR * 100))}
          </tbody>
        </table>`;
  const right = `
        <h2 id="fvInflation">Future value and inflation</h2>
        <p>A nominal future value does not adjust for rising prices. With 2.5% inflation, ${m2(LUMP.bal)} in 10 years has the buying power of ${m2(INFL)} today: divide by (1 + inflation) for each year. Type the inflation rate under Go advanced and the chart shows a dashed line for the same balance in today's money.</p>

        <h2 id="fvWithdraw">Withdrawals</h2>
        <p>Switch the payments to withdrawals to see how long a sum lasts or what is left. ${m2(50000)} at 6% added monthly with ${m2(400)} taken out at the end of every month leaves ${m2(WD.bal)} after 10 years. If the withdrawals would use up the money first, the calculator says so instead of showing a negative balance.</p>

        <h2 id="fvExcel">Future value in Excel and Google Sheets</h2>
        <div class="formula">
          =FV(0.06,10,0,-1000)
          <small>=FV(rate, nper, pmt, pv, type): a negative pv or pmt is money you pay in; type 1 means payments at the start</small>
        </div>
        <p>This returns ${m2(LUMP.bal)}. Add a regular deposit with =FV(0.06,10,-100,-1000), which returns ${m2(END.bal)}.</p>

        <h2 id="fvLimits">What future value does not tell you</h2>
        <p>Real returns are not steady, so a future value is a projection, not a promise. It leaves out tax, fees and changing rates, and small changes in the rate make large differences over long periods. To see how a savings plan grows with more options, such as a goal in dollars or a range of rates, use the <a href="/compound-interest-calculator/">compound interest calculator</a>.</p>

        <h2>Related tools</h2>
        <p>For the return on a past investment use the <a href="/roi-calculator/">ROI calculator</a>; for retirement savings the <a href="/roth-ira-calculator/">Roth IRA calculator</a>; for a loan the <a href="/loan-calculator/">loan calculator</a>.</p>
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
    <span class="mbar-lab" id="fvMLab">Return on investment</span>
    <div class="mbar-vals"><b id="fvMVal">—</b></div>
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

    <h2 id="fvFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/datepicker.min.js"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initFvCalc();</script>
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
const prev = { slug: 'roi-calculator', menu: 'ROI', name: 'ROI Calculator', llms: 'ROI Calculator' };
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
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><rect x="6" y="6" width="5" height="21" rx="1" fill="#37503F"/><rect x="13.5" y="12" width="5" height="9" rx="1" fill="#B5761F"/><rect x="21" y="17" width="5" height="10" rx="1" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — what money and regular payments will be worth, or what you need to reach a goal</span></li>\n');
    return h;
  });
}
