const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /raise-calculator/ and registers it under Money & Finance. Numbers in the text come from the salary and pay engines.
   Run: node md-files/gen-raise-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'SALARY-ENGINE', 'RAISE-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.rzEngine, SE = CalcThis.salaryEngine, PE = CalcThis.payEngine;
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const TH = (g) => SE.takeHome(PE, g, 'single', '');
const tA = TH(54000), tB = TH(56700);                    /* 54,000 to 56,700, single, federal only */
const keep = tB.net - tA.net;
const five = E.project(56700, [5], 5), extra5 = five.reduce((a, b) => a + b, 0) - 5 * 54000;
const real53 = (1.05 / 1.03 - 1) * 100;
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Take-home figures: IRS Publication 15-T (2026) percentage method and the 2026 Social Security wage base of $184,500, the same engine as our paycheck calculator. State figures follow each state’s withholding formula as built there.</li>
          <li>The feature set was checked against the pay raise calculators of Omnicalculator, Inch Calculator, TheCalculatorSite, calculator.academy, RemoteLaws and pay-raise-calculator.pages.dev, opened on 2026-12-25.</li>
        </ul>
        <p><small>Take-home figures are estimates of withholding with a standard W-4 and no other deductions. Your payslip can differ.</small></p>`;

const PG = {
  slug: 'raise-calculator', name: 'Raise Calculator', menu: 'Raise', body: 'p-bmr p-cc p-rz',
  title: 'Raise Calculator: New Pay, Percent and Take-Home',
  desc: 'Raise calculator: your new pay or raise percent by hour, month and year, what you keep after tax by state, inflation and years of raises. Free.',
  h1: 'Raise Calculator', eyebrow: 'Pay raise · salary raise · take-home after tax',
  lead: `Type your <strong>pay</strong> and the <strong>raise</strong> to see your new pay by the hour, month and year. A 5% raise on $4,500 a month adds $225, taking the year from $54,000 to $56,700. The calculator also shows how much of the raise you keep after tax, and what it is worth after inflation.`,
  schema: 'Free raise calculator: new pay, raise percent or pay before the raise for any pay period, take-home change by state, inflation, years of raises, two offers, raise against bonus.',
  llms: 'Free raise calculator: new pay or raise percent by any pay period, what you keep after tax by state, inflation, years of raises, two offers and raise against bonus.',
  card: 'Your new pay after a raise, what you keep after tax, and what it adds up to over the years.',
  faqs: [
    ['How do I calculate a raise?', 'Multiply your pay by 1 plus the raise. A 5% raise on $54,000 is $54,000 × 1.05 = ' + m0(56700) + ', which is $2,700 more a year and $225 more a month.'],
    ['How do I work out my raise percentage?', 'Subtract the old pay from the new pay, divide by the old pay and multiply by 100. From $50,000 to $53,000 is $3,000 ÷ $50,000 = 6%. Pick “Raise %” in the first row.'],
    ['How do I find my pay before the raise?', 'Divide the new pay by 1 plus the raise. $56,700 after a 5% raise was $56,700 ÷ 1.05 = $54,000. Taking 5% off $56,700 gives the wrong answer, $53,865.'],
    ['How much is a 3% raise on $20 an hour?', 'It is 60 cents an hour, taking you to $20.60. At 40 hours a week for 52 weeks that is $1,248 more a year.'],
    ['How much of a raise do I keep after tax?', 'It depends on your bracket and state. For a single person going from $54,000 to $56,700, with federal tax and no state tax, about ' + m0(keep) + ' of the $2,700 is left.'],
    ['Can a raise ever lower my take-home pay?', 'Not through tax brackets: a higher rate applies only to the money above the bracket line, not to all your pay. Benefits or credits with income limits are a different matter and are not part of this calculator.'],
    ['What is a real raise?', 'It is the raise after inflation: (1 + raise) ÷ (1 + inflation) − 1. A 5% raise with 3% inflation is a real raise of ' + f2(real53) + '%.'],
    ['How do raises add up over several years?', 'Each raise builds on the last. Starting at $54,000 with 5% a year, the fifth year pays ' + m0(five[4]) + ', and the five years together pay ' + m0(extra5) + ' more than staying at $54,000.'],
    ['Is a bonus better than a raise?', 'A bonus is paid once; a raise repeats and later raises build on it. A $2,000 bonus is passed by a $2,700 raise in about 9 months. Type a bonus under Go advanced.'],
    ['How do I compare two offers?', 'Under Go advanced type a second raise percent as offer B, with its later raises if they differ. The chart shows both, shades the gap and totals the difference.'],
    ['What is an hourly raise worth a year?', 'At 40 hours a week and 52 weeks, multiply the hourly raise by 2,080. $1 more an hour is $2,080 more a year.'],
    ['Does this work outside the United States?', 'Yes for the pay figures: pick your currency. The take-home estimate uses US federal and state rules, so it shows for US dollars only.']
  ],
  pills: [['/salary-calculator/', 'Salary Calculator', '<path d="M4 7h16v10H4zM12 10v4"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'], ['/percentage-change-calculator/', 'Percentage Change Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/overtime-calculator/', 'Overtime Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
};

const tf = (id, label, unit, ph, noteId, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? `<span id="${labId}">${label}</span>` : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const wrapF = (id, inner) => `<div id="${id}">${inner}</div>`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const curSel = `<div class="csel sl-cur" id="rzCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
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

  const perOpts = E.PERS.map((p) => [p[0], p[1]]);
  const perSel = (id, label, opts, def) => csel(id, label, [opts.find((o) => o[0] === def)].concat(opts.filter((o) => o[0] !== def)));
  const two = (a, b) => `<div class="two"><div>${a}</div><div>${b}</div></div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your raise</h2>${curSel}</div>
        ${mkSeg('rzFind', 'What do you want to find?', [['new', 'New pay'], ['pct', 'Raise %'], ['old', 'Old pay']], 'new')}
        ${note('rzFindNote')}
        ${wrapF('rzPayF', tf('rzPay', 'Current pay', '$', 'e.g. 54,000', 'rzPayNote'))}
        ${wrapF('rzNewF', tf('rzNew', 'New pay', '$', 'e.g. 56,700', 'rzNewNote'))}
        ${perSel('rzPer', 'Pay is per', perOpts, 'year')}
        ${note('rzPerNote')}
        ${wrapF('rzRaiseF', mkSeg('rzType', 'The raise is given as', [['pct', 'Percent'], ['amt', 'Amount']], 'pct') + tf('rzRaise', 'Raise percent', '', 'e.g. 5', 'rzRaiseNote', 'rzRaiseLab'))}
        ${wrapF('rzAmtPerF', csel('rzAmtPer', 'Raise amount is per', [['same', 'Same as the pay'], ['hour', 'Hour'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']]) + note('rzAmtPerNote'))}
        ${two(tf('rzHpw', 'Hours per week', '', '40', 'rzHpwNote'), tf('rzWpy', 'Weeks per year', '', '52', 'rzWpyNote'))}
        <div class="res-hint" id="rzHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="rzAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${tf('rzDpw', 'Days per week', '', '5', 'rzDpwNote')}
          <div id="rzTakeIn">
          ${grp('Take-home after tax')}
          ${mkSeg('rzStatus', 'Filing status', [['single', 'Single'], ['married', 'Married, joint'], ['hoh', 'Head of household']], 'single')}
          ${note('rzStatusNote')}
          <div class="fld"><span class="lab">State</span><div class="st-ta"><div class="inp"><input id="rzStateIn" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="rzStateList" aria-label="State" placeholder="Type to pick a state"><input id="rzState" type="hidden" value=""></div><div class="st-ta-list" id="rzStateList" role="listbox" style="display:none"></div></div></div>
          ${note('rzStateNote')}
          ${csel('rzPpy', 'Paid', [['biweek', 'Every 2 weeks'], ['week', 'Every week'], ['semimonth', 'Twice a month'], ['month', 'Once a month']])}
          ${note('rzPpyNote')}
          ${tf('rzTarget', 'Take-home you want per paycheck', '$', 'e.g. 2,000', 'rzTargetNote')}
          </div>
          ${grp('Inflation and the years ahead')}
          ${tf('rzInfl', 'Inflation each year', '%', 'e.g. 3', 'rzInflNote')}
          ${tf('rzYears', 'Number of years', '', '5', 'rzYearsNote')}
          ${tf('rzLater', 'Raise in later years', '%', 'e.g. 3 or 4, 3, 2', 'rzLaterNote')}
          ${grp('A second offer or a bonus')}
          ${tf('rzB', 'Offer B raise', '%', 'e.g. 8', 'rzBNote')}
          ${tf('rzBLater', 'Offer B raise in later years', '%', 'e.g. 2', 'rzBLaterNote')}
          ${tf('rzBonus', 'One-time bonus', '$', 'e.g. 2,000', 'rzBonusNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="rzClear" type="button">Clear fields</button>
          <button class="advbtn" id="rzAdvBtn" type="button">
            <span id="rzAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="rz-ex">Try: <button class="linkbtn" type="button" data-ex="new:month:4500:5">5% on $4,500 a month</button><button class="linkbtn" type="button" data-ex="new:hour:20:3">3% on $20 an hour</button><button class="linkbtn" type="button" data-ex="pct:year:50000:53000">$50,000 to $53,000</button></p>`;
  const empty = 'Type your current pay to see the result.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="rzLab">Your new pay</div>
          <div class="res-big"><span id="rzBig">—</span></div>
          <div class="res-sub" id="rzSub">${empty}</div>
        </div>
        <div id="rzBody" style="display:none">
          <p class="res-tip adv-tip" id="rzTip"></p>
