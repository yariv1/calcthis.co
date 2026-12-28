const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /dividend-calculator/ and registers it under Money & Finance. Every number in the text comes from CalcThis.dvEngine.
   Research: md-files/calcthis-dividend-research.md. Run: node md-files/gen-dividend-page.js, then node build.js. */
var CalcThis = {};
const blk = fs.readFileSync(ROOT + 'md-files/dv-block.js', 'utf8');
eval(blk.slice(blk.indexOf('/* DIVIDEND-ENGINE:START */'), blk.indexOf('/* DIVIDEND-ENGINE:END */')));
const E = CalcThis.dvEngine;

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
const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';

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
const mk = (o) => E.sim(Object.assign({ A: 10000, P: 1, D0: 0.04, f: 4, dg: 0, pg: 0, cA: 0, cf: 12, tax: 0, allow: 0, Y: 20, drip: true, cutP: 0, cutY: 0 }, o));
const R0 = mk({}), C0 = mk({ drip: false }), R3 = mk({ dg: 0.03 }), C3 = mk({ dg: 0.03, drip: false }), R6 = mk({ dg: 0.06 }), C6 = mk({ dg: 0.06, drip: false });
if (Math.abs(R0.value - 10000 * Math.pow(1.01, 80)) > 0.005) throw new Error('closed form mismatch');
const Y1 = mk({ Y: 1, drip: false }), YT = mk({ Y: 1, drip: false, tax: 0.15 });
const G1 = (y) => E.needAmount({ A: 10000, P: 1, D0: y, f: 4, dg: 0, pg: 0, cA: 0, cf: 12, tax: 0, allow: 0, Y: 1, drip: false, cutP: 0, cutY: 0 }, 1000);
const N3 = G1(0.03), N4 = G1(0.04), N5 = G1(0.05);
if (Math.abs(N4 - 300000) > 0.01) throw new Error('goal anchor');
const yoc10 = mk({ dg: 0.06, drip: false, Y: 10 }).yrs[9], YOC10 = yoc10.gross / yoc10.paid;
const base5 = mk({ dg: 0.05 }), cut5 = mk({ dg: 0.05, cutP: 0.5, cutY: 6 });
const lost5 = base5.totN - cut5.totN;
const GOALY = (() => { const S = mk({ dg: 0.05, cA: 200, cf: 12 }); return E.firstYear(S, 1000); })();
const ADD = mk({ cA: 200, cf: 12, Y: 20 });
const pcj = (x) => pc(x / 100);

