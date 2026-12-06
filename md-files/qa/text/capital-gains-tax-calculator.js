/* FINAL GATE script for capital-gains-tax-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked-example table, home and rental sections, FAQ) re-derived by DRIVING THE TOOL and found in the page text.
   extremes:   closed forms typed here (no engine code reused): inside the 0% band, band edge, zero income, loss limit, NIIT edge, 2025 table, exclusion edge, huge values.
   visual:     stacked income bar widths and tick, legend, compare bars, tables, sticky bar, text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const fmt = (x) => (Math.round(x) < 0 ? '−$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-US');
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("cgBig"),sub:g("cgSub"),tip:g("cgTip"),hint:g("cgHint"),mval:g("cgMVal"),lab:g("cgLab"),num:rows("cgNumT"),home:rows("cgHomeT"),lay:rows("cgLayerT"),take:g("cgTake"),body:document.getElementById("cgBody").style.display!=="none"}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const PAGE = async () => ctx.eval('document.querySelector("section.content").innerText.replace(/\\s+/g," ")');
  const cell = (rows, label) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[1] : ''; };
  const S = (id, v) => '__qa.set("' + id + '","' + v + '")', G = (id, v) => '__qa.seg("' + id + '","' + v + '")';
  const inv = async (o) => {
    await ctx.fill();
    const js = [G('cgMode', 'inv'), G('cgYear', String(o.y || 2026)), S('cgStatus', o.st || 'single'), S('cgInc', o.W === undefined ? '' : o.W), G('cgH1', o.h || 'long'), S('cgS1', o.s), S('cgP1', o.p === undefined ? 0 : o.p)];
    if (o.state) js.push(S('cgState', o.state));
    if (o.extra) { js.push('(function(){var a=document.getElementById("cgAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'); Object.keys(o.extra).forEach((k) => js.push(S(k, o.extra[k]))); }
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const home = async (o) => {
    await ctx.fill();
    const js = [G('cgMode', 'home'), S('cgStatus', o.st || 'single'), S('cgInc', o.W), S('cgPType', o.type || 'main'), S('cgSale', o.sale), S('cgSellC', o.sell || 0), S('cgBuy', o.buy), S('cgImp', o.imp || 0), S('cgOwn', o.own)];
    if ((o.type || 'main') === 'rental') js.push(S('cgDep', o.dep || 0)); else js.push(S('cgUse', o.use === undefined ? o.own : o.use));
    if (o.why) js.push(G('cgWhy', 'yes'));
    if (o.both === 'no') js.push(G('cgBoth', 'no'));
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };

  /* ---------- textVsTool ---------- */
  const text = await PAGE();
  const A = await inv({ W: 60000, s: 25000, p: 10000 }), B = await inv({ W: 60000, s: 25000, p: 10000, h: 'short' });
  ok('textVsTool', text.indexOf(fmt(money(A.big))) >= 0, 'lead/table show the long-term tax the tool gives: ' + A.big);
  ok('textVsTool', text.indexOf(fmt(money(B.big))) >= 0, 'lead/table show the short-term tax the tool gives: ' + B.big);
  const lead = await ctx.eval('document.querySelector(".hero p").innerText.replace(/\\s+/g," ")');
  ok('textVsTool', lead.indexOf(fmt(money(A.big))) >= 0 && lead.indexOf(fmt(money(B.big))) >= 0, 'lead sentence carries both figures');
  const Z = await inv({ W: 20000, s: 25000, p: 10000 }); ok('textVsTool', text.indexOf(fmt(money(Z.big))) >= 0, 'inside-the-0%-band example ' + Z.big);
  const H = await inv({ W: 300000, s: 100000, p: 0 }); ok('textVsTool', text.indexOf(fmt(money(H.big))) >= 0, 'high-income example total ' + H.big); ok('textVsTool', text.indexOf(fmt(money(cell(H.num, 'Net investment income tax')))) >= 0, 'NIIT figure in the text ' + cell(H.num, 'Net investment income tax'));
  const L = await inv({ W: 60000, s: 5000, p: 15000 }); ok('textVsTool', text.indexOf(fmt(-money(L.big))) >= 0, 'loss example saving ' + L.big + ' (' + L.lab + ')'); ok('textVsTool', /carries \$7,000|\$7,000 carries|\$7,000/.test(L.tip + text), 'loss carryover 7,000 in tip or text: ' + L.tip);
  const h1 = await home({ W: 85000, sale: 650000, sell: 39000, buy: 250000, imp: 40000, own: 12 });
  ok('textVsTool', text.indexOf(fmt(money(h1.big))) >= 0, 'home sale tax in the text ' + h1.big); ok('textVsTool', text.indexOf(fmt(money(cell(h1.home, 'Gain')))) >= 0, 'home gain in the text ' + cell(h1.home, 'Gain')); ok('textVsTool', text.indexOf(fmt(money(cell(h1.home, 'Taxable gain')))) >= 0, 'home taxable gain in the text ' + cell(h1.home, 'Taxable gain'));
  const h2 = await home({ st: 'mfj', W: 150000, sale: 1200000, sell: 72000, buy: 420000, imp: 80000, own: 15 });
  ok('textVsTool', text.indexOf(fmt(money(h2.big))) >= 0, 'joint home sale tax in the text ' + h2.big); ok('textVsTool', text.indexOf(fmt(money(cell(h2.home, 'Gain')))) >= 0, 'joint home gain ' + cell(h2.home, 'Gain'));
  const r1 = await home({ st: 'mfj', W: 120000, type: 'rental', sale: 450000, sell: 27000, buy: 300000, dep: 80000, own: 8 });
  ok('textVsTool', text.indexOf(fmt(money(r1.big))) >= 0, 'rental tax in the text ' + r1.big); ok('textVsTool', text.indexOf(fmt(money(cell(r1.home, 'Taxable gain')) || money(cell(r1.num, 'Gain')))) >= 0, 'rental gain in the text');
  const red = await home({ W: 60000, sale: 500000, sell: 30000, buy: 200000, own: 1, use: 1, why: true }); ok('textVsTool', /\$125,000/.test(text) && /\$125,000/.test(JSON.stringify(red.home) + red.sub + red.tip), 'reduced exclusion 12/24 x 250,000 = 125,000 in text and tool: ' + JSON.stringify(red.home).slice(0, 300));
  const T26 = await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll(".cg-ex-t")[0].querySelectorAll("tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})}))');
  ok('textVsTool', JSON.parse(T26)[0][1] === '$49,450 / $545,500', '2026 single rate row as in Rev. Proc. 2025-32: ' + JSON.parse(T26)[0][1]); ok('textVsTool', JSON.parse(T26)[1][1] === '$98,900 / $613,700', '2026 joint rate row: ' + JSON.parse(T26)[1][1]);
  const T25 = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll(".cg-ex-t")[1].querySelectorAll("tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})}))')); ok('textVsTool', T25[0][1] === '$48,350 / $533,400' && T25[3][1] === '$48,350 / $300,000', '2025 rows as IRS Topic 409: ' + JSON.stringify(T25.map((r) => r[1])));

  /* ---------- extremes (closed forms typed by hand) ---------- */
  let e = await inv({ W: 0, s: 40000, p: 0 }); near('extremes', money(e.big), 0, 0.51, 'no other income, 40,000 gain: all inside the standard deduction and the 0% band');
  e = await inv({ W: 0, s: 100000, p: 0 }); near('extremes', money(e.big), 0.15 * (100000 - 16100 - 49450), 1.01, 'no income, 100,000 gain: 15% of the part over the 0% band (single 2026)');
  e = await inv({ W: 60000, s: 5550, p: 0 }); near('extremes', money(e.big), 0, 0.51, 'gain ends exactly at the top of the 0% band');
  e = await inv({ W: 60000, s: 5651, p: 0 }); near('extremes', money(e.big), 15.0, 0.51, '101 dollars over the band edge are taxed at 15%');
  e = await inv({ W: 0, s: 1000, p: 0, h: 'short' }); near('extremes', money(e.big), 0, 0.51, 'short-term 1,000 on no income falls in the standard deduction');
  e = await inv({ st: 'mfj', W: 100000, s: 100000, p: 0 }); near('extremes', money(e.big), 0.15 * (100000 + 100000 - 32200 - 98900), 1.01, 'joint 2026: 100,000 on 100,000 income');
  e = await inv({ st: 'mfs', W: 60000, s: 0, p: 10000 }); near('extremes', money(e.big), 0.12 * 1500, 1.01, 'married separately loss limit 1,500 saves 12% of it (headline shows the saving as a positive amount)'); ok('extremes', e.lab === 'Tax saved by this sale', 'saving is labelled: ' + e.lab);
  e = await inv({ W: 60000, s: 0, p: 10000 }); near('extremes', money(e.big), 0.12 * 3000, 1.01, 'single loss limit 3,000 saves 360');
  e = await inv({ W: 190000, s: 20000, p: 0 }); near('extremes', money(cell(e.num, 'Net investment income tax')), 0.038 * 10000, 1.01, 'NIIT only on the part of income over 200,000');
  for (const [nm, y, tax] of [['DE', 2025, 0.066], ['ID', 2026, 0.053], ['DC', 2025, 0.085], ['ME', 2026, 0.0715]]) {
    e = await inv({ y: y, W: 80000, s: 50000, p: 10000, state: nm }); const e0 = await inv({ y: y, W: 80000, s: 50000, p: 10000 });
    near('extremes', money(e.big) - money(e0.big), 40000 * tax, 1.01, nm + ' ' + y + ': built-in bracket estimate adds ' + (tax * 100) + '% of the 40,000 gain, no rate typed'); ok('extremes', e.hint === '', nm + ' no hint asked for a rate: ' + e.hint);
  }
  const ordTaxX = (g) => 0.12 * g;
  const prof = async (o) => { await ctx.fill(); await ctx.eval([G('cgMode', 'inv'), G('cgWay', 'profit'), G('cgYear', String(o.y || 2026)), S('cgStatus', o.st || 'single'), S('cgInc', o.W), S('cgQS', o.qs === undefined ? '' : o.qs), S('cgQL', o.ql === undefined ? '' : o.ql)].join(';') + ';1'); runs++; return read(); };
  e = await prof({ W: 60000, ql: 15000 }); near('extremes', money(e.big), 1417.5, 1.01, 'profit mode: 15,000 long-term at 60,000 income equals the sale-by-sale 1,418 of the lead'); ok('extremes', text.indexOf(fmt(money(e.big))) >= 0, 'profit-mode figure is in the text'); ok('extremes', !cell(e.num, 'Sold for'), 'profit mode has no Sold for row');
  e = await prof({ W: 60000, qs: 15000 }); near('extremes', money(e.big), money(B.big), 1.01, 'profit mode short-term 15,000 equals the short-term figure of the lead');
  e = await prof({ W: 60000, qs: -4000 }); near('extremes', money(e.big), 0.12 * 3000, 1.01, 'profit mode: a 4,000 short-term loss saves 12% of the 3,000 limit'); ok('extremes', e.lab === 'Tax saved by this sale', 'profit-mode loss label ' + e.lab);
  e = await prof({ W: 60000 }); ok('extremes', e.big === '—' && /profit/i.test(e.sub), 'profit mode empty says what to type: ' + e.sub);
  e = await prof({ W: 60000, qs: 3000, ql: 12000 }); near('extremes', money(e.big), ordTaxX(3000) + 0.15 * 12000 - 0, 400, 'profit mode two boxes: 12% on the 3,000 short-term plus about 15% on the 12,000 long-term');
  e = await inv({ y: 2025, W: 60000, s: 15000, p: 0 }); near('extremes', money(e.big), 0.15 * (60000 + 15000 - 15750 - 48350), 1.01, '2025 table: 0% to 48,350');
  e = await home({ W: 60000, sale: 400000, buy: 150000, own: 10 }); ok('extremes', /\$0|no tax/i.test(e.big + e.sub), 'gain exactly 250,000 on a main home leaves nothing taxable: ' + e.big + ' | ' + e.sub);
  e = await home({ W: 60000, sale: 400001, buy: 150000, own: 10 }); ok('extremes', e.body && money(cell(e.home, 'Taxable gain')) === 1, 'one dollar over the exclusion is taxable: ' + cell(e.home, 'Taxable gain'));
  e = await home({ W: 60000, sale: 500000, buy: 150000, own: 10, use: 1 }); ok('extremes', e.body && money(cell(e.home, 'Exclusion allowed')) === 0, 'one year of use gives no exclusion: ' + cell(e.home, 'Exclusion allowed'));
  e = await home({ st: 'mfj', W: 60000, sale: 900000, buy: 150000, own: 10 }); ok('extremes', e.body && money(cell(e.home, 'Excluded from tax')) === -500000, 'joint filers both living there exclude 500,000: ' + cell(e.home, 'Excluded from tax'));
  e = await inv({ W: 60000, s: 999999999999, p: 0 }); ok('extremes', !/NaN|undefined|Infinity/.test(JSON.stringify(e)), 'a trillion-dollar sale stays readable: ' + e.big);
  e = await inv({ W: 60000, s: 25000, p: 10000, h: 'short' }); near('extremes', money(e.big), 0.12 * Math.max(0, 50400 - 43900) + 0.22 * (43900 + 15000 - 50400 > 0 ? 8500 : 0) - 0, 1.01, 'short-term 15,000: 6,500 at 12% plus 8,500 at 22%');

  e = await home({ st: 'mfj', W: 120000, type: 'rental', sale: 600000, sell: 18000, buy: 300000, own: 8 }); await ctx.eval('__qa.set("cgDep","");__qa.set("cgLand","60000")'); e = await read(); near('extremes', money(cell(e.home, 'Gain')), 600000 - 18000 - (300000 - Math.round(240000 / 27.5 * 8)), 1.01, 'land value 60,000 estimates 69,818 of depreciation (27.5 years x 8) and lowers the basis');
  /* ---------- visual ---------- */
  const st = await inv({ W: 60000, s: 25000, p: 10000 });
  const bar = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=[].map.call(document.querySelectorAll("#cgStack .cg-seg"),function(x){return {cls:x.className,w:parseFloat(x.style.width),l:parseFloat(x.style.left)}});var t=document.querySelector("#cgStack .cg-tick");return {s:s,tick:t?parseFloat(t.style.left):null,legend:document.querySelectorAll("#cgStack .cg-bar-k span").length,ww:document.getElementById("cgStack").getBoundingClientRect().width,cw:document.getElementById("cgBody").getBoundingClientRect().width}})())'));
  ok('visual', bar.s.length === 3, 'bar has other income, 0% gain and 15% gain segments: ' + bar.s.length);
  ok('visual', bar.legend === 4, 'legend has 3 colours + the tick: ' + bar.legend);
  ok('visual', bar.ww <= bar.cw + 1, 'bar fits its column');
  near('visual', bar.s[1].w / bar.s[0].w, 5550 / 43900, 0.002, '0% segment width against other income width');
  near('visual', bar.s[2].w / bar.s[1].w, 9450 / 5550, 0.01, '15% segment against 0% segment');
  near('visual', bar.s[1].l, bar.s[0].l + bar.s[0].w, 0.02, 'segments touch');
  near('visual', bar.tick / bar.s[0].w, 49450 / 43900, 0.002, 'tick sits at 49,450 on the same scale');
  const cr = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cgNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, cr) - Math.min.apply(null, cr) <= 1, 'number column right-aligned');
  near('visual', money(st.mval), money(st.big), 0.0051, 'sticky bar equals the headline');
  const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cgBody td,#cgBody th,#cgBody li,#cgBody p"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 12, 'result text renders at >= 12px: ' + fs);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const sh = await inv({ W: 60000, s: 25000, p: 10000, h: 'short' });
  const cmp = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cgWait .cg-cmp-r"),function(r){return {w:parseFloat(r.querySelector("i").style.width),v:r.querySelector(".cg-cmp-v").textContent}}))'));
  ok('visual', cmp.length === 2, 'compare block has two rows: ' + cmp.length); near('visual', cmp[0].w, 100, 0.01, 'the larger tax fills the bar'); near('visual', cmp[1].w, 100 * money(cmp[1].v) / money(cmp[0].v), 0.2, 'second bar is the ratio of the two taxes'); near('visual', money(cmp[0].v), money(sh.big), 0.51, 'sell-now row equals the headline');
  const lot = await inv({ W: 60000, s: 25000, p: 10000 }); const wv = await ctx.eval('document.getElementById("cgWaitWrap").style.display'); ok('visual', wv === 'none', 'no compare block when the sale is already long-term: "' + wv + '"');
  const hw = await home({ W: 60000, sale: 400000, buy: 150000, own: 10 }); const hv = JSON.parse(await ctx.eval('JSON.stringify([document.getElementById("cgInvW").style.display,document.getElementById("cgHomeW").style.display,document.getElementById("cgHomeWrap").style.display])')); ok('visual', hv[0] === 'none' && hv[1] !== 'none', 'home mode hides the sales list and shows the home form: ' + JSON.stringify(hv));
  const lay = await inv({ W: 60000, s: 25000, p: 10000 }); const lsum = lay.lay.slice(1).reduce((a, r) => a + (money(r[3]) || 0), 0); near('visual', lsum - money(lay.lay[1][3]), money(lay.big), 1.01, 'layer table: tax of the gain layers equals the headline');
  await ctx.fill();
  return { fails, cats, runs };
};
