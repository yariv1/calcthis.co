const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /loan-payoff-calculator/ and /car-loan-payoff-calculator/ and registers them under Money & Finance (sitemap, build.js PAGES, llms.txt,
   header/footer partials, homepage card + hasPart + about list, seo-meta-hand.json) and adds one link on the loan and auto loan pages.
   Every number in the text comes from CalcThis.lpEngine. Research: md-files/calcthis-loanpayoff-research.md.
   Run: node md-files/gen-loanpayoff-pages.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* LOAN-ENGINE:START */'), app.indexOf('/* LOAN-ENGINE:END */')));
eval(app.slice(app.indexOf('/* PAYOFF-ENGINE:START */'), app.indexOf('/* PAYOFF-ENGINE:END */')));
if (!CalcThis.lpEngine) throw new Error('engine missing');

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.lpEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
const run = (B, rate, pay, more) => E.run(Object.assign({ B, annual: rate / 100, ppy: 12, comp: 'same', type: 'level', pay, start: 0 }, more || {}));
const need = (B, rate, n) => E.need({ B, annual: rate / 100, ppy: 12, comp: 'same', type: 'level', start: 0 }, n);
const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
const table = (head, rows) => `<table class="dtable">
          <thead><tr>${head.map((h) => '<th>' + h + '</th>').join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>
        </table>`;

/* ---------- loan page numbers ---------- */
const A = run(20000, 9, 420), A100 = run(20000, 9, 520), A50 = run(20000, 9, 470), A200 = run(20000, 9, 620);
const BI = E.run({ B: 20000, annual: 0.09, ppy: 26, comp: 'same', type: 'level', pay: 210, start: 0 });
const N36 = need(20000, 9, 36), N36s = run(20000, 9, N36);
const LUMP = run(18000, 9, 420), SPREAD = (() => { const ones = {}; for (let k = 1; k <= 12; k++) ones[k] = 2000 / 12; return run(20000, 9, 420, { ones }); })();
const OR = E.orig(25000, 0.08, 60, 36);
const DAY = E.perDiem(20000, 0.09);
const PEN = E.penalty('pct', 2, 20000, 0.09);
/* ---------- car page numbers ---------- */
const C = run(14000, 7.5, 400), C100 = run(14000, 7.5, 500), C50 = run(14000, 7.5, 450);
const CDAY = E.perDiem(14000, 0.075);
const CO = E.orig(25000, 0.08, 60, 36), CCHARGE = CO.total - 25000, CUN = E.rule78(CCHARGE, 60, 36), CPRE = 36 * CO.pay - CUN;
const CN24 = need(14000, 7.5, 24);
const WI = [11, 10, 9, 6].map((k) => E.rule78(90.44, 12, k));

const LINK = {
  c205: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-payoff-amount-and-is-it-the-same-as-my-current-balance-en-205/',
  c841: 'https://www.consumerfinance.gov/ask-cfpb/whats-the-difference-between-a-simple-interest-rate-and-precomputed-interest-on-an-auto-loan-en-841/',
  c843: 'https://www.consumerfinance.gov/ask-cfpb/can-i-prepay-my-loan-at-any-time-without-penalty-en-843/',
  usc: 'https://www.law.cornell.edu/uscode/text/15/1615',
  va: 'https://law.lis.virginia.gov/vacode/6.2-403/',
  wi: 'https://dfi.wi.gov/Pages/ConsumerServices/WisconsinConsumerAct/Ruleof78s.aspx'
};
const a = (href, text) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;

