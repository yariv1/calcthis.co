const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /no-tax-on-tips-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.ntEngine (on itEngine).
   Run: node md-files/gen-notaxontips-page.js, then node build.js. Yearly upkeep: new IRS figures in ITAX-ENGINE, then re-run. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'ITAX-ENGINE', 'NOTIPS-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.ntEngine;
const m = (x) => (x < -0.004 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
const B = { year: 2026, status: 'single', work: 'emp', other: 30000, reported: 'yes', sstb: 'no', ssn: 'yes' };
const X = E.run(Object.assign({}, B, { tips: 12000 }), 1);
const X25 = E.run(Object.assign({}, B, { tips: 12000, year: 2025 }), 1);
const J = E.run(Object.assign({}, B, { status: 'mfj', other: 80000, tips: 15000 }), 1);
const P = E.run(Object.assign({}, B, { other: 150000, tips: 30000 }), 1);
const SE = E.run(Object.assign({}, B, { work: 'self', bizNet: 40000, other: 0, tips: 12000 }), 1);
const SEL = E.run(Object.assign({}, B, { work: 'self', bizNet: 9000, other: 0, tips: 12000 }), 1);
const SV = E.run(Object.assign({}, B, { tips: 12000, svc: 2000 }), 1);
const SS = E.run(Object.assign({}, B, { tips: 12000, sstb: 'yes' }), 1);
const SS25 = E.run(Object.assign({}, B, { tips: 12000, sstb: 'yes', year: 2025 }), 1);
const MFS = E.run(Object.assign({}, B, { status: 'mfs', tips: 12000 }), 1);
const TIPS = [5000, 10000, 15000, 20000, 25000, 30000, 40000];
const CUR = E.curve(Object.assign({}, B, { tips: 12000 }), TIPS);
const CURJ = E.curve(Object.assign({}, B, { status: 'mfj', other: 80000, tips: 12000 }), TIPS);
const pcStep = (r) => r.steps.map((s) => s.k + s.amt);

const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS news release IR-2026-49 (April 2026) and the final regulations T.D. 10044, “Occupations That Customarily and Regularly Received Tips; Definition of Qualified Tips,” 91 Federal Register 19026 (April 13, 2026, effective June 12, 2026): the list of 71 occupations with their Treasury Tipped Occupation Codes, the definition of qualified tips, service charges, tip pools, reporting on Forms W-2, 1099-NEC, 1099-MISC, 1099-K and 4137, the specified service trade or business rule and the net income limit for the self-employed (read 2026-12-03).</li>
          <li>26 U.S.C. § 224 and Form 1040 Schedule 1-A with its instructions: the $25,000 limit, the $100 reduction for every $1,000 of income over $150,000 ($300,000 on a joint return), no deduction for married people filing separately, a Social Security number on the return, and tax years 2025 to 2028 (read 2026-11-28).</li>
          <li>IRS Notice 2025-69: transition relief for 2025 on the specified service trade or business rule (named in the final regulations).</li>
          <li>The federal tax comes from the same engine as the <a href="/income-tax-calculator/">income tax calculator</a>: IRS Rev. Proc. 2025-32 and Rev. Proc. 2024-40 brackets, standard deduction and credits for 2026 and 2025.</li>
          <li>The feature set was compared with the calculators of Dave Manuel, taxbracketcalc.com and yourincomecalculator.com, opened on 2026-12-03.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice. State rules are not looked up: California taxes tips in full and states with no income tax have nothing to save; for any other state type its rate only if you know it also exempts tips.</small></p>`;

const PG = {
  slug: 'no-tax-on-tips-calculator', name: 'No Tax on Tips Calculator', menu: 'No Tax on Tips', body: 'p-bmr p-cc p-nt',
  title: 'No Tax on Tips Calculator: 2026 Tax Savings',
  desc: 'No tax on tips calculator: your tips deduction, the federal tax it saves, the IRS list of 71 jobs and which tips count. Free, 2025 and 2026.',
  h1: 'No Tax on Tips Calculator', eyebrow: '2025 and 2026 · Schedule 1-A · 71 IRS jobs',
  lead: `Type the tips you received and see your <strong>tips deduction</strong>, the federal tax it saves and the Social Security and Medicare still due. A single person with <strong>${m0(X.tips)}</strong> of tips and <strong>${m0(X.other)}</strong> of other pay deducts <strong>${m0(X.ded)}</strong> and saves <strong>${m0(X.fedSaved)}</strong> of federal tax in 2026.`,
  schema: 'Free no tax on tips calculator for 2025 and 2026: the Schedule 1-A tips deduction with the $25,000 limit and income phase-out, a searchable list of the 71 IRS tipped occupations, which tips count, self-employed limit, federal tax saved bracket by bracket and payroll tax still due.',
  llms: 'Free no tax on tips calculator: the 2025 and 2026 tips deduction, the federal tax it saves, the IRS list of 71 tipped jobs and which tips count (service charges, self-employed, specified service businesses).',
  card: 'The tips deduction for 2025 and 2026: which tips count, your job on the IRS list and the federal tax you save.',
  faqs: [
    ['What is the no tax on tips deduction?', 'It is a federal income tax deduction of up to $25,000 a year for qualified tips, claimed on Schedule 1-A for tax years 2025 to 2028. It lowers your taxable income. It is not an exemption from every tax: Social Security and Medicare still apply to the tips.'],
    ['How much tax does it save?', 'It depends on your tax bracket. A single person with ' + m0(X.tips) + ' of tips and ' + m0(X.other) + ' of other pay saves ' + m0(X.fedSaved) + ' of federal tax in 2026. With ' + m0(CUR[4].x) + ' of tips the saving is ' + m0(CUR[4].saved) + ' in the same case.'],
    ['What is the limit?', 'The deduction is at most $25,000. It shrinks by $100 for every $1,000 of income over $150,000 ($300,000 on a joint return). A single person with ' + m0(P.tips) + ' of tips and ' + m0(P.other) + ' of other pay has ' + m0(P.agi) + ' of income, so the deduction is ' + m0(P.ded) + '.'],
    ['Which jobs qualify?', 'Tips qualify only in an occupation on the IRS list of 71 jobs, such as bartenders, wait staff, hairstylists, rideshare drivers, delivery people, casino dealers and nail technicians. Search the list in the calculator or in the tables below.'],
    ['Do service charges count as tips?', 'Not when the customer cannot change or refuse them. An automatic gratuity added to a bill is a service charge. A charge the customer is free to disregard or change can still be a tip. In the example, ' + m0(SV.svc) + ' of service charges inside ' + m0(SV.tips) + ' of tips leaves ' + m0(SV.qual) + ' that can count.'],
    ['Can self-employed people and 1099 workers claim it?', 'Yes. The deduction is limited to what the business earns after expenses. A person with ' + m0(SEL.tips) + ' of tips in a business that earns only ' + m0(SEL.bizEff) + ' can deduct ' + m0(SEL.ded) + '. Choose “Self-employed” and type the business income.'],
    ['Are tips in cash included?', 'Yes, cash, card, check and similar payments count when they are voluntary and shown on a W-2, a 1099 or Form 4137. Cash tips you have not reported need to be reported on Form 4137 first.'],
    ['What if I work in health, law or consulting?', 'Tips earned in a specified service trade or business do not qualify from 2026. For 2025 the IRS gave transition relief, so the rule is not applied. With ' + m0(SS.tips) + ' of tips in such a business the 2026 deduction is ' + m0(SS.ded) + ' and the 2025 deduction is ' + m0(SS25.ded) + '.'],
    ['Do married couples have to file jointly?', 'Yes. Married people filing separately get no deduction (' + m0(MFS.ded) + ' in the calculator). On a joint return the income limit starts at $300,000. With ' + m0(J.tips) + ' of tips and ' + m0(J.other) + ' of other pay a married couple deducts ' + m0(J.ded) + ' and saves ' + m0(J.fedSaved) + '.'],
    ['Does it reduce Social Security and Medicare tax?', 'No. Tips are still wages for payroll tax. On ' + m0(X.tips) + ' of tips an employee pays ' + m(X.ficaDue) + ' of Social Security and Medicare. A self-employed person pays ' + m(SE.ficaDue) + ' of self-employment tax on the same ' + m0(SE.tips) + '.'],
    ['When do I get the saving?', 'When you file. The deduction is claimed on Schedule 1-A of your return, so it shows up as a smaller tax bill or a bigger refund.'],
    ['Does my state tax tips?', 'The calculator does not look up state rules. California taxes tips in full and nine states have no income tax. For any other state, type your state tax rate only if you know it also exempts tips.'],
    ['Is 2025 different from 2026?', 'The deduction has the same $25,000 limit and income limits. The difference is the tax: brackets and the standard deduction change, so a single person with ' + m0(X.tips) + ' of tips and ' + m0(X.other) + ' of other pay saves ' + m0(X25.fedSaved) + ' in 2025 and ' + m0(X.fedSaved) + ' in 2026. The specified service business rule starts in 2026.']
  ],
  pills: [['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/overtime-calculator/', 'Overtime Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/tip-calculator/', 'Tip Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>']]
};

const tfld = (id, label, unit, ph, note, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note ? `<p class="av-note" id="${note}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${String(o[0]) === String(def) ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const ta = (hid, inId, list, label, ph, labId) => `<div class="fld"><span class="lab"${labId ? ' id="' + labId + '"' : ''}>${label}</span><div class="st-ta"><div class="inp"><input id="${inId}" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${list}" aria-label="${label}" placeholder="${ph}"><input id="${hid}" type="hidden" value=""></div><div class="st-ta-list" id="${list}" role="listbox" style="display:none"></div></div></div>`;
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
        <h2 class="card-h2">Your tips</h2>
        ${mkSeg('ntYear', 'Tax year', [[2026, '2026'], [2025, '2025']], 2026)}
        ${note('ntYearNote')}
        ${csel('ntStatus', 'Filing status', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['hoh', 'Head of household'], ['mfs', 'Married filing separately']])}
        ${note('ntStatusNote')}
        ${mkSeg('ntWork', 'How are you paid?', [['emp', 'Employee (W-2)'], ['self', 'Self-employed (1099)']], 'emp')}
        ${note('ntWorkNote')}
        ${ta('ntOcc', 'ntOccIn', 'ntOccList', 'Your job (optional)', 'Type your job, e.g. server')}
        ${note('ntOccNote')}
        <div class="fld"><label class="lab" for="ntTips"><span id="ntTipsLab">Tips you received in 2026</span> <span class="unit">$</span></label><div class="inp"><input id="ntTips" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 12,000"></div></div>
        ${note('ntTipsNote')}
        <div id="ntBizW" style="display:none">
          ${tfld('ntBiz', 'Business income after expenses (your tips included)', '$', 'e.g. 30,000', 'ntBizNote')}
        </div>
        ${tfld('ntOther', 'Other pay and income in the household', '$', 'e.g. 30,000', 'ntOtherNote')}
        ${ta('ntState', 'ntStateIn', 'ntStateList', 'State', 'Type to pick a state')}
        ${note('ntStateNote')}
        <div id="ntRateFld" style="display:none">
          ${tfld('ntStRate', 'Your state tax rate, if it also exempts tips', '%', 'e.g. 4.5', 'ntStRateNote')}
        </div>
        <div class="res-hint" id="ntHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="ntAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Do your tips count?')}
          ${tfld('ntSvc', 'Of your tips, automatic service charges you cannot change', '$', 'e.g. 800', 'ntSvcNote')}
          ${mkSeg('ntRep', 'Are your tips on a W-2, 1099 or Form 4137?', [['yes', 'Yes'], ['no', 'Not yet']], 'yes')}
          ${note('ntRepNote')}
          ${mkSeg('ntSstb', 'Health, law, consulting or similar service business?', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('ntSstbNote')}
          ${mkSeg('ntSsn', 'Social Security number on your return?', [['yes', 'Yes'], ['no', 'No']], 'yes')}
          ${note('ntSsnNote')}
          ${grp('Your tax return')}
          ${tfld('ntKids', 'Children under 17', 'optional', 'e.g. 2', 'ntKidsNote', 'numeric')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="ntClear" type="button">Clear fields</button>
          <button class="advbtn" id="ntAdvBtn" type="button">
            <span id="ntAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="nt-ex"><button class="linkbtn" id="ntEx" type="button">See an example</button></p>`;
  const empty = 'Type the tips you received to see your saving.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="ntLab">Tax you save on 2026 tips</div>
          <div class="res-big"><span id="ntBig">—</span></div>
          <div class="res-sub" id="ntSub">${empty}</div>
        </div>
        <div id="ntBody" style="display:none">
          <p class="res-tip adv-tip" id="ntTip"></p>
${sec('ntFlowWrap', 'From your tips to your tax saving', '            <div id="ntFlow"></div>\n            <p class="cb-note" id="ntFlowKey"></p>')}
${sec('ntChkWrap', 'Do your tips count?', tb('ntChk'))}
${sec('ntCurveWrap', 'Tax saved as your tips grow', '            <div id="ntCurve"></div>\n            <p class="cb-note" id="ntCurveKey"></p>')}
${sec('ntRetWrap', 'Your return with and without it', tb('ntRet', 'ntRetKey'))}
${sec('ntNextWrap', 'What the next tips are worth', '            <p class="av-note" id="ntNext"></p>')}
${sec('ntTabWrap', 'Tax saved by amount of tips', tb('ntTab', 'ntTabKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="ntCopyTxt">Copy result</button></div>
          <div id="ntCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="ntHow"></ol>
        </div>`;
  const rowT = (q, k) => '<tr><td>' + m0(q.x) + '</td><td>' + m0(q.ded) + '</td><td>' + m0(q.saved) + '</td></tr>';
  const occTables = E.GROUPS.map((g, gi) => `<h3>${g}</h3>
        <table class="dtable nt-occ"><thead><tr><th>Code</th><th>Job</th><th>Examples</th></tr></thead><tbody>${E.OCC.filter((o) => o.group === gi).map((o) => '<tr><td>' + o.code + '</td><td>' + o.title.replace(/&/g, '&amp;') + '</td><td>' + o.ex.replace(/&/g, '&amp;') + '</td></tr>').join('')}</tbody></table>`).join('\n        ');
  const left = `
        <h2>How to use the no tax on tips calculator</h2>
        <p>Pick the tax year and your filing status, say whether you are an employee or self-employed, and type the tips you received. Add the other pay and income in your household so the saving is worked out at your real tax bracket, not one flat rate. Pick your job to check it is on the IRS list. The result updates as you type.</p>
        <p>Under <strong>Go advanced</strong> say if part of your tips are automatic service charges, whether your tips are on a W-2, 1099 or Form 4137, whether you work in a specified service business, whether you have a Social Security number, and how many children you claim. The checks below the result show which tips count and why the rest do not.</p>

        <h2 id="ntFormula">The tips deduction formula</h2>
        <div class="formula">
          Deduction = qualified tips, up to $25,000, minus $100 for every $1,000 of income over $150,000
          <small>$300,000 on a joint return · tax years 2025 to 2028 · no deduction for married people filing separately · federal income tax only</small>
        </div>

        <h2 id="ntExample">Worked example: ${m0(X.tips)} of tips, single</h2>
        <table class="dtable nt-ex-t">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>Tips received</td><td>${m0(X.tips)}</td></tr>
            <tr><td>Other pay</td><td>${m0(X.other)}</td></tr>
            <tr><td>Income (AGI)</td><td>${m0(X.agi)}</td></tr>
            <tr><td>Qualified tips deducted</td><td>${m0(X.ded)}</td></tr>
            <tr><td>Taxable income without the deduction</td><td>${m0(X.base.f.taxable)}</td></tr>
            <tr><td>Taxable income with it</td><td>${m0(X.withD.f.taxable)}</td></tr>
            <tr><td>Federal tax without it</td><td>${m(X.base.f.fedNet)}</td></tr>
            <tr><td>Federal tax with it</td><td>${m(X.withD.f.fedNet)}</td></tr>
            <tr><td>Federal tax saved</td><td>${m(X.fedSaved)}</td></tr>
            <tr><td>Social Security and Medicare still due on the tips</td><td>${m(X.ficaDue)}</td></tr>
          </tbody>
        </table>
        <p>The saving is the tax on the tips at your bracket. For a married couple filing jointly with ${m0(J.tips)} of tips and ${m0(J.other)} of other pay it is ${m0(J.fedSaved)}. For a single person with ${m0(P.tips)} of tips and ${m0(P.other)} of other pay the income limit trims the deduction to ${m0(P.ded)}.</p>

        <h2 id="ntBy">Federal tax saved by tips, single with ${m0(X.other)} of other pay</h2>
        <table class="dtable nt-ex-t">
          <thead><tr><th>Tips</th><th>Deduction</th><th>Tax saved</th></tr></thead>
          <tbody>${CUR.map(rowT).join('')}</tbody>
        </table>
        <p>2026 federal tax only, standard deduction, no credits. Above $25,000 the deduction stops growing; the saving still rises a little because the extra income moves the deduction into a higher bracket.</p>

        <h2 id="ntByJ">Married filing jointly, ${m0(80000)} of other pay</h2>
        <table class="dtable nt-ex-t">
          <thead><tr><th>Tips</th><th>Deduction</th><th>Tax saved</th></tr></thead>
          <tbody>${CURJ.map(rowT).join('')}</tbody>
        </table>`;
  const right = `
        <h2 id="ntWhich">Which tips count</h2>
        <p><strong>Qualified tips</strong> are cash, card, check, gift card, token or electronic payments that a customer gives voluntarily, without negotiating, in an occupation that customarily receives tips. Tips shared through a tip pool or tip-sharing arrangement count. Mandatory service charges and automatic gratuities do not, unless the customer can disregard or change the amount. Amounts a platform keeps are not tips.</p>
        <p>The tips must be shown on a W-2, a 1099-NEC, 1099-MISC or 1099-K, or on Form 4137. Tips earned in a specified service trade or business, such as health, law, accounting or consulting, do not qualify from 2026. You need a Social Security number on the return, and married people must file jointly.</p>

        <h2 id="ntSelf">Self-employed and 1099 workers</h2>
        <p>Gig workers, hairstylists who rent a chair and other self-employed people can claim the deduction. It cannot be more than the gross income of the business minus its deductible expenses. A person with ${m0(SEL.tips)} of tips in a business that earns ${m0(SEL.bizEff)} can deduct ${m0(SEL.ded)}; with ${m0(SE.bizEff)} of business income all ${m0(SE.ded)} of ${m0(SE.tips)} counts. Self-employment tax is still due on the tips: ${m(SE.ficaDue)} on ${m0(SE.tips)}.</p>

        <h2 id="ntJobs">The 71 jobs on the IRS list</h2>
        <p>Each job has a Treasury Tipped Occupation Code. Tips qualify only when you work in one of them. Type a job or an example in the calculator to find yours.</p>
        ${occTables}

        <h2 id="ntFica">Social Security and Medicare still apply</h2>
        <p>The deduction lowers income tax only. On ${m0(X.tips)} of tips an employee still pays ${m(X.ficaDue)} of Social Security and Medicare, and a self-employed person pays self-employment tax. The deduction does not change what your employer withholds from each paycheck: it is claimed on your return, so you feel it as a smaller bill or a bigger refund.</p>

        <h2>Related tools</h2>
        <p>For your whole return use the <a href="/income-tax-calculator/">income tax calculator</a>; for extra hours the <a href="/overtime-calculator/">overtime calculator</a> and its no tax on overtime estimate; for what to leave a server the <a href="/tip-calculator/">tip calculator</a>; and for take-home pay the <a href="/paycheck-calculator/">paycheck calculator</a>.</p>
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
    <span class="mbar-lab" id="ntMLab">Tax saved</span>
    <div class="mbar-vals"><b id="ntMVal">—</b></div>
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

    <h2 id="ntFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initNoTipsCalc();</script>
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
const prev = { slug: 'overtime-calculator', menu: 'Overtime', name: 'Overtime Calculator', llms: 'Overtime Calculator' };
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the tips deduction for 2025 and 2026, the IRS list of 71 jobs and the federal tax you save</span></li>\n');
    return h;
  });
}
