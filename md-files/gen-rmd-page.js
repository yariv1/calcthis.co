const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* /* Regenerates /rmd-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.rmEngine.
   Research: md-files/calcthis-rmd-research.md. Run: node md-files/gen-rmd-page.js, then node build.js. */
var CalcThis = {};
const appjs = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
eval(appjs.slice(appjs.indexOf('/* ITAX-ENGINE:START */'), appjs.indexOf('/* ITAX-ENGINE:END */')));
const blk = fs.readFileSync(ROOT + 'md-files/rm-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* RMDC-ENGINE:START */'), blk.indexOf('/* RMDC-ENGINE:END */')));
const E = CalcThis.rmEngine;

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
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const BORN = 1953, BAL = 500000, YR = 2026;
const D73 = E.denom(BORN, null, YR), R73 = BAL / D73;
const SPB = 1968, DJ = E.denom(BORN, SPB, YR), RJ = BAL / DJ;
const AGES = [73, 75, 80, 85, 90, 95, 100];
const DEL = E.delay(BORN, null, YR, BAL, 0.05, 'single', 40000);
const QC = E.qcd(10000, R73, YR), TAXQ = E.tax(YR, 'single', 40000, R73 - QC.toward), TAXF = E.tax(YR, 'single', 40000, R73);
const PEN = E.penalty(10000);
const PRJ = E.project(1953, null, 2026, [{ bal: BAL, kind: 'ira' }], { ret: 0.05 });
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const pc = (x) => (Math.round(x * 100) / 100).toFixed(2) + '%';
if (Math.abs(R73 - 18867.92) > 0.005 || !(DJ > D73)) throw new Error('example numbers missing');
const LINK = {
  topics: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-required-minimum-distributions-rmds',
  p590b: 'https://www.irs.gov/publications/p590b',
  irb: 'https://www.irs.gov/irb/2024-33_IRB',
  faq: 'https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs'
};
const f2n = (x) => '$' + f2(x);

