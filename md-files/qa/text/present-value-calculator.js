/* FINAL GATE script for present-value-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example table, ways list, lump sum section, inflation, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms typed here (no engine code reused): zero rate, one payment, perpetuity, annuity due, 100 years, solve-back round trips.
   visual:     chart bars, legend, tables, sticky bar, text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("prvBig"),sub:g("prvSub"),tip:g("prvTip"),hint:g("prvHint"),mval:g("prvMVal"),lab:g("prvLab"),num:rows("prvNumT"),yr:rows("prvYearT"),cmp:rows("prvCmpT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const IDS = ['prvPV', 'prvRate', 'prvT', 'prvPmt', 'prvFV', 'prvGrow', 'prvInfl', 'prvLump'];
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("prvAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.set("prvFind","' + (o.find || 'pv') + '")', '__qa.set("prvTU","years")', '__qa.seg("prvWhen","' + (o.when || 'end') + '")', '__qa.seg("prvForever","' + (o.forever ? 'forever' : 'fixed') + '")', '__qa.set("prvPF","' + (o.freq || 'none') + '")', '__qa.set("prvComp","' + (o.comp || 'annual') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf(k) >= 0) js.push('__qa.set("' + k + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  /* independent closed forms */
  const disc = (fv, r, n) => fv / Math.pow(1 + r, n), ann = (pmt, r, n, due) => pmt * (1 - Math.pow(1 + r, -n)) / r * (due ? 1 + r : 1);

  /* ======== 1. textVsTool ======== */
  const A = await go({ prvFV: 10000, prvRate: 6, prvT: 10 });
  ok('textVsTool', A.big === usd2(disc(10000, 0.06, 10)), 'lump sum ' + A.big); has(H, A.big, 'lead present value');

  for (const y of [1, 5, 10, 20, 30]) { const r = await go({ prvFV: 10000, prvRate: 6, prvT: y }); ok('textVsTool', r.big === usd2(disc(10000, 0.06, y)), 'example ' + y + ' years ' + r.big); has(C, y + (y === 1 ? ' year ' : ' years ') + r.big + ' ' + cell(r.num, 'Lost to waiting'), 'example table ' + y); }
  const W = await go({ prvFV: 1000, prvRate: 10, prvT: 5 }); ok('textVsTool', W.big === usd2(disc(1000, 0.10, 5)), 'Wikipedia example ' + W.big); has(C, W.big, 'Wikipedia example'); has(C, '$1,000 received in 5 years at 10% a year that is ' + W.big, 'FAQ how to calculate');
  const R10 = await go({ prvFV: 10000, prvRate: 10, prvT: 10 }); has(C, A.big + ' at 6% and ' + R10.big + ' at 10%', 'FAQ discount rate');
  const E1 = await go({ prvPmt: 500, freq: 'annual', prvRate: 6, prvT: 10 }); ok('textVsTool', E1.big === usd2(ann(500, 0.06, 10, false)), 'end ' + E1.big); has(C, '$500 a year for 10 years: ' + E1.big, 'ways end'); has(C, 'worth ' + E1.big + ' when they come at the end', 'FAQ annuity end');
  const B1 = await go({ prvPmt: 500, freq: 'annual', prvRate: 6, prvT: 10, when: 'start' }); ok('textVsTool', B1.big === usd2(ann(500, 0.06, 10, true)), 'start ' + B1.big); has(C, 'arrive a year sooner: ' + B1.big, 'ways start'); has(C, B1.big + ' when they come at the start', 'FAQ annuity start');
  const G1 = await go({ prvPmt: 500, freq: 'annual', prvRate: 6, prvT: 10, prvGrow: 3 }); has(C, 'rises 3% a year the value is ' + G1.big, 'ways growth');
  const M1 = await go({ prvFV: 10000, prvPmt: 500, freq: 'annual', prvRate: 6, prvT: 10 }); has(C, 'plus $500 a year: ' + M1.big, 'ways amount plus payments');
  const P1 = await go({ prvPmt: 2000, freq: 'annual', prvRate: 5, forever: true }); ok('textVsTool', P1.big === usd2(40000), 'perpetuity ' + P1.big); has(C, 'at 5%: ' + usd0(money(P1.big)), 'ways perpetuity'); has(C, 'is worth ' + usd0(money(P1.big)) + ' (payment', 'FAQ perpetuity');
  const P2 = await go({ prvPmt: 2000, freq: 'annual', prvRate: 5, forever: true, prvGrow: 2 }); near('textVsTool', money(P2.big), 2000 / 0.03, 0.0051, 'growing perpetuity'); has(C, 'rising 2% a year: ' + usd0(money(P2.big)), 'ways growing perpetuity'); has(C, 'the value is ' + usd0(money(P2.big)), 'FAQ growing perpetuity');
  const L5 = await go({ prvPmt: 1000, freq: 'monthly', prvRate: 5, prvT: 10 }); has(C, 'worth ' + L5.big + ' at 5%', 'lump section 5%'); has(C, 'payments are worth ' + L5.big + ' at 5% and ', 'FAQ lump 5%');
  const L8 = await go({ prvPmt: 1000, freq: 'monthly', prvRate: 8, prvT: 10 }); has(C, ' at 5% and ' + L8.big + ' at 8%', 'FAQ lump 8%');
  const LB = await go({ prvPmt: 1000, freq: 'monthly', prvRate: 5, prvT: 10, prvLump: 100000 }); const beN = parseFloat(cell(LB.cmp, 'Rate where they are equal')); has(C, 'at about ' + beN.toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + '%', 'lump equal rate');
  const IN = await go({ prvFV: 10000, prvRate: 3, prvT: 10, prvInfl: 3 }); has(C, 'buys what ' + usd2(disc(10000, 0.03, 10)) + ' buys today', 'FAQ inflation'); has(C, 'at 3% inflation buys what ' + usd2(disc(10000, 0.03, 10)), 'inflation section');
  const FVn = await go({ find: 'fv', prvPV: 8000, prvRate: 6, prvT: 10 }); has(C, 'you would need ' + FVn.big + ' at the end', 'FAQ future amount');
  const TH = await go({ find: 'n', prvPV: 5000, prvFV: 10000, prvRate: 6 }); const yrs = Math.log(2) / Math.log(1.06); has(C, 'in about ' + (Math.round(yrs * 100) / 100) + ' years', 'FAQ half'); ok('textVsTool', TH.big === '11 years 11 months', 'half time ' + TH.big);
  has(C, 'Wikipedia: Present value', 'source named');

  /* ======== 2. extremes ======== */
  const Z = await go({ prvFV: 1000, prvPmt: 100, freq: 'monthly', prvRate: 0, prvT: 10 }); near('extremes', money(Z.big), 1000 + 100 * 120, 0.0051, 'zero rate is plain addition');
  const O = await go({ prvPmt: 100, freq: 'annual', prvRate: 5, prvT: 1 }); near('extremes', money(O.big), 100 / 1.05, 0.0051, 'one end-of-year payment');
  const Ob = await go({ prvPmt: 100, freq: 'annual', prvRate: 5, prvT: 1, when: 'start' }); near('extremes', money(Ob.big), 100, 0.0051, 'one start-of-year payment is worth itself');
  const Mx = await go({ prvFV: 1000000000000, prvRate: 100, prvT: 30 }); near('extremes', money(Mx.big) * Math.pow(2, 30), 1000000000000, 0.0051 * Math.pow(2, 30), '100% for 30 years halves 30 times');
  const Mh = await go({ prvFV: 1000, prvRate: 5, prvT: 100 }); near('extremes', money(Mh.big), 1000 / Math.pow(1.05, 100), 0.0051, '100 years');
  const Rt = await go({ find: 'fv', prvPV: 5000, prvRate: 4, prvT: 7 }); const back = await go({ prvFV: money(Rt.big), prvRate: 4, prvT: 7 }); near('extremes', money(back.big), 5000, 0.02, 'future amount round trip');
  const Rp = await go({ find: 'pmt', prvPV: 50000, prvRate: 5, prvT: 15, freq: 'monthly', comp: 'monthly' }); const bk = await go({ prvRate: 5, prvT: 15, prvPmt: money(Rp.big), freq: 'monthly', comp: 'monthly' }); near('extremes', money(bk.big), 50000, 1.5, 'payment round trip (payment shown to the cent)');
  const Rr = await go({ find: 'rate', prvPV: 2500, prvFV: 9000, prvT: 12 }); near('extremes', parseFloat(Rr.big), (Math.pow(9000 / 2500, 1 / 12) - 1) * 100, 0.0051, 'rate from two amounts = growth rate');
  const Nz = await go({ find: 'n', prvPV: 5000, prvFV: 2000, prvRate: 5 }); ok('extremes', /never reaches|already/.test(Nz.sub + Nz.hint), 'goal above the amount explained: ' + Nz.sub);
  const Wk = await go({ prvPmt: 10, freq: 'weekly', prvRate: 5, prvT: 2 }); let s52 = 0; for (let k = 1; k <= 104; k++) s52 += 10 / Math.pow(1.05, k / 52); near('extremes', money(Wk.big), s52, 0.011, 'weekly payments');
  const Cc = await go({ prvFV: 1000, prvRate: 6, prvT: 10, comp: 'cont' }); near('extremes', money(Cc.big), 1000 * Math.exp(-0.6), 0.0051, 'continuous compounding');
  const Dm = await go({ prvFV: 1000, prvRate: 6, prvT: 10 }); await ctx.eval('__qa.set("prvTU","months")'); await ctx.eval('__qa.set("prvT","120")'); const Dm2 = await read(); ok('extremes', Dm2.big === Dm.big, 'months and years agree: ' + Dm2.big + ' vs ' + Dm.big);
  const Fa = await go({ prvFV: 5000, prvRate: 6, prvT: 10, prvInfl: 2.5 }); near('extremes', money(cell(Fa.num, 'Same money valued at inflation alone')), disc(5000, 0.025, 10), 0.0051, 'inflation alone row');
  const Fs = await go({ prvPmt: 100, freq: 'annual', prvRate: 6, prvT: 10 }); near('extremes', money(cell(Fs.num, 'Payments saved at this rate grow to')), 1318.08, 0.0051, 'calculator.net future value of the stream 1,318.08'); near('extremes', money(cell(Fs.num, 'Interest on those savings')), 318.08, 0.0051, 'calculator.net total interest 318.08');
  const Fl = await go({ prvFV: 1000, prvRate: 6, prvT: 10 }); near('extremes', money(cell(Fl.num, 'Lost to waiting')), 441.61, 0.0051, 'calculator.net lump total interest 441.61');

  /* ======== 3. visual ======== */
  await go({ prvPmt: 500, freq: 'annual', prvRate: 6, prvT: 10, prvFV: 10000 });
  const sv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#prvChart svg");if(!s)return null;var tx=[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*(s.getBoundingClientRect().width/s.viewBox.baseVal.width)});return {nom:s.querySelectorAll("rect.prv-nom").length,pv:s.querySelectorAll("rect.prv-pvb").length,minText:Math.min.apply(null,tx),legend:document.querySelectorAll("#prvChart .prv-bar-k span").length}})())'));
  ok('visual', !!sv, 'chart drawn'); if (sv) { ok('visual', sv.nom === 10 && sv.pv === 10, 'chart has one gold and one dark bar for each of the 10 years: ' + sv.nom + '/' + sv.pv); ok('visual', sv.legend === 2, 'legend has 2 entries: ' + sv.legend); ok('visual', sv.minText >= 11, 'chart text renders at ' + sv.minText.toFixed(1) + 'px'); }
  const bars = JSON.parse(await ctx.eval('JSON.stringify((function(){var a=document.querySelectorAll("#prvChart rect.prv-nom"),b=document.querySelectorAll("#prvChart rect.prv-pvb");return {n:parseFloat(a[a.length-1].getAttribute("height")),p:parseFloat(b[b.length-1].getAttribute("height")),n1:parseFloat(a[0].getAttribute("height")),p1:parseFloat(b[0].getAttribute("height"))}})())'));
  near('visual', bars.p / bars.n, 1 / Math.pow(1.06, 10), 0.001, 'last bar: dark part against full bar keeps the discount ratio');
  near('visual', bars.p1 / bars.n1, 1 / 1.06, 0.012, 'first bar ratio equals one year of discounting');
  const sA = await read(); ok('visual', sA.yr.length === 10, 'year table has 10 rows: ' + sA.yr.length); near('visual', money(sA.yr[sA.yr.length - 1][3]), money(sA.big), 0.51, 'last running total equals the headline'); near('visual', money(sA.mval), money(sA.big), 0.0051, 'sticky bar equals the headline');
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#prvBody td,#prvBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#prvNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column right-aligned');
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  await go({ prvPmt: 100, freq: 'annual', prvRate: 6, prvT: 60 }); const ys = await ctx.eval('document.querySelectorAll("#prvYearT tbody tr").length'); ok('visual', ys === 40, 'year table stops at 40 rows for 60 years: ' + ys);
  const lng = await ctx.eval('document.querySelectorAll("#prvChart rect.prv-nom").length'); ok('visual', lng <= 40 && lng >= 20, 'long time groups the bars (' + lng + ')');
  await go({ find: 'fv', prvPV: 8000, prvRate: 6, prvT: 10 }); const h1 = await ctx.eval('JSON.stringify([document.getElementById("prvPVw").style.display,document.getElementById("prvFVw").style.display,document.getElementById("prvPmtw").style.display])'); ok('visual', h1 === JSON.stringify(['', 'none', '']), 'future-amount mode hides the future box: ' + h1);
  await go({ find: 'pv', prvFV: 10000, prvRate: 6, prvT: 10 }); const h2 = await ctx.eval('JSON.stringify([document.getElementById("prvPVw").style.display,document.getElementById("prvFVw").style.display])'); ok('visual', h2 === JSON.stringify(['none', '']), 'present-value mode hides the value box: ' + h2);
  await go({ find: 'pmt', prvPV: 8000, prvRate: 6, prvT: 10, freq: 'annual' }); const h3 = await ctx.eval('document.getElementById("prvPmtw").style.display'); ok('visual', h3 === 'none', 'payment mode hides the payment box');
  /* currency picker: every money figure follows it, no stray dollar sign */
  await go({ prvFV: 10000, prvRate: 6, prvT: 10, prvPmt: 100, freq: 'monthly', prvLump: 9000 });
  await ctx.eval('__qa.set("prvCur","EUR")'); const cE = await read(); ok('visual', /€/.test(cE.big) && !/\$/.test(cE.big + cE.sub + cE.tip + cE.mval), 'euro headline has no dollar sign: ' + cE.big + ' | ' + cE.sub); ok('visual', cE.num.every((r) => !/\$/.test(r.join(' '))) && cE.cmp.every((r) => !/\$/.test(r.join(' '))), 'tables have no dollar sign in euro mode');
  await ctx.eval('__qa.set("prvCur","USD")');
  await ctx.fill();
  return { fails, cats, runs };
};
