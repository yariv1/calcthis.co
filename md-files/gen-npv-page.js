const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /net-present-value-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.npvEngine.
   Research: md-files/calcthis-presentvalue-research.md. Run: node md-files/gen-npv-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/npv-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* NPV-ENGINE:START */'), blk.indexOf('/* NPV-ENGINE:END */')));
const E = CalcThis.npvEngine;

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

const a = (href, text) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;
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
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const fl = (cost, flows) => [-cost].concat(flows);
const NV = (c, r, sh) => E.npv(c, E.rp(r, 1), sh || 0);
const EX = fl(5000, [1300, 1300, 1300, 1300, 1300]), EXV = NV(EX, 0.10);
const EXI = E.irrs(EX, 0)[0], EXPB = E.payback(EX, 0, 0, false), EXDP = E.payback(EX, 0, E.rp(0.10, 1), true), EXPI = E.pi(EX, 0, E.rp(0.10, 1));
const EX6 = NV(EX, 0.06), EX9 = NV(EX, 0.09);
const BIG = fl(100000, [30000, 35000, 40000, 45000, 50000]), BIGV = NV(BIG, 0.12), BIGI = E.irrs(BIG, 0)[0], BIGPB = E.payback(BIG, 0, 0, false), BIGDP = E.payback(BIG, 0, E.rp(0.12, 1), true);
const MUL = [-10, 21, -11], MULR = E.irrs(MUL, 0);
const MID = NV(EX, 0.10, -0.5), STA = NV(EX, 0.10, -1);
const QEX = E.npv(EX, E.rp(0.10, 4), 0);
const MIR = E.mirr(EX, 0, 0.10, 0.10);
if (!(EXV < 0) || MULR.length !== 2) throw new Error('example numbers missing');
const f2n = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';
const yrs = (x) => (Math.round(x * 100) / 100) + ' years';

const LINK = {
  wiki: 'https://en.wikipedia.org/wiki/Net_present_value',
  irr: 'https://en.wikipedia.org/wiki/Internal_rate_of_return'
};

