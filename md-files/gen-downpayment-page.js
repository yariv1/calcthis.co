const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /down-payment-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.dpEngine.
   Research: md-files/calcthis-downpayment-research.md. Run: node md-files/gen-downpayment-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/dp-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* DPAY-ENGINE:START */'), blk.indexOf('/* DPAY-ENGINE:END */')));
const E = CalcThis.dpEngine;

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
const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
const sp = (m) => { const y = Math.floor(m / 12), mm = m - 12 * y; const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return y === 0 ? pl(mm, 'month') : pl(y, 'year') + (mm ? ' ' + pl(mm, 'month') : ''); };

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
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const P0 = 400000, RATE = 6.5, YRS = 30, CLP = 3, CL = { t: 'pct', v: CLP };
const sc = (pct) => E.scenario({ P: P0, D: P0 * pct / 100, C: E.closing(P0, CL), type: 'conv', pmi: 0.5, uf: 0, mip: 0, rate: RATE, years: YRS });
const X10 = sc(10), X20 = sc(20), X35 = sc(3.5), X3 = sc(3), X5 = sc(5);
const AFF = E.afford(100000, 0.2, CL);
const AFFS = E.scenario({ P: AFF, D: AFF * 0.2, C: E.closing(AFF, CL), type: 'conv', pmi: 0.5, uf: 0, mip: 0, rate: null, years: null });
const SAV0 = E.saveTime(15000, 1000, Math.pow(1.04, 1 / 12) - 1, 0, P0, 0.1, CL, 600);
const SAVG = E.saveTime(15000, 1000, Math.pow(1.04, 1 / 12) - 1, Math.pow(1.03, 1 / 12) - 1, P0, 0.1, CL, 600);
if (Math.abs(X10.pay - 2275.44) > 0.006 || !X10.pmiEnd || !(SAV0.m > 0) || !(SAVG.m >= SAV0.m)) throw new Error('example numbers missing');

const LINK = {
  hud: 'https://www.hud.gov/helping-americans/loans',
  fannie: 'https://singlefamily.fanniemae.com/originating-underwriting/mortgage-products/homeready-mortgage',
  cfpb: 'https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/',
  cfpbDrop: 'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/',
  fhfa: 'https://www.fhfa.gov/news/news-release/fhfa-announces-conforming-loan-limit-values-for-2026'
};

