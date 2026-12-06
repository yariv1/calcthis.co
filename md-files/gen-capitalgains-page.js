const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
/* Regenerates /capital-gains-tax-calculator/ and registers it under Money & Finance (sitemap, build.js PAGES, llms.txt, header/footer partials,
   homepage card + hasPart + about list, seo-meta-hand.json). Every number in the text comes from CalcThis.cgEngine (on CalcThis.itEngine).
   Run: node md-files/gen-capitalgains-page.js, then node build.js. */
const app = fs.readFileSync(ROOT + 'assets/app.js', 'utf8');
var CalcThis = {};
['ITAX-ENGINE', 'CG-ENGINE'].forEach((k) => eval(app.slice(app.indexOf('/* ' + k + ':START */'), app.indexOf('/* ' + k + ':END */'))));

const ASSETVER = fs.readFileSync(ROOT + '.assetver', 'utf8').trim();
const nl = (s) => s.replace(/\r\n/g, '\n');
const cal = nl(fs.readFileSync(ROOT + 'calorie-calculator/index.html', 'utf8'));
const hdr = cal.slice(cal.indexOf('<!--HEADER:START-->'), cal.indexOf('<!--HEADER:END-->') + '<!--HEADER:END-->'.length);
const ftr = cal.slice(cal.indexOf('<!--FOOTER:START-->'), cal.indexOf('<!--FOOTER:END-->') + '<!--FOOTER:END-->'.length);
const headTop = cal.slice(0, cal.indexOf('<script type="application/ld+json">'));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- worked examples, all from the engine ---------- */
const E = CalcThis.cgEngine, IT = CalcThis.itEngine;
const g = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const m0 = (x) => (Math.round(x) < 0 ? '−$' : '$') + g(Math.abs(Math.round(x)), 0);
const BASE = { year: 2026, status: 'single', income: 60000, adj: 0, otherST: 0, otherLT: 0, carryST: 0, carryLT: 0, sST: 0, sLT: 0, c28: 0, u25: 0, state: '', stRate: 0 };
const run = (o) => E.calc(Object.assign({}, BASE, o));
const LONG = run({ sLT: 15000 }), SHORT = run({ sST: 15000 });
const HIGH = run({ income: 300000, sLT: 100000 });
const LOSS = run({ sLT: -10000 });
const ZERO = run({ income: 20000, sLT: 15000 });
const HOMEH = E.home({ type: 'main', status: 'single', sale: 650000, sellCost: 39000, buy: 250000, buyCost: 0, imp: 40000, dep: 0, ownY: 12, useY: 12 });
const HOME = run({ income: 85000, sLT: HOMEH.taxable });
const HOMEJ = E.home({ type: 'main', status: 'mfj', sale: 1200000, sellCost: 72000, buy: 420000, buyCost: 0, imp: 80000, dep: 0, ownY: 15, useY: 15 });
const HOMEJR = run({ status: 'mfj', income: 150000, sLT: HOMEJ.taxable });
const RENTH = E.home({ type: 'rental', status: 'mfj', sale: 450000, sellCost: 27000, buy: 300000, buyCost: 0, imp: 0, dep: 80000, ownY: 8, useY: 0 });
const RENT = run({ status: 'mfj', income: 120000, sLT: RENTH.taxable, u25: RENTH.u25 });
const REDH = E.home({ type: 'main', status: 'single', sale: 500000, sellCost: 30000, buy: 200000, buyCost: 0, imp: 0, dep: 0, ownY: 1, useY: 1, why: true });
const rows2026 = ['single', 'mfj', 'hoh', 'mfs'].map((s) => { const c = IT.Y[2026].cg[IT.idx(s)], d = IT.Y[2025].cg[IT.idx(s)]; return [s, c, d]; });
const NAME = { single: 'Single', mfj: 'Married filing jointly (and surviving spouse)', hoh: 'Head of household', mfs: 'Married filing separately' };
const SRC = `<h2>Sources</h2>
        <ul>
          <li>IRS Topic no. 409, Capital gains and losses: short-term and long-term, the 0%, 15% and 20% rates, the 25% and 28% groups, the $3,000 loss limit and the carryover (read 2026-12-06).</li>
          <li>IRS Revenue Procedure 2025-32, section 3.03: the tax year 2026 zero-rate and 15%-rate amounts. The 2025 amounts are in IRS Topic no. 409 and the 2025 Schedule D Tax Worksheet (read 2026-12-06).</li>
          <li>IRS Topic no. 701, Sale of your home, and Publication 523 (2025): the $250,000 / $500,000 exclusion, the ownership, use and look-back tests, the reduced exclusion, depreciation and the nonqualified use rule (read 2026-12-06).</li>
          <li>IRS Topic no. 559, Net investment income tax: 3.8% over $200,000 single or head of household, $250,000 joint and $125,000 separate (read 2026-12-06).</li>
          <li>Instructions for Schedule D (2025), Schedule D Tax Worksheet: the layering of gains on top of income, used for the 25% and 28% groups (read 2026-12-06).</li>
          <li>The feature set was compared with the capital gains calculators of SmartAsset, TakeHomeTax, thecalcs.com and nationalmortgagecenter.com, opened on 2026-12-06. Calculator.net, Omnicalculator, NerdWallet and TurboTax did not have a page at the addresses tried; Bankrate asked for a bot check and was not read.</li>
        </ul>
        <p><small>An estimate for planning, not tax advice. The sale is added to your income as a whole year and the tax with and without it is compared. State tax is a built-in estimate from the state's 2026 rules, also used for 2025 (California from its own rules); it ignores the state's own deductions where they are not in the formula. It does not model wash sales, the net rental-period reduction of the home exclusion, installment sales, Section 1202 stock, AMT interplay with the 25% and 28% groups, or a state's separate tax on gains.</small></p>`;

