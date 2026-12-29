const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /irr-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.irrEngine.
   Research: md-files/calcthis-irr-research.md. Run: node md-files/gen-irr-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/ir-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* IRR-ENGINE:START */'), blk.indexOf('/* IRR-ENGINE:END */')));
const E = CalcThis.irrEngine;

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
const f2n = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';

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
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const yt = (n) => Array.from({ length: n }, (_, i) => i);
const EX = [-5000, 1300, 1300, 1300, 1300, 1300], EXI = E.roots(EX, yt(6))[0];
if (!(Math.abs(EXI - 0.09434890745) < 1e-6)) throw new Error('example irr ' + EXI);
const EXTR = E.trail(EX, yt(6), EXI);
const dayN = (y, m, d) => Date.UTC(y, m - 1, d) / 86400000;
const MSD = [[2008, 1, 1, -10000], [2008, 3, 1, 2750], [2008, 10, 30, 4250], [2009, 2, 15, 3250], [2009, 4, 1, 2750]];
const MSI = E.roots(MSD.map((q) => q[3]), MSD.map((q) => (dayN(q[0], q[1], q[2]) - dayN(2008, 1, 1)) / 365))[0];
if (Math.abs(MSI - 0.373362535) > 1e-7) throw new Error('Microsoft XIRR example ' + MSI);
const MSP = E.roots(MSD.map((q) => q[3]), [0, 1, 2, 3, 4])[0];
const PA = [-10000, 0, 0, 0, 0, 15000], PB = [-10000, 3000, 3000, 3000, 3000, 3000];
const PAI = E.roots(PA, yt(6))[0], PBI = E.roots(PB, yt(6))[0];
const MUL = [-10, 21, -11], MULR = E.roots(MUL, [0, 1, 2]);
if (MULR.length !== 2) throw new Error('two irr example');
const DQ = [-100000, 50000, 30000, -20000, 130000], DQI = E.roots(DQ, yt(5))[0];
const SB = [-10000, 3000, 4000, 5000, 3000], SBI = E.roots(SB, yt(5))[0];
const DEPc = [-10000], DEPt = [0]; for (let j = 1; j <= 30; j++) { DEPc.push(-100); DEPt.push(j / 12); } DEPc.push(15000); DEPt.push(2.5);
const DEPI = E.roots(DEPc, DEPt)[0];
const NEED12 = E.needLast(EX, yt(6), 0.12);
const LATE = E.roots(EX, [0, 1, 2, 3, 4, 6])[0], EARLY = E.roots(EX, [0, 1, 2, 3, 4, 4])[0];
const LESS = (() => { const c2 = EX.slice(); c2[5] = 1300 * 0.7; return E.roots(c2, yt(6))[0]; })();
const QX = E.roots([-5000, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325, 325], yt(21).map((x) => x / 4))[0];
const TOT = 1300 * 5 - 5000, AVG = TOT / 5000 / 5;
if (!(EXI > 0 && DEPI > 0 && PBI > PAI)) throw new Error('example numbers');
const yrs = (x) => (Math.round(x * 100) / 100) + ' years';

const LINK = {
  irr: 'https://en.wikipedia.org/wiki/Internal_rate_of_return',
  xirr: 'https://support.microsoft.com/en-us/excel/functions/xirr-function'
};

