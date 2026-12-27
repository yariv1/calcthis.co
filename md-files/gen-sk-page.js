const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /solo-401k-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.skEngine.
   Run: node md-files/gen-sk-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['SOLO-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));
const E = CalcThis.skEngine;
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
const Y26 = E.YEARS[2026], Y27 = E.YEARS[2027], Y25 = E.YEARS[2025];
const C = (type, pay, o) => E.contrib(Object.assign({ y: 2026, type, pay, age: null, other: 0, job: 0, rate: 0.25, roth: 0, prior: null }, o || {}));
const ex = C('self', 100000), ex150 = C('self', 150000), ex55 = C('self', 150000, { age: 55 }), ex61 = C('self', 150000, { age: 61 }), ex27 = C('self', 100000, { y: 2027 });
const cx = C('corp', 100000), cx50 = C('corp', 50000), cx200 = C('corp', 200000);
const job = C('self', 100000, { other: 10000 });
const sol300 = C('self', 300000);
const need50 = E.solve({ y: 2026, type: 'self', pay: 0, age: null, other: 0, job: 0, rate: 0.25, roth: 0, prior: null }, 50000);
const maxPay = E.solve({ y: 2026, type: 'self', pay: 0, age: null, other: 0, job: 0, rate: 0.25, roth: 0, prior: null }, 72000);
const gr = E.grow(ex.total, 20, 6);
const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS Publication 560 (2025), Retirement Plans for Small Business, read 2026-12-27: the Rate Table and Rate Worksheet for the Self-Employed (a plan rate of 25% becomes 0.200000), the Deduction Worksheet for Self-Employed steps 1 to 21, the contribution deadline (the due date of your return plus extensions) and Form 5500-EZ for one-participant plans (more than $250,000 at the end of the year, and in the final year).</li>
          <li>IRS, “One-participant 401(k) plans”, read 2026-12-27: the two roles of the owner, the 100% of compensation limit on employee deferrals, the 25% of compensation limit on the employer part and the special computation for the self-employed, deferral limits per person across plans, no nondiscrimination testing without employees.</li>
          <li>IRS Notice 2025-67 (2026 limits) and Notice 2026-66 (2027 limits), and the IRS 401(k) and profit-sharing plan limits page (read 2026-12-07): employee deferral, catch-up, overall limit, pay cap and the wage threshold for Roth catch-up contributions. Publication 560 (2025) for the 2025 figures.</li>
          <li>Social Security Administration, “Contribution and Benefit Base”, read 2026-12-27: $176,100 for 2025, $184,500 for 2026 and $192,300 for 2027, used for the Social Security part of the self-employment tax.</li>
          <li>The feature set was checked against the solo 401(k) calculators of FedRateCalc, FreeFinCalc, Coast FIRE Calculator, Taxstra, BestSolo401k and IRA Financial, opened on 2026-12-27, and Carry on 2026-12-07. Bankrate was blocked by a bot check; Fidelity and Schwab were not opened.</li>
        </ul>
        <p><small>This is an estimate for planning, not tax advice. Your plan document sets what the plan allows (catch-up, Roth deferrals, after-tax money), and your tax return decides what you can deduct. State tax rules, the qualified business income deduction for corporation owners, solo plan loans and after-tax rollover rules were not modelled. The tax saved uses the 2026 tax tables for every year.</small></p>`;

const PG = {
  slug: 'solo-401k-calculator', name: 'Solo 401(k) Calculator', menu: 'Solo 401(k)', body: 'p-bmr p-cc p-sk',
  title: 'Solo 401(k) Calculator: Max Contribution for 2026 and 2027',
  desc: 'Solo 401(k) calculator: your maximum employee and employer contribution for 2025, 2026 or 2027 with catch-up, Roth, tax saved and a SEP IRA comparison. Free.',
  h1: 'Solo 401(k) Calculator', eyebrow: 'Employee + employer contribution · catch-up · Roth · tax saved · SEP IRA compared',
  lead: `Type your <strong>net profit</strong> to see the most you can put into a solo 401(k) for 2026. A freelancer with ${d0(100000)} of profit can put in <strong>${d0(ex.total)}</strong>: ${d0(ex.d)} as the employee and ${d0(ex.c)} as the employer. With ${d0(150000)} the total is ${d0(ex150.total)}.`,
  schema: 'Free solo 401(k) calculator: the maximum employee and employer contribution for 2025, 2026 and 2027 for sole proprietors, partners and S or C corporation owners, with catch-up, Roth, income tax saved, a SEP IRA comparison, a reverse goal and the Publication 560 steps.',
  llms: 'Free solo 401(k) calculator: maximum employee and employer contribution for 2025 to 2027, catch-up, Roth, tax saved, SEP IRA comparison, profit needed for a goal.',
  card: 'The most you can put in a solo 401(k), with catch-up, Roth, tax saved and a SEP IRA comparison.',
  faqs: [
    ['How much can I put in a solo 401(k) in 2026?', 'The employee part is up to ' + d0(Y26.def) + ' (' + d0(Y26.def + Y26.c50) + ' with the catch-up from age 50, ' + d0(Y26.def + Y26.c60) + ' at ages 60 to 63). The employer part is added on top, and the two together cannot pass ' + d0(Y26.dc) + ' before catch-up: ' + d0(Y26.dc + Y26.c50) + ' with the age 50 catch-up and ' + d0(Y26.dc + Y26.c60) + ' at 60 to 63. For 2027 the employee part is ' + d0(Y27.def) + ' and the overall limit ' + d0(Y27.dc) + ' (' + d0(Y27.dc + Y27.c50) + ' and ' + d0(Y27.dc + Y27.c60) + ' with catch-up). Your earnings set the real limit for most people.'],
    ['Why is the employer part 20% and not 25%?', 'The law lets a plan give the employer part of up to 25% of compensation. For a self-employed person the compensation is the profit after half of the self-employment tax and after the contribution itself, so 25% of that equals 20% of the net earnings: Publication 560 turns the plan rate of 25% into 0.25 ÷ 1.25 = 0.200000. With ' + d0(100000) + ' of profit the net earnings are ' + d0(ex.ne) + ' and the employer part is ' + d0(ex.c) + '.'],
    ['How is the maximum worked out for a freelancer?', 'For ' + d0(100000) + ' of net profit: the self-employment tax is ' + d0(ex.se) + ' and half of it, ' + d0(ex.half) + ', comes off, leaving ' + d0(ex.ne) + ' of net earnings. The employer part is 20% of that, ' + d0(ex.c) + '. The employee part is the full ' + d0(ex.d) + ', since there are enough earnings. The total is ' + d0(ex.total) + '. The calculator shows the same steps for your numbers.'],
    ['Does a solo 401(k) lower my self-employment tax?', 'No. The self-employment tax is figured on your profit before the contribution, so the tax is the same with or without it. What the contribution lowers is your income tax: a traditional (pre-tax) contribution is deducted, a Roth contribution is not. The calculator shows the income tax saved for your filing status.'],
    ['What is different for an S corporation owner?', 'The employer part is up to 25% of your W-2 pay from the corporation, not of the profit, and distributions do not count. With ' + d0(100000) + ' of W-2 pay the employee part is ' + d0(cx.d) + ' and the employer part ' + d0(cx.c) + ', ' + d0(cx.total) + ' in all; with ' + d0(50000) + ' of pay it is ' + d0(cx50.total) + '. A higher salary raises the limit and also raises payroll tax, so the salary is a trade-off.'],
    ['Is a solo 401(k) better than a SEP IRA?', 'Usually yes, because a SEP IRA has only the employer part. At ' + d0(100000) + ' of profit a SEP IRA allows ' + d0(ex.sep) + ' and a solo 401(k) ' + d0(ex.total) + ', the difference being the ' + d0(ex.d) + ' employee part. The trade-off is a little more paperwork: a solo 401(k) plan with more than ' + d0(E.FORM5500) + ' at the end of the year files Form 5500-EZ.'],
    ['Can I use a solo 401(k) if I have a job with a 401(k)?', 'Yes. The employee limit is per person, not per plan, so what you defer at the job counts against it: with ' + d0(10000) + ' deferred at the job the solo 401(k) allows ' + d0(job.d) + ' as the employee part (' + d0(job.total) + ' in all at ' + d0(100000) + ' of profit). The employer part is separate and depends on your business profit.'],
    ['What are the deadlines for a solo 401(k)?', 'The employer contribution can be made up to the due date of your tax return plus extensions, for 2026 April 15, 2027 or October 15, 2027 with an extension (Publication 560). Providers tell you to choose the employee deferral by December 31 of the year; your plan document has the rules. Form 5500-EZ is due only if the plan holds more than ' + d0(E.FORM5500) + ' at year end, and in the final year.'],
    ['Can I make Roth contributions to a solo 401(k)?', 'If the plan allows it, the employee part and the catch-up can be Roth: no deduction now, tax-free later. From 2026 a catch-up must be Roth if you were paid more than ' + d0(Y26.roth) + ' in W-2 wages by the sponsoring business the year before (' + d0(Y27.roth) + ' for 2027). Self-employed profit is not W-2 pay, so the rule mostly affects corporation owners. The calculator takes a Roth share and applies the rule for corporation owners.'],
    ['Can I have employees and a solo 401(k)?', 'A solo 401(k) is for an owner with no common-law employees, or the owner and a spouse. If you hire an employee who meets the plan’s eligibility rules, they must be included, and their deferrals are subject to testing unless the plan is a safe harbor plan (IRS). Then the plan is an ordinary 401(k).']
  ],
  pills: [['/self-employment-tax-calculator/', 'Self-Employment Tax Calculator', '<path d="M4 20V8l8-4 8 4v12M9 20v-6h6v6"/>'], ['/401k-calculator/', '401(k) Calculator', '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>'], ['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M4 20c4 0 5-8 8-8s4-6 8-8"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M3 7h18v10H3zM12 9.5v5M9.5 12h5"/>']]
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
        <div class="sl-head"><h2 class="card-h2">Your solo 401(k)</h2></div>
        ${mkSeg('skType', 'Your business', [['self', 'Self-employed'], ['corp', 'Corporation owner']], 'self')}
        <p class="av-note">Self-employed: sole proprietor, single-member LLC or partner (Schedule C or K-1). Corporation owner: an S or C corporation that pays you W-2 wages.</p>
        ${mkSeg('skYear', 'Tax year', [['2026', '2026'], ['2027', '2027'], ['2025', '2025']], '2026')}
        <div class="fld"><label class="lab" for="skPay"><span id="skPayLab">Net profit from the business</span> <span class="unit" id="skPayUnit">$ a year</span></label><div class="inp"><input id="skPay" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 100,000"></div></div><p class="av-note" id="skPayNote" style="display:none"></p>
        ${tf('skAge', 'Your age on December 31', 'years', 'e.g. 45', 'skAgeNote')}
        <div class="res-hint" id="skHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="skAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Your other income and plans')}
          ${tf('skOther', 'Deferred at another job’s 401(k)', '$ a year', 'e.g. 10,000', 'skOtherNote')}
          ${tf('skJob', 'W-2 wages from a job', '$ a year', 'e.g. 60,000', 'skJobNote')}
          <div id="skK1W" style="display:none">${tf('skK1', 'Profit left after your pay (K-1)', '$ a year', 'e.g. 50,000', 'skK1Note')}</div>
          <div id="skPriorW" style="display:none">${tf('skPrior', 'Last year’s W-2 pay from the business', '$', 'e.g. 160,000', 'skPriorNote')}</div>
          ${csel('skStat', 'Filing status, for the tax saved', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['mfs', 'Married filing separately'], ['hoh', 'Head of household']])}
          ${note('skStatNote')}
          ${tf('skState', 'State income tax rate', '%', 'e.g. 5', 'skStateNote')}
          <div class="proj-sep"></div>
          ${grp('Your plan')}
          ${tf('skRate', 'Employer part your plan allows', '% of pay', 'e.g. 25', 'skRateNote')}
          ${mkSeg('skRoth', 'Employee part', [['0', 'Pre-tax'], ['0.5', 'Half Roth'], ['1', 'All Roth']], '0')}
          ${note('skRothNote')}
          <div class="proj-sep"></div>
          ${grp('Your spouse')}
          ${mkSeg('skSp', 'Spouse paid by the business', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('skSpNote')}
          <div id="skSpW" style="display:none">${tf('skSpPay', 'Spouse’s W-2 pay', '$ a year', 'e.g. 40,000', 'skSpPayNote')}${tf('skSpAge', 'Spouse’s age', 'years', 'e.g. 45', 'skSpAgeNote')}</div>
          <div class="proj-sep"></div>
          ${grp('Goals and checks')}
          ${tf('skWant', 'I want to put in', '$ a year', 'e.g. 50,000', 'skWantNote')}
          ${tf('skGrowY', 'See it grow for', 'years', 'e.g. 20', 'skGrowYNote')}
          ${tf('skGrowR', 'Return', '% a year', 'e.g. 6', 'skGrowRNote')}
          ${tf('skBal', 'Plan balance at year end', '$', 'e.g. 300,000', 'skBalNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="skClear" type="button">Clear fields</button>
          <button class="advbtn" id="skAdvBtn" type="button">
            <span id="skAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex" id="skEx">Try: <button class="linkbtn" type="button" data-ex="self:100000:">Freelancer, 100,000</button><button class="linkbtn" type="button" data-ex="self:150000:55">Age 55, 150,000</button><button class="linkbtn" type="button" data-ex="corp:120000:45">S corp, 120,000 pay</button></p>`;
  const empty = 'Type your net profit to see how much you can put in.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="skLab">You can put in for 2026</div>
          <div class="res-big"><span id="skBig">—</span></div>
          <div class="res-sub" id="skSub">${empty}</div>
        </div>
        <div id="skBody" style="display:none">
          <p class="res-tip adv-tip" id="skTip"></p>
          <p class="bm-h">Where your contribution sits against the limit</p>
          <div id="skBar"></div>
${sec('skNumW', 'Your plan in numbers', tb('skNumT', 'skNumKey'))}
          <p class="bm-h">What you could put in at other incomes</p>
          <div id="skChart"></div>
${tb('skTblT', 'skTblKey')}
${sec('skRevW', 'If you want to put in a set amount', tb('skRevT', 'skRevKey'))}
${sec('skSpResW', 'With your spouse', tb('skSpT', 'skSpKey'))}
${sec('skGrowW', 'If you put it in every year', tb('skGrowT', 'skGrowKey'))}
${sec('skDueW', 'Deadlines', tb('skDueT'))}
          <div id="skNotesW"><p class="bm-h">Worth knowing</p><ul class="prv-steps" id="skNotes"></ul></div>
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="skCopyTxt">Copy result</button></div>
          <div id="skCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="skHow"></ol>
        </div>`;
  const row = (a) => '<tr>' + a.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const profits = [20000, 40000, 60000, 80000, 100000, 150000, 200000, 300000, 400000];
  const wages = [30000, 50000, 75000, 100000, 150000, 200000, 300000];
  const left = `
        <h2>How to use the solo 401(k) calculator</h2>
        <p>Pick <strong>self-employed</strong> or <strong>corporation owner</strong>, the <strong>tax year</strong>, then type your <strong>net profit</strong> (or your W-2 pay if a corporation pays you) and your <strong>age</strong>. The result is the most you can put in: the employee part, the employer part and any catch-up, with a bar that shows how close you are to the limit.</p>
        <p>Under <strong>Go advanced</strong> you can add what you already defer at another job, wages from a job, your filing status for the tax saved, a Roth share, a spouse paid by the business, an amount you want to put in (the page shows the profit it takes), and a number of years to see the balance grow.</p>

        <h2 id="skIdea">One person, two roles</h2>
        <p>A solo 401(k) is an ordinary 401(k) for an owner with no employees. You put money in twice: as the <strong>employee</strong>, up to ${d0(Y26.def)} in 2026 (more with catch-up), and as the <strong>employer</strong>, a share of your pay. The two parts together cannot pass ${d0(Y26.dc)} before catch-up. Because the employee part is a fixed amount, a modest income can already fill ${d0(Y26.def)}: a SEP IRA, which has only the employer part, cannot do that.</p>

        <h2 id="skExample">Worked example: ${d0(100000)} of net profit, 2026</h2>
        <table class="dtable">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row(['Net profit', d0(100000)])}
            ${row(['Self-employment tax (92.35% of profit, 15.3% up to the wage base)', d0(ex.se)])}
            ${row(['Half of it, deducted from profit', d0(ex.half)])}
            ${row(['Net earnings', d0(ex.ne)])}
            ${row(['Employer part: 20% of net earnings', d0(ex.c)])}
            ${row(['Employee part (full limit)', d0(ex.d)])}
            ${row(['Total you can put in', d0(ex.total)])}
            ${row(['A SEP IRA would allow', d0(ex.sep)])}
          </tbody>
        </table>
        <p>With ${d0(150000)} the total is ${d0(ex150.total)}; at age 55 the catch-up of ${d0(ex55.cu)} brings it to ${d0(ex55.total)}, and at ages 60 to 63 the catch-up of ${d0(ex61.cu)} makes it ${d0(ex61.total)}. In 2027 the same ${d0(100000)} allows ${d0(ex27.total)}. To put in ${d0(50000)} you need about ${d0(need50)} of net profit.</p>`;
  const right = `
        <h2 id="skTable">The most you can put in by net profit (2026, under 50)</h2>
        <table class="dtable">
          <thead><tr><th>Net profit</th><th>Solo 401(k)</th><th>SEP IRA</th></tr></thead>
          <tbody>
            ${profits.map((p) => { const c = C('self', p); return row([d0(p), d0(c.total), d0(c.sep)]); }).join('\n            ')}
          </tbody>
        </table>
        <p><small>The solo 401(k) reaches its ${d0(Y26.dc)} limit at about ${d0(maxPay)} of net profit, ${d0(sol300.total)} at ${d0(300000)}.</small></p>

        <h2 id="skLimits">Limits for 2025, 2026 and 2027</h2>
        <table class="dtable">
          <thead><tr><th>Limit</th><th>2025</th><th>2026</th><th>2027</th></tr></thead>
          <tbody>
            ${row(['Employee deferral', d0(Y25.def), d0(Y26.def), d0(Y27.def)])}
            ${row(['Catch-up, age 50 and over', d0(Y25.c50), d0(Y26.c50), d0(Y27.c50)])}
            ${row(['Catch-up, ages 60 to 63', d0(Y25.c60), d0(Y26.c60), d0(Y27.c60)])}
            ${row(['Overall limit, before catch-up', d0(Y25.dc), d0(Y26.dc), d0(Y27.dc)])}
            ${row(['Pay counted, at most', d0(Y25.comp), d0(Y26.comp), d0(Y27.comp)])}
            ${row(['Social Security wage base', d0(Y25.wb), d0(Y26.wb), d0(Y27.wb)])}
          </tbody>
        </table>

        <h2 id="skCorp">If a corporation pays you</h2>
        <p>S and C corporation owners get the employer part from their W-2 pay, up to 25%, and distributions do not count. The salary decision therefore sets the limit (2026, under 50):</p>
        <table class="dtable">
          <thead><tr><th>W-2 pay</th><th>Employee</th><th>Employer</th><th>Total</th></tr></thead>
          <tbody>
            ${wages.map((p) => { const c = C('corp', p); return row([d0(p), d0(c.d), d0(c.c), d0(c.total)]); }).join('\n            ')}
          </tbody>
        </table>
        <p><small>A higher salary lets you put in more but also raises payroll tax: weigh both with your tax adviser.</small></p>

        <h2 id="skLeaves">What this page leaves out</h2>
        <p>It does not include state tax rules beyond a rate you type, the qualified business income deduction for corporation owners, solo plan loans or the rules for rolling after-tax money into a Roth. The after-tax room shown is only usable if your plan document allows after-tax contributions. See the <a href="/self-employment-tax-calculator/">self-employment tax calculator</a> for your whole tax bill.</p>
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
    <span class="mbar-lab" id="skMLab">You can put in</span>
    <div class="mbar-vals"><b id="skMVal">—</b></div>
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

    <h2 id="skFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initSoloCalc();</script>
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
const prev = { slug: 'college-savings-calculator', menu: 'College Savings', name: 'College Savings Calculator', llms: 'College Savings Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="10" r="6" stroke="#37503F" stroke-width="2"/><path d="M6 15v5c0 3 4.5 5 10 5s10-2 10-5v-5" stroke="#B5761F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 10h6" stroke="#8F5C13" stroke-width="2" stroke-linecap="round"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the most you can put in a solo 401(k), with catch-up, Roth, tax saved and a SEP IRA comparison</span></li>\n');
    return h;
  });
}
