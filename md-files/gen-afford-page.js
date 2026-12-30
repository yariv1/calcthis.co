const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /home-affordability-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.afEngine.
   Research: md-files/calcthis-homeaffordability-research.md. Run: node md-files/gen-afford-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/af-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* AFFORD-ENGINE:START */'), blk.indexOf('/* AFFORD-ENGINE:END */')));
const E = CalcThis.afEngine;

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
const sel = (id, label, opts, def, noteId) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${def}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts.find((o) => o[0] === def)[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o) => `<button type="button" class="csel-opt${o[0] === def ? ' on' : ''}" role="option" aria-selected="${o[0] === def}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>${noteId ? note(noteId) : ''}`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const INC = 100000, G = INC / 12, DEBT = 500, RATE = 6.5, YRS = 30, TAXP = 1, INS = 1500;
const O = (down, type, rate) => ({ down: { t: 'pct', v: down }, rate: rate === undefined ? RATE : rate, years: YRS, tax: TAXP, ins: INS, hoa: 0, type: type || 'conv', pmi: 0.5, mip: 0 });
const solveRule = (o, f, b, debt, G2) => { const cp = E.caps(G2 === undefined ? G : G2, debt === undefined ? DEBT : debt, f, b); return cp.H > 0 ? E.scen(cp.H, o, 0, undefined) : null; };
const C20 = solveRule(O(20), 28, 36), C10 = solveRule(O(10), 28, 36), C5 = solveRule(O(5), 28, 36);
const L45 = solveRule(O(20), null, 45), FHA = solveRule(O(3.5, 'fha'), 31, 43), VA = solveRule(O(0, 'va'), null, 41);
const R55 = solveRule(O(20, 'conv', 5.5), 28, 36), R75 = solveRule(O(20, 'conv', 7.5), 28, 36), R85 = solveRule(O(20, 'conv', 8.5), 28, 36);
const D0 = solveRule(O(20), 28, 36, 0), D1500 = solveRule(O(20), 28, 36, 1500), D1000 = solveRule(O(20), 28, 36, 1000);
const SAL = [60000, 100000, 150000].map((i) => [i, solveRule(O(20), 28, 36, DEBT, i / 12)]);
if (!C20 || !L45 || !FHA || !VA || !(L45.P > C20.P)) throw new Error('example numbers missing');
const cmp = E.caps(G, DEBT, 28, 36);

const LINK = {
  fannie: 'https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios',
  cfpb: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/',
  cfpbPmi: 'https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/',
  va: 'https://www.va.gov/housing-assistance/home-loans/loan-limits/'
};

