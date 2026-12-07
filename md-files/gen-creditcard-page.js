const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /credit-card-payoff-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.cardEngine.
   Run: node md-files/gen-creditcard-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* CARD-ENGINE:START */'), app.indexOf('/* CARD-ENGINE:END */')));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.cardEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
const card = (bal, apr, amt, min, extra) => Object.assign({ bal, apr: apr / 100, min: min || 'type', amt: amt === undefined ? 0 : amt, promoApr: 0, promoM: 0, spend: 0 }, extra || {});
const run = (cards, budget, order) => E.simulate(cards, { mode: 'budget', budget, order: order || 'high' });

const ONE = card(8000, 18);
const A = run([ONE], 200), A300 = run([ONE], 300);
const P24 = E.neededFor([ONE], 24, 'high'), A24 = run([ONE], P24);
const MINA = E.simulate([card(8000, 18, null, 'int1')], { mode: 'min' });
const P36 = E.neededFor([card(8000, 18, null, 'int1')], 36, 'high'), A36 = run([card(8000, 18)], P36);
const THREE = [card(1500, 15, 40), card(6000, 24.99, 150), card(4000, 19.99, 100)];
const HI = run(THREE, 500, 'high'), SM = run(THREE, 500, 'small');
const firstGone = (s) => Math.min.apply(null, s.per.map((p) => p.month));
const TR = E.transfer([ONE], { amount: 8000, fee: 0.03, promoApr: 0, promoM: 18, after: 0.18 });
const TRS = E.simulate(TR.cards, { mode: 'budget', budget: 300, order: 'high' });
const issuer = (k) => E.firstMonth([card(5000, 24, null, k)]).min;
const MON1 = 8000 * 0.18 / 12;
const LN = E.consolidate(8000, { rate: 0.11, months: 36, fee: 240 });

