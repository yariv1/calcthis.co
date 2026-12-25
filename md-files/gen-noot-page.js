const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /no-tax-on-overtime-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.ooEngine (on itEngine).
   Run: node md-files/gen-noot-page.js, then node build.js. Yearly upkeep: new IRS figures in ITAX-ENGINE, then re-run. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['PAY-ENGINE', 'PAY-STATES', 'ITAX-ENGINE', 'NOOT-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.ooEngine;
const m = (x) => (x < -0.004 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
const B = { year: 2026, status: 'single', mode: 'hours', rate: 25, hours: 8, weeks: 50, mult: 1.5 };
const X = E.run(B, 1);
const X25 = E.run(Object.assign({}, B, { year: 2025 }), 1);
const W = E.run(Object.assign({}, B, { withheld: 7000 }), 1);
const P = E.run({ year: 2026, status: 'single', mode: 'w2', tt: 12500, income: 200000 }, 1);
const J = E.run({ year: 2026, status: 'mfj', mode: 'w2', tt: 20000, spouse: 10000, income: 180000 }, 1);
const STUB = E.run({ year: 2025, status: 'single', mode: 'stub', stubKind: 'total', st15: 15000, month: 12, income: 60000 }, 1);
const DBL = E.run({ year: 2025, status: 'single', mode: 'stub', stubKind: 'total', st2: 20000, month: 12, income: 70000 }, 1);
const HALF = E.run({ year: 2026, status: 'single', mode: 'stub', stubKind: 'total', st15: 9000, month: 9, income: 60000 }, 1);
const AMT = [2000, 4000, 6000, 8000, 10000, 12500];
const INC = [45000, 75000, 120000, 200000];
const TAB = AMT.map((a) => [a].concat(INC.map((i) => E.run({ year: 2026, status: 'single', mode: 'w2', tt: a, income: i }, 0).fedSaved)));
const PO = [[150000, 'single'], [200000, 'single'], [250000, 'single'], [275000, 'single'], [350000, 'mfj'], [450000, 'mfj']].map((q) => ({ inc: q[0], st: q[1], ded: E.dedAt(q[1] === 'mfj' ? 25000 : 12500, q[1], q[0]) }));

const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS Fact Sheet FS-2026-13 (August 2026), “Updates to questions and answers about the new deduction for qualified overtime compensation”: who qualifies, the limits, W-2 box 12 code TT, only the FLSA-required extra half, joint filing, Social Security number and Form W-4 (read 2026-12-25).</li>
          <li>IRS Notice 2025-69: how to work out 2025 qualified overtime from a pay stub, one third of a time-and-a-half total and one quarter of a double-time total (read 2026-12-25).</li>
          <li>26 U.S.C. § 225: the $12,500 and $25,000 limits, the $100 reduction for every $1,000 of income over $150,000 ($300,000 on a joint return) and tax years 2025 to 2028.</li>
          <li>The federal tax comes from the same engine as the <a href="/income-tax-calculator/">income tax calculator</a>: IRS Rev. Proc. 2025-32 and Rev. Proc. 2024-40 brackets, standard deduction and credits for 2026 and 2025.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice. It assumes the standard deduction and only wage income. State rules are not looked up: type a state rate only if you know your state also exempts overtime.</small></p>`;

const PG = {
  slug: 'no-tax-on-overtime-calculator', name: 'No Tax on Overtime Calculator', menu: 'No Tax on Overtime', body: 'p-bmr p-cc p-no',
  title: 'No Tax on Overtime Calculator: Tax Refund 2026',
  desc: 'No tax on overtime calculator: your overtime tax refund from hours, a pay stub or W-2 box 12 code TT. Deduction and tax saved, 2025 and 2026.',
  h1: 'No Tax on Overtime Calculator', eyebrow: 'Overtime tax refund · 2025 and 2026 · Schedule 1-A',
  lead: `Work out your <strong>overtime tax refund</strong>: the deduction and the federal tax it saves, from your hours, a pay stub or your W-2. A single person at <strong>${m0(B.rate)}</strong> an hour with <strong>${B.hours}</strong> overtime hours a week for ${B.weeks} weeks can deduct <strong>${m0(X.ded)}</strong> and save <strong>${m0(X.fedSaved)}</strong> of federal tax in 2026.`,
  schema: 'Free no tax on overtime calculator for 2025 and 2026: the Schedule 1-A overtime deduction from hours, pay stub totals or W-2 box 12 code TT, with the $12,500 and $25,000 limits, income phase-out, refund estimate and Form W-4 amount.',
  llms: 'Free no tax on overtime calculator: your overtime tax refund for 2025 and 2026 from hours, a pay stub or W-2 box 12 code TT, with limits, phase-out, spouses, refund or amount owed and the Form W-4 amount.',
  card: 'Your overtime tax refund from hours, a pay stub or your W-2, for 2025 and 2026.',
  faqs: [
    ['Is overtime really tax free?', 'No. You can deduct only the extra half that federal law requires for overtime, from federal income tax only. The normal rate for those hours is still taxed, and Social Security and Medicare apply to all of it.'],
    ['How much will I get back?', 'It depends on your overtime and your tax bracket. At ' + m0(B.rate) + ' an hour with ' + B.hours + ' overtime hours a week for ' + B.weeks + ' weeks, a single person deducts ' + m0(X.ded) + ' and saves ' + m0(X.fedSaved) + ' of federal tax in 2026.'],
    ['What is W-2 box 12 code TT?', 'From 2026 your employer reports the qualified overtime, the extra half only, in box 12 of Form W-2 with the code TT. Your deduction for 2026 and later can only use that amount.'],
    ['My W-2 amount looks too low. What can I do?', 'Ask your employer for a corrected Form W-2c. For 2026 and later, overtime that is not on a W-2 or W-2c cannot be deducted.'],
    ['How do I work out 2025 overtime from a pay stub?', 'For time-and-a-half, take one third of the total overtime pay: ' + m0(15000) + ' gives ' + m0(STUB.ded) + '. For double time take one quarter: ' + m0(20000) + ' gives ' + m0(DBL.ded) + '.'],
    ['What is the limit?', 'The deduction is at most $12,500, or $25,000 on a joint return. It shrinks by $100 for every $1,000 of income over $150,000 ($300,000 joint). A single person with ' + m0(12500) + ' of qualified overtime and ' + m0(P.income) + ' of income deducts ' + m0(P.ded) + '.'],
    ['Can a married couple both claim it?', 'Yes on a joint return, with one shared limit of $25,000. With ' + m0(20000) + ' and ' + m0(10000) + ' of qualified overtime and ' + m0(J.income) + ' of income, the deduction is ' + m0(J.ded) + '. Married people filing separately get nothing.'],
    ['Does overtime under state law or a union contract count?', 'Only the part federal law requires counts. Daily overtime under state law, or pay above time-and-a-half, is not part of the deduction.'],
    ['Who is not eligible?', 'Workers who are exempt from federal overtime rules, such as many executive, administrative and professional employees, people without a valid Social Security number, and married people filing separately.'],
    ['When do I get the money?', 'When you file your return: as a bigger refund or a smaller bill. To get it during the year instead, give your employer a new Form W-4 that counts the expected deduction in Step 4(b).'],
    ['Does it reduce Social Security and Medicare?', 'No. They are still taken from your whole overtime pay.'],
    ['Which years does it cover?', 'Tax years 2025 to 2028.']
  ],
  pills: [['/overtime-calculator/', 'Overtime Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/no-tax-on-tips-calculator/', 'No Tax on Tips', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>']]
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


const radio = mkSeg;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthSel = `<div class="fld"><span class="lab">The stub’s totals run through</span><div class="csel" id="noMonth" data-value="12"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="The stub totals run through"><span class="csel-val">The end of December</span>${chev}</button><div class="csel-panel" role="listbox">${MONTHS.map((x, i) => `<button type="button" class="csel-opt${i === 11 ? ' on' : ''}" role="option" aria-selected="${i === 11}" data-value="${i + 1}">The end of ${x}</button>`).join('')}</div></div></div>`;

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
        <h2 class="card-h2">Your overtime</h2>
        ${mkSeg('noYear', 'Tax year', [[2026, '2026'], [2025, '2025']], 2026)}
        ${note('noYearNote')}
        ${csel('noStatus', 'Filing status', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['hoh', 'Head of household'], ['mfs', 'Married filing separately'], ['unsure', 'I am not sure yet']])}
        ${note('noStatusNote')}
        ${mkSeg('noMode', 'What do you have?', [['hours', 'My hours'], ['stub', 'Pay stub'], ['w2', 'W-2']], 'hours')}
        ${note('noModeNote')}
        <div id="noHoursW">
          ${tfld('noRate', 'Your normal pay per hour', '$', 'e.g. 25', 'noRateNote')}
          ${tfld('noHours', 'Overtime hours a week', '', 'e.g. 8', 'noHoursNote')}
          ${tfld('noWeeks', 'Weeks with overtime in the year', 'optional', 'e.g. 50', 'noWeeksNote')}
          ${mkSeg('noMult', 'Your overtime is paid at', [[1.5, '1.5 × (time-and-a-half)'], [2, '2 × (double)']], 1.5)}
          ${note('noMultNote')}
        </div>
        <div id="noStubW" style="display:none">
          ${mkSeg('noKind', 'The stub shows', [['total', 'Total overtime pay'], ['half', 'The extra half only']], 'total')}
          ${note('noKindNote')}
          <div id="noTotalW">
            ${tfld('noSt15', 'Overtime pay this year at time-and-a-half', '$', 'e.g. 9,000', 'noSt15Note')}
            ${tfld('noSt2', 'Overtime pay this year at double time', '$', 'e.g. 1,200', 'noSt2Note')}
          </div>
          <div id="noHalfW" style="display:none">
            ${tfld('noStHalf', 'Overtime premium this year', '$', 'e.g. 3,000', 'noHalfNote')}
          </div>
          ${monthSel}
          ${note('noMonthNote')}
        </div>
        <div id="noW2W" style="display:none">
          ${tfld('noTT', 'W-2 box 12, code TT', '$', 'e.g. 5,000', 'noTTNote')}
          ${tfld('noTTStub', 'Time-and-a-half total on your year-end stub', '$', 'e.g. 15,000', 'noTTStubNote')}
        </div>
        <div id="noSpouseW" style="display:none">
          ${tfld('noSpouse', 'Spouse’s overtime: the extra half for the year', '$', 'e.g. 4,000', 'noSpouseNote')}
        </div>
        ${tfld('noIncome', 'Total pay for the year, overtime included', '$', 'e.g. 65,000', 'noIncomeNote')}
        ${tfld('noWith', 'Federal tax withheld for the year', '$', 'e.g. 6,000', 'noWithNote')}
        <div class="res-hint" id="noHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="noAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${mkSeg('noExempt', 'Are you exempt from federal overtime pay rules?', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('noExemptNote')}
          ${mkSeg('noSsn', 'Social Security number on your return?', [['yes', 'Yes'], ['no', 'No']], 'yes')}
          ${note('noSsnNote')}
          ${tfld('noPretax', '401(k) and pre-tax savings for the year', '$', 'e.g. 3,000', 'noPretaxNote')}
          ${tfld('noKids', 'Children under 17', 'optional', 'e.g. 2', 'noKidsNote', 'numeric')}
          ${tfld('noStRate', 'State tax rate, if your state also exempts overtime', '%', 'e.g. 4.5', 'noStRateNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="noClear" type="button">Clear fields</button>
          <button class="advbtn" id="noAdvBtn" type="button">
            <span id="noAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>`;
  const empty = 'Type your hourly rate and overtime hours to see your saving.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="noLab">Tax you save on 2026 overtime</div>
          <div class="res-big"><span id="noBig">—</span></div>
          <div class="res-sub" id="noSub">${empty}</div>
        </div>
        <div id="noBody" style="display:none">
          <p class="res-tip adv-tip" id="noTip"></p>
${sec('noRefundWrap', 'Your refund', tb('noRef', 'noRefKey'))}
${sec('noSplitWrap', 'What part of your overtime pay counts', '            <div id="noSplit"></div>\n            <p class="cb-note" id="noSplitKey"></p>')}
${sec('noCurveWrap', 'Where your income sits on the limit', '            <div id="noCurve"></div>\n            <p class="cb-note" id="noCurveKey"></p>')}
${sec('noChkWrap', 'Does your overtime qualify?', tb('noChk'))}
${sec('noRetWrap', 'Your tax with and without it', tb('noRet', 'noRetKey'))}
${sec('noPayWrap', 'Get it in each paycheck instead', tb('noPay', 'noPayKey'))}
${sec('noTabWrap', 'Tax saved by amount of overtime', tb('noTab', 'noTabKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="noCopyTxt">Copy result</button></div>
          <div id="noCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="noHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the no tax on overtime calculator</h2>
        <p>Choose the tax year and your filing status, then pick what you have in hand. <strong>My hours</strong> works from your normal hourly pay, your overtime hours a week and the weeks you work them. <strong>Pay stub</strong> takes the year-to-date overtime figures and stretches them to a full year if the stub is from earlier in the year. <strong>W-2</strong> takes box 12, code TT, and can check it against your year-end stub.</p>
        <p>Add your total pay so the tax is worked out in your real bracket, and the federal tax withheld if you want to see the refund or the bill. Under <strong>Go advanced</strong> set the overtime exemption, pre-tax savings, children and a state rate.</p>

        <h2 id="noFormula">The overtime deduction formula</h2>
        <div class="formula">
          Deduction = the extra half of your FLSA overtime, up to the limit, minus $100 for every $1,000 of income over the threshold
          <small>limit $12,500 ($25,000 joint) · threshold $150,000 ($300,000 joint) · tax years 2025 to 2028 · federal income tax only</small>
        </div>

        <h2 id="noExample">Worked example: ${B.hours} overtime hours a week at ${m0(B.rate)}</h2>
        <table class="dtable no-ex-t">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>Overtime pay, ${B.weeks} weeks at time-and-a-half</td><td>${m0(X.ot.pay)}</td></tr>
            <tr><td>Extra half that can be deducted</td><td>${m0(X.ot.own)}</td></tr>
            <tr><td>Total pay for the year</td><td>${m0(X.income)}</td></tr>
            <tr><td>Taxable income without the deduction</td><td>${m0(X.base.f.taxable)}</td></tr>
            <tr><td>Taxable income with it</td><td>${m0(X.withD.f.taxable)}</td></tr>
            <tr><td>Federal tax without it</td><td>${m(X.base.f.fedNet)}</td></tr>
            <tr><td>Federal tax with it</td><td>${m(X.withD.f.fedNet)}</td></tr>
            <tr><td>Federal tax saved</td><td>${m(X.fedSaved)}</td></tr>
            <tr><td>Social Security and Medicare still paid on the overtime</td><td>${m(X.fica)}</td></tr>
          </tbody>
        </table>
        <p>If ${m0(W.withheld)} of federal tax was withheld in this case, the refund is ${m(W.refund)} instead of ${m(W.refundBefore)}. The same overtime in 2025 saves ${m(X25.fedSaved)}.</p>

        <h2 id="noBy">Tax saved by overtime and income, single, 2026</h2>
        <table class="dtable no-ex-t">
          <thead><tr><th>Extra half</th>${INC.map((i) => '<th>' + m0(i / 1000) + 'k</th>').join('')}</tr></thead>
          <tbody>${TAB.map((r) => '<tr><td>' + m0(r[0]) + '</td>' + r.slice(1).map((v) => '<td>' + m0(v) + '</td>').join('') + '</tr>').join('')}</tbody>
        </table>
        <p>Columns are total pay for the year, standard deduction, no credits.</p>`;
  const right = `
        <h2 id="noWho">What counts as qualified overtime</h2>
        <p>Only overtime that the federal Fair Labor Standards Act requires, and only the part above your regular rate. For time-and-a-half that is the extra half. If your employer pays double time, the deduction still covers only the extra half. Daily overtime under state law, holiday or weekend premiums and overtime paid to exempt employees do not count. Your regular rate is more than the base hourly pay when you also get shift differentials or nondiscretionary bonuses: type the higher figure as your normal pay per hour.</p>
        <p>Overtime pay is still wages: it stays in your income, and Social Security and Medicare still come out of all of it.</p>

        <h2 id="noW2">W-2 box 12 code TT and pay stubs</h2>
        <p>From 2026 employers must report qualified overtime in <strong>box 12 of Form W-2 with code TT</strong>, and only the amount shown there can be deducted. If it is missing or too low, ask for a corrected W-2c. For 2025 there was no such requirement (some employers showed the amount on the W-2, often in box 14), so the IRS let workers use pay stubs: one third of a time-and-a-half total, or one quarter of a double-time total.</p>
        <p>Example: a time-and-a-half total of ${m0(9000)} through September is ${m0(HALF.ot.own)} of qualified overtime for a full year at the same pace.</p>

        <h2 id="noLimit">Limit and phase-out</h2>
        <table class="dtable no-ex-t">
          <thead><tr><th>Total income</th><th>Filing</th><th>Most you can deduct</th></tr></thead>
          <tbody>${PO.map((q) => '<tr><td>' + m0(q.inc) + '</td><td>' + (q.st === 'mfj' ? 'Joint' : 'Single') + '</td><td>' + m0(q.ded) + '</td></tr>').join('')}</tbody>
        </table>

        <h2 id="noW4">Getting it during the year</h2>
        <p>Your employer keeps withholding tax on overtime. You can give a new Form W-4 that counts the expected deduction in the Step 4(b) worksheet, which lowers withholding on each paycheck. Otherwise the saving arrives when you file.</p>

        <h2>Related tools</h2>
        <p>To work out the overtime pay itself use the <a href="/overtime-calculator/">overtime calculator</a>; for tips the <a href="/no-tax-on-tips-calculator/">no tax on tips calculator</a>; for your whole return the <a href="/income-tax-calculator/">income tax calculator</a>; and for take-home pay the <a href="/paycheck-calculator/">paycheck calculator</a>.</p>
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
    <span class="mbar-lab" id="noMLab">Tax saved</span>
    <div class="mbar-vals"><b id="noMVal">—</b></div>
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

    <h2 id="noFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initNoOtCalc();</script>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the overtime deduction for 2025 and 2026 from your hours, pay stub or W-2, and your refund</span></li>\n');
    return h;
  });
}

