const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /california-tax-bracket-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.cabEngine.
   Run: node md-files/gen-cabr-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['CABR-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));
const E = CalcThis.cabEngine;
const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const d2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pf = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
const C = (kind, amt, st, yr, extra) => E.calc(Object.assign({ kind, amt, st, yr: yr || '2026', itemized: null, deps: 0, credits: true }, extra || {}));
const s85 = C('gross', 85000, 'single'), s85b = C('gross', 85000, 'single', '2026', { credits: false }), j150 = C('gross', 150000, 'joint'), t12 = C('taxable', 1200000, 'single'), s85y25 = C('gross', 85000, 'single', '2025');
const s200 = C('gross', 200000, 'single'), s60 = C('gross', 60000, 'single');
const extra1000 = C('gross', 86000, 'single').total - s85.total;
const bk = E.tax(1e12, 'single', '2026').rows;
const SRC = `<h2>Sources</h2>
        <ul>
          <li>California Franchise Tax Board, “2026 California Tax Rate Schedules” (Schedules X, Y and Z), read 2026-12-26: the nine rates from 1% to 12.3% and the bracket tops for each filing status.</li>
          <li>California Franchise Tax Board, Tax News October 2026: the 2026 standard deduction and exemption credit amounts. The 2025 Form 540 booklet gives the 2025 figures and the exemption-credit limit for high incomes.</li>
          <li>The feature set was checked against the California tax calculators of SmartAsset, TaxBracketCalc.com and brackets.tax, opened on 2026-12-26.</li>
        </ul>
        <p><small>Taxable income of $100,000 or less is taxed from a printed tax table that differs from the schedule by a few dollars. This is an estimate for planning, not tax advice. It leaves out credits and adjustments other than the exemption credits.</small></p>`;

const PG = {
  slug: 'california-tax-bracket-calculator', name: 'California Tax Bracket Calculator', menu: 'California Tax Bracket', body: 'p-bmr p-cc p-cab',
  title: 'California Tax Bracket Calculator 2026: Rate by Income',
  desc: 'California tax bracket calculator: your bracket, tax at each rate, marginal and effective rate, and room left before the next rate. 2026 and 2025. Free.',
  h1: 'California Tax Bracket Calculator', eyebrow: 'Your bracket · tax at each rate · marginal and effective rate',
  lead: `Type your <strong>income</strong> or <strong>taxable income</strong> to see which California bracket you are in and how much is taxed at each rate. For ${d0(85000)} of pay, single, in 2026, the tax is <strong>${d0(s85.total)}</strong>: an effective rate of ${pf(s85.eff)}, while your last dollar is taxed at ${pf(s85.marg)}.`,
  schema: 'Free California tax bracket calculator for 2026 and 2025: the bracket you are in, tax at every rate, marginal and effective rate, room left before the next bracket, what a raise really nets, all four filing statuses and both years side by side.',
  llms: 'Free California tax bracket calculator: your bracket, tax at each of the nine rates, marginal and effective rate, room left, the tax on a raise, all filing statuses, 2026 and 2025.',
  card: 'Which California tax bracket you are in, the tax at each rate and what a raise really nets.',
  faqs: [
    ['What are the California tax brackets for 2026?', 'There are nine rates: 1%, 2%, 4%, 6%, 8%, 9.3%, 10.3%, 11.3% and 12.3%. For a single filer the 9.3% bracket runs from ' + d0(bk[5].lo) + ' to ' + d0(bk[5].hi) + ' of taxable income and 12.3% starts at ' + d0(bk[8].lo) + '. The calculator shows all nine for your filing status.'],
    ['What is the difference between the marginal and the effective rate?', 'The marginal rate is the rate on your last dollar, the bracket you are in. The effective rate is your whole tax divided by your income. On ' + d0(85000) + ' of pay, single, in 2026 the marginal rate is ' + pf(s85.marg) + ' and the effective rate is ' + pf(s85.eff) + '.'],
    ['Is all my income taxed at my bracket rate?', 'No. Each bracket applies only to the slice of income inside it. A single filer with ' + d0(s85.ts) + ' of taxable income pays 1% on the first ' + d0(bk[0].hi) + ', 2% on the next slice and so on, up to ' + pf(s85.marg) + ' only on the part above ' + d0(bk[4].hi) + '.'],
    ['How much does a raise really add in tax?', 'Only the extra pay is taxed at the higher rate. Adding ' + d0(1000) + ' to ' + d0(85000) + ' of pay for a single filer adds ' + d0(extra1000) + ' of California tax. The table “If you earn more” shows five amounts for your own income.'],
    ['Do I use gross pay or taxable income?', 'Pick Gross pay and the calculator takes the standard deduction (' + d0(E.D['2026'].std.single) + ' for a single filer in 2026) first. Pick Taxable income if you already have the figure from Form 540, line 19, and it is taxed as typed.'],
    ['What is the mental health services tax?', 'It is an extra 1% on taxable income above $1,000,000, so the top marginal rate is 13.3%. On ' + d0(1200000) + ' of taxable income, single, it adds ' + d0(t12.mh) + ' to the ' + d0(t12.bracketTax) + ' from the brackets.'],
    ['What are the exemption credits?', 'California takes a credit off the tax instead of an exemption off income: ' + d0(E.D['2026'].pex) + ' per person in 2026, so two for a joint return, plus ' + d0(E.D['2026'].dep) + ' per dependent. They are on by default and can be left out under Go advanced.'],
    ['How do the brackets differ for married couples?', 'Joint brackets are about twice as wide as single ones. On ' + d0(150000) + ' of pay, married filing jointly, the tax is ' + d0(j150.total) + ' and the marginal rate is ' + pf(j150.marg) + '. The table of filing statuses shows all four for your income.'],
    ['Did the California brackets change from 2025 to 2026?', 'Yes, they are adjusted for inflation each year. The same ' + d0(85000) + ' of pay, single, is taxed ' + d0(s85y25.total) + ' in 2025 and ' + d0(s85.total) + ' in 2026. The year table in the calculator shows the gap for your income.'],
    ['Is this the same as my full California tax return?', 'No. This page shows how your income runs through the brackets. For credits, the federal return, take-home pay and the full Form 540, use the <a href="/income-tax-calculator/california/">California income tax calculator</a>.']
  ],
  pills: [['/income-tax-calculator/california/', 'California Income Tax Calculator', '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>'], ['/paycheck-calculator/california/', 'California Paycheck Calculator', '<path d="M3 7h18v10H3zM12 9.5v5M9.5 12h5"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M5 4h14v16H5zM8 8h8M8 12h8"/>'], ['/raise-calculator/', 'Raise Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>']]
};

const tf = (id, label, unit, ph, noteId, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? `<span id="${labId}">${label}</span>` : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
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
        <div class="sl-head"><h2 class="card-h2">Your California income</h2></div>
        ${mkSeg('cabKind', 'I know my', [['gross', 'Gross pay'], ['taxable', 'Taxable income']], 'gross')}
        ${note('cabKindNote')}
        ${tf('cabAmt', 'Income for the year', '$', 'e.g. 85,000', 'cabAmtNote', 'cabAmtLab')}
        ${csel('cabStatus', 'Filing status', [['single', 'Single'], ['joint', 'Married filing jointly'], ['sep', 'Married filing separately'], ['head', 'Head of household']])}
        ${note('cabStatusNote')}
        ${mkSeg('cabYear', 'Tax year', [['2026', '2026'], ['2025', '2025']], '2026')}
        ${note('cabYearNote')}
        <div class="res-hint" id="cabHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="cabAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Deductions and credits')}
          <div id="cabDedW">
          ${mkSeg('cabDed', 'Deduction', [['std', 'Standard'], ['item', 'Itemized']], 'std')}
          ${note('cabDedNote')}
          ${tf('cabItem', 'Itemized deductions', '$', 'e.g. 14,000', 'cabItemNote')}
          ${tf('cabPre', 'Pre-tax savings (401(k), IRA)', '$', 'e.g. 6,000', 'cabPreNote')}
          </div>
          ${mkSeg('cabCr', 'Exemption credits', [['yes', 'Include'], ['no', 'Leave out']], 'yes')}
          ${note('cabCrNote')}
          ${tf('cabDep', 'Dependents', '', 'e.g. 2', 'cabDepNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cabClear" type="button">Clear fields</button>
          <button class="advbtn" id="cabAdvBtn" type="button">
            <span id="cabAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex" id="cabEx">Try: <button class="linkbtn" type="button" data-ex="gross:85000:single">$85,000 single</button><button class="linkbtn" type="button" data-ex="gross:150000:joint">$150,000 joint</button><button class="linkbtn" type="button" data-ex="taxable:1200000:single">$1.2M taxable</button></p>`;
  const empty = 'Type your income to see the tax by bracket.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cabLab">California income tax, 2026</div>
          <div class="res-big"><span id="cabBig">—</span></div>
          <div class="res-sub" id="cabSub">${empty}</div>
        </div>
        <div id="cabBody" style="display:none">
          <p class="res-tip adv-tip" id="cabTip"></p>
          <p class="bm-h">Where your income lands (rate in % above each bracket)</p>
          <div id="cabLadder"></div>
${sec('cabBrW', 'Tax at each rate', tb('cabBrT'))}
${sec('cabNumW', 'Your numbers', tb('cabNumT'))}
${sec('cabMoreW', 'What a raise or extra income adds', tb('cabMoreT', 'cabMoreKey'))}
${sec('cabStatW', 'All four filing statuses', tb('cabStatT'))}
${sec('cabYearW', '2026 against 2025', tb('cabYearT', 'cabYearKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="cabCopyTxt">Copy result</button></div>
          <div id="cabCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="cabHow"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the California tax bracket calculator</h2>
        <p>Pick <strong>Gross pay</strong> and type your income for the year, or <strong>Taxable income</strong> if you already know the figure from your return. Choose your filing status and the tax year. The result shows the tax, your effective and marginal rate, and a ladder of the nine brackets with your income filled in.</p>
        <p>Below the ladder, the table lists the tax in each bracket, a second table shows what extra income adds, and two more compare all four filing statuses and the two years for your income. Under <strong>Go advanced</strong> you can type itemized deductions, count dependents or leave the exemption credits out.</p>

        <h2 id="cabIdea">Marginal rate against effective rate</h2>
        <p>California taxes each slice of taxable income at its own rate. Only the part of your income above a bracket’s start is taxed at that bracket’s rate, so the rate on your last dollar (the marginal rate) is always higher than the share of your income you pay in total (the effective rate).</p>

        <h2 id="cabExample">Worked example: ${d0(85000)} of pay, single, 2026</h2>
        <table class="dtable">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row(['Income', d0(85000)])}
            ${row(['Standard deduction', '−' + d0(s85.ded)])}
            ${row(['Taxable income', d0(s85.ts)])}
            ${row(['Tax from the brackets', d2(s85.bracketTax)])}
            ${row(['Personal exemption credit', '−' + d2(s85.credit)])}
            ${row(['California income tax', d2(s85.total)])}
            ${row(['Effective rate', pf(s85.eff)])}
            ${row(['Marginal rate', pf(s85.marg)])}
          </tbody>
        </table>
        <p>Without the exemption credit the tax would be ${d2(s85b.total)}. The calculator shows both, because the credit is a separate step.</p>`;
  const right = `
        <h2 id="cabTable">California tax at sample incomes, single, 2026</h2>
        <table class="dtable">
          <thead><tr><th>Income</th><th>Tax</th><th>Effective</th><th>Marginal</th></tr></thead>
          <tbody>
            ${[30000, 60000, 85000, 120000, 200000, 400000].map((a) => { const c = C('gross', a, 'single'); return row([d0(a), d0(c.total), pf(c.eff), pf(c.marg)]); }).join('\n            ')}
          </tbody>
        </table>

        <h2 id="cabTop">The top of the scale</h2>
        <p>Above ${d0(bk[8].lo)} of taxable income a single filer is in the 12.3% bracket, and above $1,000,000 the mental health services tax adds 1 point, for ${pf(t12.marg)}. On ${d0(1200000)} of taxable income that is ${d0(t12.total)} of tax, an effective rate of ${pf(t12.eff)}.</p>

        <h2 id="cabLimits">What this page leaves out</h2>
        <p>It shows the tax on your income through the brackets, with the exemption credits. It does not take other credits, California adjustments to federal income, the high-income limit on itemized deductions, or federal tax. For the full return and take-home pay use the <a href="/income-tax-calculator/california/">California income tax calculator</a> or the <a href="/paycheck-calculator/california/">California paycheck calculator</a>.</p>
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
    <span class="mbar-lab" id="cabMLab">California tax</span>
    <div class="mbar-vals"><b id="cabMVal">—</b></div>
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

    <h2 id="cabFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCabCalc();</script>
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
const prev = { slug: 'fers-retirement-calculator', menu: 'FERS Retirement', name: 'FERS Retirement Calculator', llms: 'FERS Retirement Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><path d="M7 24h5v-3h5v-6h5V8h4" stroke="#B5761F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="8" r="2.4" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — your California tax bracket, the tax at each rate and what a raise adds</span></li>\n');
    return h;
  });
}