const PG = {
  slug: 'net-present-value-calculator', name: 'Net Present Value Calculator', menu: 'Net Present Value', body: 'p-bmr p-cc p-npv',
  title: 'Net Present Value (NPV) Calculator with IRR and Payback',
  desc: 'Net present value calculator: type the cost and the cash flows to see NPV, IRR, payback and a chart of NPV at every discount rate. Worth doing or not?',
  eyebrow: 'Is the project worth doing?',
  lead: `Type what you pay today, the cash flows that follow and the discount rate. Paying ${m0(5000)} to receive ${m0(1300)} a year for 5 years at 10% a year gives a net present value of <strong>${f2n(EXV)}</strong>: not worth doing at that rate. The calculator also gives the IRR, payback time and a chart of NPV at every rate.`,
  schema: 'Free net present value (NPV) calculator: the net present value of a cost and any number of cash flows by year, quarter or month, internal rate of return including projects with more than one IRR, modified IRR, payback and discounted payback, profitability index, NPV at other discount rates and a chart of NPV against the discount rate.',
  llms: 'Free net present value calculator: NPV, IRR, modified IRR, payback, discounted payback, profitability index and a chart of NPV against the discount rate for a cost and any list of cash flows.',
  card: 'NPV, IRR and payback for a cost and a list of cash flows.',
  li: 'net present value, IRR and payback of a project',
  faqs: [
    ['How do you calculate net present value?', 'Divide each cash flow by (1 + the discount rate) for every period it has to wait, then add them up, counting the cost today as a negative. For a cost of ' + m0(5000) + ' and ' + m0(1300) + ' a year for 5 years at 10% a year the money coming in is worth ' + m2(EXV + 5000) + ' today, so the NPV is ' + f2n(EXV) + '.'],
    ['What does a positive or negative NPV mean?', 'A positive NPV means the cash flows are worth more today than the project costs at your discount rate, so it earns more than that rate. A negative NPV means it earns less. The same project is ' + f2n(EX6) + ' at 6% and ' + f2n(EXV) + ' at 10%: a lower discount rate makes later money worth more.'],
    ['What discount rate should I use for NPV?', 'Use the return you could earn on something else of similar risk, or the cost of the money you use. Try two or three rates: the NPV table and the chart show how the answer changes, and the IRR is the rate where the NPV is exactly zero.'],
    ['What is the difference between NPV and IRR?', 'NPV is an amount of money at a rate you choose. The IRR is the rate at which the NPV is zero (' + pc(EXI) + ' a year for the example). If the IRR is above your discount rate the NPV is positive. The IRR can mislead when the cash flows change sign more than once.'],
    ['Can a project have more than one IRR?', 'Yes. Cash flows of ' + MUL.map(f2n).join(', ').replace(/\.00/g, '') + ' (money out, in, then out again) have two IRRs: ' + MULR.map((x) => pc(x)).join(' and ') + ', the example given on ' + 'Wikipedia. The calculator lists every rate it finds and warns you; in that case trust the NPV, not the IRR.'],
    ['What is payback and discounted payback?', 'Payback is how long until the money in covers the cost, ignoring the rate: ' + yrs(EXPB) + ' for the example. Discounted payback does the same with each flow worth today, so it is longer: ' + (EXDP === null ? 'the example never pays back at 10%' : yrs(EXDP)) + '.'],
    ['What is the profitability index?', 'The value today of the money coming in divided by the value today of the money going out. Above 1 means a positive NPV. The example gives ' + (Math.round(EXPI * 1000) / 1000) + '.'],
    ['What if the cash flows come every quarter or month?', 'Pick Quarters or Months in Go advanced. The yearly rate you type is turned into the equivalent rate for each period and the same formulas are used. At 10% a year the example with quarterly flows is ' + f2n(QEX) + '.'],
    ['What is the difference between NPV and present value?', 'Present value is what money you will receive is worth today. Net present value also subtracts what you pay to get it. Use the <a href="/present-value-calculator/">present value calculator</a> for one amount or a regular payment, and this page for a project with a cost and uneven cash flows.']
  ],
  pills: [['/present-value-calculator/', 'Present Value Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/cagr-calculator/', 'CAGR Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
};

const rowF = (k) => `<div class="fld" id="npvCw${k}"><label class="lab" for="npvC${k}"><span class="npv-rl">Year ${k} cash flow</span> <span class="unit">$</span></label><div class="inp"><input id="npvC${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 1,300"></div></div>`;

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

  const curSel = `<div class="csel sl-cur" id="npvCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your project</h2>${curSel}</div>
        ${tf('npvRate', 'Discount rate a year', '%', 'e.g. 10', 'npvRateNote')}
        ${tf('npvC0', 'Cost today (initial investment)', '$', 'e.g. 5,000', 'npvC0Note')}
        <div id="npvRows">${[1, 2, 3, 4, 5].map(rowF).join('')}</div>
        ${note('npvRowsNote')}
        <div class="add-row split" style="margin-top:0;margin-bottom:15px">
          <button class="linkbtn" id="npvAdd" type="button">Add a year</button>
          <button class="linkbtn" id="npvDel" type="button">Remove last year</button>
        </div>
        <div class="res-hint" id="npvHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="npvAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('More options')}
          ${sel('npvPU', 'Each cash flow is for a', [['years', 'Year'], ['quarters', 'Quarter'], ['months', 'Month']], 'years')}
          ${sel('npvTim', 'Cash flows arrive', [['end', 'At the end of each period'], ['mid', 'In the middle of each period'], ['start', 'At the start of each period']], 'end')}
          ${tf('npvFin', 'Borrowing rate for money out (optional)', '%', 'e.g. 8', 'npvFinNote')}
          ${tf('npvRein', 'Reinvestment rate for money in (optional)', '%', 'e.g. 8', 'npvReinNote')}
          <div class="fld"><label class="lab" for="npvPaste">Paste a column of cash flows (optional)</label><textarea class="ci-ta" id="npvPaste" placeholder="e.g. -5000&#10;1300&#10;1300&#10;or paste a column from Excel" aria-label="Paste cash flows" spellcheck="false"></textarea></div>
          ${note('npvPasteNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="npvClear" type="button">Clear fields</button>
          <button class="advbtn" id="npvAdvBtn" type="button">
            <span id="npvAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="npvEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="npvLab">Net present value</div>
          <div class="res-big"><span id="npvBig">—</span></div>
          <div class="res-sub" id="npvSub">Type the discount rate, the cost today and the first cash flow.</div>
        </div>
        <div id="npvBody" style="display:none">
          <p class="res-tip adv-tip" id="npvTip"></p>
${sec('npvChartWrap', 'Net present value at every discount rate', '            <div id="npvChart"></div>\n            <p class="cb-note" id="npvChartKey" style="display:none"></p>')}
${sec('npvChart2Wrap', 'When does it pay back?', '            <div id="npvChart2"></div>\n            <p class="cb-note" id="npvChart2Key" style="display:none"></p>')}
${sec('npvNumWrap', 'The numbers', tb('npvNumT'))}
${sec('npvSensWrap', 'At other discount rates', tb('npvSensT'))}
${sec('npvFlowWrap', 'Period by period', tb('npvFlowT', 'npvFlowKey'))}
          <div class="cc-tools prv-tools" id="npvTools"><button class="linkbtn" type="button" data-copy="npvCopyTxt">Copy result</button></div>
          <div id="npvCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="npvHowH">How it is worked out</p>
          <ol class="prv-steps" id="npvHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the net present value calculator</h2>
        <p>Type the discount rate, what you pay today and the cash flow for the first year. Add a box for every later year with <strong>Add a year</strong>: money you receive is positive and money you pay out is negative. You get the NPV, the IRR, how long until it pays back and a chart of the NPV at every rate.</p>
        <p><strong>Go advanced</strong> lets you use quarters or months, count each cash flow from the middle or start of its period, set the borrowing and reinvestment rates for the modified IRR, and paste a column of cash flows from a spreadsheet.</p>

        <h2 id="npvFormula">How net present value is calculated</h2>
        <div class="formula">
          NPV = cash flow<sub>0</sub> + cash flow<sub>1</sub> ÷ (1 + rate) + cash flow<sub>2</sub> ÷ (1 + rate)<sup>2</sup> + …
          <small>the cost today is a negative cash flow at time 0</small>
        </div>
        <p>Each cash flow is divided by one factor of (1 + rate) for every period it has to wait, as in the ${a(LINK.wiki, 'standard NPV formula')}, and the results are added. A positive total means the project is worth doing at that rate.</p>

        <h2 id="npvExample">Worked example: ${m0(5000)} for ${m0(1300)} a year at 10%</h2>
        ${table(['Year', 'Cash flow', 'Discount factor', 'Worth today'], EX.map((v, j) => { const df = 1 / Math.pow(1.1, j); return row(j === 0 ? 'Today' : String(j), f2n(v), df.toFixed(4), f2n(v * df)); }))}
        <p>The cash flows are worth ${m2(EXV + 5000)} today against a cost of ${m0(5000)}, so the NPV is ${f2n(EXV)}. The project earns ${pc(EXI)} a year, a little under the 10% asked for, so it falls just short.</p>

        <h2 id="npvRates">The same project at other rates</h2>
        ${table(['Discount rate', 'NPV', 'Verdict'], [0.06, 0.09, 0.10, 0.12].map((r) => { const v = NV(EX, r); return row(pc(r), f2n(v), v > 0.005 ? 'Worth doing' : 'Not worth doing'); }))}
        <p>The NPV falls as the rate rises and crosses zero at the IRR, ${pc(EXI)}. The chart above the numbers draws this line for your own cash flows.</p>`;
  const right = `
        <h2 id="npvIrrH">NPV and IRR</h2>
        <p>The ${a(LINK.irr, 'internal rate of return')} is the discount rate at which the NPV is zero. If it is above the rate you ask for, the NPV is positive. When the cash flows change sign more than once there can be several IRRs: ${MUL.map(f2n).join(', ').replace(/\.00/g, '')} has two, ${MULR.map((x) => pc(x)).join(' and ')}. The calculator lists every IRR it finds and says so when there is more than one; then rely on the NPV.</p>

        <h2 id="npvPbH">Payback, discounted payback and profitability index</h2>
        <p>Payback is the time until the money in covers the cost. Discounted payback does the same with every cash flow worth today, so it is longer. For ${m0(100000)} paying ${m0(30000)}, ${m0(35000)}, ${m0(40000)}, ${m0(45000)} and ${m0(50000)} over 5 years at 12% a year the NPV is ${f2n(BIGV)}, the IRR ${pc(BIGI)}, payback ${yrs(BIGPB)} and discounted payback ${BIGDP === null ? 'not within 5 years' : yrs(BIGDP)}. The profitability index is the value today of the money in divided by the value today of the money out; above 1 means a positive NPV.</p>

        <h2 id="npvTimingH">When in the period the money arrives</h2>
        <p>The usual convention puts each cash flow at the end of its period. If the money arrives evenly through the year, counting from the middle of the period is closer: the example becomes ${f2n(MID)} instead of ${f2n(EXV)}, and ${f2n(STA)} if every flow arrives at the start of its period. Choose it under Go advanced.</p>

        <h2 id="npvRateH">Choosing the discount rate</h2>
        <p>Use the return you could earn on a choice of similar risk, or the cost of the money you use. A higher rate for a riskier project is common. Look at the table of other rates: if the answer flips between 8% and 12% the decision depends on the rate.</p>

        <h2>Present value and net present value</h2>
        <p>Present value is what money you will receive is worth today; net present value also subtracts what you pay. For one amount or a regular payment use the <a href="/present-value-calculator/">present value calculator</a>. To see what a sum grows to, use the <a href="/future-value-calculator/">future value calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.wiki, 'Wikipedia: Net present value')}: the formula, the cost as the cash flow at time 0, the profitability index and mid-period discounting (read 26 December 2026).</li>
          <li>${a(LINK.irr, 'Wikipedia: Internal rate of return')}: IRR as the rate that makes NPV zero, projects with more than one IRR and the modified IRR (read 26 December 2026).</li>
          <li>The feature set was checked against the net present value calculators of Omnicalculator, Inch Calculator and Gigacalculator.</li>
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
    <span class="mbar-lab" id="npvMLab">Net present value</span>
    <div class="mbar-vals"><b id="npvMVal">—</b></div>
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

    <h2 id="npvFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initNetPvCalc();</script>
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
const prev = { slug: 'present-value-calculator', menu: 'Present Value', name: 'Present Value Calculator', llms: 'Present Value Calculator' };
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
