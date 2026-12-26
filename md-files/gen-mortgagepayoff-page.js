const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /mortgage-payoff-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.mpEngine (on lpEngine).
   Research: md-files/calcthis-mortgagepayoff-research.md. Run: node md-files/gen-mortgagepayoff-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* PAYOFF-ENGINE:START */'), app.indexOf('/* PAYOFF-ENGINE:END */')));
const blk = fs.readFileSync(ROOT + 'md-files/mp-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* MPAY-ENGINE:START */'), blk.indexOf('/* MPAY-ENGINE:END */')));
const L = CalcThis.lpEngine, E = CalcThis.mpEngine;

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
const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };

/* ---------- numbers: a $400,000, 30-year, 6% loan with 25 years left ---------- */
const G = L.orig(400000, 0.06, 360, 300, 'month', 'level');
const mk = (more) => Object.assign({ bal: G.bal, annual: 0.06, comp: 'month', pay: G.pay, start: 0, freq: 'month', extra: 0, accel: true }, more || {});
const run = (more) => E.sim(E.planCfg(mk(more)));
const BASE = run(), X200 = run({ extra: 200 }), X500 = run({ extra: 500 }), X1000 = run({ extra: 1000 });
const BI = run({ freq: 'two' }), BIN = run({ freq: 'two', accel: false });
const YR = run({ yAmt: 5000, yCal: 0 }), ONE = run({ ones: { 1: 20000 } });
const NEED20 = L.need(Object.assign(E.baseCfg(mk()), { pay: 0, extra: 0 }), 240);
const INV = E.invest(mk(), 500, 0.07), BE = E.breakEven(mk(), 500);
const RC = E.recast(mk(), 50000);
const RF = E.refi(mk(), 0.05, 360);
/* PMI example: 360,000 at 6.5% for 30 years on a 400,000 home, 150 of PMI */
const G2 = L.orig(360000, 0.065, 360, 360, 'month', 'level');
const mk2 = (more) => Object.assign({ bal: 360000, annual: 0.065, comp: 'month', pay: G2.pay, start: 0, freq: 'month', extra: 0, accel: true }, more || {});
const P0 = E.sim(E.baseCfg(mk2())), P3 = E.sim(E.planCfg(mk2({ extra: 300 })));
const PM0 = E.pmiDates({ bal: 360000, V: 400000, made: 0, termM: 360 }, P0, P0), PM3 = E.pmiDates({ bal: 360000, V: 400000, made: 0, termM: 360 }, P0, P3);
if (!BASE.done || !X500.done || !RC || !INV || BE === null || PM3.p80 === null) throw new Error('example numbers missing');

const LINK = {
  pmi: 'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/',
  srv: 'https://www.consumerfinance.gov/consumer-tools/mortgages/your-mortgage-servicer-must-comply-with-federal-rules/',
  recast: 'https://singlefamily.fanniemae.com/job-aid/loan-delivery/topic/loan_delivery_job_aids_recast_loan_overview.htm'
};
const a = (href, text) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;
const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;

