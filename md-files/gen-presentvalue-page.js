const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /present-value-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.prvEngine.
   Research: md-files/calcthis-presentvalue-research.md. Run: node md-files/gen-presentvalue-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/prv-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* PRV-ENGINE:START */'), blk.indexOf('/* PRV-ENGINE:END */')));
const E = CalcThis.prvEngine;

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

/* ---------- numbers ---------- */
const lump = (fv, rate, yrs) => E.pv({ fv, rate, years: yrs, comp: 'annual' });
const ann = (extra) => E.pv(Object.assign({ pmt: 500, freq: 'annual', rate: 0.06, years: 10, comp: 'annual' }, extra || {}));
const L10 = lump(10000, 0.06, 10), W5 = lump(1000, 0.10, 5);
const A_END = ann(), A_DUE = ann({ begin: true }), A_GROW = ann({ grow: 0.03 });
const PERP = E.pv({ pmt: 2000, freq: 'annual', rate: 0.05, forever: true, comp: 'annual' });
const PERPG = E.pv({ pmt: 2000, freq: 'annual', rate: 0.05, grow: 0.02, forever: true, comp: 'annual' });
const MIX = E.pv({ fv: 10000, pmt: 500, freq: 'annual', rate: 0.06, years: 10, comp: 'annual' });
const INF = lump(10000, 0.03, 10);
const SOL = { freq: 'monthly', pmt: 1000, years: 10, comp: 'annual' };
const PAYS5 = E.pv(Object.assign({ rate: 0.05 }, SOL)), PAYS8 = E.pv(Object.assign({ rate: 0.08 }, SOL));
const BE = E.solveRate(Object.assign({}, SOL), 100000).rate;
const NEEDFV = E.solveFV({ rate: 0.06, years: 10, comp: 'annual' }, 8000);
const T_TO_HALF = E.solveYears({ fv: 10000, rate: 0.06, comp: 'annual', freq: 'none' }, 5000);
if (!isFinite(BE) || !(PERP > 39999)) throw new Error('example numbers missing');

const LINK = {
  wiki: 'https://en.wikipedia.org/wiki/Present_value',
  npv: 'https://en.wikipedia.org/wiki/Net_present_value'
};
const a = (href, text) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;
const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;

