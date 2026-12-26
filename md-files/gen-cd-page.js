const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /cd-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.cxEngine.
   Research: md-files/calcthis-cx-research.md. Run: node md-files/gen-cd-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/cd-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* CDEP-ENGINE:START */'), blk.indexOf('/* CDEP-ENGINE:END */')));
const E = CalcThis.cxEngine;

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
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

/* ---------- numbers ---------- */
const AP = 0.05, DEP = 10000, MON36 = 36;
const END36 = E.bal(DEP, AP, MON36), INT36 = END36 - DEP;
const APRM = E.apyFrom(0.05, 'monthly'), ENDM = E.bal(DEP, APRM, MON36);
const OUTM = DEP * E.mrate(AP);
const EW = E.early(DEP, AP, MON36, 12, 3, 'comp', 0.06);
const CMP = E.compare(DEP, [{ apy: 0.05, term: 12 }, { apy: 0.045, term: 24 }], 0.03);
const LAD = E.ladder(50000, 5, [0.042, 0.041, 0.040, 0.039, 0.038]);
const GOAL = E.needDeposit(15000, 0.05, 36), GOALA = E.needApy(15000, 10000, 36);
const f2n = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';
if (Math.abs(END36 - 11576.25) > 0.005 || !(EW.k > 0)) throw new Error('example numbers missing');

const LINK = {
  fdic: 'https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance',
  cfpb: 'https://www.consumerfinance.gov/ask-cfpb/i-closed-my-interest-bearing-account-but-the-bankcredit-union-did-not-pay-me-interest-up-until-the-day-i-withdrew-the-money-why-en-1013/'
};