const PG = {
  slug: 'home-affordability-calculator', name: 'Home Affordability Calculator', menu: 'Home Affordability', body: 'p-bmr p-cc p-af',
  title: 'Home Affordability Calculator: How Much House Can I Afford',
  desc: 'Home affordability calculator: type your income, debts and down payment to see the home price that fits the 28/36 rule and what a lender may allow.',
  eyebrow: 'How much house can you afford?',
  lead: `Type your income, your monthly debts and your down payment. On ${m0(INC)} a year with ${m0(DEBT)} of debts and ${ps(20)} down, the 28/36 rule points to a home of about <strong>${m0(C20.P)}</strong>, at ${m0(C20.m.total)} a month. A lender may allow up to ${m0(L45.P)}: see both answers, what stops each one and what a different rate does.`,
  schema: 'Free home affordability calculator: the home price that fits the 28/36 rule from your income, debts and down payment, the price a lender may allow under conventional, FHA or VA limits, the price for a monthly payment you choose, with property tax, insurance, HOA, PMI, a picture of where your income goes, a rate table and a price-by-income table.',
  llms: 'Free home affordability calculator: the home price from income, debts and down payment under the 28/36 rule, the lender limit, a monthly payment of your choice, with tax, insurance and PMI.',
  card: 'How much house you can afford: 28/36 rule and lender limit.',
  li: 'how much house you can afford, 28/36 rule and lender limits',
  faqs: [
    ['How much house can I afford on ' + m0(INC) + ' a year?', 'With ' + m0(DEBT) + ' of other debts a month, ' + ps(20) + ' down, a ' + RATE + '% rate over ' + YRS + ' years, property tax of ' + ps(TAXP) + ' of the price and ' + m0(INS) + ' a year of insurance, the 28/36 rule gives a housing budget of ' + m2(cmp.H) + ' a month and a home of about ' + m0(C20.P) + '. At 45% of income a lender may allow ' + m0(L45.P) + '. Your own numbers will move both.'],
    ['What is the 28/36 rule?', 'Housing should not take more than 28% of your gross monthly income, and all debts together, housing included, not more than 36% (calculator.net, NerdWallet, Omnicalculator). On ' + m0(INC) + ' a year that is ' + m2(0.28 * G) + ' for housing, and ' + m2(0.36 * G) + ' for all debts, so ' + m2(0.36 * G - DEBT) + ' for housing after ' + m0(DEBT) + ' of debts. The calculator uses the smaller one: ' + m2(cmp.H) + '.'],
    ['How much will a lender let me borrow?', 'It depends on the loan. Fannie Mae allows a debt-to-income ratio of 36% for manually underwritten loans, up to 45% with good credit and savings, and up to 50% for loans approved by its automated system (<a href="' + LINK.fannie + '" rel="nofollow noopener">Fannie Mae</a>). The competitor calculators we checked use 31% and 43% for FHA and 41% for VA; we did not read those rules on HUD or VA pages. The calculator shows the lender limit you pick next to the comfortable answer.'],
    ['Does a bigger down payment let me afford a more expensive home?', 'Yes, because the loan and the PMI shrink. With the same income, a ' + ps(5) + ' down payment gives a 28/36 price of ' + m0(C5.P) + ', ' + ps(10) + ' gives ' + m0(C10.P) + ' and ' + ps(20) + ' gives ' + m0(C20.P) + '. PMI is added below 20% down on a conventional loan (<a href="' + LINK.cfpbPmi + '" rel="nofollow noopener">CFPB</a>); the PMI rate here is 0.5% a year, our assumption. You also need the cash for it: use the down payment calculator for that.'],
    ['How much does the interest rate change the price?', 'On the same budget, ' + ps(5.5) + ' buys ' + m0(R55.P) + ', ' + ps(6.5) + ' buys ' + m0(C20.P) + ', ' + ps(7.5) + ' buys ' + m0(R75.P) + ' and ' + ps(8.5) + ' buys ' + m0(R85.P) + '. The table in the result shows this for your own numbers.'],
    ['How do my other debts change the answer?', 'Debts come off your housing budget under the 36% limit, but only once they are large enough for that limit to be the one that binds: in the example, above about ' + m0(0.08 * G) + ' a month, because below that the 28% housing limit is smaller. So no other debts and ' + m0(DEBT) + ' a month both give ' + m0(C20.P) + ', and ' + m0(1000) + ' a month gives ' + m0(D1000.P) + (D1500 ? ' and with ' + m0(1500) + ' a month ' + m0(D1500.P) : ' and with ' + m0(1500) + ' a month nothing is left for housing') + '. A debt counts as a monthly payment, not as the balance (<a href="' + LINK.cfpb + '" rel="nofollow noopener">CFPB</a>).'],
    ['Are property tax, insurance and HOA included?', 'Yes, type them in the boxes and they are added to the monthly payment before the price is worked out. Property tax is a percentage of the price a year, so a higher price pays more tax. Leave a box empty and it is not counted, which makes the price look higher than it is: the US median is about 0.94% of the home value (Census Bureau), and the property tax calculator has your county.'],
    ['Is the price I can afford the price I should pay?', 'Not always. The calculator uses your income before tax. Childcare, travel, saving and repairs are not debts, so lenders ignore them, but you live with them: type them under Go advanced to see them in the picture, and type your pay after tax to see housing as a share of it. Many buyers stay below the comfortable answer.'],
    ['Can I afford a home with a VA or FHA loan?', 'A VA guaranty usually allows buying with no down payment for those who qualify (<a href="' + LINK.va + '" rel="nofollow noopener">VA</a>). Pick the FHA or VA limit under Go advanced, set the down payment you plan, and the calculator uses that limit. With 0% down and the 41% limit the example gives about ' + m0(VA.P) + '; with FHA 3.5% down and 31/43 about ' + m0(FHA.P) + ', without the FHA premiums, which you can type.']
  ],
  pills: [['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/down-payment-calculator/', 'Down Payment Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/property-tax-calculator/', 'Property Tax Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/paycheck-calculator/', 'Paycheck Calculator', '<path d="M3 7h18v10H3zM7 12h4"/>']]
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

  const curSel = `<div class="csel sl-cur" id="afCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const downF = `<div class="fld"><label class="lab" for="afDown"><span id="afDownLab">Down payment</span> <span class="unit" id="afDownUnit">%</span></label><div class="inp"><input id="afDown" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 20"></div></div>${note('afDownNote')}`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your finances</h2>${curSel}</div>
        ${mkSeg('afMode', 'Work out the price from', [['inc', 'Income'], ['bud', 'Monthly budget']], 'inc', 'afModeNote')}
        ${tf('afInc', 'Yearly income before tax', '$', 'e.g. 100,000', 'afIncNote')}
        ${tf('afDebt', 'Monthly debts', '$', 'e.g. 500', 'afDebtNote')}
        ${tf('afBud', 'Monthly payment you want', '$', 'e.g. 2,500', 'afBudNote')}
        ${downF}
        ${mkSeg('afDU', 'Down payment is a', [['pct', 'Percent'], ['usd', 'Dollar amount']], 'pct')}
        ${tf('afRate', 'Interest rate', '%', 'e.g. 6.5', 'afRateNote')}
        ${tf('afTerm', 'Loan term', 'years', 'e.g. 30', 'afTermNote')}
        ${tf('afTax', 'Property tax a year, % of the price', '%', 'e.g. 1', 'afTaxNote')}
        <p class="prv-ex" style="margin:-8px 0 15px;text-align:left"><button class="linkbtn" id="afUs" type="button">Use the US median, 0.94%</button></p>
        ${tf('afIns', 'Home insurance a year', '$', 'e.g. 1,500', 'afInsNote')}
        ${tf('afHoa', 'HOA fee a month', '$', 'e.g. 100', 'afHoaNote')}
        <div class="res-hint" id="afHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="afAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('What lenders allow')}
          ${sel('afRule', 'Lender limit', [['conv45', 'Conventional: up to 45% of income'], ['du50', 'Conventional, automated approval: up to 50%'], ['fha', 'FHA: 31% housing and 43% total'], ['va', 'VA: 41% of income'], ['own', 'My own ratios']], 'conv45', 'afRuleNote')}
          <div id="afOwnW" style="display:none">
            ${tf('afFront', 'Housing ratio, % of income', '%', 'e.g. 28', 'afFrontNote')}
            ${tf('afBack', 'Total debt ratio, % of income', '%', 'e.g. 43', 'afBackNote')}
          </div>
          ${tf('afPmi', 'PMI a year, % of the loan', '%', 'e.g. 0.5', 'afPmiNote')}
          ${tf('afMip', 'FHA premium a year, % of the loan', '%', 'e.g. 0.55', 'afMipNote')}
          ${grp('Your cash and your life')}
          ${tf('afClose', 'Closing costs, % of the price', '%', 'e.g. 3', 'afCloseNote')}
          ${tf('afCash', 'Cash you have', '$', 'e.g. 80,000', 'afCashNote')}
          ${tf('afOth', 'Other monthly costs, not debts', '$', 'e.g. 800', 'afOthNote')}
          ${tf('afTake', 'Your pay after tax a month', '$', 'e.g. 6,000', 'afTakeNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="afClear" type="button">Clear fields</button>
          <button class="advbtn" id="afAdvBtn" type="button">
            <span id="afAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="afEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="afLab">Home price you can afford</div>
          <div class="res-big"><span id="afBig">—</span></div>
          <div class="res-sub" id="afSub">Type your income, down payment, rate and loan term.</div>
        </div>
        <div id="afBody" style="display:none">
          <p class="res-tip adv-tip" id="afTip"></p>
${sec('afAnsWrap', 'Three ways to look at the price', tb('afAnsT', 'afAnsKey'))}
${sec('afBarWrap', 'Where your income goes', '            <div id="afBar"></div>\n            <p class="cb-note" id="afBarKey" style="display:none"></p>')}
${sec('afChartWrap', 'What each price does to your debts', '            <div id="afChart"></div>\n            <p class="cb-note" id="afChartKey" style="display:none"></p>')}
${sec('afRateWrap', 'What a different interest rate does', tb('afRateT', 'afRateKey'))}
${sec('afSalWrap', 'The same rules at other incomes', tb('afSalT', 'afSalKey'), true)}
${sec('afNumWrap', 'The numbers', tb('afNumT', 'afNumKey'))}
          <div class="cc-tools prv-tools" id="afTools"><button class="linkbtn" type="button" data-copy="afCopyTxt">Copy result</button></div>
          <div id="afCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="afHowH">How it is worked out</p>
          <ol class="prv-steps" id="afHow"></ol>
        </div>`;
  const ex = (name, f, b, s) => row(name + ': ' + (f === null ? ps(b) + ' of income' : ps(f) + ' housing, ' + ps(b) + ' all debts'), m0(s.P), m2(s.m.total));
  const left = `
        <h2>How to use the home affordability calculator</h2>
        <p>Pick <strong>Income</strong> and type your yearly income before tax, your monthly debts, the down payment you plan, the interest rate and the loan term. Add property tax, insurance and HOA to get the real monthly payment. The answer is the largest home price that fits the 28/36 rule. Pick <strong>Monthly budget</strong> to type the payment you want instead.</p>
        <p><strong>Go advanced</strong> lets you pick the lender limit (conventional, FHA, VA or your own ratios), PMI and FHA premiums, closing costs, the cash you have, other monthly costs and your pay after tax.</p>

        <h2 id="afFormula">How the price is worked out</h2>
        <div class="formula">
          Housing budget = the smaller of 28% × monthly income and 36% × monthly income − debts
          <small>Home price = the largest price whose monthly payment (loan, tax, insurance, HOA, PMI) is at most the housing budget</small>
        </div>
        <p>The monthly payment rises with the price, so the calculator finds the largest whole price that stays inside the budget. If you type the cash you have, the price also stops where the down payment and closing costs use it up.</p>

        <h2 id="afExample">Worked example: ${m0(INC)} a year</h2>
        ${table(['Limit', 'Home price', 'Monthly payment'], [ex('Comfortable', 28, 36, C20), ex('Conventional', null, 45, L45), ex('FHA, 3.5% down', 31, 43, FHA), ex('VA, no down payment', null, 41, VA)])}
        <p>The example has ${m0(DEBT)} of other debts a month, a ${RATE}% rate over ${YRS} years, property tax of ${ps(TAXP)} of the price a year and ${m0(INS)} a year of insurance. The comfortable and 45% rows use ${ps(20)} down, the FHA row ${ps(3.5)} and the VA row nothing. FHA and VA premiums and fees are not included. The monthly payment in each row is the full housing payment.</p>

        <h2 id="afRatesH">Interest rate and price</h2>
        <p>On the same ${m2(C20.H)} a month, ${ps(5.5)} buys ${m0(R55.P)}, ${ps(6.5)} buys ${m0(C20.P)}, ${ps(7.5)} buys ${m0(R75.P)} and ${ps(8.5)} buys ${m0(R85.P)}. The result of the calculator has this table for your own numbers.</p>

        <h2 id="afSalH">Price by income</h2>
        ${table(['Yearly income', 'Home price', 'Monthly payment'], SAL.map((s) => row(m0(s[0]), s[1] ? m0(s[1].P) : 'Nothing', s[1] ? m2(s[1].m.total) : '—')))}
        <p>The comfortable 28/36 price with the same ${m0(DEBT)} of debts, ${ps(20)} down, ${RATE}% over ${YRS} years, ${ps(TAXP)} property tax and ${m0(INS)} of insurance.</p>`;
  const right = `
        <h2 id="afRuleH">The 28/36 rule</h2>
        <p>Housing should take no more than 28% of your gross monthly income and all debts no more than 36%. On ${m0(INC)} a year that is ${m2(0.28 * G)} for housing and ${m2(0.36 * G)} for everything, so ${m2(0.36 * G - DEBT)} for housing after ${m0(DEBT)} of debts. It is a rule of thumb, not a rule lenders must follow: ${a(LINK.cfpb, 'CFPB')} says different loans and lenders have different limits.</p>

        <h2 id="afLenderH">What lenders allow</h2>
        <p>For loans approved by hand, Fannie Mae allows a debt-to-income ratio of 36%, up to 45% when the borrower meets its credit score and reserve requirements, and up to 50% for loans approved by its automated system (${a(LINK.fannie, 'Fannie Mae')}). The 31/43 limit for FHA and the 41% limit for VA come from the competitor calculators we checked; we did not read them on HUD or VA pages. A VA guaranty usually allows a purchase with no down payment (${a(LINK.va, 'VA')}).</p>

        <h2 id="afDebtsH">Why debts matter so much</h2>
        <p>Debts come off the housing budget one for one under the 36% limit, once they are large enough for it to be the limit that binds: in the example, above about ${m0(0.08 * G)} a month. Below that the 28% housing limit is smaller, so no other debts and ${m0(DEBT)} a month both give ${m0(C20.P)}, and ${m0(1000)} a month gives ${m0(D1000.P)}. Paying off a large car loan can raise the price you can afford.</p>

        <h2 id="afPmiH">Down payment and PMI</h2>
        <p>A conventional loan with less than 20% down needs PMI, which is added to the payment (${a(LINK.cfpbPmi, 'CFPB')}). With the same income the comfortable price is ${m0(C5.P)} at ${ps(5)} down, ${m0(C10.P)} at ${ps(10)} and ${m0(C20.P)} at ${ps(20)}. PMI at 0.5% a year is our assumption, so type your own quote under Go advanced.</p>

        <h2>Related calculators</h2>
        <p>Once you have a price, see the full payment in the <a href="/mortgage-calculator/">mortgage calculator</a>, the cash you need in the <a href="/down-payment-calculator/">down payment calculator</a> and the yearly bill in the <a href="/property-tax-calculator/">property tax calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.fannie, 'Fannie Mae Selling Guide B3-6-02')}: maximum debt-to-income ratios of 36%, 45% and 50% (read 30 December 2026).</li>
          <li>${a(LINK.cfpb, 'CFPB: what is a debt-to-income ratio')}: debts divided by gross monthly income (read 30 December 2026); ${a(LINK.cfpbPmi, 'CFPB: private mortgage insurance')} (read earlier).</li>
          <li>${a(LINK.va, 'VA: home loan entitlement and limits')}: a guaranty usually allows no down payment (read 30 December 2026).</li>
          <li>The feature set was checked against the affordability calculators of calculator.net, NerdWallet, Omnicalculator and Zillow. The 28/36 rule, the FHA 31/43 and the VA 41% limits are as those calculators and articles state them. The US median property tax of 0.94% is the Census Bureau figure used in our property tax calculator ($3,119 on a $332,700 home, American Community Survey 2020-2024).</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice. Lenders set their own limits and look at your credit and savings.</small></p>`;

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
    <span class="mbar-lab" id="afMLab">Home price you can afford</span>
    <div class="mbar-vals"><b id="afMVal">—</b></div>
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

    <h2 id="afFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initAfCalc();</script>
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
const prev = { slug: 'down-payment-calculator', menu: 'Down Payment', name: 'Down Payment Calculator', llms: 'Down Payment Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 15L16 6l11 9v11H5z" stroke="#37503F" stroke-width="2" stroke-linejoin="round"/><path d="M13 26v-7h6v7" stroke="#B5761F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
