const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /net-worth-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.nwEngine.
   Run: node md-files/gen-networth-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['NW-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const E = CalcThis.nwEngine;
const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const m2 = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));
const m0 = (x) => (x < 0 ? '−' : '') + '$' + Math.round(Math.abs(x)).toLocaleString('en-US');
const pc = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';

/* the worked example (the "See an example" button types the same numbers) */
const EXA = [{ kind: 'cash', v: 5000, owed: 0 }, { kind: 'invest', v: 50000, owed: 0 }, { kind: 'retire', v: 100000, owed: 0 }, { kind: 'home', v: 300000, owed: 125000 }, { kind: 'veh', v: 35000, owed: 17000 }];
const EXD = [{ kind: 'card', v: 10000 }, { kind: 'student', v: 20000 }];
const X = E.summarize(EXA, EXD);
const PX = { g: E.DEFG, dr: 0, pay: 0 };
const X10 = E.run(X, PX, 0, 500, 120), X10lo = E.run(X, PX, -E.SPREAD, 500, 120), X10hi = E.run(X, PX, E.SPREAD, 500, 120);
const GOAL = 1000000, XM = E.monthsToGoal(X, PX, GOAL, 500), XN = E.savingNeeded(X, PX, GOAL, 10);
const span = (mo) => { const y = Math.floor(mo / 12), m = mo % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !o.length) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
const NEG = E.summarize([{ kind: 'cash', v: 2000, owed: 0 }, { kind: 'veh', v: 12000, owed: 15000 }], [{ kind: 'student', v: 30000 }]);
const US = E.US, P = E.PCT;
const usRow = (k) => E.usGroup(k);
const NWUS = E.usBand(X.nw);

const SRC = `<h2>Sources</h2>
        <ul>
          <li>Board of Governors of the Federal Reserve System, “Changes in U.S. Family Finances from 2022 to 2025: Evidence from the Survey of Consumer Finances”, published October 9, 2026, read on 2026-12-09: Table 2 (median and mean net worth by age, education and usual income, in thousands of 2025 dollars) and Table A.2 (net worth at the 25th, 50th, 75th and 90th percentile). The survey counts families, and the age or education is that of the reference person.</li>
          <li>The feature set was checked against the net worth calculators of Omnicalculator, NerdWallet, Inch Calculator, Ramsey Solutions, Clark Howard and Schwab MoneyWise, opened on 2026-12-09. SoFi and Bankrate showed a human check and were not opened.</li>
        </ul>
        <p><small>This calculator adds up the figures you type. Values of homes, cars and other things are your own estimates, growth rates in the projection are assumptions and not forecasts, and the comparison with US families is a rough guide. It is not financial advice.</small></p>`;

