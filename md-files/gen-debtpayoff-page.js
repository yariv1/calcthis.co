const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /debt-payoff-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.dbEngine.
   Research: md-files/calcthis-debtpayoff-research.md. Run: node md-files/gen-debtpayoff-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* DEBT-ENGINE:START */'), app.indexOf('/* DEBT-ENGINE:END */')));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.dbEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
const debt = (bal, apr, min, kind, extra) => Object.assign({ bal, apr: apr / 100, min, kind: kind || 'loan', promoApr: 0, promoM: 0 }, extra || {});
const run = (ds, budget, order, o) => E.simulate(ds, Object.assign({ mode: 'budget', budget, order: order || 'high' }, o || {}));
const firstGone = (s) => Math.min.apply(null, s.per.map((p) => p.month));

const EX = [debt(6000, 24.99, 150, 'card'), debt(9500, 6.5, 280), debt(14000, 5.5, 160), debt(1200, 0, 50)];
const BUD = 800;
const AV = run(EX, BUD, 'high'), SN = run(EX, BUD, 'small'), MINS = E.simulate(EX, { mode: 'min' });
const P36 = E.neededFor(EX, 36), S36 = run(EX, P36);
const NOROLL = run(EX, BUD, 'high', { roll: false });
const P0 = EX.reduce((a, d) => a + d.bal, 0), FM = E.firstMonth(EX);
const ONE = [debt(8000, 18, 200)], O1 = run(ONE, 200), O1b = run(ONE, 300);
const LN = E.consolidate(P0, { rate: 0.09, months: 60, fee: 600 });
const MON1 = 6000 * 0.2499 / 12;
const SN2 = SN.interest - AV.interest;

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Consumer Financial Protection Bureau, “Resolve to take control of your debt in the new year” (archived blog, 2018, read on 2026-12-31): the snowball method pays the smallest debt first and may cost more in the long run; the highest interest rate method may save money but progress can feel slow.</li>
          <li>Consumer Financial Protection Bureau, “Reducing debt worksheet” and “Debt action plan tool”: the two strategies, smallest total amount first or highest interest rate first.</li>
          <li>The feature set was checked against the debt payoff calculators of Omnicalculator, calculator.net, Ramsey and ajdesigner.</li>
        </ul>
        <p><small>This is an estimate from the numbers you type. Lenders work out interest and minimum payments from their own agreements, usually day by day, and can change rates and fees. It is not financial advice.</small></p>`;

const PG = {
  slug: 'debt-payoff-calculator', name: 'Debt Payoff Calculator', menu: 'Debt Payoff', body: 'p-bmr p-cc p-db',
  title: 'Debt Payoff Calculator: Snowball vs Avalanche',
  desc: 'Debt payoff calculator: debt-free date and total interest for all your debts. Snowball vs avalanche side by side, your own order, extra payments.',
  h1: 'Debt Payoff Calculator', eyebrow: 'See your debt-free date',
  lead: `Add every <strong>debt</strong> with its balance, rate and minimum, then say what you can pay a month. ${m0(P0)} across four debts with ${m0(BUD)} a month is gone in <strong>${span(AV.months)}</strong> with the avalanche and costs ${m2(AV.interest)} of interest. The snowball ends the same month here but costs ${m2(SN2)} more. See both side by side.`,
  schema: 'Free debt payoff calculator for several debts at once: debt-free date, total interest, payment needed for a target time, minimum payments only, snowball (smallest balance first), avalanche (highest rate first) or your own order, extra and one-off payments, 0% promo rates, a consolidation loan check and a month by month plan.',
  llms: 'Free debt payoff calculator for several debts: snowball vs avalanche side by side, debt-free date, interest, your own order, extra payments and a consolidation loan check.',
  card: 'Debt-free date and interest for all your debts, with snowball and avalanche side by side.',
  faqs: [
    ['How long will it take to pay off my debts?', 'It depends on the balances, the rates and what you pay a month. The four debts in the example on this page (' + m0(P0) + ' in all) take ' + span(AV.months) + ' at ' + m0(BUD) + ' a month with the highest rate first, and ' + span(MINS.months) + ' if only the minimums are paid.'],
    ['What is the difference between the snowball and the avalanche?', 'Both pay every minimum and put the spare money on one debt at a time. The snowball chooses the smallest balance, so a debt disappears sooner. The avalanche chooses the highest rate, so less interest is added. In the example the snowball costs ' + m2(SN2) + ' more interest.'],
    ['Which method is better?', 'The avalanche costs less interest in most cases. The Consumer Financial Protection Bureau says the snowball can be a great motivator but may cost more in the long run. This calculator shows both numbers and the month the first debt is gone in each, so you can decide.'],
    ['What happens when a debt is paid off?', 'By default its payment moves to the next debt, so your total stays the same and the rest is cleared faster. Under Go advanced you can choose to let the total shrink instead. With ' + m0(BUD) + ' kept the example ends in ' + span(AV.months) + '; letting it shrink takes ' + span(NOROLL.months) + '.'],
    ['How much do I need to pay to be debt-free in 3 years?', 'For the example debts it is ' + m2(P36) + ' a month, with ' + m2(S36.interest) + ' of interest. Choose “In a set time” and type your own years and months.'],
    ['Why must I type a minimum payment?', 'Every debt has one on its statement, and it decides how much of your monthly total goes where. Pick “Card” under Go advanced for a debt whose minimum falls as the balance falls; the minimum then keeps the same share of the balance, with a floor of ' + m0(25) + ' or your typed amount if lower.'],
    ['Does it include 0% promo rates?', 'Yes. Under Go advanced each debt takes a promo rate and the months left on it. After those months the normal rate applies.'],
    ['Can I compare a debt consolidation loan?', 'Yes. Under Go advanced type the loan’s rate, its term or monthly payment, and any upfront fee. For the example debts, a ' + m0(P0) + ' loan at 9% for 60 months with a ' + m0(600) + ' fee costs ' + m2(LN.pay) + ' a month and ' + m2(LN.interest + LN.fee) + ' of interest and fee, against ' + m2(AV.interest) + ' for your plan.'],
    ['How is interest worked out here?', 'Each month the balance is multiplied by the yearly rate and divided by 12: ' + m0(6000) + ' at 24.99% is ' + m2(MON1) + '. Lenders often work it out daily, so your statement will differ a little.'],
    ['Is this the same as the credit card payoff calculator?', 'It uses the same kind of month by month working but is built for a mix of debts: cards, car loans, student loans and personal loans together, with loans that keep a fixed payment. For cards only, with issuer minimum formulas and a balance transfer check, use the credit card payoff calculator.']
  ],
  pills: [['/credit-card-payoff-calculator/', 'Credit Card Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 18L20 8M4 20h16"/>'], ['/debt-to-income-calculator/', 'Debt-to-Income Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/loan-calculator/', 'Loan Calculator', '<path d="M5 19L19 5M7 7h.01M17 17h.01"/>']]
};
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[2] ? ' id="' + o[2] + '" style="display:none"' : ''}${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hid) => `          <div id="${id}">
            <p class="bm-h"${hid ? ' id="' + hid + '"' : ''}>${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;

function build() {
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
  if (headTop.indexOf('<!-- Google tag (gtag.js) -->') < 0) throw new Error('analytics marker missing');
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

  const curSel = `<div class="csel sl-cur" id="dbCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div id="dbMain">
        <div class="sl-head"><h2 class="card-h2">Your debts</h2>${curSel}</div>
        <div id="dbDebts"></div>
        <p class="db-add"><button class="linkbtn" id="dbAddDebt" type="button">+ Add a debt</button></p>
        <div class="proj-sep"></div>
        ${mkSeg('dbMode', 'How will you pay?', [['budget', 'Total a month'], ['extra', 'Extra on top'], ['time', 'In a set time']], 'budget')}
        ${note('dbModeNote')}
        <div id="dbBudF">${tf('dbBud', 'You can pay a month, all debts together', '$', 'e.g. 800', 'dbBudNote')}</div>
        <div id="dbExtraF" style="display:none">${tf('dbExtra', 'Extra a month on top of the minimums (optional)', '$', 'e.g. 150', 'dbExtraNote')}</div>
        <div id="dbTimeF" style="display:none"><div class="db-pair">${tf('dbYears', 'Years', '', 'e.g. 3', '', 'numeric')}${tf('dbMonths', 'Months', '', 'e.g. 6', '', 'numeric')}</div>${note('dbTimeNote')}</div>
        <div id="dbOrderF">${mkSeg('dbOrder', 'Which debt gets the spare money?', [['high', 'Highest rate'], ['small', 'Smallest balance'], ['mine', 'My order', 'dbMineBtn']], 'high')}${note('dbOrderNote')}</div>
        </div>
        <div class="res-hint" id="dbHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="dbAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${mkSeg('dbRoll', 'When a debt is paid off', [['yes', 'Keep the same total'], ['no', 'Let the total shrink']], 'yes')}
          ${note('dbRollNote')}
          ${tf('dbYr', 'Extra once a year (optional)', '$', 'e.g. 500', 'dbYrNote')}
          ${grp('One-off extra payments')}
          <div id="dbExtras"></div>
          <p class="db-add"><button class="linkbtn" id="dbAddExtra" type="button">+ Add a one-off payment</button></p>
          <div class="proj-sep"></div>
          ${grp('Check a consolidation loan')}
          ${tf('dbLR', 'Loan interest rate', '%', 'e.g. 9', 'dbLRNote')}
          ${mkSeg('dbLK', 'What do you know about the loan?', [['term', 'Its term'], ['pay', 'Its payment']], 'term')}
          <div id="dbLTF">${tf('dbLT', 'Loan term in months', '', 'e.g. 60', 'dbLTNote', 'numeric')}</div>
          <div id="dbLPF" style="display:none">${tf('dbLP', 'Loan payment a month', '$', 'e.g. 640', 'dbLPNote')}</div>
          ${tf('dbLF', 'Upfront loan fee (optional)', '$', 'e.g. 600', 'dbLFNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="dbClear" type="button">Clear fields</button>
          <button class="advbtn" id="dbAdvBtn" type="button">
            <span id="dbAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="db-ex"><button class="linkbtn" id="dbEx" type="button">See an example</button></p>`;
  const empty = 'Type each debt’s balance, rate and minimum, and what you pay a month.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="dbLab">Debt-free in</div>
          <div class="res-big"><span id="dbBig">—</span></div>
          <div class="res-sub" id="dbSub">${empty}</div>
        </div>
        <div id="dbBody" style="display:none">
          <p class="res-tip adv-tip" id="dbTip"></p>
          <div class="db-bar" id="dbBar" role="img" aria-label="Share of your payments that is interest"></div>
          <div class="db-key" id="dbBarKey"><span><b class="db-sw db-p"></b>Pays down debt</span><span><b class="db-sw db-i"></b>Interest</span></div>
          <p class="cb-note" id="dbBarNote"></p>
${sec('dbChartWrap', 'What you still owe, debt by debt', '            <div id="dbChart"></div>')}
${sec('dbMotWrap', 'Snowball or avalanche: what each costs', tb('dbMotT', 'dbMotNote'))}
${sec('dbDebtWrap', 'Your debt', tb('dbDebtT'), 'dbDebtH')}
${sec('dbStepWrap', 'What to pay on each debt', '            <ul class="db-steps" id="dbSteps"></ul>')}
${sec('dbLnWrap', 'Consolidation loan check', tb('dbLnT', 'dbLnNote'))}
${sec('dbTrapWrap', 'Minimums against a faster plan', tb('dbTrapT'))}
${sec('dbMoreWrap', 'If you paid more', tb('dbMoreT', 'dbMoreNote'))}
${sec('dbSchWrap', 'Month by month', tb('dbSchT') + '\n            <p><button class="linkbtn" id="dbAll" type="button" style="display:none">Show all months</button></p>')}
          <div class="cc-tools db-tools" id="dbTools"><button class="linkbtn" type="button" data-copy="dbCopyTxt">Copy result</button></div>
          <div id="dbCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="dbHowH">How it is worked out</p>
          <ol class="cc-steps" id="dbHow"></ol>
        </div>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the debt payoff calculator</h2>
        <p>Add each debt: a name if you like, the balance you owe, the yearly interest rate and the minimum payment from the statement. Press <strong>Add a debt</strong> for every other one. Then say how you will pay: one total a month for all debts, an extra amount on top of the minimums, or a time you want to be debt-free in. The currency at the top changes how money is shown; it does not convert it.</p>
        <p>Under <strong>Go advanced</strong> each debt can be a loan or a card, and can have a 0% promo rate. You can also keep or shrink the total when a debt is paid off, add a yearly extra and one-off payments, pay the debts in your own order and check a consolidation loan.</p>

        <h2 id="dbFormula">How debt payoff is calculated</h2>
        <div class="formula">
          interest this month = balance × APR ÷ 12
          <small>new balance = old balance + interest − payment · repeated for every debt until all reach zero</small>
        </div>

        <h2 id="dbExample">Worked example: four debts, ${m0(BUD)} a month</h2>
        <table class="dtable">
          <thead><tr><th>Debt</th><th>Balance</th><th>Rate</th><th>Minimum</th></tr></thead>
          <tbody>
            ${row('Credit card', m0(6000), '24.99%', m0(150))}
            ${row('Car loan', m0(9500), '6.5%', m0(280))}
            ${row('Student loan', m0(14000), '5.5%', m0(160))}
            ${row('Medical bill', m0(1200), '0%', m0(50))}
          </tbody>
        </table>
        <p>Together they owe ${m0(P0)} and the minimums add up to ${m0(FM.min)} a month. With ${m0(BUD)} a month the minimums are paid first and the other ${m0(BUD - FM.min)} goes to one debt at a time.</p>
        <table class="dtable">
          <thead><tr><th>Plan</th><th>Debt-free</th><th>Interest</th></tr></thead>
          <tbody>
            ${row('Avalanche (highest rate first)', span(AV.months), m2(AV.interest))}
            ${row('Snowball (smallest balance first)', span(SN.months), m2(SN.interest))}
            ${row('Minimums only', span(MINS.months), m2(MINS.interest))}
            ${row('Paid off in 3 years (' + m2(P36) + ' a month)', span(S36.months), m2(S36.interest))}
          </tbody>
        </table>
        <p>The first month’s interest on the card is ${m2(MON1)}, so the card is where most of the early interest comes from.</p>

        <h2 id="dbMethods">Snowball or avalanche?</h2>
        <p>Both methods pay every minimum, then put all spare money on one debt. The avalanche picks the highest interest rate, the snowball the smallest balance. The Consumer Financial Protection Bureau describes the snowball as a great motivator that may cost more in the long run, and the highest interest rate method as the one that can save money while progress may feel slow.</p>
        <p>In the example above the avalanche clears the first debt in month ${firstGone(AV)} and the snowball in month ${firstGone(SN)}. The snowball finishes ${span(SN.months)} after you start and pays ${m2(SN2)} more interest. That gap is the price of the earlier win. The calculator shows it as a table for your own debts.</p>`;
  const right = `
        <h2 id="dbRollH">Keep the same total or let it shrink?</h2>
        <p>When a debt is paid off, its payment can move to the next debt (the snowball effect) or simply stop. In the example ${m0(BUD)} a month for the whole time ends in ${span(AV.months)}; if each finished debt’s payment stops, it takes ${span(NOROLL.months)} and costs ${m2(NOROLL.interest)} of interest. Keeping the total the same is what makes either method fast.</p>

        <h2 id="dbMin">Loans and cards</h2>
        <p>A loan usually has one fixed payment, which is why the calculator keeps it. A card’s minimum falls as the balance falls. If you mark a debt as a card, its minimum keeps the share of the balance it has today, with a floor of ${m0(25)} or your typed amount if lower. Paying only the minimums in the example takes ${span(MINS.months)} and costs ${m2(MINS.interest)} of interest.</p>

        <h2 id="dbLoan">Consolidation loan or keep paying the debts?</h2>
        <p>One new loan can pay everything off and leave a single payment. Compare the total of interest and fee, not only the monthly figure. A ${m0(P0)} loan at 9% for 60 months with a ${m0(600)} upfront fee costs ${m2(LN.pay)} a month and ${m2(LN.interest + LN.fee)} of interest and fee, an APR of ${f2(LN.apr * 100)}%. Your plan at ${m0(BUD)} a month costs ${m2(AV.interest)} over ${span(AV.months)}.</p>

        <h2 id="dbOne">One debt only</h2>
        <p>With a single debt there is no order to choose. ${m0(8000)} at 18% takes ${span(O1.months)} at ${m0(200)} a month and ${span(O1b.months)} at ${m0(300)}, with interest falling from ${m2(O1.interest)} to ${m2(O1b.interest)}.</p>

        <h2>Related tools</h2>
        <p>For cards only, with issuer minimum formulas and a balance transfer check, use the <a href="/credit-card-payoff-calculator/">credit card payoff calculator</a>. To see how lenders view your debts, use the <a href="/debt-to-income-calculator/">debt-to-income calculator</a>. For one loan use the <a href="/loan-payoff-calculator/">loan payoff calculator</a>.</p>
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
    <span class="mbar-lab" id="dbMLab">Debt-free in</span>
    <div class="mbar-vals"><b id="dbMVal">—</b></div>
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

    <h2 id="dbFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initDebtCalc();</script>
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
const prev = { slug: 'credit-card-payoff-calculator', menu: 'Credit Card Payoff', name: 'Credit Card Payoff Calculator', llms: 'Credit Card Payoff Calculator' };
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
      const cardHtml = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="4" y="8" width="24" height="16" rx="3" stroke="#37503F" stroke-width="2"/><path d="M4 13h24" stroke="#B5761F" stroke-width="2.6"/><path d="M8 19h7" stroke="#8F5C13" stroke-width="2" stroke-linecap="round"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — debt-free date and interest for all your debts, with snowball and avalanche side by side</span></li>\n');
    return h;
  });
}