const LINK = {
  chase: 'https://files.consumerfinance.gov/a/assets/credit-card-agreements/pdf/chase-bank-usa_Amazon%20Visa%20Signature%20Agreement.pdf',
  citid: 'https://www.citi.com/CRD/PDF/CMA/cardAgreement/CMA_PID257_DiamPref.pdf',
  citis: 'https://www.citi.com/CRD/PDF/CMA/cardAgreement/CMA_SimplicityADA-3.pdf',
  amex: 'https://www.americanexpress.com/content/dam/amex/en-us/company/legal/cardmember-agreements/public-site-2026-q3-pdf-cmas/cps-lending/blue-cash-everyday-09-30-2026.pdf'
};
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Card agreements read on 2026-12-08: <a href="${LINK.chase}" rel="nofollow noopener">a Chase cardmember agreement</a> (Amazon Visa Signature file in the CFPB database), <a href="${LINK.citid}" rel="nofollow noopener">Citi Diamond Preferred</a>, <a href="${LINK.citis}" rel="nofollow noopener">Citi Simplicity</a> and <a href="${LINK.amex}" rel="nofollow noopener">American Express Blue Cash Everyday</a> (as of 30 September 2026).</li>
          <li>Consumer Financial Protection Bureau, “Debt action plan” and “Reducing debt worksheet”: paying the smallest debt first and paying the highest rate first.</li>
          <li>Consumer Financial Protection Bureau, questions on how card interest is calculated and on balance transfer fees.</li>
          <li>12 CFR 1026.7 and 1026.53: what a card statement must show, and how a payment above the minimum is applied.</li>
          <li>The feature set was checked against the card and debt payoff calculators of calculator.net, Omnicalculator, Experian, CreditCards.com, ajdesigner and MagnifyMoney.</li>
        </ul>
        <p><small>This is an estimate from the numbers you type. Your card issuer works out interest and minimum payments from your agreement, usually day by day, and can change rates and fees. It is not financial advice.</small></p>`;

const PG = {
  slug: 'credit-card-payoff-calculator', name: 'Credit Card Payoff Calculator', menu: 'Credit Card Payoff', body: 'p-bmr p-cc p-cd',
  title: 'Credit Card Payoff Calculator: One Card or Several',
  desc: 'Credit card payoff calculator: debt-free date and total interest for one card or several. Highest rate vs snowball, 0% promos, balance transfer. Free.',
  h1: 'Credit Card Payoff Calculator', eyebrow: 'See your debt-free date',
  lead: `Type your <strong>balance</strong>, <strong>interest rate</strong> and what you can pay a month to see when the card is paid off. ${m0(8000)} at 18% with ${m0(200)} a month takes <strong>${span(A.months)}</strong> and costs ${m2(A.interest)} of interest. Add more cards to compare payoff orders.`,
  schema: 'Free credit card payoff calculator for one card or several: debt-free date, total interest, payment needed for a target time, minimum payments only, highest rate first or smallest balance first, 0% promo rates, new spending, one-off payments, a balance transfer check, a consolidation loan check and a month by month plan.',
  llms: 'Free credit card payoff calculator: debt-free date and interest for one or several cards, highest rate vs snowball, card minimum payment formulas, 0% promos and a balance transfer check.',
  card: 'Debt-free date and interest for one card or several, with payoff orders and a balance transfer check.',
  faqs: [
    ['How long will it take to pay off my credit card?', 'It depends on the balance, the rate and the monthly payment. ' + m0(8000) + ' at 18% takes ' + span(A.months) + ' at ' + m0(200) + ' a month and ' + span(A300.months) + ' at ' + m0(300) + '. Interest falls from ' + m2(A.interest) + ' to ' + m2(A300.interest) + '.'],
    ['How much do I need to pay to clear my card in 2 years?', 'For ' + m0(8000) + ' at 18% it is ' + m2(P24) + ' a month, with ' + m2(A24.interest) + ' of interest. Choose “In a set time” and type 2 years for your own numbers.'],
    ['What happens if I only pay the minimum?', 'The payment shrinks as the balance shrinks, so the debt lasts much longer. With a minimum of interest plus 1% (at least ' + m0(25) + '), ' + m0(8000) + ' at 18% takes ' + span(MINA.months) + ' and costs ' + m2(MINA.interest) + ' of interest.'],
    ['Is it better to pay the highest rate or the smallest balance first?', 'Highest rate first usually costs less interest; smallest balance first closes a card sooner. The Consumer Financial Protection Bureau describes both and says to weigh the pluses and minuses of each. In the three-card example on this page the difference is ' + m2(SM.interest - HI.interest) + '.'],
    ['What is the snowball method?', 'You pay every minimum, then put all spare money on the smallest balance. When it is gone, its payment moves to the next smallest. Choose “Smallest balance first” to use it.'],
    ['How is credit card interest worked out here?', 'Each month the balance is multiplied by the yearly rate and divided by 12: ' + m0(8000) + ' at 18% is ' + m2(MON1) + '. Many issuers work it out daily on the average daily balance, so your statement will differ a little.'],
    ['Does a balance transfer save money?', 'Only if the interest saved is more than the fee. Moving ' + m0(8000) + ' from an 18% card to 0% for 18 months with a 3% fee and paying ' + m0(300) + ' a month costs ' + m2(TRS.interest + TR.fee) + ' in interest and fee, against ' + m2(A300.interest) + ' without moving.'],
    ['How do card companies work out the minimum payment?', 'Each agreement has its own rule. On a ' + m0(5000) + ' balance at 24%, the next minimum is ' + m2(issuer('chase')) + ' under the Chase agreement read for this page, ' + m2(issuer('citid')) + ' under Citi Diamond Preferred and ' + m2(issuer('amex')) + ' under American Express Blue Cash Everyday. Check your own agreement or statement.'],
    ['Why does it say my debt is never paid off?', 'The payment is not larger than the interest and new spending added each month, or it is only barely larger. The calculator shows what a month adds and what payment would clear the debt in 3 years.'],
    ['Can I compare a debt consolidation loan?', 'Yes. Under Go advanced type the loan’s rate, its term or monthly payment, and any upfront fee. The calculator sets it beside your own plan: rate with the fee, monthly payment, months, interest and fee, and total paid.'],
    ['Does the calculator include a 0% promo rate?', 'Yes. Under Go advanced each card takes a promo rate and the months left on it. After those months the normal rate applies.'],
    ['Are my numbers saved or sent anywhere?', 'The calculation runs in your browser. A share link is made only when you ask for one; it holds the numbers after a # sign, which browsers do not send to the server, and this page removes them from the address before analytics loads. Anyone you give the link to can read them.']
  ],
  pills: [['/loan-calculator/', 'Loan Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/simple-interest-calculator/', 'Simple Interest Calculator', '<path d="M4 18L20 8M4 20h16"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/percentage-calculator/', 'Percentage Calculator', '<path d="M5 19L19 5M7 7h.01M17 17h.01"/>']]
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
const panel = (key, btnLabel, intro, copyLabel) => `          <div class="cd-panel">
            <p class="cd-pbtn"><button class="linkbtn" id="cd${key}Btn" type="button" aria-expanded="false">${btnLabel}</button></p>
            <div id="cd${key}" style="display:none">
              <p class="av-note">${intro}</p>
              <pre class="cd-code" id="cd${key}Txt"></pre>
              <div class="cc-tools"><button class="linkbtn" type="button" data-copy="cd${key}Txt">${copyLabel}</button></div>
            </div>
          </div>`;

function build() {
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
  if (headTop.indexOf('<!-- Google tag (gtag.js) -->') < 0) throw new Error('analytics marker missing');
  const head = headTop
    .replace('<!-- Google tag (gtag.js) -->', () => "<script>if(location.hash.indexOf('#d=')===0){window.__cdHash=location.hash;history.replaceState(null,'',location.pathname+location.search)}</script>" + String.fromCharCode(10) + '<!-- Google tag (gtag.js) -->')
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

  const curSel = `<div class="csel sl-cur" id="cdCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div id="cdMain">
        <div class="sl-head"><h2 class="card-h2">Your cards</h2>${curSel}</div>
        <div id="cdCards"></div>
        <p class="cd-add"><button class="linkbtn" id="cdAddCard" type="button">+ Add a card</button></p>
        <div class="proj-sep"></div>
        ${mkSeg('cdMode', 'How will you pay?', [['budget', 'Set amount'], ['time', 'In a set time'], ['min', 'Minimums only']], 'budget')}
        ${note('cdModeNote')}
        <div id="cdBudF">${tf('cdBud', 'You can pay a month, all cards together', '$', 'e.g. 300', 'cdBudNote')}
          <div class="chips cd-chips" id="cdChips" style="display:none"><span>Or fill it from your balance:</span> <button type="button" data-v="1">Interest + 1%</button><button type="button" data-v="2">2%</button><button type="button" data-v="3">3%</button><button type="button" data-v="4">4%</button><button type="button" data-v="5">5%</button></div>
        </div>
        <div id="cdTimeF" style="display:none"><div class="cd-pair">${tf('cdYears', 'Years', '', 'e.g. 2', '', 'numeric')}${tf('cdMonths', 'Months', '', 'e.g. 6', '', 'numeric')}</div>${note('cdTimeNote')}</div>
        <div id="cdOrderF">${mkSeg('cdOrder', 'Which card gets the spare money?', [['high', 'Highest rate'], ['small', 'Smallest balance'], ['mine', 'My order', 'cdMineBtn']], 'high')}${note('cdOrderNote')}</div>
        </div>
        <div class="res-hint" id="cdHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="cdAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('One-off extra payments')}
          <div id="cdExtras"></div>
          <p class="cd-add"><button class="linkbtn" id="cdAddExtra" type="button">+ Add a one-off payment</button></p>
          ${grp('Check a balance transfer')}
          ${tf('cdTR', 'New card promo rate', '%', 'e.g. 0', 'cdTRNote')}
          ${tf('cdTM', 'Promo length in months', '', 'e.g. 18', 'cdTMNote', 'numeric')}
          ${tf('cdTF', 'Transfer fee', '%', 'e.g. 3', 'cdTFNote')}
          ${tf('cdTA', 'Amount to move (optional)', '$', 'e.g. 5,000', 'cdTANote')}
          ${tf('cdTAf', 'Rate after the promo (optional)', '%', 'e.g. 22', 'cdTAfNote')}
          <div class="proj-sep"></div>
          ${grp('Check a consolidation loan')}
          ${tf('cdLR', 'Loan interest rate', '%', 'e.g. 11', 'cdLRNote')}
          ${mkSeg('cdLK', 'What do you know about the loan?', [['term', 'Its term'], ['pay', 'Its payment']], 'term')}
          <div id="cdLTF">${tf('cdLT', 'Loan term in months', '', 'e.g. 36', 'cdLTNote', 'numeric')}</div>
          <div id="cdLPF" style="display:none">${tf('cdLP', 'Loan payment a month', '$', 'e.g. 260', 'cdLPNote')}</div>
          ${tf('cdLF', 'Upfront loan fee (optional)', '$', 'e.g. 240', 'cdLFNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cdClear" type="button">Clear fields</button>
          <button class="advbtn" id="cdAdvBtn" type="button">
            <span id="cdAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="cd-ex"><button class="linkbtn" id="cdEx" type="button">See an example</button></p>`;
  const empty = 'Type the balance, the interest rate and your monthly payment.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cdLab">Debt-free in</div>
          <div class="res-big"><span id="cdBig">—</span></div>
          <div class="res-sub" id="cdSub">${empty}</div>
        </div>
        <div id="cdBody" style="display:none">
          <p class="res-tip adv-tip" id="cdTip"></p>
          <div class="cd-bar" id="cdBar" role="img" aria-label="Share of your payments that is interest"></div>
          <div class="cd-key" id="cdBarKey"><span><b class="cd-sw cd-p"></b>Pays down debt</span><span><b class="cd-sw cd-i"></b>Interest</span></div>
          <p class="cb-note" id="cdBarNote"></p>
${sec('cdRoadWrap', 'Your payoff road map', '            <div id="cdRoad"></div>')}
${sec('cdChartWrap', 'What you still owe', '            <div id="cdChart"></div>')}
${sec('cdMethWrap', 'Which order costs less', tb('cdMethT', 'cdMethNote'))}
${sec('cdCardWrap', 'Your card', tb('cdCardT'), 'cdCardH')}
${sec('cdStepWrap', 'What to pay on each card', '            <ul class="cd-steps" id="cdSteps"></ul>')}
${sec('cdTrWrap', 'Balance transfer check', tb('cdTrT', 'cdTrNote'))}
${sec('cdLnWrap', 'Consolidation loan check', tb('cdLnT', 'cdLnNote'))}
${sec('cdTrapWrap', 'Minimums against a faster plan', tb('cdTrapT'))}
${sec('cdMoreWrap', 'If you paid more', tb('cdMoreT', 'cdMoreNote'))}
${sec('cdSchWrap', 'Month by month', tb('cdSchT') + '\n            <p><button class="linkbtn" id="cdAll" type="button" style="display:none">Show all months</button></p>')}
          <div class="cc-tools cd-tools" id="cdTools"><button class="linkbtn" type="button" data-copy="cdCopyTxt">Copy result</button><button class="linkbtn" id="cdCsv" type="button">Download plan (CSV)</button><button class="linkbtn" id="cdPrint" type="button">Print or save as PDF</button></div>
          <div id="cdCopyTxt" style="display:none;white-space:pre-line"></div>
          <div id="cdShareP">
${panel('Share', 'Share these numbers', 'This link holds the numbers you typed, after a # sign that is not sent to our server. Anyone who has the link can see them.', 'Copy link')}
          </div>
          <p class="bm-h" id="cdHowH">How it is worked out</p>
          <ol class="cc-steps" id="cdHow"></ol>
        </div>
${panel('Cite', 'Cite this calculator', 'A reference you can paste into your work.', 'Copy citation')}
${panel('Embed', 'Embed this calculator on your site', 'Copy this code into your page. The calculator shows inside the frame and links back to CalcThis.', 'Copy code')}
        <p class="cd-pow" id="cdPow" style="display:none">Credit card payoff calculator by <a href="https://calcthis.co/credit-card-payoff-calculator/" target="_blank" rel="noopener">CalcThis</a></p>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the credit card payoff calculator</h2>
        <p>Type the balance and the interest rate of your card. Press <strong>Add a card</strong> for each other card. Then say how you will pay: a set amount a month, a time you want to be debt-free in, or the minimums only. Each card can use the minimum from your statement or a formula from a list. The currency at the top changes how money is shown; it does not convert it.</p>
        <p>Under <strong>Go advanced</strong> each card takes a promo rate and new monthly spending. You can also add one-off payments, pay the cards in your own order and check a balance transfer or a consolidation loan.</p>

        <h2 id="cdFormula">How credit card payoff is calculated</h2>
        <div class="formula">
          interest this month = balance × APR ÷ 12
          <small>new balance = old balance + interest + new spending − payment · repeated until it reaches zero</small>
        </div>

        <h2 id="cdExample">Worked example: ${m0(8000)} at 18%</h2>
        <table class="dtable">
          <thead><tr><th>A month</th><th>Time</th><th>Interest</th></tr></thead>
          <tbody>
            ${row(m0(200), span(A.months), m2(A.interest))}
            ${row(m0(300), span(A300.months), m2(A300.interest))}
            ${row(m2(P24), span(A24.months), m2(A24.interest))}
            ${row(m2(P36), span(A36.months), m2(A36.interest))}
          </tbody>
        </table>
        <p>The first month’s interest is ${m2(MON1)}, so a ${m0(200)} payment lowers the debt by only ${m2(200 - MON1)} at the start.</p>

        <h2 id="cdTrap">The minimum payment trap</h2>
        <p>A minimum that follows the balance gets smaller every month. With interest plus 1% (at least ${m0(25)}), ${m0(8000)} at 18% starts at ${m2(MINA.rows[0].paid)} and takes ${span(MINA.months)}, with ${m2(MINA.interest)} of interest. US card statements generally have to show a minimum-only estimate and the payment that clears the balance in 36 months.</p>

        <h2 id="cdIssuer">Minimum payment rules from card agreements</h2>
        <table class="dtable">
          <thead><tr><th>Agreement</th><th>Next minimum on ${m0(5000)} at 24%</th></tr></thead>
          <tbody>
            ${row('Chase (one agreement): $40, or 1% plus interest', m2(issuer('chase')))}
            ${row('Citi Diamond Preferred: $41, or 1% plus interest', m2(issuer('citid')))}
            ${row('Citi Simplicity: $20, or 1% plus interest', m2(issuer('citis')))}
            ${row('Amex Blue Cash Everyday: highest of 1% plus interest, 2%, $40', m2(issuer('amex')))}
          </tbody>
        </table>
        <p>These are single card agreements, not rules for every card from the same company. Past-due amounts, plan payments and fees are not included.</p>`;
  const right = `
        <h2 id="cdMethods">Highest rate or snowball?</h2>
        <p>Take three cards: ${m0(1500)} at 15% (minimum ${m0(40)}), ${m0(6000)} at 24.99% (${m0(150)}) and ${m0(4000)} at 19.99% (${m0(100)}), with ${m0(500)} a month for all of them.</p>
        <table class="dtable">
          <thead><tr><th>Order</th><th>Debt-free</th><th>Interest</th><th>First card gone</th></tr></thead>
          <tbody>
            ${row('Highest rate first', span(HI.months), m2(HI.interest), 'Month ' + firstGone(HI))}
            ${row('Smallest balance first', span(SM.months), m2(SM.interest), 'Month ' + firstGone(SM))}
          </tbody>
        </table>
        <p>Both keep the total payment at ${m0(500)}: when a card is gone, its money moves to the next one.</p>

        <h2 id="cdTransfer">Balance transfers and 0% promos</h2>
        <p>A transfer fee can be charged even on a 0% offer. Moving ${m0(8000)} with a 3% fee adds ${m2(TR.fee)}. At ${m0(300)} a month, with 0% for 18 months and 18% after, the debt is gone in ${span(TRS.months)} for ${m2(TRS.interest + TR.fee)} of interest and fee. To clear it all inside the 18 months you would need ${m2(TR.cards[1].bal / 18)} a month.</p>

        <h2 id="cdLoan">Consolidation loan or keep paying the cards?</h2>
        <p>A consolidation loan pays the cards off and leaves one fixed payment. Compare the total of interest and fee, not only the monthly figure. A ${m0(8000)} loan at 11% for 36 months with a ${m0(240)} upfront fee costs ${m2(LN.pay)} a month and ${m2(LN.interest + LN.fee)} of interest and fee, an APR of ${f2(LN.apr * 100)}%. Keeping the 18% card and paying ${m0(300)} a month costs ${m2(A300.interest)} of interest over ${span(A300.months)}.</p>

        <h2 id="cdTips">Ways to pay a card off faster</h2>
        <p>Pay more than the minimum, stop new spending on the card you are clearing, send windfalls as one-off payments, and keep the same monthly total when a card is closed. On one card with several rates, the part of a payment above the minimum generally goes to the highest rate first.</p>

        <h2>Related tools</h2>
        <p>For a loan with fixed monthly payments use the <a href="/loan-calculator/">loan calculator</a> or the <a href="/amortization-calculator/">amortization calculator</a>.</p>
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
    <span class="mbar-lab" id="cdMLab">Debt-free in</span>
    <div class="mbar-vals"><b id="cdMVal">—</b></div>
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

    <h2 id="cdFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCardCalc();</script>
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
const prev = { slug: 'simple-interest-calculator', menu: 'Simple Interest', name: 'Simple Interest Calculator', llms: 'Simple Interest Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"));
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/[()]/g, '\\$&').replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name.replace(/[()]/g, '\\$&') + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — debt-free date and interest for one card or several, with a balance transfer check</span></li>\n');
    return h;
  });
}
