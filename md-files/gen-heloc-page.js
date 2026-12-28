const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /heloc-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.hcEngine.
   Research: md-files/calcthis-heloc-research.md. Run: node md-files/gen-heloc-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/hc-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* HELOC-ENGINE:START */'), blk.indexOf('/* HELOC-ENGINE:END */')));
const E = CalcThis.hcEngine;

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';

const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;

const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const sel = (id, label, opts, def, noteId) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${def}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts.find((o) => o[0] === def)[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o) => `<button type="button" class="csel-opt${o[0] === def ? ' on' : ''}" role="option" aria-selected="${o[0] === def}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>${noteId ? note(noteId) : ''}`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const flat = (r) => () => r;
const mk = (o) => E.sim(Object.assign({ B: 50000, nD: 60, nR: 180, extra: 0, draws: null, U: 0, A: 0, rate: flat(0.08) }, o));
const S0 = mk({}), S6 = mk({ rate: flat(0.06) }), S10 = mk({ rate: flat(0.10) });
const DRAW = S0.pay[1], REP = S0.pay[61], INT0 = S0.totI, TOT0 = S0.totP;
const planCap = { r: 0.08, adj: 0, F: 12, E: 12, cap: 0.12 };
const SW = mk({ rate: (m) => E.worstAt(planCap, m) });
const planAdj = { r: 0.08, adj: 0.005, F: 12, E: 12, cap: 0.12 };
const SA = mk({ rate: (m) => E.rateAt(planAdj, m) });
const SX = mk({ extra: 200 });
const SF = mk({ U: 500, A: 75 });
const HE = 50000, HEP = E.amort(HE, 0.085 / 12, 180), HEI = HEP * 180 - HE;
const ML = E.maxLine(500000, 210000, 0.8);
const DTI = (2500 + REP) / 8000 * 100;
const JUMP0 = REP - DRAW;
if (Math.abs(DRAW - 333.33) > 0.005 || Math.abs(REP - 477.83) > 0.005 || Math.abs(INT0 - 56008.69) > 0.005) throw new Error('anchor numbers missing');
const pcj = (x) => pc(x / 100);