const PG = {
  slug: 'down-payment-calculator', name: 'Down Payment Calculator', menu: 'Down Payment', body: 'p-bmr p-cc p-dp',
  title: 'Down Payment Calculator: Cash Needed and Home Price',
  desc: 'Down payment calculator: type the home price and down payment to see the cash you need with closing costs, or the home price your cash buys, plus PMI.',
  eyebrow: 'How much do you need to put down?',
  lead: `Type the home price and the down payment. A ${m0(P0)} home with ${ps(10)} down and ${ps(CLP)} closing costs takes <strong>${m0(X10.cash)}</strong> in cash: ${m0(X10.D)} down plus ${m0(X10.C)} of closing costs. Or turn it around: type your cash and see the home price it buys, and how each down payment changes your monthly payment.`,
  schema: 'Free down payment calculator: the cash needed at closing from the home price, down payment and closing costs, the home price your cash can buy, or the down payment percentage your cash makes, with the monthly payment and PMI at every down payment from 0.5% to 30%, the lowest down payment by loan type and how long it takes to save the money.',
  llms: 'Free down payment calculator: cash needed at closing, the home price your cash buys, the down payment percentage, the payment with PMI at every down payment and how long it takes to save.',
  card: 'Cash needed, home price you can afford and PMI.',
  li: 'cash needed at closing, affordable home price and PMI',
  faqs: [
    ['How do you calculate a down payment?', 'Down payment = home price × down payment %. For a ' + m0(P0) + ' home at ' + ps(10) + ' that is ' + m0(X10.D) + '. The cash you need at closing is the down payment plus the closing costs: ' + m0(X10.D) + ' + ' + m0(X10.C) + ' (' + ps(CLP) + ' of the price) = ' + m0(X10.cash) + '.'],
    ['How much down payment do I need for a ' + m0(P0) + ' house?', ps(3) + ' down is ' + m0(X3.D) + ', ' + ps(3.5) + ' is ' + m0(X35.D) + ', ' + ps(5) + ' is ' + m0(X5.D) + ', ' + ps(10) + ' is ' + m0(X10.D) + ' and ' + ps(20) + ' is ' + m0(X20.D) + '. Add ' + m0(X10.C) + ' of closing costs at ' + ps(CLP) + ' of the price to get the cash to bring.'],
    ['Do I need to put 20% down?', 'No. A conventional loan with less than 20% down usually needs private mortgage insurance, PMI, which protects the lender and is added to the payment (<a href="' + LINK.cfpb + '" rel="nofollow noopener">CFPB</a>). On a ' + m0(P0) + ' home at ' + RATE + '% for ' + YRS + ' years, ' + ps(10) + ' down gives ' + m2(X10.total) + ' a month with PMI at 0.5% a year, against ' + m2(X20.total) + ' at ' + ps(20) + ' down with no PMI. The PMI rate is an assumption: your quote depends on your credit.'],
    ['What is the lowest down payment?', 'FHA loans can start at ' + ps(3.5) + ' (<a href="' + LINK.hud + '" rel="nofollow noopener">HUD</a>) and Fannie Mae HomeReady at ' + ps(3) + ' for buyers within its income limits (<a href="' + LINK.fannie + '" rel="nofollow noopener">Fannie Mae</a>). VA and USDA loans can have no down payment for buyers who qualify, according to the competitor calculators we checked; their own pages were not read.'],
    ['How much house can I afford with ' + m0(100000) + ' in cash?', 'With ' + ps(20) + ' down and ' + ps(CLP) + ' closing costs, the cash is ' + ps(23) + ' of the price, so ' + m0(100000) + ' buys a ' + m0(AFF) + ' home: ' + m0(AFFS.D) + ' down and ' + m0(AFFS.C) + ' of closing costs. Choose Home I can buy and type your own cash.'],
    ['When can PMI be dropped?', 'On the scheduled payments, PMI can be asked to be removed when the balance reaches 80% of the home price and ends by itself at 78% (<a href="' + LINK.cfpbDrop + '" rel="nofollow noopener">CFPB</a>). On the ' + m0(P0) + ' example at ' + ps(10) + ' down, the balance reaches 80% after ' + sp(X10.pmiEnd) + '. The calculator shows that date for every down payment.'],
    ['Are closing costs part of the down payment?', 'No. They are paid at closing on top of the down payment. Lender, title, appraisal and tax fees are often 2% to 5% of the price, which is why the cash you bring is more than the down payment. Type your own as a percentage or an amount.'],
    ['How long will it take to save for a down payment?', 'Type what you have and what you can save a month under Go advanced. Starting with ' + m0(15000) + ', saving ' + m0(1000) + ' a month at 4% a year, you reach the ' + m0(X10.cash) + ' needed for the example in ' + sp(SAV0.m) + ' if the price stays put, and in ' + sp(SAVG.m) + ' if the home price rises 3% a year while you save.'],
    ['What is the conforming loan limit?', 'For 2026 the baseline limit for a one-unit home is ' + m0(E.CLL) + ' in most of the United States, up to ' + m0(E.CLLTOP) + ' in the costliest counties (<a href="' + LINK.fhfa + '" rel="nofollow noopener">FHFA</a>). A loan above your county limit is a jumbo loan, which often needs a larger down payment. The calculator flags a USD loan above ' + m0(E.CLL) + '.']
  ],
  pills: [['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/property-tax-calculator/', 'Property Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/mortgage-payoff-calculator/', 'Mortgage Payoff Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/heloc-calculator/', 'HELOC Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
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

  const curSel = `<div class="csel sl-cur" id="dpCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const wf = (id, label, unit, ph, noteId, unitId, labId, wrapId, hidden) => `<div id="${wrapId}"${hidden ? ' style="display:none"' : ''}><div class="fld"><label class="lab" for="${id}"><span id="${labId}">${label}</span> <span class="unit" id="${unitId}">${unit}</span></label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${note(noteId)}</div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your home</h2>${curSel}</div>
        ${mkSeg('dpMode', 'What do you want to find?', [['need', 'Cash needed'], ['afford', 'Home I can buy'], ['pct', 'Down payment %']], 'need')}
        <div id="dpPriceW">${tf('dpPrice', 'Home price', '$', 'e.g. 400,000', 'dpPriceNote')}</div>
        <div id="dpCashW" style="display:none">${tf('dpCash', 'Cash you have', '$', 'e.g. 60,000', 'dpCashNote')}</div>
        <div id="dpDownW">${wf('dpDown', 'Down payment', '%', 'e.g. 10', 'dpDownNote', 'dpDownUnit', 'dpDownLab', 'dpDownF', false)}</div>
        <div id="dpDUW">${mkSeg('dpDU', 'Down payment is a', [['pct', 'Percent'], ['usd', 'Dollar amount']], 'pct')}</div>
        ${wf('dpClose', 'Closing costs', '%', 'e.g. 3', 'dpCloseNote', 'dpCloseUnit', 'dpCloseLab', 'dpCloseF', false)}
        ${mkSeg('dpCU', 'Closing costs are a', [['pct', 'Percent'], ['usd', 'Dollar amount']], 'pct')}
        ${tf('dpRate', 'Interest rate', '%', 'e.g. 6.5', 'dpRateNote')}
        ${tf('dpTerm', 'Loan term', 'years', 'e.g. 30', 'dpTermNote')}
        <div class="res-hint" id="dpHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="dpAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Loan type and insurance')}
          ${sel('dpType', 'Loan type', [['conv', 'Conventional loan'], ['fha', 'FHA loan'], ['va', 'VA or USDA loan']], 'conv', 'dpTypeNote')}
          ${tf('dpPmi', 'PMI a year, % of the loan', '%', 'e.g. 0.5', 'dpPmiNote')}
          ${tf('dpUf', 'FHA upfront premium', '%', 'e.g. 1.75', 'dpUfNote')}
          ${tf('dpMip', 'FHA premium a year, % of the loan', '%', 'e.g. 0.55', 'dpMipNote')}
          ${grp('Saving for it')}
          ${tf('dpHave', 'Savings you have today', '$', 'e.g. 15,000', 'dpHaveNote')}
          ${tf('dpSave', 'You can save a month', '$', 'e.g. 1,000', 'dpSaveNote')}
          ${tf('dpRet', 'Your savings earn a year', '%', 'e.g. 4', 'dpRetNote')}
          ${tf('dpGrow', 'Home prices rise a year', '%', 'e.g. 3', 'dpGrowNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="dpClear" type="button">Clear fields</button>
          <button class="advbtn" id="dpAdvBtn" type="button">
            <span id="dpAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="dpEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="dpLab">Cash needed at closing</div>
          <div class="res-big"><span id="dpBig">—</span></div>
          <div class="res-sub" id="dpSub">Type the home price and the down payment.</div>
        </div>
        <div id="dpBody" style="display:none">
          <p class="res-tip adv-tip" id="dpTip"></p>
${sec('dpChartWrap', 'What each down payment does to you', '            <div id="dpChart"></div>\n            <p class="cb-note" id="dpChartKey" style="display:none"></p>')}
${sec('dpTblWrap', 'The same home at other down payments', tb('dpTblT', 'dpTblKey'))}
${sec('dpNumWrap', 'The numbers', tb('dpNumT', 'dpNumKey'))}
${sec('dpSavWrap', 'How long to save it', '            <div id="dpSavChart"></div>\n' + tb('dpSavT', 'dpSavKey'), true)}
          <div class="cc-tools prv-tools" id="dpTools"><button class="linkbtn" type="button" data-copy="dpCopyTxt">Copy result</button></div>
          <div id="dpCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="dpHowH">How it is worked out</p>
          <ol class="prv-steps" id="dpHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the down payment calculator</h2>
        <p>Pick what you want to find. <strong>Cash needed</strong>: type the home price and the down payment as a percentage or an amount. <strong>Home I can buy</strong>: type the cash you have and the down payment percentage. <strong>Down payment %</strong>: type the home price and your cash. Add the closing costs, and the interest rate and loan term if you want the monthly payment.</p>
        <p><strong>Go advanced</strong> adds the loan type (conventional, FHA, VA or USDA), the PMI rate, the FHA premiums and a savings plan that shows how long it takes to reach the cash.</p>

        <h2 id="dpFormula">How a down payment is calculated</h2>
        <div class="formula">
          Down payment = home price × down payment %
          <small>Cash needed = down payment + closing costs · Home price = cash ÷ (down payment % + closing cost %)</small>
        </div>
        <p>The loan is the home price minus the down payment. Closing costs are paid on top, so the cash you bring is more than the down payment.</p>

        <h2 id="dpExample">Worked example: a ${m0(P0)} home</h2>
        ${table(['Down payment', 'Down payment $', 'Cash to close', 'Monthly payment'], [3, 3.5, 5, 10, 20].map((p) => { const s = sc(p); return row(ps(p), m0(s.D), m0(s.cash), m2(s.total)); }))}
        <p>The cash includes ${ps(CLP)} closing costs (${m0(X10.C)}). The monthly payment is for a ${RATE}% loan over ${YRS} years and includes PMI at 0.5% a year when you put down less than 20%. The PMI rate is an assumption, so type your own under Go advanced.</p>

        <h2 id="dpAffordH">The home your cash buys</h2>
        <p>With ${ps(20)} down and ${ps(CLP)} closing costs, every dollar of price needs ${ps(23)} in cash. ${m0(100000)} in cash buys a ${m0(AFF)} home: ${m0(AFFS.D)} down and ${m0(AFFS.C)} of closing costs. Put down ${ps(10)} instead and the same cash buys a ${m0(E.afford(100000, 0.1, CL))} home, with a larger loan.</p>`;
  const right = `
        <h2 id="dpPmiH">The 20% line and PMI</h2>
        <p>A conventional loan with less than 20% down usually needs PMI, which protects the lender and is added to your payment (${a(LINK.cfpb, 'CFPB')}). In the example, ${ps(10)} down costs ${m2(X10.total)} a month, ${m2(X10.ins)} of it PMI, and ${ps(20)} down costs ${m2(X20.total)}. PMI can be dropped once the balance falls to 80% of the home price, ${sp(X10.pmiEnd)} into the ${ps(10)} example (${a(LINK.cfpbDrop, 'CFPB')}).</p>

        <h2 id="dpMinH">The lowest down payment by loan type</h2>
        ${table(['Loan', 'Lowest down payment', 'Source'], [row('FHA', ps(3.5), a(LINK.hud, 'HUD')), row('Conventional, HomeReady', ps(3) + ' (income limits)', a(LINK.fannie, 'Fannie Mae')), row('Conventional, most buyers', ps(5), 'Zillow (not a primary source)'), row('VA or USDA', ps(0) + ' for eligible buyers', 'calculator.net and Zillow (not read on VA / USDA sites)')])}
        <p>Lenders can ask for more, and a second home or an investment property needs a larger down payment.</p>

        <h2 id="dpLimitH">The conforming loan limit</h2>
        <p>For 2026 the baseline limit for a one-unit home is ${m0(E.CLL)} in most of the United States and up to ${m0(E.CLLTOP)} in the costliest counties (${a(LINK.fhfa, 'FHFA')}). A bigger loan is a jumbo loan. The calculator flags a USD loan over ${m0(E.CLL)}.</p>

        <h2 id="dpSaveH">How long it takes to save</h2>
        <p>Starting with ${m0(15000)} and saving ${m0(1000)} a month at 4% a year, you reach the ${m0(X10.cash)} needed for the example in ${sp(SAV0.m)}. If the home price rises 3% a year while you save, the goal moves and it takes ${sp(SAVG.m)}. Type your own numbers under Go advanced.</p>

        <h2>Related calculators</h2>
        <p>For the full monthly cost, use the <a href="/mortgage-calculator/">mortgage calculator</a>; for the yearly tax bill, the <a href="/property-tax-calculator/">property tax calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.hud, 'HUD: FHA loans')}: a down payment as low as 3.5% (read 30 December 2026).</li>
          <li>${a(LINK.fannie, 'Fannie Mae: HomeReady')}: as low as 3% down (read 30 December 2026).</li>
          <li>${a(LINK.cfpb, 'CFPB: private mortgage insurance')}: PMI on a conventional loan with less than 20% down (read 30 December 2026); ${a(LINK.cfpbDrop, 'when PMI can be removed')} (80% and 78%, read earlier for the mortgage payoff calculator).</li>
          <li>${a(LINK.fhfa, 'FHFA: 2026 conforming loan limits')} (read 30 December 2026).</li>
          <li>The feature set was checked against the down payment calculators of calculator.net, Omnicalculator, Zillow, SmartAsset and Rocket Mortgage. PMI and FHA premium rates are typed by you; 0.5% a year for PMI is our assumption.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice. Lenders set their own minimums, rates and fees.</small></p>`;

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
    <span class="mbar-lab" id="dpMLab">Cash needed at closing</span>
    <div class="mbar-vals"><b id="dpMVal">—</b></div>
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

    <h2 id="dpFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initDpCalc();</script>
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
const prev = { slug: 'irr-calculator', menu: 'IRR', name: 'IRR Calculator', llms: 'IRR Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 15L16 6l11 9v11H5z" stroke="#37503F" stroke-width="2" stroke-linejoin="round"/><path d="M13 26v-7h6v7" stroke="#B5761F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