const PG = {
  slug: 'capital-gains-tax-calculator', name: 'Capital Gains Tax Calculator', menu: 'Capital Gains Tax', body: 'p-bmr p-cc p-cg',
  title: 'Capital Gains Tax Calculator: Federal, State and Home Sale',
  desc: 'Capital gains tax calculator: tax on stocks, crypto or a home sale for 2025 and 2026, short or long-term, with NIIT, state tax and the home exclusion. Free.',
  h1: 'Capital Gains Tax Calculator', eyebrow: 'capital gains · short-term · long-term · home sale',
  lead: `Type your profit from selling stocks (or what you sold for and what you paid), and see the <strong>capital gains tax</strong> on it: stock bought for ${m0(10000)} and sold for ${m0(25000)} after more than a year, with ${m0(60000)} of other income, costs <strong>${m0(LONG.total)}</strong> in 2026; held a year or less, the same sale costs ${m0(SHORT.total)}. Add several sales, let losses offset gains, and switch to a home or rental property for the $250,000 / $500,000 home sale exclusion and depreciation.`,
  schema: 'Free capital gains tax calculator: federal tax on stocks, crypto, a home or a rental property for 2025 and 2026, short-term and long-term gains, several sales with losses, net investment income tax, state tax, the home sale exclusion and depreciation.',
  llms: 'Free capital gains tax calculator: federal and state tax on stocks, crypto, a home or rental property, short or long-term, with the home sale exclusion and the 3.8% investment income tax.',
  card: 'Tax on stocks, crypto or a home sale, short or long-term, with the home exclusion and state tax.',
  faqs: [
    ['How do I calculate capital gains tax?', 'Subtract what you paid (your basis) from what you sold for to get the gain. If you held the asset more than a year the gain is long-term and taxed at 0%, 15% or 20% depending on your taxable income; a year or less is short-term and taxed like ordinary income. A ' + m0(15000) + ' long-term gain on top of ' + m0(60000) + ' of other income (single, 2026) costs ' + m0(LONG.total) + '; the same gain held a year or less costs ' + m0(SHORT.total) + '.'],
    ['What are the capital gains tax rates for 2026?', 'Long-term gains are taxed at 0% up to a taxable income of ' + m0(IT.Y[2026].cg[0][0]) + ' for single filers (' + m0(IT.Y[2026].cg[1][0]) + ' married filing jointly, ' + m0(IT.Y[2026].cg[3][0]) + ' head of household), 15% up to ' + m0(IT.Y[2026].cg[0][1]) + ' (' + m0(IT.Y[2026].cg[1][1]) + ' joint, ' + m0(IT.Y[2026].cg[3][1]) + ' head of household) and 20% above that (IRS Revenue Procedure 2025-32). Short-term gains use the ordinary brackets of 10% to 37%.'],
    ['What is the difference between short-term and long-term capital gains?', 'Short-term means you held the asset one year or less; long-term means more than one year, counted from the day after you got it. Long-term gains get the lower 0% / 15% / 20% rates. On ' + m0(15000) + ' of gain with ' + m0(60000) + ' of other income, holding past a year lowers the tax from ' + m0(SHORT.total) + ' to ' + m0(LONG.total) + '. Type the day you bought it and the calculator shows the date it turns long-term.'],
    ['Do I pay capital gains tax when I sell my house?', 'Often not on a main home. If you owned it and lived in it for at least 2 of the last 5 years, you can exclude up to $250,000 of gain ($500,000 married filing jointly). A single owner who sells for ' + m0(650000) + ', paid ' + m0(250000) + ' and spent ' + m0(40000) + ' on improvements, with ' + m0(39000) + ' of selling costs, has a gain of ' + m0(HOMEH.gain) + ', excludes ' + m0(HOMEH.excl) + ' and pays ' + m0(HOME.total) + ' on the remaining ' + m0(HOMEH.taxable) + ' (with ' + m0(85000) + ' of other income).'],
    ['What if I do not meet the 2-year test for my home?', 'If you moved because of a job change, health or an unforeseen event, you may still exclude part of the gain: the shorter of the time you owned it and the time you lived there, divided by 24 months, times $250,000 ($500,000 joint). With 12 months of both, the exclusion is ' + m0(REDH.limit) + '. Without a qualifying reason there is no exclusion.'],
    ['How are rental property and depreciation taxed when I sell?', 'The whole gain is taxable, with no home sale exclusion. The part of the gain that comes from depreciation you claimed ("unrecaptured section 1250 gain") is taxed at up to 25%, and the rest at 0%, 15% or 20%. A married couple selling a rental for ' + m0(450000) + ' after 8 years, with ' + m0(80000) + ' of depreciation and ' + m0(120000) + ' of other income, pays about ' + m0(RENT.total) + '.'],
    ['What is the 3.8% net investment income tax?', 'A 3.8% tax on the smaller of your net investment income (which includes capital gains) or the amount your modified adjusted gross income is over ' + m0(200000) + ' single / head of household, ' + m0(250000) + ' joint or ' + m0(125000) + ' separate. These limits are not adjusted for inflation. A ' + m0(100000) + ' gain on top of ' + m0(300000) + ' of income (single) adds ' + m0(HIGH.niit) + ' of this tax to ' + m0(HIGH.fed) + ' of income tax.'],
    ['What happens if I sell at a loss?', 'Capital losses first offset capital gains. If losses are larger than gains, up to $3,000 ($1,500 married filing separately) lowers your other income, and the rest carries forward to later years. A ' + m0(10000) + ' net loss saves ' + m0(-LOSS.total) + ' at a 12% bracket this year and carries ' + m0(LOSS.carryNext) + ' to next year. Losses on a personal home or car are not deductible.'],
    ['How much is capital gains tax in California?', 'California taxes capital gains as ordinary income at 1% to 12.3% (plus 1% over $1 million), on top of federal tax, with no lower rate for long-term gains. Pick California in the state box to add it, worked out from the Franchise Tax Board rules.'],
    ['How can I lower my capital gains tax?', 'Common ways are holding an asset more than a year, selling losing assets to offset gains, spreading sales across years to use the 0% band (' + m0(ZERO.c[0]) + ' of taxable income for a single filer in 2026), and using the home sale exclusion. With ' + m0(20000) + ' of other income, a ' + m0(15000) + ' long-term gain costs ' + m0(ZERO.total) + '. The calculator shows how much room you have at 0% and what the next ' + m0(1000) + ' of gain would cost. This is general information, not tax advice.']
  ],
  pills: [['/income-tax-calculator/', 'Income Tax Calculator', '<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/>'], ['/roi-calculator/', 'ROI Calculator', '<path d="M4 6h16v12H4zM4 10h16"/>'], ['/self-employment-tax-calculator/', 'Self-Employment Tax Calculator', '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2"/>'], ['/mortgage-calculator/', 'Mortgage Calculator', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>']]
};

const tfld = (id, label, unit, ph, note, mode) => `<div class="fld"><label class="lab" for="${id}">${label}${unit ? ' <span class="unit">' + unit + '</span>' : ''}</label><div class="inp"><input id="${id}" type="text" inputmode="${mode || 'decimal'}" autocomplete="off" placeholder="${ph}"></div></div>${note ? `<p class="av-note" id="${note}" style="display:none"></p>` : ''}`;
const note = (id) => `<p class="av-note" id="${id}" style="display:none"></p>`;
const mkSeg = (id, label, opts, def) => `<div class="fld"><span class="lab">${label}</span><div class="seg cc-seg" id="${id}" role="group" aria-label="${label}">${opts.map((o) => `<button type="button" data-v="${o[0]}"${String(o[0]) === String(def) ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`;
const csel = (id, label, opts) => `<div class="fld"><span class="lab">${label}</span><div class="csel" id="${id}" data-value="${opts[0][0]}"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}"><span class="csel-val">${opts[0][1]}</span>${chev}</button><div class="csel-panel" role="listbox">${opts.map((o, i) => `<button type="button" class="csel-opt${i ? '' : ' on'}" role="option" aria-selected="${i ? 'false' : 'true'}" data-value="${o[0]}">${o[1]}</button>`).join('')}</div></div></div>`;
const ta = (hid, inId, list, label, ph) => `<div class="fld"><span class="lab">${label}</span><div class="st-ta"><div class="inp"><input id="${inId}" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${list}" aria-label="${label}" placeholder="${ph}"><input id="${hid}" type="hidden" value=""></div><div class="st-ta-list" id="${list}" role="listbox" style="display:none"></div></div></div>`;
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
        <h2 class="card-h2">Your sale</h2>
        ${mkSeg('cgMode', 'What did you sell?', [['inv', 'Stocks, crypto, funds'], ['home', 'A home or property']], 'inv')}
        ${mkSeg('cgYear', 'Tax year of the sale', [['2026', '2026'], ['2025', '2025']], '2026')}
        <div id="cgInvW">
          ${mkSeg('cgWay', 'How do you want to enter it?', [['profit', 'My total profit'], ['lots', 'Sale by sale']], 'profit')}
          <div id="cgProfW">
            ${tfld('cgQS', 'Profit or loss on what you held a year or less', '$', 'e.g. 4,000', 'cgQSNote')}
            ${tfld('cgQL', 'Profit or loss on what you held more than a year', '$', 'e.g. 12,000', 'cgQLNote')}
          </div>
          <div id="cgLotsW" style="display:none">
            <div id="cgLots"></div>
            <div class="cg-add"><button class="linkbtn" id="cgAddLot" type="button">+ Add another sale</button></div>
          </div>
        </div>
        <div id="cgHomeW" style="display:none">
          ${csel('cgPType', 'What kind of property?', [['main', 'My main home'], ['second', 'A second or vacation home'], ['rental', 'A rental or investment property']])}
          ${tfld('cgSale', 'What it sold for', '$', 'e.g. 650,000', 'cgSaleNote')}
          ${tfld('cgSellC', 'Selling costs', '$', 'e.g. 39,000', 'cgSellCNote')}
          ${tfld('cgBuy', 'What you paid for it', '$', 'e.g. 250,000', 'cgBuyNote')}
          ${tfld('cgBuyC', 'Closing costs when you bought it', '$', 'e.g. 5,000', 'cgBuyCNote')}
          ${tfld('cgImp', 'Improvements you made', '$', 'e.g. 40,000', 'cgImpNote')}
          <div id="cgDepW" style="display:none">${tfld('cgDep', 'Depreciation you claimed', '$', 'e.g. 30,000', 'cgDepNote')}</div>
          <div id="cgLandW" style="display:none">${tfld('cgLand', 'Value of the land', '$', 'e.g. 60,000', 'cgLandNote')}</div>
          ${tfld('cgMort', 'Mortgage paid off at closing', '$', 'e.g. 200,000', 'cgMortNote')}
          ${tfld('cgOwn', 'How long you owned it', 'years', 'e.g. 12', 'cgOwnNote')}
          <div id="cgUseW">${tfld('cgUse', 'How long it was your main home in the last 5 years', 'years', 'e.g. 5', 'cgUseNote')}</div>
          <div id="cgLookW">${mkSeg('cgLook', 'Did you use the home sale exclusion on another home in the last 2 years?', [['no', 'No'], ['yes', 'Yes']], 'no')}${note('cgLookNote')}</div>
          <div id="cgBothW" style="display:none">${mkSeg('cgBoth', 'Did you both live there for 2 of the last 5 years?', [['yes', 'Yes'], ['no', 'No']], 'yes')}${note('cgBothNote')}</div>
          <div id="cgWhyW" style="display:none">${mkSeg('cgWhy', 'Did you move for work, health or an unforeseen event?', [['no', 'No'], ['yes', 'Yes']], 'no')}${note('cgWhyNote')}</div>
        </div>
        <div class="res-hint" id="cgHint" style="display:none;text-align:left;margin:4px 0 8px"></div>
        <div class="proj-sep"></div>
        ${csel('cgStatus', 'Filing status', [['single', 'Single'], ['mfj', 'Married filing jointly'], ['hoh', 'Head of household'], ['mfs', 'Married filing separately'], ['qss', 'Surviving spouse']])}
        ${tfld('cgInc', 'Your other income this year (job, business: not this sale)', '$', 'e.g. 60,000', 'cgIncNote')}
        ${ta('cgState', 'cgStateIn', 'cgStateList', 'State', 'Type your state')}
        ${note('cgStNote')}
        <div id="cgStRateW" style="display:none">${tfld('cgStRate', 'Your state tax rate', '%', 'e.g. 5', 'cgStRateNote')}</div>
        <div id="cgAdv" style="display:none">
          <div class="proj-sep"></div>
          ${tfld('cgAdj', 'Deductions: 401(k), IRA, itemized above standard', '$', 'e.g. 5,000', 'cgAdjNote')}
          ${tfld('cgOST', 'Other short-term gains or losses this year', '$', 'e.g. 2,000', 'cgOSTNote')}
          ${tfld('cgOLT', 'Other long-term gains or losses this year', '$', 'e.g. 3,000', 'cgOLTNote')}
          ${tfld('cgCST', 'Short-term loss carried over from earlier years', '$', 'e.g. 1,500', 'cgCSTNote')}
          ${tfld('cgCLT', 'Long-term loss carried over from earlier years', '$', 'e.g. 4,000', 'cgCLTNote')}
          ${tfld('cgAge', 'Your age', 'years', 'e.g. 40', 'cgAgeNote')}
          <div id="cgSpAgeW" style="display:none">${tfld('cgSpAge', 'Your spouse’s age', 'years', 'e.g. 40', 'cgSpAgeNote')}</div>
        </div>
        <div class="add-row split" style="margin-top:16px">
          <button class="linkbtn" id="cgClear" type="button">Clear fields</button>
          <button class="advbtn" id="cgAdvBtn" type="button">
            <span id="cgAdvBtnLab">Go advanced</span>
            ${chev}
          </button>
        </div>
        <p class="cg-ex"><button class="linkbtn" id="cgEx" type="button">See an example</button></p>`;
  const empty = 'Type your profit from the stocks you sold in one of the two boxes to see the tax.';
  const result = `
        <div class="bf-res">
          <div class="res-lab" id="cgLab">Tax on this income</div>
          <div class="res-big"><span id="cgBig">—</span></div>
          <div class="res-sub" id="cgSub">${empty}</div>
        </div>
        <div id="cgBody" style="display:none">
          <p class="res-tip adv-tip" id="cgTip"></p>
${sec('cgStackWrap', 'Where each dollar of the gain is taxed', '            <div id="cgStack"></div>\n            <p class="cb-note" id="cgStackKey"></p>')}
${sec('cgWaitWrap', 'Sell now or hold past a year?', '            <div id="cgWait"></div>\n            <p class="cb-note" id="cgWaitNote"></p>')}
${sec('cgTakeWrap', 'What would it take', '            <ul class="cg-take" id="cgTake"></ul>')}
${sec('cgNumWrap', 'Your numbers', tb('cgNumT'))}
${sec('cgHomeWrap', 'How the gain was worked out', tb('cgHomeT', 'cgHomeKey'))}
${sec('cgLayerWrap', 'The tax layer by layer', tb('cgLayerT', 'cgLayerKey'))}
          <div class="cc-tools"><button class="linkbtn" type="button" data-copy="cgCopyTxt">Copy result</button></div>
          <div id="cgCopyTxt" style="display:none;white-space:pre-line"></div>
          <p class="bm-h">How it is worked out</p>
          <ol class="cc-steps" id="cgHow"></ol>
        </div>`;
  const row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
  const rateRows = (y) => rows2026.map((r) => row(NAME[r[0]], m0(y === 2026 ? r[1][0] : r[2][0]) + ' / ' + m0(y === 2026 ? r[1][1] : r[2][1]))).join('\n            ');
  const left = `
        <h2>How to use the capital gains tax calculator</h2>
        <p>Pick what you sold. For stocks, crypto or funds, type what each sale <strong>sold for</strong> and what you <strong>paid</strong>, and say whether you held it more than a year. Add your other income for the year and your filing status, and optionally a state. The calculator adds the gain to your income, works out the whole year's tax with and without the sale, and shows the difference: federal tax, the 3.8% net investment income tax and the state estimate.</p>
        <p>For a house or rental, switch to <strong>A home or property</strong> and type the sale price, selling costs, what you paid, improvements and how long you owned it and lived there. Under <strong>Go advanced</strong> you can add other gains and losses, losses carried over from earlier years, deductions and your age.</p>

        <h2 id="cgRates">Long-term capital gains tax rates</h2>
        <table class="dtable cg-ex-t">
          <thead><tr><th>Filing status</th><th>2026: 0% up to / 15% up to</th></tr></thead>
          <tbody>
            ${rateRows(2026)}
          </tbody>
        </table>
        <table class="dtable cg-ex-t" style="margin-top:14px">
          <thead><tr><th>Filing status</th><th>2025: 0% up to / 15% up to</th></tr></thead>
          <tbody>
            ${rateRows(2025)}
          </tbody>
        </table>
        <p>The amounts are taxable income (after the standard deduction), and the gain is stacked on top of your other income: a large gain can fall partly in the 0% band, partly at 15% and partly at 20%. Short-term gains use the ordinary brackets of 10% to 37%. The 2026 figures come from IRS Revenue Procedure 2025-32.</p>

        <h2 id="cgExample">Worked examples (single, 2026)</h2>
        <table class="dtable cg-ex-t">
          <thead><tr><th>Case</th><th>Tax on the sale</th></tr></thead>
          <tbody>
            ${row(m0(15000) + ' long-term gain, ' + m0(60000) + ' other income', m0(LONG.total))}
            ${row('The same gain held a year or less', m0(SHORT.total))}
            ${row(m0(15000) + ' long-term gain, ' + m0(20000) + ' other income (inside the 0% band)', m0(ZERO.total))}
            ${row(m0(100000) + ' long-term gain, ' + m0(300000) + ' other income (includes ' + m0(HIGH.niit) + ' investment income tax)', m0(HIGH.total))}
            ${row(m0(10000) + ' net loss, ' + m0(60000) + ' other income', '−' + m0(-LOSS.total).replace('−', '') + ' (a saving), ' + m0(LOSS.carryNext) + ' carried over')}
          </tbody>
        </table>
        <p>The first row is stock bought for ${m0(10000)} and sold for ${m0(25000)}. With ${m0(60000)} of other income and the ${m0(16100)} standard deduction, your taxable income is ${m0(LONG.T0)}; the first ${m0(LONG.c[0] - LONG.T0)} of the gain falls in the 0% band and the rest is taxed at 15%.</p>`;
  const right = `
        <h2 id="cgHome">Selling your home</h2>
        <p>If you owned and lived in your main home for at least 2 of the last 5 years, you can exclude up to <strong>$250,000</strong> of gain, or <strong>$500,000</strong> if you file jointly and both of you meet the use test, as long as you did not use the exclusion on another home sale in the last 2 years. A single owner who sells for ${m0(650000)} after paying ${m0(250000)}, spending ${m0(40000)} on improvements and ${m0(39000)} on selling costs has a gain of ${m0(HOMEH.gain)}, excludes ${m0(HOMEH.excl)} and pays ${m0(HOME.total)} on the remaining ${m0(HOMEH.taxable)} with ${m0(85000)} of other income.</p>
        <p>A married couple selling for ${m0(1200000)} after paying ${m0(420000)} and adding ${m0(80000)} of improvements has a gain of ${m0(HOMEJ.gain)}, excludes ${m0(HOMEJ.excl)} and pays ${m0(HOMEJR.total)} on ${m0(HOMEJ.taxable)}. If you fall short of 2 years because of a job change, health or an unforeseen event, a reduced exclusion applies: the shorter of the time owned and lived there, divided by 24 months, times the limit. Depreciation from a home office or rental use cannot be excluded.</p>

        <h2 id="cgRental">Rental property and depreciation</h2>
        <p>A rental or second home gets no home sale exclusion. The part of the gain that comes from depreciation you claimed is taxed at up to 25%, and the rest of a long-term gain at 0%, 15% or 20%. A married couple selling a rental for ${m0(450000)} after 8 years with ${m0(80000)} of depreciation and ${m0(120000)} of other income has a taxable gain of ${m0(RENTH.taxable)} and pays about ${m0(RENT.total)}. A loss on a rental is generally an ordinary loss, which this page does not work out.</p>

        <h2 id="cgNiit">The 3.8% net investment income tax</h2>
        <p>Capital gains count as investment income for the 3.8% tax, which applies to the smaller of your net investment income or the amount your income is over ${m0(200000)} (single or head of household), ${m0(250000)} (joint) or ${m0(125000)} (separate). These limits are not adjusted for inflation. The tax on the excluded part of a home sale is zero. The calculator shows how far you are from the limit.</p>

        <h2 id="cgLosses">Capital losses</h2>
        <p>Losses offset gains of the same kind first, then the other kind. A net loss can lower your other income by up to $3,000 ($1,500 if married filing separately) each year, and the rest carries forward. Type a loss as a sale where you paid more than it sold for, or carry-over amounts under Go advanced.</p>

        <h2 id="cgStates">State capital gains tax</h2>
        <p>Most states tax capital gains as ordinary income. California adds 1% to 12.3% with no lower rate for long-term gains. Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Wyoming and Washington have no tax on wages or gains (Washington has a separate tax on large long-term gains that is not included here). The calculator works out California from its own rules and estimates every other state for you, for 2025 and 2026: states with a paycheck formula use it, and the rest use their published income tax brackets (Tax Foundation, 2026 rates as of January 1, 2026). You never need to know your state rate; under Go advanced you can type your own rate if you do.</p>

        <h2>Related tools</h2>
        <p>For your whole tax bill use the <a href="/income-tax-calculator/">income tax calculator</a>; for the return on an investment the <a href="/roi-calculator/">ROI calculator</a>; for a house payment the <a href="/mortgage-calculator/">mortgage calculator</a>.</p>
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
    <span class="mbar-lab" id="cgMLab">Tax on this income</span>
    <div class="mbar-vals"><b id="cgMVal">—</b></div>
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

    <h2 id="cgFaq" style="margin-top:36px">Common questions</h2>
${PG.faqs.map((q) => `    <details class="faq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('\n')}
  </section>

${ftr}

</div>

<script src="/assets/datepicker.min.js"></script>
<script src="/assets/app.js?v=${ASSETVER}"></script>
<script>CalcThis.initCgCalc();</script>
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
const prev = { slug: 'future-value-calculator', menu: 'Future Value', name: 'Future Value Calculator', llms: 'Future Value Calculator' };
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
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M5 27h22" stroke="#37503F" stroke-width="2" stroke-linecap="round"/><rect x="6" y="14" width="5" height="13" rx="1" fill="#37503F"/><rect x="13.5" y="8" width="5" height="19" rx="1" fill="#B5761F"/><rect x="21" y="4" width="5" height="23" rx="1" fill="#8F5C13"/></svg>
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
    if (!h.includes(li)) h = h.replace(new RegExp('(          <li><a href="' + ps2.replace(/\//g, '\\/') + '">[^<]*</a><span>[^\\n]*\\n)'), (mm) => mm + '          <li><a href="' + slug + '">' + PG.menu + '</a><span> — the tax on selling stocks, crypto or a home, short or long-term</span></li>\n');
    return h;
  });
}