const PG = {
  slug: 'dividend-calculator', name: 'Dividend Calculator', menu: 'Dividend', body: 'p-bmr p-cc p-dv',
  title: 'Dividend Calculator: Income, DRIP and Yield on Cost',
  desc: 'Dividend calculator: the income your dividends pay, with reinvesting (DRIP), growth, tax, yield on cost and how much to invest for an income goal. Free.',
  eyebrow: 'How much will your dividends pay?',
  lead: `Type the amount you invest, the dividend yield and the years. ${m0(10000)} at a 4% yield, paid every quarter for 20 years, grows to <strong>${m2(R0.value)}</strong> when you reinvest the dividends, and to ${m2(C0.value)} when you take them as cash. Go advanced for tax, extra savings, an income goal and a dividend cut test.`,
  schema: 'Free dividend calculator: dividend income and value over time with or without reinvesting (DRIP), dividend and price growth, any payment frequency, extra savings, tax and a tax-free amount, yield on cost, a year-by-year table, how much to invest for a monthly income goal and a dividend cut test.',
  llms: 'Free dividend calculator: dividend income, reinvesting (DRIP) against cash, dividend and price growth, tax, yield on cost, income goal solver and dividend cut test.',
  card: 'Dividend income, reinvesting, yield on cost and an income goal.',
  li: 'dividend income, DRIP, yield on cost and an income goal',
  faqs: [
    ['How do I calculate dividend income?', 'Dividend income is the number of shares times the dividend per share. ' + m0(10000) + ' invested at a 4% yield pays ' + m0(10000 * 0.04) + ' a year, which is ' + m0(10000 * 0.04 / 4) + ' every quarter. The calculator also adds the growth of the dividend, reinvesting and tax over the years you choose.'],
    ['How do I calculate the dividend yield?', 'Dividend yield is the yearly dividend per share divided by the share price. A share priced at $50 that pays $2 a year yields $2 ÷ $50 = 4%. Choose Price and dividend in the calculator and it works out the yield and the number of shares for you.'],
    ['Should I reinvest my dividends or take the cash?', 'Reinvesting buys more shares with every payment, so each later payment is larger. In the example (' + m0(10000) + ', 4% yield, quarterly, 20 years, no growth) reinvesting ends at ' + m2(R0.value) + ' and taking the cash ends at ' + m2(C0.value) + ', including the cash you collected. The calculator shows both side by side for your numbers.'],
    ['How much do I need to invest to make $1,000 a month in dividends?', 'Without growth or reinvesting, divide the yearly income you want by the yield. For ' + m0(1000) + ' a month, which is ' + m0(12000) + ' a year, you need ' + m0(N3) + ' at a 3% yield, ' + m0(N4) + ' at 4% and ' + m0(N5) + ' at 5%. Type your goal under Go advanced to get the amount for your own yield, growth and savings.'],
    ['What is yield on cost?', 'Yield on cost is the dividends you receive in a year divided by the money you paid in. When the dividend grows, it rises even though the current yield may not. In the example with 6% dividend growth and no reinvesting, a 4% starting yield becomes ' + pc(YOC10) + ' on your cost in year 10.'],
    ['Are dividends taxed?', 'In most places yes, at a rate that depends on where you live, the type of dividend and your account. Type your tax rate under Go advanced, and a yearly tax-free amount if you have one. With 15% tax, ' + m0(400) + ' of dividends leaves ' + m2(YT.yrs[0].net) + ' after ' + m2(YT.yrs[0].tax) + ' of tax. The calculator does not look up tax rates for you.'],
    ['What happens if a company cuts its dividend?', 'Your income falls and the reinvested shares you would have bought are missing too. Under Go advanced, type the size and the year of a cut. Example: ' + m0(10000) + ' at 4% with 5% dividend growth, reinvested for 20 years, loses ' + m2(lost5) + ' of dividends over the plan if the dividend is cut by 50% in year 6. It is a test, not a forecast.'],
    ['Does the calculator include share price growth?', 'Yes. Type how much the share price rises each year and the value of your shares follows it. Dividends are paid on the number of shares you hold, and with reinvesting each payment buys shares at that year’s price. A falling price is possible too: type a minus sign.'],
    ['Why do dividend calculators give different answers?', 'They differ in when the price and the dividend change, whether payments are reinvested at once, how yield on cost is defined and when savings are added. This calculator raises the dividend and the price once a year and adds your savings at the end of each saving period. The steps are listed under the result.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/future-value-calculator/', 'Future Value Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'], ['/cagr-calculator/', 'CAGR Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>']]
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

  const curSel = `<div class="csel sl-cur" id="dvCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
  const freqOpts = [['12', 'Monthly'], ['4', 'Quarterly'], ['2', 'Semi-annually'], ['1', 'Annually'], ['52', 'Weekly'], ['13', 'Every four weeks']];
  const addOpts = [['12', 'Every month'], ['4', 'Every quarter'], ['1', 'Every year'], ['52', 'Every week']];
  const input = `
        <div class="sl-head"><h2 class="card-h2">Your dividends</h2>${curSel}</div>
        ${tf('dvAmt', 'Amount you invest', '$', 'e.g. 10,000', 'dvAmtNote')}
        ${mkSeg('dvMode', 'I know the', [['yield', 'Dividend yield'], ['share', 'Price and dividend']], 'yield')}
        <div id="dvModeY">
          ${tf('dvYld', 'Dividend yield per year', '%', 'e.g. 4', 'dvYldNote')}
        </div>
        <div id="dvModeS" style="display:none">
          ${tf('dvPrice', 'Share price', '$', 'e.g. 50', 'dvPriceNote')}
          ${tf('dvDiv', 'Dividend per share, per year', '$', 'e.g. 2', 'dvDivNote')}
        </div>
        ${tf('dvYears', 'Years you hold the shares', '', 'e.g. 20', 'dvYearsNote')}
        ${sel('dvFreq', 'How often dividends are paid', freqOpts, '4', 'dvFreqNote')}
        ${mkSeg('dvDrip', 'What you do with the dividends', [['on', 'Reinvest them'], ['off', 'Take the cash']], 'on')}
        ${tf('dvDG', 'Dividend growth per year', '%', 'e.g. 5', 'dvDGNote', 'text')}
        ${tf('dvPG', 'Share price growth per year', '%', 'e.g. 3', 'dvPGNote', 'text')}
        <div class="res-hint" id="dvHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="dvAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Money you add')}
          ${tf('dvAdd', 'Amount you add', '$', 'e.g. 200', 'dvAddNote')}
          ${sel('dvAddF', 'How often you add it', addOpts, '12', 'dvAddFNote')}
          ${grp('Tax')}
          ${tf('dvTax', 'Tax rate on dividends', '%', 'e.g. 15', 'dvTaxNote')}
          ${tf('dvAllow', 'Dividends per year that are tax free', '$', 'e.g. 1,000', 'dvAllowNote')}
          ${grp('Income goal')}
          ${tf('dvGoal', 'Dividend income you want, per month', '$', 'e.g. 1,000', 'dvGoalNote')}
          ${grp('If the dividend is cut')}
          ${tf('dvCutP', 'Size of the cut', '%', 'e.g. 50', 'dvCutPNote')}
          ${tf('dvCutY', 'Year the cut starts', '', 'e.g. 6', 'dvCutYNote')}
          ${grp('Inflation')}
          ${tf('dvInfl', 'Inflation per year', '%', 'e.g. 2.5', 'dvInflNote', 'text')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="dvClear" type="button">Clear fields</button>
          <button class="advbtn" id="dvAdvBtn" type="button">
            <span id="dvAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="prv-ex"><button class="linkbtn" id="dvEx" type="button">See an example</button></p>`;
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="dvLab">Value after your plan</div>
          <div class="res-big"><span id="dvBig">—</span></div>
          <div class="res-sub" id="dvSub">Type the amount, the dividend yield and the years.</div>
        </div>
        <div id="dvBody" style="display:none">
          <p class="res-tip adv-tip" id="dvTip"></p>
${sec('dvChartWrap', 'Your money and your dividends over time', '            <div id="dvChart"></div>\n            <p class="cb-note" id="dvChartKey" style="display:none"></p>')}
${sec('dvNumWrap', 'The numbers', tb('dvNumT', 'dvNumKey'))}
${sec('dvDvcWrap', 'Reinvest or take the cash?', tb('dvDvcT', 'dvDvcKey'))}
${sec('dvGoalWrap', 'Your income goal', tb('dvGoalT', 'dvGoalKey'), true)}
${sec('dvCutWrap', 'If the dividend is cut', tb('dvCutT', 'dvCutKey'), true)}
${sec('dvSchWrap', 'Year by year', tb('dvSchT', 'dvSchKey'))}
          <div class="cc-tools prv-tools" id="dvTools"><button class="linkbtn" type="button" data-copy="dvCopyTxt">Copy result</button></div>
          <div id="dvCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h" id="dvHowH">How it is worked out</p>
          <ol class="prv-steps" id="dvHow"></ol>
        </div>`;
  const left = `
        <h2>How to use the dividend calculator</h2>
        <p>Type the amount you invest, the dividend yield (or the share price and the dividend per share) and how many years you hold the shares. Choose how often dividends are paid and whether you reinvest them. You get the value after the years, the dividends you receive each year, your yield on cost and a chart of the money you paid in, the dividends and the price growth.</p>
        <p><strong>Go advanced</strong> adds money you add on a schedule, tax and a tax-free amount, a monthly income goal that shows when your dividends reach it and how much it takes, a dividend cut test and inflation.</p>

        <h2 id="dvFormula">How dividend income is calculated</h2>
        <div class="formula">
          Dividend income = shares × dividend per share
          <small>Yield = yearly dividend per share ÷ share price. With reinvesting and no growth: value = amount × (1 + yield ÷ n)<sup>n × years</sup>, with n payments a year</small>
        </div>
        <p>Each payment is your shares times the yearly dividend per share divided by the number of payments in a year. If you reinvest, the payment buys more shares at that year’s price, so the next payment is larger. If you take the cash, the share count stays the same and the dividends add up on the side.</p>

        <h2 id="dvExample">Worked example: ${m0(10000)} at a 4% yield for 20 years</h2>
        ${table(['Dividend growth', 'Value, reinvesting', 'Value, taking the cash', 'Dividends in year 20, reinvesting'], [[0, R0, C0], [3, R3, C3], [6, R6, C6]].map((x) => row(x[0] + '%', m2(x[1].value), m2(x[2].value), m2(x[1].yrs[19].net))))}
        <p>The dividends are paid every quarter and the share price stays the same. Without growth, reinvesting gives ${m0(10000)} × (1 + 0.04 ÷ 4)<sup>80</sup> = ${m2(R0.value)}. Taking the cash gives ${m0(10000)} in shares plus ${m2(C0.totN)} of dividends = ${m2(C0.value)}.</p>

        <h2 id="dvDripH">Reinvest or take the cash</h2>
        <p>With a 4% yield and 3% dividend growth the same ${m0(10000)} grows to ${m2(R3.value)} when you reinvest and to ${m2(C3.value)} when you take the cash. Reinvesting wins when the share price holds up. When the price falls a lot, the difference shrinks or turns around, and the page says so.</p>`;
  const right = `
        <h2 id="dvGoalH">How much to invest for a monthly income</h2>
        <p>Without growth or reinvesting, the amount you need is the yearly income divided by the yield. For ${m0(1000)} a month you need ${m0(N3)} at 3%, ${m0(N4)} at 4% and ${m0(N5)} at 5%. Type your goal under Go advanced and the calculator also gives the year your dividends first reach it with your savings, and the monthly saving that would get you there instead.</p>

        <h2 id="dvYocH">Yield on cost</h2>
        <p>Yield on cost is the dividends you receive in a year, before tax, divided by the money you paid in. With 6% dividend growth and no reinvesting, a 4% yield is ${pc(YOC10)} on your cost in year 10. Reinvested dividends are not counted as money you paid in, so reinvesting also raises it.</p>

        <h2 id="dvTaxH">Tax on dividends</h2>
        <p>Tax depends on where you live, the kind of dividend and the account that holds the shares, so you type the rate yourself. With 15% tax, ${m0(400)} of dividends leaves ${m2(YT.yrs[0].net)}. A tax-free amount per year is taken off before the tax is worked out.</p>

        <h2 id="dvCutH">Dividend cut test</h2>
        <p>Companies cut dividends. Type the size and the year of a cut to see the income you would lose. ${m0(10000)} at 4% with 5% dividend growth, reinvested for 20 years, receives ${m2(base5.totN)} of dividends. A 50% cut in year 6 brings that to ${m2(cut5.totN)}, ${m2(lost5)} less.</p>

        <h2>Related calculators</h2>
        <p>To see how any amount grows with interest, use the <a href="/compound-interest-calculator/">compound interest calculator</a>; for a series of saving and growth the <a href="/future-value-calculator/">future value calculator</a>, and to judge a return the <a href="/roi-calculator/">ROI calculator</a> and the <a href="/cagr-calculator/">CAGR calculator</a>.</p>

        <h2>Sources</h2>
        <ul>
          <li>The feature set was checked against the dividend calculators of Omnicalculator, MarketBeat, DripCalc and DividendData (opened 28 December 2026).</li>
          <li>Yield on cost has more than one definition; this page uses the dividends received in the year divided by the money paid in. Tax rates and tax rules are not built in: you type the rate.</li>
        </ul>
        <p><small>An estimate from the numbers you type, not investment advice. Dividends can be cut or stopped, and share prices can fall.</small></p>`;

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
    <span class="mbar-lab" id="dvMLab">Value</span>
    <div class="mbar-vals"><b id="dvMVal">—</b></div>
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

    <h2 id="dvFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initDividendCalc();</script>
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
const prev = { slug: 'heloc-calculator', menu: 'HELOC', name: 'HELOC Calculator', llms: 'HELOC Calculator', plain: 'HELOC Calculator' };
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
