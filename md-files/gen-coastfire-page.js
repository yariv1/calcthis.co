const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /coast-fire-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.cfEngine.
   Research: md-files/calcthis-coastfire-research.md. Run: node md-files/gen-coastfire-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/cf-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* COAST-ENGINE:START */'), blk.indexOf('/* COAST-ENGINE:END */')));
const E = CalcThis.cfEngine;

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
const pc = (x) => (Math.round(x * 100) / 100).toFixed(2) + '%';
const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers (defaults: 7% return, 3% inflation, 4% withdrawal) ---------- */
const P0 = { wr: 0.04, life: 0, leave: 0, g: 0, oth: 0, ss: 0, ssAge: null, part: 0, partAge: null };
const AGE = 30, RET = 65, N = RET - AGE, SP = 60000, INV = 50000, MO = 500;
const RR = E.real(0.07, 0.03), T1 = E.target(Object.assign({}, P0, { g: RR }), RET, SP), C1 = E.need(T1, RR, N, 0);
const T6 = T1, C6 = E.need(T6, 0.06, N, 0);
const PJ = E.project(T1, RR, N, { inv: INV, month: MO, rise: 0, after: 0, lump: 0, lumpAge: null, age: AGE });
const COASTAGE = PJ.coastK === null ? null : AGE + PJ.coastK;
const RETS = [4, 5, 6, 7, 8].map((r) => { const rr = E.real(r / 100, 0.03); return [r, E.need(E.target(Object.assign({}, P0, { g: rr }), RET, SP), rr, N, 0)]; });
const AGES = [50, 55, 60, 65, 70].map((R) => { const T = E.target(P0, R, SP); return [R, T, E.need(T, RR, R - AGE, 0)]; });
const EARLY = E.earliest(Object.assign({}, P0, { g: RR }), AGE, RR, 250000, SP, AGE + 1);
const BAR = E.target(Object.assign({}, P0, { g: RR, ss: 24000, ssAge: 67 }), 60, SP);
const BARC = E.need(BAR, RR, 60 - AGE, 0), NOBAR = E.target(Object.assign({}, P0, { g: RR }), 60, SP), NOBARC = E.need(NOBAR, RR, 60 - AGE, 0);
const BT = E.target(Object.assign({}, P0, { g: RR, part: 20000, partAge: 62 }), 60, SP), BTC = E.need(BT, RR, 60 - AGE, 0);
const SOON = E.monthlyFor(T1, RR, N, 10, INV);
if (Math.abs(T1 - 1500000) > 0.5 || Math.abs(E.need(1e6, E.real(0.07, 0.03), 35, 0) - 263554.63) > 0.02 || Math.abs(C6 - 195157.83) > 0.02) throw new Error('example numbers missing');
const LINK = {
  nw: 'https://www.nerdwallet.com/calculator/coast-fire-calculator',
  mw: 'https://miniwebtool.com/coast-fire-calculator/',
  ch: 'https://clark.com/',
  ss: 'https://www.ssa.gov/benefits/retirement/planner/agereduction.html'
};
void LINK;