const PG = {
  slug: 'cd-calculator', name: 'CD Calculator', menu: 'CD', body: 'p-bmr p-cc p-cx',
  title: 'CD Calculator: APY, Interest, Early Withdrawal, Ladder',
  desc: 'CD calculator: type the deposit, APY and term to see your balance at maturity, interest, early withdrawal cost and a CD ladder. Compare up to 3 CDs.',
  eyebrow: 'What will your CD be worth?',
  lead: `Type the deposit, the APY and the term. ${m0(DEP)} in a 3-year CD at 5% APY grows to <strong>${m2(END36)}</strong>, ${m2(INT36)} of interest. Go advanced to see what cashing out early costs, compare up to 3 CDs and plan a CD ladder.`,
  schema: 'Free CD calculator: the balance at maturity and interest of a certificate of deposit from the deposit, APY or stated rate and term, the cost of withdrawing early with the break-even for moving the money, up to three CDs compared over the same time, a CD ladder, tax, inflation and the deposit or APY needed for a goal.',
  llms: 'Free CD calculator: balance at maturity, interest, early withdrawal cost, up to three CDs compared over the same period, a CD ladder and the deposit or APY needed for a goal.',
  card: 'Balance, interest, early withdrawal and a CD ladder.',
  li: 'certificate of deposit balance, early withdrawal and ladder',
  faqs: [
    ['How do you calculate CD interest?', 'Balance = deposit × (1 + APY)^(years). For ' + m0(DEP) + ' at 5% APY for 3 years that is ' + m2(END36) + ', so the interest is ' + m2(INT36) + '. If you only know the stated rate, choose Stated rate and the compounding: 5% compounded monthly is ' + pc(APRM) + ' APY and gives ' + m2(ENDM) + '.'],
    ['What is the difference between APY and the stated rate?', 'The stated rate (APR) is the yearly rate before compounding. The APY includes compounding, so it is the amount you actually earn in a year: 5% compounded monthly is ' + pc(APRM) + ' APY. Banks advertise the APY, which is why the calculator takes it by default.'],
    ['What does it cost to withdraw from a CD early?', 'Banks usually keep some months of interest, and the number is in your account terms. The calculator takes it as a number of months of interest. For ' + m0(DEP) + ' at 5% APY for 3 years, cashing out after 12 months with a 3-month penalty gives you ' + m2(EW.cash) + ' instead of ' + m2(EW.stay) + ' at maturity. Closing before interest is credited can also forfeit it (<a href="' + LINK.cfpb + '" rel="nofollow noopener">CFPB</a>).'],
    ['Is it worth breaking a CD for a higher rate?', 'It depends on how long the higher rate lasts. Type the month you cash out, the penalty and the new APY: in the example, moving to a 6% CD after the penalty needs about ' + (Math.round(EW.k * 10) / 10) + ' months to catch up. If the time left is shorter than that, staying is better.'],
    ['Is a CD insured?', 'CDs at FDIC-insured banks are covered up to $250,000 per depositor, per bank, per ownership category (<a href="' + LINK.fdic + '" rel="nofollow noopener">FDIC</a>). The calculator tells you when a USD deposit is over that limit at one bank.'],
    ['Is it better to take the interest monthly or leave it in the CD?', 'Leaving it in earns interest on interest, so you end with more: ' + m2(END36) + ' against ' + m2(DEP + OUTM * MON36) + ' in total when ' + m2(OUTM) + ' a month is paid out on ' + m0(DEP) + '. Paid-out interest is cash you can use while the CD runs. Choose it under Go advanced.'],
    ['How does a CD ladder work?', 'You split the money into CDs with different terms, such as 1 to 5 years, so one CD matures every year. Splitting ' + m0(50000) + ' into 5 equal CDs at ' + LAD.rows.map((r) => pc(r.apy)).join(', ') + ' gives an average APY of ' + pc(LAD.avg) + ' and ' + m2(LAD.rows[0].end) + ' coming due after the first year.'],
    ['Which is better, a short or a long CD?', 'Compare them over the same time. A 1-year CD at 5% renewed at 3% against a 2-year CD at 4.5% for ' + m0(DEP) + ' ends the 2 years at ' + m2(CMP.rows[0].end) + ' and ' + m2(CMP.rows[1].end) + '. The answer flips with the renewal rate, which you can change in Go advanced.'],
    ['What is the difference between a CD calculator and a compound interest calculator?', 'A CD has a fixed term, a fixed APY and a maturity date, and you may pay a penalty to leave early. This page is built around those. For deposits you keep adding to, use the <a href="/compound-interest-calculator/">compound interest calculator</a>.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/simple-interest-calculator/', 'Simple Interest Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>'], ['/cagr-calculator/', 'CAGR Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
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


  const sec2 = (id, head, inner, hidden) => `          <div id="${id}"${hidden ? ' style="display:none"' : ''}>
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
  const curSel = `<div class="csel sl-cur" id="cxCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const tfl = (id, labId, label, unit, ph, noteId) => `<div class="fld"><label class="lab" for="${id}"><span id="${labId}">${label}</span>${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? note(noteId) : ''}`;
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your CD</h2>${curSel}</div>
        ${tf('cxDep', 'Deposit', '$', 'e.g. 10,000', 'cxDepNote')}
        ${tf('cxRate', 'Interest rate', '%', 'e.g. 4.25', 'cxRateNote')}
        ${mkSeg('cxKind', 'The rate is the', [['apy', 'APY'], ['apr', 'Stated rate']], 'apy')}
        <div id="cxCompW" style="display:none">${sel('cxComp', 'Interest is added', [['annual', 'Once a year'], ['semi', 'Twice a year'], ['quarterly', 'Every quarter'], ['monthly', 'Every month'], ['weekly', 'Every week'], ['daily', 'Every day'], ['cont', 'Continuously']], 'monthly')}</div>
        ${tfl('cxTerm', 'cxTermLab', 'Term in months', '', 'e.g. 12', 'cxTermNote')}
        ${mkSeg('cxTU', 'Term is in', [['months', 'Months'], ['years', 'Years']], 'months')}
        <div class="res-hint" id="cxHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="cxAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Dates, tax and inflation')}
          ${tf('cxStart', 'Opening date', '', 'e.g. 2027-01-15', 'cxStartNote', 'text')}
          ${sel('cxPay', 'Interest is', [['comp', 'Left in the CD (compounds)'], ['out', 'Paid out to me every month']], 'comp')}
          ${tf('cxTax', 'Tax rate on the interest', '%', 'e.g. 24', 'cxTaxNote')}
          ${tf('cxInf', 'Inflation a year', '%', 'e.g. 3', 'cxInfNote')}
          ${grp('A goal')}
          ${tf('cxGoal', 'Balance you want at maturity', '$', 'e.g. 15,000', 'cxGoalNote')}
          ${grp('If you cash out early')}
          ${tf('cxEw', 'Month you cash out', '', 'e.g. 12', 'cxEwNote')}
          ${tf('cxPen', 'Penalty in months of interest', '', 'e.g. 3', 'cxPenNote')}
          ${tf('cxNew', 'APY of a new CD for the money', '%', 'e.g. 6', 'cxNewNote')}
          ${grp('After the CD matures')}
          ${tf('cxRen', 'APY when you renew', '%', 'e.g. 3.5', 'cxRenNote')}
          ${tfl('cxRenT', 'cxRenTLab', 'Renewal term in months', '', 'e.g. 12', 'cxRenTNote')}
          ${grp('Compare CDs')}
          ${tf('cxB', 'CD B: APY', '%', 'e.g. 4.5')}
          ${tfl('cxBT', 'cxBTLab', 'CD B term in months', '', 'e.g. 24', 'cxBNote')}
          ${tf('cxC', 'CD C: APY', '%', 'e.g. 4.1')}
          ${tfl('cxCT', 'cxCTLab', 'CD C term in months', '', 'e.g. 6', 'cxCNote')}
          ${tf('cxRoll', 'APY a shorter CD is renewed at', '%', 'e.g. 3', 'cxRollNote')}
          ${grp('CD ladder')}
          ${tf('cxLadTot', 'Total to split into a ladder', '$', 'e.g. 50,000')}
          ${sel('cxLadN', 'Rungs', [['2', '2 CDs: 1 and 2 years'], ['3', '3 CDs: 1 to 3 years'], ['4', '4 CDs: 1 to 4 years'], ['5', '5 CDs: 1 to 5 years']], '5', 'cxLadNote')}
          ${tf('cxLadR', 'APY of each CD, shortest first (optional)', '', 'e.g. 4.2, 4.1, 4.0, 3.9, 3.8', 'cxLadRNote', 'text')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cxClear" type="button">Clear fields</button>
          <button class="advbtn" id="cxAdvBtn" type="button">
            <span id="cxAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="cxEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cxLab">Balance at maturity</div>
          <div class="res-big"><span id="cxBig">—</span></div>
          <div class="res-sub" id="cxSub">Type the APY, the deposit and the term.</div>
        </div>
        <div id="cxBody" style="display:none">
          <p class="res-tip adv-tip" id="cxTip"></p>
${sec('cxChartWrap', 'Your balance over the term', '            <div id="cxChart"></div>\n            <p class="cb-note" id="cxChartKey" style="display:none"></p>')}
${sec2('cxEwWrap', 'If you cash out early', tb('cxEwT', 'cxEwKey'), true)}
${sec('cxNumWrap', 'The numbers', tb('cxNumT', 'cxGoalKey'))}
${sec2('cxCmpWrap', 'Your CDs compared', '            <div id="cxChart2"></div>\n' + tb('cxCmpT', 'cxCmpKey'), true)}
${sec2('cxLadWrap', 'Your CD ladder', tb('cxLadT', 'cxLadKey'), true)}
${sec('cxSchWrap', 'Interest over time', tb('cxSchT', 'cxSchKey') + '\n            <p class="prv-ex" id="cxEveryW" style="display:none"><button class="linkbtn" id="cxEvery" type="button">Show every month</button></p>')}
          <div class="cc-tools prv-tools" id="cxTools"><button class="linkbtn" type="button" data-copy="cxCopyTxt">Copy result</button></div>
          <div id="cxCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="cxHowH">How it is worked out</p>
          <ol class="prv-steps" id="cxHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the CD calculator</h2>
        <p>Type the deposit, the interest rate and the term. The rate is the APY by default, the number banks advertise; choose Stated rate if you only have the rate before compounding. You get the balance at maturity, the interest and a chart of the balance over the term.</p>
        <p><strong>Go advanced</strong> adds the opening date, interest paid out every month, tax and inflation, the cost of cashing out early, a second term after renewal, a comparison of up to three CDs, a CD ladder and the deposit or APY needed for a goal.</p>

        <h2 id="cxFormula">How CD interest is calculated</h2>
        <div class="formula">
          Balance = deposit × (1 + APY)<sup>years</sup>
          <small>a stated rate r compounded n times a year has APY = (1 + r ÷ n)<sup>n</sup> − 1</small>
        </div>
        <p>The APY already includes compounding, so the balance after a term of any length is the deposit times (1 + APY) raised to the number of years. Interest is the balance minus the deposit.</p>

        <h2 id="cxExample">Worked example: ${m0(DEP)} at 5% APY</h2>
        ${table(['Term', 'Interest', 'Balance'], [12, 24, 36, 60].map((mm) => { const b = E.bal(DEP, AP, mm); return row(mm / 12 + (mm === 12 ? ' year' : ' years'), m2(b - DEP), m2(b)); }))}
        <p>After 3 years the ${m0(DEP)} is ${m2(END36)}, so the CD earned ${m2(INT36)}. With a stated rate of 5% compounded monthly the APY is ${pc(APRM)} and the balance is ${m2(ENDM)}.</p>

        <h2 id="cxGoalH">What it takes to reach a goal</h2>
        <p>To end with ${m0(15000)} after 3 years at 5% APY you need to deposit ${m2(GOAL)}. Starting with ${m0(10000)}, you would need an APY of ${pc(GOALA)}. Type a goal under Go advanced to get both for your own numbers.</p>`;
  const right = `
        <h2 id="cxEarlyH">Cashing out early</h2>
        <p>Banks charge a penalty when you leave before maturity, usually some months of interest, and the number is in your account terms. For ${m0(DEP)} at 5% APY for 3 years, cashing out after 12 months with a 3-month penalty pays ${m2(EW.cash)} instead of ${m2(EW.stay)} at maturity. If you move that money to a 6% CD it takes about ${Math.round(EW.k * 10) / 10} months to make up the penalty. Closing before interest is credited can forfeit that interest as well (${a(LINK.cfpb, 'CFPB')}).</p>

        <h2 id="cxAprH">APY, stated rate and compounding</h2>
        <p>The stated rate is the rate before compounding; the APY is what you earn in a year. At 5% compounded monthly the APY is ${pc(APRM)}, compounded daily ${pc(E.apyFrom(0.05, 'daily'))} and compounded continuously ${pc(E.apyFrom(0.05, 'cont'))}. Compare CDs by their APY.</p>

        <h2 id="cxLadH">CD ladders and comparing CDs</h2>
        <p>A ladder spreads the money over CDs of different lengths so one matures each year. ${m0(50000)} in five equal CDs of 1 to 5 years at ${LAD.rows.map((r) => pc(r.apy)).join(', ')} averages ${pc(LAD.avg)}, and ${m2(LAD.rows[0].end)} is available after the first year. To compare CDs of different lengths, the calculator renews the shorter ones at a rate you choose until the longest ends.</p>

        <h2 id="cxInsH">Deposit insurance</h2>
        <p>CDs at FDIC-insured banks are covered up to $250,000 per depositor, per bank, per ownership category (${a(LINK.fdic, 'FDIC')}). The calculator flags a USD deposit above that amount.</p>

        <h2>Related calculators</h2>
        <p>For deposits you keep adding to, use the <a href="/compound-interest-calculator/">compound interest calculator</a>; for interest that does not compound, the <a href="/simple-interest-calculator/">simple interest calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>${a(LINK.fdic, 'FDIC: Understanding Deposit Insurance')}: the $250,000 limit and that CDs are covered (read 27 December 2026).</li>
          <li>${a(LINK.cfpb, 'CFPB: closing an interest-bearing account')}: interest not yet credited can be forfeited if you close early (read 27 December 2026).</li>
          <li>The feature set was checked against the CD calculators of calculator.net, NerdWallet and Omnicalculator.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not financial advice. Penalties, compounding and tax rules differ by bank and account.</small></p>`;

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
    <span class="mbar-lab" id="cxMLab">Balance at maturity</span>
    <div class="mbar-vals"><b id="cxMVal">—</b></div>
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

    <h2 id="cxFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCxCalc();</script>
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
const prev = { slug: 'net-present-value-calculator', menu: 'Net Present Value', name: 'Net Present Value Calculator', llms: 'Net Present Value' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="18" rx="3" stroke="#37503F" stroke-width="2"/><path d="M5 13h22M10 20h5" stroke="#B5761F" stroke-width="2" stroke-linecap="round"/></svg>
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
