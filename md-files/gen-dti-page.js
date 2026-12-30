const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /debt-to-income-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.dtEngine.
   Research: md-files/calcthis-dti-research.md. Run: node md-files/gen-dti-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/dt-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* DTI-ENGINE:START */'), blk.indexOf('/* DTI-ENGINE:END */')));
const E = CalcThis.dtEngine;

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
const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';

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
const mkSeg = (id, label, opts, def, noteId) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${o[0] === def ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>${noteId ? note(noteId) : ''}`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers: the CFPB example, 6,000 a month, housing 1,500, car 100, other 400 ---------- */
const G = 6000, HOUS = 1500, CAR = 100, OTH = 400, T = HOUS + CAR + OTH, BACK = T / G * 100, FRONT = HOUS / G * 100;
const chk = (t, Hh, Tt) => E.LIMITS.map((L) => ({ L, c: E.check(L, G, Hh === undefined ? HOUS : Hh, Tt === undefined ? T : Tt) }));
const LIM0 = chk();
const NEWCAR = 350, T2 = T + NEWCAR, BACK2 = T2 / G * 100;
const LIM2 = chk(0, HOUS, T2);
const BACK3 = (T - OTH) / G * 100;
const NEED36 = E.need(T, 36), NEED43 = E.need(T, 43), NEED50 = E.need(T, 50);
const HOME = E.homePay({ price: 350000, down: 20, rate: 6.5, years: 30, tax: 1, ins: 1500, hoa: 0, pmi: 0.5 });
const T4 = HOME.total + CAR + OTH, BACK4 = T4 / G * 100, FRONT4 = HOME.total / G * 100;
const LAD = E.ladder([{ n: 'Car loans', v: CAR }, { n: 'Other loans', v: OTH }], G, T);
if (!(BACK > 33 && BACK < 33.34) || !LIM0.every((x) => x.c.ok)) throw new Error('example numbers off');

const LINK = {
  cfpb: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/',
  fannie: 'https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios',
  nerd: 'https://www.nerdwallet.com/mortgages/calculators/debt-to-income-ratio',
  calcnet: 'https://www.calculator.net/debt-ratio-calculator.html'
};

const PG = {
  slug: 'debt-to-income-calculator', name: 'Debt-to-Income Ratio Calculator', menu: 'Debt-to-Income', body: 'p-bmr p-cc p-dt',
  title: 'Debt-to-Income Ratio Calculator: Check Your DTI',
  desc: 'Debt-to-income ratio calculator: type your income and monthly debts to see your DTI, front-end and back-end, and which lender limits you pass.',
  eyebrow: 'What is your debt-to-income ratio?',
  lead: `Type your income and your monthly payments. With ${m0(G)} a month before tax and ${m0(T)} of debts, the CFPB example, your debt-to-income ratio is <strong>${ps(BACK)}</strong>: under the 36% most lenders like to see, with ${m0(E.check(E.LIMITS[0], G, HOUS, T).room)} a month of room. See which lender limits you pass, what a new payment or a home does and which debt to pay off first.`,
  schema: 'Free debt-to-income ratio calculator: your DTI from income and itemized monthly debts, front-end and back-end ratio, the 36%, 45%, 50% conventional, FHA and VA limits with the room left each month, the income needed for a target ratio, a debt payoff ladder, the effect of a new payment or a home you plan to buy, and a picture of where your income goes.',
  llms: 'Free debt-to-income ratio calculator: DTI from income and debts, lender limits with room left, income needed for a target ratio, debt payoff ladder, new payment or home test.',
  card: 'Your debt-to-income ratio and the lender limits you pass.',
  li: 'your debt-to-income ratio, lender limits and room left',
  faqs: [
    ['What is a debt-to-income ratio?', 'Your debt-to-income ratio (DTI) is all your monthly debt payments divided by your gross monthly income, before tax (<a href="' + LINK.cfpb + '" rel="nofollow noopener">CFPB</a>). Lenders use it to judge whether you can manage the payments on a new loan. The CFPB example: ' + m0(HOUS) + ' for the mortgage, ' + m0(CAR) + ' for a car loan and ' + m0(OTH) + ' for the rest of the debts is ' + m0(T) + ' a month; on ' + m0(G) + ' of income before tax that is ' + ps(BACK) + '.'],
    ['How do I calculate my debt-to-income ratio?', 'Add up your monthly debt payments, divide by your gross monthly income and multiply by 100. For ' + m0(T) + ' of debts on ' + m0(G) + ' a month the ratio is ' + m0(T) + ' ÷ ' + m0(G) + ' = ' + ps(BACK) + '. With a yearly salary, divide it by 12 first; the calculator does that when you pick "a year".'],
    ['What is a good debt-to-income ratio?', 'Lower is better. Fannie Mae allows a ratio of 36% for loans approved by hand, up to 45% when the borrower meets its credit score and reserve requirements, and up to 50% for loans approved by its automated system (<a href="' + LINK.fannie + '" rel="nofollow noopener">Fannie Mae</a>). The calculator shows each limit with the room you have left: in the example ' + m0(LIM0[0].c.room) + ' more a month at 36% and ' + m0(LIM0[1].c.room) + ' more at 45%.'],
    ['What is the difference between the front-end and the back-end ratio?', 'The front-end ratio is your housing payment divided by your gross income; the back-end ratio adds all your other debts (calculator.net, NerdWallet). In the example housing is ' + m0(HOUS) + ' of ' + m0(G) + ', a front-end ratio of ' + ps(FRONT) + ', and the back-end ratio is ' + ps(BACK) + '. The big number on this page is the back-end ratio, the one most lenders call the DTI.'],
    ['Which debts count in the ratio?', 'For a mortgage lenders count alimony, car loans, child support, co-signed loans, credit cards at the minimum payment, the mortgage with property tax, home insurance and mortgage insurance, personal loans and student loans. Utilities, food, phone, car insurance and health insurance are not counted (<a href="' + LINK.nerd + '" rel="nofollow noopener">NerdWallet</a>). Type the minimum payment of each card, not the balance.'],
    ['Does a new car loan change my ratio?', 'Yes. Type the payment under "A new payment you are thinking of". In the example a ' + m0(NEWCAR) + ' a month car payment lifts the ratio from ' + ps(BACK) + ' to ' + ps(BACK2) + ': over the 36% line, inside 45% and 50%. The limits table shows which limits you still pass with it.'],
    ['How can I lower my debt-to-income ratio?', 'Pay down debts or raise your income. In the example, paying off the ' + m0(OTH) + ' a month of other loans takes the ratio from ' + ps(BACK) + ' to ' + ps(BACK3) + '. To reach 36% with the same debts you would need about ' + m0(NEED36) + ' a year instead of ' + m0(G * 12) + '. The payoff ladder on the page starts with the largest payment because that lowers the ratio most; the best debt to pay off for your wallet also depends on its interest rate.'],
    ['What DTI do FHA and VA loans allow?', 'The competitor calculators we checked use 43% for FHA, with a housing limit of 31%, and 41% for VA. We did not read those limits on HUD or VA pages, so treat them as a guide and ask your lender. Both rows are in the limits table with the room you have left.'],
    ['Can I see my ratio with a home I plan to buy?', 'Yes, under Go advanced. Type the price, the down payment, the rate and the term: the payment includes principal and interest, property tax, insurance, HOA and PMI below 20% down. A ' + m0(350000) + ' home with 20% down at 6.5% over 30 years, 1% property tax and ' + m0(1500) + ' a year of insurance costs ' + m2(HOME.total) + ' a month; replacing the ' + m0(HOUS) + ' of housing in the example it moves the ratio from ' + ps(BACK) + ' to ' + ps(BACK4) + '.']
  ],
  pills: [['/home-affordability-calculator/', 'Home Affordability Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/down-payment-calculator/', 'Down Payment Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M3 7h18v10H3zM7 12h4"/>']]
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

  const curSel = `<div class="csel sl-cur" id="dtCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your income and debts</h2>${curSel}</div>
        ${mkSeg('dtIP', 'My income is per', [['month', 'Month'], ['year', 'Year']], 'year', 'dtIPNote')}
        ${tf('dtSal', 'Salary and wages before tax', '$', 'e.g. 72,000', 'dtSalNote')}
        ${mkSeg('dtDP', 'My debt payments are per', [['month', 'Month'], ['year', 'Year']], 'month', 'dtDPNote')}
        ${tf('dtRent', 'Rent or mortgage payment', '$', 'e.g. 1,500', 'dtRentNote')}
        ${tf('dtCard', 'Credit card minimum payments', '$', 'e.g. 150', 'dtCardNote')}
        ${tf('dtStu', 'Student loan payments', '$', 'e.g. 300', 'dtStuNote')}
        ${tf('dtAuto', 'Car loan payments', '$', 'e.g. 400', 'dtAutoNote')}
        ${tf('dtOth', 'Other loans and obligations', '$', 'e.g. 200', 'dtOthNote')}
        ${tf('dtNew', 'A new payment you are thinking of', '$', 'e.g. 350', 'dtNewNote')}
        <div class="res-hint" id="dtHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="dtAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('More income')}
          ${tf('dtPen', 'Pension and Social Security', '$', 'e.g. 1,200', 'dtPenNote')}
          ${tf('dtInv', 'Investment and rental income', '$', 'e.g. 400', 'dtInvNote')}
          ${tf('dtOi', 'Other income', '$', 'e.g. 300', 'dtOiNote')}
          ${tf('dtNT', 'Nontaxable income', '$', 'e.g. 500', 'dtNTNote')}
          ${tf('dtGU', 'Gross-up for nontaxable income', '%', 'e.g. 25', 'dtGUNote')}
          ${grp('More housing costs you pay now')}
          ${tf('dtTax', 'Property tax', '$', 'e.g. 300', 'dtTaxNote')}
          ${tf('dtHoa', 'HOA fees', '$', 'e.g. 100', 'dtHoaNote')}
          ${tf('dtIns', 'Home insurance', '$', 'e.g. 100', 'dtInsNote')}
          ${grp('A home you plan to buy')}
          ${tf('dtHP', 'Price of the home', '$', 'e.g. 350,000', 'dtHPNote')}
          ${tf('dtHD', 'Down payment', '%', 'e.g. 20', 'dtHDNote')}
          ${tf('dtHR', 'Interest rate', '%', 'e.g. 6.5', 'dtHRNote')}
          ${tf('dtHT', 'Loan term', 'years', 'e.g. 30', 'dtHTNote')}
          ${tf('dtHX', 'Property tax a year, % of the price', '%', 'e.g. 1', 'dtHXNote')}
          ${tf('dtHI', 'Home insurance a year', '$', 'e.g. 1,500', 'dtHINote')}
          ${tf('dtHH', 'HOA fee a month', '$', 'e.g. 100', 'dtHHNote')}
          ${tf('dtHM', 'PMI a year, % of the loan', '%', 'e.g. 0.5', 'dtHMNote')}
          ${mkSeg('dtRep', 'The new home', [['yes', 'Replaces my housing costs'], ['no', 'Comes on top']], 'yes', 'dtRepNote')}
          ${grp('A ratio you want to reach')}
          ${tf('dtTgt', 'Target ratio', '%', 'e.g. 36', 'dtTgtNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="dtClear" type="button">Clear fields</button>
          <button class="advbtn" id="dtAdvBtn" type="button">
            <span id="dtAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="dtEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="dtLab">Your debt-to-income ratio</div>
          <div class="res-big"><span id="dtBig">—</span></div>
          <div class="res-sub" id="dtSub">Type your income before tax and your monthly debt payments.</div>
        </div>
        <div id="dtBody" style="display:none">
          <p class="res-tip adv-tip" id="dtTip"></p>
${sec('dtLimWrap', 'Which lender limits you pass', tb('dtLimT', 'dtLimKey'))}
${sec('dtBarWrap', 'Where your income goes', '            <div id="dtBar"></div>\n            <p class="cb-note" id="dtBarKey" style="display:none"></p>')}
${sec('dtLadWrap', 'Pay off a debt: what happens to the ratio', tb('dtLadT', 'dtLadKey'), true)}
${sec('dtNeedWrap', 'The income you would need', tb('dtNeedT', 'dtNeedKey'))}
${sec('dtPlanWrap', 'Now and with your plan', tb('dtPlanT', 'dtPlanKey'), true)}
${sec('dtHomeWrap', 'The payment of the new home', tb('dtHomeT', 'dtHomeKey'), true)}
${sec('dtBudWrap', 'The home price your budget fits', tb('dtBudT', 'dtBudKey'), true)}
${sec('dtNumWrap', 'The numbers', tb('dtNumT', 'dtNumKey'))}
          <div class="cc-tools prv-tools" id="dtTools"><button class="linkbtn" type="button" data-copy="dtCopyTxt">Copy result</button></div>
          <div id="dtCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="dtHowH">How it is worked out</p>
          <ol class="prv-steps" id="dtHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the debt-to-income ratio calculator</h2>
        <p>Pick whether your income is per month or per year and type your salary before tax. Then type what you pay each month: rent or mortgage, credit card minimums, student loans, car loans and other obligations. The big number is your total debt-to-income ratio, and the table shows which lender limits you pass and how much more you could pay each month.</p>
        <p>Type a payment under <strong>A new payment you are thinking of</strong> to see the ratio with it. <strong>Go advanced</strong> adds other income, property tax, HOA and insurance you pay now, a home you plan to buy and a target ratio.</p>

        <h2 id="dtFormula">How the ratio is worked out</h2>
        <div class="formula">
          Debt-to-income ratio = monthly debt payments ÷ gross monthly income × 100
          <small>Front-end ratio = housing payment ÷ gross monthly income × 100</small>
        </div>
        <p>Gross means before tax. A yearly salary is divided by 12, and so are yearly debt amounts. Cards count by the minimum payment, not the balance.</p>

        <h2 id="dtExample">Worked example: ${m0(G)} a month before tax</h2>
        ${table(['Item', 'Amount a month'], [row('Income before tax', m0(G)), row('Mortgage or rent', m0(HOUS)), row('Car loan', m0(CAR)), row('Other debts', m0(OTH)), row('All debts', m0(T)), row('Debt-to-income ratio', ps(BACK)), row('Front-end ratio (housing only)', ps(FRONT))])}
        <p>This is the example from the ${a(LINK.cfpb, 'CFPB')}. Here is where it stands against each limit:</p>
        ${table(['Limit', 'Result', 'Room a month'], LIM0.map((x) => row(x.L.txt, x.c.ok ? 'Within' : 'Over', m0(x.c.room) + ' more')))}
        <p>The FHA room is smaller than its 43% room because housing is limited to 31% of income: ${m0(HOUS)} of ${m0(G)} leaves ${m0(LIM0[3].c.room)} at 31%.</p>

        <h2 id="dtNewH">What a new payment does</h2>
        <p>A ${m0(NEWCAR)} a month car loan on top lifts the example from ${ps(BACK)} to ${ps(BACK2)}. That is over the 36% line (${m0(LIM2[0].c.room * -1)} over) and inside the 45% and 50% limits, with ${m0(LIM2[1].c.room)} and ${m0(LIM2[2].c.room)} of room. Paying off the ${m0(OTH)} a month of other loans instead takes it down to ${ps(BACK3)}.</p>
        <p>To reach 36% with the same ${m0(T)} of debts you need about ${m0(NEED36)} a year before tax, ${m0(NEED43)} for 43% and ${m0(NEED50)} for 50%.</p>`;
  const right = `
        <h2 id="dtGoodH">What is a good debt-to-income ratio?</h2>
        <p>For loans approved by hand, Fannie Mae allows a ratio of 36%, up to 45% when the borrower meets its credit score and reserve requirements, and up to 50% for loans approved by its automated system (${a(LINK.fannie, 'Fannie Mae')}). ${a(LINK.cfpb, 'The CFPB')} says different loan products and lenders have different limits. The 43% FHA and 41% VA limits in the table come from the competitor calculators we checked; we did not read them on HUD or VA pages.</p>

        <h2 id="dtCountH">Which debts count</h2>
        <p>Lenders count alimony, car loans, child support, co-signed loans, credit cards at the minimum payment, the mortgage with property tax, home insurance and mortgage insurance, personal loans and student loans. They leave out utilities, food, phone, car insurance and health insurance (${a(LINK.nerd, 'NerdWallet')}). That is why the calculator asks for payments, not balances.</p>

        <h2 id="dtHomeH">Front-end and back-end</h2>
        <p>The front-end ratio looks only at housing, the back-end ratio at all debts (${a(LINK.calcnet, 'calculator.net')}). In the example housing alone is ${ps(FRONT)} of income and all debts are ${ps(BACK)}. Under Go advanced you can type a home you plan to buy: a ${m0(350000)} home with 20% down at 6.5% over 30 years costs ${m2(HOME.total)} a month with 1% property tax and ${m0(1500)} a year of insurance, which moves the example to ${ps(BACK4)}, with a housing share of ${ps(FRONT4)}.</p>

        <h2 id="dtLowerH">How to lower the ratio</h2>
        <p>Pay down debts or raise your income. The payoff ladder shows the ratio after each debt is gone, starting with the largest payment because that lowers the ratio most; the best debt to pay off for your wallet also depends on its interest rate. In the example, the ${m0(OTH)} loans alone take the ratio to ${ps(BACK3)}.</p>

        <h2>Related calculators</h2>
        <p>See the home price your income supports in the <a href="/home-affordability-calculator/">home affordability calculator</a>, the full payment in the <a href="/mortgage-calculator/">mortgage calculator</a> and the cash you need in the <a href="/down-payment-calculator/">down payment calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.cfpb, 'CFPB: what is a debt-to-income ratio')}: debts divided by gross monthly income, limits differ by loan and lender, the 33% example (read 30 December 2026).</li>
          <li>${a(LINK.fannie, 'Fannie Mae Selling Guide B3-6-02')}: maximum debt-to-income ratios of 36%, 45% and 50%.</li>
          <li>${a(LINK.nerd, 'NerdWallet: debt-to-income ratio calculator')}: debts that count and do not count (read 30 December 2026). ${a(LINK.calcnet, 'calculator.net')} and Omnicalculator: front-end and back-end ratio, FHA 31/43 and VA 41 limits as those pages state them.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice. Lenders verify your income and debts and set their own limits.</small></p>`;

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
    <span class="mbar-lab" id="dtMLab">Your debt-to-income ratio</span>
    <div class="mbar-vals"><b id="dtMVal">—</b></div>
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

    <h2 id="dtFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initDtCalc();</script>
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
const prev = { slug: 'home-affordability-calculator', menu: 'Home Affordability', name: 'Home Affordability Calculator', llms: 'Home Affordability Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M6 24V12M13 24V6M20 24v-9M27 24V10" stroke="#37503F" stroke-width="2.2" stroke-linecap="round"/><path d="M4 27h24" stroke="#B5761F" stroke-width="2" stroke-linecap="round"/></svg>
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
