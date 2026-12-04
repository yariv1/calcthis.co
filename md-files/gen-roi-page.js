const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /roi-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.roEngine.
   Run: node md-files/gen-roi-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['ROI-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.roEngine;
const g = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const m2 = (x) => (x < -0.004 ? '−$' : '$') + g(Math.abs(x), 2);
const m0 = (x) => (x < -0.5 ? '−$' : '$') + g(Math.abs(Math.round(x)), 0);
const pf = (x) => (Math.round(x * 100) < 0 ? '−' : '') + g(Math.abs(Math.round(x * 100) / 100), 2) + '%';
const A = E.solve({ inv: 1000, ret: 2000, gain: null, pct: null }), AA = E.ann(A.pct / 100, 4);
const F1 = E.solve({ inv: 1000, ret: 1150, gain: null, pct: null }), F1a = E.ann(F1.pct / 100, 1);
const F2 = E.solve({ inv: 600, ret: 800, gain: null, pct: null }), F2a = E.ann(F2.pct / 100, 3);
const NET = E.net(13000, 200, 150, 15, 10000), SN = E.solve({ inv: 10000, ret: NET, gain: null, pct: null });
const AD = E.flows(0, 100, 'monthly', 5), SADD = E.solve({ inv: 1000 + AD.total, ret: 9000, gain: null, pct: null }), IR = E.irr([{ t: 0, c: 1000 }].concat(AD.f.slice(1)), 9000, 5);
const RT = E.rental({ price: 250000, rent: 1800, cost: 8000, exp: 600, vac: 5, loan: 200000, rate: 6.5, term: 30 });
const RC = E.rental({ price: 250000, rent: 1800, cost: 8000, exp: 600, vac: 5, loan: 0, rate: 0, term: 0 });
const MK = E.marketing({ spend: 5000, rev: 20000, margin: 40, target: 100 });
const TARGET = 10000 * Math.pow(1.1, 5);
const LOSS = E.solve({ inv: 1000, ret: 800, gain: null, pct: null }), LOSSA = E.ann(LOSS.pct / 100, 2);
const SRC = `<h2>Sources</h2>
        <ul>
          <li>Wikipedia, “Return on investment”: ROI is the ratio between net income or profit and the cost of the investment; it is not time-adjusted, and the simplicity of the formula lets users choose which costs and income to include (read 2026-12-03).</li>
          <li>Wikipedia, “Compound annual growth rate”: CAGR = (end value ÷ start value)^(1 ÷ years) − 1, and Excel’s RRI(nper, pv, fv) function returns the same rate (read 2026-12-03). The annualized ROI on this page uses the same formula.</li>
          <li>Wikipedia, “Capitalization rate”: the cap rate is annual net operating income divided by the property’s current value or price, and definitions vary in what counts as income and costs (read 2026-12-03).</li>
          <li>The feature set was compared with the ROI calculators of calculator.net, Omnicalculator, CalculatorSoup and GigaCalculator, opened on 2026-12-03. Investopedia, NerdWallet and Bankrate were not opened.</li>
        </ul>
        <p><small>An estimate for planning, not tax or investment advice. Past returns do not predict future returns. Rental figures ignore appreciation, loan principal paid down, depreciation and income tax; the yearly rate is calculated with 365.25 days a year.</small></p>`;

const PG = {
  slug: 'roi-calculator', name: 'ROI Calculator', menu: 'ROI', body: 'p-bmr p-cc p-ro',
  title: 'ROI Calculator: Return on Investment and Annualized ROI',
  desc: 'ROI calculator: your return on investment, annualized ROI, rental ROI and marketing ROI. Type any two of amount, return, gain or ROI. Free.',
  h1: 'ROI Calculator', eyebrow: 'return on investment · annualized ROI · rental · marketing',
  lead: `Type what you invested and what you got back to see your <strong>return on investment</strong>, the gain or loss and the <strong>annualized ROI</strong> that lets you compare investments of different lengths. Turning $1,000 into $2,000 is an ROI of <strong>${pf(A.pct)}</strong>; over 4 years that is <strong>${pf(AA)}</strong> a year. You can also type the gain or the ROI instead, or switch to a rental property or a marketing campaign.`,
  schema: 'Free ROI calculator: return on investment, gain or loss and annualized ROI from any two of amount invested, final value, gain or ROI, with costs, income, tax and added payments, a comparison of up to three investments, rental property ROI (cap rate and cash-on-cash) and marketing ROI.',
  llms: 'Free ROI calculator: return on investment and annualized ROI from any two of amount invested, final value, gain or ROI, compare investments, rental property ROI and marketing ROI.',
  card: 'Your return on investment and annualized ROI, plus rental property and marketing ROI.',
  faqs: [
    ['How do you calculate ROI?', 'ROI = (final value − amount invested) ÷ amount invested, shown as a percentage. Putting in $1,000 and getting back $2,000 gives (2,000 − 1,000) ÷ 1,000 = ' + pf(A.pct) + '. A negative result is a loss: $1,000 that ends at $800 is ' + pf(LOSS.pct) + '.'],
    ['What is annualized ROI?', 'It restates the total ROI as a yearly rate so that a short and a long investment can be compared: (1 + ROI)^(1 ÷ years) − 1. A ' + pf(A.pct) + ' ROI over 4 years is ' + pf(AA) + ' a year; the same ROI over 2 years would be ' + pf(E.ann(A.pct / 100, 2)) + ' a year.'],
    ['What is a good ROI?', 'It depends on the risk and the time. A total ROI means little without the time: compare the annualized ROI of the options, and compare it with what a low-risk alternative would have paid over the same period. No single number is good for every investment.'],
    ['Can I find the ROI from the gain or the final value?', 'Yes. Type any two of the amount invested, the final value, the gain and the ROI and the calculator works out the rest. With the amount invested typed, the final value is used first, then the gain, then the ROI. Without it, two of the other three are enough.'],
    ['How do fees, income and tax change the ROI?', 'Under Go advanced you can add income you received (dividends, rent), fees and costs, and the tax rate on the gain. For $10,000 that grows to $13,000 with $200 of dividends, $150 of fees and 15% tax on the gain, the final value after costs and tax is ' + m2(NET) + ' and the ROI is ' + pf(SN.pct) + ', not 30.00%.'],
    ['How do I compare two investments?', 'Compare the annualized ROI, not the total. $1,000 that becomes $1,150 in 1 year is ' + pf(F1.pct) + ' (' + pf(F1a) + ' a year); $600 that becomes $800 in 3 years is ' + pf(F2.pct) + ' (' + pf(F2a) + ' a year). The first is the better yearly return even though its total ROI is lower. Under Go advanced add up to two more investments and the calculator ranks them.'],
    ['How is ROI worked out when I add money along the way?', 'Add the amount and how often (weekly to yearly) under Go advanced. The total put in is the starting amount plus every payment, and the yearly rate is the one that makes each payment grow to the final value from the day it went in. $1,000 plus $100 a month for 5 years that ends at $9,000 puts in ' + m0(SADD.inv) + ' and has an ROI of ' + pf(SADD.pct) + ', a yearly rate of ' + pf(IR) + '.'],
    ['What is rental property ROI?', 'Two numbers are common. The cap rate is the net operating income (rent after vacancy and expenses, before the loan) divided by the price. Cash-on-cash ROI is the yearly cash flow after the loan payments divided by the cash you put in. For a $250,000 property that rents for $1,800 a month with $600 of monthly expenses and 5% vacancy, the cap rate is ' + pf(RT.cap) + '; with a $50,000 down payment on a 6.5% 30-year loan and $8,000 of closing costs the cash-on-cash ROI is ' + pf(RT.coc) + '.'],
    ['What is marketing ROI?', 'It is the profit a campaign made after its cost, divided by the cost. $5,000 of spend that brought in $20,000 of revenue at a 40% margin made ' + m0(MK.profit) + ' of profit, an ROI of ' + pf(MK.roi) + '. ROAS, revenue divided by spend, is ' + g(MK.roas, 2) + ' for the same campaign.'],
    ['How do I calculate ROI in Excel or Google Sheets?', 'With the amount invested in A2 and the final value in B2, type =(B2-A2)/A2 and format the cell as a percentage. For the yearly rate over C2 years use =(B2/A2)^(1/C2)-1, or =RRI(C2,A2,B2), which returns the same value.'],
    ['What is the difference between ROI and rate of return?', 'The two are often used for the same thing. ROI is usually the total gain on the cost, with no time attached; a rate of return is stated per period, such as a year. The annualized ROI on this page is the rate per year.'],
    ['What does ROI leave out?', 'Time (unless you annualize it), risk, and anything you do not count: different people include different costs and income, which is why two ROI figures for the same investment can differ. Write down what you included. For money added or taken out at different dates, use the yearly rate with payments under Go advanced.']
  ],
  pills: [['/compound-interest-calculator/', 'Compound Interest Calculator', '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>'], ['/profit-margin-calculator/', 'Profit Margin Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/percentage-change-calculator/', 'Percentage Change Calculator', '<path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8"/>'], ['/roth-ira-calculator/', 'Roth IRA Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>']]
};

const curSel = `<div class="csel sl-cur" id="roCur" data-value="USD" data-search="1" aria-label="Currency"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="csel-val">USD</span>${chev}</button><div class="csel-panel" role="listbox"></div></div>`;
const tfld = (id, label, unit, ph, note, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note ? `<p class="av-note" id="${note}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${String(o[0]) === String(def) ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const grp = (t) => `<p class="zs-sech">${t}</p>`;
const sec = (id, head, inner) => `          <div id="${id}">
            <p class="bm-h">${head}</p>
${inner}
          </div>`;
const tb = (id, keyId) => `            <div class="cc-tbl"><table class="dtable" id="${id}"></table></div>${keyId ? `\n            <p class="cb-note" id="${keyId}"></p>` : ''}`;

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

  const input = `
        <div class="sl-head"><h2 class="card-h2">Your return</h2>${curSel}</div>
        ${mkSeg('roMode', 'What do you want to work out?', [['inv', 'Investment'], ['rent', 'Rental property'], ['mkt', 'Marketing']], 'inv')}
        <div id="roInvIn">
          ${tfld('roInv', 'Amount you invested', '$', 'e.g. 1,000', 'roInvNote')}
          ${tfld('roRet', 'What it is worth now (final value)', '$', 'e.g. 2,000', 'roRetNote')}
          ${tfld('roGain', 'Gain or loss', '$', 'Or type the gain', 'roGainNote')}
          ${tfld('roPct', 'ROI', '%', 'Or type the ROI', 'roPctNote')}
          ${tfld('roT', 'How long you held it', '', 'e.g. 4', 'roTNote')}
          ${mkSeg('roTU', 'In', [['years', 'Years'], ['months', 'Months'], ['days', 'Days']], 'years')}
        </div>
        <div id="rtIn" style="display:none">
          ${tfld('rtPrice', 'Purchase price', '$', 'e.g. 250,000', 'rtPriceNote')}
          ${tfld('rtRent', 'Rent you collect each month', '$', 'e.g. 1,800', 'rtRentNote')}
          ${tfld('rtCost', 'Closing costs and repairs', '$', 'e.g. 8,000', 'rtCostNote')}
          ${tfld('rtExp', 'Expenses each month (tax, insurance, upkeep)', '$', 'e.g. 600', 'rtExpNote')}
          ${tfld('rtVac', 'Share of the year it sits empty', '%', 'e.g. 5', 'rtVacNote')}
        </div>
        <div id="mkIn" style="display:none">
          ${tfld('mkSpend', 'What you spent', '$', 'e.g. 5,000', 'mkSpendNote')}
          ${tfld('mkRev', 'Revenue it brought in', '$', 'e.g. 20,000', 'mkRevNote')}
          ${tfld('mkMargin', 'Profit margin on that revenue', '%', 'Empty = 100%', 'mkMarginNote')}
        </div>
        <div class="res-hint" id="roHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div id="roAdvInv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Dates instead of a length of time')}
          ${tfld('roD1', 'Date you invested', '', 'e.g. 15 March 2021', 'roD1Note', 'text')}
          ${tfld('roD2', 'Date you cashed out', '', 'e.g. 15 March 2025', 'roD2Note', 'text')}
          ${grp('Costs, income and tax (with the amount and the final value)')}
          ${tfld('roInc', 'Income received (dividends, rent)', '$', 'e.g. 200', 'roIncNote')}
          ${tfld('roCost', 'Fees and costs', '$', 'e.g. 150', 'roCostNote')}
          ${tfld('roTax', 'Tax on the gain', '%', 'e.g. 15', 'roTaxNote')}
          ${grp('Money added along the way')}
          ${tfld('roAdd', 'Amount you add each time', '$', 'e.g. 100', 'roAddNote')}
          ${csel('roAddF', 'How often', [['none', 'Never'], ['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['monthly', 'Every month'], ['semi', 'Twice a year'], ['annual', 'Every year']])}
          ${grp('What it takes')}
          ${tfld('roTarget', 'Yearly return you want', '%', 'e.g. 10', 'roTargetNote')}
          ${grp('Compare with another investment')}
          ${tfld('roBI', 'Investment B: amount invested', '$', 'e.g. 600', 'roBINote')}
          ${tfld('roBR', 'Investment B: final value', '$', 'e.g. 800', 'roBRNote')}
          ${tfld('roBT', 'Investment B: years', '', 'e.g. 3', 'roBTNote')}
          ${tfld('roCI', 'Investment C: amount invested', '$', 'e.g. 5,000', 'roCINote')}
          ${tfld('roCR', 'Investment C: final value', '$', 'e.g. 6,000', 'roCRNote')}
          ${tfld('roCT', 'Investment C: years', '', 'e.g. 2', 'roCTNote')}
        </div>
        <div id="rtAdv" style="display:none">
          <div class="proj-sep"></div>
          ${grp('Loan')}
          ${tfld('rtDown', 'Down payment', '$', 'Empty = all cash', 'rtDownNote')}
          ${tfld('rtRate', 'Loan rate', '%', 'e.g. 6.5', 'rtRateNote')}
          ${tfld('rtTerm', 'Loan length', 'years', 'e.g. 30', 'rtTermNote')}
        </div>
        <div id="mkAdv" style="display:none">
          <div class="proj-sep"></div>
          ${tfld('mkTarget', 'ROI you want', '%', 'e.g. 100', 'mkTargetNote')}
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="roClear" type="button">Clear fields</button>
          <button class="advbtn" id="roAdvBtn" type="button">
            <span id="roAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="ro-ex"><button class="linkbtn" id="roEx" type="button">See an example</button></p>`;
  const embed = `
        <div class="ro-embedw">
          <p class="ro-ex"><button class="linkbtn" id="roEmbedBtn" type="button" aria-expanded="false">Embed this calculator on your site</button></p>
          <div id="roEmbed" style="display:none">
            <p class="av-note">Copy this code into your page. The calculator shows inside the frame and links back to CalcThis.</p>
            <pre class="ro-code" id="roEmbedTxt"></pre>
            <div class="cc-tools"><button class="linkbtn" type="button" data-copy="roEmbedTxt">Copy code</button></div>
          </div>
        </div>
        <p class="ro-pow" id="roPow" style="display:none">ROI calculator by <a href="https://calcthis.co/roi-calculator/" target="_blank" rel="noopener">CalcThis</a></p>`;
  const empty = 'Type what you invested and what you got back (or the gain or the ROI).';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="roLab">Return on investment</div>
          <div class="res-big"><span id="roBig">—</span></div>
          <div class="res-sub" id="roSub">${empty}</div>
        </div>
        <div id="roBody" style="display:none">
          <p class="res-tip adv-tip" id="roTip"></p>
          <div id="roInvRes">
${sec('roBarWrap', 'Your money in and out', '            <div id="roBar"></div>\n            <p class="cb-note" id="roBarKey"></p>')}
${sec('roNumWrap', 'Your numbers', tb('roNumT'))}
${sec('roSpreadWrap', 'The same ROI over different times', '            <div id="roSpread"></div>\n            <p class="cb-note" id="roSpreadKey"></p>')}
${sec('roTargetWrap', 'What it takes', tb('roTargetT'))}
${sec('roCmpWrap', 'Comparing your investments', '            <div id="roCmpBar"></div>\n' + tb('roCmpT', 'roCmpKey'))}
          </div>
          <div id="rtRes" style="display:none">
${sec('rtWrap', 'Your rental property', tb('rtT', 'rtKey'))}
          </div>
          <div id="mkRes" style="display:none">
${sec('mkWrap', 'Your campaign', tb('mkT', 'mkKey'))}
          </div>
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="roCopyTxt">Copy result</button></div>
          <div id="roCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="roHow"></ol>
        </div>${embed}`;
  const row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
  const left = `
        <h2>How to use the ROI calculator</h2>
        <p>Type the amount you invested and what it is worth now. The calculator shows the ROI, the gain or loss and, if you type how long you held it, the annualized ROI. You can type the gain or the ROI instead of the final value, and if you leave out the amount invested, any two of the other three are enough.</p>
        <p>Under <strong>Go advanced</strong> you can use two dates instead of a length of time, subtract fees and tax or add income, add money along the way (weekly to yearly), find out what return you needed, and compare up to three investments on one chart. The <strong>Rental property</strong> and <strong>Marketing</strong> tabs work out the cap rate and cash-on-cash ROI of a rental and the ROI of a campaign.</p>

        <h2 id="roFormula">The ROI formula</h2>
        <div class="formula">
          ROI = (final value − amount invested) ÷ amount invested × 100
          <small>Annualized ROI = ((final value ÷ amount invested)^(1 ÷ years) − 1) × 100</small>
        </div>

        <h2 id="roExample">Worked example: $1,000 becomes $2,000 in 4 years</h2>
        <table class="dtable ro-ex-t">
          <thead><tr><th>Step</th><th>Amount</th></tr></thead>
          <tbody>
            ${row('Amount invested', m2(1000))}
            ${row('Final value', m2(2000))}
            ${row('Gain', m2(A.gain))}
            ${row('ROI', pf(A.pct))}
            ${row('Time', '4 years')}
            ${row('Annualized ROI', pf(AA))}
            ${row('Same ROI in 2 years', pf(E.ann(A.pct / 100, 2)) + ' a year')}
          </tbody>
        </table>
        <p>A loss works the same way: $1,000 that ends at $800 is an ROI of ${pf(LOSS.pct)}, or ${pf(LOSSA)} a year over 2 years.</p>

        <h2 id="roCompare">Comparing investments: use the annualized ROI</h2>
        <table class="dtable ro-ex-t">
          <thead><tr><th>Investment</th><th>ROI</th><th>Per year</th></tr></thead>
          <tbody>
            <tr><td>$1,000 to $1,150 in 1 year</td><td>${pf(F1.pct)}</td><td>${pf(F1a)}</td></tr>
            <tr><td>$600 to $800 in 3 years</td><td>${pf(F2.pct)}</td><td>${pf(F2a)}</td></tr>
          </tbody>
        </table>
        <p>The second investment has the bigger total ROI but the smaller yearly rate. The yearly rate is the fair comparison because it removes the effect of time.</p>

        <h2 id="roCosts">Fees, income, tax and added money</h2>
        <p>A simple ROI uses the amount you put in and the final value. Real investments also pay income, cost fees and are taxed. For $10,000 that grows to $13,000 with $200 of dividends, $150 of fees and 15% tax on the gain, the final value after costs and tax is ${m2(NET)}, an ROI of ${pf(SN.pct)} instead of 30.00%. Write down what you included: the Wikipedia article on ROI points out that the simple formula leaves that choice to the user.</p>
        <p>If you add money along the way, the total put in is the starting amount plus every payment. $1,000 plus $100 a month for 5 years that ends at $9,000 puts in ${m0(SADD.inv)}, an ROI of ${pf(SADD.pct)} and a yearly rate of ${pf(IR)}. To reach 10% a year on $10,000 over 5 years you would need to end with ${m2(TARGET)}.</p>`;
  const right = `
        <h2 id="roRent">Rental property ROI</h2>
        <p>Two measures are common. The <strong>cap rate</strong> is the net operating income (rent after vacancy and expenses, before any loan) divided by the price. <strong>Cash-on-cash ROI</strong> is the yearly cash flow after the loan payments divided by the cash you put in, which is the down payment (or the whole price) plus closing costs and repairs.</p>
        <table class="dtable ro-ex-t">
          <thead><tr><th>$250,000 property, $1,800 rent a month</th><th>Amount</th></tr></thead>
          <tbody>
            ${row('Rent a year after 5% empty', m0(RT.eff))}
            ${row('Expenses a year ($600 a month)', m0(7200))}
            ${row('Net operating income', m0(RT.noi))}
            ${row('Cap rate', pf(RT.cap))}
            ${row('Loan of $200,000 at 6.5% for 30 years', m0(RT.pay) + ' a month')}
            ${row('Cash flow after the loan', m0(RT.flow))}
            ${row('Cash you put in ($50,000 plus $8,000)', m0(RT.cashIn))}
            ${row('Cash-on-cash ROI', pf(RT.coc))}
          </tbody>
        </table>
        <p>Paid in cash the same property has a cash-on-cash ROI of ${pf(RC.coc)} on ${m0(RC.cashIn)}. The loan raises or lowers the return depending on whether the property earns more than the loan costs.</p>

        <h2 id="roMarketing">Marketing ROI</h2>
        <p>Marketing ROI is the profit a campaign made after its cost, divided by the cost. With $5,000 spent, $20,000 of revenue and a 40% margin the profit is ${m0(MK.profit)} and the ROI is ${pf(MK.roi)}. <strong>ROAS</strong>, revenue divided by spend, is ${g(MK.roas, 2)} for the same campaign: it ignores the margin, so a campaign can have a good ROAS and a poor ROI. The campaign breaks even at ${m0(MK.be)} of revenue.</p>

        <h2 id="roExcel">ROI in Excel and Google Sheets</h2>
        <div class="formula">
          =(B2-A2)/A2
          <small>A2 = amount invested, B2 = final value, format the cell as a percentage</small>
        </div>
        <div class="formula">
          =(B2/A2)^(1/C2)-1
          <small>C2 = years; =RRI(C2,A2,B2) returns the same yearly rate</small>
        </div>

        <h2 id="roLimits">What ROI does not tell you</h2>
        <p>ROI has no time in it, so always look at the annualized ROI too. It says nothing about risk, and it depends on what you count as cost and income. Two people can get different ROIs for the same investment. For money added or taken out at different dates use the yearly rate with payments, and for a long-term plan the <a href="/compound-interest-calculator/">compound interest calculator</a> shows how a return grows.</p>

        <h2>Related tools</h2>
        <p>To turn a percentage change into a value use the <a href="/percentage-change-calculator/">percentage change calculator</a>; for the margin on a sale the <a href="/profit-margin-calculator/">profit margin calculator</a>; for retirement savings the <a href="/roth-ira-calculator/">Roth IRA calculator</a>.</p>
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
    <span class="mbar-lab" id="roMLab">Return on investment</span>
    <div class="mbar-vals"><b id="roMVal">—</b></div>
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

    <h2 id="roFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/datepicker.min.js"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initRoiCalc();</script>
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
const prev = { slug: 'roth-ira-calculator', menu: 'Roth IRA', name: 'Roth IRA Calculator', llms: 'Roth IRA Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><rect x="6" y="6" width="5" height="21" rx="1" fill="#37503F"/><rect x="13.5" y="12" width="5" height="9" rx="1" fill="#B5761F"/><rect x="21" y="17" width="5" height="10" rx="1" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — your return on investment, annualized ROI, rental and marketing ROI</span></li>\n');
    return h;
  });
}