${sec('rzPerWrap', 'Every pay period, before tax', tb('rzPerT'))}
          <div id="rzTakeWrap">
            <p class="bm-h" id="rzTakeH">Where each raise dollar goes</p>
            <div class="rz-bar" id="rzBar"></div>
            <div class="rz-key" id="rzBarKey"></div>
${tb('rzTakeT', 'rzTakeKey')}
          </div>
          <p class="cb-note" id="rzNoTax" style="display:none">Take-home after tax is shown for US dollars only.</p>
${sec('rzInflWrap', 'Against inflation', tb('rzInflT', 'rzInflKey'))}
${sec('rzTargetWrap', 'Raise needed for your take-home', tb('rzTargetT', 'rzTargetKey'))}
          <div id="rzYearsWrap">
            <p class="bm-h" id="rzYearsH">Your pay over 5 years</p>
            <div id="rzChart"></div>
${tb('rzYearsT', 'rzYearsKey')}
          </div>
${sec('rzBonusWrap', 'Raise or bonus', tb('rzBonusT', 'rzBonusKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="rzCopyTxt">Copy result</button></div>
          <div id="rzCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="rzHow"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the raise calculator</h2>
        <p>Type your current pay, choose what it is per (hour, day, week, 2 weeks, half month, month or year) and type the raise as a percent or an amount. Pick <strong>Raise %</strong> to type your pay before and after, or <strong>Old pay</strong> to work backwards from your new pay.</p>
        <p>Under <strong>Go advanced</strong> you can add your state and filing status, inflation, later raises, a second offer, a one-time bonus and a take-home target.</p>

        <h2 id="rzFormula">Raise formulas</h2>
        <div class="formula">
          New pay = pay × (1 + raise ÷ 100)
          <small>Raise percent = (new − old) ÷ old × 100 · Pay before = new ÷ (1 + raise ÷ 100) · Real raise = (1 + raise) ÷ (1 + inflation) − 1</small>
        </div>

        <h2 id="rzExample">Worked example: 5% on $54,000</h2>
        <table class="dtable">
          <thead><tr><th>Yearly figure</th><th>Before</th><th>After</th></tr></thead>
          <tbody>
            ${row(['Pay', m0(54000), m0(56700)])}
            ${row(['Federal income tax', m0(tA.fed), m0(tB.fed)])}
            ${row(['Social Security and Medicare', m0(tA.ss + tA.med), m0(tB.ss + tB.med)])}
            ${row(['Take-home', m0(tA.net), m0(tB.net)])}
          </tbody>
        </table>
        <p>Single, federal tax only, 2026. The raise is $2,700 and about ${m0(keep)} of it reaches your account.</p>`;
  const right = `
        <h2 id="rzTable">Raise table: new yearly pay</h2>
        <table class="dtable">
          <thead><tr><th>Pay now</th><th>3%</th><th>5%</th><th>10%</th></tr></thead>
          <tbody>
            ${[30000, 40000, 50000, 60000, 75000, 100000].map((p) => row([m0(p), m0(p * 1.03), m0(p * 1.05), m0(p * 1.1)])).join('\n            ')}
          </tbody>
        </table>

        <h2 id="rzHourly">Hourly raises in a year</h2>
        <table class="dtable">
          <thead><tr><th>Raise an hour</th><th>A month</th><th>A year</th></tr></thead>
          <tbody>
            ${[0.5, 1, 1.5, 2, 3, 5].map((h) => row([m2(h), m2(h * 2080 / 12), m0(h * 2080)])).join('\n            ')}
          </tbody>
        </table>
        <p>At 40 hours a week for 52 weeks. For other pay conversions see the <a href="/salary-calculator/">salary calculator</a>; for one full payslip see the <a href="/paycheck-calculator/">paycheck calculator</a>.</p>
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
    <span class="mbar-lab" id="rzMLab">Your new pay</span>
    <div class="mbar-vals"><b id="rzMVal">—</b></div>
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

    <h2 id="rzFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initRaiseCalc();</script>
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
const prev = { slug: 'rule-of-72-calculator', menu: 'Rule of 72', name: 'Rule of 72 Calculator', llms: 'Rule of 72 Calculator' };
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — your new pay after a raise, what you keep after tax and what it adds up to</span></li>\n');
    return h;
  });
}
