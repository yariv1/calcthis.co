const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /break-even-calculator/ and registers it under Money & Finance. Numbers in the text come from the break even engine.
   Run: node md-files/gen-breakeven-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'SALARY-ENGINE', 'BREAKEVEN-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.beEngine;
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n0 = (x) => Math.round(x).toLocaleString('en-US');
/* worked example: a coffee stand */
const X = { F: 8000, p: 5, v: 1.8, U: 3500 };
const cm = X.p - X.v, be = E.ceilU(X.F / cm), rev = X.F / cm * X.p, prof = cm * X.U - X.F, safe = X.U - X.F / cm;
const tgt = E.ceilU((X.F + 4000) / cm), need = E.solve('price', X.F, 0, X.v, 2000, 0).p;
const mx = E.mix([{ p: 5, v: 1.8, w: 3 }, { p: 4, v: 1, w: 1 }]), mxU = E.ceilU(X.F / (mx.p - mx.v) * mx.share[0]) + E.ceilU(X.F / (mx.p - mx.v) * mx.share[1]);
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Formulas: OpenStax, Principles of Accounting, Volume 2: Managerial Accounting, sections 3.2 (break-even point and target profit), 3.4 (several products) and 3.5 (margin of safety and operating leverage).</li>
          <li>The feature set was checked against the break-even calculators of Omnicalculator, GigaCalculator, LivePlan, MiniWebtool and AccurateCalculators, opened on 2026-12-25.</li>
        </ul>
        <p><small>A break-even figure assumes the price and the cost of one unit stay the same at every volume and that fixed costs do not move. Real businesses change in steps, so treat it as a guide.</small></p>`;

const PG = {
  slug: 'break-even-calculator', name: 'Break Even Calculator', menu: 'Break Even', body: 'p-bmr p-cc p-be',
  title: 'Break Even Calculator: Units, Sales and Profit',
  desc: 'Break even calculator: the units and sales that cover your costs, profit at your sales, safety margin, the price you need and several products. Free.',
  h1: 'Break Even Calculator', eyebrow: 'Break-even point · units · sales · price',
  lead: `Type your <strong>fixed costs</strong>, the <strong>price</strong> and the <strong>cost of one unit</strong> to see how many units you must sell. A coffee stand with $8,000 of monthly costs, a $5 cup and $1.80 of cost per cup breaks even at 2,500 cups, or $12,500 in sales. Add your expected sales to see profit and how far sales can fall.`,
  schema: 'Free break even calculator: break-even units and sales, the price, unit cost or fixed cost that breaks even, profit at expected sales, safety margin, target profit, several products and a profit and loss chart.',
  llms: 'Free break even calculator: break-even units and sales, the price or cost that breaks even, profit and safety margin at your sales, target profit, several products and a loss and profit chart.',
  card: 'How many units you must sell to cover your costs, and what you earn past that point.',
  faqs: [
    ['How do I calculate the break-even point?', 'Divide the fixed costs by what each unit leaves after its own cost. $8,000 ÷ ($5.00 − $1.80) = ' + n0(be) + ' units.'],
    ['How do I get break-even sales in dollars?', 'Multiply the break-even units by the price, or divide fixed costs by the contribution margin ratio. At a ' + (cm / X.p * 100) + '% ratio, $8,000 of fixed costs need ' + m0(rev) + ' in sales.'],
    ['What is the contribution margin?', 'It is the price minus the cost of one unit. A $5.00 cup that costs $1.80 to make leaves ' + m2(cm) + ' toward the fixed costs, and after break-even toward profit.'],
    ['What counts as a fixed cost and what as a unit cost?', 'A fixed cost stays the same however much you sell: rent, salaries, insurance. A unit cost arrives with each sale: materials, packaging, card fees, shipping.'],
    ['What is the margin of safety?', 'It is how far sales can fall before you make a loss: expected sales minus break-even sales. Selling ' + n0(X.U) + ' cups against a break-even of ' + n0(be) + ' leaves ' + n0(safe) + ' cups, or ' + (Math.round(safe / X.U * 10000) / 100) + '% of sales.'],
    ['How many units do I need for a target profit?', 'Add the profit to the fixed costs before dividing. For $4,000 a month, ($8,000 + $4,000) ÷ $3.20 = ' + n0(tgt) + ' cups.'],
    ['What price do I need to break even?', 'Divide the fixed costs by the units you expect to sell and add the unit cost. At 2,000 cups that is $8,000 ÷ 2,000 + $1.80 = ' + m2(need) + '. Choose “Price to charge” in the first box.'],
    ['How does break-even work with several products?', 'Weight each price and unit cost by its share of the units sold, then divide the fixed costs by the average contribution. Add the products under Go advanced with their mix.'],
    ['What is operating leverage?', 'It is the contribution margin divided by the profit. A value of 3 means a 1% change in sales moves profit by about 3%.'],
    ['Does tax change the break-even point?', 'No. At break-even there is no profit to tax. Tax matters when you want a set profit after tax: the calculator divides that profit by 1 minus the tax rate first.'],
    ['How long until I earn back a startup cost?', 'Divide the one-time cost by the profit in each period. A $12,000 cost and ' + m0(prof) + ' of monthly profit take ' + (Math.round(12000 / prof * 100) / 100) + ' months.'],
    ['Can I use it for a service business?', 'Yes. Count billable hours, seats or jobs as the unit, and type its name under Go advanced so the results use it.']
  ],
  pills: [['/profit-margin-calculator/', 'Profit Margin Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v9l6 6"/>'], ['/markup-calculator/', 'Markup Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 7h16v10H4zM12 10v4"/>'], ['/discount-calculator/', 'Discount Calculator', '<path d="M6 18L18 6M8 7h.01M16 17h.01"/>']]
};

const tf = (id, label, unit, ph, noteId, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? `<span id="${labId}">${label}</span>` : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const wrapF = (id, inner) => `<div id="${id}">${inner}</div>`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const curSel = `<div class="csel sl-cur" id="beCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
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
  const addBtn = (id, label) => `<p class="be-add"><button class="linkbtn" id="${id}" type="button">${label}</button></p>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your costs and price</h2>${curSel}</div>
        ${csel('beFind', 'What do you want to find?', [['units', 'Break-even sales'], ['price', 'Price to charge'], ['var', 'Most one unit can cost'], ['fixed', 'Most fixed costs can be']])}
        ${note('beFindNote')}
        ${csel('bePer', 'Count costs and sales per', [['month', 'Month'], ['week', 'Week'], ['year', 'Year']])}
        ${note('bePerNote')}
        ${wrapF('beFixedF', tf('beFixed', 'Fixed costs a month', '$', 'e.g. 8,000', 'beFixedNote', 'beFixedLab'))}
        ${wrapF('beHowF', mkSeg('beHow', 'I know the', [['price', 'Price'], ['margin', 'Margin %'], ['markup', 'Markup %']], 'price'))}
        ${wrapF('bePriceF', tf('bePrice', 'Price per unit', '$', 'e.g. 5', 'bePriceNote'))}
        ${wrapF('beMarginF', tf('beMargin', 'Margin on each unit', '%', 'e.g. 64', 'beMarginNote'))}
        ${wrapF('beMarkupF', tf('beMarkup', 'Markup on the unit cost', '%', 'e.g. 150', 'beMarkupNote'))}
        ${wrapF('beVarF', tf('beVar', 'Cost of one unit', '$', 'e.g. 1.80', 'beVarNote'))}
        ${tf('beUnits', 'Units you expect to sell a month', '', 'e.g. 3,500', 'beUnitsNote', 'beUnitsLab')}
        <div class="res-hint" id="beHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="beAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Profit you want')}
          ${tf('beTarget', 'Profit you want a month', '$', 'e.g. 4,000', 'beTargetNote', 'beTargetLab')}
          ${tf('beTax', 'Tax on profit', '%', 'e.g. 21', 'beTaxNote')}
          ${grp('Build up your costs')}
          <div id="beFixRows"></div>
          ${addBtn('beAddFix', '+ Add a fixed cost line')}
          <div id="beVarRows"></div>
          ${addBtn('beAddVar', '+ Add a unit cost line')}
          <div id="beProdBlock">
          ${grp('Several products')}
          ${wrapF('beMixF', tf('beMix', 'Units of the main product in the mix', '', '1', 'beMixNote'))}
          <div id="beProdRows"></div>
          ${addBtn('beAddProd', '+ Add a product')}
          </div>
          ${grp('More')}
          ${tf('beStart', 'Startup costs to earn back', '$', 'e.g. 12,000', 'beStartNote')}
          <div class="fld"><label class="lab" for="beWord">What is one unit called?</label><div class="inp"><input id="beWord" type="text" autocomplete="off" maxlength="30" placeholder="e.g. cup"></div></div>${note('beWordNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="beClear" type="button">Clear fields</button>
          <button class="advbtn" id="beAdvBtn" type="button">
            <span id="beAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="be-ex" id="beEx">Try: <button class="linkbtn" type="button" data-ex="8000:5:1.8:3500">a coffee stand</button><button class="linkbtn" type="button" data-ex="3000:40:12:200">an online store</button><button class="linkbtn" type="button" data-ex="20000:99:9:250">a software subscription</button></p>`;
  const empty = 'Type your fixed costs to see the result.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="beLab">Break-even units a month</div>
          <div class="res-big"><span id="beBig">—</span></div>
          <div class="res-sub" id="beSub">${empty}</div>
        </div>
        <div id="beBody" style="display:none">
          <p class="res-tip adv-tip" id="beTip"></p>
          <div id="beChartWrap">
            <p class="bm-h">Where loss turns into profit</p>
            <div id="beChart"></div>
            <input class="be-range" id="beSlide" type="range" min="0" max="1000" step="1" value="500" aria-label="Units sold to look at">
            <p class="cb-note" id="beSlideOut"></p>
          </div>
