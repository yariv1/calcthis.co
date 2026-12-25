const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /property-tax-calculator/ and registers it under Money & Finance. Numbers in the text come from the property tax engine and the Census file.
   Run: node md-files/gen-propertytax-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'SALARY-ENGINE', 'PROPTAX-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.ptEngine;
var window = {};
eval(fs.readFileSync(ROOT + 'assets/data/property-tax.js', 'utf8'));
const D = window.CT_PROPTAX;
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const p2 = (r) => (Math.round(r * 10000) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
const st = Object.keys(D.states).map((c) => ({ c, name: D.states[c][0], tax: D.states[c][1], home: D.states[c][2], rate: E.typical(D.states[c][1], D.states[c][2]).rate })).sort((a, b) => b.rate - a.rate);
const usr = E.typical(D.us[0], D.us[1]).rate;
const hi = st[0], lo = st[st.length - 1];
/* worked example */
const X = { value: 350000, ratio: 0.8, exempt: 25000, mills: 20 };
const xa = X.value * X.ratio, xb = E.bill(xa, X.exempt, X.mills / 1000, 0);
const harris = D.counties.find((c) => c[0] === 'Harris County' && c[1] === 'TX'), hr = E.typical(harris[2], harris[3]).rate;
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Typical rates: US Census Bureau, American Community Survey 2020–2024 5-year estimates, tables B25103 (median real estate taxes paid) and B25077 (median home value) of owner-occupied homes. The rate shown is one median divided by the other.</li>
          <li>Reassessment when a home changes owner in California: California State Board of Equalization, “Change in Ownership, Frequently Asked Questions”.</li>
          <li>Bill formula and mills: Florida Department of Revenue, “How can I calculate my property taxes?”.</li>
          <li>The feature set was checked against the property tax calculators of SmartAsset, Zillow, MiniWebtool, CalculatorSoup and Calculator Academy, opened on 2026-12-25.</li>
        </ul>
        <p><small>This is an estimate. Your assessor sets the assessed value, your local taxing bodies set the rate and your bill is the figure that counts.</small></p>`;

const PG = {
  slug: 'property-tax-calculator', name: 'Property Tax Calculator', menu: 'Property Tax', body: 'p-bmr p-cc p-pt',
  title: 'Property Tax Calculator by State and County',
  desc: 'Property tax calculator: your yearly and monthly bill from state and county or your own rate, exemptions, future years and a check of your current bill.',
  h1: 'Property Tax Calculator', eyebrow: 'Yearly bill · effective rate · mills · escrow',
  lead: `Type your <strong>home value</strong> and choose your <strong>state and county</strong>, or type your own tax rate. The typical US homeowner pays ${p2(usr)} of the home value a year, which is ${m0(usr * 350000)} on a $350,000 home. You can also type the tax on your bill and see how it compares.`,
  schema: 'Free property tax calculator: yearly and monthly tax from county or state typical rates or your own rate, assessment ratio, exemptions, future years with a value cap, escrow and a check of your current bill.',
  llms: 'Free property tax calculator: estimate a home bill by US state and county or with your own rate or mills, apply exemptions, project future years and compare the tax you pay with what is typical.',
  card: 'What a home pays in a year by state and county, or check the rate on your own bill.',
  faqs: [
    ['How is property tax calculated?', 'Take the assessed value, subtract any exemptions and multiply by the tax rate. On a ' + m0(xa) + ' assessed value with a ' + m0(X.exempt) + ' exemption and 20 mills, the tax is ' + m0(xb.tax) + ' a year.'],
    ['What is a mill?', 'One mill is $1 of tax for every $1,000 of taxable value. A rate of 20 mills is the same as 2%.'],
    ['What is the difference between market value and assessed value?', 'Market value is what the home would sell for. Assessed value is the figure your tax is worked out on. Some places assess only part of the market value, set by an assessment ratio.'],
    ['Which state has the highest property tax?', 'On typical rates for 2020–2024, ' + hi.name + ' is highest at ' + p2(hi.rate) + ' and ' + lo.name + ' is lowest at ' + p2(lo.rate) + '.'],
    ['What is an effective tax rate?', 'It is the yearly tax divided by the home value. It lets you compare places that assess and exempt in different ways.'],
    ['How much is property tax a month?', 'Divide the yearly bill by 12. A ' + m0(xb.tax) + ' bill is ' + m0(xb.tax / 12) + ' a month. Lenders often collect it with the mortgage payment and hold it in escrow.'],
    ['Why is the county rate not the same as my rate?', 'The county figure is what homeowners there typically paid as a share of their home value. Your school district, city, exemptions and assessed value can move your own rate above or below it.'],
    ['What is a homestead exemption?', 'It lowers the taxable value of a home you live in. The amount and the rules differ from place to place, so ask your county assessor. Type it under Go advanced.'],
    ['Will my property tax change after I buy?', 'It can. Some states, California for one, reassess a home at its market value when it changes owner, so the new bill may differ from the seller’s. Type the seller’s assessed value under Go advanced to compare.'],
    ['Can property tax go up if the rate stays the same?', 'Yes. A higher assessed value raises the bill at the same rate. Some places cap how fast the assessed value may rise each year.'],
    ['How do I know if my bill is high?', 'Choose “Check my bill”, type your home value and the tax you pay, and choose your county. The result shows your effective rate and the difference from the typical rate.']
  ],
  pills: [['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M4 11l8-7 8 7v9H4z"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 20V4M4 20h16M7 16v-4M12 16V8M17 16v-6"/>'], ['/capital-gains-tax-calculator/', 'Capital Gains Tax Calculator', '<path d="M4 7h16v10H4zM12 10v4"/>'], ['/net-worth-calculator/', 'Net Worth Calculator', '<path d="M5 19l5-6 3 3 6-8"/>']]
};

const tf = (id, label, unit, ph, noteId, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? `<span id="${labId}">${label}</span>` : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const wrapF = (id, inner) => `<div id="${id}">${inner}</div>`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const curSel = `<div class="csel sl-cur" id="ptCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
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


  const two = (a, b) => `<div class="two"><div>${a}</div><div>${b}</div></div>`;
  const ta = (id, label, ph) => `<div class="fld" id="${id}F"><span class="lab">${label}</span><div class="st-ta"><div class="inp"><input id="${id}In" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${id}List" aria-label="${label}" placeholder="${ph}"><input id="${id}" type="hidden" value=""></div><div class="st-ta-list" id="${id}List" role="listbox" style="display:none"></div></div></div>${note(id + 'Note')}`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your home</h2>${curSel}</div>
        ${mkSeg('ptMode', 'What do you want to do?', [['est', 'Estimate my bill'], ['chk', 'Check my bill']], 'est')}
        ${note('ptModeNote')}
        ${ta('ptState', 'State', 'Type to pick a state')}
        ${ta('ptCounty', 'County', 'Type a county name')}
        ${tf('ptValue', 'Home value', '$', 'e.g. 350,000', 'ptValueNote')}
        ${wrapF('ptPaidF', tf('ptPaid', 'Tax on your bill a year', '$', 'e.g. 4,200', 'ptPaidNote'))}
        <div id="ptRateF">
        ${mkSeg('ptUnit', 'Tax rate is in', [['pct', 'Percent'], ['mills', 'Mills']], 'pct')}
        <div class="fld"><label class="lab" for="ptRate">Tax rate <span class="unit" id="ptRateU">%</span></label><div class="inp"><input id="ptRate" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 1.1"></div></div>${note('ptRateNote')}
        </div>
        <div class="res-hint" id="ptHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="ptAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Exemptions and assessment')}
          ${tf('ptRatio', 'Assessment ratio', '%', 'e.g. 80', 'ptRatioNote')}
          ${tf('ptHome', 'Homestead exemption', '$', 'e.g. 50,000', 'ptHomeNote')}
          ${tf('ptOther', 'Other exemptions', '$', 'e.g. 10,000', 'ptOtherNote')}
          ${tf('ptCredit', 'Tax credit', '$', 'e.g. 300', 'ptCreditNote')}
          ${grp('Where the money goes')}
          ${two(tf('ptSchool', 'Schools', '%', 'e.g. 45', 'ptSchoolNote'), tf('ptCounty2s', 'County', '%', 'e.g. 25', 'ptCounty2sNote'))}
          ${two(tf('ptCity', 'City or town', '%', 'e.g. 20', 'ptCityNote'), tf('ptDist', 'Other districts', '%', 'e.g. 10', 'ptDistNote'))}
          ${note('ptSplitNote')}
          ${grp('Future years')}
          ${tf('ptRise', 'Home value change a year', '%', 'e.g. 3', 'ptRiseNote')}
          ${tf('ptCap', 'Cap on assessed value rise a year', '%', 'e.g. 2', 'ptCapNote')}
          ${tf('ptYears', 'Number of years', '', '10', 'ptYearsNote')}
          ${tf('ptStart', 'First tax year', '', 'e.g. 2027', 'ptStartNote')}
          ${grp('After you buy')}
          ${tf('ptSeller', "Seller's assessed value", '$', 'e.g. 250,000', 'ptSellerNote')}
          ${grp('Escrow')}
          ${tf('ptIns', 'Home insurance a year', '$', 'e.g. 1,800', 'ptInsNote')}
          ${grp('Compare with another county')}
          ${ta('ptStateB', 'Other state', 'Type to pick a state')}
          ${ta('ptCountyB', 'Other county', 'Type a county name')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="ptClear" type="button">Clear fields</button>
          <button class="advbtn" id="ptAdvBtn" type="button">
            <span id="ptAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>`;
  const empty = 'Type your home value to see the result.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="ptLab">Property tax a year</div>
          <div class="res-big"><span id="ptBig">—</span></div>
          <div class="res-sub" id="ptSub">${empty}</div>
        </div>
        <div id="ptBody" style="display:none">
          <p class="res-tip adv-tip" id="ptTip"></p>
          <div id="ptFlowWrap">
            <p class="bm-h">From home value to bill</p>
            <div id="ptFlow"></div>
          </div>
          <div id="ptStripWrap">
            <p class="bm-h">Where your rate sits</p>
            <div id="ptStrip"></div>
            <p class="cb-note" id="ptStripKey"></p>
          </div>
${sec('ptNumWrap', 'The numbers', tb('ptNumT'))}
${sec('ptCmpWrap', 'Your home in other places', tb('ptCmpT', 'ptCmpKey'))}
${sec('ptSplitWrap', 'Where your tax goes', tb('ptSplitT'))}
${sec('ptSaleWrap', 'After you buy', tb('ptSaleT', 'ptSaleKey'))}
${sec('ptYearWrap', 'Future years', tb('ptYearT', 'ptYearKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="ptCopyTxt">Copy result</button></div>
          <div id="ptCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="ptSteps"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the property tax calculator</h2>
        <p>Choose your state and county and type what the home would sell for. The result uses the rate homeowners there typically pay. If you know your own rate, type it in percent or mills and it takes over.</p>
        <p><strong>Check my bill</strong> works backwards: type the tax you pay and see your effective rate beside the county, state and US figures. Under <strong>Go advanced</strong> you can add exemptions, an assessment ratio and a credit, split the bill by who receives it, look ahead with a cap on assessed value, compare the seller’s bill with yours and compare a second county.</p>

        <h2 id="ptFormula">Property tax formula</h2>
        <div class="formula">
          Tax = (market value × assessment ratio − exemptions) × rate − credits
          <small>Rate in mills ÷ 1,000 · Effective rate = tax ÷ market value · Monthly = tax ÷ 12</small>
        </div>

        <h2 id="ptExample">Worked example</h2>
        <table class="dtable">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row(['Market value', m0(X.value)])}
            ${row(['Assessed at 80%', m0(xa)])}
            ${row(['Less exemption', m0(X.exempt)])}
            ${row(['Taxable value', m0(xb.taxable)])}
            ${row(['Tax at 20 mills', m0(xb.tax)])}
            ${row(['A month', m0(xb.tax / 12)])}
          </tbody>
        </table>
        <p>The effective rate is ${m0(xb.tax)} ÷ ${m0(X.value)} = ${p2(xb.tax / X.value)}.</p>

        <h2 id="ptCheck">Checking a bill</h2>
        <p>In Harris County, Texas, the typical homeowner paid ${m0(harris[2])} on a ${m0(harris[3])} home, a rate of ${p2(hr)}. At that rate a ${m0(400000)} home would pay ${m0(hr * 400000)} a year.</p>

        <h2 id="ptTable">Tax by home value and rate</h2>
        <table class="dtable">
          <thead><tr><th>Home value</th><th>0.5%</th><th>1%</th><th>2%</th></tr></thead>
          <tbody>
            ${[150000, 250000, 350000, 500000, 750000, 1000000].map((v) => row([m0(v), m0(v * 0.005), m0(v * 0.01), m0(v * 0.02)])).join('\n            ')}
          </tbody>
        </table>
        ${SRC}`;
  const right = `
        <h2 id="ptStates">Property tax rates by state</h2>
        <table class="dtable">
          <thead><tr><th>State</th><th>Typical rate</th><th>Typical tax a year</th></tr></thead>
          <tbody>
            ${st.map((s) => row([s.name, p2(s.rate), m0(s.tax)])).join('\n            ')}
          </tbody>
        </table>
        <p>Median tax paid and the rate it makes on the median home value, 2020–2024. The United States as a whole: ${p2(usr)} and ${m0(D.us[0])}.</p>
        <p>To see the tax inside a monthly payment, use the <a href="/mortgage-calculator/">mortgage calculator</a>.</p>`;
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
    <span class="mbar-lab" id="ptMLab">Property tax a year</span>
    <div class="mbar-vals"><b id="ptMVal">—</b></div>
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

    <h2 id="ptFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/data/property-tax.js?v=${ASSETVER}"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initPropTaxCalc();</script>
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
const prev = { slug: 'break-even-calculator', menu: 'Break Even', name: 'Break Even Calculator', llms: 'Break Even Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',  slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M4 15L16 5l12 10M8 13v14h16V13" stroke="#37503F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 23l8-8" stroke="#B5761F" stroke-width="2.4" stroke-linecap="round"/><circle cx="12.5" cy="16.5" r="1.8" fill="#8F5C13"/><circle cx="19.5" cy="21.5" r="1.8" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — what a home pays in a year by state and county, or your own rate checked against it</span></li>\n');
    return h;
  });
}
