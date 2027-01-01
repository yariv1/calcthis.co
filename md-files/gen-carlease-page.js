const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /car-lease-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.lsEngine.
   Research: md-files/calcthis-carlease-research.md. Run: node md-files/gen-carlease-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
eval(app.slice(app.indexOf('/* LEASE-ENGINE:START */'), app.indexOf('/* LEASE-ENGINE:END */')));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.lsEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
const m2 = (x) => '$' + f2(x);
const mf5 = (x) => x.toFixed(5);
const base = (o) => Object.assign({ term: 36, resMode: 'pct', tax: 0, taxMode: 'pay', feesIn: true, down: 0, trade: 0, owed: 0, rebate: 0, acq: 0, reg: 0, deposit: 0 }, o);

/* example A (calculator.net anchor) */
const A = base({ price: 50000, mf: 0.00208, resMode: 'amt', res: 24000, down: 10000, tax: 0.07, taxMode: 'down' });
const LA = E.lease(A), BA = E.buy(A, LA.apr / 100);
/* example B (the calculator's Example button) */
const X = base({ price: 36000, msrp: 38000, mf: 0.0025, res: 60, down: 2000, tax: 0.06, acq: 795, reg: 400 });
const LX = E.lease(X), BX = E.buy(Object.assign({}, X), 0.065), SX = E.series(X, LX, BX, 21000);
const X0 = Object.assign({}, X, { acq: 0, reg: 0 }), LX0 = E.lease(X0);
const LXlow = E.lease(Object.assign({}, X, { mf: 0.0025 - 0.0005 })), LXp = E.lease(Object.assign({}, X, { price: X.price - 1000 }));
const priceFor = E.priceFor(base({ msrp: 38000, mf: 0.0025, res: 60, down: 2000, tax: 0.06, acq: 795, reg: 400 }), 450);
const RQ = E.rateFor(base({ price: 36000, msrp: 38000, res: 60, down: 2000, tax: 0.06, acq: 795, reg: 400 }), 480);
const LXat = E.lease(Object.assign({}, X, { feesIn: false }));
const over = Math.max(0, 13500 - 12000) * 3, overFee = over * 0.25;

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Consumer Financial Protection Bureau, Regulation M, 12 CFR 1013.4 (read on 2027-01-01): the lease disclosures, gross and adjusted capitalized cost, residual value, depreciation and any amortized amounts, rent charge (the base payments minus the depreciation) and the amount due at lease signing.</li>
          <li>Federal Trade Commission, “Financing or Leasing a Car” (read on 2027-01-01): a lease pays for the car’s expected depreciation plus a rent charge, taxes and fees; most standard leases allow 15,000 miles a year or fewer; extra miles, excess wear and early termination cost extra; look at the total cost, not only the monthly payment; negative equity on a trade-in raises what you finance or lease.</li>
          <li>The feature set was checked against the lease calculators of calculator.net and Omnicalculator. The money factor × 2400 = APR rule is the one both use.</li>
        </ul>
        <p><small>This is an estimate from the numbers you type. A dealer’s quote can differ: tax rules, fees and rounding vary by state and lender, and the residual and money factor are set by the lessor. It is not financial advice.</small></p>`;

const PG = {
  slug: 'car-lease-calculator', name: 'Car Lease Calculator', menu: 'Car Lease', body: 'p-bmr p-cc p-ls',
  title: 'Car Lease Calculator: Payment, Price and Lease vs Buy',
  desc: 'Car lease calculator: monthly payment, money factor, mileage bill and lease vs buy. Find the price for a payment or check the rate hidden in a quote.',
  h1: 'Car Lease Calculator', eyebrow: 'Know what the lease really costs',
  lead: `Type the price, the lease term, the <strong>money factor</strong> and the residual, and get the monthly payment, what is due at signing and the total cost. A ${m0(X.price)} car for ${X.term} months at a money factor of ${mf5(X.mf)} and a 60% residual, with ${m0(X.down)} down and ${Math.round(X.tax*10000)/100}% tax, costs <strong>${m2(LX.pay)} a month</strong>. You can also find the price for a payment you want, or the rate hidden in a quote, and compare leasing with buying.`,
  schema: 'Free car lease calculator: monthly lease payment from price, term, money factor or APR and residual value, with depreciation, rent charge and tax split out, what is due at signing, mileage overage cost, lease versus buy with a month by month chart, the price to agree for a payment you want and the money factor hidden in a quote.',
  llms: 'Free car lease calculator: monthly payment, due at signing, money factor and APR, mileage bill, lease vs buy chart, price for a target payment and a quote check.',
  card: 'Monthly lease payment, due at signing, mileage bill and lease vs buy, plus the rate hidden in a quote.',
  faqs: [
    ['How is a car lease payment calculated?', 'Two parts. The car loses value: (lease amount − residual) ÷ months. You also pay a rent charge: (lease amount + residual) × money factor. Tax is added on top. For a ' + m0(X.price) + ' car with a ' + m0(LX.residual) + ' residual over ' + X.term + ' months that is ' + m2(LX.dep) + ' for the value lost, ' + m2(LX.rent) + ' of rent charge and ' + m2(LX.taxM) + ' of tax, ' + m2(LX.pay) + ' a month.'],
    ['What is a money factor?', 'The money factor is the lease’s interest rate written as a small decimal. Multiply it by 2400 to get the APR: ' + mf5(0.0025) + ' × 2400 = 6%. To go the other way, divide the APR by 2400. Use the “Rate as” buttons to type the money factor, the APR or the total rent charge from your quote.'],
    ['What is the residual value?', 'It is what the lessor expects the car to be worth when the lease ends, usually given as a percent of the sticker price (MSRP). A higher residual means the car loses less value, so the payment is lower. The lessor sets it, not you.'],
    ['How do I find the price for a monthly payment I want?', 'Choose “Price for my payment”, type the payment with tax, the term, the rate and the residual. With a ' + mf5(0.0025) + ' money factor, a 60% residual of a ' + m0(38000) + ' sticker price, ' + m0(2000) + ' down and 6% tax, a ' + m0(450) + ' payment fits a price of about ' + m0(priceFor) + '.'],
    ['How can I check the rate in a quote?', 'Choose “Rate in my quote” and type the price, the term, the residual and the payment with tax. The calculator works out the money factor and APR. For the example car, a payment of ' + m0(480) + ' means a money factor of ' + mf5(RQ.mf) + ', an APR of ' + f2(RQ.mf * 2400) + '%. If that is higher than the rate you were told, the difference is in the price or the fees.'],
    ['Is it cheaper to lease or to buy?', 'The payment is usually lower on a lease, but you own nothing at the end. Under Go advanced type your loan rate and what the car would be worth when the lease ends; the calculator shows the cost of each after resale, and the month buying starts to cost less. In the example, leasing costs ' + m2(LX.outlay) + ' and buying, after the car’s worth of ' + m0(21000) + ', costs ' + m2(BX.total - 21000) + '.'],
    ['What happens if I drive more miles than the lease allows?', 'You pay a fee for every extra mile, often 15 to 30 cents. With 12,000 miles a year allowed, 13,500 driven and ' + m2(0.25) + ' a mile over ' + X.term + ' months, the bill is ' + m2(overFee) + ' for ' + over.toLocaleString('en-US') + ' extra miles.'],
    ['What is due at signing?', 'The first payment, any cash down, fees paid up front, tax paid up front and a refundable security deposit if there is one. In the example, with the ' + m0(X.acq + X.reg) + ' of fees added to the lease, it is ' + m2(LX.atSign) + ': ' + m2(LX.pay) + ' for the first month and ' + m0(2000) + ' down. If the fees are paid at signing instead, it is ' + m2(LXat.atSign) + ' and the payment falls to ' + m2(LXat.pay) + '.'],
    ['Does a bigger down payment lower the payment?', 'Yes, but it is also money you cannot get back if the car is stolen or written off early. In the example each extra ' + m0(1000) + ' of down payment lowers the payment by about ' + m2((LX.pay - E.lease(Object.assign({}, X, { down: 3000 })).pay)) + '. Many people put little or nothing down on a lease.'],
    ['How does tax on a lease work?', 'It depends on the state. Some charge tax on every payment, some on the whole lease up front, some also on the cash down. Under Go advanced choose the way your state does it. The calculator shows both the monthly tax and any tax paid at signing.'],
    ['How is this different from the auto loan calculator?', 'A loan pays off the price and you own the car. A lease pays for the part of the price the car loses during the term, plus the rent charge, and you give the car back. For buying, use the auto loan calculator.']
  ],
  pills: [['/auto-loan-calculator/', 'Auto Loan Calculator', '<path d="M5 17h14M6 17l1-5h10l1 5M8 17v2M16 17v2"/>'], ['/car-sales-tax-calculator/', 'Car Sales Tax Calculator', '<path d="M5 19L19 5M7 7h.01M17 17h.01"/>'], ['/auto-loan-refinance-calculator/', 'Auto Loan Refinance Calculator', '<path d="M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5"/>'], ['/car-loan-payoff-calculator/', 'Car Loan Payoff Calculator', '<path d="M4 18L20 8M4 20h16"/>']]
};
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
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

  const curSel = `<div class="csel sl-cur" id="lsCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div id="lsMain">
        <div class="sl-head"><h2 class="card-h2">Your lease</h2>${curSel}</div>
        ${mkSeg('lsMode', 'What do you want to find?', [['pay', 'Monthly payment'], ['price', 'Price for my payment'], ['rate', 'Rate in my quote']], 'pay')}
        ${note('lsModeNote')}
        <div id="lsPF">${tf('lsP', 'Price you agree with the dealer', '$', 'e.g. 36000', 'lsPN')}</div>
        <div id="lsTPF" style="display:none">${tf('lsTP', 'Payment a month you want or were quoted, with tax', '$', 'e.g. 450', 'lsTPN')}</div>
        ${tf('lsT', 'Lease term in months', '', 'e.g. 36', 'lsTN', 'numeric')}
        <div id="lsRF">${mkSeg('lsRT', 'Rate as', [['mf', 'Money factor'], ['apr', 'APR'], ['chg', 'Rent charge']], 'mf')}${tf('lsR', 'Money factor', '', 'e.g. 0.0025', 'lsRN')}</div>
        ${mkSeg('lsS', 'Value at the end (residual) as', [['pct', 'Percent of MSRP'], ['amt', 'Money']], 'pct')}
        ${note('lsSN')}
        ${tf('lsRes', 'Residual value', '%', 'e.g. 60', 'lsResN')}
        <div id="lsMF">${tf('lsM', 'Sticker price, MSRP (optional)', '$', 'e.g. 38000', 'lsMN')}</div>
        ${tf('lsD', 'Cash down payment (optional)', '$', 'e.g. 2000', 'lsDN')}
        ${tf('lsX', 'Sales tax (optional)', '%', 'e.g. 6', 'lsXN')}
        </div>
        <div class="res-hint" id="lsHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="lsAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${mkSeg('lsTX', 'How tax is charged', [['pay', 'On each payment'], ['down', 'On payments and cash down'], ['all', 'Once, at signing']], 'pay')}
          ${note('lsTXN')}
          ${mkSeg('lsFee', 'Fees are', [['in', 'Added to the lease'], ['at', 'Paid at signing']], 'in')}
          ${note('lsFeeN')}
          ${tf('lsAq', 'Acquisition or dealer fee (optional)', '$', 'e.g. 795', 'lsAqN')}
          ${tf('lsRg', 'Registration and other fees (optional)', '$', 'e.g. 400', 'lsRgN')}
          ${tf('lsTr', 'Trade-in value (optional)', '$', 'e.g. 5000', 'lsTrN')}
          ${tf('lsOw', 'Amount you still owe on the trade-in (optional)', '$', 'e.g. 3000', 'lsOwN')}
          ${tf('lsRb', 'Rebates and incentives (optional)', '$', 'e.g. 1000', 'lsRbN')}
          ${tf('lsDp', 'Refundable security deposit (optional)', '$', 'e.g. 500', 'lsDpN')}
          ${grp('Mileage')}
          ${tf('lsAM', 'Miles a year the lease allows', '', 'e.g. 12000', 'lsAMN', 'numeric')}
          ${tf('lsEM', 'Miles a year you expect to drive', '', 'e.g. 13500', 'lsEMN', 'numeric')}
          ${tf('lsOF', 'Fee for each extra mile', '$', 'e.g. 0.25', 'lsOFN')}
          ${grp('If you bought it instead')}
          ${tf('lsBR', 'Loan interest rate', '%', 'e.g. 6.5', 'lsBRN')}
          ${tf('lsRV', 'What the car is worth when the lease ends', '$', 'e.g. 21000', 'lsRVN')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="lsClear" type="button">Clear fields</button>
          <button class="advbtn" id="lsAdvBtn" type="button">
            <span id="lsAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="ls-ex"><button class="linkbtn" id="lsEx" type="button">See an example</button></p>`;
  const empty = 'Type the price, the term, the rate and the residual.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="lsLab">Monthly payment</div>
          <div class="res-big"><span id="lsBig">—</span></div>
          <div class="res-sub" id="lsSub">${empty}</div>
        </div>
        <div id="lsBody" style="display:none">
          <p class="res-tip adv-tip" id="lsTip"></p>
          <div class="ls-bar" id="lsBar" role="img" aria-label="What each payment pays for"></div>
          <div class="ls-key" id="lsBarKey"></div>
          <p class="cb-note" id="lsBarNote"></p>
${sec('lsSignWrap', 'What you pay at signing', tb('lsSignT'))}
${sec('lsCostWrap', 'What the whole lease costs', tb('lsCostT', 'lsCostNote'))}
${sec('lsMiWrap', 'Mileage', tb('lsMiT', 'lsMiNote'))}
${sec('lsBuyWrap', 'Lease or buy', tb('lsBuyT', 'lsBuyNote'))}
${sec('lsChartWrap', 'Cash paid, month by month', '            <div id="lsChart"></div>')}
${sec('lsLadWrap', 'What moves the payment', tb('lsLadT', 'lsLadNote'))}
          <div class="cc-tools ls-tools" id="lsTools"><button class="linkbtn" type="button" data-copy="lsCopyTxt">Copy result</button><button class="linkbtn" type="button" id="lsPrint">Print</button></div>
          <div id="lsCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="lsHowH">How it is worked out</p>
          <ol class="cc-steps" id="lsHow"></ol>
        </div>`;
  const row = (a, b, c, d) => '<tr><td>' + a + '</td><td>' + b + '</td>' + (c !== undefined ? '<td>' + c + '</td>' : '') + (d !== undefined ? '<td>' + d + '</td>' : '') + '</tr>';
  const left = `
        <h2>How to use the car lease calculator</h2>
        <p>Choose what you want to find. <strong>Monthly payment</strong> needs the price, the term in months, the lease rate and the residual. <strong>Price for my payment</strong> starts from the payment you want, with tax, and works out the price to agree. <strong>Rate in my quote</strong> starts from a quote and works out the money factor and APR inside it. The lease rate can be typed as a money factor or as an APR, and the residual as a percent of the sticker price or as money. The currency at the top changes how money is shown; it does not convert it.</p>
        <p>Under <strong>Go advanced</strong> you can add fees, a trade-in and what you owe on it, rebates, a security deposit, the way your state charges tax, the mileage the lease allows and what you expect to drive, and a loan to compare buying.</p>

        <h2 id="lsFormula">How a lease payment is calculated</h2>
        <div class="formula">
          payment = (lease amount − residual) ÷ months + (lease amount + residual) × money factor, plus tax
          <small>lease amount = price + fees added − cash down − trade-in equity − rebates · money factor = APR ÷ 2400</small>
        </div>

        <h2 id="lsExample">Worked example: ${m0(A.price)} for ${A.term} months</h2>
        <table class="dtable">
          <thead><tr><th>Item</th><th>Amount</th></tr></thead>
          <tbody>
            ${row('Price', m0(A.price))}
            ${row('Cash down', m0(A.down))}
            ${row('Residual value', m0(A.res))}
            ${row('Money factor', mf5(A.mf) + ' (APR ' + f2(LA.apr) + '%)')}
            ${row('Sales tax', '7%')}
          </tbody>
        </table>
        <p>You lease ${m0(LA.cap)}. The car loses ${m0(LA.cap - LA.residual)} over ${A.term} months, which is ${m2(LA.dep)} a month. The rent charge is (${m0(LA.cap)} + ${m0(LA.residual)}) × ${mf5(A.mf)} = ${m2(LA.rent)}. Tax of 7% on those two adds ${m2(LA.taxM)}, so the payment is <strong>${m2(LA.pay)}</strong>. Tax on the cash down is ${m2(LA.upTax)}, so ${m2(LA.atSign)} is due at signing with the first payment. The ${A.term} payments total ${m2(LA.paid)}. Buying the same car at the end costs ${m0(LA.residual)} plus tax, so the lease plus buying it is ${m2(LA.ownAfter)}.</p>
        <p>Bought with a loan at the same ${f2(LA.apr)}%, the same car costs ${m2(BA.pay)} a month, ${m0(BA.tax)} of tax up front, and ${m2(BA.total)} in total over the same ${A.term} months. The lease figures match the calculator.net auto lease example.</p>

        <h2 id="lsMf">Money factor and APR</h2>
        <p>The money factor is the rate of the lease written as a small decimal. Multiply it by 2400 to get the APR. A money factor of ${mf5(0.0025)} is an APR of 6%; ${mf5(0.00125)} is 3%. Because the rent charge is taken on the lease amount plus the residual, not on a falling balance, the money factor is not exactly a loan rate, but the APR it gives is the standard way to compare it with a loan.</p>
        <p>In the example car, lowering the money factor by 0.0005 lowers the payment from ${m2(LX.pay)} to ${m2(LXlow.pay)}. Taking ${m0(1000)} off the price lowers it to ${m2(LXp.pay)}.</p>

        <h2 id="lsMiles">Mileage</h2>
        <p>Most leases allow 10,000 to 15,000 miles a year. Drive more and you pay a fee for each extra mile. At ${m2(0.25)} a mile, 13,500 miles a year against 12,000 allowed over ${X.term} months is ${over.toLocaleString('en-US')} extra miles and a bill of ${m2(overFee)}. Buying the car at the end avoids the bill but you then own a car with those miles.</p>`;
  const right = `
        <h2 id="lsPrice">Find the price for a payment</h2>
        <p>Start from the payment you can afford. With a money factor of ${mf5(0.0025)}, a 60% residual of a ${m0(38000)} sticker price, ${m0(2000)} down, 6% tax and fees of ${m0(X.acq + X.reg)} added to the lease, a payment of ${m0(450)} a month for 36 months fits a price of about ${m0(priceFor)}. Use it as a number to negotiate toward.</p>

        <h2 id="lsQuote">Check the rate in a quote</h2>
        <p>A dealer can show a low payment and a high rate at the same time. Type the price, the term, the residual and the payment from the quote, and the calculator works out the money factor it implies. For the example car a payment of ${m0(480)} implies a money factor of ${mf5(RQ.mf)}, an APR of ${f2(RQ.mf * 2400)}%. If the rate is higher than the lessor’s buy rate you were told, ask where the difference is.</p>

        <h2 id="lsBuy">Lease or buy?</h2>
        <p>A lease payment is often lower because you only pay for the part of the price the car loses. You also pay tax on the payments instead of on the whole price. Against that, you own nothing at the end and the mileage limit applies. Under Go advanced, type a loan rate and what you think the car is worth when the lease ends. For the example car, leasing costs ${m2(LX.outlay)} over ${X.term} months and buying at 6.5% costs ${m2(BX.total)} in cash, ${m2(BX.total - 21000)} after the car’s worth of ${m0(21000)}.${SX.cross !== null ? ' Buying costs less from month ' + SX.cross + '.' : ' Leasing costs less the whole way.'}</p>

        <h2 id="lsDue">Due at signing</h2>
        <p>The first payment, any cash down, fees paid up front, tax paid up front and a refundable deposit. Fees can instead be added to the lease, which lowers what you pay at signing but you pay interest on them. In the example the fees of ${m0(X.acq + X.reg)} added to the lease raise the payment from ${m2(LX0.pay)} to ${m2(LX.pay)}.</p>

        <h2>Related tools</h2>
        <p>To compare with buying, use the <a href="/auto-loan-calculator/">auto loan calculator</a>. To work out the tax on a car purchase, use the <a href="/car-sales-tax-calculator/">car sales tax calculator</a>. If you already own a car loan, see the <a href="/auto-loan-refinance-calculator/">auto loan refinance calculator</a>.</p>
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
    <span class="mbar-lab" id="lsMLab">Payment a month</span>
    <div class="mbar-vals"><b id="lsMVal">—</b></div>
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

    <h2 id="lsFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initLeaseCalc();</script>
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
const prev = { slug: 'debt-payoff-calculator', menu: 'Debt Payoff', name: 'Debt Payoff Calculator', llms: 'Debt Payoff Calculator' };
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — monthly lease payment, due at signing, mileage bill and lease vs buy</span></li>\n');
    return h;
  });
}