const PG = {
  slug: 'present-value-calculator', name: 'Present Value Calculator', menu: 'Present Value', body: 'p-bmr p-cc p-prv',
  title: 'Present Value Calculator: What Future Money Is Worth',
  desc: 'Present value calculator: what a future amount or stream of payments is worth today, with growing payments, perpetuities, inflation and a lump sum comparison.',
  eyebrow: 'Discount future money to today',
  lead: `Type the amount you will receive, the discount rate and the time to see what it is worth today. ${m0(10000)} received in 10 years is worth <strong>${m2(L10)}</strong> today at 6% a year. Add payments, a yearly rise, or a lump sum offer to compare.`,
  schema: 'Free present value calculator: the value today of a future amount or a stream of payments, growing payments, perpetuities, payments at the start or end of each period, any compounding, inflation, solving for the future amount, payment, rate or time, and a comparison of a lump sum with payments.',
  llms: 'Free present value calculator: what a future amount or stream of payments is worth today, perpetuities, growing payments, inflation, solving for any one value and a lump sum versus payments comparison.',
  card: 'What a future amount or a stream of payments is worth today.',
  li: 'what a future amount or stream of payments is worth today',
  faqs: [
    ['How do you calculate present value?', 'Divide the future amount by (1 + the rate) for every year it has to wait: PV = FV ÷ (1 + r)^n. For ' + m0(1000) + ' received in 5 years at 10% a year that is ' + m2(W5) + '. A stream of payments is the sum of each payment treated the same way.'],
    ['What is a good discount rate?', 'Use the return you could earn on a similar safe or risky choice instead, or the rate of interest you pay on debt you could clear. A higher rate makes later money worth less today. The calculator shows the effect: ' + m0(10000) + ' in 10 years is worth ' + m2(L10) + ' at 6% and ' + m2(lump(10000, 0.10, 10)) + ' at 10%.'],
    ['What is the present value of an annuity?', 'The sum of every payment discounted to today. Payments of ' + m0(500) + ' a year for 10 years at 6% are worth ' + m2(A_END) + ' when they come at the end of each year and ' + m2(A_DUE) + ' when they come at the start, because each payment arrives a year sooner.'],
    ['How do I find the present value of payments that never end?', 'Choose Forever under Go advanced. A payment of ' + m0(2000) + ' a year at 5% is worth ' + m0(PERP) + ' (payment ÷ rate). If the payment rises 2% a year the value is ' + m0(PERPG) + ', which needs a rate above the yearly rise.'],
    ['Should I take a lump sum or payments?', 'Compare the lump sum with the value today of the payments at the rate you could earn. ' + m0(100000) + ' now against ' + m0(1000) + ' a month for 10 years: the payments are worth ' + m2(PAYS5) + ' at 5% and ' + m2(PAYS8) + ' at 8%, and the two are equal at about ' + (BE * 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + '%. Above that rate the lump sum is worth more.'],
    ['What is the difference between present value and net present value?', 'Present value discounts money you will receive. Net present value adds the cost of getting it: it is the present value of all the inflows minus the money you put in. Use the <a href="/net-present-value-calculator/">net present value calculator</a> for a project with an up-front cost and uneven cash flows.'],
    ['How does inflation change present value?', 'Inflation lowers what money buys. Type the yearly price rise under Go advanced to see the same amount valued at that rate alone: ' + m0(10000) + ' in 10 years at 3% inflation buys what ' + m2(INF) + ' buys today.'],
    ['How do I find the amount I need in the future?', 'Choose Future amount in the “What do you want to find?” box and type the value you want today. To have it worth ' + m0(8000) + ' today at 6% over 10 years you would need ' + m2(NEEDFV) + ' at the end.'],
    ['How long until money is worth half?', 'Choose Time. At 6% a year ' + m0(10000) + ' received in the future is worth ' + m0(5000) + ' today if it arrives in about ' + (Math.round(T_TO_HALF * 100) / 100) + ' years.']
  ],
  pills: [['/future-value-calculator/', 'Future Value Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/net-present-value-calculator/', 'Net Present Value Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
};

const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const sel = (id, label, opts, def, noteId) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${def}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts.find((o) => o[0] === def)[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o) => `<button type="button" class="csel-opt${o[0] === def ? ' on' : ''}" role="option" aria-selected="${o[0] === def}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>${noteId ? note(noteId) : ''}`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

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

  const curSel = `<div class="csel sl-cur" id="prvCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your amounts</h2>${curSel}</div>
        ${sel('prvFind', 'What do you want to find?', [['pv', 'Present value'], ['fv', 'Future amount'], ['pmt', 'Payment'], ['rate', 'Discount rate'], ['n', 'Time']], 'pv', 'prvFindNote')}
        <div id="prvPVw">${tf('prvPV', 'Value today', '$', 'e.g. 8,000', 'prvPVNote')}</div>
        <div id="prvFVw">${tf('prvFV', 'Amount you will receive', '$', 'e.g. 10,000', 'prvFVNote')}</div>
        <div id="prvRatew">${tf('prvRate', 'Discount rate a year', '%', 'e.g. 6', 'prvRateNote')}</div>
        <div id="prvTw">${tf('prvT', 'Time until you receive it', '', 'e.g. 10', 'prvTNote')}
        ${sel('prvTU', 'Time in', [['years', 'Years'], ['months', 'Months'], ['days', 'Days']], 'years')}</div>
        <div id="prvPmtw">${tf('prvPmt', 'Payment each time (optional)', '$', 'e.g. 500', 'prvPmtNote')}</div>
        ${sel('prvPF', 'How often does the payment come?', [['annual', 'Every year'], ['quarterly', 'Every quarter'], ['monthly', 'Every month'], ['biweekly', 'Every 2 weeks'], ['weekly', 'Every week'], ['none', 'No payments']], 'annual')}
        ${mkSeg('prvWhen', 'Payments come at the', [['end', 'End of each period'], ['start', 'Start of each period']], 'end')}
        <div class="res-hint" id="prvHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="prvAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('More options')}
          ${sel('prvComp', 'Discount rate is added', [['annual', 'Once a year'], ['semi', 'Twice a year'], ['quarterly', 'Quarterly'], ['monthly', 'Monthly'], ['weekly', 'Weekly'], ['daily', 'Daily'], ['cont', 'Continuously']], 'annual')}
          ${mkSeg('prvForever', 'How long do the payments last?', [['fixed', 'For the time above'], ['forever', 'Forever']], 'fixed')}
          ${tf('prvGrow', 'Payment rises each year (optional)', '%', 'e.g. 3', 'prvGrowNote')}
          ${tf('prvInfl', 'Inflation a year (optional)', '%', 'e.g. 2.5', 'prvInflNote')}
          ${tf('prvLump', 'Lump sum offered today instead (optional)', '$', 'e.g. 8,000', 'prvLumpNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="prvClear" type="button">Clear fields</button>
          <button class="advbtn" id="prvAdvBtn" type="button">
            <span id="prvAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="prvEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="prvLab">Present value</div>
          <div class="res-big"><span id="prvBig">—</span></div>
          <div class="res-sub" id="prvSub">Type the discount rate, the time and the amount you will receive.</div>
        </div>
        <div id="prvBody" style="display:none">
          <p class="res-tip adv-tip" id="prvTip"></p>
${sec('prvChartWrap', 'What each year\'s money is worth today', '            <div id="prvChart"></div>\n            <p class="cb-note" id="prvChartKey" style="display:none"></p>')}
${sec('prvCmpWrap', 'Lump sum or payments', tb('prvCmpT', 'prvCmpNote'))}
${sec('prvNumWrap', 'The numbers', tb('prvNumT'))}
${sec('prvYearWrap', 'Year by year', tb('prvYearT', 'prvYearKey') + '\n            <p class="prv-ex" id="prvEveryW" style="display:none"><button class="linkbtn" id="prvEvery" type="button">Show every payment</button></p>\n' + tb('prvPayT', 'prvPayKey'))}
          <div class="cc-tools prv-tools" id="prvTools"><button class="linkbtn" type="button" data-copy="prvCopyTxt">Copy result</button></div>
          <div id="prvCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="prvHowH">How it is worked out</p>
          <ol class="prv-steps" id="prvHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the present value calculator</h2>
        <p>Pick what you want to find. For the <strong>present value</strong>, type the discount rate, the time and the amount you will receive at the end, a payment that comes at regular times, or both. To find the future amount, payment, rate or time instead, type the value you want today and the other boxes.</p>
        <p><strong>Go advanced</strong> adds how often the rate is compounded, payments that last forever, a yearly rise in the payment, inflation, and a lump sum offered today so you can see which is worth more.</p>

        <h2 id="prvFormula">How present value is calculated</h2>
        <div class="formula">
          present value = future amount ÷ (1 + rate)<sup>years</sup>
          <small>a stream of payments = the sum of every payment treated the same way</small>
        </div>
        <p>The rate is the yearly return you could earn instead. The ${a(LINK.wiki, 'standard compound interest model')} divides by one factor per period; this calculator turns the yearly rate you type into the effective yearly rate for the compounding you pick, then into the rate for each payment period.</p>

        <h2 id="prvExample">Worked example: ${m0(10000)} received later at 6% a year</h2>
        ${table(['Wait', 'Worth today', 'Lost to waiting'], [1, 5, 10, 20, 30].map((y) => row(y + (y === 1 ? ' year' : ' years'), m2(lump(10000, 0.06, y)), m2(10000 - lump(10000, 0.06, y)))))}
        <p>The same formula gives ${m2(W5)} for ${m0(1000)} in 5 years at 10%, the example used in the ${a(LINK.wiki, 'Wikipedia article')}. The longer the wait and the higher the rate, the less the money is worth today.</p>

        <h2 id="prvWays">Amounts, payments and perpetuities</h2>
        <ul>
          <li><strong>One amount.</strong> ${m0(10000)} in 10 years at 6%: ${m2(L10)}.</li>
          <li><strong>Payments at the end of each year.</strong> ${m0(500)} a year for 10 years: ${m2(A_END)}.</li>
          <li><strong>Payments at the start of each year.</strong> The same payments arrive a year sooner: ${m2(A_DUE)}, which is ${m2(A_END)} × 1.06.</li>
          <li><strong>Payments that rise.</strong> If the ${m0(500)} rises 3% a year the value is ${m2(A_GROW)}.</li>
          <li><strong>Amount plus payments.</strong> ${m0(10000)} at the end plus ${m0(500)} a year: ${m2(MIX)}.</li>
          <li><strong>Payments for ever.</strong> ${m0(2000)} a year at 5%: ${m0(PERP)}; rising 2% a year: ${m0(PERPG)}.</li>
        </ul>`;
  const right = `
        <h2 id="prvLumpH">Lump sum or payments</h2>
        <p>A settlement, a lottery prize or a pension often offers a lump sum or a stream of payments. Type the lump sum under Go advanced and the calculator values the payments at your discount rate and shows which is worth more today, and the rate where the two are equal. For ${m0(100000)} now against ${m0(1000)} a month for 10 years (${m0(120000)} in all), the payments are worth ${m2(PAYS5)} at 5% and ${m2(PAYS8)} at 8%; the two are equal at about ${(BE * 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')}% a year. If you could earn more than that, take the lump sum.</p>

        <h2 id="prvRateH">Choosing the discount rate</h2>
        <p>There is no single right rate. People use the return on a safe investment they could make instead, the cost of money they have borrowed, or a higher rate to cover risk that the money never arrives. Try two or three rates: the answer changes with the rate, so the range matters more than one figure.</p>

        <h2 id="prvInflH">Inflation</h2>
        <p>Inflation is a reason to discount. If prices rise 3% a year, ${m0(10000)} in 10 years buys what ${m2(INF)} buys today. Type the inflation rate under Go advanced to see the same money valued at inflation alone, and the real discount rate, which is the discount rate after inflation.</p>

        <h2 id="prvNpvH">Present value and net present value</h2>
        <p>Present value is the value today of money you will receive. ${a(LINK.npv, 'Net present value')} subtracts what you pay to get it, so it tells you whether a project or investment is worth doing. Use the <a href="/net-present-value-calculator/">net present value calculator</a> for a list of cash flows, and the <a href="/future-value-calculator/">future value calculator</a> for the other direction.</p>

        <h2>Related tools</h2>
        <p>Savings that grow over time: the <a href="/compound-interest-calculator/">compound interest calculator</a>. The rate that turns a start value into an end value: the <a href="/cagr-calculator/">CAGR calculator</a>. Debt: the <a href="/loan-calculator/">loan calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.wiki, 'Wikipedia: Present value')}: the lump sum formula and the ${m0(1000)} in 5 years at 10% example (${m2(W5)}), annuity immediate and due, and perpetuities (read 26 December 2026).</li>
          <li>The feature set was checked against the present value calculators of calculator.net and Omnicalculator.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice.</small></p>`;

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
    <span class="mbar-lab" id="prvMLab">Present value</span>
    <div class="mbar-vals"><b id="prvMVal">—</b></div>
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

    <h2 id="prvFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initPresentValueCalc();</script>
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
const prev = { slug: 'mortgage-payoff-calculator', menu: 'Mortgage Payoff', name: 'Mortgage Payoff Calculator', llms: 'Mortgage Payoff Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('build.js', (s2) => s2.includes("id !== 'prvCur'") ? s2 : s2.replace("id !== 'mpCur')", "id !== 'mpCur' && id !== 'prvCur' && id !== 'npvCur')"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" stroke="#37503F" stroke-width="2"/><path d="M16 9v7l5 3" stroke="#B5761F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