const PG = {
  slug: 'mortgage-payoff-calculator', name: 'Mortgage Payoff Calculator', menu: 'Mortgage Payoff', body: 'p-bmr p-cc p-mp',
  title: 'Mortgage Payoff Calculator: Pay Off Early, Drop PMI',
  desc: 'Mortgage payoff calculator: payoff date and interest saved with extra or biweekly payments, the extra needed for a date you choose, and when PMI can end.',
  eyebrow: 'For a mortgage you already have',
  lead: `Type what you owe, your rate and your payment to see when the mortgage ends. A ${m0(400000)} loan at 6% with 25 years left ends in <strong>${span(BASE.months)}</strong>; ${m0(500)} extra a month brings that to <strong>${span(X500.months)}</strong> and saves ${m0(BASE.interest - X500.interest)} of interest. It also shows the month PMI can go.`,
  schema: 'Free mortgage payoff calculator for a mortgage you already have: payoff date and interest saved with extra monthly, yearly and one-time payments, biweekly and weekly payments, the extra needed to finish by a date, when PMI can be cancelled, the full monthly payment with taxes and insurance, recast, paying extra against investing, and refinancing.',
  llms: 'Free mortgage payoff calculator: payoff date and interest saved by extra, biweekly or one-time payments, the extra needed for a date, the month PMI can end, recast, invest-or-pay-extra and refinance comparisons.',
  card: 'When your mortgage ends, what extra payments save and when PMI can go.',
  li: 'when your mortgage ends, what extra payments save and the month PMI can be cancelled',
  faqs: [
    ['How do I pay off my mortgage early?', 'Check your loan allows extra payments and ask your servicer to apply them to principal. Then add a fixed amount each month, a yearly sum or a lump sum. On the example loan (' + m0(400000) + ' at 6%, 25 years left) ' + m0(500) + ' extra a month ends it in ' + span(X500.months) + ' instead of ' + span(BASE.months) + '.'],
    ['How much interest does an extra ' + m0(200) + ' a month save?', 'On the example loan it saves ' + m0(BASE.interest - X200.interest) + ' and ends the mortgage ' + span(BASE.months - X200.months) + ' sooner. ' + m0(1000) + ' a month saves ' + m0(BASE.interest - X1000.interest) + '.'],
    ['What extra payment finishes my mortgage in 20 years?', 'Choose “By a date” and type 20. On the example loan you would pay ' + m2(NEED20) + ' a month in all, which is ' + m2(NEED20 - G.pay) + ' more than the ' + m2(G.pay) + ' payment.'],
    ['Do biweekly mortgage payments help?', 'Half the monthly payment every two weeks is 26 half payments, the same as 13 monthly payments a year. On the example loan that ends it in ' + span(BI.months) + ' and saves ' + m0(BASE.interest - BI.interest) + '. If the money a year stays the same and is only spread over 26 dates, it takes ' + span(BIN.months) + '.'],
    ['When can I stop paying PMI?', 'You can ask to cancel when the balance reaches 80% of the home’s original value; it must end by itself when the scheduled balance reaches 78% or at the halfway point of the loan, whichever comes first. FHA and VA loans follow other rules. Source: Consumer Financial Protection Bureau.'],
    ['Do extra payments end PMI sooner?', 'They bring forward the day you can ask to cancel. On a ' + m0(360000) + ' loan at 6.5% for a ' + m0(400000) + ' home, you can ask in month ' + PM0.b80 + ' on schedule, or month ' + PM3.p80 + ' with ' + m0(300) + ' extra a month. The automatic end follows the scheduled balance, so extra payments do not move it.'],
    ['Is it better to pay extra or invest the money?', 'It depends on the return you can count on. On the example loan investing ' + m0(500) + ' a month beats paying extra only above about ' + (BE * 100).toFixed(1).replace(/\.0$/, '') + '% a year, before tax and without risk. Type a return under Go advanced to compare.'],
    ['What is a mortgage recast?', 'You pay a large sum toward principal and the servicer recalculates a lower payment over the same remaining term and rate. On the example loan a ' + m0(50000) + ' sum lowers the payment from ' + m2(G.pay) + ' to ' + m2(RC.newPay) + '. Whether it is allowed, the smallest sum and the fee are up to your servicer.'],
    ['Should I refinance to a shorter term instead?', 'A new loan can lower the rate, but it costs closing costs and restarts the clock. Type the new rate, term and costs under Go advanced to compare it with your extra payments.'],
    ['Why is my lender’s payoff figure different?', 'A payoff quote includes interest to the day you pay and any unpaid fees. Your servicer must answer a written request for it within seven business days.'],
    ['Does the calculator include taxes and insurance?', 'Not in the payoff date. Type them under Go advanced to see your full monthly payment today, after PMI is cancelled and after the mortgage is paid.']
  ],
  pills: [['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 18L20 8M4 20h16"/>'], ['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>'], ['/cash-out-refinance-calculator/', 'Cash-Out Refinance Calculator', '<path d="M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5M18 3v4h-4M6 21v-4h4"/>']]
};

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

  const curSel = `<div class="csel sl-cur" id="mpCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => [String(i), m]);
  const input = `
        <div id="mpMain">
        <div class="sl-head"><h2 class="card-h2">Your mortgage</h2>${curSel}</div>
        ${mkSeg('mpKnow', 'What do you know?', [['bal', 'My balance'], ['orig', 'The original loan']], 'bal')}
        <div id="mpBalF">${tf('mpBal', 'Balance you still owe', '$', 'e.g. 250,000', 'mpBalNote')}</div>
        <div id="mpOrigF" style="display:none">
          ${tf('mpAmt', 'Amount you borrowed', '$', 'e.g. 400,000', 'mpAmtNote')}
          ${tf('mpTerm', 'Loan term', 'years', 'e.g. 30', 'mpTermNote', 'text')}
          ${tf('mpLeft', 'Time left to pay', 'years', 'e.g. 25', 'mpLeftNote', 'text')}
          ${tf('mpFirst', 'Month of your first payment (optional)', '', 'e.g. Jan 2020', 'mpFirstNote', 'text')}
        </div>
        ${tf('mpRate', 'Interest rate a year', '%', 'e.g. 6.5', 'mpRateNote')}
        <div id="mpPayF">${tf('mpPay', 'Your monthly payment', '$', 'e.g. 1,800', 'mpPayNote')}</div>
        ${mkSeg('mpGoal', 'What do you want to know?', [['when', 'When it ends'], ['date', 'By a date'], ['now', 'Pay it all now']], 'when')}
        <div id="mpByF" style="display:none">${tf('mpBy', 'Be done by', '', 'e.g. Jun 2040 or 15', 'mpByNote', 'text')}</div>
        ${tf('mpExtra', 'Extra you could add each month (optional)', '$', 'e.g. 200', 'mpExtraNote')}
        <div class="chips mp-chips" id="mpChips"><span>Add to the extra:</span> <button type="button" data-v="50">+50</button><button type="button" data-v="100">+100</button><button type="button" data-v="250">+250</button><button type="button" data-v="500">+500</button></div>
        ${tf('mpYA', 'Extra each year (optional)', '$', 'e.g. 2,000', 'mpYANote')}
        ${tf('mpOne', 'One-time extra (optional)', '$', 'e.g. 10,000', 'mpOneNote')}
        ${mkSeg('mpFreq', 'How will you pay?', [['month', 'Monthly'], ['two', 'Every 2 weeks'], ['week', 'Every week']], 'month')}
        ${note('mpFreqNote')}
        </div>
        <div class="res-hint" id="mpHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="mpAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Your full payment')}
          ${tf('mpVal', 'Home value when you bought it', '$', 'e.g. 450,000', 'mpValNote')}
          ${tf('mpPmi', 'PMI each month', '$', 'e.g. 150', 'mpPmiNote')}
          ${tf('mpEsc', 'Taxes, insurance and HOA each month', '$', 'e.g. 600', 'mpEscNote')}
          <div class="proj-sep"></div>
          ${grp('When the extra goes in')}
          ${sel('mpYM', 'Month of the yearly extra', months, '0', 'mpYMNote')}
          ${tf('mpExFrom', 'Monthly extra starts in', '', 'e.g. Mar 2028', 'mpExFromNote', 'text')}
          ${tf('mpOneM', 'Month of the one-time extra', '', 'e.g. 6', 'mpOneMNote', 'numeric')}
          <div id="mpAccelF" style="display:none">
          ${mkSeg('mpAccel', 'Biweekly and weekly payments', [['yes', '13 payments a year'], ['no', '12 payments a year']], 'yes')}
          ${note('mpAccelNote')}
          </div>
          ${sel('mpComp', 'Interest is added', [['month', 'Every month (US)'], ['six', 'Twice a year (Canada)']], 'month', 'mpCompNote')}
          ${tf('mpStart', 'Month of your next payment', '', 'e.g. Jan 2027', 'mpStartNote', 'text')}
          <div class="proj-sep"></div>
          ${grp('Compare with')}
          ${tf('mpInv', 'Invest the extra instead: yearly return', '%', 'e.g. 7', 'mpInvNote')}
          ${tf('mpRfRate', 'Refinance: new interest rate', '%', 'e.g. 5', 'mpRfRateNote')}
          ${tf('mpRfTerm', 'Refinance: new loan term', 'years', 'e.g. 30', 'mpRfTermNote', 'text')}
          ${tf('mpRfCost', 'Refinance: closing costs', '$', 'e.g. 4,000', 'mpRfCostNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="mpClear" type="button">Clear fields</button>
          <button class="advbtn" id="mpAdvBtn" type="button">
            <span id="mpAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="mp-ex"><button class="linkbtn" id="mpEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="mpLab">Paid off in</div>
          <div class="res-big"><span id="mpBig">—</span></div>
          <div class="res-sub" id="mpSub">Type your balance, the rate and your payment.</div>
        </div>
        <div id="mpBody" style="display:none">
          <p class="res-tip adv-tip" id="mpTip"></p>
          <div class="mp-bar" id="mpBar" role="img" aria-label="What you still pay: principal, interest, PMI and taxes"></div>
          <div class="mp-key" id="mpBarKey"></div>
          <p class="cb-note" id="mpBarNote"></p>
${sec('mpDatesWrap', 'Key dates', tb('mpDatesT', 'mpDatesNote'))}
${sec('mpChartWrap', 'What you still owe', '            <div id="mpChart"></div>')}
${sec('mpCmpWrap', 'Side by side', tb('mpCmpT'))}
${sec('mpPayWrap', 'Your full monthly payment', tb('mpPayT', 'mpPayTNote'))}
${sec('mpNowWrap', 'Paying it all now', tb('mpNowT', 'mpNowNote'))}
${sec('mpRecWrap', 'A lump sum: lower payment or shorter loan', tb('mpRecT', 'mpRecNote'))}
${sec('mpInvWrap', 'Pay extra or invest it', tb('mpInvT', 'mpInvNote2'))}
${sec('mpRfWrap', 'Refinance or pay extra', tb('mpRfT', 'mpRfNote'))}
${sec('mpMoreWrap', 'If you paid more', tb('mpMoreT'))}
${sec('mpSchWrap', 'Payment schedule', '            ' + mkSeg('mpView', 'Show', [['pay', 'By payment'], ['year', 'By year']], 'pay') + '\n' + tb('mpSchT') + '\n            <p><button class="linkbtn" id="mpAll" type="button" style="display:none">Show all rows</button></p>')}
          <div class="cc-tools mp-tools" id="mpTools"><button class="linkbtn" type="button" data-copy="mpCopyTxt">Copy result</button><button class="linkbtn" id="mpCsv" type="button">Download schedule (CSV)</button><button class="linkbtn" id="mpPrint" type="button">Print or save as PDF</button></div>
          <div id="mpCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="mpHowH">How it is worked out</p>
          <ol class="mp-steps" id="mpHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the mortgage payoff calculator</h2>
        <p>Start with the mortgage as it is today. With <strong>My balance</strong>, type what you still owe, the interest rate and your monthly payment (principal and interest only). With <strong>The original loan</strong>, type what you borrowed, the term and the time left, or the month of your first payment, and the balance is worked out. Then pick a question: when it ends, the extra needed to finish by a date, or what paying it all now would skip.</p>
        <p>Add any extra money: every month, once a year or once. <strong>Go advanced</strong> adds the home value and PMI, taxes and insurance, the month your extras go in, Canadian interest, and comparisons with investing, a recast and a refinance.</p>

        <h2 id="mpFormula">How mortgage payoff is calculated</h2>
        <div class="formula">
          interest for a month = balance × yearly rate ÷ 12
          <small>new balance = old balance + interest − payment − extra · repeated until the balance is zero</small>
        </div>

        <h2 id="mpExample">Worked example: ${m0(400000)} at 6% for 30 years, 25 years left</h2>
        <p>The monthly payment on ${m0(400000)} at 6% over 30 years is ${m2(G.pay)}. After 5 years of payments ${m2(G.bal)} is still owed.</p>
        ${table(['Extra a month', 'Paid off in', 'Interest left', 'Interest saved'], [row(m0(0), span(BASE.months), m0(BASE.interest), m0(0)), row(m0(200), span(X200.months), m0(X200.interest), m0(BASE.interest - X200.interest)), row(m0(500), span(X500.months), m0(X500.interest), m0(BASE.interest - X500.interest)), row(m0(1000), span(X1000.months), m0(X1000.interest), m0(BASE.interest - X1000.interest))])}
        <p>The first month’s interest is ${m2(G.bal * 0.06 / 12)}, so only ${m2(G.pay - G.bal * 0.06 / 12)} of the first payment lowers the debt. Every extra dollar goes straight to the balance, which is why extras paid early save the most.</p>

        <h2 id="mpWays">Ways to end a mortgage sooner</h2>
        <ul>
          <li><strong>A fixed extra each month.</strong> The easiest to plan. ${m0(500)} a month: ${span(X500.months)}.</li>
          <li><strong>One yearly sum.</strong> A ${m0(5000)} bonus every January ends the example in ${span(YR.months)}.</li>
          <li><strong>One lump sum.</strong> ${m0(20000)} paid now: ${span(ONE.months)}.</li>
          <li><strong>Half the payment every two weeks.</strong> ${span(BI.months)}, saving ${m0(BASE.interest - BI.interest)}. Check your servicer applies part payments at once; some hold them until the full amount arrives.</li>
          <li><strong>Pick the end date.</strong> To be done in 20 years you would pay ${m2(NEED20)} a month, ${m2(NEED20 - G.pay)} more than now.</li>
        </ul>`;
  const right = `
        <h2 id="mpPmiH">When PMI can end</h2>
        <p>Private mortgage insurance is a monthly charge on many loans with less than 20% down. The ${a(LINK.pmi, 'Consumer Financial Protection Bureau')} sets out the rules for single-family homes closed after July 1999: you can ask your servicer to cancel when the balance is scheduled to reach 80% of the home’s original value, and you can ask earlier if extra payments take it there. PMI must end by itself when the scheduled balance reaches 78%, or the month after the halfway point of the loan, whichever comes first. To cancel on request you must ask in writing, be current, have no second mortgage and show the home has not lost value. FHA and VA loans have different rules.</p>
        ${table(['A ' + m0(360000) + ' loan at 6.5%, home worth ' + m0(400000), 'You can ask to cancel', 'PMI paid at ' + m0(150)], [row('On schedule', 'Month ' + PM0.b80, m0(150 * PM0.b80)), row(m0(300) + ' extra a month', 'Month ' + PM3.p80, m0(150 * PM3.p80))])}
        <p>The calculator finds both dates from your balance and the home value you type, and adds the PMI you stop paying.</p>

        <h2 id="mpPayH">Your full monthly payment</h2>
        <p>Taxes and insurance often go through an escrow account and change from year to year, so they are kept out of the payoff date. Type them to see what you pay today, after PMI is cancelled, and after the mortgage is gone, when only taxes and insurance are left. The ${a(LINK.srv, 'CFPB')} says to check that your loan allows extra payments and to make sure they are applied to principal rather than interest.</p>

        <h2 id="mpRecast">A lump sum: recast or keep the payment</h2>
        <p>With ${m0(50000)} on the example loan you can keep the payment of ${m2(G.pay)} and finish in ${span(RC.keep.months)}, or recast: the payment falls to ${m2(RC.newPay)} and the end date stays in ${span(RC.rc.months)}. Keeping the payment saves ${m0(RC.rc.interest - RC.keep.interest)} more interest. Fannie Mae describes a recast as a lower payment from re-amortizing the new balance over the remaining term (${a(LINK.recast, 'recast overview')}); your servicer decides whether to offer one and at what cost.</p>

        <h2 id="mpInvest">Pay extra or invest it</h2>
        <p>Paying extra earns a sure return equal to your mortgage rate. If you invest ${m0(500)} a month instead, you come out ahead only if the investment earns more than about ${(BE * 100).toFixed(1).replace(/\.0$/, '')}% a year over the ${span(BASE.months)} left. At 7% a year the investments would be worth ${m0(INV.B)} against ${m0(INV.A)} for the paid-off route, before tax. Returns are not guaranteed and mortgage interest may be deductible, so treat this as a guide.</p>

        <h2 id="mpRefi">Refinance or pay extra</h2>
        <p>A new ${m0(G.bal)} loan at 5% over 30 years has a payment of ${m2(RF.pay)} and ${m0(RF.interest)} of interest, against ${m0(BASE.interest)} left on the current loan, but it resets the term and costs closing costs. Type the new rate, term and costs under Go advanced to see it beside your extra payments. For borrowing against your equity use the <a href="/cash-out-refinance-calculator/">cash-out refinance calculator</a>.</p>

        <h2 id="mpPenalty">Prepayment penalties</h2>
        <p>Some mortgages charge for paying early. Your monthly statement must show the penalty for paying off the loan early, if there is one (${a(LINK.srv, 'CFPB')}). Read your note before sending a large sum.</p>

        <h2>Related tools</h2>
        <p>For any other loan use the <a href="/loan-payoff-calculator/">loan payoff calculator</a>; for a new home loan, the <a href="/mortgage-calculator/">mortgage calculator</a>; for every payment of a loan, the <a href="/amortization-calculator/">amortization calculator</a>; and for the debt with the highest rate, the <a href="/credit-card-payoff-calculator/">credit card payoff calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>Consumer Financial Protection Bureau: ${a(LINK.pmi, 'when you can remove PMI')} (reviewed 28 August 2026) and ${a(LINK.srv, 'your mortgage servicer must comply with federal rules')} (extra payments, payoff quotes, prepayment penalty on the statement).</li>
          <li>Fannie Mae: ${a(LINK.recast, 'Recast Loan Overview')}.</li>
          <li>The feature set was checked against the mortgage payoff calculators of calculator.net, Omnicalculator, Ramsey Solutions and NerdWallet.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not a payoff quote and not financial advice. Your servicer’s figures decide what you owe.</small></p>`;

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
    <span class="mbar-lab" id="mpMLab">Paid off in</span>
    <div class="mbar-vals"><b id="mpMVal">—</b></div>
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

    <h2 id="mpFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initMortgagePayoffCalc();</script>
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
const prev = { slug: 'loan-payoff-calculator', menu: 'Loan Payoff', name: 'Loan Payoff Calculator', llms: 'Loan Payoff Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('build.js', (s2) => s2.includes("id !== 'mpCur'") ? s2 : s2.replace("id !== 'ptCur')", "id !== 'ptCur' && id !== 'mpCur')"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M4 15L16 5l12 10" stroke="#37503F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="15" width="18" height="12" rx="1" fill="#37503F"/><rect x="13.5" y="19" width="5" height="8" rx="1" fill="#B5761F"/></svg>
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