const PG = {
  slug: 'net-worth-calculator', name: 'Net Worth Calculator', menu: 'Net Worth', body: 'p-bmr p-cc p-nw',
  title: 'Net Worth Calculator: Assets, Debts and Liquid Net Worth',
  desc: 'Net worth calculator: add what you own and owe to see net worth, liquid net worth, equity, a 10-year projection and how you compare in the US. Free.',
  h1: 'Net Worth Calculator', eyebrow: 'Net worth = assets − debts',
  lead: `Type what you <strong>own</strong> and what you <strong>owe</strong>, and the calculator shows your net worth, your liquid net worth and the equity in your home and car. In the example below, ${m0(X.A)} of assets and ${m0(X.L)} of debts leave a net worth of <strong>${m0(X.nw)}</strong>. Open <strong>Go advanced</strong> for a projection, a goal and a comparison with US families.`,
  schema: 'Free net worth calculator: assets minus debts with any number of named assets and debts, loans on homes and vehicles, liquid net worth, equity, a projection with a goal, saved snapshots and a comparison with US families by age, education or income.',
  llms: 'Free net worth calculator: assets minus debts, liquid net worth, equity in a home or car, a projection with a savings goal, saved snapshots in your browser and a comparison with US families.',
  card: 'Assets minus debts, liquid net worth, equity, a projection and a US comparison.',
  faqs: [
    ['What is net worth?', 'Net worth is what you own minus what you owe. In the example, ' + m0(X.A) + ' of assets minus ' + m0(X.L) + ' of debts is ' + m0(X.nw) + '. Income is not part of it: only what you hold today counts.'],
    ['How do I calculate my net worth?', 'Add up everything you own at today’s value: cash, investments, retirement accounts, your home, vehicles and anything else you could sell. Add up every debt. Subtract the debts from the assets. The calculator does it as you type, and any box you leave empty is skipped.'],
    ['Do I count the whole value of my house or only my equity?', 'Count the whole value as an asset and the mortgage as a debt, or type the mortgage in the “Mortgage on your home” box under the home value. Both give the same net worth. A ' + m0(300000) + ' home with a ' + m0(125000) + ' mortgage adds ' + m0(175000) + ' to net worth.'],
    ['Can net worth be negative?', 'Yes, when debts are larger than assets. For example ' + m0(2000) + ' in cash and a ' + m0(12000) + ' car with a ' + m0(15000) + ' loan, plus ' + m0(30000) + ' of student loans, gives ' + m2(NEG.nw) + '. Paying down debt or growing assets raises net worth by the same amount.'],
    ['What is liquid net worth?', 'On this page it is cash and investments minus the debts that are not secured on a home, a vehicle or a lease (cards, student loans, personal loans and other debt). In the example that is ' + m0(X.liquid) + ' minus ' + m0(X.unsecured) + ' = ' + m0(X.liqNw) + '. It is this page’s own definition, because there is no single standard one. Retirement accounts are left out because withdrawals can carry penalties.'],
    ['Do retirement accounts count in net worth?', 'Yes, they are assets, so they count in net worth. They are left out of liquid net worth.'],
    ['How does my net worth compare with other Americans?', 'The 2025 Survey of Consumer Finances by the Federal Reserve found a median family net worth of ' + m0(E.usGroup('all').median) + ' and a mean of ' + m0(E.usGroup('all').mean) + '. The median is the middle family, and the mean is pulled up by a small number of very wealthy families. Families headed by someone aged 35 to 44 had a median of ' + m0(usRow('a2').median) + '. Turn on Go advanced to choose another age, education or income group.'],
    ['Where do the growth rates in the projection come from?', 'They are assumptions you can change. Empty boxes use ' + pc(E.DEFG.cash * 100) + ' for cash, ' + pc(E.DEFG.invest * 100) + ' for investments and retirement accounts, ' + pc(E.DEFG.prop * 100) + ' for property, ' + pc(E.DEFG.veh * 100) + ' for vehicles and ' + pc(E.DEFG.other * 100) + ' for other assets. They are placeholders to show how the projection works, not a forecast.'],
    ['Are my numbers saved or sent anywhere?', 'No. Nothing you type is sent to our server. The “Save a snapshot” button keeps a snapshot in this browser only, so you can see later what changed. Delete them any time.'],
    ['Should I include my car and my belongings?', 'Cars count at what you could sell them for. Many people also add valuables such as jewelry or art under other assets, and leave out everyday items such as furniture and clothes. It is your choice, so use the same rules each time to see the change over time.']
  ],
  pills: [['/credit-card-payoff-calculator/', 'Credit Card Payoff Calculator', '<path d="M3 6h18v12H3zM3 10h18"/>'], ['/loan-payoff-calculator/', 'Loan Payoff Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 19V9M10 19V5M16 19v-8M22 19H2"/>']]
};
const tf = (id, label, unit, ph, noteId, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${noteId ? `<p class="av-note" id="${noteId}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const sel = (id, label, groups, def) => {
  const all = groups.reduce((a, g) => a.concat(g[1]), []);
  return `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${def}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${all.find((o) => o[0] === def)[1]}</span>${chev}</button><div class="csel-panel" role="listbox">${groups.map((g) => (g[0] ? `<div class="csel-group">${g[0]}</div>` : '') + g[1].map((o) => `<button type="button" class="csel-opt${o[0] === def ? ' on' : ''}" role="option" aria-selected="${o[0] === def}" data-value="${o[0]}">${o[1]}</button>`).join('')).join('')}</div></div></div>`;
};
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner, hid) => `          <div id="${id}">
            <p class="bm-h"${hid ? ' id="' + hid + '"' : ''}>${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}" style="display:none"></p>` : ''}`;
const panel = (key, btnLabel, intro, copyLabel) => `          <div class="nw-panel">
            <p class="nw-pbtn"><button class="linkbtn" id="nw${key}Btn" type="button" aria-expanded="false">${btnLabel}</button></p>
            <div id="nw${key}" style="display:none">
              <p class="av-note">${intro}</p>
              <pre class="nw-code" id="nw${key}Txt"></pre>
              <div class="cc-tools"><button class="linkbtn" type="button" data-copy="nw${key}Txt">${copyLabel}</button></div>
            </div>
          </div>`;
function pill(href, label, pth) { return `      <a class="pill" href="${href}">\n        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pth}</svg>\n        ${label}\n      </a>`; }

function build() {
  if (PG.title.length > 60) throw new Error('title too long ' + PG.title.length);
  if (PG.desc.length > 158) throw new Error('desc too long ' + PG.desc.length);
  const url = 'https://calcthis.co/' + PG.slug + '/';
  if (headTop.indexOf('<!-- Google tag (gtag.js) -->') < 0) throw new Error('analytics marker missing');
  const head = headTop
    .replace('<!-- Google tag (gtag.js) -->', () => "<script>if(location.hash.indexOf('#d=')===0){window.__nwHash=location.hash;history.replaceState(null,'',location.pathname+location.search)}</script>" + String.fromCharCode(10) + '<!-- Google tag (gtag.js) -->')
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

  const curSel = `<div class="csel sl-cur" id="nwCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const cmpGroups = [['', [['all', 'All US families']]], ['By age', US.filter((q) => q[0][0] === 'a').map((q) => [q[0], q[1]])], ['By education', US.filter((q) => q[0][0] === 'e').map((q) => [q[0], q[1]])], ['By usual income', US.filter((q) => q[0][0] === 'i').map((q) => [q[0], q[1]])]];
  const gRows = E.GL.map((k) => ({ cash: ['nwGc', 'Cash'], invest: ['nwGi', 'Investments'], retire: ['nwGr', 'Retirement accounts'], prop: ['nwGp', 'Home and property'], veh: ['nwGv', 'Vehicles'], other: ['nwGo', 'Other assets'] }[k]));
  const input = `
        <div id="nwMain">
        <div class="sl-head"><h2 class="card-h2">What you own and owe</h2>${curSel}</div>
        ${grp('What you own')}
        <div id="nwAssets"></div>
        <p class="nw-add"><button class="linkbtn" id="nwAddA" type="button">+ Add another asset</button></p>
        ${grp('What you owe')}
        <div id="nwDebts"></div>
        <p class="nw-add"><button class="linkbtn" id="nwAddD" type="button">+ Add another debt</button></p>
        <div class="res-hint" id="nwHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        </div>
        <div id="nwAdvIn" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Compare with US families')}
          ${sel('nwCmp', 'Compare with', cmpGroups, 'all')}
          ${note('nwCmpNote')}
          ${grp('Your spending')}
          ${tf('nwSpend', 'Spending a month', '$', 'e.g. 3,000', 'nwSpendNote')}
          ${grp('Projection')}
          ${tf('nwYears', 'Years to look ahead', '', 'e.g. 10', 'nwYearsNote')}
          ${tf('nwSave', 'You add each month', '$', 'e.g. 500', 'nwSaveNote')}
          ${tf('nwPay', 'You pay on debts each month', '$', 'e.g. 800', 'nwPayNote')}
          ${tf('nwDR', 'Interest rate on debts', '%', 'e.g. 7', 'nwDRNote')}
          ${grp('Growth a year')}
          ${gRows.map((q) => tf(q[0], q[1], '%', 'e.g. ' + ({ nwGc: 2, nwGi: 6, nwGr: 6, nwGp: 3, nwGv: -10, nwGo: 0 })[q[0]], q[0] + 'Note')).join('\n          ')}
          ${grp('Goal')}
          ${tf('nwGoal', 'Net worth you want to reach', '$', 'e.g. 1,000,000', 'nwGoalNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="nwClear" type="button">Clear fields</button>
          <button class="advbtn" id="nwAdvBtn" type="button">
            <span id="nwAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="nw-ex"><button class="linkbtn" id="nwEx" type="button">See an example</button></p>`;
  const empty = 'Type anything you own or owe. Boxes you leave empty are skipped.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="nwLab">Your net worth</div>
          <div class="res-big"><span id="nwBig">—</span></div>
          <div class="res-sub" id="nwSub">${empty}</div>
        </div>
        <div id="nwBody" style="display:none">
          <p class="res-tip adv-tip" id="nwTip"></p>
${sec('nwBarsWrap', 'What you own against what you owe', '            <div id="nwBars"></div>\n            <div class="nw-key" id="nwBarKey"></div>\n            <p class="cb-note" id="nwBarNote"></p>')}
${sec('nwNumWrap', 'The numbers', tb('nwNumT', 'nwNumKey') + '\n' + tb('nwOwnT'))}
${sec('nwOweWrap', 'What you owe, by kind', tb('nwOweT'))}
${sec('nwItemsWrap', 'Items and equity', tb('nwItemsT', 'nwItemsKey'))}
${sec('nwUsWrap', 'How you compare in the US', tb('nwUsT', 'nwUsKey'))}
${sec('nwProjWrap', 'Net worth over the next 10 years', '            <div id="nwChart"></div>\n' + tb('nwProjT', 'nwProjKey'), 'nwProjH')}
${sec('nwGoalWrap', 'Reaching your goal', tb('nwGoalT', 'nwGoalKey'))}
          <div id="nwSnapWrap">
            <p class="bm-h">Save these figures</p>
            <p class="nw-add"><button class="linkbtn" id="nwSnap" type="button">Save a snapshot of these figures</button> <button class="linkbtn" id="nwSnapClr" type="button" style="display:none">Delete saved snapshots</button></p>
            <div id="nwSnapTW" style="display:none">${tb('nwSnapT')}</div>
            <p class="cb-note" id="nwSnapKey"></p>
            <div id="nwMoveWrap" style="display:none">
              <p class="bm-h">What changed since your last snapshot</p>
${tb('nwMoveT', 'nwMoveKey')}
            </div>
          </div>
          <div class="cc-tools nw-tools" id="nwTools"><button class="linkbtn" type="button" data-copy="nwCopyTxt">Copy result</button><button class="linkbtn" id="nwPrint" type="button">Print or save as PDF</button></div>
          <div id="nwCopyTxt" style="display:none;white-space:pre-line"></div>
          <div id="nwShareP">
${panel('Share', 'Share these numbers', 'This link holds the numbers you typed, after a # sign that is not sent to our server. Anyone who has the link can see them.', 'Copy link')}
          </div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps nw-steps" id="nwHow"></ol>
        </div>
${panel('Embed', 'Embed this calculator on your site', 'Copy this code into your page. The calculator shows inside the frame and links back to CalcThis.', 'Copy code')}
        <p class="nw-pow" id="nwPow" style="display:none">${PG.name} by <a href="${url}" target="_blank" rel="noopener">CalcThis</a></p>`;
  const row = (...c) => '<tr>' + c.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  const left = `
        <h2>How to use the net worth calculator</h2>
        <p>Type the value of each thing you own in the “What you own” boxes, and what you owe in “What you owe”. A home, a second property or a vehicle also has a box for the loan on it, so each one shows its own equity. Leave a box empty to skip it. Use <strong>Add another asset</strong> or <strong>Add another debt</strong> to list more items, such as a second car or a business loan, and give each a name.</p>
        <p>The currency at the top changes how money is shown; it does not convert it. <strong>Go advanced</strong> opens the projection, a goal, your monthly spending and the comparison with US families. <strong>Save a snapshot</strong> keeps today’s figures in your browser, so a later visit shows what changed.</p>

        <h2 id="nwFormula">The net worth formula</h2>
        <div class="formula">
          Net worth = total assets − total debts
          <small>Equity in a home or car = its value − the loan on it · Liquid net worth = cash and investments − cards and other unsecured debts</small>
        </div>

        <h2 id="nwExample">Worked example</h2>
        <table class="dtable">
          <thead><tr><th>Item</th><th>Value</th><th>Loan</th></tr></thead>
          <tbody>
            ${EXA.map((a) => row(E.AK[a.kind], m2(a.v), a.owed ? m2(a.owed) : '—')).join('\n            ')}
            ${EXD.map((d) => row(E.DK[d.kind], '—', m2(d.v))).join('\n            ')}
          </tbody>
        </table>
        <p>The assets add up to ${m2(X.A)} and the debts to ${m2(X.L)} (${m2(X.loans)} of loans on the home and the vehicles, and ${m2(X.unsecured)} of cards and student loans). Net worth is ${m2(X.A)} − ${m2(X.L)} = <strong>${m2(X.nw)}</strong>. The home adds ${m2(300000 - 125000)} of equity and the vehicles ${m2(35000 - 17000)}, so without the home and vehicles net worth is ${m2(X.noHV)}.</p>

        <h2 id="nwWhat">What counts as an asset or a debt</h2>
        <p>Assets are things you own that have a value: money in checking and savings accounts, investments, retirement accounts, a home or other property, vehicles and other items you could sell. Debts are everything you owe: mortgages, car loans, credit cards, student loans, personal loans, consumer loans or buy now, pay later balances, a lease you are buying out, medical bills and other money owed.</p>

        <h2 id="nwLiquid">Liquid net worth</h2>
        <p>Net worth includes things that take time to sell, such as a home. Liquid net worth looks only at money you could reach quickly. On this page it is cash and investments minus the debts that are not secured on something you own. In the example that is ${m2(X.liquid)} − ${m2(X.unsecured)} = ${m2(X.liqNw)}. The page also shows net worth without your home and vehicles, and, if you type your monthly spending, how many months your cash would cover.</p>`;
  const usTbl = `        <table class="dtable">
          <thead><tr><th>Age of the family’s reference person</th><th>Median</th><th>Mean</th></tr></thead>
          <tbody>
            ${[['all', 'All families'], ['a1', 'Under 35'], ['a2', '35 to 44'], ['a3', '45 to 54'], ['a4', '55 to 64'], ['a5', '65 to 74'], ['a6', '75 or older']].map((q) => row(q[1], m0(usRow(q[0]).median), m0(usRow(q[0]).mean))).join('\n            ')}
          </tbody>
        </table>`;
  const right = `
        <h2 id="nwUs">How your net worth compares in the US</h2>
        <p>The Federal Reserve’s 2025 Survey of Consumer Finances measured net worth for US families, in 2025 dollars. The middle family (the median) had ${m0(usRow('all').median)}, and the mean was ${m0(usRow('all').mean)}, pulled up by the wealthiest families. By age of the family’s reference person:</p>
${usTbl}
        <p>Across all families, the 25th percentile of net worth was ${m0(P[0][1])}, the 50th ${m0(P[1][1])}, the 75th ${m0(P[2][1])} and the 90th ${m0(P[3][1])}. The example net worth of ${m0(X.nw)} is ${NWUS === 0 ? 'below the 25th percentile' : NWUS === 4 ? 'in the top 10%' : 'between the ' + P[NWUS - 1][0] + 'th and the ' + P[NWUS][0] + 'th percentile'}. Median is the better yardstick than mean, because a few very large fortunes raise the mean.</p>

        <h2 id="nwProject">Projection and goal</h2>
        <p>Under Go advanced, each group of assets grows at a yearly rate you choose, your monthly saving goes into investments, and your payments reduce your debts. With the example, ${m0(500)} added each month and the placeholder growth rates, net worth after 10 years is ${m0(X10.nw[120])}, against ${m0(X10lo.nw[120])} with growth rates 2 points lower and ${m0(X10hi.nw[120])} with growth rates 2 points higher. A goal of ${m0(GOAL)} is reached ${XM === null ? 'in more than 100 years' : 'in ' + span(XM)} at that saving, and reaching it in 10 years takes about ${m0(XN)} a month in total.</p>

        <h2 id="nwSnapshots">Track your net worth over time</h2>
        <p>Net worth is most useful as a trend. Save a snapshot now and again in a few months, and the page lists them with the change between them and what moved since the last one: which asset groups grew, and how much less you owe. The snapshots stay in your browser and are not sent anywhere.</p>

        <h2 id="nwImprove">Two ways to raise it</h2>
        <p>Net worth rises when assets grow or debts fall, and a dollar of either counts the same. Paying down a card with a high interest rate raises net worth and cuts the interest you pay. For help, see the <a href="/credit-card-payoff-calculator/">credit card payoff calculator</a> and the <a href="/loan-payoff-calculator/">loan payoff calculator</a>, and to see how savings can grow, the <a href="/compound-interest-calculator/">compound interest calculator</a>.</p>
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
    <span class="mbar-lab" id="nwMLab">Net worth</span>
    <div class="mbar-vals"><b id="nwMVal">—</b></div>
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

    <h2 id="nwFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initNwCalc();</script>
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
const prev = { slug: 'car-loan-payoff-calculator', menu: 'Car Loan Payoff', name: 'Car Loan Payoff Calculator', llms: 'Car Loan Payoff Calculator' };
{
  const url = 'https://calcthis.co/' + PG.slug + '/', slug = '/' + PG.slug + '/', ps2 = '/' + prev.slug + '/';
  edit('sitemap.xml', (sm) => sm.includes('<loc>' + url + '</loc>') ? sm : sm.replace('</urlset>', () => '  <url>\n    <loc>' + url + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>'));
  edit('build.js', (s2) => { let r = s2.includes("slug: '" + slug + "'") ? s2 : s2.replace(new RegExp("(  \\{ file: '" + prev.slug + "/index\\.html',[^\\n]*\\n)"), (mm) => mm + "  { file: '" + PG.slug + "/index.html',          slug: '" + slug + "' },\n"); if (r.indexOf("id !== 'nwCur'") < 0) r = r.replace("id !== 'lpCur')", () => "id !== 'lpCur' && id !== 'nwCur')"); return r; });
  edit('llms.txt', (lt) => lt.includes(slug) ? lt : lt.replace(new RegExp('(- \\[' + prev.llms.replace(/[()]/g, '\\$&').replace(/ /g, '[ ]') + '[^\\n]*\\n)'), (mm) => mm + '- [' + PG.title + '](' + url + '): ' + PG.llms + '\n'));
  edit('partials/header.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace('          <a href="' + ps2 + '">' + prev.menu + '</a>\n', (mm) => mm + '          <a href="' + slug + '">' + PG.menu + '</a>\n'));
  edit('partials/footer.html', (s2) => s2.includes('href="' + slug + '"') ? s2 : s2.replace(new RegExp('( *<li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a></li>\\n)'), (mm) => mm + mm.replace(ps2, slug).replace(/>[^<]*<\/a>/, '>' + PG.name + '</a>')));
  edit('md-files/seo-meta-hand.json', (s2) => s2.includes('"' + slug + '"') ? s2 : s2.replace('  "' + ps2 + '": {', () => '  "' + slug + '": {\n    "t": ' + JSON.stringify(PG.title) + ',\n    "d": ' + JSON.stringify(PG.desc) + '\n  },\n  "' + ps2 + '": {'));
  edit('index.html', (h) => {
    if (!h.includes('"name": "' + PG.name + '"')) h = h.replace(new RegExp('(        \\{ "@type": "WebApplication", "name": "' + prev.name + '"[^\\n]*\\n)'), (mm) => mm + '        { "@type": "WebApplication", "name": "' + PG.name + '", "url": "' + url + '", "applicationCategory": "FinanceApplication", "operatingSystem": "Any (web browser)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } },\n');
    if (!h.includes('<h3>' + PG.name + '</h3>')) {
      const card = `    <a class="calc" href="${slug}">
      <span class="ico" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><rect x="7" y="15" width="5" height="12" rx="1" fill="#B5761F"/><rect x="14" y="9" width="5" height="18" rx="1" fill="#8F5C13"/><rect x="21" y="4" width="5" height="23" rx="1" fill="#37503F"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — assets minus debts, liquid net worth, equity, a projection and a US comparison</span></li>\n');
    return h;
  });
}
