/* FINAL GATE script for future-value-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked-example tables, solve table, withdrawals, Excel, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms typed here (no engine code reused): zero rate, one payment, doubling, 100 years, solve-back round trips.
   visual:     chart bars, legend, tables, sticky bar, text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("fvBig"),sub:g("fvSub"),tip:g("fvTip"),hint:g("fvHint"),mval:g("fvMVal"),lab:g("fvLab"),num:rows("fvNumT"),yr:rows("fvYearT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const IDS = ['fvPV', 'fvRate', 'fvT', 'fvPmt', 'fvFV', 'fvInc', 'fvInfl'];
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("fvAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.set("fvFind","' + (o.find || 'fv') + '")', '__qa.set("fvTU","years")', '__qa.seg("fvDir","' + (o.dir || 'd') + '")', '__qa.seg("fvWhen","' + (o.when || 'end') + '")', '__qa.set("fvPmtF","' + (o.freq || 'none') + '")', '__qa.set("fvComp","' + (o.comp || 'annual') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf(k) >= 0) js.push('__qa.set("' + k + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /* independent closed forms */
  const lump = (pv, r, n) => pv * Math.pow(1 + r, n), ann = (pmt, r, n, due) => pmt * (Math.pow(1 + r, n) - 1) / r * (due ? 1 + r : 1);

  /* ======== 1. textVsTool ======== */
  const A = await go({ fvPV: 1000, fvRate: 6, fvT: 10 });
  ok('textVsTool', A.big === usd2(lump(1000, 0.06, 10)), 'lump sum ' + A.big); has(H, usd2(lump(1000, 0.06, 10)), 'lead future value'); has(C, 'Starting amount only, interest once a year ' + usd2(lump(1000, 0.06, 10)), 'example row 1');
  const D = await go({ fvPV: 1000, fvRate: 6, fvT: 10, comp: 'daily' }); ok('textVsTool', D.big === usd2(1000 * Math.pow(1 + 0.06 / 365, 3650)), 'daily ' + D.big); has(C, 'Interest added daily ' + D.big, 'example daily');
  const K = await go({ fvPV: 1000, fvRate: 6, fvT: 10, comp: 'cont' }); ok('textVsTool', K.big === usd2(1000 * Math.exp(0.6)), 'continuous ' + K.big); has(C, 'Continuous compounding ' + K.big, 'example continuous');
  const E1 = await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'annual' }); ok('textVsTool', E1.big === usd2(lump(1000, 0.06, 10) + ann(100, 0.06, 10, false)), 'end ' + E1.big); has(C, 'at the end of every year ' + E1.big, 'example end');
  const B1 = await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'annual', when: 'start' }); ok('textVsTool', B1.big === usd2(lump(1000, 0.06, 10) + ann(100, 0.06, 10, true)), 'start ' + B1.big); has(C, 'at the start of every year ' + B1.big, 'example start');
  const G1 = await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'annual', fvInc: 3 }); has(C, 'rising 3% each year ' + G1.big, 'example growth row'); has(C, 'grows to ' + G1.big + ' in 10 years instead of ' + E1.big, 'FAQ growth');
  const M1 = await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'monthly', comp: 'monthly' }); has(C, 'grows to ' + M1.big + ' in 10 years, of which ' + cell(M1.num, 'Total you put in') + ' is money you put in', 'FAQ monthly');
  const P1 = await go({ find: 'pv', fvFV: 10000, fvRate: 6, fvT: 10 }); ok('textVsTool', P1.big === usd2(10000 / Math.pow(1.06, 10)), 'solve PV ' + P1.big); has(C, 'you need ' + P1.big + ' today', 'FAQ solve PV'); has(C, 'A single amount today (once a year) ' + P1.big, 'solve table PV');
  const D1 = await go({ find: 'pmt', fvFV: 10000, fvRate: 6, fvT: 10, freq: 'monthly', comp: 'monthly' }); has(C, 'or ' + D1.big + ' a month', 'FAQ solve payment'); has(C, 'added monthly) ' + D1.big, 'solve table payment');
  const N1 = await go({ find: 'n', fvPV: 1000, fvFV: 2000, fvRate: 6 }); has(C, 'in ' + N1.big + ' at 6%', 'FAQ doubling time'); has(C, 'to reach $2,000.00 ' + N1.big, 'solve table time');
  const R1 = await go({ find: 'rate', fvPV: 1000, fvFV: 2000, fvT: 10 }); has(C, 'or at ' + R1.big + ' a year in 10 years', 'FAQ doubling rate'); has(C, 'in 10 years ' + R1.big, 'solve table rate');
  const I1 = await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvInfl: 2.5 }); has(C, 'buys what ' + cell(I1.num, 'Worth in today') + ' buys today', 'FAQ inflation'); has(C, 'has the buying power of ' + cell(I1.num, 'Worth in today') + ' today', 'inflation section');
  const W1 = await go({ fvPV: 50000, fvRate: 6, fvT: 10, fvPmt: 400, freq: 'monthly', comp: 'monthly', dir: 'w' }); has(C, 'leaves ' + W1.big + ' after 10 years', 'withdrawals text');
  has(C, '=FV(0.06,10,0,-1000)', 'Excel formula'); has(C, 'which returns ' + A.big, 'Excel result'); has(C, '=FV(0.06,10,-100,-1000), which returns ' + E1.big, 'Excel payment');

  /* ======== 2. extremes ======== */
  const Z = await go({ fvPV: 1000, fvRate: 0, fvT: 10, fvPmt: 100, freq: 'monthly' }); near('extremes', money(Z.big), 1000 + 100 * 120, 0.0051, 'zero rate is plain addition');
  const O = await go({ fvPV: 0, fvRate: 5, fvT: 1, fvPmt: 100, freq: 'annual' }); near('extremes', money(O.big), 100, 0.0051, 'one end-of-year payment earns nothing');
  const Ob = await go({ fvPV: 0, fvRate: 5, fvT: 1, fvPmt: 100, freq: 'annual', when: 'start' }); near('extremes', money(Ob.big), 105, 0.0051, 'one start-of-year payment earns a year');
  const Mx = await go({ fvPV: 1000, fvRate: 100, fvT: 30 }); near('extremes', money(Mx.big) / Math.pow(2, 30), 1000, 1e-3, '100% for 30 years doubles 30 times'); const Mh = await go({ fvPV: 1000, fvRate: 100, fvT: 100 }); ok('extremes', /above \$1,000 trillion/.test(Mh.sub + Mh.hint), 'a result above 1,000 trillion is refused: ' + Mh.sub); ok('extremes', !/NaN|Infinity|undefined/.test(Mx.big), 'huge result has no NaN: ' + Mx.big);
  const Rt = await go({ find: 'pv', fvFV: 5000, fvRate: 4, fvT: 7 }); const back = await go({ fvPV: money(Rt.big), fvRate: 4, fvT: 7 }); near('extremes', money(back.big), 5000, 0.02, 'present value round trip');
  const Rp = await go({ find: 'pmt', fvFV: 50000, fvRate: 5, fvT: 15, freq: 'monthly', comp: 'monthly' }); const bk = await go({ fvRate: 5, fvT: 15, fvPmt: money(Rp.big), freq: 'monthly', comp: 'monthly' }); near('extremes', money(bk.big), 50000, 1.5, 'payment round trip (payment shown to the cent)');
  const Rr = await go({ find: 'rate', fvPV: 2500, fvFV: 9000, fvT: 12 }); near('extremes', parseFloat(Rr.big), (Math.pow(9000 / 2500, 1 / 12) - 1) * 100, 0.0051, 'rate from two amounts = CAGR');
  const Rn = await go({ find: 'n', fvPV: 1000, fvFV: 1000.5, fvRate: 5 }); ok('extremes', /1 month/.test(Rn.big), 'tiny goal needs 1 month: ' + Rn.big);
  const Nz = await go({ find: 'n', fvPV: 5000, fvFV: 2000, fvRate: 5 }); ok('extremes', !!Nz.hint + Nz.sub && /already have/.test(Nz.sub + Nz.hint), 'goal below start says so: ' + Nz.sub);
  const Nu = await go({ find: 'n', fvPV: 1000, fvFV: 1e9, fvRate: 0.01 }); ok('extremes', /not reached in 100 years/.test(Nu.sub + Nu.hint), 'unreachable goal explained: ' + Nu.sub);
  const Wo = await go({ fvPV: 1000, fvRate: 0, fvT: 10, fvPmt: 100, freq: 'monthly', dir: 'w' }); ok('extremes', /use up the money/.test(Wo.sub + Wo.hint), 'withdrawals empty the account: ' + Wo.sub);
  const Wm = await go({ fvPV: 1000, fvRate: 6, fvT: 18, fvPmt: 1, freq: 'monthly', comp: 'monthly' }); await ctx.eval('__qa.set("fvTU","months")'); await ctx.eval('__qa.set("fvT","216")'); const Wmm = await read(); ok('extremes', Wmm.big === Wm.big, 'months and years give the same: ' + Wmm.big + ' vs ' + Wm.big);

  /* ======== 3. visual ======== */
  await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'annual', fvInfl: 2.5 });
  const sv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#fvChart svg");if(!s)return null;var rects=[].slice.call(s.querySelectorAll("rect")),tx=[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*(s.getBoundingClientRect().width/s.viewBox.baseVal.width)});var hs=rects.map(function(r){return parseFloat(r.getAttribute("height"))});return {n:rects.length,minText:Math.min.apply(null,tx),line:!!s.querySelector("polyline"),legend:document.querySelectorAll("#fvChart .fv-bar-k span").length,ww:s.getBoundingClientRect().width,cw:s.parentNode.clientWidth,top:Math.max.apply(null,rects.map(function(r){return parseFloat(r.getAttribute("y"))+parseFloat(r.getAttribute("height"))}))}})())'));
  ok('visual', !!sv, 'growth chart drawn'); if (sv) { ok('visual', sv.n === 22, 'chart has 2 rects for each of the 11 yearly bars: ' + sv.n); ok('visual', sv.line, 'inflation line drawn'); ok('visual', sv.legend === 3, 'legend has 3 entries: ' + sv.legend); ok('visual', sv.minText >= 11, 'chart text renders at ' + sv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', sv.ww <= sv.cw + 1, 'chart fits its column'); }
  const last = JSON.parse(await ctx.eval('JSON.stringify((function(){var r=[].slice.call(document.querySelectorAll("#fvChart svg rect")),a=r[r.length-2],b=r[r.length-1];return {keepH:parseFloat(a.getAttribute("height")),intH:parseFloat(b.getAttribute("height")),y:parseFloat(b.getAttribute("y"))}})())'));
  const sA = await read(); const put = money(cell(sA.num, 'Total you put in')), intr = money(cell(sA.num, 'Interest earned'));
  near('visual', last.keepH / last.intH, put / intr, 0.01, 'last bar: money-in part against interest part keeps the ratio of the numbers');
  ok('visual', sA.yr.length === 11, 'year table has 10 years plus header row: ' + sA.yr.length); near('visual', money(sA.yr[sA.yr.length - 1][3]), money(sA.big), 0.51, 'last table balance equals the headline');
  near('visual', money(sA.mval), money(sA.big), 0.0051, 'sticky bar equals the headline');
  const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#fvBody td,#fvBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 12, 'result text renders at >= 12px: ' + fs);
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#fvNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column right-aligned');
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  await go({ fvPV: 1000, fvRate: 6, fvT: 60 }); const lng = JSON.parse(await ctx.eval('JSON.stringify(document.querySelectorAll("#fvChart svg rect").length)')); ok('visual', lng > 40 && lng <= 82, 'long time samples the bars (' + lng + ' rects)');
  const ys = await ctx.eval('document.querySelectorAll("#fvYearT tbody tr").length'); ok('visual', ys === 40, 'year table stops at 40 rows for 60 years: ' + ys);
  const hide = await ctx.eval('(function(){var a=document.getElementById("fvFind");return [document.getElementById("fvPVw").style.display,document.getElementById("fvFVw").style.display]})()'); ok('visual', JSON.stringify(hide) === JSON.stringify(['', 'none']), 'future-value mode hides the goal box: ' + JSON.stringify(hide));
  await go({ find: 'pv', fvFV: 10000, fvRate: 6, fvT: 10 }); const h2 = await ctx.eval('JSON.stringify([document.getElementById("fvPVw").style.display,document.getElementById("fvFVw").style.display])'); ok('visual', h2 === JSON.stringify(['none', '']), 'starting-amount mode hides the starting box and shows the goal: ' + h2);
  /* currency picker: every money figure follows it, no stray dollar sign */
  await go({ fvPV: 1000, fvRate: 6, fvT: 10, fvPmt: 100, freq: 'monthly' });
  await ctx.eval('__qa.set("fvCur","EUR")'); const cE = await read(); ok('visual', /€/.test(cE.big) && !/\$/.test(cE.big + cE.sub + cE.tip + cE.mval), 'euro headline has no dollar sign: ' + cE.big + ' | ' + cE.sub); ok('visual', cE.num.every((r) => !/\$/.test(r.join(' '))), 'numbers table has no dollar sign in euro mode'); ok('visual', !/\$/.test(await ctx.eval('document.getElementById("fvCopyTxt").textContent')), 'copy text has no dollar sign in euro mode');
  await ctx.eval('__qa.set("fvCur","USD")');
  await ctx.fill();
  return { fails, cats, runs };
};
