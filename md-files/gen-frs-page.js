const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /fers-retirement-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.frsEngine.
   Research: md-files/calcthis-fers-research.md. Run: node md-files/gen-frs-page.js, then node md-files/frs-splice.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/frs-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* FERS-ENGINE:START */'), blk.indexOf('/* FERS-ENGINE:END */')));
const E = CalcThis.frsEngine;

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
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2).replace(/\.?0+$/, '') + '%';
const a = (href, text) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;
const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers from the engine ---------- */
const H3 = 95000;
function P0(o) { return Object.assign({ birth: { y: 1965, m: 3, d: 10 }, start: null, years: 30, ret0: { y: 2027, m: 3, d: 10 }, h3: H3, sickH: 0, surv: 'n', ssa: null, milM: 0, special: false, postM: null }, o); }
const exA = E.evalAt(P0({}), { y: 2027, m: 3, d: 10 });                                        // 62 with 30 years
const exB = E.evalAt(P0({ years: 25, birth: { y: 1970, m: 6, d: 15 }, ret0: { y: 2027, m: 6, d: 15 } }), { y: 2027, m: 6, d: 15 }); // MRA 57, 25 years -> MRA+10
const exC = E.evalAt(P0({ years: 30, birth: { y: 1967, m: 1, d: 5 }, ret0: { y: 2027, m: 9, d: 5 }, ssa: 2400 }), { y: 2027, m: 9, d: 5 }); // 60 + 30 years at MRA 56.5
const exD = E.evalAt(P0({ surv: 'h' }), { y: 2027, m: 3, d: 10 });
const exE = E.evalAt(P0({ years: 25 }), { y: 2027, m: 3, d: 10 });
const exSick = E.evalAt(P0({ sickH: 2087 }), { y: 2027, m: 3, d: 10 });
const exSpec = E.evalAt(P0({ special: true, years: 25 }), { y: 2027, m: 3, d: 10 });
const exP57 = E.evalAt(P0({ years: 15, birth: { y: 1970, m: 6, d: 15 }, ret0: { y: 2027, m: 6, d: 15 } }), { y: 2027, m: 6, d: 15 });
const exPost = E.evalAt(P0({ years: 15, birth: { y: 1970, m: 6, d: 15 }, ret0: { y: 2027, m: 6, d: 15 }, postM: 60 * 12 }), { y: 2027, m: 6, d: 15 });
const exP62 = E.evalAt(P0({ years: 15, birth: { y: 1970, m: 6, d: 15 }, ret0: { y: 2027, m: 6, d: 15 }, postM: 62 * 12 }), { y: 2027, m: 6, d: 15 });
if (Math.abs(exA.net - 31350) > 0.5 || !(exB.pct > 0) || !(exC.supp)) throw new Error('example numbers missing');
const exCsupp = exC.supp.monthly;

const LINK = {
  comp: 'https://www.opm.gov/retirement-center/fers-information/computation/',
  elig: 'https://www.opm.gov/retirement-center/fers-information/eligibility/',
  supp: 'https://www.opm.gov/retirement-center/fers-information/types-of-retirement/',
  cola: 'https://www.opm.gov/retirement-center/my-annuity-and-benefits/annuity-payments/tabs/cost-of-living/'
};

