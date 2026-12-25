const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /rule-of-72-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.r72Engine.
   Run: node md-files/gen-rule72-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['R72-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.r72Engine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const T = (r, m, c) => E.exactTime(r, m || 2, c || 'year');
const R72 = (r, m) => E.ruleTime(72, r, m || 2);
const ex8 = T(8), ex2 = T(2), ex3 = T(3), ex6 = T(6), ex7 = T(7), ex10 = T(10), ex20 = T(20), ex50 = T(50);
const RT = E.exactRate(10, 2, 'year');                  /* rate to double in 10 years */
const TRI8 = T(8, 3), CONT8 = T(8, 2, 'cont'), MON8 = T(8, 2, 'month');
const REAL = E.real(0.08, 0, 3) * 100, TREAL = T(REAL);
const FEE = E.real(0.07, 1, 0) * 100, TFEE = T(FEE), TNOFEE = T(7);
const AGE = Math.pow(1.08, 35);
const pctOff = (a, b) => f2(Math.abs(a / b - 1) * 100) + '%';
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Wikipedia, “Rule of 72”, read 2026-12-25: the exact formula ln 2 ÷ ln(1 + rate), the note that 72 is closest near 8% with yearly compounding, 70 near 2% and 69.3 for continuous compounding, the second-order rule, the use of the rule for halving through inflation or fees, and Luca Pacioli’s mention of it in 1494.</li>
          <li>The feature set was checked against the rule of 72 calculators of Omnicalculator, CalculatorSoup, Inch Calculator, Clark, MiniWebtool and Good Calculators, opened on 2026-12-25.</li>
        </ul>
        <p><small>The rule of 72 is a shortcut for steady compound growth. Real returns change from year to year, so this is not a forecast and not investment advice.</small></p>`;

const PG = {
  slug: 'rule-of-72-calculator', name: 'Rule of 72 Calculator', menu: 'Rule of 72', body: 'p-bmr p-cc p-r72',
  title: 'Rule of 72 Calculator: Years to Double Your Money',
  desc: 'Rule of 72 calculator: how long money takes to double at a given rate, or the rate you need. Exact figure beside it, halving by inflation, charts. Free.',
  h1: 'Rule of 72 Calculator', eyebrow: 'Doubling time · rate needed · halving by inflation',
  lead: `Type a <strong>growth rate</strong> to see how long money takes to double. The <strong>rule of 72</strong> divides 72 by the rate: at 8% a year that is <strong>${f2(R72(8))} years</strong>, and the exact figure is ${f2(ex8)} years. Or type a time to find the rate you need, or an inflation rate to see when money buys half as much.`,
  schema: 'Free rule of 72 calculator: years to double money at a given rate or the rate needed to double in a given time, with the exact figure, rules of 70, 69.3 and 115, any multiple, halving by inflation, compounding choices, fees and a comparison of rates.',
  llms: 'Free rule of 72 calculator: doubling time or the rate needed, exact and estimated, any multiple, halving by inflation, fees, ages and a comparison of rates.',
  card: 'How long money takes to double at a given rate, the rate you need, or when inflation halves it.',
  faqs: [
    ['What is the rule of 72?', 'It is a shortcut for doubling time: divide 72 by the growth rate in percent. At 8% a year money doubles in about 72 ÷ 8 = ' + f2(R72(8)) + ' years. The exact figure with yearly compounding is ' + f2(ex8) + ' years.'],
    ['How do I use the rule of 72 to find the rate?', 'Turn it around: rate = 72 ÷ years. To double in 10 years you need about 72 ÷ 10 = ' + f2(72 / 10) + '% a year. The exact rate is ' + f2(RT) + '%.'],
    ['How accurate is the rule of 72?', 'It is closest near 8%. At 2% the rule gives ' + f2(R72(2)) + ' years and the exact figure is ' + f2(ex2) + '; at 20% the rule gives ' + f2(R72(20)) + ' years and the exact figure is ' + f2(ex20) + '; at 50% it is ' + f2(R72(50)) + ' against ' + f2(ex50) + '. The chart under the result shows the gap at every rate.'],
    ['What is the exact doubling time formula?', 'Years = ln(2) ÷ ln(1 + rate ÷ 100). At 7% that is ' + f2(ex7) + ' years, where the rule of 72 says ' + f2(R72(7)) + '.'],
    ['Why 72 and not 69.3?', 'The pure math number is 100 × ln 2, about 69.3, which fits continuous compounding. With yearly compounding the best number rises with the rate, and 72 fits well near 8%. It also divides evenly by 2, 3, 4, 6, 8, 9 and 12, so it works in your head.'],
    ['What is the rule of 70?', 'The same shortcut with 70: it fits low rates better. At 2% the rule of 70 gives ' + f2(E.ruleTime(70, 2, 2)) + ' years, against an exact ' + f2(ex2) + '.'],
    ['What is the rule of 115?', 'It estimates tripling time: 115 ÷ rate. At 8% that is ' + f2(115 / 8) + ' years; the exact figure is ' + f2(TRI8) + '. Type 3 in “How many times to grow” to see it.'],
    ['How long until inflation halves my money?', 'Divide 72 by the inflation rate. At 3% prices double and money buys half in about ' + f2(R72(3)) + ' years; the exact figure is ' + f2(ex3) + ' years. Pick “Halve” in the first row.'],
    ['Does the rule of 72 work with monthly interest?', 'It is built for yearly compounding. 8% compounded monthly doubles in ' + f2(MON8) + ' years and compounded continuously in ' + f2(CONT8) + ' years, against ' + f2(ex8) + ' for yearly. Pick the compounding under Go advanced.'],
    ['How do fees change doubling time?', 'A fee comes off the growth. At 7% a year money doubles in ' + f2(TNOFEE) + ' years; with a 1% yearly fee the growth is ' + f2(FEE) + '% and it takes ' + f2(TFEE) + ' years.'],
    ['How long does it take to double in real terms?', 'Take inflation out first. 8% growth with 3% inflation is ' + f2(REAL) + '% a year in buying power, so doubling your buying power takes ' + f2(TREAL) + ' years instead of ' + f2(ex8) + '.'],
    ['Can I use it for months or days?', 'Yes. Set “The rate is per” to Month or Day under Go advanced. 2% a month doubles in about ' + f2(R72(2)) + ' months, exactly ' + f2(ex2) + '.'],
    ['Where does the rule of 72 come from?', 'Luca Pacioli mentioned it in 1494, in a book on arithmetic. He did not derive it, which suggests it was already known.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/cagr-calculator/', 'CAGR Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/simple-interest-calculator/', 'Simple Interest Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>']]
};

const tf = (id, label, unit, ph, noteId, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? `<span id="${labId}">${label}</span>` : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const wrapF = (id, inner) => `<div id="${id}">${inner}</div>`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const curSel = `<div class="csel sl-cur" id="r72Cur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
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
        <div class="sl-head"><h2 class="card-h2">Your growth</h2>${curSel}</div>
        ${mkSeg('r72Find', 'What do you want to find?', [['time', 'Time to double'], ['rate', 'Rate needed'], ['halve', 'Halve']], 'time')}
        ${note('r72FindNote')}
        ${wrapF('r72RateF', tf('r72Rate', 'Growth rate each year', '%', 'e.g. 8', 'r72RateNote', 'r72RateLab'))}
        ${wrapF('r72YearsF', tf('r72Years', 'Number of years', '', 'e.g. 10', 'r72YearsNote', 'r72YearsLab'))}
        ${tf('r72Mult', 'How many times to grow', 'optional', 'e.g. 2', 'r72MultNote', 'r72MultLab')}
        ${tf('r72Amt', 'Starting amount', '$', 'e.g. 10,000', 'r72AmtNote')}
        <div class="res-hint" id="r72Hint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="r72AdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Period and compounding')}
          ${mkSeg('r72Unit', 'The rate is per', [['year', 'Year'], ['month', 'Month'], ['day', 'Day']], 'year')}
          ${note('r72UnitNote')}
          ${csel('r72Comp', 'Interest is added', [['year', 'Once a year'], ['month', 'Every month'], ['day', 'Every day'], ['cont', 'Continuously']])}
          ${note('r72CompNote')}
          ${grp('A target, inflation and fees')}
          ${wrapF('r72GoalF', tf('r72Goal', 'Target amount', '$', 'e.g. 50,000', 'r72GoalNote'))}
          ${tf('r72Infl', 'Inflation each year', '%', 'e.g. 3', 'r72InflNote')}
          ${tf('r72Fee', 'Fee each year', '%', 'e.g. 1', 'r72FeeNote')}
          ${grp('Doublings by age')}
          ${tf('r72Age', 'Your age', '', 'e.g. 30', 'r72AgeNote')}
          ${tf('r72Until', 'Target age', '', 'e.g. 65', 'r72UntilNote')}
          ${grp('Compare with other rates')}
          ${tf('r72B', 'Rate B', '%', 'e.g. 6', 'r72BNote')}
          ${tf('r72C', 'Rate C', '%', 'e.g. 10', 'r72CNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="r72Clear" type="button">Clear fields</button>
          <button class="advbtn" id="r72AdvBtn" type="button">
            <span id="r72AdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="r72-ex">Try: <button class="linkbtn" type="button" data-ex="time:8">8% return</button><button class="linkbtn" type="button" data-ex="rate:10">Double in 10 years</button><button class="linkbtn" type="button" data-ex="halve:3">3% inflation</button></p>`;
  const empty = 'Type the growth rate to see the result.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="r72Lab">Time to double</div>
          <div class="res-big"><span id="r72Big">—</span></div>
          <div class="res-sub" id="r72Sub">${empty}</div>
        </div>
        <div id="r72Body" style="display:none">
          <p class="res-tip adv-tip" id="r72Tip"></p>
          <div id="r72StairWrap">
            <p class="bm-h" id="r72StairH">Doubling after doubling</p>
            <div id="r72Stair"></div>
${tb('r72MileT')}
          </div>
${sec('r72RulesWrap', 'The rules side by side', tb('r72RulesT', 'r72RulesKey'))}
${sec('r72CurveWrap', '<span id="r72CurveH">The shortcut against the exact time, in years</span>', '            <div id="r72Curve"></div>')}
${sec('r72ErrWrap', 'How far off each rule is, in percent', '            <div id="r72Err"></div>')}
          <div id="r72RateWrap">
            <p class="bm-h" id="r72RateH">Time at other rates</p>
${tb('r72RateT')}
          </div>
${sec('r72RealWrap', 'After fees and inflation', tb('r72RealT', 'r72RealKey'))}
${sec('r72AgeWrap', 'Doublings before your target age', '            <p id="r72AgeT1"></p>\n' + tb('r72AgeT'))}
${sec('r72CmpWrap', 'Compare rates', '            <div id="r72Cmp"></div>\n            <p class="cb-note" id="r72CmpKey"></p>')}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="r72CopyTxt">Copy result</button></div>
          <div id="r72CopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="r72How"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the rule of 72 calculator</h2>
        <p>Type the growth rate to see how long money takes to double. Pick <strong>Rate needed</strong> to type the time you have instead, or <strong>Halve</strong> to type an inflation rate and see when money buys half as much. Add a starting amount to see the result in money, or change the 2 to any other multiple: 3 to triple, 10 for ten times.</p>
        <p>Under <strong>Go advanced</strong> you can switch to a monthly or daily rate, change how often interest is added, type a target amount, take off inflation and fees, see how many doublings fit before a target age and compare two more rates.</p>

        <h2 id="r72Formula">The rule of 72 formula</h2>
        <div class="formula">
          Years to double ≈ 72 ÷ rate
          <small>Rate needed ≈ 72 ÷ years · Exact: years = ln 2 ÷ ln(1 + rate ÷ 100) · Exact rate = (2 ^ (1 ÷ years) − 1) × 100</small>
        </div>

        <h2 id="r72Example">Worked example: ${m0(10000)} at 8%</h2>
        <table class="dtable">
          <thead><tr><th>Grown to</th><th>After (exact)</th><th>Amount</th></tr></thead>
          <tbody>
            ${[1, 2, 3].map((k) => row([Math.pow(2, k) + '×', f2(ex8 * k) + ' years', m0(10000 * Math.pow(2, k))])).join('\n            ')}
          </tbody>
        </table>
        <p>The rule of 72 says 72 ÷ 8 = ${f2(R72(8))} years for the first doubling, ${pctOff(R72(8), ex8)} below the exact ${f2(ex8)} years.</p>

        <h2 id="r72Ages">Doublings before retirement</h2>
        <p>At 8% a year, money left from age 30 to age 65 has 35 years, which is ${f2(35 / ex8)} doublings: it grows ${f2(AGE)} times. Type your age and target age under Go advanced to see the same for your rate.</p>`;
  const right = `
        <h2 id="r72Table">Rule of 72 against the exact doubling time</h2>
        <table class="dtable">
          <thead><tr><th>Yearly rate</th><th>Rule of 72</th><th>Exact</th></tr></thead>
          <tbody>
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20].map((r) => row([r + '%', f2(R72(r)) + ' years', f2(T(r)) + ' years'])).join('\n            ')}
          </tbody>
        </table>

        <h2 id="r72Which">Which number: 72, 70 or 69.3?</h2>
        <p>Use <strong>72</strong> for typical investment returns near 8%, <strong>70</strong> for low rates near 2% such as inflation or population growth, and <strong>69.3</strong> for continuous compounding. The result shows all three next to the exact figure and names the closest one for your rate.</p>

        <h2 id="r72Limits">Limits of the rule</h2>
        <p>It assumes one steady rate and no money added or taken out. With deposits use the <a href="/compound-interest-calculator/">compound interest calculator</a>; to work out the steady rate behind a real start and end value use the <a href="/cagr-calculator/">CAGR calculator</a>. Simple interest, which earns nothing on past interest, takes 100 ÷ rate years to double: see the <a href="/simple-interest-calculator/">simple interest calculator</a>.</p>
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
    <span class="mbar-lab" id="r72MLab">Time to double</span>
    <div class="mbar-vals"><b id="r72MVal">—</b></div>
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

    <h2 id="r72Faq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initR72Calc();</script>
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
const prev = { slug: 'cagr-calculator', menu: 'CAGR', name: 'CAGR Calculator', llms: 'CAGR Calculator' };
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — how long money takes to double, the rate you need, or when inflation halves it</span></li>\n');
    return h;
  });
}