const PG = {
  slug: 'heloc-calculator', name: 'HELOC Calculator', menu: 'HELOC', body: 'p-bmr p-cc p-hc',
  title: 'HELOC Calculator: Payment, Payment Shock, Max Line',
  desc: 'HELOC calculator: your interest-only draw payment, the repayment payment, payment shock, fees and APR, a rate cap and the largest line you can get. Free.',
  eyebrow: 'What will your HELOC payment be?',
  lead: `Type the balance, the rate and the draw and repayment periods. A ${m0(50000)} line at 8% costs <strong>${m2(DRAW)}</strong> a month in a 5-year draw period, then ${m2(REP)} a month for 15 years. Go advanced for fees and APR, a rising rate and a cap, extra draws, the largest line you can get, debt-to-income and a home equity loan comparison.`,
  schema: 'Free HELOC calculator: the monthly payment in the draw period and in the repayment period, the payment jump when the draw period ends, total interest, fees and APR, a rate cap with the payment if the rate reaches it, extra draws and extra principal, the largest credit line from home value, mortgage and LTV, debt-to-income, and a comparison with a home equity loan.',
  llms: 'Free HELOC calculator: draw-period and repayment payments, payment shock, total interest, fees and APR, rate cap, extra draws, largest line from home value and LTV, debt-to-income and a home equity loan comparison.',
  card: 'Draw and repayment payment, payment shock, APR and max line.',
  li: 'HELOC payment, payment shock, APR and the largest line',
  faqs: [
    ['How is a HELOC payment calculated?', 'In the draw period you usually pay interest only: balance × rate ÷ 12. For ' + m0(50000) + ' at 8% that is ' + m2(DRAW) + ' a month. In the repayment period the payment pays off the balance over the months left: for 15 years at 8% it is ' + m2(REP) + ' a month. Over the whole 20 years that is ' + m2(INT0) + ' of interest.'],
    ['What is the draw period of a HELOC?', 'The draw period is the first part of the line, often 5 to 10 years, when you can borrow up to your limit and pay interest only. After it comes the repayment period, often 10 to 20 years, when you can no longer borrow and you pay back the balance with interest. The lengths are in your agreement.'],
    ['Why does my HELOC payment go up after the draw period?', 'Because the payment starts to include the balance. In the example the payment goes from ' + m2(DRAW) + ' to ' + m2(REP) + ', which is ' + m2(JUMP0) + ' more a month (' + pcj(JUMP0 / DRAW * 100) + '). The calculator shows this jump for your numbers, and what it would be if the rate reached its cap.'],
    ['How much can I borrow with a HELOC?', 'Lenders usually allow 80% to 85% of the home value minus what you owe on the mortgage. For a ' + m0(500000) + ' home with a ' + m0(210000) + ' mortgage at 80% that is ' + m0(500000) + ' × 80% − ' + m0(210000) + ' = ' + m0(ML) + '. These percentages are rules of thumb from lender guides and differ by lender; your credit and income matter too.'],
    ['Is a HELOC rate fixed or variable?', 'Most are variable: the rate follows an index plus a margin, and a cap limits how high it can go. Type the expected change, when it starts, how often it happens and the cap. Example: ' + m0(50000) + ' at 8% with a cap of 12% from month 13 makes the first repayment payment ' + m2(SW.pay[61]) + ' instead of ' + m2(REP) + '.'],
    ['What does a HELOC cost besides interest?', 'Up-front fees (origination, appraisal, title) and often an annual fee. With 1% up-front (' + m2(500) + ') and a ' + m2(75) + ' annual fee during the draw period, the example costs ' + m2(SF.fees) + ' in fees and the APR with fees is ' + pc(SF.apr) + ' against 8.00% for the rate alone. The APR is the better number to compare offers.'],
    ['Should I pay principal during the draw period?', 'It lowers the balance, so the repayment payment is smaller. In the example, paying ' + m2(200) + ' a month extra for 5 years brings the first repayment payment from ' + m2(REP) + ' to ' + m2(SX.pay[61]) + ' and the interest from ' + m2(INT0) + ' to ' + m2(SX.totI) + '. Type it under Go advanced.'],
    ['HELOC or home equity loan?', 'A home equity loan pays out one lump sum at a fixed rate with a fixed payment. A HELOC lets you borrow as you go at a variable rate. For ' + m0(HE) + ' at 8.5% fixed over 15 years the loan costs ' + m2(HEP) + ' a month and ' + m2(HEI) + ' of interest; type its rate and term under Go advanced to compare it with your line. For a bigger change to your mortgage see the <a href="/cash-out-refinance-calculator/">cash-out refinance calculator</a>.'],
    ['What debt-to-income ratio do I need for a HELOC?', 'Lenders set their own limits; 43% is a common rule of thumb. With ' + m0(8000) + ' of income a month, ' + m0(2500) + ' of other debts and the highest HELOC payment of ' + m2(REP) + ', the ratio is ' + pcj(DTI) + '. Type your income and debts under Go advanced.']
  ],
  pills: [['/cash-out-refinance-calculator/', 'Cash-Out Refinance Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/mortgage-payoff-calculator/', 'Mortgage Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>']]
};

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

  const curSel = `<div class="csel sl-cur" id="hcCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const tfl = (id, labId, label, unit, ph, noteId) => `<div class="fld"><label class="lab" for="${id}"><span id="${labId}">${label}</span>${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? note(noteId) : ''}`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your HELOC</h2>${curSel}</div>
        ${tf('hcBal', 'Balance you borrow', '$', 'e.g. 50,000', 'hcBalNote')}
        ${tf('hcRate', 'Interest rate', '%', 'e.g. 8', 'hcRateNote')}
        ${tfl('hcDraw', 'hcDrawLab', 'Draw period in years', '', 'e.g. 5', 'hcDrawNote')}
        ${tfl('hcRep', 'hcRepLab', 'Repayment period in years', '', 'e.g. 15', 'hcRepNote')}
        ${mkSeg('hcTU', 'The periods are in', [['years', 'Years'], ['months', 'Months']], 'years')}
        <div class="res-hint" id="hcHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="hcAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Fees')}
          ${tf('hcFeeP', 'Up-front fee as a percent of the balance', '%', 'e.g. 1', 'hcFeePNote')}
          ${tf('hcFee', 'Up-front fee as an amount', '$', 'e.g. 500', 'hcFeeNote')}
          ${tf('hcAnn', 'Annual fee', '$', 'e.g. 75', 'hcAnnNote')}
          ${grp('During the draw period')}
          ${tf('hcExtra', 'Extra principal each month', '$', 'e.g. 200', 'hcExtraNote')}
          ${tf('hcDraws', 'More draws later, as amount at month', '', 'e.g. 10,000 at 12, 5,000 at 24', 'hcDrawsNote', 'text')}
          ${grp('If the rate changes')}
          ${tf('hcAdj', 'Expected rate change at each change', '%', 'e.g. 0.5', 'hcAdjNote', 'text')}
          ${tfl('hcAdjF', 'hcAdjFLab', 'First rate change after (years)', '', 'e.g. 1', 'hcAdjFNote')}
          ${tfl('hcAdjE', 'hcAdjELab', 'Rate changes every (years)', '', 'e.g. 1', 'hcAdjENote')}
          ${tf('hcCap', 'Rate cap, the highest rate possible', '%', 'e.g. 12', 'hcCapNote')}
          ${grp('How much can you borrow?')}
          ${tf('hcVal', 'Home value', '$', 'e.g. 500,000', 'hcValNote')}
          ${tf('hcMort', 'Mortgage balance', '$', 'e.g. 210,000', 'hcMortNote')}
          ${sel('hcLtv', 'Largest share of the home value a lender allows', [['60', '60%'], ['70', '70%'], ['75', '75%'], ['80', '80%'], ['85', '85%'], ['90', '90%']], '80', 'hcLtvNote')}
          ${grp('Debt-to-income')}
          ${tf('hcInc', 'Monthly income before tax', '$', 'e.g. 8,000', 'hcIncNote')}
          ${tf('hcDebt', 'Your other monthly debt payments', '$', 'e.g. 2,500', 'hcDebtNote')}
          ${grp('Compare with a home equity loan')}
          ${tf('hcHeR', 'Home equity loan rate', '%', 'e.g. 8.5', 'hcHeRNote')}
          ${tf('hcHeY', 'Home equity loan term in years', '', 'e.g. 15', 'hcHeYNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="hcClear" type="button">Clear fields</button>
          <button class="advbtn" id="hcAdvBtn" type="button">
            <span id="hcAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="hcEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="hcLab">Monthly payment during the draw period</div>
          <div class="res-big"><span id="hcBig">—</span></div>
          <div class="res-sub" id="hcSub">Type the balance, the rate and both periods.</div>
        </div>
        <div id="hcBody" style="display:none">
          <p class="res-tip adv-tip" id="hcTip"></p>
${sec('hcChartWrap', 'Your balance and payment over time', '            <div id="hcChart"></div>\n            <p class="cb-note" id="hcChartKey" style="display:none"></p>')}
${sec('hcNumWrap', 'The numbers', tb('hcNumT'))}
${sec('hcShockWrap', 'When the draw period ends', tb('hcShockT', 'hcShockKey'))}
${sec('hcLineWrap', 'The largest line you may get', tb('hcLineT', 'hcLineKey'), true)}
${sec('hcDtiWrap', 'Debt-to-income', tb('hcDtiT', 'hcDtiKey'), true)}
${sec('hcHeWrap', 'HELOC or home equity loan?', tb('hcHeTbl', 'hcHeKey') + '\n            <p class="cb-note">For a bigger change to your mortgage, see the <a href="/cash-out-refinance-calculator/">cash-out refinance calculator</a>.</p>', true)}
${sec('hcSchWrap', 'Year by year', tb('hcSchT', 'hcSchKey') + '\n            <p class="prv-ex" id="hcEveryW" style="display:none"><button class="linkbtn" id="hcEvery" type="button">Show every month</button></p>')}
          <div class="cc-tools prv-tools" id="hcTools"><button class="linkbtn" type="button" data-copy="hcCopyTxt">Copy result</button></div>
          <div id="hcCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="hcHowH">How it is worked out</p>
          <ol class="prv-steps" id="hcHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the HELOC calculator</h2>
        <p>Type the balance you borrow, the interest rate and the length of the draw period and the repayment period. You get the monthly payment in each period, the total interest and a chart of what you owe and what you pay each month.</p>
        <p><strong>Go advanced</strong> adds up-front and annual fees with the APR, extra principal and extra draws, a rate that rises with a cap, the largest line you may get from your home value, your debt-to-income ratio and a comparison with a home equity loan.</p>

        <h2 id="hcFormula">How a HELOC payment is calculated</h2>
        <div class="formula">
          Draw period: payment = balance × rate ÷ 12
          <small>Repayment period: payment = balance × i ÷ (1 − (1 + i)<sup>−n</sup>), with i = rate ÷ 12 and n = months left</small>
        </div>
        <p>During the draw period most lenders ask for the interest only, so the payment does not pay down the balance. When the repayment period starts, the payment is the amount that clears the balance over the months left at the rate in force. If the rate changes, the payment is worked out again.</p>

        <h2 id="hcExample">Worked example: ${m0(50000)} drawn, 5 years of draw, 15 years of repayment</h2>
        ${table(['Rate', 'Draw payment', 'Repayment payment', 'Total interest'], [[0.06, S6], [0.08, S0], [0.10, S10]].map((x) => row(pc(x[0]), m2(x[1].pay[1]), m2(x[1].pay[61]), m2(x[1].totI))))}
        <p>At 8% the draw period costs ${m2(DRAW)} a month for 60 months and the repayment period ${m2(REP)} for 180 months. The payments add up to ${m2(TOT0)}, so the interest is ${m2(INT0)}.</p>

        <h2 id="hcShockH">Payment shock</h2>
        <p>The payment rises when you start paying back the balance: from ${m2(DRAW)} to ${m2(REP)} in the example, ${m2(JUMP0)} more a month (${pcj(JUMP0 / DRAW * 100)}). If the rate also climbs to a cap of 12% from month 13, the first repayment payment is ${m2(SW.pay[61])}. With a rate that rises 0.5 points a year to the same cap it is ${m2(SA.pay[61])}.</p>`;
  const right = `
        <h2 id="hcCostH">Fees and APR</h2>
        <p>Up-front fees such as origination, appraisal and title usually run 1% to 5% of the line, and many lenders add an annual fee. The calculator adds them to the cost of the line and works out the APR, the yearly rate that includes the fees. With 1% up-front (${m2(500)}) and a ${m2(75)} annual fee in the draw period, the example's fees total ${m2(SF.fees)} and the APR is ${pc(SF.apr)} instead of 8.00%.</p>

        <h2 id="hcLineH">How much you can borrow</h2>
        <p>Lenders usually allow 80% to 85% of your home's value, minus your mortgage. A ${m0(500000)} home with a ${m0(210000)} mortgage at 80% allows ${m0(500000)} × 80% − ${m0(210000)} = ${m0(ML)}. The largest-line section also shows the payment on that line and whether your balance fits inside it.</p>

        <h2 id="hcDtiH">Debt-to-income</h2>
        <p>Your debt-to-income ratio is your monthly debt payments divided by your monthly income before tax. With ${m0(8000)} of income, ${m0(2500)} of other debts and the highest HELOC payment of ${m2(REP)}, it is ${pcj(DTI)}. Lenders set their own limits; 43% is a common rule of thumb.</p>

        <h2 id="hcHeH">HELOC or home equity loan</h2>
        <p>A home equity loan pays out one lump sum at a fixed rate. ${m0(HE)} at 8.5% fixed over 15 years costs ${m2(HEP)} a month and ${m2(HEI)} of interest. The calculator puts it next to your HELOC with the same amount and fees.</p>

        <h2>Related calculators</h2>
        <p>To replace your mortgage with a bigger one, use the <a href="/cash-out-refinance-calculator/">cash-out refinance calculator</a>; to pay a mortgage off early, the <a href="/mortgage-payoff-calculator/">mortgage payoff calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>The feature set was checked against the HELOC calculators of calculator.net and Omnicalculator (opened 27 December 2026).</li>
          <li>The 80% to 85% loan-to-value limit, the $1 million cap and the 43% debt-to-income rule of thumb come from those pages and lender guides; they differ by lender and are not rules.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice. Your agreement sets the real rate, fees, caps and payment rules.</small></p>`;

  const body = `<body class="${PG.body}">
<div class="wrap">

${hdr}

  <section class="hero">
    <div class="eyebrow">${PG.eyebrow}</div>
    <h1>${PG.name}</h1>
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
    <span class="mbar-lab" id="hcMLab">Draw period payment</span>
    <div class="mbar-vals"><b id="hcMVal">—</b></div>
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

    <h2 id="hcFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initHelocCalc();</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + PG.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(PG.slug, 'written; title', PG.title.length, 'desc', PG.desc.length);
}
build();

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
const prev = { slug: 'solo-401k-calculator', menu: 'Solo 401(k)', name: 'Solo 401\\(k\\) Calculator', llms: 'Solo 401\\(k\\) Calculator', plain: 'Solo 401(k) Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="18" rx="3" stroke="#37503F" stroke-width="2"/><path d="M5 13h22M10 20h5" stroke="#B5761F" stroke-width="2" stroke-linecap="round"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — ' + PG.li + '</span></li>\n');
    return h;
  });
}
