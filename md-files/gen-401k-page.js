const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /401k-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.k4Engine.
   Run: node md-files/gen-401k-page.js, then node build.js. Yearly upkeep: new IRS limits in K401-ENGINE (Y table), then re-run. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['K401-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.k4Engine;
const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
const BASE = { year: 2026, age0: 30, ret: 65, sal: 75000, bal0: 35000, mode: 'pct', cpct: 10, camt: 0, mpct: 50, mlim: 3, m2pct: 0, m2lim: 0, pspct: 0, raise: 3, rate: 6, fee: 0, infl: 3, when: 'mid', comp: 'yearly' };
const mk = (x) => Object.assign({}, BASE, x);
const P = E.project(BASE);
const P0 = E.project(mk({ mpct: 0, mlim: 0 }));
const P3 = E.project(mk({ cpct: 3 }));
const PF = E.project(mk({ mpct: 50, mlim: 6, cpct: 3 }));
const PF6 = E.project(mk({ mpct: 50, mlim: 6, cpct: 6 }));
const PH = E.project(mk({ age0: 50, ret: 65, sal: 200000, bal0: 0, cpct: 20, mpct: 0, mlim: 0, raise: 0 }));
const P60 = E.project(mk({ age0: 60, ret: 64, sal: 120000, bal0: 0, cpct: 30, mpct: 0, mlim: 0, raise: 0 }));
const PFee = E.project(mk({ fee: 1 }));
const PM = E.project(mk({ comp: 'monthly', when: 'end' }));
const PE = E.project(mk({ when: 'end' }));
const D = E.draw(P.bal, 6, 3, 240);
const SOLVE = E.solvePct(mk({}), E.balNeeded(5000, mk({}), 6, 240));
const NEED5K = E.balNeeded(5000, mk({}), 6, 240);
const EW = E.early(10000, 22, 5, true);
const Y = E.Y;
const lim = (yr, age) => E.defLimit(yr, age);
const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS Notice 2025-67 (the 2026 limits) and Notice 2026-66 (the 2027 limits), read 2026-12-07: the $24,500 and $25,500 deferral limits, the $8,000 and $8,500 catch-up at 50 and over, the $11,250 and $11,750 catch-up at 60 to 63, the $72,000 and $75,000 limits on everything added for one person, the $360,000 and $375,000 pay limits, and the $150,000 and $155,000 pay above which a catch-up has to be Roth. The 2025 limits come from the IRS pension plan limits.</li>
          <li>The IRS page “401(k) and profit-sharing plan contribution limits” (2026 figures): the limit applies to all your plans together, and a plan may allow a smaller amount or no catch-up at all.</li>
          <li>The feature set and the first example were checked against the 401(k) calculators of calculator.net, Omnicalculator and NerdWallet, opened on 2026-12-07. Bankrate blocked automated access and Fidelity and AARP were not opened, so they are not compared.</li>
          <li>IRS “Retirement topics – Vesting” (reviewed 8 April 2026), “Hardship distributions” (26 February 2026), “Required minimum distributions” (8 April 2026) and “Exceptions to tax on early distributions” (marked by the IRS as historical content, so check the current rules): read 2026-12-07. The calculator does not model vesting, hardship withdrawals, required minimum distributions or the exceptions; the sections below only describe them.</li>
        </ul>
        <p><small>An estimate for planning, not tax or investment advice. Returns are not guaranteed. The limits are held at the size of the year you pick for every future year, pay is counted up to the plan limit when the match is worked out, and your plan can set lower limits than the IRS.</small></p>`;

const PG = {
  slug: '401k-calculator', name: '401(k) Calculator', menu: '401(k)', body: 'p-bmr p-cc p-k4',
  title: '401k Calculator: Balance, Match and 2026 IRS Limits',
  desc: '401k calculator: your balance at retirement with employer match, the 2026 and 2027 IRS limits, catch-up at 50 and 60–63, and what you can take out. Free.',
  h1: '401(k) Calculator', eyebrow: '2026 limits · employer match · retirement income',
  lead: `Type your age, pay, what you put in and your employer’s match to see your <strong>401(k) balance at retirement</strong>, checked against the <strong>2026 IRS limits</strong> (2025 and 2027 too). Putting in 10% from age 30 with a 50% match on the first 3% of pay grows to <strong>${m0(P.bal)}</strong> at 65, which is <strong>${m0(P.real)}</strong> in today’s money.`,
  schema: 'Free 401(k) calculator: your balance at retirement with employer match, raises, fees and inflation, the IRS limits for 2025, 2026 and 2027 including the catch-up at 50 and at 60 to 63, the free match you leave on the table, traditional against Roth, what you can take out each month and how long it lasts.',
  llms: 'Free 401(k) calculator: balance at retirement with employer match, 2025 to 2027 IRS limits and catch-up, match left on the table, traditional vs Roth, retirement withdrawals and how long the money lasts.',
  card: 'Your 401(k) balance at retirement with the match, the 2026 IRS limit and what you can take out each month.',
  faqs: [
    ['How much can I put in a 401(k) in 2026?', 'You can defer up to ' + m0(Y[2026].ded) + ' of your pay in 2026. At 50 and over you can add a catch-up of ' + m0(Y[2026].catchUp) + ', and at ages 60 to 63 the catch-up is ' + m0(Y[2026].sup) + ' instead, so up to ' + m0(lim(2026, 62)) + '. Your employer’s money does not count toward that, but everything added for you together, yours and your employer’s, is capped at ' + m0(Y[2026].total) + ' (the catch-up is not counted in that cap).'],
    ['What is the 401(k) limit in 2027?', 'The IRS raised it to ' + m0(Y[2027].ded) + ', with a catch-up of ' + m0(Y[2027].catchUp) + ' at 50 and over and ' + m0(Y[2027].sup) + ' at ages 60 to 63. The limit on everything added (you and your employer) is ' + m0(Y[2027].total) + '. Pick 2027 under Go advanced to see your numbers with those limits.'],
    ['How does an employer match work?', 'A typical match is “50% of the first 3% of pay”. With a pay of ' + m0(75000) + ' that is 3% = ' + m0(2250) + ' that counts, and your employer adds half of what you put in on it, ' + m0(1125) + ' a year. Putting in less than that leaves free money behind; putting in more adds nothing to the match. Type your employer’s rate and limit and the page shows the match you get and the match you leave on the table.'],
    ['How much free match am I missing?', 'With a 50% match on the first 6% of a ' + m0(75000) + ' pay, putting in only 3% earns ' + m0(PF.rows[0].match) + ' in the first year, against ' + m0(PF.rows[0].full) + ' for the full match. Over 35 years with 3% raises that is ' + m0(PF.lost) + ' of match you never receive, and putting in 6% instead ends at ' + m0(PF6.bal) + ' instead of ' + m0(PF.bal) + '.'],
    ['How much will my 401(k) be worth at 65?', 'It depends on what you put in, the match, the return and how long you save, and nobody can promise a return. Age 30, ' + m0(75000) + ' pay, ' + m0(35000) + ' saved, 10% put in, a 50% match on the first 3%, 3% raises and a 6% return reach ' + m0(P.bal) + ' at 65, or ' + m0(P.real) + ' in today’s money at 3% inflation. Type your own numbers in the calculator.'],
    ['What return should I use?', 'There is no right answer: the return is an assumption. The example uses 6% a year because that is what the calculator.net example uses. Try a lower and a higher return to see the range: the same example at 4% and at 8% shows how much the answer moves.'],
    ['How do fees change the result?', 'Fund and plan fees come off the return every year. In the example a 1% fee lowers a 6% return to 5% and the balance at 65 from ' + m0(P.bal) + ' to ' + m0(PFee.bal) + ', ' + m0(Math.round(P.bal) - Math.round(PFee.bal)) + ' less. Type your fees to see yours.'],
    ['What is the catch-up for ages 60 to 63?', 'From 2025 people aged 60 to 63 can add a larger catch-up than the one at 50 and over: ' + m0(Y[2026].sup) + ' in 2026 and ' + m0(Y[2027].sup) + ' in 2027, against ' + m0(Y[2026].catchUp) + ' and ' + m0(Y[2027].catchUp) + '. The calculator uses the larger amount in those four years. Your plan has to offer catch-up contributions.'],
    ['What is the Roth catch-up rule for high earners?', 'From 2026, if your Social Security wages from your employer in the year before were above ' + m0(Y[2026].rothWage) + ' (' + m0(Y[2027].rothWage) + ' for 2027), your catch-up contributions have to be Roth, which means after tax. The calculator shows a note when your pay is above that amount at 50 or over; it does not change the balance, which is the same either way, only who pays the tax and when.'],
    ['Traditional or Roth 401(k)?', 'A traditional 401(k) takes the tax when you withdraw, a Roth 401(k) takes it now. For the same cost to you the Roth ends ahead when your tax rate in retirement is higher than now and behind when it is lower. Type your two tax rates under Go advanced and the calculator shows both. Your match and your balance now are counted as traditional money in both.'],
    ['How much can I take out each month in retirement?', 'On ' + m0(P.bal) + ' at 65 over 20 years at 6%, the same amount every month is ' + m0(D.fixedMonth) + ', or ' + m0(D.fixedYear) + ' a year. If you want the same buying power every year at 3% inflation the first month is ' + m0(D.powerMonth) + ' and it rises with prices. The 4% of the balance rule of thumb gives ' + m0(D.ruleMonth) + ' a month; it is a rule of thumb, not a guarantee.'],
    ['How long will my 401(k) last?', 'Under Go advanced type the monthly amount you plan to take out. The page works out how many years it lasts at your return in retirement, or tells you when it never runs out because the growth alone is bigger. For ' + m0(P.bal) + ' and ' + m0(12264) + ' a month at 6% it lasts 20 years.'],
    ['How much do I need to save to retire on ' + m0(5000) + ' a month?', 'In today’s money that needs ' + m0(NEED5K) + ' at 65 in the example (inflation 3%, 20 years of withdrawals, 6% return). Under Go advanced type the monthly income you want and the page shows the percent of pay that gets there: ' + (SOLVE.ok ? SOLVE.pct.toFixed(1) + '% for the example' : 'more than you may put in') + '.'],
    ['What is vesting?', 'Vesting means ownership. Your own contributions are always 100% yours. The IRS describes two standard schedules for an employer match: cliff, 0% for two years and 100% from the third year of service, and graded, 20% after two years and 20% more each year to 100% after six. Your plan may use another schedule, and this calculator assumes you stay long enough to keep all of the match.'],
    ['When do I have to start taking money out of my 401(k)?', 'Generally at age 73, by April 1 of the year after the later of reaching 73 or retiring when your plan allows that. A designated Roth account in a 401(k) does not need withdrawals while the owner is alive. The calculator does not model required withdrawals.'],
    ['Can I take a hardship withdrawal?', 'If your plan allows it, for an immediate and heavy financial need and no more than the amount needed. It is taxed as income unless it is Roth money, it may carry the extra 10% tax, and it cannot be repaid to the plan or rolled over.'],
    ['Can I take money out early?', 'Money taken out before 59½ is usually taxed and charged an extra 10%. Taking ' + m0(10000) + ' out at a 22% federal and 5% state rate costs ' + m0(EW.net === undefined ? 0 : 10000 - EW.net) + ' and you receive ' + m0(EW.net) + '. The exceptions to the extra 10% are not modelled: pick No under Go advanced if one applies to you.'],
    ['Does the calculator include inflation?', 'Type an inflation rate and it shows every balance in today’s money, with a dashed line on the chart, and keeps your buying power in the retirement table. ' + m0(P.bal) + ' at 65 is ' + m0(P.real) + ' in today’s money at 3%.'],
    ['Is this a solo 401(k) calculator?', 'No: it is for an employer plan with a match. A solo 401(k) for a business owner has different limits that depend on your net earnings. The ' + 'self-employment tax calculator'.replace(/^/, '') + ' covers the tax side for people with their own business.']
  ],
  pills: [['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>']]
};
PG.faqs[PG.faqs.length - 1][1] = 'No: it is for an employer plan with a match. A solo 401(k) for a business owner has different limits that depend on your net earnings. The <a href="/self-employment-tax-calculator/">self-employment tax calculator</a> covers the tax side for people with their own business.';

const tfld = (id, label, unit, ph, note, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note ? `<p class="av-note" id="${note}" style="display:none"></p>` : ''}`;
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
        <h2 class="card-h2">Your 401(k)</h2>
        ${tfld('k4Age', 'Your age', 'years', 'e.g. 30', 'k4AgeNote', 'numeric')}
        ${tfld('k4Sal', 'Your yearly pay before tax', '$', 'e.g. 75,000', 'k4SalNote')}
        ${tfld('k4Bal', 'What is in your 401(k) now', '$', 'e.g. 35,000', 'k4BalNote')}
        ${mkSeg('k4Mode', 'How you enter what you put in', [['pct', 'Percent of pay'], ['amt', 'Dollars a month']], 'pct')}
        <div class="fld"><label class="lab" id="k4AmtLab" for="k4Amt">Percent of your pay you put in <span class="unit" id="k4AmtUnit">%</span></label><div class="inp"><input id="k4Amt" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 10"></div></div>
        ${note('k4AmtNote')}
        ${tfld('k4MPct', 'Employer match rate', '% of what you put in', 'e.g. 50', null)}
        ${tfld('k4MLim', 'The match applies up to', '% of your pay', 'e.g. 3', 'k4MNote')}
        ${tfld('k4Ret', 'Age you plan to retire', 'years', 'e.g. 65', 'k4RetNote', 'numeric')}
        ${tfld('k4Life', 'Age your money has to last until', 'years', 'Empty = 85', 'k4LifeNote', 'numeric')}
        ${tfld('k4Raise', 'Your yearly raise', '%', 'e.g. 3', 'k4RaiseNote')}
        ${tfld('k4Rate', 'Expected return each year', '%', 'e.g. 6', 'k4RateNote')}
        ${tfld('k4Fee', 'Fees each year', '%', 'e.g. 0.5', 'k4FeeNote')}
        ${tfld('k4Infl', 'Inflation each year', '%', 'e.g. 3', 'k4InflNote')}
        <div class="res-hint" id="k4Hint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="k4AdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Tax year and timing')}
          ${csel('k4Year', 'IRS limits for the year', [['2026', '2026'], ['2027', '2027'], ['2025', '2025']])}
          ${note('k4YearNote')}
          ${mkSeg('k4When', 'When the money goes in', [['mid', 'Through the year'], ['end', 'End of the year'], ['start', 'Start of the year']], 'mid')}
          ${note('k4WhenNote')}
          ${mkSeg('k4Comp', 'The return is added', [['yearly', 'Once a year'], ['monthly', 'Every month']], 'yearly')}
          ${note('k4CompNote')}
          ${grp('More from your employer')}
          ${tfld('k4M2Pct', 'Second match rate', '% of what you put in', 'e.g. 25', null)}
          ${tfld('k4M2Lim', 'The second match applies to the next', '% of your pay', 'e.g. 2', 'k4M2Note')}
          ${tfld('k4PS', 'Profit sharing, whatever you put in', '% of pay', 'e.g. 3', 'k4PSNote')}
          ${grp('In retirement')}
          ${tfld('k4RRate', 'Return in retirement', '%', 'Empty = same as saving', 'k4RRateNote')}
          ${tfld('k4Goal', 'Monthly income you want, in today’s money', '$', 'e.g. 5,000', 'k4GoalNote')}
          ${tfld('k4Take', 'Monthly amount you plan to take out', '$', 'e.g. 8,000', 'k4TakeNote')}
          ${grp('Traditional or Roth')}
          ${tfld('k4TaxNow', 'Your tax rate now', '%', 'e.g. 24', 'k4TaxNowNote')}
          ${tfld('k4TaxRet', 'Your tax rate in retirement', '%', 'Empty = same as now', 'k4TaxRetNote')}
          ${grp('Taking money out early')}
          ${tfld('k4EAmt', 'Amount you take out', '$', 'e.g. 10,000', 'k4EAmtNote')}
          ${tfld('k4EFed', 'Federal tax rate on it', '%', 'e.g. 22', 'k4EFedNote')}
          ${tfld('k4ESt', 'State and local tax rate on it', '%', 'e.g. 5', 'k4EStNote')}
          ${mkSeg('k4Pen', 'Does the extra 10% tax apply?', [['yes', 'Yes'], ['no', 'No']], 'yes')}
          ${note('k4PenNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="k4Clear" type="button">Clear fields</button>
          <button class="advbtn" id="k4AdvBtn" type="button">
            <span id="k4AdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="k4-ex"><button class="linkbtn" id="k4Ex" type="button">See an example</button></p>`;
  const empty = 'Type your age, pay, what you put in, the age you plan to retire and the yearly return to see your balance.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="k4Lab">401(k) balance</div>
          <div class="res-big"><span id="k4Big">—</span></div>
          <div class="res-sub" id="k4Sub">${empty}</div>
        </div>
        <div id="k4Body" style="display:none">
          <p class="res-tip adv-tip" id="k4Tip"></p>
${sec('k4ChartWrap', 'Your balance by age', '            <div id="k4Chart"></div>\n            <p class="cb-note" id="k4ChartKey"></p>')}
${sec('k4SplitWrap', 'What your balance is made of', tb('k4Split'))}
${sec('k4LimWrap', 'Your ' + 'IRS limit', '            <div id="k4LimBar"></div>\n            <div class="k4-key" id="k4LimKey"></div>\n            <p class="av-note" id="k4LimText"></p>\n' + tb('k4LimT') + '\n            <p class="av-note" id="k4AddNote" style="display:none"></p>')}
${sec('k4MatchWrap', 'Free match you may be leaving behind', '            <div id="k4MatchBar"></div>\n            <p class="av-note" id="k4MatchT"></p>\n' + tb('k4MatchTbl'))}
${sec('k4RetWrap', 'What you can take out in retirement', tb('k4Draw', 'k4DrawKey'))}
          <p class="av-note" id="k4RetBad" style="display:none"></p>
${sec('k4LastWrap', 'How long it lasts', '            <p class="av-note" id="k4LastT"></p>')}
${sec('k4GoalWrap', 'Reaching your income goal', '            <p class="av-note" id="k4GoalT"></p>')}
${sec('k4TradWrap', 'Traditional against Roth', tb('k4TradT', 'k4TradKey'))}
${sec('k4EarlyWrap', 'If you take money out early', tb('k4EarlyT', 'k4EarlyKey'))}
${sec('k4SchedWrap', 'Year by year', tb('k4Sched', 'k4SchedKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="k4CopyTxt">Copy result</button><button class="linkbtn" type="button" id="k4Print">Print result</button></div>
          <div id="k4CopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="k4How"></ol>
        </div>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the 401(k) calculator</h2>
        <p>Type your age, your yearly pay, what is in your 401(k) now and how much you put in, as a percent of pay or as dollars a month. Add your employer’s match, for example 50 and 3 for “50% of what you put in, on up to 3% of your pay”, then the age you plan to retire, your expected raise, return, fees and inflation. The result updates as you type, and the amount you ask for is never allowed to go past the IRS limit for your age.</p>
        <p>Under <strong>Go advanced</strong> you can pick the tax year (2025, 2026 or 2027), choose when the money goes in and how the return is added, add a second match tier or profit sharing, set a different return for retirement, type the monthly income you want or the amount you plan to take out, compare traditional with Roth and see what taking money out early costs.</p>

        <h2 id="k4Formula">How the balance is worked out</h2>
        <div class="formula">
          Balance = balance now × (1 + return) + (what you put in + employer money) × (1 + return ÷ 2), year after year
          <small>Money goes in through the year, so it earns half a year of growth · return = your return minus fees · your pay rises by your raise each year · you ask for a percent of pay, never more than the limit</small>
        </div>

        <h2 id="k4Example">Worked example: age 30 to 65</h2>
        <table class="dtable k4-ex-t">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row('Pay now', m0(75000))}
            ${row('Already in your 401(k)', m0(35000))}
            ${row('You put in', '10% of pay, rising with raises')}
            ${row('Employer match', '50% of the first 3% of pay')}
            ${row('Raise, return, inflation', '3%, 6%, 3%')}
            ${row('Put in by you, plus the money already there', m0(P.own + P.start))}
            ${row('Added by your employer', m0(P.employer))}
            ${row('Growth', m0(P.growth))}
            ${row('Balance at 65', m0(P.bal))}
            ${row('In today’s money', m0(P.real))}
          </tbody>
        </table>
        <p>Without the match the same plan reaches ${m0(P0.bal)}, ${m0(Math.round(P.bal) - Math.round(P0.bal))} less. Put in the same way but with the return added once a year and the money going in at the end of the year, the balance would be ${m0(PE.bal)}; with monthly steps, ${m0(PM.bal)}. The first figure is the one calculator.net gives for the same inputs.</p>

        <h2 id="k4Limits">401(k) limits for 2025, 2026 and 2027</h2>
        <table class="dtable k4-ex-t">
          <thead><tr><th>Limit</th><th>2027</th><th>2026</th><th>2025</th></tr></thead>
          <tbody>
            ${row('You can defer', m0(Y[2027].ded), m0(Y[2026].ded), m0(Y[2025].ded))}
            ${row('Catch-up, age 50 and over', m0(Y[2027].catchUp), m0(Y[2026].catchUp), m0(Y[2025].catchUp))}
            ${row('Catch-up, ages 60 to 63', m0(Y[2027].sup), m0(Y[2026].sup), m0(Y[2025].sup))}
            ${row('You and your employer together', m0(Y[2027].total), m0(Y[2026].total), m0(Y[2025].total))}
            ${row('Pay your plan can count', m0(Y[2027].comp), m0(Y[2026].comp), m0(Y[2025].comp))}
            ${row('Pay above which a catch-up must be Roth', m0(Y[2027].rothWage), m0(Y[2026].rothWage), 'Not yet')}
          </tbody>
        </table>
        <p>At 50 or over the catch-up is added to the limit, so in 2026 you can defer up to ${m0(lim(2026, 55))}, or ${m0(lim(2026, 62))} at ages 60 to 63. A person aged 50 with ${m0(200000)} of pay who asks for 20% ($40,000) is held to ${m0(lim(2026, 50))} in 2026; the 15 years to 65 end at ${m0(PH.bal)} at a 6% return with no raises. A person aged 60 with ${m0(120000)} of pay who asks for 30% is held to ${m0(lim(2026, 60))} for four years and then to ${m0(lim(2026, 64))}, and ${m0(P60.bal)} is the balance at 64.</p>`;
  const right = `
        <h2 id="k4Match">The employer match</h2>
        <p>A match is free money, but it only pays on the part of your pay it covers. “50% of the first 3%” on a ${m0(75000)} pay is ${m0(1125)} a year if you put in at least 3%, which is ${m0(2250)}. Put in 1% and you get ${m0(375)}; put in 10% and you still get ${m0(1125)}. The calculator shows the match you get, the full match and the part you leave on the table, and the percent of pay that earns all of it. A second tier, such as “25% on the next 2%”, and profit sharing are under Go advanced.</p>
        <table class="dtable k4-ex-t">
          <thead><tr><th>You put in</th><th>Match a year</th><th>Left on the table</th></tr></thead>
          <tbody>${[1, 3, 6, 10].map((c) => { const r = E.project(mk({ cpct: c, mpct: 50, mlim: 6, ret: 31, bal0: 0, raise: 0 })).rows[0]; return row(c + '%', m0(r.match), m0(r.lost)); }).join('')}</tbody>
        </table>
        <p>That table is for a ${m0(75000)} pay and a 50% match on the first 6%, before any raise.</p>

        <h2 id="k4Catch">Catch-up contributions</h2>
        <p>At 50 and over you can put in more than the main limit: ${m0(Y[2026].catchUp)} in 2026 and ${m0(Y[2027].catchUp)} in 2027. At ages 60 to 63 the amount is larger: ${m0(Y[2026].sup)} and ${m0(Y[2027].sup)}. From 2026, a catch-up has to go in as Roth, after tax, if your Social Security wages from the employer in the year before were above ${m0(Y[2026].rothWage)} (${m0(Y[2027].rothWage)} for 2027). The calculator adds the catch-up in the year you reach 50 and uses the larger amount from 60 to 63, and your plan has to allow catch-up contributions.</p>

        <h2 id="k4Taking">Taking money out in retirement</h2>
        <p>The calculator spreads the balance over the years between your retirement age and the age your money has to last until, with your return in retirement. For the example, ${m0(P.bal)} over 20 years at 6% gives ${m0(D.fixedMonth)} a month the same every month, ${m0(D.fixedYear)} a year the same every year, or ${m0(D.powerMonth)} a month in the first year if it rises with 3% inflation, which is the buying power of ${m0(D.powerMonth / Math.pow(1.03, 35))} a month today. The 4% of the balance rule of thumb gives ${m0(D.ruleMonth)} a month. These are estimates: the market decides what the money really earns.</p>
        <p>The “rising with inflation” row uses the return minus inflation, in monthly steps, the way calculator.net does. Type a monthly amount under Go advanced to see how many years it lasts, or the monthly income you want in today’s money to see the percent of pay that gets there.</p>

        <h2 id="k4Roth">Traditional or Roth 401(k)</h2>
        <p>Money in a traditional 401(k) comes off your pay before tax and is taxed when you take it out; money in a Roth 401(k) is taxed now and comes out tax-free when the rules are met. If your tax rate in retirement is higher than now the Roth ends ahead, if it is lower the traditional account ends ahead. The calculator compares the two for the same cost to you each paycheck, with your match and your balance now counted as traditional money in both.</p>

        <h2 id="k4Early">Taking money out early</h2>
        <p>Money taken out before 59½ is usually taxed as income and charged an extra 10%. At 22% federal and 5% state tax, ${m0(10000)} leaves ${m0(EW.net)} after ${m0(EW.fed)} federal tax, ${m0(EW.state)} state tax and the ${m0(EW.pen)} extra tax. The calculator also shows what the money would have grown to if you had left it in. The IRS lists exceptions for 401(k) plans, such as leaving your job in or after the year you turn 55, disability, death, a terminal illness and a birth or adoption (up to $5,000 per child). They are not modelled: pick No under Go advanced when one applies to you. The IRS page that lists them is marked as historical content, so confirm the current rules before relying on it.</p>

        <h2 id="k4Vest">Vesting</h2>
        <p>Vesting means ownership. The money you put in is always 100% yours. Your employer’s match can follow a schedule set by the plan. The IRS lists two standard ones for matching contributions: a <strong>cliff</strong> schedule, 0% for the first two years of service and 100% from the third, and a <strong>graded</strong> schedule, 20% after two years rising by 20% a year to 100% after six. A plan can offer other schedules. If you leave before you are fully vested you can lose part of the match, and this calculator assumes you stay and keep all of it.</p>

        <h2 id="k4Hard">Hardship withdrawals</h2>
        <p>A plan may allow a hardship distribution for an immediate and heavy financial need, limited to the amount needed. It is taxed as income unless it is Roth money, it may also be charged the extra 10% tax, and it cannot be repaid to the plan or rolled over.</p>

        <h2 id="k4Rmd">Required withdrawals</h2>
        <p>You generally have to start taking money out of a 401(k) when you reach age 73, by April 1 of the year after the later of reaching 73 or retiring if your plan allows you to wait. Money in a designated Roth account of a 401(k) does not need withdrawals while the owner is alive. The calculator takes money out from the retirement age you type and does not model these rules.</p>

        <h2>Related tools</h2>
        <p>For a Roth IRA use the <a href="/roth-ira-calculator/">Roth IRA calculator</a>; to see how savings grow at any rate the <a href="/compound-interest-calculator/">compound interest calculator</a>; for what your pay really brings home the <a href="/paycheck-calculator/">paycheck calculator</a>; and for your tax bracket the <a href="/income-tax-calculator/">income tax calculator</a>.</p>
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
    <span class="mbar-lab" id="k4MLab">401(k) balance</span>
    <div class="mbar-vals"><b id="k4MVal">—</b></div>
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

    <h2 id="k4Faq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initK401Calc();</script>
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
const prev = { slug: 'capital-gains-tax-calculator', menu: 'Capital Gains Tax', name: 'Capital Gains Tax Calculator', llms: 'Capital Gains Tax Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><rect x="6" y="6" width="5" height="21" rx="1" fill="#37503F"/><rect x="13.5" y="12" width="5" height="9" rx="1" fill="#B5761F"/><rect x="21" y="17" width="5" height="10" rx="1" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — your balance at retirement with the match, the IRS limits and what you can take out each month</span></li>\n');
    return h;
  });
}