const PG = {
  slug: 'rmd-calculator', name: 'RMD Calculator', menu: 'RMD', body: 'p-bmr p-cc p-rm',
  title: 'RMD Calculator: Required Minimum Distribution by Age',
  desc: 'RMD calculator: type your birth year and account balance to get your required minimum distribution, the deadline, the tax and the years ahead. IRS tables.',
  eyebrow: 'How much must you withdraw this year?',
  lead: `Type the year you were born and your account balance on December 31 of last year. A ${m0(BAL)} IRA owner who is ${YR - BORN} takes at least <strong>${m2(R73)}</strong> in ${YR}. Go advanced to add accounts, see the tax, give to charity, check for a shortfall and plan the years ahead.`,
  schema: 'Free RMD calculator: the required minimum distribution for the year from your birth year and the December 31 balance, using the IRS Uniform Lifetime or Joint Life table, the start age by birth year, the deadline and the two-RMDs-in-one-year trap, several accounts, the federal tax, charity gifts from an IRA, a shortfall check and a year-by-year table to age 120.',
  llms: 'Free RMD calculator: your required minimum distribution from the IRS tables, the start age by birth year, the first-RMD deadline, several accounts, tax on the RMD, gifts from an IRA, a shortfall check and a table to age 120.',
  card: 'Required minimum distribution, deadline and tax.',
  li: 'required minimum distribution from the IRS tables, deadline, tax and the years ahead',
  faqs: [
    ['How do you calculate a required minimum distribution?', 'Divide the balance of the account on December 31 of last year by the distribution period for the age you reach this year. For ' + m0(BAL) + ' at age ' + (YR - BORN) + ' the period is ' + f1(D73) + ', so the RMD is ' + m2(R73) + ' (<a href="' + LINK.topics + '" rel="nofollow noopener">IRS</a>). The period comes from the Uniform Lifetime table unless your spouse is the only beneficiary and is more than 10 years younger.'],
    ['At what age do RMDs start?', 'Age 73 if you were born from 1951 to 1958, and age 75 if you were born in 1960 or later (<a href="' + LINK.irb + '" rel="nofollow noopener">IRS final regulations</a>). For 1959 the law says both 73 and 75; the IRS has proposed 73, and this calculator uses it. Your first RMD is for the year you reach that age.'],
    ['When is the first RMD due?', 'By April 1 of the year after you reach the starting age, and every later RMD by December 31. Waiting until April 1 means two RMDs in the same year: for ' + m0(BAL) + ' at 5% growth the second year then counts ' + m2(DEL.b.y2) + ' of income instead of ' + m2(DEL.a.y2) + '. Use Go advanced to see the tax difference.'],
    ['What is the penalty for missing an RMD?', 'An excise tax of 25% of the amount you did not take, or 10% if you take it within 2 years (<a href="' + LINK.topics + '" rel="nofollow noopener">IRS</a>). A ' + m0(10000) + ' shortfall costs ' + m2(PEN.t25) + ' or ' + m2(PEN.t10) + '. You report it on Form 5329.'],
    ['Do Roth IRAs have RMDs?', 'Not while you are alive. The IRS says you do not have to take withdrawals from Roth IRAs, or from designated Roth accounts in a 401(k) or 403(b) plan, during the owner’s life. Beneficiaries of those accounts do follow RMD rules.'],
    ['What if I have more than one account?', 'You work out each RMD. Traditional IRAs are added together and you may take the total from any one or more of them (<a href="' + LINK.p590b + '" rel="nofollow noopener">Publication 590-B</a>). Workplace plans such as a 401(k) cannot be added together: each plan has to pay its own RMD.'],
    ['How does a gift to charity from my IRA help?', 'A qualified charitable distribution goes straight from an IRA to a charity. It counts toward your RMD and is not taxed, up to $111,000 for 2026. Giving ' + m0(10000) + ' of a ' + m2(R73) + ' RMD leaves ' + m2(R73 - QC.toward) + ' taxable and saves ' + m2(TAXF - TAXQ) + ' of federal tax for a single filer with ' + m0(40000) + ' of other income.'],
    ['Does this calculator work for an inherited IRA?', 'No. It is for your own accounts. Beneficiaries follow other rules, such as the 10-year rule for most non-spouse heirs (<a href="' + LINK.faq + '" rel="nofollow noopener">IRS FAQs</a>), and the tables and start ages above do not apply to them.']
  ],
  pills: [['/401k-calculator/', '401(k) Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/fers-retirement-calculator/', 'FERS Retirement Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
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


    const sec2 = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
  const curSel = `<div class="csel sl-cur" id="rmCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const tfl = (id, labId, label, unit, ph, noteId) => `<div class="fld"><label class="lab" for="${id}"><span id="${labId}">${label}</span>${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? note(noteId) : ''}`;
  const typeOpts = [['ira', 'Traditional IRA'], ['plan', 'Workplace plan']];
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your account</h2>${curSel}</div>
        ${tf('rmBorn', 'Year you were born', '', 'e.g. 1953', 'rmBornNote', 'numeric')}
        ${tf('rmYear', 'Year the RMD is for', '', 'e.g. 2027', 'rmYearNote', 'numeric')}
        ${tfl('rmBal', 'rmBalLab', 'Account balance on December 31, 2026', '$', 'e.g. 300,000', 'rmBalNote')}
        ${mkSeg('rmSp', 'Is your spouse the only beneficiary?', [['no', 'No'], ['yes', 'Yes']], 'no')}
        ${note('rmSpNote')}
        <div id="rmSpW" style="display:none">${tf('rmSpBorn', 'Spouse’s birth year', '', 'e.g. 1968', 'rmSpBornNote', 'numeric')}</div>
        ${tf('rmRet', 'Yearly return on the account', '%', 'e.g. 5', 'rmRetNote')}
        <div class="res-hint" id="rmHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="rmAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('This account and others')}
          ${mkSeg('rmKind', 'This account is a', typeOpts, 'ira')}
          ${note('rmKindNote')}
          ${sel('rmT2', 'Account 2 is a', typeOpts, 'ira')}
          ${tf('rmB2', 'Account 2 balance', '$', 'e.g. 50,000', 'rmB2Note')}
          ${sel('rmT3', 'Account 3 is a', typeOpts, 'ira')}
          ${tf('rmB3', 'Account 3 balance', '$', 'e.g. 50,000', 'rmB3Note')}
          ${sel('rmT4', 'Account 4 is a', typeOpts, 'ira')}
          ${tf('rmB4', 'Account 4 balance', '$', 'e.g. 50,000', 'rmB4Note')}
          ${grp('Tax on the RMD')}
          ${sel('rmFs', 'Filing status', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['hoh', 'Head of household']], 'single', 'rmFsNote')}
          ${tf('rmInc', 'Your other taxable income', '$', 'e.g. 40,000', 'rmIncNote')}
          ${grp('Give to charity')}
          ${tf('rmQcd', 'Given to charity from the IRA', '$', 'e.g. 5,000', 'rmQcdNote')}
          ${grp('Did you take enough?')}
          ${tf('rmTook', 'Taken out so far for the year', '$', 'e.g. 4,000', 'rmTookNote')}
          ${grp('Plan the years ahead')}
          ${tf('rmWd', 'Yearly withdrawal', '$', 'e.g. 30,000', 'rmWdNote')}
          ${tf('rmInf', 'Inflation a year', '%', 'e.g. 3', 'rmInfNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="rmClear" type="button">Clear fields</button>
          <button class="advbtn" id="rmAdvBtn" type="button">
            <span id="rmAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="rmEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="rmLab">Your RMD</div>
          <div class="res-big"><span id="rmBig">—</span></div>
          <div class="res-sub" id="rmSub">Type the year you were born and the account balance.</div>
        </div>
        <div id="rmBody" style="display:none">
          <p class="res-tip adv-tip" id="rmTip"></p>
${sec('rmDueWrap', 'Your first RMD and its deadline', '            <div id="rmRibbon"></div>\n            <p class="cb-note" id="rmRibbonKey" style="display:none"></p>')}
${sec2('rmAcctWrap', 'Your RMD account by account', tb('rmAcctT', 'rmAcctKey'), true)}
${sec2('rmTaxWrap', 'Tax on this RMD', tb('rmTaxT', 'rmTaxKey'), true)}
${sec2('rmDelWrap', 'Take your first RMD now or wait?', tb('rmDelT', 'rmDelKey'), true)}
${sec2('rmPenWrap', 'Have you taken enough?', tb('rmPenT', 'rmPenKey'), true)}
${sec('rmChartWrap', 'Your balance and your RMDs over the years', '            <div id="rmChart"></div>\n            <div id="rmChart2"></div>\n            <p class="cb-note" id="rmChartKey" style="display:none"></p>')}
${sec('rmSchWrap', 'Year by year', tb('rmSchT', 'rmSchKey') + '\n            <p class="prv-ex" id="rmAllW" style="display:none"><button class="linkbtn" id="rmAll" type="button">Show every year to age 120</button></p>')}
          <div class="cc-tools prv-tools" id="rmTools"><button class="linkbtn" type="button" data-copy="rmCopyTxt">Copy result</button></div>
          <div id="rmCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="rmHowH">How it is worked out</p>
          <ol class="prv-steps" id="rmHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the RMD calculator</h2>
        <p>Type the year you were born and the balance of your account on December 31 of last year. The calculator picks the IRS table, works out the age you reach this year and divides the balance by the distribution period. You also get the date your first RMD is due, a picture of your balance and your RMDs, and a table to age 120.</p>
        <p><strong>Go advanced</strong> adds up to four accounts, the federal tax on the RMD, a gift to charity straight from an IRA, a shortfall check, a yearly withdrawal above the RMD and inflation. Choose a spouse under the account to use the Joint Life table.</p>

        <h2 id="rmFormula">How an RMD is calculated</h2>
        <div class="formula">
          RMD = balance on December 31 of last year ÷ distribution period
          <small>the period comes from IRS Table III (Uniform Lifetime) for your age this year</small>
        </div>
        <p>For ${m0(BAL)} at age ${YR - BORN} the period is ${f1(D73)}, so the RMD is ${m2(R73)}. As you get older the period shrinks, so a larger share of the balance has to come out each year.</p>

        <h2 id="rmExample">Worked example: ${m0(BAL)} at different ages</h2>
        ${table(['Age', 'Period', 'RMD', 'Share of balance'], AGES.map((ag) => { const dd = E.ulp(ag); return row(String(ag), f1(dd), m2(BAL / dd), pc(100 / dd)); }))}
        <p>The table uses the same ${m0(BAL)} at every age to show the rule: the RMD is ${pc(100 / E.ulp(73))} of the balance at 73 and ${pc(100 / E.ulp(100))} at 100. In real life the balance changes from year to year, which the year-by-year table handles.</p>

        <h2 id="rmStart">When RMDs start</h2>
        ${table(['Born', 'RMDs start at age', 'First RMD for'], [row('1951 to 1958', '73', 'the year you turn 73'), row('1959', '73 (proposed)', '2032'), row('1960 or later', '75', 'the year you turn 75')])}
        <p>The IRS final rules set 73 for 1951 to 1958 and 75 from 1960. For 1959 the law says both, and the IRS has proposed 73. You may wait for the first RMD until April 1 of the next year, but the second is still due by December 31 of that year.</p>`;
  const right = `
        <h2 id="rmTableH">Which table applies</h2>
        <p>Most owners use the Uniform Lifetime table. If your spouse is the only beneficiary of the account and is more than 10 years younger, the Joint Life and Last Survivor table gives a longer period and a smaller RMD. With a spouse born in ${SPB}, the ${YR} period for a ${m0(BAL)} account drops the RMD from ${m2(R73)} to ${m2(RJ)} (period ${f1(DJ)}). This page compares birth years; if your spouse is exactly 10 years younger it depends on the birthdays.</p>

        <h2 id="rmDelayH">Taking the first RMD late</h2>
        <p>Waiting until April 1 of the next year puts two RMDs in that year. For ${m0(BAL)} growing 5% a year, taking it in ${YR} means ${m2(DEL.a.y1)} in ${YR} and ${m2(DEL.a.y2)} in ${YR + 1}. Waiting means nothing in ${YR} and ${m2(DEL.b.y2)} in ${YR + 1}. For a single filer with ${m0(40000)} of other income that adds ${m2(DEL.taxDiff)} of federal tax over the two years. Type your own numbers under Go advanced.</p>

        <h2 id="rmQcdH">Giving to charity from an IRA</h2>
        <p>A qualified charitable distribution counts toward your RMD and is not taxed, up to $111,000 for 2026. Giving ${m0(10000)} of the ${m2(R73)} RMD leaves ${m2(R73 - QC.toward)} taxable and lowers the federal tax by ${m2(TAXF - TAXQ)} for a single filer with ${m0(40000)} of other income. It has to come straight from an IRA, not a workplace plan.</p>

        <h2 id="rmPenH">Missing an RMD</h2>
        <p>The excise tax is 25% of the amount you did not take, or 10% if you fix it within 2 years. A ${m0(10000)} shortfall costs ${m2(PEN.t25)} or ${m2(PEN.t10)}. Roth IRAs and designated Roth accounts have no RMDs during the owner’s life.</p>

        <h2>Related calculators</h2>
        <p>For saving toward retirement, use the <a href="/401k-calculator/">401(k) calculator</a> or the <a href="/roth-ira-calculator/">Roth IRA calculator</a>; for the tax on what you withdraw, the <a href="/income-tax-calculator/">income tax calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.topics, 'IRS: Retirement topics, required minimum distributions')}: age 73, the first RMD by April 1 of the next year, December 31 after that, the 25% and 10% excise tax and the Roth exception (read 1 January 2027).</li>
          <li>${a(LINK.p590b, 'IRS Publication 590-B (2025)')}: Table III (Uniform Lifetime) and Table II (Joint Life and Last Survivor), adding IRAs together and the $111,000 limit for gifts to charity in 2026 (read 1 January 2027).</li>
          <li>${a(LINK.irb, 'Internal Revenue Bulletin 2024-33')}: the final regulations, starting age 73 for 1951 to 1958 and 75 from 1960, the proposed age 73 for 1959 and no adding of workplace plans (read 1 January 2027).</li>
          <li>The feature set was checked against the RMD calculators of calculator.net, Omnicalculator and Schwab.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not tax advice. Plan rules, the tax on Social Security, state tax and your exact birthdays can change the result.</small></p>`;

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
    <span class="mbar-lab" id="rmMLab">Your RMD</span>
    <div class="mbar-vals"><b id="rmMVal">—</b></div>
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

    <h2 id="rmFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initRmdCalc();</script>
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
const prev = { slug: 'student-loan-payoff-calculator', menu: 'Student Loan Payoff', name: 'Student Loan Payoff Calculator', llms: 'Student Loan Payoff Calculator' };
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