const PG = {
  slug: 'irr-calculator', name: 'IRR Calculator', menu: 'IRR', body: 'p-bmr p-cc p-ir',
  title: 'IRR Calculator: Internal Rate of Return and XIRR',
  desc: 'IRR calculator: type cash flows by year, month or exact date, or regular deposits, to get the internal rate of return and see your money grow at that rate.',
  eyebrow: 'What rate does your money really earn?',
  lead: `Type what you put in and what comes back. Putting in ${m0(5000)} and receiving ${m0(1300)} a year for 5 years gives an IRR of <strong>${pc(EXI)}</strong> a year. Enter yearly, quarterly or monthly cash flows, exact dates (XIRR) or regular deposits, and see the account that earns that rate.`,
  schema: 'Free IRR calculator: the internal rate of return of cash flows by year, quarter or month, on exact dates (XIRR) or from a start amount, regular deposits and an ending balance, with every IRR when there is more than one, modified IRR, a chart of the money still invested at the IRR, what the last payment must be for a target rate and what a smaller or later payout does to the rate.',
  llms: 'Free IRR calculator: internal rate of return and XIRR for cash flows by period, on dates or with regular deposits, a chart of the account at the IRR, modified IRR and what-if payouts.',
  card: 'Internal rate of return and XIRR of any cash flows, with a chart of your money at that rate.',
  li: 'internal rate of return and XIRR of cash flows',
  faqs: [
    ['What is IRR?', 'The internal rate of return is the yearly rate at which your cash flows break even: if every payment is divided by (1 + rate) for each year it comes after the first, they add up to zero. For ' + m0(5000) + ' put in and ' + m0(1300) + ' a year for 5 years that rate is ' + pc(EXI) + ' a year.'],
    ['How do you calculate IRR?', 'There is no formula that solves for the rate directly, so it is found by trial: try a rate, add up the discounted cash flows, and adjust until the total is zero. The calculator does this for you and shows two rates either side of the answer, where the total changes sign, in the steps under the result.'],
    ['What is a good IRR?', 'It depends on what else you could do with the money at similar risk. Type that rate as a target under Go advanced and the page says whether the IRR is above or below it, what the last payment would need to be to reach it, and the total of your cash flows at that rate.'],
    ['What is the difference between IRR and XIRR?', 'IRR assumes the cash flows come at equal intervals. XIRR uses the real dates, counting days ÷ 365 as the Excel XIRR function does. Excel’s own example (' + MSD.map((q) => f2n(q[3]).replace('.00', '')).join(', ') + ' on five dates between 2008 and 2009) gives ' + pc(MSI) + ' with dates, and ' + pc(MSP) + ' if the same five flows were a year apart. Choose On dates for XIRR.'],
    ['Can a project have more than one IRR?', 'Yes, when the cash flows change sign more than once. ' + MUL.map(f2n).join(', ').replace(/\.00/g, '') + ' (money out, in, then out again) has two IRRs, ' + MULR.map((x) => pc(x)).join(' and ') + '. The calculator lists every rate it finds, shows the one closest to 10% and says there are several; in that case compare cash flows by their value at your target rate instead.'],
    ['Why is IRR different from the average return?', 'The average return ignores when the money moves. Two investments that each turn ' + m0(10000) + ' into ' + m0(15000) + ' over 5 years have the same simple average of 10% a year, but if all of it arrives at the end the IRR is ' + pc(PAI) + ', and if ' + m0(3000) + ' comes back every year it is ' + pc(PBI) + ', because money that comes back sooner can be used again.'],
    ['What does the chart of the account show?', 'It shows the money still invested if it earned exactly the IRR: the balance grows, each payout comes out of it, and it ends at zero. If the IRR were any higher or lower the line would not end at zero, which is why that rate is the break-even rate.'],
    ['How do I find the IRR with regular deposits?', 'Choose Deposits and type the start amount, how long you hold it, the ending balance and the amount you add or take out and how often. ' + m0(10000) + ' held for 2 years 6 months with ' + m0(100) + ' added every month and ' + m0(15000) + ' at the end earns ' + pc(DEPI) + ' a year.'],
    ['What is the difference between IRR and NPV?', 'NPV is an amount of money at a discount rate you choose; the IRR is the rate at which the NPV is zero. Use the <a href="/net-present-value-calculator/">net present value calculator</a> to see the value in today’s money at your own rate, and this page to find the rate itself.']
  ],
  pills: [['/net-present-value-calculator/', 'Net Present Value Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/cagr-calculator/', 'CAGR Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>']]
};