${sec('beNumWrap', 'The numbers', tb('beNumT'))}
${sec('beStmtWrap', 'Where the sales money goes', tb('beStmtT', 'beStmtKey'))}
${sec('beMixWrap', 'Product by product at break-even', tb('beMixT'))}
${sec('beWhatWrap', 'What moves the break-even', tb('beWhatT'))}
${sec('beVolWrap', 'Profit at other sales levels', tb('beVolT'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="beCopyTxt">Copy result</button></div>
          <div id="beCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="beSteps"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the break even calculator</h2>
        <p>Type your fixed costs for a month, week or year, the price of one unit and what that one unit costs you. You can give a margin or a markup instead of the price. The units you expect to sell are optional: add them to see your profit and safety margin.</p>
        <p>The first box also works backwards: the price you need, the most one unit may cost, or the most your fixed costs may be. Under <strong>Go advanced</strong> you can set a profit you want, add cost lines, add more products and enter a startup cost.</p>

        <h2 id="beFormula">Break-even formulas</h2>
        <div class="formula">
          Break-even units = fixed costs ÷ (price − unit cost)
          <small>Break-even sales = fixed costs ÷ contribution margin ratio · Units for a profit = (fixed costs + profit) ÷ (price − unit cost) · Safety margin = expected sales − break-even sales</small>
        </div>

        <h2 id="beExample">Worked example: a coffee stand</h2>
        <table class="dtable">
          <thead><tr><th>A month</th><th>At break-even</th><th>At 3,500 cups</th></tr></thead>
          <tbody>
            ${row(['Sales', m0(rev), m0(X.p * X.U)])}
            ${row(['Cost of the cups', m0(X.v * X.F / cm), m0(X.v * X.U)])}
            ${row(['Fixed costs', m0(X.F), m0(X.F)])}
            ${row(['Profit', '$0', m0(prof)])}
          </tbody>
        </table>
        <p>Each cup leaves $3.20. The first ${n0(be)} cups pay the fixed costs; the ${n0(X.U - be)} after that are profit.</p>

        <h2 id="beMixEx">Two products, one break-even</h2>
        <p>Sell three $5.00 coffees (cost $1.80) for every $4.00 pastry (cost $1.00). The average unit leaves ${m2(mx.p - mx.v)}, so $8,000 of fixed costs need ${n0(mxU)} items a month.</p>`;
  const right = `
        <h2 id="beTable">Break-even units table</h2>
        <table class="dtable">
          <thead><tr><th>Fixed costs</th><th>$5 left a unit</th><th>$10</th><th>$25</th></tr></thead>
          <tbody>
            ${[1000, 5000, 10000, 25000, 50000, 100000].map((f) => row([m0(f), n0(E.ceilU(f / 5)), n0(E.ceilU(f / 10)), n0(E.ceilU(f / 25))])).join('\n            ')}
          </tbody>
        </table>
        <p>“Left a unit” is the price minus the cost of one unit.</p>

        <h2 id="beRatio">Break-even sales by margin</h2>
        <table class="dtable">
          <thead><tr><th>Contribution margin</th><th>$5,000 fixed</th><th>$20,000 fixed</th></tr></thead>
          <tbody>
            ${[20, 30, 40, 50, 60, 80].map((r) => row([r + '%', m0(5000 / (r / 100)), m0(20000 / (r / 100))])).join('\n            ')}
          </tbody>
        </table>
        <p>To work out a margin or a price on its own, use the <a href="/profit-margin-calculator/">profit margin calculator</a> or the <a href="/markup-calculator/">markup calculator</a>.</p>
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
    <span class="mbar-lab" id="beMLab">Break-even units</span>
    <div class="mbar-vals"><b id="beMVal">—</b></div>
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

    <h2 id="beFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initBreakEvenCalc();</script>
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
const prev = { slug: 'raise-calculator', menu: 'Raise', name: 'Raise Calculator', llms: 'Raise Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22M5 27V5" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><path d="M5 24L27 6" stroke="#37503F" stroke-width="2.6" stroke-linecap="round"/><path d="M5 18l22-6" stroke="#B5761F" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="14" r="2.6" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the units and sales that cover your costs, the price you need and your safety margin</span></li>\n');
    return h;
  });
}