const PG = {
  slug: 'fers-retirement-calculator', name: 'FERS Retirement Calculator', menu: 'FERS Retirement', body: 'p-bmr p-cc p-fr',
  title: 'FERS Retirement Calculator: Pension, Supplement, MRA',
  desc: 'FERS retirement calculator: type your birth date, service and high-3 to see your monthly annuity, supplement, MRA+10 reduction and survivor cost.',
  eyebrow: 'What will your FERS annuity be?',
  lead: `Type your birth date, your service, your last day and your high-3. With a high-3 of ${m0(H3)}, 30 years of service and retirement at 62, the FERS annuity is <strong>${m2(exA.monthly)} a month</strong> (${m0(exA.net)} a year). Go advanced for the supplement, a survivor benefit, military service and the income table.`,
  schema: 'Free FERS retirement calculator: the basic annuity from high-3 salary, service and retirement date using the OPM formula with the 1% and 1.1% rates, your minimum retirement age and retirement type, the MRA+10 reduction, survivor benefit cost, unused sick leave, the FERS annuity supplement, the annuity at every date you first qualify, cost-of-living increases and total retirement income.',
  llms: 'Free FERS retirement calculator: monthly annuity, retirement type, MRA+10 reduction, supplement, survivor cost, what one more year adds and total retirement income.',
  card: 'FERS annuity, supplement and when you can retire.',
  li: 'federal FERS annuity and supplement estimate',
  faqs: [
    ['How is a FERS annuity calculated?', 'The basic annuity is your high-3 average salary × your years of service × 1%, or × 1.1% if you retire at 62 or older with at least 20 years of service. A high-3 of ' + m0(H3) + ' with 30 years at 62 gives ' + m0(exA.net) + ' a year, ' + m2(exA.monthly) + ' a month. Service is counted in whole months.'],
    ['What is the high-3?', 'It is the highest average basic pay you earned over any 3 years in a row, usually the last 3. It includes locality pay and leaves out overtime and bonuses. If you have less than 3 years of service, all of it is used.'],
    ['What is my minimum retirement age (MRA)?', 'It depends on the year you were born: 55 before 1948, rising 2 months a year to 56 for 1953 to 1964, then to 57 for 1970 and later. Type your birth date and the calculator shows it.'],
    ['When can I retire with a full annuity?', 'With no reduction for age: at 62 with 5 years of service, at 60 with 20 years, or at your MRA with 30 years. At your MRA with 10 to 29 years you can retire on a reduced annuity (<a href="' + LINK.elig + '" rel="nofollow noopener">OPM eligibility</a>).'],
    ['What is the MRA+10 reduction?', 'If you retire at your MRA with at least 10 years but less than 30, the annuity is cut 5% for each year you are under 62 at the day it starts, which is 5/12 of 1% a month. With 25 years at 57 that is a ' + pc(exB.pct) + ' cut: ' + m2(exB.monthly) + ' a month instead of ' + m2(exB.base / 12) + '. Postponing the start reduces or removes the cut (<a href="' + LINK.comp + '" rel="nofollow noopener">OPM computation</a>).'],
    ['What is the FERS supplement?', 'It is a payment until 62 for people who retire on an unreduced immediate annuity before 62. It is your estimated Social Security at 62 × your FERS years ÷ 40. With ' + m0(2400) + ' a month from Social Security and 30 years that is ' + m2(exCsupp) + ' a month. It is not paid for MRA+10 or deferred annuities, has no cost-of-living increase and is cut $1 for every $2 you earn over the Social Security limit (<a href="' + LINK.supp + '" rel="nofollow noopener">OPM</a>).'],
    ['How much does a survivor benefit cost?', 'A 50% survivor benefit reduces your annuity by 10% and a 25% one by 5%. For the example it takes ' + m2(exA.net) + ' down to ' + m2(exD.net) + ' a year and leaves your spouse ' + m2(exD.spouse) + ' a month. Choosing none needs your spouse’s written consent.'],
    ['Does unused sick leave count?', 'Yes, for the amount of your annuity but not for deciding whether you are eligible. About 2,087 hours is one year. Adding 2,087 hours to 30 years in the example makes ' + m2(exSick.net) + ' a year instead of ' + m2(exA.net) + '. We took the 2,087 hours from calculators that cite OPM, not from an OPM page.'],
    ['Do FERS annuities get a cost-of-living increase?', 'Yes, but not until you are 62 unless you retire on disability or under a special provision. The FERS increase equals inflation if it is 2% or less, 2% when inflation is between 2% and 3%, and inflation minus 1 point above 3% (<a href="' + LINK.cola + '" rel="nofollow noopener">OPM</a>). Type an inflation rate under Go advanced to see it.'],
    ['Does this work for law enforcement, firefighters and air traffic controllers?', 'The formula does: choose the special category under Go advanced and the annuity is 1.7% for each of the first 20 years plus 1% after that. The calculator also lets you retire at 50 with 20 years or at any age with 25 years in that category, which is how FedRateCalc describes 5 U.S.C. 8412 (we did not read the statute). It treats all your service as special service, so ask your agency for your own date.']
  ],
  pills: [['/401k-calculator/', '401(k) Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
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

  const input = `
        <h2 class="card-h2">Your FERS retirement</h2>
        ${tf('frsBirth', 'Date of birth', '', 'e.g. 1965-03-10', 'frsBirthNote', 'text')}
        ${mkSeg('frsSK', 'Your service', [['date', 'From my start date'], ['years', 'In years']], 'date')}
        <div id="frsStartW">${tf('frsStart', 'The day you started', '', 'Date, e.g. 1995-06-01', 'frsStartNote', 'text')}</div>
        <div id="frsYrsW" style="display:none">${tf('frsYrs', 'Years of service on your last day', '', 'e.g. 25.5', 'frsYrsNote')}</div>
        ${mkSeg('frsRK', 'You retire', [['date', 'On a date'], ['age', 'At an age']], 'date')}
        <div id="frsRetW">${tf('frsRet', 'Your last day of service', '', 'Date, e.g. 2027-03-31', 'frsRetNote', 'text')}</div>
        <div id="frsAgeW" style="display:none">${tf('frsRetAge', 'Your age on your last day', '', 'e.g. 62', 'frsRetAgeNote')}</div>
        ${tf('frsH3', 'High-3 average salary', '$ a year', 'e.g. 95,000', 'frsH3Note')}
        ${mkSeg('frsSurv', 'Survivor benefit for a spouse', [['n', 'None'], ['q', '25%'], ['h', '50%']], 'n')}
        ${tf('frsSick', 'Unused sick leave', 'hours', 'e.g. 1,200', 'frsSickNote')}
        ${tf('frsSSA', 'Your Social Security at 62', '$ a month', 'e.g. 2,400', 'frsSSANote')}
        <div class="res-hint" id="frsHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="frsAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Work out your high-3')}
          ${tf('frsY1', 'Basic pay, last year', '$', 'e.g. 94,000', 'frsY1Note')}
          ${tf('frsY2', 'Basic pay, the year before', '$', 'e.g. 92,000', 'frsY2Note')}
          ${tf('frsY3', 'Basic pay, the year before that', '$', 'e.g. 90,000', 'frsY3Note')}
          <p class="prv-ex" style="margin:-4px 0 15px"><button class="linkbtn" id="frsUse" type="button">Use the average as my high-3</button></p>
          ${grp('Your job')}
          ${mkSeg('frsSpec', 'Your pay formula', [['reg', 'Regular'], ['spec', 'Special category']], 'reg')}
          ${tf('frsMil', 'Military service with a paid deposit', 'years', 'e.g. 4', 'frsMilNote')}
          ${grp('If your annuity is reduced (MRA+10)')}
          ${tf('frsPost', 'Age you want the annuity to start', '', 'e.g. 60', 'frsPostNote')}
          ${grp('The supplement')}
          ${tf('frsEarn', 'Your earnings after you retire', '$ a year', 'e.g. 40,000', 'frsEarnNote')}
          ${tf('frsExempt', 'The Social Security earnings limit', '$ a year', 'e.g. 25,560', 'frsExemptNote')}
          ${grp('After you retire')}
          ${tf('frsInf', 'Inflation a year', '%', 'e.g. 2.5', 'frsInfNote')}
          ${tf('frsTsp', 'Your TSP balance', '$', 'e.g. 400,000', 'frsTspNote')}
          ${tf('frsTspW', 'Share of the TSP you take out a year', '%', 'e.g. 4', 'frsTspWNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="frsClear" type="button">Clear fields</button>
          <button class="advbtn" id="frsAdvBtn" type="button">
            <span id="frsAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="frsEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="frsLab">FERS annuity a month</div>
          <div class="res-big"><span id="frsBig">—</span></div>
          <div class="res-sub" id="frsSub">Type your birth date, service, last day and high-3.</div>
        </div>
        <div id="frsBody" style="display:none">
          <p class="res-tip adv-tip" id="frsTip"></p>
${sec('frsChartWrap', 'Your retirement on a timeline', '            <div id="frsChart"></div>\n            <p class="cb-note" id="frsChartKey" style="display:none"></p>')}
${sec('frsNumWrap', 'The numbers', tb('frsNumT', 'frsNumKey'))}
${sec('frsOneWrap', 'What one more year does', tb('frsOneT', 'frsOneKey'))}
${sec('frsEarlyWrap', 'When you first qualify', '            <div id="frsChart2"></div>\n' + tb('frsEarlyT', 'frsEarlyKey'), true)}
${sec('frsSurvWrap', 'Survivor benefit in dollars', tb('frsSurvT', 'frsSurvKey'))}
${sec('frsPostWrap', 'Waiting to start the annuity', tb('frsPostT', 'frsPostKey'), true)}
${sec('frsColaWrap', 'With cost-of-living increases', tb('frsColaT', 'frsColaKey'), true)}
${sec('frsIncWrap', 'Your monthly income', tb('frsIncT', 'frsIncKey'), true)}
          <div class="cc-tools prv-tools" id="frsTools"><button class="linkbtn" type="button" data-copy="frsCopyTxt">Copy result</button><button class="linkbtn" id="frsPrint" type="button">Print</button></div>
          <div id="frsCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="frsHowH">How it is worked out</p>
          <ol class="prv-steps" id="frsHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the FERS retirement calculator</h2>
        <p>Type your date of birth, when you started, your last day of service and your high-3. You get the monthly annuity, the kind of retirement you qualify for and a timeline. If you are not sure of your start date, choose In years. If you want to try an age instead of a date, choose At an age.</p>
        <p><strong>Go advanced</strong> adds military service you paid a deposit for, the special category formula, the age a reduced annuity starts, the supplement’s earnings test, inflation for cost-of-living increases and your TSP balance.</p>

        <h2 id="frsFormula">How the FERS annuity is calculated</h2>
        <div class="formula">
          Annuity = high-3 × years of service × 1%
          <small>1.1% instead of 1% if you retire at 62 or older with at least 20 years of service</small>
        </div>
        <p>The high-3 is your highest average basic pay over 3 years in a row, usually the last 3. Service is counted in whole months, and unused sick leave is added for the amount only (${a(LINK.comp, 'OPM computation')}).</p>

        <h2 id="frsExample">Worked examples with a ${m0(H3)} high-3</h2>
        ${table(['Retirement', 'Annuity a year', 'a month'], [
    row('At 62 with 30 years (1.1%)', m2(exA.net), m2(exA.monthly)),
    row('At 62 with 25 years (1.1%)', m2(exE.net), m2(exE.monthly)),
    row('At 57 (MRA) with 25 years, reduced ' + pc(exB.pct), m2(exB.net), m2(exB.monthly)),
    row('At 62 with 30 years, 50% survivor benefit', m2(exD.net), m2(exD.monthly))])}
        <p>At 62 with 30 years the annuity is ${m0(H3)} × 1.1% × 30 = ${m2(exA.net)} a year. Retiring at 57 with 25 years uses 1%, ${m2(exB.base)} a year, then takes off 5% for each of the 5 years under 62.</p>`;
  const right = `
        <h2 id="frsWhen">When you can retire</h2>
        ${table(['Age and service', 'What you get'], [
    row('62 with 5 years', 'Annuity, not reduced'),
    row('60 with 20 years', 'Annuity, not reduced, with the supplement'),
    row('MRA with 30 years', 'Annuity, not reduced, with the supplement'),
    row('MRA with 10 years', 'Reduced 5% for each year under 62')])}
        <p>Your minimum retirement age (MRA) depends on the year you were born: ${[1947, 1950, 1953, 1965, 1970].map((y) => (y === 1947 ? 'before 1948' : y === 1953 ? '1953 to 1964' : y === 1970 ? '1970 and later' : String(y)) + ' is ' + E.ageText(E.mra(y))).join(', ')} (${a(LINK.elig, 'OPM eligibility')}). With less than 5 years of service there is no FERS annuity.</p>

        <h2 id="frsSuppH">The FERS supplement</h2>
        <p>If you retire on an unreduced annuity before 62 you also get a supplement until 62. It equals your estimated Social Security at 62 × your FERS years ÷ 40, so ${m0(2400)} a month and 30 years gives ${m2(exCsupp)} a month. It is not paid with an MRA+10 or deferred annuity, it gets no cost-of-living increase and it is reduced by $1 for every $2 you earn above the Social Security limit (${a(LINK.supp, 'OPM annuity supplement')}).</p>

        <h2 id="frsWaitH">Waiting to start a reduced annuity</h2>
        <p>The MRA+10 cut depends on your age on the day the annuity starts, not on the day you leave. With 15 years and a last day at 57, starting at 57 pays ${m2(exP57.monthly)} a month; starting at 60 pays ${m2(exPost.monthly)}; starting at 62 pays ${m2(exP62.monthly)}, with no cut. With 20 or more years of service, starting at 60 already removes the cut. The calculator shows every age under Go advanced.</p>

        <h2 id="frsColaH">Cost-of-living increases and the special category</h2>
        <p>FERS increases start at 62 for regular retirees: inflation if it is 2% or less, 2% from 2% to 3%, and inflation minus 1 point above 3% (${a(LINK.cola, 'OPM')}). The special category (law enforcement, firefighters, air traffic controllers and others) uses 1.7% for the first 20 years and 1% after, so 25 years at a ${m0(H3)} high-3 is ${m2(exSpec.net)} a year.</p>

        <h2>Related calculators</h2>
        <p>The annuity is one of three parts of FERS income. For the savings part, use the <a href="/401k-calculator/">401(k) calculator</a>, and for the tax on what you receive the <a href="/income-tax-calculator/">income tax calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.comp, 'OPM: FERS computation')}: the 1% and 1.1% rates, the special formula, the survivor cost and the MRA+10 reduction (read 27 December 2026).</li>
          <li>${a(LINK.elig, 'OPM: FERS eligibility')}: the minimum retirement age table and the age and service rules (read 27 December 2026).</li>
          <li>${a(LINK.supp, 'OPM: types of retirement, annuity supplement')}: who gets the supplement, the formula and the earnings test (read 27 December 2026).</li>
          <li>${a(LINK.cola, 'OPM: cost-of-living adjustments')}: FERS increases start at 62 and the rule above 3% (read 27 December 2026). The 2% step for inflation from 2% to 3% and the 2,087 hours of sick leave per year come from FERS calculators that cite OPM and were not read on an OPM page. The Social Security earnings limit is typed by you. The special category early ages (50 with 20 years, any age with 25) are from FedRateCalc citing 5 U.S.C. 8412, not from an OPM page.</li>
          <li>The feature set was checked against the FERS calculators of FedTools, FedPayscale and FedRateCalc.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not an official annuity computation and not advice. Your agency’s retirement office gives the real figure.</small></p>`;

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
    <span class="mbar-lab" id="frsMLab">FERS annuity a month</span>
    <div class="mbar-vals"><b id="frsMVal">—</b></div>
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

    <h2 id="frsFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initFersCalc();</script>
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
const prev = { slug: 'cd-calculator', menu: 'CD', name: 'CD Calculator', llms: 'CD Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="18" rx="3" stroke="#37503F" stroke-width="2"/><path d="M5 13h22M10 20h5" stroke="#B5761F" stroke-width="2" stroke-linecap="round"/></svg>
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
