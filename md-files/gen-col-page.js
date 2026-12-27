const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /college-savings-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.colEngine.
   Run: node md-files/gen-col-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['COLLEGE-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));
const E = CalcThis.colEngine;
const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const pf = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
const pw = (x) => Math.round(x).toLocaleString('en-US') + '%';
const T = E.TYPES;
/* College Board Figure CP-1 split of the 2026-27 budgets: tuition and fees, housing and food, books + transport + other */
const SPLIT = { inst: [12290, 14430, 5310], outst: [32730, 14430, 5310], priv: [46350, 16570, 4690], two: [4210, 11260, 6530] };
Object.keys(SPLIT).forEach((k) => { if (SPLIT[k][0] + SPLIT[k][1] + SPLIT[k][2] !== T[k].cost) throw new Error('budget split of ' + k + ' does not add up'); });
const O = (k, over) => Object.assign({ g: E.gDefault(k) / 100, r: 0.06, grants: 0, keep: false }, over || {});
const CH = (k, age, sav, mon, extra) => Object.assign({ age, startAge: 18, cost: T[k].cost, yrs: T[k].yrs, sav: sav || 0, mon: mon || 0 }, extra || {});
const ex = E.plan(CH('inst', 5, 10000, 250), O('inst'), 250);
const exSolve = E.solve(CH('inst', 5, 10000, 0), O('inst'), 100);
const s0 = E.solve(CH('inst', 0, 0, 0), O('inst'), 100), s10 = E.solve(CH('inst', 10, 0, 0), O('inst'), 100), s15 = E.solve(CH('inst', 15, 0, 0), O('inst'), 100);
const half0 = E.solve(CH('inst', 0, 0, 0), O('inst'), 50);
const pl0 = E.plan(CH('inst', 0, 0, 0), O('inst'), 0);
const tax22 = E.plan(CH('inst', 5, 10000, 250), O('inst', { r: 0.06 * (1 - 0.22) }), 250), tax0 = E.plan(CH('inst', 5, 10000, 250), O('inst'), 250);
const loan = E.loanPay(ex.gap, 7, 10);
const SRC = `<h2>Sources</h2>
        <ul>
          <li>College Board, “Trends in College Pricing and Student Aid 2026” (full report, Table CP-1, Figure CP-1 and Table CP-2), read 2026-12-27: the 2026-27 average budgets by type of college, their parts, and the 2025-26 to 2026-27 change in tuition, fees, housing and food.</li>
          <li>26 U.S.C. § 529 (qualified tuition programs), read 2026-12-27: qualified expenses, the 10% tax rules, the five-year election for gifts, the 15-year Roth IRA rollover with a $35,000 lifetime limit, the $20,000 a year limit for elementary and secondary tuition from 2026, and the $10,000 student loan limit.</li>
          <li>IRS Publication 970 (2025): the tax on non-qualified 529 withdrawals and the Roth rollover conditions. IRS gift tax FAQ (updated December 2026): the $19,000 annual exclusion for 2026 and $20,000 for 2027.</li>
          <li>The feature set was checked against the college savings calculators of calculator.net, Saving for College, Omnicalculator, The College Investor and Schwab, opened on 2026-12-27. Bankrate was blocked by a bot check, and Fidelity’s calculator needs a separate window or login, so they were not compared.</li>
        </ul>
        <p><small>Prices are averages by type of college, not the price of one school: use each college’s own net price calculator for the real bill. Returns are assumptions, not forecasts. State tax deductions for 529 contributions, financial aid rules and plan fees are not included. This is an estimate for planning, not tax or investment advice.</small></p>`;

const PG = {
  slug: 'college-savings-calculator', name: 'College Savings Calculator', menu: 'College Savings', body: 'p-bmr p-cc p-col',
  title: 'College Savings Calculator: How Much to Save by Age',
  desc: 'College savings calculator: what college will cost, how much your 529 covers and the monthly saving that pays 25% to 100% of the bill. 2026-27 prices. Free.',
  h1: 'College Savings Calculator', eyebrow: 'What college will cost · what your savings cover · what to save a month',
  lead: `Type your <strong>child’s age</strong> to see what four years at a public in-state college will cost when they get there, and how much to save each month to pay for it. Saving ${d0(250)} a month with ${d0(10000)} already saved for a 5-year-old covers <strong>${pw(ex.pct)}</strong> of a ${d0(ex.bill)} bill.`,
  schema: 'Free college savings calculator: what college will cost for a child of any age at 2026-27 College Board prices, a year-by-year check of when the account runs out, the monthly saving needed to cover 25% to 100% of the bill, 529 against a taxable account and the gap as a student loan.',
  llms: 'Free college savings calculator: future college cost at 2026-27 prices, the year the account runs out, the monthly saving for 25% to 100% of the bill, several children, 529 against taxable.',
  card: 'What college will cost, what your savings cover and what to save each month.',
  faqs: [
    ['How much should I save for college each month?', 'It depends on the child’s age and the school. To pay four years at a public in-state college in full, with nothing saved yet and a 6% return, a newborn needs ' + d0(s0) + ' a month, a 10-year-old ' + d0(s10) + ' and a 15-year-old ' + d0(s15) + '. Covering half the bill takes ' + d0(half0) + ' a month from birth. The calculator shows 25%, 50%, 75% and 100% for your own numbers.'],
    ['How much does college cost in 2026-27?', 'The College Board puts the average yearly budget at ' + d0(T.inst.cost) + ' for a public four-year college in-state, ' + d0(T.outst.cost) + ' out-of-state, ' + d0(T.priv.cost) + ' for a private nonprofit four-year college and ' + d0(T.two.cost) + ' for a public two-year college. These include tuition, housing and food, books, travel and other costs. They are averages: one school can be far cheaper or dearer.'],
    ['How fast do college prices rise?', 'From 2025-26 to 2026-27 tuition, fees, housing and food rose ' + pf(E.gDefault('inst')) + ' at public in-state colleges, ' + pf(E.gDefault('outst')) + ' out-of-state, ' + pf(E.gDefault('priv')) + ' at private colleges and ' + pf(E.gDefault('two')) + ' at public two-year colleges (College Board). The calculator uses each rate for its school type. Many calculators assume 5%; type 5 under Go advanced to see the difference.'],
    ['What return should I expect on a 529 plan?', 'Nobody knows. The calculator uses ' + E.DEF_R + '% a year when you leave the box empty and says so; The College Investor’s calculator uses 7%. Try a lower number as well: the result shows how much the answer moves. Your plan’s fees and the mix of investments decide what you really get.'],
    ['How does the calculator know when the money runs out?', 'It works month by month. The account grows at your return and your monthly saving is added until college starts. At the start of each college year the bill is paid from the account, and whatever the account cannot pay that year is the gap. For a 5-year-old with ' + d0(10000) + ' saved and ' + d0(250) + ' a month, the account holds ' + d0(ex.atStart) + ' when college starts, pays the first year, and falls short from year ' + (ex.first + 1) + '.'],
    ['What if I start saving late?', 'Starting later means fewer years of growth, so the monthly amount rises fast. A 15-year-old with nothing saved needs ' + d0(s15) + ' a month to cover the whole bill at a public in-state college, against ' + d0(s10) + ' at age 10. For a late start, covering part of the bill, grants and a cheaper school are more realistic than the full amount.'],
    ['Is a 529 plan better than a taxable account?', 'A 529 grows with no tax on gains when the money pays qualified education expenses. With a 22% tax on gains in a taxable account, the 5-year-old’s account holds ' + d0(tax0.atStart - tax22.atStart) + ' less when college starts (' + d0(tax22.atStart) + ' against ' + d0(tax0.atStart) + '). Type your own tax rate under Go advanced to compare.'],
    ['What happens to money left in a 529 plan?', 'You can change the beneficiary to another family member. Money withdrawn for anything else is taxed on its earnings plus a 10% additional tax, with some exceptions such as a scholarship. A 529 account open for more than 15 years can move up to ' + d0(E.ROTH_CAP) + ' in total to the beneficiary’s Roth IRA, within each year’s Roth limit (26 U.S.C. § 529).'],
    ['Is there a gift tax limit on 529 contributions?', 'A contribution counts as a gift. The federal annual exclusion is ' + d0(E.GIFT) + ' per person giving for each person receiving in 2026 and $20,000 in 2027. A 529 plan lets you count a larger gift over five years, up to ' + d0(E.GIFT5) + ' at once in 2026 (IRS). The calculator flags a yearly saving above the exclusion.'],
    ['Does this include scholarships and financial aid?', 'Only what you type. Under Go advanced, a yearly amount for grants and scholarships in today’s money is taken off each bill. Most full-time students get some grant aid: the College Board estimates the average net tuition and fees at public four-year colleges for first-time in-state students at $1,920 for 2026-27, far below the published price. Use the college’s net price calculator for a real figure.']
  ],
  pills: [['/future-value-calculator/', 'Future Value Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20c4 0 5-8 8-8s4-6 8-8"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M3 7h18v10H3zM12 9.5v5M9.5 12h5"/>'], ['/401k-calculator/', '401(k) Calculator', '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>']]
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
const TYPEOPTS = [['inst', 'Public four-year, in-state'], ['outst', 'Public four-year, out-of-state'], ['priv', 'Private four-year'], ['two', 'Public two-year'], ['own', 'My own yearly cost']];
const kid = (sf, n) => `${sf ? `<div id="colKid${sf}" style="display:none"><div class="proj-sep"></div><div class="sl-head"><p class="bm-h" style="margin:0">Child ${n}</p><button class="linkbtn" id="colRmKid${sf}" type="button">Remove</button></div>` : ''}
        ${tf('colAge' + sf, sf ? 'Age' : 'Child’s age', 'years', 'e.g. 5', 'colAgeNote' + sf)}
        ${csel('colType' + sf, 'Type of college', TYPEOPTS)}
        ${note('colTypeNote' + sf)}
        ${tf('colSav' + sf, 'Saved so far', '$', 'e.g. 10,000', 'colSavNote' + sf)}
        ${tf('colMon' + sf, 'Saving each month', '$', 'e.g. 250', 'colMonNote' + sf)}${sf ? '\n        </div>' : ''}`;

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
        <div class="sl-head"><h2 class="card-h2">Your college plan</h2></div>
        ${kid('', 1)}
        ${kid('2', 2)}
        ${kid('3', 3)}
        ${tf('colRet', 'Return on the savings', '% a year', 'e.g. 6', 'colRetNote')}
        <div class="res-hint" id="colHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="colAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('The cost of college')}
          ${tf('colOwn', 'Your own yearly cost', '$', 'e.g. 30,000', 'colOwnNote')}
          ${tf('colYrs', 'Years of college', 'years', 'e.g. 4', 'colYrsNote')}
          ${tf('colStartAge', 'College starts at age', '', 'e.g. 18', 'colStartNote')}
          ${tf('colGrow', 'Price growth', '% a year', 'e.g. 3.5', 'colGrowNote')}
          ${tf('colGrant', 'Grants and scholarships', '$ a year', 'e.g. 8,000', 'colGrantNote')}
          <div class="proj-sep"></div>
          ${grp('The account')}
          ${mkSeg('colAcct', 'Where the money sits', [['p529', '529 plan'], ['taxable', 'Taxable account']], 'p529')}
          ${note('colAcctNote')}
          ${tf('colTax', 'Tax rate on gains', '%', 'e.g. 22', 'colTaxNote')}
          ${mkSeg('colKeep', 'Keep saving during college', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('colKeepNote')}
          <div class="proj-sep"></div>
          ${grp('Goals and gaps')}
          ${tf('colGoal', 'Cover this share of the bill', '%', 'e.g. 60', 'colGoalNote')}
          ${tf('colLoan', 'Student loan rate', '% a year', 'e.g. 7', 'colLoanNote')}
          ${tf('colLoanY', 'Loan length', 'years', 'e.g. 10', 'colLoanYNote')}
          <div class="add-row"><button class="linkbtn" id="colAddKid" type="button" style="display:none">Add another child</button></div>
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="colClear" type="button">Clear fields</button>
          <button class="advbtn" id="colAdvBtn" type="button">
            <span id="colAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex" id="colEx">Try: <button class="linkbtn" type="button" data-ex="5:inst:10000:250">Age 5, in-state</button><button class="linkbtn" type="button" data-ex="0:priv::300">Newborn, private</button><button class="linkbtn" type="button" data-ex="15:inst:5000:500">Age 15, late start</button></p>`;
  const empty = 'Type the child’s age to see what college will cost and what to save.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="colLab">Your savings cover</div>
          <div class="res-big"><span id="colBig">—</span></div>
          <div class="res-sub" id="colSub">${empty}</div>
        </div>
        <div id="colBody" style="display:none">
          <p class="res-tip adv-tip" id="colTip"></p>
          <p class="bm-h">Your money against the bills</p>
          <div id="colChart"></div>
${sec('colYearW', 'Year by year', tb('colYearT', 'colYearKey'))}
${sec('colMonW', 'What to save each month', tb('colMonT', 'colMonKey'))}
${sec('colNumW', 'The whole bill in numbers', tb('colNumT'))}
${sec('colAcctW', '529 against a taxable account', tb('colAcctT', 'colAcctKey'))}
${sec('colLoanW', 'If the gap is borrowed', tb('colLoanT', 'colLoanKey'))}
          <div id="colNotesW"><p class="bm-h">Worth knowing</p><ul class="prv-steps" id="colNotes"></ul></div>
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="colCopyTxt">Copy result</button></div>
          <div id="colCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="colHow"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the college savings calculator</h2>
        <p>Type your child’s <strong>age</strong>, pick the <strong>type of college</strong>, and add what you have <strong>saved so far</strong> and what you <strong>save each month</strong>. The result shows the share of the bill your savings cover, a chart of the account against each year’s bill, and the monthly saving that would cover 25%, 50%, 75% and 100%.</p>
        <p>Leave savings empty to see only what college will cost and what to save. Under <strong>Go advanced</strong> you can type your own yearly cost, grants and scholarships, the price growth, a taxable account, a loan rate for the gap, or add up to three children.</p>

        <h2 id="colIdea">Two numbers decide the plan: the bill and the time</h2>
        <p>College costs one fixed sum today but a larger one when your child gets there, because prices rise every year. Your savings have the opposite job: every year of growth does some of the work. That is why the monthly amount grows quickly as the child gets older: a newborn needs ${d0(s0)} a month for a full public in-state bill, a 15-year-old ${d0(s15)}.</p>

        <h2 id="colExample">Worked example: age 5, public in-state, ${d0(10000)} saved, ${d0(250)} a month</h2>
        <table class="dtable">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row(['Yearly cost today (2026-27)', d0(T.inst.cost)])}
            ${row(['Price growth a year', pf(E.gDefault('inst'))])}
            ${row(['First year’s bill, 13 years from now', d0(ex.yrs[0].bill)])}
            ${row(['The whole four-year bill', d0(ex.bill)])}
            ${row(['Money in the account when college starts (6% a year)', d0(ex.atStart)])}
            ${row(['Paid from the account', d0(ex.paid)])}
            ${row(['Still to find', d0(ex.gap)])}
            ${row(['Share covered', pw(ex.pct)])}
          </tbody>
        </table>
        <p>To cover the whole bill from ${d0(10000)} saved, this family would need ${d0(exSolve)} a month instead of ${d0(250)}. A 7% loan for the gap over 10 years would cost ${d0(loan)} a month.</p>`;
  const right = `
        <h2 id="colTable">Monthly saving to pay a public in-state bill in full</h2>
        <table class="dtable">
          <thead><tr><th>Child’s age</th><th>Years to save</th><th>Save a month</th></tr></thead>
          <tbody>
            ${[0, 3, 6, 9, 12, 15, 17].map((a) => row([String(a), String(18 - a), d0(E.solve(CH('inst', a, 0, 0), O('inst'), 100))])).join('\n            ')}
          </tbody>
        </table>
        <p><small>Nothing saved yet, 6% a year, four years at ${d0(T.inst.cost)} a year in 2026-27 prices rising ${pf(E.gDefault('inst'))} a year.</small></p>

        <h2 id="colCosts">What college costs in 2026-27</h2>
        <table class="dtable">
          <thead><tr><th>Type of college</th><th>Tuition and fees</th><th>Housing and food</th><th>Books, travel, other</th><th>Total a year</th></tr></thead>
          <tbody>
            ${['inst', 'outst', 'priv', 'two'].map((k) => row([T[k].name, d0(SPLIT[k][0]), d0(SPLIT[k][1]), d0(SPLIT[k][2]), d0(T[k].cost)])).join('\n            ')}
          </tbody>
        </table>
        <p><small>College Board, Trends in College Pricing and Student Aid 2026. Public two-year costs are for in-district students living off campus with family or on their own.</small></p>

        <h2 id="col529">What a 529 plan can and cannot do</h2>
        <p>Money in a 529 plan grows with no tax on gains when it pays qualified education expenses: tuition, fees, books, required equipment, and room and board for students enrolled at least half time. From 2026 up to $20,000 a year can go to elementary and secondary school tuition, and up to $10,000 in total can repay a student loan. Money used for something else is taxed on its earnings plus a 10% additional tax. A 529 open more than 15 years can move up to ${d0(E.ROTH_CAP)} to the beneficiary’s Roth IRA.</p>

        <h2 id="colLimits">What this page leaves out</h2>
        <p>It uses average prices by type of college, not the price of one school, and a steady return. It does not include state tax deductions for 529 contributions, plan fees, financial aid rules or the cost of a specific college. Use each college’s net price calculator for a real bill, and the <a href="/loan-calculator/">loan calculator</a> to plan a student loan in detail.</p>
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
    <span class="mbar-lab" id="colMLab">Savings cover</span>
    <div class="mbar-vals"><b id="colMVal">—</b></div>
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

    <h2 id="colFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCollegeCalc();</script>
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
const prev = { slug: 'california-tax-bracket-calculator', menu: 'California Tax Bracket', name: 'California Tax Bracket Calculator', llms: 'California Tax Bracket Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M3 12l13-6 13 6-13 6z" stroke="#37503F" stroke-width="2" stroke-linejoin="round"/><path d="M8 15v6c0 2 4 4 8 4s8-2 8-4v-6" stroke="#B5761F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 12v8" stroke="#8F5C13" stroke-width="2" stroke-linecap="round"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — what college will cost, what your savings cover and what to save each month</span></li>\n');
    return h;
  });
}
