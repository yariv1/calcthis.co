const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /roth-ira-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.riEngine.
   Run: node md-files/gen-rothira-page.js, then node build.js. Yearly upkeep: new IRS limits in ROTHIRA-ENGINE (Y table), YEAR in initRothIraCalc, then re-run. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['ROTHIRA-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.riEngine;
const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
const B = { age0: 30, ret: 65, bal0: 0, c: null, rate: 7, year: 2026, status: 'single', magi: null, comp: null, when: 'end', infl: 0, taxGain: 0, taxNow: null, taxRet: null };
const X = E.project(B);
const X50 = E.project(Object.assign({}, B, { age0: 50, ret: 65 }));
const XA = E.project(Object.assign({}, B, { bal0: 30000, c: 7500, rate: 6 }));
const XT = E.project(Object.assign({}, B, { taxGain: 15 }));
const XD = E.project(Object.assign({}, B, { taxNow: 22, taxRet: 12 }));
const XU = E.project(Object.assign({}, B, { taxNow: 22, taxRet: 32 }));
const XI = E.project(Object.assign({}, B, { infl: 2.5 }));
const lim = (o) => E.limit(Object.assign({ year: 2026, status: 'single', magi: null, age: 30, comp: null }, o));
const L = { s160: lim({ magi: 160000 }), s151: lim({ magi: 151000, year: 2025 }), s170: lim({ magi: 170000 }), j245: lim({ status: 'mfj', magi: 245000 }), j240: lim({ status: 'mfj', magi: 240000 }), mfs5: lim({ status: 'mfs', magi: 5000 }), a55: lim({ age: 55 }), c: lim({ comp: 3000 }) };
const NEED = E.need(Object.assign({}, B, { bal0: 0 }), 1000000);
const PHS = [150000, 153000, 155000, 160000, 165000, 168000], PHJ = [240000, 242000, 245000, 248000, 250000, 252000];
const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS news release IR-2025-111 (13 November 2025) and Notice 2025-67: the 2026 IRA limit of $7,500, the $1,100 catch-up for age 50 and over, and the Roth IRA income ranges of $153,000 to $168,000 (single and head of household), $242,000 to $252,000 (married filing jointly) and $0 to $10,000 (married filing separately and lived with the spouse). The 2025 figures are in the same release (read 2026-12-03).</li>
          <li>IRS Publication 590-A, Worksheet 2-2 “Determining Your Reduced Roth IRA Contribution Limit”: the reduction is worked out to three decimals and rounded up to the next $10, with a $200 minimum, and the contribution is capped at taxable compensation. Contributions for a year can be made until the return’s due date, not counting extensions. An excess contribution is charged a 6% excise tax (read 2026-12-03).</li>
          <li>IRS Publication 590-B, “What Are Qualified Distributions?”, “Additional Tax on Early Distributions” and “Ordering Rules for Distributions”: the five-year period, age 59½, disability, death and first home (up to $10,000) rules, the 10% additional tax and its exceptions, and the order contributions then conversions then earnings come out (read 2026-12-03).</li>
          <li>The feature set was compared with the Roth IRA calculators of calculator.net and Omnicalculator, opened on 2026-12-03. NerdWallet’s page did not load and Bankrate’s blocked automated access, so they are not compared.</li>
        </ul>
        <p><small>An estimate for planning, not tax or investment advice. Returns are not guaranteed, the limits are held at their 2026 size for every future year, and the taxable-account and traditional IRA comparisons are simplified: they ignore state tax, the Saver’s Credit and any other IRA you contribute to in the same year (the limit is shared).</small></p>`;

const PG = {
  slug: 'roth-ira-calculator', name: 'Roth IRA Calculator', menu: 'Roth IRA', body: 'p-bmr p-cc p-ri',
  title: 'Roth IRA Calculator: 2026 Limits and Growth',
  desc: 'Roth IRA calculator: your 2026 contribution limit from income, the balance at retirement, tax-free withdrawals and Roth vs traditional. Free.',
  h1: 'Roth IRA Calculator', eyebrow: '2026 limits · income phase-out · tax-free growth',
  lead: `Type your age, the age you plan to retire and the return you expect to see your <strong>Roth IRA balance</strong>, your <strong>2026 contribution limit</strong> from your income and what you can take out tax-free. Saving the most you can from age 30 to 65 at 7% a year grows to <strong>${m0(X.roth)}</strong>, of which <strong>${m0(X.growth)}</strong> is growth you never pay tax on.`,
  schema: 'Free Roth IRA calculator for 2026: your contribution limit from income (IRS phase-out), the 50+ catch-up, the balance at retirement with a growth chart, tax-free withdrawal rules, Roth against taxable account and Roth against traditional IRA, and the yearly amount needed for a goal.',
  llms: 'Free Roth IRA calculator: the 2026 contribution limit from your income, the balance at retirement, tax-free withdrawals, Roth vs taxable and Roth vs traditional IRA, and the yearly amount for a goal.',
  card: 'Your 2026 Roth IRA limit from income, the balance at retirement and what you can take out tax-free.',
  faqs: [
    ['How much can I put in a Roth IRA in 2026?', 'The IRA limit is $7,500, or $8,600 if you are 50 or older. It is shared with any traditional IRA you have, cannot be more than the pay you earned, and shrinks when your income is high: the phase-out is between $153,000 and $168,000 for a single person and $242,000 and $252,000 for a married couple filing jointly.'],
    ['What is the Roth IRA income limit?', 'It is based on modified adjusted gross income. A single person can put in the full amount under $153,000, a reduced amount between $153,000 and $168,000 and nothing from $168,000. A married couple filing jointly has $242,000 and $252,000. For a married person filing separately who lived with the spouse the range is $0 to $10,000.'],
    ['How is the reduced limit worked out?', 'The IRS worksheet takes the part of the range you are through, to three decimals, and takes that share off the limit, rounding up to the next $10 with a minimum of $200. A single person with ' + m0(160000) + ' of income is ' + L.s160.frac + ' of the way through the range, so the 2026 limit drops from ' + m0(L.s160.base) + ' to ' + m0(L.s160.max) + '. A couple filing jointly with ' + m0(245000) + ' gets ' + m0(L.j245.max) + '.'],
    ['How much will my Roth IRA be worth at 65?', 'It depends on the return, which nobody can promise. Putting in the most you can each year from age 30 to 65 at 7% a year gives ' + m0(X.roth) + ' (' + m0(X.put) + ' put in). Starting at 50 for 15 years gives ' + m0(X50.roth) + '. Type your own numbers in the calculator.'],
    ['Are Roth IRA withdrawals tax-free?', 'Contributions can always come out tax-free because you already paid tax on them: the IRS counts them first. Earnings are tax-free when the account has been open five tax years and you are 59½ or older, disabled, taking it as a beneficiary, or using up to $10,000 for a first home. Other earnings you take out can be taxed and charged an extra 10%, unless an exception applies.'],
    ['What is the five-year rule?', 'The five years start with the first tax year for which you made a contribution to any Roth IRA of yours. Earnings are only tax-free after that period, in addition to one of the age or other conditions. A separate five-year clock applies to each conversion from a traditional IRA.'],
    ['Roth IRA or traditional IRA?', 'The Roth takes its tax now, the traditional IRA at withdrawal. For the same cost to you the Roth ends ahead when your tax rate in retirement is higher than now and behind when it is lower. With a ' + 22 + '% rate now and ' + 12 + '% later, ' + m0(XD.tradAfter) + ' for the traditional IRA beats ' + m0(XD.rothNew) + ' for the Roth; with ' + 32 + '% later the Roth wins with ' + m0(XU.rothNew) + ' against ' + m0(XU.tradAfter) + '. Type your two rates under Go advanced.'],
    ['How much does tax-free growth matter?', 'In a taxable account where the growth is taxed at 15% each year, the same savings reach ' + m0(XT.taxable) + ' instead of ' + m0(XT.roth) + ' in the Roth, a difference of ' + m0(XT.roth - XT.taxable) + '.'],
    ['What if my income is too high?', 'Above the range you cannot contribute to a Roth IRA directly. A conversion from a traditional IRA, which is taxable, is the usual route; IRS Publication 590-A explains conversions. Putting in more than the limit costs a 6% tax each year until it is fixed.'],
    ['What is the catch-up contribution?', 'From the year you turn 50 you can put in $1,100 more, so $8,600 in 2026. The calculator adds it in the year you reach 50.'],
    ['Can a spouse with no income have a Roth IRA?', 'Yes, on a joint return. IRS Publication 590-A describes the spousal IRA rule: when your pay is less than your spouse’s, your limit is the IRA limit or your two pay amounts combined minus your spouse’s own IRA contributions, whichever is smaller. The Roth income range for a couple still applies to your joint income. Run the calculator once for each spouse, typing only that person’s pay under Go advanced when they have any.'],
    ['When can I contribute for 2026?', 'Any time during the year or by the due date of your 2026 return, not counting extensions. For most people that is mid-April 2027.'],
    ['Does the calculator include inflation?', 'Under Go advanced type an inflation rate and it shows the balance in today’s dollars. ' + m0(XI.roth) + ' at 65 is worth ' + m0(XI.real) + ' today at 2.5% inflation.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/no-tax-on-tips-calculator/', 'No Tax on Tips Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
};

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
        <h2 class="card-h2">Your Roth IRA</h2>
        ${csel('riStatus', 'Filing status', [['single', 'Single or head of household'], ['mfj', 'Married filing jointly'], ['mfs', 'Married filing separately'], ['mfsapart', 'Married filing separately, lived apart all year']])}
        ${note('riStatusNote')}
        ${tfld('riMagi', 'Your income for Roth purposes (modified AGI)', '$', 'e.g. 95,000', 'riMagiNote')}
        ${tfld('riAge', 'Your age', 'years', 'e.g. 30', 'riAgeNote', 'numeric')}
        ${tfld('riRet', 'Age you plan to retire', 'years', 'e.g. 65', 'riRetNote', 'numeric')}
        ${tfld('riBal', 'What is in your Roth IRA now', '$', 'e.g. 10,000', 'riBalNote')}
        ${tfld('riAmt', 'What you put in each year', '$', 'Empty = the most you can', 'riAmtNote')}
        ${tfld('riRate', 'Expected return each year', '%', 'e.g. 7', 'riRateNote')}
        <div class="res-hint" id="riHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="riAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Your pay and timing')}
          ${tfld('riComp', 'Your pay from work each year', '$', 'e.g. 40,000', 'riCompNote')}
          ${mkSeg('riWhen', 'When you put the money in', [['end', 'End of the year'], ['start', 'Start of the year']], 'end')}
          ${note('riWhenNote')}
          ${tfld('riInfl', 'Inflation each year', '%', 'e.g. 2.5', 'riInflNote')}
          ${tfld('riGoal', 'Balance you want at retirement', '$', 'e.g. 1,000,000', 'riGoalNote')}
          ${grp('Compare with')}
          ${tfld('riGain', 'Tax rate on growth in a taxable account', '%', 'e.g. 15', 'riGainNote')}
          ${tfld('riTax', 'Your tax rate now (traditional IRA)', '%', 'e.g. 22', 'riTaxNote')}
          ${tfld('riTaxRet', 'Your tax rate in retirement', '%', 'Empty = same as now', 'riTaxRetNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="riClear" type="button">Clear fields</button>
          <button class="advbtn" id="riAdvBtn" type="button">
            <span id="riAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="ri-ex"><button class="linkbtn" id="riEx" type="button">See an example</button></p>`;
  const embed = `
        <div class="ri-embedw">
          <p class="ri-ex"><button class="linkbtn" id="riEmbedBtn" type="button" aria-expanded="false">Embed this calculator on your site</button></p>
          <div id="riEmbed" style="display:none">
            <p class="av-note">Copy this code into your page. The calculator shows inside the frame and links back to CalcThis.</p>
            <pre class="ri-code" id="riEmbedTxt"></pre>
            <div class="cc-tools"><button class="linkbtn" type="button" data-copy="riEmbedTxt">Copy code</button></div>
          </div>
        </div>
        <p class="ri-pow" id="riPow" style="display:none">Roth IRA calculator by <a href="https://calcthis.co/roth-ira-calculator/" target="_blank" rel="noopener">CalcThis</a></p>`;
  const empty = 'Type your age, the age you plan to retire and the yearly return to see your balance.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="riLab">Roth IRA balance</div>
          <div class="res-big"><span id="riBig">—</span></div>
          <div class="res-sub" id="riSub">${empty}</div>
        </div>
        <div id="riBody" style="display:none">
          <p class="res-tip adv-tip" id="riTip"></p>
${sec('riLimWrap', 'Your 2026 contribution limit', '            <div id="riLimBar"></div>\n            <p class="cb-note" id="riLimKey"></p>\n' + tb('riLimT'))}
${sec('riChartWrap', 'Your balance by age', '            <div id="riChart"></div>\n            <p class="cb-note" id="riChartKey"></p>')}
${sec('riSplitWrap', 'What your balance is made of', tb('riSplit'))}
${sec('riTaxWrap', 'Roth IRA against a taxable account', tb('riTaxT', 'riTaxKey'))}
${sec('riTradWrap', 'Roth IRA against a traditional IRA', tb('riTradT', 'riTradKey'))}
${sec('riGoalWrap', 'Reaching your goal', '            <p class="av-note" id="riGoalT"></p>')}
${sec('riSchedWrap', 'Year by year', tb('riSched', 'riSchedKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="riCopyTxt">Copy result</button><button class="linkbtn" type="button" id="riPrint">Print result</button></div>
          <div id="riCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="riHow"></ol>
        </div>${embed}`;
  const phRow = (m, st) => { const q = lim({ status: st, magi: m, age: 30 }); return '<tr><td>' + m0(m) + '</td><td>' + m0(q.max) + '</td><td>' + (q.kind === 'full' ? 'Full' : q.kind === 'none' ? 'None' : 'Reduced') + '</td></tr>'; };
  const row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
  const left = `
        <h2>How to use the Roth IRA calculator</h2>
        <p>Pick your filing status and type your income for Roth purposes (your modified adjusted gross income) to see how much the IRS lets you put in this year. Then type your age, the age you plan to retire and the return you expect. Leave “what you put in each year” empty to use the most you can, including the catch-up from age 50, or type your own amount. The result updates as you type.</p>
        <p>Under <strong>Go advanced</strong> you can type your pay from work (the limit cannot be more than you earn), choose whether you put the money in at the start or the end of the year, add inflation to see the balance in today’s dollars, set a goal to see the yearly amount that reaches it, and compare the Roth with a taxable account or a traditional IRA.</p>

        <h2 id="riFormula">The Roth IRA contribution limit</h2>
        <div class="formula">
          Limit = IRA limit ($7,500, or $8,600 from age 50) − the share of it your income takes, rounded up to the next $10 (minimum $200)
          <small>2026 · share = (income − bottom of the range) ÷ width of the range, to three decimals · nothing once income reaches the top of the range</small>
        </div>

        <h2 id="riExample">Worked example: age 30 to 65, single</h2>
        <table class="dtable ri-ex-t">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row('Put in each year, age 30 to 49', m0(7500))}
            ${row('Put in each year, age 50 to 64', m0(8600))}
            ${row('Total put in over 35 years', m0(X.put))}
            ${row('Return each year', '7%')}
            ${row('Balance at 65', m0(X.roth))}
            ${row('Growth, never taxed', m0(X.growth))}
            ${row('In today’s dollars at 2.5% inflation', m0(XI.real))}
          </tbody>
        </table>
        <p>The same savings left in a taxable account where the growth is taxed at 15% a year reach ${m0(XT.taxable)}, ${m0(XT.roth - XT.taxable)} less. Starting later costs more than it looks: the same plan from age 50 to 65 reaches ${m0(X50.roth)}.</p>
        <p>As a check against other calculators: ${m0(30000)} already saved plus ${m0(7500)} a year at 6% for 35 years, with each deposit at the end of the year, gives ${m0(XA.roth)}.</p>

        <h2 id="riLimits">2026 and 2025 limits</h2>
        <table class="dtable ri-ex-t">
          <thead><tr><th>Limit</th><th>2026</th><th>2025</th></tr></thead>
          <tbody>
            <tr><td>IRA contribution</td><td>$7,500</td><td>$7,000</td></tr>
            <tr><td>Catch-up, age 50 and over</td><td>$1,100</td><td>$1,000</td></tr>
            <tr><td>Single or head of household, phase-out</td><td>$153,000–$168,000</td><td>$150,000–$165,000</td></tr>
            <tr><td>Married filing jointly, phase-out</td><td>$242,000–$252,000</td><td>$236,000–$246,000</td></tr>
            <tr><td>Married filing separately, lived with spouse</td><td>$0–$10,000</td><td>$0–$10,000</td></tr>
          </tbody>
        </table>

        <h2 id="riPhase">Your limit by income, 2026</h2>
        <table class="dtable ri-ex-t">
          <thead><tr><th>Single income</th><th>Limit under 50</th><th>Status</th></tr></thead>
          <tbody>${PHS.map((v) => phRow(v, 'single')).join('')}</tbody>
        </table>
        <table class="dtable ri-ex-t" style="margin-top:16px">
          <thead><tr><th>Joint income</th><th>Limit under 50</th><th>Status</th></tr></thead>
          <tbody>${PHJ.map((v) => phRow(v, 'mfj')).join('')}</tbody>
        </table>
        <p>At 50 or older add the catch-up first: a single person at ${m0(160000)} of income gets ${m0(lim({ magi: 160000, age: 55 }).max)}. Your pay also caps the limit: someone who earned ${m0(3000)} can put in at most ${m0(L.c.max)}.</p>`;
  const right = `
        <h2 id="riWithdraw">Taking money out</h2>
        <p>The IRS counts your regular contributions as the first money to come out of a Roth IRA, then conversions, then earnings. Your own contributions are therefore always available tax-free. Earnings are tax-free only for a <strong>qualified distribution</strong>: made after the five-year period that begins with the first tax year you contributed to any Roth IRA, and on or after age 59½, because of disability, to a beneficiary after death, or up to a $10,000 lifetime amount for a first home.</p>
        <p>Earnings taken out earlier can be taxed and charged a 10% additional tax unless an exception applies, such as reaching 59½, total and permanent disability, a terminal illness certification, being the beneficiary of a deceased owner, or the first-home rule. Each conversion from a traditional IRA has its own five-year clock for the 10% tax.</p>

        <h2 id="riRoth">Roth IRA or traditional IRA</h2>
        <p>With a Roth you pay tax on the money you put in; with a traditional IRA you may deduct it and pay tax on what you take out. For the same cost to you the traditional IRA deposit is bigger because the deduction pays part of it. If your tax rate in retirement is higher than now the Roth wins; if it is lower the traditional IRA wins. With a 22% rate now and 12% later the traditional IRA ends ${m0(XD.tradAfter - XD.rothNew)} ahead on ${m0(7500)} a year from 30 to 65 at 7%; with 32% later the Roth ends ${m0(XU.rothNew - XU.tradAfter)} ahead. Type your two rates under Go advanced to see your own numbers.</p>

        <h2 id="riPros">Pros and cons of a Roth IRA</h2>
        <p><strong>Pros.</strong> Qualified distributions are tax-free. Your regular contributions are the first money to come out and are not taxed again. You can keep contributing after age 70½ and leave the money in the account as long as you live.</p>
        <p><strong>Cons.</strong> Contributions are not deductible, so you pay the tax now. Direct contributions stop at higher incomes. Earnings taken out early can be taxed and charged 10%, and the five-year period has to be met first. The limit is shared with any traditional IRA you have, and an excess contribution costs 6% a year.</p>

        <h2 id="riOver">If your income is above the limit</h2>
        <p>Above the top of the range you cannot contribute to a Roth IRA directly. Putting in more than your limit is an excess contribution with a 6% tax each year until you take it out. A conversion from a traditional IRA is the usual way to get money into a Roth; the conversion is taxable, and IRS Publication 590-A explains the rules.</p>

        <h2 id="riCredit">The Saver’s Credit</h2>
        <p>Low and moderate earners can also claim the Saver’s Credit on Roth IRA contributions. For 2026 the income limit is $80,500 on a joint return, $60,375 for a head of household and $40,250 for single filers and married people filing separately.</p>

        <h2>Related tools</h2>
        <p>To see how a lump sum or monthly savings grow with any interest rate use the <a href="/compound-interest-calculator/">compound interest calculator</a>; for your tax bracket the <a href="/income-tax-calculator/">income tax calculator</a>; for take-home pay the <a href="/paycheck-calculator/">paycheck calculator</a>; and for the tips deduction the <a href="/no-tax-on-tips-calculator/">no tax on tips calculator</a>.</p>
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
    <span class="mbar-lab" id="riMLab">Roth IRA balance</span>
    <div class="mbar-vals"><b id="riMVal">—</b></div>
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

    <h2 id="riFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initRothIraCalc();</script>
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
const prev = { slug: 'no-tax-on-tips-calculator', menu: 'No Tax on Tips', name: 'No Tax on Tips Calculator', llms: 'No Tax on Tips Calculator' };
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — your 2026 limit from income, the balance at retirement and tax-free withdrawals</span></li>\n');
    return h;
  });
}