const rowF = (k) => `<div class="fld" id="irCw${k}"><label class="lab" for="irC${k}"><span class="ir-rl">Year ${k} cash flow</span> <span class="unit">$</span></label><div class="inp"><input id="irC${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 1,300"></div></div>`;
const dRowF = (k) => `<div class="ir-dr" id="irDw${k}"><div class="fld"><label class="lab" for="irDt${k}">${k === 0 ? 'Date in' : 'Date ' + (k + 1)}</label><div class="inp"><input id="irDt${k}" type="text" inputmode="text" autocomplete="off" placeholder="2024-01-15"></div></div><div class="fld"><label class="lab" for="irAm${k}">${k === 0 ? 'Money put in' : 'Amount ' + (k + 1)} <span class="unit">$</span></label><div class="inp"><input id="irAm${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. ${k === 0 ? '5,000' : '1,300'}"></div></div></div>`;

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

  const curSel = `<div class="csel sl-cur" id="irCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const FQ = [['1', 'Once a year'], ['2', 'Twice a year'], ['4', 'Every quarter'], ['12', 'Every month'], ['24', 'Twice a month'], ['26', 'Every two weeks'], ['52', 'Every week']];
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your cash flows</h2>${curSel}</div>
        ${mkSeg('irMode', 'Enter the money', [['list', 'By period'], ['dates', 'On dates'], ['dep', 'Deposits']], 'list')}
        <div id="irPaneL">
          ${tf('irC0', 'Money you put in at the start', '$', 'e.g. 5,000', 'irC0Note')}
          <div id="irRows">${[1, 2, 3, 4, 5].map(rowF).join('')}</div>
          ${note('irRowsNote')}
          <div class="add-row split" style="margin-top:0;margin-bottom:15px">
            <button class="linkbtn" id="irAdd" type="button">Add a year</button>
            <button class="linkbtn" id="irDel" type="button">Remove last year</button>
          </div>
        </div>
        <div id="irPaneD" style="display:none">
          <div id="irDRows">${[0, 1, 2, 3].map(dRowF).join('')}</div>
          ${note('irDNote')}
          <div class="add-row split" style="margin-top:0;margin-bottom:15px">
            <button class="linkbtn" id="irDAdd" type="button">Add a cash flow</button>
            <button class="linkbtn" id="irDDel" type="button">Remove last cash flow</button>
          </div>
        </div>
        <div id="irPaneP" style="display:none">
          ${tf('irInit', 'Money you start with', '$', 'e.g. 10,000', 'irInitNote')}
          <div class="ir-two"><div class="fld"><label class="lab" for="irYrs">Years held</label><div class="inp"><input id="irYrs" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 2"></div></div><div class="fld"><label class="lab" for="irMos">Months held</label><div class="inp"><input id="irMos" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 6"></div></div></div>
          ${note('irHoldNote')}
          ${tf('irEnd', 'Ending balance', '$', 'e.g. 15,000', 'irEndNote')}
          ${tf('irAmt', 'Regular amount (optional)', '$', 'e.g. 100', 'irAmtNote')}
          ${mkSeg('irDW', 'The regular amount is', [['dep', 'Added'], ['wd', 'Taken out']], 'dep')}
          ${sel('irFq', 'How often', FQ, '12')}
          ${mkSeg('irWhen', 'It is paid', [['end', 'At the end of each period'], ['start', 'At the start']], 'end')}
        </div>
        <div class="res-hint" id="irHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="irAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('More options')}
          <div id="irAdvL">
            ${sel('irPU', 'Each cash flow is for a', [['years', 'Year'], ['quarters', 'Quarter'], ['months', 'Month']], 'years')}
            ${sel('irTim', 'Cash flows arrive', [['end', 'At the end of each period'], ['start', 'At the start of each period']], 'end')}
          </div>
          ${tf('irHur', 'Target rate a year (optional)', '%', 'e.g. 10', 'irHurNote')}
          ${tf('irFin', 'Borrowing rate for money out (optional)', '%', 'e.g. 8', 'irFinNote')}
          ${tf('irRein', 'Reinvestment rate for money in (optional)', '%', 'e.g. 8', 'irReinNote')}
          <div id="irAdvPaste"><div class="fld"><label class="lab" for="irPaste">Paste your cash flows (optional)</label><textarea class="ci-ta" id="irPaste" placeholder="e.g. -5000&#10;1300 x 5&#10;or paste columns from Excel" aria-label="Paste cash flows" spellcheck="false"></textarea></div>
          ${note('irPasteNote')}</div>
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="irClear" type="button">Clear fields</button>
          <button class="advbtn" id="irAdvBtn" type="button">
            <span id="irAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="irEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="irLab">Internal rate of return</div>
          <div class="res-big"><span id="irBig">—</span></div>
          <div class="res-sub" id="irSub">Type what you put in and the first cash flow.</div>
        </div>
        <div id="irBody" style="display:none">
          <p class="res-tip adv-tip" id="irTip"></p>
${sec('irChartWrap', 'Your money at the IRR', '            <div id="irChart"></div>\n            <p class="cb-note" id="irChartKey" style="display:none"></p>')}
${sec('irNumWrap', 'The numbers', tb('irNumT'))}
${sec('irWhatWrap', 'What would it take?', tb('irWhatT', 'irWhatKey') + '\n' + sec('irTimeWrap', 'If the last payment moves', tb('irTimeT')), true)}
${sec('irChart2Wrap', 'The total at every rate', '            <div id="irChart2"></div>\n            <p class="cb-note" id="irChart2Key" style="display:none"></p>')}
${sec('irFlowWrap', 'The account, step by step', tb('irFlowT', 'irFlowKey'))}
          <div class="cc-tools prv-tools" id="irTools"><button class="linkbtn" type="button" data-copy="irCopyTxt">Copy result</button></div>
          <div id="irCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="irHowH">How it is worked out</p>
          <ol class="prv-steps" id="irHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the IRR calculator</h2>
        <p>Choose how you know your money. <strong>By period</strong>: type what you put in at the start, then the cash flow for each year; money you receive is positive and money you pay out is negative. <strong>On dates</strong>: type a date and an amount for each cash flow and you get the XIRR. <strong>Deposits</strong>: type what you start with, how long you hold it, the ending balance and any regular amount you add or take out.</p>
        <p><strong>Go advanced</strong> lets you use quarters or months, count cash flows from the start of the period, type a target rate, set the borrowing and reinvestment rates for the modified IRR and paste your cash flows from a spreadsheet, where “1300 x 5” repeats a line five times.</p>

        <h2 id="irFormula">How IRR is calculated</h2>
        <div class="formula">
          0 = cash flow<sub>0</sub> + cash flow<sub>1</sub> ÷ (1 + IRR) + cash flow<sub>2</sub> ÷ (1 + IRR)<sup>2</sup> + …
          <small>money you put in is a negative cash flow</small>
        </div>
        <p>The ${a(LINK.irr, 'internal rate of return')} is the discount rate at which the cash flows add up to zero. It cannot be rearranged into a formula, so the calculator tries rates until the total is zero and shows two rates either side of the answer.</p>

        <h2 id="irExample">Worked example: ${m0(5000)} in, ${m0(1300)} a year for 5 years</h2>
        ${table(['Year', 'Cash flow', 'Discount factor at ' + pc(EXI), 'Worth at the start'], EX.map((v, j) => { const df = Math.pow(1 + EXI, -j); return row(j === 0 ? 'Start' : String(j), f2n(v), df.toFixed(4), f2n(v * df)); }))}
        <p>The five payments are worth ${m2(EX.slice(1).reduce((s, v, j) => s + v * Math.pow(1 + EXI, -(j + 1)), 0))} at the start, exactly what was put in, so the total is zero and the IRR is ${pc(EXI)} a year. The simple average is lower: ${m0(TOT)} of gain on ${m0(5000)} over 5 years is ${pc(AVG)} a year, because the money comes back gradually.</p>

        <h2 id="irAccount">The account at the IRR</h2>
        ${table(['Year', 'Growth', 'Cash flow', 'Account after'], EXTR.map((q, j) => row(j === 0 ? 'Start' : String(j), f2n(q.grow), f2n(q.c), f2n(q.bal))))}
        <p>This is the picture the calculator draws for your own numbers: the ${m0(5000)} grows at ${pc(EXI)} a year, each ${m0(1300)} payment comes out, and after year 5 nothing is left.</p>`;
  const right = `
        <h2 id="irDatesH">IRR with exact dates (XIRR)</h2>
        <p>When payments are not a year apart, use <strong>On dates</strong>. The days between dates are divided by 365, the same as the ${a(LINK.xirr, 'XIRR function in Excel')}. Its example puts in ${m0(10000)} on 1 January 2008 and receives ${f2n(2750)}, ${f2n(4250)}, ${f2n(3250)} and ${f2n(2750)} on four later dates: the XIRR is ${pc(MSI)}. Counting the same five flows as one a year apart would give ${pc(MSP)}.</p>

        <h2 id="irAvgH">IRR is not the average return</h2>
        <p>Two investments that each turn ${m0(10000)} into ${m0(15000)} over 5 years earn the same 10% a year on average. If all the money arrives at the end the IRR is ${pc(PAI)}; if ${m0(3000)} comes back every year it is ${pc(PBI)}. The sooner the money returns, the higher the IRR, which is why the table of numbers shows both.</p>

        <h2 id="irMultiH">When there are two IRRs</h2>
        <p>${MUL.map(f2n).join(', ').replace(/\.00/g, '')} (out, in, out) has two IRRs, ${MULR.map((x) => pc(x)).join(' and ')}. This happens when the cash flows change sign more than once, for example a project that needs money again later. The calculator lists every rate, shows the one closest to 10% and warns you; then rely on the total at your target rate or the modified IRR, which finances money out and reinvests money in at rates you choose.</p>

        <h2 id="irWhatH">What would it take</h2>
        <p>For the example, a last payment 30% smaller (${m0(1300 * 0.7)}) lowers the IRR to ${pc(LESS)}; receiving it a year late lowers it to ${pc(LATE)} and a year early raises it to ${pc(EARLY)}. To reach a target of 12% a year the last payment would have to be ${m2(NEED12)} instead of ${m0(1300)}. Type a target rate under Go advanced to see that figure for your own cash flows.</p>

        <h2 id="irQuarterH">Quarterly and monthly cash flows</h2>
        <p>The IRR is always shown as a yearly rate. If ${m0(325)} came back every quarter for 5 years on ${m0(5000)} put in, the IRR is ${pc(QX)} a year (about ${pc(Math.pow(1 + QX, 0.25) - 1)} each quarter). Pick Quarter or Month under Go advanced.</p>

        <h2>IRR and net present value</h2>
        <p>The IRR is the rate where the net present value is zero. To see what the cash flows are worth in today’s money at a rate of your own, use the <a href="/net-present-value-calculator/">net present value calculator</a>. For a single start and end value, use the <a href="/cagr-calculator/">CAGR calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.irr, 'Wikipedia: Internal rate of return')}: IRR as the rate that makes NPV zero, projects with more than one IRR and the modified IRR (read 26 December 2026).</li>
          <li>${a(LINK.xirr, 'Microsoft Support: XIRR function')}: the 365-day year, the starting guess of 10% and the example above (read 28 December 2026).</li>
          <li>The feature set was checked against the IRR calculators of calculator.net, Omnicalculator, Inch Calculator, Gigacalculator, DQYDJ and Snowball Analytics.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice.</small></p>`;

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
    <span class="mbar-lab" id="irMLab">IRR a year</span>
    <div class="mbar-vals"><b id="irMVal">—</b></div>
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

    <h2 id="irFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initIrrCalc();</script>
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
const prev = { slug: 'dividend-calculator', menu: 'Dividend', name: 'Dividend Calculator', llms: 'Dividend Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" stroke="#37503F" stroke-width="2"/><path d="M11 21l10-10M12 12h.01M20 20h.01" stroke="#B5761F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