const PAGES = [{
  kind: 'loan', slug: 'loan-payoff-calculator', name: 'Loan Payoff Calculator', menu: 'Loan Payoff', eyebrow: 'For a loan you already have',
  title: 'Loan Payoff Calculator: Payoff Date and Extra Payments',
  desc: 'Loan payoff calculator: payoff date and interest left on your balance, what extra payments save, the payment for a date you pick and today’s payoff amount.',
  lead: `Type what you still owe, your rate and your payment to see when the loan ends. ${m0(20000)} at 9% with ${m0(420)} a month takes <strong>${span(A.months)}</strong>; ${m0(100)} extra a month saves ${m2(A.interest - A100.interest)} of interest.`,
  schema: 'Free loan payoff calculator for a loan you already have: payoff date, interest left, extra monthly, yearly and one-time payments, biweekly payments, the payment needed to finish by a chosen month, payoff amount on a date, prepayment penalty and precomputed interest checks, and a payment schedule.',
  llms: 'Free loan payoff calculator: payoff date and interest left on a current balance, extra payments, payment needed for a chosen month, payoff amount on a date and a prepayment penalty check.',
  card: 'When your current loan ends, what extra payments save and today’s payoff amount.',
  li: 'when your current loan ends, what extra payments save and today’s payoff amount',
  faqs: [
    ['How do I work out when my loan will be paid off?', 'Take the balance, the yearly rate and the payment. Each month, interest is added and the payment is taken off. ' + m0(20000) + ' at 9% with ' + m0(420) + ' a month is cleared in ' + span(A.months) + ', with ' + m2(A.interest) + ' of interest still to pay.'],
    ['How much does an extra ' + m0(100) + ' a month save?', 'On ' + m0(20000) + ' at 9% paid at ' + m0(420) + ' a month, it ends the loan ' + span(A.months - A100.months) + ' sooner and cuts interest from ' + m2(A.interest) + ' to ' + m2(A100.interest) + '.'],
    ['What payment do I need to be done by a certain date?', 'Choose “By a date” and type the month. To clear ' + m0(20000) + ' at 9% in 36 months you would pay ' + m2(N36) + ' a month.'],
    ['Is it better to pay a lump sum now or spread it out?', 'Paying now is usually cheaper, because interest stops on that money at once. With ' + m0(2000) + ' on the example loan, paying it today leaves ' + m2(LUMP.interest) + ' of interest, against ' + m2(SPREAD.interest) + ' when it is spread over 12 months.'],
    ['Do biweekly payments pay a loan off faster?', 'Half the monthly payment every two weeks adds up to 13 monthly payments a year. On the example loan it takes ' + BI.n + ' two-week payments, with ' + m2(BI.interest) + ' of interest instead of ' + m2(A.interest) + '. Ask your lender whether it applies part payments at once.'],
    ['I do not know my balance. What can I do?', 'Choose “The original loan” and type the amount borrowed, rate, term and months left. A ' + m0(25000) + ' loan at 8% for 60 months with 36 left has a payment of ' + m2(OR.pay) + ' and about ' + m2(OR.bal) + ' still owed, if every payment was on time.'],
    ['Can I find my interest rate from the payment?', 'Yes. Open “I do not know my rate” and type the months left. The calculator finds the yearly rate at which your payment clears the balance in that time.'],
    ['What is a payoff amount?', 'It is what you must pay on a given day to close the loan. It can differ from the balance on your statement because it includes interest to that day, unpaid fees and any penalty.'],
    ['Will my lender charge me for paying early?', 'Some loans have a prepayment penalty. Your agreement says whether yours does. Type it under Go advanced and the calculator takes it off the interest you save.'],
    ['Why is my lender’s figure a little different?', 'Many lenders count interest by the day, apply payments on the date they arrive and add fees. This calculator works in payment periods from the numbers you type.'],
    ['Are my numbers saved or sent anywhere?', 'The calculation runs in your browser. A share link is made only when you ask; it keeps the numbers after a # sign, which is not sent to the server, and this page removes them from the address before analytics loads.']
  ],
  left: () => `
        <h2>How to use the loan payoff calculator</h2>
        <p>Start with the loan as it is today. With <strong>My balance</strong>, type what you still owe, the interest rate and your payment. With <strong>The original loan</strong>, type what you borrowed, the term and the months left, and the balance is worked out. Then pick a question: when the loan ends, what to pay to finish by a chosen month, or what it would take to close it on one day.</p>
        <p><strong>Go advanced</strong> adds yearly and one-time payments, two-week payments, other payment frequencies and compounding, fixed principal, a balloon payment, skipped months, a rate change, a penalty, a precomputed interest check and a lump sum comparison.</p>

        <h2 id="lpFormula">How loan payoff is calculated</h2>
        <div class="formula">
          interest for a month = balance × yearly rate ÷ 12
          <small>new balance = old balance + interest − payment − extra · repeated until zero</small>
        </div>

        <h2 id="lpExample">Worked example: ${m0(20000)} at 9%</h2>
        ${table(['A month', 'Paid off in', 'Interest left'], [row(m0(420), span(A.months), m2(A.interest)), row(m0(470), span(A50.months), m2(A50.interest)), row(m0(520), span(A100.months), m2(A100.interest)), row(m0(620), span(A200.months), m2(A200.interest)), row(m2(N36), span(N36s.months), m2(N36s.interest))])}
        <p>The first month’s interest is ${m2(20000 * 0.09 / 12)}, so only ${m2(420 - 20000 * 0.09 / 12)} of the first ${m0(420)} lowers the debt. Every extra dollar goes straight to the balance, which is why small additions early on count for so much.</p>

        <h2 id="lpWays">Four ways to end a loan sooner</h2>
        <ul>
          <li><strong>A fixed extra each month.</strong> The easiest to plan; the pay-more table under your result shows four sizes side by side.</li>
          <li><strong>One yearly or one-time sum.</strong> A bonus or refund, set to the month you expect it.</li>
          <li><strong>Half the payment every two weeks.</strong> On the example, ${BI.n} two-week payments of ${m0(210)}.</li>
          <li><strong>Pick the end date.</strong> Work backwards from the month you want to be free of the debt.</li>
        </ul>`,
  right: () => `
        <h2 id="lpNowText">Payoff amount on a chosen day</h2>
        <p>Choose <strong>Payoff amount</strong>, then type the date of your last payment and the day you plan to pay. ${m0(20000)} at 9% gathers about ${m2(DAY)} of interest a day, so 20 days after a payment the interest adds ${m2(DAY * 20)}. The daily figure here uses a 365-day year; your lender may count differently. The ${a(LINK.c205, 'Consumer Financial Protection Bureau')} explains why a payoff amount is not the same as the current balance.</p>

        <h2 id="lpPenText">When a penalty changes the answer</h2>
        <p>A 2% penalty on ${m0(20000)} is ${m2(PEN)}. Adding ${m0(100)} a month to the example saves ${m2(A.interest - A100.interest)} of interest, ${A.interest - A100.interest >= PEN ? 'more' : 'less'} than that charge. Whether a penalty applies to part payments or only to closing the loan depends on your agreement, so read it before you act.</p>

        <h2 id="lpLumpText">Lump sum now or a bit each month</h2>
        ${table([m0(2000) + ' used', 'Interest left'], [row('Paid today', m2(LUMP.interest)), row('Spread over 12 months', m2(SPREAD.interest)), row('Not used', m2(A.interest))])}
        <p>Keep enough set aside for emergencies first: money sent to a loan is hard to get back.</p>

        <h2 id="lpPreText">Simple and precomputed interest</h2>
        <p>Extra payments save interest when interest is charged on what you still owe. On a precomputed loan the interest is fixed at the start and extra payments do not lower it, although paying the loan off may bring a refund of unearned interest. Under Go advanced the calculator compares both for a loan entered as the original loan.</p>

        <h2>Related tools</h2>
        <p>For a car, the <a href="/car-loan-payoff-calculator/">car loan payoff calculator</a> also sets the car’s value against what you owe. For a loan you have not taken yet use the <a href="/loan-calculator/">loan calculator</a>; for every payment of a new loan, the <a href="/amortization-calculator/">amortization calculator</a>; for card debt, the <a href="/credit-card-payoff-calculator/">credit card payoff calculator</a>; for a home loan, the <a href="/mortgage-calculator/">mortgage calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>Consumer Financial Protection Bureau, ${a(LINK.c205, 'payoff amount against current balance')} and ${a(LINK.c841, 'simple and precomputed interest')}.</li>
          <li>The feature set was checked against the payoff calculators of calculator.net, Omnicalculator, Inch Calculator, MiniWebtool, NerdWallet and AccurateCalculators.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not a payoff quote and not financial advice. Your lender’s figures decide what you owe.</small></p>`,
  pills: [['/car-loan-payoff-calculator/', 'Car Loan Payoff Calculator', '<path d="M3 15l2-6h14l2 6v3H3zM7 18v1M17 18v1"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/credit-card-payoff-calculator/', 'Credit Card Payoff Calculator', '<path d="M3 7h18v10H3zM3 11h18"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>']]
}, {
  kind: 'car', slug: 'car-loan-payoff-calculator', name: 'Car Loan Payoff Calculator', menu: 'Car Loan Payoff', eyebrow: 'Own your car sooner',
  title: 'Car Loan Payoff Calculator: Pay It Off Early',
  desc: 'Car loan payoff calculator: months left, interest saved by paying extra, today’s payoff amount and how your car’s value compares with what you owe. Free.',
  lead: `See when your car is fully yours. With ${m0(14000)} left at 7.5% and ${m0(400)} a month you have <strong>${span(C.months)}</strong> to go; another ${m0(100)} a month ends it ${span(C.months - C100.months)} sooner.`,
  schema: 'Free car loan payoff calculator for an existing auto loan: months left, remaining balance, extra payments, payment needed to finish by a month, payoff amount on a date, car value against payoff amount, prepayment penalty and Rule of 78 precomputed interest checks.',
  llms: 'Free car loan payoff calculator: months left on an auto loan, interest saved by extra payments, payoff amount on a date, car value against the payoff, and a Rule of 78 check.',
  card: 'Months left on your auto loan, today’s payoff and your car’s value against it.',
  li: 'months left on your auto loan, today’s payoff and your car’s value against it',
  faqs: [
    ['How do I pay off my car loan early?', 'Ask your lender how extra money is applied, check the contract for a penalty, then add a fixed amount to each payment or send a lump sum marked for principal. On ' + m0(14000) + ' at 7.5%, ' + m0(50) + ' more a month saves ' + m2(C.interest - C50.interest) + '.'],
    ['How much is left on my car loan?', 'Your latest statement shows it. Without one, choose “The original loan”: ' + m0(25000) + ' at 8% for 60 months with 36 months left leaves about ' + m2(CO.bal) + ', if no payment was missed.'],
    ['What payment clears my car in two years?', 'For ' + m0(14000) + ' at 7.5% it is ' + m2(CN24) + ' a month. Choose “By a date” and type your own month or number of months.'],
    ['Why is the payoff quote higher than my balance?', 'Interest keeps running after your last payment, about ' + m2(CDAY) + ' a day on ' + m0(14000) + ' at 7.5%, and the quote can include unpaid fees or a penalty.'],
    ['Can I sell a car that still has a loan?', 'The loan has to be paid off for the title to be released, so compare the payoff amount with what a buyer would pay. If the car is worth less, you would need to cover the difference.'],
    ['What does upside down on a car loan mean?', 'It means you owe more than the car is worth, also called negative equity. Type the car’s value to see the gap, and a yearly value loss to see when the balance drops below it.'],
    ['Is there a penalty for paying off an auto loan?', 'It depends on the contract and on state law. Look for a prepayment clause before you sign or before you pay the loan off.'],
    ['What is a precomputed auto loan?', 'The total interest is worked out at the start and built into the payments. Extra payments do not reduce it. If you pay the loan off you may get back unearned interest.'],
    ['What is the Rule of 78?', 'A way of working out that refund which counts more interest as earned in the early months. US law bars it for precomputed consumer loans longer than 61 months made after September 1993.'],
    ['Does this work for a truck, motorcycle or boat loan?', 'Yes, if it is paid in regular installments. The car value box takes the value of whatever you financed.'],
    ['Are my car loan details stored?', 'No account is needed and the sums are done on your device. Numbers go into a link only if you press Share these numbers, and the part after the # sign is not sent to our server.']
  ],
  left: () => `
        <h2>How to use the car loan payoff calculator</h2>
        <p>Take your auto loan statement and type the amount still owed, the rate and the monthly payment. Add what you could pay on top. If you know roughly what the car would sell for, type that too: you will see whether a sale would clear the loan. No statement to hand? Switch to <strong>The original loan</strong> and use your purchase paperwork.</p>
        <p>The squares under the result are your remaining payments, one each. The struck-out ones are those your extra money removes.</p>

        <h2 id="lpExample">What extra money does to a ${m0(14000)} balance</h2>
        ${table(['Monthly', 'Time left', 'Interest'], [row(m0(400), span(C.months), m2(C.interest)), row(m0(450), span(C50.months), m2(C50.interest)), row(m0(500), span(C100.months), m2(C100.interest))])}
        <p>The rate is 7.5% in all three rows. Auto loans are short, so the saving in money is smaller than on a home loan, but the months come off quickly and you stop owing on a car that keeps losing value.</p>

        <h2 id="lpQuote">Before you send the final payment</h2>
        <ol>
          <li>Ask the lender for a payoff quote and note the date it is good until.</li>
          <li>Ask whether there is a prepayment penalty and how much.</li>
          <li>Pay the quoted figure by the method the lender names.</li>
          <li>Confirm the account shows zero and ask how the title or lien release reaches you.</li>
          <li>Tell your insurer, and cancel any automatic payment from your bank.</li>
        </ol>
        <p>A quote differs from the statement balance for the reasons the ${a(LINK.c205, 'Consumer Financial Protection Bureau')} sets out: interest up to the payment day and any charges still unpaid.</p>`,
  right: () => `
        <h2 id="lpEquity">Car value against payoff amount</h2>
        <p>Suppose you owe ${m0(14000)} and the car would fetch ${m0(12500)}. Selling it would leave ${m2(14000 - 12500)} still to pay. The chart draws your balance and, if you give a yearly value loss, the car’s value on the same scale, so you can see the month the two lines cross. The loss rate is your own estimate: the calculator does not look up car prices.</p>

        <h2 id="lpRule78">Precomputed car loans and the Rule of 78</h2>
        <p>Most auto loans charge simple interest on the balance, but some are precomputed. Take ${m0(25000)} borrowed at 8% for 60 months, with 36 months left. On simple interest the payoff is about ${m2(CO.bal)}. If the same payments were precomputed and the refund followed the Rule of 78, it would be ${m2(CPRE)}.</p>
        <p>The refund formula is: finance charge × k × (k + 1) ÷ (n × (n + 1)), where k is the months left and n the term. The ${a(LINK.wi, 'Wisconsin Department of Financial Institutions')} gives a small example with a finance charge of $90.44 over 12 months:</p>
        ${table(['Paid off after', 'Interest refunded'], [row('1 payment', m2(WI[0])), row('2 payments', m2(WI[1])), row('3 payments', m2(WI[2])), row('6 payments', m2(WI[3]))])}

        <h2 id="lpPenCar">Penalties on auto loans</h2>
        <p>Some contracts charge for paying early and some states limit or forbid it; the ${a(LINK.c843, 'bureau’s answer on prepayment')} says to check both. Enter the charge as a percent, a flat sum or months of interest to see whether paying early still comes out ahead.</p>

        <h2>Related tools</h2>
        <p>Shopping for the next car? The <a href="/auto-loan-calculator/">auto loan calculator</a> works out a new payment with trade-in and sales tax, and the <a href="/car-sales-tax-calculator/">car sales tax calculator</a> shows the tax by state. For any other debt use the <a href="/loan-payoff-calculator/">loan payoff calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>Consumer Financial Protection Bureau: ${a(LINK.c841, 'simple interest against precomputed auto loans')} and ${a(LINK.c843, 'prepayment penalties')}.</li>
          <li>${a(LINK.usc, '15 U.S.C. 1615')} (refunds of unearned interest), ${a(LINK.va, 'Code of Virginia 6.2-403')} (sum of the digits rebate) and the ${a(LINK.wi, 'Wisconsin DFI page on the Rule of 78s')}.</li>
          <li>Compared with car and loan payoff tools from calculator.net, Omnicalculator, MiniWebtool, The Zebra, Grow Financial and AccurateCalculators.</li>
        </ul>
        <p><small>Estimates only. They are not a payoff quote, a valuation of your car or financial advice.</small></p>`,
  pills: [['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 18L20 8M4 20h16"/>'], ['/auto-loan-calculator/', 'Auto Loan Calculator', '<path d="M3 15l2-6h14l2 6v3H3zM7 18v1M17 18v1"/>'], ['/car-sales-tax-calculator/', 'Car Sales Tax Calculator', '<path d="M5 19L19 5M7 7h.01M17 17h.01"/>'], ['/amortization-calculator/', 'Amortization Calculator', '<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>']]
}];

