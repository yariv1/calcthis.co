const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /cagr-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.cagrEngine.
   Run: node md-files/gen-cagr-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['CAGR-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.cagrEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const pc = (x) => f2(x).replace('-', '−') + '%';
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const G1 = E.cagr(10000, 12000, 5);             /* 3.71 */
const G2 = E.cagr(100, 800, 15);                /* 14.9 (Wikipedia example) */
const END8 = E.endV(5000, 8, 10);
const START8 = E.startV(20000, 8, 10);
const T7 = E.timeTo(1000, 2000, 7);
const SER = E.series([100, 112, 130, 128, 151], 1);
const H72 = E.half(7.2);
const G100 = E.cagr(100, 200, 10);
const GHALF = E.cagr(1000, 2000, 2.5), GFULL = E.cagr(1000, 2000, 5), GTWICE = E.cagr(1000, 2000, 10);
const GLOSS = E.cagr(1000, 600, 5);
const REAL = E.real(8 - 1, 3);
const MONTHS = E.cagr(1000, 1180, 18 / 12);
const DAYS = (Date.UTC(2025, 2, 15) - Date.UTC(2021, 2, 15)) / 86400000;
const DY = E.parseDate('15 March 2025') !== null ? DAYS / 365.25 : 0;
const GBIG = E.cagr(2000000, 5000000, 7);
const GOALNEED = E.cagr(10000, 20000, 8);
const yr = (x) => f2(x) + (Math.round(x * 100) / 100 === 1 ? ' year' : ' years');

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Wikipedia, “Compound annual growth rate”, read 2026-12-07: the formula (end value ÷ start value) to the power of 1 ÷ years, minus 1, the note that quarterly or monthly data can use 4 or 12 in the exponent, the note that CAGR smooths the effect of volatility, the example of $100 in 1990 growing to $800 in 2005 (14.9% a year over 15 years), and the Excel RRI function.</li>
          <li>The feature set and the first example were checked against the CAGR calculators of Omnicalculator, GigaCalculator and Ordio, opened on 2026-12-07. Investopedia, NerdWallet and Bankrate were not opened, so they are not compared. calculator.net and CalculatorSoup have no CAGR page at the addresses we tried.</li>
          <li>The investor.gov page on compound interest refused automated access, so it is not used.</li>
        </ul>
        <p><small>CAGR describes the past as one smooth rate. It is not a forecast and not investment advice. Real growth is rarely steady, and the CAGR depends on the two dates you choose.</small></p>`;

const PG = {
  slug: 'cagr-calculator', name: 'CAGR Calculator', menu: 'CAGR', body: 'p-bmr p-cc p-cag',
  title: 'CAGR Calculator: Growth Rate, End Value and Time',
  desc: 'CAGR calculator: the compound annual growth rate from a start and end value, or the end value, start value or time needed. Dates, lists, inflation. Free.',
  h1: 'CAGR Calculator', eyebrow: 'Compound annual growth rate · end value · time needed',
  lead: `Type a <strong>starting value</strong>, an <strong>ending value</strong> and how long it took to see the <strong>compound annual growth rate (CAGR)</strong>. Or type any three of start, end, rate and time and the fourth is worked out. Growing from $10,000 to $12,000 in 5 years is a CAGR of <strong>${pc(G1)}</strong> a year.`,
  schema: 'Free CAGR calculator: the compound annual growth rate from a start value, end value and time, or the end value, starting value or time needed from the other three. Time in years, months, days or between two dates, a pasted list of yearly values, inflation and fees, a forecast and a comparison of growth rates.',
  llms: 'Free CAGR calculator: compound annual growth rate, end value, start value or time needed, from years, months, days or two dates, with a list of yearly values, inflation, fees and a comparison.',
  card: 'The compound annual growth rate from a start and an end value, or the end value, start value or time needed.',
  faqs: [
    ['What is CAGR?', 'CAGR is the compound annual growth rate: the one steady yearly rate that would take a value from its start to its end over the time between them, with the growth added on top of the growth each year. It smooths out the ups and downs. ' + m0(10000) + ' that ends at ' + m0(12000) + ' after 5 years has a CAGR of ' + pc(G1) + '.'],
    ['What is the CAGR formula?', 'CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1. For ' + m0(100) + ' that grows to ' + m0(800) + ' in 15 years: 800 ÷ 100 = 8, 8 to the power 1 ÷ 15 is ' + (Math.round(Math.pow(8, 1 / 15) * 10000) / 10000) + ', minus 1 is ' + pc(G2) + ' a year.'],
    ['How do I calculate CAGR in Excel?', 'Use =RRI(nper, pv, fv), where nper is the number of periods, pv the starting value and fv the ending value. For the example above, =RRI(15, 100, 800) returns ' + (Math.round(G2 * 100) / 10000).toFixed(4) + ', which is ' + pc(G2) + '. You can also type the formula directly: =(800/100)^(1/15)-1.'],
    ['How do I work out the end value from a CAGR?', 'Multiply the start by (1 + rate) once for every year: end = start × (1 + rate)^years. ' + m0(5000) + ' growing ' + pc(8) + ' a year for 10 years ends at ' + m2(END8) + '. Pick “Ending value” in the first box and the calculator does it for you.'],
    ['What is reverse CAGR?', 'Reverse CAGR works backwards from the end: start = end ÷ (1 + rate)^years. To end at ' + m0(20000) + ' after 10 years at ' + pc(8) + ' a year you need to start with ' + m2(START8) + '. Pick “Starting value needed” in the first box.'],
    ['How long does it take to grow by a given amount?', 'Years = ln(end ÷ start) ÷ ln(1 + rate). To double ' + m0(1000) + ' at ' + pc(7) + ' a year takes ' + yr(T7) + '. Pick “Time needed” in the first box. At ' + pc(7.2) + ' a year doubling takes ' + yr(H72) + ', which is where the rule of 72 comes from.'],
    ['What is a good CAGR?', 'There is no single answer: it depends on what you are measuring and over what time. A CAGR is only useful next to another one for the same kind of thing and the same period. Type up to three growths under Go advanced and the page ranks them by CAGR.'],
    ['Is CAGR the same as the average growth rate?', 'No. The plain average of yearly growth rates ignores compounding and is almost always higher than the CAGR when the rates move up and down. For the values 100, 112, 130, 128 and 151 the average yearly growth is ' + pc(SER.avg) + ' but the CAGR is ' + pc(SER.annual) + '. Paste your own list under Go advanced to see both.'],
    ['Can CAGR be negative?', 'Yes. If the end is below the start the rate is negative: ' + m0(1000) + ' that falls to ' + m0(600) + ' in 5 years is a CAGR of ' + pc(GLOSS) + ' a year. CAGR cannot be worked out from a start of zero, because growth from nothing has no rate.'],
    ['How do I use CAGR with months or days?', 'Pick months or days next to the time box, or type the two dates under Go advanced. The time is turned into years (months ÷ 12, days ÷ 365.25) and the same formula is used. ' + m0(1000) + ' growing to ' + m0(1180) + ' in 18 months is ' + pc(MONTHS) + ' a year. From 15 March 2021 to 15 March 2025 is ' + f2(DAYS) + ' days, or ' + f2(DY) + ' years.'],
    ['Does CAGR include deposits and withdrawals?', 'No. CAGR only looks at the start and the end, so money you add or take out in between distorts it. For an investment with deposits use the <a href="/roi-calculator/">ROI calculator</a>, which works out a yearly rate from dated payments, or the <a href="/compound-interest-calculator/">compound interest calculator</a> to see how regular deposits grow.'],
    ['How do inflation and fees change CAGR?', 'A yearly fee comes off the rate: 8% minus a 1% fee is 7%. Inflation is divided out: (1 + rate) ÷ (1 + inflation) − 1, so 7% with 3% inflation is ' + pc(REAL) + ' in today’s money. Type them under Go advanced to see the table.'],
    ['Is a higher CAGR always better?', 'No. CAGR hides how bumpy the road was and says nothing about risk. Two investments can share a CAGR while one lost a third of its value on the way. The year-by-year table under Go advanced shows the best and worst year of a list you paste.'],
    ['What is the CAGR of a large jump over many years?', 'The longer the time, the smaller the yearly rate for the same growth: ' + m0(1000) + ' doubling in 5 years is ' + pc(GFULL) + ' a year, in 10 years ' + pc(GTWICE) + ' and in 2.5 years ' + pc(GHALF) + '. The strip on the page shows this for your own numbers. A company whose revenue went from ' + m0(2000000) + ' to ' + m0(5000000) + ' in 7 years grew at ' + pc(GBIG) + ' a year.']
  ],
  pills: [['/roi-calculator/', 'ROI Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/percentage-change-calculator/', 'Percentage Change Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>']]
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

  const input = `
        <h2 class="card-h2">Your growth</h2>
        ${csel('cagFind', 'What do you want to find?', [['rate', 'Growth rate (CAGR)'], ['end', 'Ending value'], ['start', 'Starting value needed'], ['time', 'Time needed']])}
        ${note('cagFindNote')}
        ${wrapF('cagStartF', tf('cagStart', 'Starting value', '', 'e.g. 10,000', 'cagStartNote'))}
        ${wrapF('cagEndF', tf('cagEnd', 'Ending value', '', 'e.g. 12,000', 'cagEndNote'))}
        ${wrapF('cagRateF', tf('cagRate', 'Growth rate each year', '%', 'e.g. 8', 'cagRateNote'))}
        ${wrapF('cagTF', mkSeg('cagTU', 'Time in', [['years', 'Years'], ['months', 'Months'], ['days', 'Days']], 'years') + tf('cagT', 'How long', '', 'e.g. 5', 'cagTNote'))}
        <div class="res-hint" id="cagHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="cagAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Time from two dates')}
          ${tf('cagD1', 'Start date', '', 'e.g. 15 March 2021', 'cagD1Note', 'text')}
          ${tf('cagD2', 'End date', '', 'e.g. 15 March 2025', 'cagD2Note', 'text')}
          ${grp('Your own values, one for each period')}
          ${mkSeg('cagLU', 'Each value is a', [['year', 'Year'], ['quarter', 'Quarter'], ['month', 'Month']], 'year')}
          ${note('cagLUNote')}
          <div class="fld"><label class="lab" for="cagList">Values in order</label><div class="inp"><input id="cagList" type="text" autocomplete="off" placeholder="e.g. 100 112 130 128 151"></div></div>
          ${note('cagListNote')}
          ${grp('Inflation and fees')}
          ${tf('cagInfl', 'Inflation each year', '%', 'e.g. 3', 'cagInflNote')}
          ${tf('cagFee', 'Fee each year', '%', 'e.g. 1', 'cagFeeNote')}
          ${grp('Look ahead and set a goal')}
          ${tf('cagProj', 'Carry the growth forward', 'years', 'e.g. 10', 'cagProjNote', 'numeric')}
          ${tf('cagGoal', 'A goal value from the same start', '', 'e.g. 20,000', 'cagGoalNote')}
          ${grp('Compare with another growth')}
          ${tf('cagBS', 'Growth B: starting value', '', 'e.g. 1,000', 'cagBSNote')}
          ${tf('cagBE', 'Growth B: ending value', '', 'e.g. 1,800', 'cagBENote')}
          ${tf('cagBT', 'Growth B: years', '', 'e.g. 4', 'cagBNote')}
          ${tf('cagCS', 'Growth C: starting value', '', 'e.g. 1,000', 'cagCSNote')}
          ${tf('cagCE', 'Growth C: ending value', '', 'e.g. 1,800', 'cagCENote')}
          ${tf('cagCT', 'Growth C: years', '', 'e.g. 4', 'cagCNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cagClear" type="button">Clear fields</button>
          <button class="advbtn" id="cagAdvBtn" type="button">
            <span id="cagAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="cag-ex"><button class="linkbtn" id="cagEx" type="button">See an example</button></p>`;
  const empty = 'Type the starting value, the ending value and how long to see the growth rate.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cagLab">CAGR</div>
          <div class="res-big"><span id="cagBig">—</span></div>
          <div class="res-sub" id="cagSub">${empty}</div>
        </div>
        <div id="cagBody" style="display:none">
          <p class="res-tip adv-tip" id="cagTip"></p>
${sec('cagChartWrap', 'The growth, start to end', '            <div id="cagChart"></div>\n            <p class="cb-note" id="cagChartKey"></p>')}
${sec('cagNumWrap', 'The numbers', tb('cagNumT', 'cagNumKey'))}
${sec('cagListWrap', 'Your values, period by period', tb('cagListT') + '\n            <p class="av-note" id="cagListT2"></p>')}
${sec('cagSpeedWrap', 'The same growth in a different time', '            <div id="cagSpeed"></div>\n            <p class="cb-note" id="cagSpeedKey"></p>')}
${sec('cagRealWrap', 'After fees and inflation', tb('cagRealT', 'cagRealKey'))}
${sec('cagProjWrap', 'If the growth continues', tb('cagProjT', 'cagProjKey'))}
${sec('cagGoalWrap', 'Reaching a goal', '            <p class="av-note" id="cagGoalT"></p>')}
${sec('cagCmpWrap', 'Compare growth rates', '            <div id="cagCmp"></div>\n            <p class="cb-note" id="cagCmpKey"></p>')}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="cagCopyTxt">Copy result</button></div>
          <div id="cagCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="cagHow"></ol>
        </div>`;
  const row = (a, b, c) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the CAGR calculator</h2>
        <p>Pick what you want to find. For the growth rate, type the starting value, the ending value and how long it took, in years, months or days. For the ending value or the starting value, type the rate instead of the value you are looking for. To find how long growth takes, type the start, the end and the rate. The result updates as you type, and the value can be money, customers, sales, followers or anything else that grows.</p>
        <p>Under <strong>Go advanced</strong> you can type two dates instead of a time, paste a list of values for each year, quarter or month, take off fees and inflation, carry the growth forward, check what rate a goal needs and compare up to three growths.</p>

        <h2 id="cagFormula">The CAGR formula</h2>
        <div class="formula">
          CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1
          <small>Ending value = starting value × (1 + CAGR)^years · years = ln(ending ÷ starting) ÷ ln(1 + CAGR) · months ÷ 12 or days ÷ 365.25 give the years</small>
        </div>

        <h2 id="cagExample">Worked example: ${m0(10000)} to ${m0(12000)}</h2>
        <table class="dtable">
          <thead><tr><th>Step</th><th>Value</th></tr></thead>
          <tbody>
            ${row('Starting value', m0(10000))}
            ${row('Ending value', m0(12000))}
            ${row('Time', '5 years')}
            ${row('Ending ÷ starting', '1.2')}
            ${row('1.2 to the power 1 ÷ 5', (Math.round(Math.pow(1.2, 0.2) * 1e4) / 1e4).toString())}
            ${row('Minus 1', pc(G1) + ' a year')}
            ${row('Total growth', '20%')}
            ${row('Simple average (20% ÷ 5)', '4%')}
          </tbody>
        </table>
        <p>The ${pc(G1)} is the CAGR. The simple average of 4% is higher because it ignores compounding: ${m0(10000)} growing ${pc(G1)} a year for 5 years is ${m0(12000)}, but growing 4% a year would give ${m0(10000 * Math.pow(1.04, 5))}.</p>`;
  const right = `
        <h2 id="cagWhat">What CAGR tells you</h2>
        <p>CAGR turns a start and an end into one yearly rate that is easy to compare. It is useful for revenue, a share price, a portfolio, a user count or any value you watch over time. It is not what happened in any single year: the path in between can be much bumpier. Paste a list of values under Go advanced to see the growth of each period next to the CAGR; for 100, 112, 130, 128 and 151 the average of the yearly rates is ${pc(SER.avg)} but the CAGR is ${pc(SER.annual)}.</p>

        <h2 id="cagTime">The same growth takes a different rate in a different time</h2>
        <p>${m0(1000)} that doubles in 5 years grows ${pc(GFULL)} a year. Doubling in 10 years takes ${pc(GTWICE)}, and in 2.5 years ${pc(GHALF)}. The strip under the result shows this for your own numbers. At about ${pc(7.2)} a year a value doubles in ${yr(H72)}, the idea behind the rule of 72.</p>

        <h2 id="cagExcel">CAGR in Excel</h2>
        <p>Excel has a function for it: <code>=RRI(nper, pv, fv)</code>, where nper is the number of periods, pv the starting value and fv the ending value. For ${m0(100)} growing to ${m0(800)} in 15 years, <code>=RRI(15, 100, 800)</code> returns ${(Math.round(G2 * 100) / 10000).toFixed(4)}, which is ${pc(G2)}. The same answer comes from <code>=(800/100)^(1/15)-1</code>. For months, use the number of months as nper and the rate you get is a monthly one; the calculator above turns months into years for you.</p>

        <h2 id="cagReverse">Reverse CAGR: the end value or the start</h2>
        <p>With a rate you can go either way. ${m0(5000)} growing ${pc(8)} a year for 10 years ends at ${m2(END8)}. To end at ${m0(20000)} after 10 years at ${pc(8)} you need to start with ${m2(START8)}. To double ${m0(1000)} at ${pc(7)} takes ${yr(T7)}. A goal of ${m0(20000)} from ${m0(10000)} in 8 years needs ${pc(GOALNEED)} a year.</p>

        <h2 id="cagLimits">Limits of CAGR</h2>
        <p>CAGR looks only at the first and the last value, so a big drop and recovery in between is invisible. It is not a forecast, and it ignores deposits and withdrawals: a ${m0(100)} that is ${m0(200)} after ten years is ${pc(G100)} a year only if nothing was added. For money going in and out use the <a href="/roi-calculator/">ROI calculator</a>; to see how regular deposits grow use the <a href="/compound-interest-calculator/">compound interest calculator</a>. A start of zero has no CAGR at all.</p>

        <h2>Related tools</h2>
        <p>To see the change between two numbers use the <a href="/percentage-change-calculator/">percentage change calculator</a>; for what a sum grows to with deposits, the <a href="/future-value-calculator/">future value calculator</a>.</p>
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
    <span class="mbar-lab" id="cagMLab">CAGR</span>
    <div class="mbar-vals"><b id="cagMVal">—</b></div>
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

    <h2 id="cagFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCagrCalc();</script>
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
const prev = { slug: '401k-calculator', menu: '401(k)', name: '401(k) Calculator', llms: '401(k) Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><path d="M6 23l7-7 5 4 8-11" stroke="#B5761F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="9" r="2.4" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the compound annual growth rate, the end value, the start value or the time needed</span></li>\n');
    return h;
  });
}