const PG = {
  slug: 'coast-fire-calculator', name: 'Coast FIRE Calculator', menu: 'Coast FIRE', body: 'p-bmr p-cc p-cf',
  title: 'Coast FIRE Calculator: Your Number and Coast Age',
  desc: 'Coast FIRE calculator: the amount to invest today so growth alone funds retirement, your progress, the age you coast and what to save to get there.',
  eyebrow: 'Can you stop saving and still retire on time?',
  lead: `Type your age, the age you want to retire and what you expect to spend each year in retirement. A ${AGE}-year-old who wants to retire at ${RET} on ${m0(SP)} a year needs <strong>${m0(C1)}</strong> invested today, and then growth alone takes it to the ${m0(T1)} target. Type what you have invested to see how close you are. Go advanced for benefits, part-time work and a plan to a set age.`,
  schema: 'Free Coast FIRE calculator: the amount you need invested today so growth alone reaches your retirement target, your progress, the age you reach Coast FIRE, the monthly saving that gets you there sooner, the coast number for every retirement age, Social Security and part-time income, and a year-by-year table in today’s money.',
  llms: 'Free Coast FIRE calculator: the amount to have invested today so growth alone funds retirement, your progress, your coast age, the monthly saving to get there sooner, Social Security and part-time income, and a year-by-year table.',
  card: 'Your Coast FIRE number, progress and coast age.',
  li: 'the amount to have invested today so growth alone funds retirement, your progress and coast age',
  faqs: [
    ['What is Coast FIRE?', 'Coast FIRE means you already have enough invested that, with no more saving, growth alone takes it to your retirement target by the age you choose. You still earn enough to pay today’s bills, but you no longer have to save for retirement. For retiring at ' + RET + ' on ' + m0(SP) + ' a year, that number at age ' + AGE + ' is ' + m0(C1) + ' (7% return, 3% inflation).'],
    ['How do you calculate your Coast FIRE number?', 'First find the retirement target: yearly spending ÷ withdrawal rate, so ' + m0(SP) + ' ÷ 4% = ' + m0(T1) + '. Then divide it by (1 + return after inflation) for each year until you retire: ' + m0(T1) + ' ÷ ' + (1 + RR).toFixed(5) + '^' + N + ' = ' + m0(C1) + '. With no inflation taken out and a 6% return the same target needs ' + m0(C6) + ' today.'],
    ['What return should I use?', 'The calculator uses 7% before inflation and 3% inflation by default, which is a 3.88% return in today’s money. The return is your assumption, not a promise. The table of returns on the page shows the coast number at 4% to 8%: at 4% you need ' + m0(RETS[0][1]) + ' and at 8% ' + m0(RETS[4][1]) + '.'],
    ['What is the 4% rule and can I change it?', 'The 4% rule says you can take out about 4% of your savings in the first year of retirement and raise it with inflation. That is the same as saving 25 times your yearly spending. It is a rule of thumb, and you can type your own withdrawal rate, or plan the money to last to a set age instead.'],
    ['What is Barista FIRE and how does it change the number?', 'Barista FIRE means you retire from a full-time job but earn part-time income for some years. The part-time income lowers what your savings must pay. Retiring at 60 on ' + m0(SP) + ' and earning ' + m0(20000) + ' a year until 62 lowers the coast number at age ' + AGE + ' from ' + m0(NOBARC) + ' to ' + m0(BTC) + '.'],
    ['How do Social Security or a pension change it?', 'A benefit that starts later lowers the target, because your savings only have to cover the gap until it starts. Retiring at 60 with ' + m0(24000) + ' a year from age 67 lowers the coast number at age ' + AGE + ' from ' + m0(NOBARC) + ' to ' + m0(BARC) + '. The benefit is counted in today’s money.'],
    ['Is Coast FIRE the same as FIRE?', 'No. FIRE means you can stop working now because your savings pay your spending. Coast FIRE means you can stop saving now and keep earning only enough to live on until the money has grown. The coast number is always smaller than the FIRE number, and the gap grows the more years you have.'],
    ['Does this calculator give financial advice?', 'No. It works out a number from the figures you type, using steady yearly returns. Real returns vary, taxes and fees are not included, and spending changes. Use it to compare plans, not as a promise.']
  ],
  pills: [['/401k-calculator/', '401(k) Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/rule-of-72-calculator/', 'Rule of 72 Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/rmd-calculator/', 'RMD Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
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

  const curSel = `<div class="csel sl-cur" id="cfCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your plan</h2>${curSel}</div>
        ${tf('cfAge', 'Your age now', '', 'e.g. 30', 'cfAgeNote', 'numeric')}
        ${tf('cfRetAge', 'Age you want to retire', '', 'e.g. 65', 'cfRetNote', 'numeric')}
        ${tf('cfSpend', 'Yearly spending in retirement', '$', 'e.g. 60,000', 'cfSpendNote')}
        ${tf('cfInv', 'What you have invested now', '$', 'e.g. 50,000', 'cfInvNote')}
        ${tf('cfMonth', 'What you save each month', '$', 'e.g. 500', 'cfMonthNote')}
        <div class="res-hint" id="cfHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="cfAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Growth')}
          ${tf('cfRate', 'Yearly return, before inflation', '%', 'e.g. 7', 'cfRateNote')}
          ${tf('cfInfl', 'Inflation a year', '%', 'e.g. 3', 'cfInflNote')}
          ${grp('How the target is set')}
          ${tf('cfWr', 'Withdrawal rate', '%', 'e.g. 4', 'cfWrNote')}
          ${tf('cfLife', 'Or plan the money to last to age', '', 'e.g. 90', 'cfLifeNote', 'numeric')}
          ${tf('cfPost', 'Yearly return once retired', '%', 'e.g. 5', 'cfPostNote')}
          ${tf('cfLeave', 'Share of the money left at the end', '%', 'e.g. 0', 'cfLeaveNote')}
          ${grp('Income in retirement')}
          ${tf('cfSs', 'Social Security or pension, per year', '$', 'e.g. 24,000', 'cfSsNote')}
          ${tf('cfSsAge', 'Age it starts', '', 'e.g. 67', 'cfSsAgeNote', 'numeric')}
          ${tf('cfOth', 'Other yearly income', '$', 'e.g. 10,000', 'cfOthNote')}
          ${tf('cfPart', 'Part-time income, per year', '$', 'e.g. 20,000', 'cfPartNote')}
          ${tf('cfPartAge', 'Age the part-time work stops', '', 'e.g. 62', 'cfPartAgeNote', 'numeric')}
          ${grp('Your saving')}
          ${tf('cfRise', 'Yearly rise in your saving', '%', 'e.g. 2', 'cfRiseNote')}
          ${tf('cfAfter', 'Share you keep saving once you coast', '%', 'e.g. 0', 'cfAfterNote')}
          ${tf('cfLump', 'A lump sum you expect', '$', 'e.g. 50,000', 'cfLumpNote')}
          ${tf('cfLumpAge', 'Age you receive it', '', 'e.g. 45', 'cfLumpAgeNote', 'numeric')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cfClear" type="button">Clear fields</button>
          <button class="advbtn" id="cfAdvBtn" type="button">
            <span id="cfAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="cfEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cfLab">Your Coast FIRE number</div>
          <div class="res-big"><span id="cfBig">—</span></div>
          <div class="res-sub" id="cfSub">Type your age, the age you want to retire and your yearly spending.</div>
        </div>
        <div id="cfBody" style="display:none">
          <p class="res-tip adv-tip" id="cfTip"></p>
${sec('cfKeyWrap', 'Your numbers', tb('cfKeyT', 'cfKeyKey'))}
${sec('cfChartWrap', 'Your savings against the coast number', '            <div id="cfChart"></div>\n            <p class="cb-note" id="cfChartKey" style="display:none"></p>')}
${sec('cfLadderWrap', 'What each retirement age needs', '            <div id="cfLadder"></div>\n            <p class="cb-note" id="cfLadderKey" style="display:none"></p>\n' + tb('cfAgesT', null))}
${sec('cfRetWrap', 'The coast number at other returns', tb('cfRetT', 'cfRetKey'))}
${sec('cfSoonWrap', 'Reach Coast FIRE sooner', tb('cfSoonT', 'cfSoonKey'), true)}
${sec('cfSchWrap', 'Year by year', tb('cfSchT', 'cfSchKey') + '\n            <p class="prv-ex"><button class="linkbtn" id="cfFut" type="button">Show in future money</button></p>')}
          <div class="cc-tools prv-tools" id="cfTools"><button class="linkbtn" type="button" data-copy="cfCopyTxt">Copy result</button></div>
          <div id="cfCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="cfHowH">How it is worked out</p>
          <ol class="prv-steps" id="cfHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the Coast FIRE calculator</h2>
        <p>Type your age, the age you want to retire and what you expect to spend each year in retirement, in today’s money. Add what you have invested and what you save each month to see your progress and the age you reach Coast FIRE. The calculator takes the return after inflation, so every amount on the page is in today’s money.</p>
        <p><strong>Go advanced</strong> lets you change the return, inflation and withdrawal rate, plan the money to last to a set age, add Social Security or a pension that starts later, earn part-time income in the first years, raise your saving each year, keep saving a share after you coast and add a lump sum.</p>

        <h2 id="cfFormula">How the Coast FIRE number is calculated</h2>
        <div class="formula">
          Coast FIRE number = retirement target ÷ (1 + return after inflation)^years
          <small>retirement target = yearly spending from savings ÷ withdrawal rate</small>
        </div>
        <p>For ${m0(SP)} a year and a 4% withdrawal rate the target is ${m0(T1)}, which is 25 times the spending. At 7% return and 3% inflation the return in today’s money is ${pc(RR * 100)}. With ${N} years to go, ${m0(T1)} ÷ ${(1 + RR).toFixed(5)}^${N} = <strong>${m0(C1)}</strong>.</p>

        <h2 id="cfExample">Worked example: the number for each retirement age</h2>
        <p>Age ${AGE}, ${m0(SP)} a year, 4% withdrawal rate, ${pc(RR * 100)} return after inflation.</p>
        ${table(['Retire at', 'Target', 'Coast number today'], AGES.map((a) => row('Age ' + a[0], m0(a[1]), m0(a[2]))))}
        <p>The target does not change with your retirement age, because spending does not. The coast number falls as you add years, because each year of growth does more of the work.</p>`;
  const right = `
        <h2 id="cfReturnH">How much the return matters</h2>
        <p>The return you assume changes the number a lot. Retiring at ${RET} from age ${AGE} on ${m0(SP)} a year, with 3% inflation:</p>
        ${table(['Yearly return', 'Coast number today'], RETS.map((r) => row(r[0] + '%', m0(r[1]))))}
        <p>A return that is one point lower needs a noticeably larger amount today. Use a return you would be comfortable with if the market does worse than the average.</p>

        <h2 id="cfBenefitH">Social Security, a pension or part-time work</h2>
        <p>A benefit that starts later only has to be covered by your savings until it starts. Retiring at 60 from age ${AGE} with ${m0(24000)} a year from age 67 lowers the coast number from ${m0(NOBARC)} to ${m0(BARC)}. Earning ${m0(20000)} a year part-time until 62 lowers it to ${m0(BTC)}. Type the amounts under Go advanced.</p>

        <h2 id="cfSoonH">Getting there sooner</h2>
        <p>With ${m0(INV)} invested, reaching the ${m0(C1)} coast number in 10 years means saving about ${m0(SOON)} a month in today’s money${COASTAGE === null ? '' : '; at ' + m0(MO) + ' a month you reach it at age ' + COASTAGE}. The page shows the monthly amount for 3, 5 and 10 years.</p>

        <h2 id="cfLadderH">Which retirement ages you already reach</h2>
        <p>With ${m0(250000)} invested at age ${AGE}, the earliest retirement age that money already coasts to is <strong>${EARLY === null ? 'none' : EARLY}</strong> on ${m0(SP)} a year. The bar picture shows the coast number for each retirement age next to what you have.</p>

        <h2>Related calculators</h2>
        <p>To see what saving adds up to, use the <a href="/401k-calculator/">401(k) calculator</a> or the <a href="/compound-interest-calculator/">compound interest calculator</a>; for how long money takes to double, the <a href="/rule-of-72-calculator/">Rule of 72 calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>The feature set was checked against the Coast FIRE calculators of NerdWallet, MiniWebtool and Clark Howard, opened on 2 January 2027.</li>
          <li>The 25-times-spending target (4% rule) is the convention those calculators use; it is shown here as a number you can change.</li>
          <li>The compound growth arithmetic is standard; the return after inflation is (1 + return) ÷ (1 + inflation) − 1.</li>
        </ul>
        <p><small>An estimate from the numbers you type, with a steady return every year. Real returns vary, and taxes, fees and changes in spending are not included. Not financial advice.</small></p>`;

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
    <span class="mbar-lab" id="cfMLab">Your Coast FIRE number</span>
    <div class="mbar-vals"><b id="cfMVal">—</b></div>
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

    <h2 id="cfFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCoastCalc();</script>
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
const prev = { slug: 'rmd-calculator', menu: 'RMD', name: 'RMD Calculator', llms: 'RMD Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="5" y="6" width="22" height="20" rx="3" stroke="#37503F" stroke-width="2"/><path d="M5 12h22M11 3v5M21 3v5" stroke="#B5761F" stroke-width="2" stroke-linecap="round"/><path d="M10 19h4M18 19h4" stroke="#37503F" stroke-width="2" stroke-linecap="round"/></svg>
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