const tf = (id, label, unit, ph, noteId, mode, labId) => `<div class="fld"><label class="lab" for="${id}">${labId ? '<span id="' + labId + '">' + label + '</span>' : label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const sel = (id, label, opts, def, noteId) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${def}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts.find((o) => o[0] === def)[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o) => `<button type="button" class="csel-opt${o[0] === def ? ' on' : ''}" role="option" aria-selected="${o[0] === def}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>${noteId ? note(noteId) : ''}`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
const panel = (key, btnLabel, intro, copyLabel) => `          <div class="lp-panel">
            <p class="lp-pbtn"><button class="linkbtn" id="lp${key}Btn" type="button" aria-expanded="false">${btnLabel}</button></p>
            <div id="lp${key}" style="display:none">
              <p class="av-note">${intro}</p>
              <pre class="lp-code" id="lp${key}Txt"></pre>
              <div class="cc-tools"><button class="linkbtn" type="button" data-copy="lp${key}Txt">${copyLabel}</button></div>
            </div>
          </div>`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

function build(PG) {
  const CAR = PG.kind === 'car';
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
  if (headTop.indexOf('<!-- Google tag (gtag.js) -->') < 0) throw new Error('analytics marker missing');
  const head = headTop
    .replace('<!-- Google tag (gtag.js) -->', () => "<script>if(location.hash.indexOf('#d=')===0){window.__lpHash=location.hash;history.replaceState(null,'',location.pathname+location.search)}</script>" + String.fromCharCode(10) + '<!-- Google tag (gtag.js) -->')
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

  const curSel = `<div class="csel sl-cur" id="lpCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => [String(i), m]);
  const input = `
        <div id="lpMain">
        <div class="sl-head"><h2 class="card-h2">${CAR ? 'Your car loan' : 'Your loan'}</h2>${curSel}</div>
        ${mkSeg('lpKnow', 'What do you know?', [['bal', 'My balance'], ['orig', 'The original loan']], 'bal')}
        <div id="lpBalF">${tf('lpBal', CAR ? 'Amount still owed on the car' : 'Balance you still owe', '$', CAR ? 'e.g. 14,000' : 'e.g. 20,000', 'lpBalNote')}</div>
        <div id="lpOrigF" style="display:none">
          ${tf('lpAmt', 'Amount you borrowed', '$', 'e.g. 25,000', 'lpAmtNote')}
          ${tf('lpTerm', 'Loan term in months', '', 'e.g. 60', 'lpTermNote', 'numeric')}
          ${tf('lpLeft', 'Months left to pay', '', 'e.g. 36', 'lpLeftNote', 'numeric')}
        </div>
        ${tf('lpRate', 'Interest rate a year', '%', CAR ? 'e.g. 7.5' : 'e.g. 9', 'lpRateNote')}
        <div id="lpPayF">
          ${tf('lpPay', 'Payment you make now', '$', CAR ? 'e.g. 400' : 'e.g. 420', 'lpPayNote', 'decimal', 'lpPayLab')}
          <p class="lp-link"><button class="linkbtn" id="lpFindBtn" type="button" aria-expanded="false">I do not know my rate</button></p>
          <div id="lpFindF" style="display:none">${tf('lpFindM', 'Months left on your statement', '', 'e.g. 36', 'lpFindNote', 'numeric')}<p class="lp-link"><button class="linkbtn" id="lpUseRate" type="button" style="display:none">Use this rate</button></p></div>
        </div>
        ${mkSeg('lpGoal', 'What do you want to know?', [['when', 'When it ends'], ['date', 'By a date'], ['now', 'Payoff amount']], 'when')}
        <div id="lpByF" style="display:none">${tf('lpBy', 'Be done by', '', 'e.g. Jun 2028', 'lpByNote', 'text')}</div>
        <div id="lpNowF" style="display:none">
          ${tf('lpLast', 'Date of your last payment', '', 'e.g. 1 March 2027', 'lpLastNote', 'text')}
          ${tf('lpOn', 'Date you want to pay it off', '', 'e.g. 20 March 2027', 'lpOnNote', 'text')}
          ${tf('lpFees', 'Unpaid fees (optional)', '$', 'e.g. 25', 'lpFeesNote')}
        </div>
        ${tf('lpExtra', 'Extra you could add each time (optional)', '$', 'e.g. 100', 'lpExtraNote')}
        <div class="chips lp-chips" id="lpChips"><span>Add to the extra:</span> <button type="button" data-v="25">+25</button><button type="button" data-v="50">+50</button><button type="button" data-v="100">+100</button><button type="button" data-v="250">+250</button></div>
        ${CAR ? tf('lpCar', 'What the car is worth today (optional)', '$', 'e.g. 12,500', 'lpCarNote0') : ''}
        </div>
        <div class="res-hint" id="lpHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="lpAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('More ways to pay')}
          ${tf('lpYA', 'Yearly extra payment', '$', 'e.g. 500', 'lpYANote')}
          ${sel('lpYM', 'Month of the yearly extra', months, '0')}
          <div id="lpOnes"></div>
          <p class="lp-add"><button class="linkbtn" id="lpAddOne" type="button">+ Add a one-time payment</button></p>
          ${mkSeg('lpBi', 'Pay half every two weeks?', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('lpBiNote')}
          ${tf('lpBall', 'Pay off the rest in month', '', 'e.g. 24', 'lpBallNote', 'numeric')}
          <div class="proj-sep"></div>
          ${grp('How your loan works')}
          ${sel('lpFreq', 'Payments are made', [['month', 'Every month'], ['day', 'Every day'], ['week', 'Every week'], ['two', 'Every 2 weeks'], ['half', 'Twice a month'], ['quarter', 'Every quarter'], ['six', 'Every 6 months'], ['year', 'Every year']], 'month', 'lpFreqNote')}
          ${sel('lpComp', 'Interest compounds', [['same', 'As often as you pay'], ['day', 'Daily'], ['week', 'Weekly'], ['two', 'Every 2 weeks'], ['half', 'Twice a month'], ['month', 'Monthly'], ['quarter', 'Quarterly'], ['six', 'Every 6 months'], ['year', 'Yearly'], ['c', 'Continuously']], 'same', 'lpCompNote')}
          ${mkSeg('lpType', 'Repayment type', [['level', 'Same payment'], ['prin', 'Same principal']], 'level')}
          ${note('lpTypeNote')}
          ${tf('lpSkip', 'Months with no payment', '', 'e.g. 3, 4', 'lpSkipNote', 'text')}
          ${tf('lpNR', 'New interest rate', '%', 'e.g. 11', 'lpNRNote')}
          ${tf('lpNM', 'New rate starts in month', '', 'e.g. 13', 'lpNMNote', 'numeric')}
          ${tf('lpStart', 'Month of your next payment', '', 'e.g. Jan 2027', 'lpStartNote', 'text')}
          <div class="proj-sep"></div>
          ${grp('Checks before paying early')}
          ${sel('lpPenK', 'Prepayment penalty is', [['pct', 'A percent of the balance'], ['amt', 'A flat amount'], ['mon', 'Months of interest']], 'pct')}
          ${tf('lpPen', 'Penalty: percent, amount or months', '', 'e.g. 2', 'lpPenNote')}
          ${mkSeg('lpPre', 'Precomputed interest?', [['no', 'No'], ['yes', 'Yes']], 'no')}
          ${note('lpPreNote2')}
          ${tf('lpLump', 'Lump sum you could pay', '$', 'e.g. 2,000', 'lpLumpNote0')}
          ${tf('lpSpread', 'Or spread it over this many months', '', 'e.g. 12', 'lpSpreadNote', 'numeric')}
          ${CAR ? tf('lpDrop', 'Value the car loses a year', '%', 'e.g. 12', 'lpDropNote') : ''}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="lpClear" type="button">Clear fields</button>
          <button class="advbtn" id="lpAdvBtn" type="button">
            <span id="lpAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="lp-ex"><button class="linkbtn" id="lpEx" type="button">See an example</button></p>`;
  const empty = CAR ? 'Type what you still owe, the rate and your payment.' : 'Type your balance, the rate and your payment.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="lpLab">Paid off in</div>
          <div class="res-big"><span id="lpBig">—</span></div>
          <div class="res-sub" id="lpSub">${empty}</div>
        </div>
        <div id="lpBody" style="display:none">
          <p class="res-tip adv-tip" id="lpTip"></p>
          <div class="lp-bar" id="lpBar" role="img" aria-label="Share of what is left that is interest"></div>
          <div class="lp-key" id="lpBarKey"><span><b class="lp-sw lp-p"></b>Pays down debt</span><span><b class="lp-sw lp-i"></b>Interest</span></div>
          <p class="cb-note" id="lpBarNote"></p>
${sec('lpNowWrap', 'What makes up the payoff amount', tb('lpNowT', 'lpNowNote'))}
${CAR ? sec('lpCarWrap', 'Your car against the loan', tb('lpCarT', 'lpCarNote')) : ''}
${sec('lpGridWrap', 'Your payments left', '            <div id="lpGrid"></div>\n            <p class="cb-note" id="lpGridNote" style="display:none"></p>')}
${sec('lpChartWrap', 'What you still owe', '            <div id="lpChart"></div>')}
${sec('lpCmpWrap', 'Side by side', tb('lpCmpT'))}
${sec('lpPenWrap', 'After the penalty', tb('lpPenT', 'lpPenResNote'))}
${sec('lpPreWrap', 'Simple or precomputed interest', tb('lpPreT', 'lpPreNote'))}
${sec('lpLumpWrap', 'Lump sum now or spread out', tb('lpLumpT', 'lpLumpNote'))}
${sec('lpMoreWrap', 'If you paid more', tb('lpMoreT'))}
${sec('lpSchWrap', 'Payment schedule', '            ' + mkSeg('lpView', 'Show', [['pay', 'By payment'], ['year', 'By year']], 'pay') + '\n' + tb('lpSchT') + '\n            <p><button class="linkbtn" id="lpAll" type="button" style="display:none">Show all rows</button></p>')}
          <div class="cc-tools lp-tools" id="lpTools"><button class="linkbtn" type="button" data-copy="lpCopyTxt">Copy result</button><button class="linkbtn" id="lpCsv" type="button">Download schedule (CSV)</button><button class="linkbtn" id="lpPrint" type="button">Print or save as PDF</button></div>
          <div id="lpCopyTxt" style="display:none;white-space:pre-line"></div>
          <div id="lpShareP">
${panel('Share', 'Share these numbers', 'This link holds the numbers you typed, after a # sign that is not sent to our server. Anyone who has the link can see them.', 'Copy link')}
          </div>
          <p class="bm-h" id="lpHowH">How it is worked out</p>
          <ol class="cc-steps" id="lpHow"></ol>
        </div>
${panel('Embed', 'Embed this calculator on your site', 'Copy this code into your page. The calculator shows inside the frame and links back to CalcThis.', 'Copy code')}
        <p class="lp-pow" id="lpPow" style="display:none">${PG.name} by <a href="${url}" target="_blank" rel="noopener">CalcThis</a></p>`;

  const body = `<body class="p-bmr p-cc p-lp">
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
    <span class="mbar-lab" id="lpMLab">Paid off in</span>
    <div class="mbar-vals"><b id="lpMVal">—</b></div>
  </div>

  <div class="related-calcs">
    <p class="related-calcs-h">More calculators that may interest you</p>
    <div class="pills">
${PG.pills.map((q) => pill(q[0], q[1], q[2])).join('\n')}
    </div>
  </div>

  <section class="content">
    <div class="grid2">
      <div>${PG.left()}
      </div>

      <div>${PG.right()}
      </div>
    </div>

    <h2 id="lpFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/datepicker.min.js"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initPayoffCalc('${PG.kind}');</script>
<script src="/feedback.js" defer></script>
</body>
</html>
`;
  const dir = ROOT + PG.slug + '/'; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', (head + ld + '</head>\n' + body).replace(/\n/g, '\r\n'));
  console.log(PG.slug, 'written; title', PG.title.length, 'desc', PG.desc.length);
}

/* ---------- registration (idempotent) ---------- */
function edit(rel, fn) { const fl = ROOT + rel; let s2 = fs.readFileSync(fl, 'utf8'); const crlf = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n'); const o = s2; s2 = fn(s2); if (s2 !== o) { fs.writeFileSync(fl, crlf ? s2.replace(/\n/g, '\r\n') : s2); console.log('updated', rel); } }
const today = new Date().toISOString().slice(0, 10);
function register(PG, prev) {
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes(url) ? lt : lt.replace(new RegExp('(- \\[[^\\n]*\\(https://calcthis\\.co' + ps2.replace(/\//g, '\\/') + '\\)[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const cardHtml = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="4" y="6" width="24" height="20" rx="3" stroke="#37503F" stroke-width="2"/><path d="M9 12h4M15 12h4M21 12h2M9 17h4M15 17h4" stroke="#B5761F" stroke-width="2.6"/><path d="M21 21l3-5" stroke="#8F5C13" stroke-width="2" stroke-linecap="round"/></svg>
      </span>
      <h3>${PG.name}</h3>
      <p>${PG.card}</p>
      <span class="go">Open calculator
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </a>

`;
      h = h.replace('    <a class="calc" href="' + ps2 + '">', () => cardHtml + '    <a class="calc" href="' + ps2 + '">');
    }
    const li = '<a href="' + slug + '">' + PG.menu + '</a><span>';
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — ' + PG.li + '</span></li>\n');
    return h;
  });
}
PAGES.forEach(build);
register(PAGES[0], { slug: 'credit-card-payoff-calculator', menu: 'Credit Card Payoff', name: 'Credit Card Payoff Calculator' });
register(PAGES[1], { slug: PAGES[0].slug, menu: PAGES[0].menu, name: PAGES[0].name });
/* one contextual link from each of the older new-loan pages */
[['loan-calculator/index.html', 'loan-payoff-calculator', 'Already paying a loan? The <a href="/loan-payoff-calculator/">loan payoff calculator</a> starts from the balance you owe today and shows when it ends and what extra payments save.'],
  ['auto-loan-calculator/index.html', 'car-loan-payoff-calculator', 'Already paying for your car? The <a href="/car-loan-payoff-calculator/">car loan payoff calculator</a> starts from what you still owe and compares it with the car’s value.']].forEach((x) => {
  edit(x[0], (s2) => s2.includes(x[2]) ? s2 : s2.replace(/(<h2>Related tools<\/h2>\n)/, (mm) => mm + '        <p>' + x[2] + '</p>\n'));
});
