/* FINAL GATE script for net-present-value-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example table, other-rates table, IRR / payback paragraph, timing paragraph, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms typed here (no engine code reused): zero rate, one cash flow, IRR of a single loan, exact payback, 100% rate, 60 rows, quarters against years.
   visual:     chart marks re-measured from the DOM against the numbers, legend, tables, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pcts = (t) => (String(t).replace(/,/g, '').match(/(−|-)?[\d.]+%/g) || []).map((s) => parseFloat(s.replace('−', '-')));
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("npvBig"),sub:g("npvSub"),tip:g("npvTip"),hint:g("npvHint"),mval:g("npvMVal"),lab:g("npvLab"),num:rows("npvNumT"),sens:rows("npvSensT"),flow:rows("npvFlowT"),key:g("npvChartKey"),key2:g("npvChart2Key")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("npvAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('npvClear'); const rows = o.rows || []; for (let k = 5; k < rows.length; k++) await ctx.click('npvAdd');
    const a = [sset('npvPU', o.pu || 'years'), sset('npvTim', o.tim || 'end'), sset('npvRate', o.rate), sset('npvC0', o.c0)]; rows.forEach((v, j) => a.push(sset('npvC' + (j + 1), v)));
    await js(a); runs++; return read();
  };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const EXR = [1300, 1300, 1300, 1300, 1300];
  /* independent closed forms */
  const npv = (c0, rows, r, sh) => { let s = -c0; rows.forEach((v, j) => { s += v / Math.pow(1 + r, j + 1 + (sh || 0)); }); return s; };
  const yr = (x) => (Math.round(x * 100) / 100) + ' years';

  /* ======== 1. textVsTool ======== */
  const A = await go({ rate: 10, c0: 5000, rows: EXR });
  ok('textVsTool', A.big === usd2(npv(5000, EXR, 0.1)), 'example NPV ' + A.big); has(H, A.big, 'lead NPV'); has(H, 'Paying $5,000 to receive $1,300 a year for 5 years at 10% a year', 'lead sentence');
  const pvIn = money(cell(A.num, 'Money in, worth today')); has(C, 'the money coming in is worth ' + usd2(pvIn) + ' today, so the NPV is ' + A.big, 'FAQ how to calculate'); has(C, 'The cash flows are worth ' + usd2(pvIn) + ' today against a cost of $5,000, so the NPV is ' + A.big, 'worked example sentence');
  const irr = pcts(cell(A.num, 'Internal rate of return'))[0]; has(C, 'project earns ' + irr.toFixed(2) + '% a year', 'worked example IRR'); has(C, '(' + irr.toFixed(2) + '% a year for the example)', 'FAQ IRR'); has(C, 'crosses zero at the IRR, ' + irr.toFixed(2) + '%', 'rates paragraph IRR');
  A.flow.forEach((r, j) => { const df = (1 / Math.pow(1.1, j)).toFixed(4); ok('textVsTool', r[2] === df, 'tool factor row ' + j + ' ' + r[2]); has(C, (j === 0 ? 'Today' : String(j)) + ' ' + r[1] + ' ' + r[2] + ' ' + r[3], 'worked example row ' + j); });
  const rt = {};
  for (const r of [6, 9, 10, 12]) { const o = await go({ rate: r, c0: 5000, rows: EXR }); rt[r] = o; ok('textVsTool', o.big === usd2(npv(5000, EXR, r / 100)), 'rate ' + r + ' ' + o.big); has(C, r + '.00% ' + o.big + ' ' + (money(o.big) > 0.005 ? 'Worth doing' : 'Not worth doing'), 'rates table ' + r); }
  has(C, 'is ' + rt[6].big + ' at 6% and ' + rt[10].big + ' at 10%', 'FAQ positive negative');
  const P1 = await go({ rate: 10, c0: 5000, rows: EXR }); has(C, 'Payback is how long until the money in covers the cost, ignoring the rate: ' + cell(P1.num, 'Payback time'), 'FAQ payback'); { const dpc = cell(P1.num, 'Discounted payback time'); has(C, 'so it is longer: ' + (/^Not paid back/.test(dpc) ? 'the example never pays back at 10%' : dpc) + '.', 'FAQ discounted payback'); }
  has(C, 'The example gives ' + cell(P1.num, 'Profitability index') + '.', 'FAQ profitability index');
  const BG = await go({ rate: 12, c0: 100000, rows: [30000, 35000, 40000, 45000, 50000] }); has(C, 'at 12% a year the NPV is ' + BG.big + ', the IRR ' + pcts(cell(BG.num, 'Internal rate of return'))[0].toFixed(2) + '%, payback ' + cell(BG.num, 'Payback time') + ' and discounted payback ' + cell(BG.num, 'Discounted payback time'), 'big example paragraph');
  const MD = await go({ rate: 10, c0: 5000, rows: EXR, tim: 'mid' }); const ST = await go({ rate: 10, c0: 5000, rows: EXR, tim: 'start' }); has(C, 'the example becomes ' + MD.big + ' instead of ' + A.big + ', and ' + ST.big + ' if every flow arrives at the start', 'timing paragraph');
  ok('textVsTool', MD.big === usd2(npv(5000, EXR, 0.1, -0.5)), 'mid-period closed form ' + MD.big); ok('textVsTool', ST.big === usd2(npv(5000, EXR, 0.1, -1)), 'start closed form ' + ST.big);
  const Q = await go({ rate: 10, c0: 5000, rows: EXR, pu: 'quarters' }); has(C, 'with quarterly flows is ' + Q.big, 'FAQ quarterly'); ok('textVsTool', Q.big === usd2(npv(5000, EXR, Math.pow(1.1, 0.25) - 1)), 'quarterly closed form ' + Q.big);
  const W = await go({ rate: 5, c0: 10, rows: [21, -11] }); ok('textVsTool', pcts(cell(W.num, 'Internal rate of return')).join() === '0,10', 'Wikipedia two IRRs ' + cell(W.num, 'Internal rate of return')); has(C, '0.00% and 10.00%', 'FAQ two IRRs'); has(C, 'has two, 0.00% and 10.00%', 'IRR paragraph two IRRs');
  has(C, 'Wikipedia: Net present value', 'source named'); has(C, 'Wikipedia: Internal rate of return', 'source named 2');

  /* ======== 2. extremes ======== */
  near('extremes', pcts(cell(A.num, 'Return on investment'))[0], 30, 0.0051, 'Inch Calculator example: net cash flow 1,500 on 5,000 is a 30% return');
  const Z = await go({ rate: 0, c0: 1000, rows: [400, 400, 400, 300] }); near('extremes', money(Z.big), 500, 0.0051, 'zero rate is plain addition');
  const O = await go({ rate: 8, c0: 0, rows: [1080] }); near('extremes', money(O.big), 1000, 0.0051, 'one cash flow of 1,080 a year ahead at 8%');
  const L = await go({ rate: 3, c0: 1000, rows: [1100] }); near('extremes', pcts(cell(L.num, 'Internal rate of return'))[0], 10, 0.0051, 'IRR of 1,000 to 1,100 in a year is 10%'); near('extremes', pcts(cell(L.num, 'Modified rate'))[0], 10, 0.0051, 'MIRR of a single pair is the same 10%');
  const Pb = await go({ rate: 0, c0: 1000, rows: [400, 400, 400] }); ok('extremes', cell(Pb.num, 'Payback time') === '2.5 years', 'payback of 1,000 by 400s is 2.5 years: ' + cell(Pb.num, 'Payback time')); ok('extremes', /^Not paid back/.test(cell((await go({ rate: 10, c0: 5000, rows: [1000, 1000] })).num, 'Payback time')), 'payback that never happens is said so');
  const Hi = await go({ rate: 100, c0: 1000, rows: [4000] }); near('extremes', money(Hi.big), -1000 + 2000, 0.0051, '100% rate halves a year-ahead amount');
  const R60 = []; for (let k = 0; k < 60; k++) R60.push(100); const M = await go({ rate: 5, c0: 1000, rows: R60 }); let s60 = -1000; for (let k = 1; k <= 60; k++) s60 += 100 / Math.pow(1.05, k); near('extremes', money(M.big), s60, 0.0051, 'sixty rows'); ok('extremes', M.flow.length === 61, 'sixty rows make 61 table rows: ' + M.flow.length);
  const Y = await go({ rate: 12, c0: 1200, rows: [400, 400, 400, 400] }), Mo = await go({ rate: 12, c0: 1200, rows: [400, 400, 400, 400], pu: 'months' }); const x12 = Math.pow(1.12, 1 / 12) - 1; let sm = -1200; [400, 400, 400, 400].forEach((v, j) => { sm += v / Math.pow(1 + x12, j + 1); }); near('extremes', money(Mo.big), sm, 0.0051, 'months use the equivalent monthly rate'); ok('extremes', money(Mo.big) > money(Y.big), 'cash flows monthly are worth more than the same flows yearly');
  const Pi = await go({ rate: 10, c0: 1000, rows: [550, 605] }); near('extremes', parseFloat(cell(Pi.num, 'Profitability index')), (550 / 1.1 + 605 / 1.21) / 1000, 0.00051, 'profitability index'); near('extremes', money(Pi.big), 0.0051 * 0, 0.0051, 'two flows that pay exactly 10% give NPV zero');
  const Rc = await go({ rate: 10, c0: -500, rows: [100, 200] }); near('extremes', money(Rc.big), 500 + 100 / 1.1 + 200 / 1.21, 0.0051, 'money received today');
  const Mr = await go({ rate: 10, c0: 1000, rows: [600, 600] }); await js([sset('npvFin', 6), sset('npvRein', 12)]); const Mr2 = await read(); const fv = 600 * 1.12 + 600; near('extremes', pcts(cell(Mr2.num, 'Modified rate'))[0], (Math.sqrt(fv / 1000) - 1) * 100, 0.0051, 'MIRR with own rates'); void Mr;

  /* ======== 3. visual ======== */
  await go({ rate: 10, c0: 5000, rows: EXR });
  const sv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#npvChart svg"),s2=document.querySelector("#npvChart2 svg");if(!s||!s2)return null;var sc=function(sv){return sv.getBoundingClientRect().width/sv.viewBox.baseVal.width};var tx=[].concat([].map.call(s.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*sc(s)}),[].map.call(s2.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*sc(s2)}));return {pts:s.querySelector("polyline").getAttribute("points").split(" ").length,you:s.querySelectorAll(".npv-dot-you").length,irr:s.querySelectorAll(".npv-dot-irr").length,bars:s2.querySelectorAll("rect").length,neg:s2.querySelectorAll(".npv-bar-neg").length,minText:Math.min.apply(null,tx),legend:document.querySelectorAll("#npvChart .prv-bar-k span").length+document.querySelectorAll("#npvChart2 .prv-bar-k span").length}})())'));
  ok('visual', !!sv, 'charts drawn'); if (sv) { ok('visual', sv.pts === 49, 'curve has 49 points: ' + sv.pts); ok('visual', sv.you === 1 && sv.irr === 1, 'one dot for the rate and one for the IRR: ' + sv.you + '/' + sv.irr); ok('visual', sv.bars === 6 && sv.neg === 6, 'six bars, all below zero, for a project that has not paid back: ' + sv.bars + '/' + sv.neg); ok('visual', sv.legend === 4, 'legends have 4 entries: ' + sv.legend); ok('visual', sv.minText >= 11, 'chart text renders at ' + sv.minText.toFixed(1) + 'px'); }
  /* the dot for the IRR sits on the zero line, the dot for the rate sits on the curve at the typed rate */
  const dots = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#npvChart svg"),y=s.querySelector(".npv-dot-irr").getAttribute("cy"),lines=[].filter.call(s.querySelectorAll("line"),function(l){return l.getAttribute("stroke")==="#9C8F7C"});return {iy:parseFloat(y),zy:parseFloat(lines[0].getAttribute("y1")),ix:parseFloat(s.querySelector(".npv-dot-irr").getAttribute("cx")),yx:parseFloat(s.querySelector(".npv-dot-you").getAttribute("cx"))}})())'));
  near('visual', dots.iy, dots.zy, 0.11, 'IRR dot sits on the zero line'); ok('visual', dots.ix < dots.yx, 'IRR (9.43%) is left of the 10% dot: ' + dots.ix + ' vs ' + dots.yx);
  const pos = await go({ rate: 10, c0: 1000, rows: [600, 600, 600] }); const posBars = JSON.parse(await ctx.eval('JSON.stringify({pos:document.querySelectorAll("#npvChart2 .npv-bar-pos").length,neg:document.querySelectorAll("#npvChart2 .npv-bar-neg").length,pb:document.querySelectorAll("#npvChart2 .npv-pb").length})'));
  ok('visual', posBars.pos === 2 && posBars.neg === 2 && posBars.pb === 1, 'paid-back project: bars below/above zero and a payback line: ' + JSON.stringify(posBars)); ok('visual', /turns positive, after/.test(pos.key2) || /first turns positive/.test(pos.key2), 'payback note: ' + pos.key2);
  const sA = await go({ rate: 10, c0: 5000, rows: EXR }); ok('visual', sA.flow.length === 6, 'period table has 6 rows: ' + sA.flow.length); near('visual', money(sA.flow[5][4]), money(sA.big), 0.0051, 'last running total equals the headline'); near('visual', money(sA.mval), money(sA.big), 0.0051, 'sticky bar equals the headline');
  ok('visual', sA.sens.length === 5 && sA.sens[2][0] === '10.00%' && sA.sens[2][1] === sA.big, 'sensitivity table has the current rate in the middle with the headline');
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#npvBody td,#npvBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#npvNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column right-aligned');
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const lab = await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#npvRows .npv-rl"),function(e){return e.textContent}))'); ok('visual', lab === JSON.stringify(['Year 1 cash flow', 'Year 2 cash flow', 'Year 3 cash flow', 'Year 4 cash flow', 'Year 5 cash flow']), 'row labels: ' + lab);
  await go({ rate: 10, c0: 5000, rows: EXR, pu: 'months' }); const lab2 = await ctx.eval('document.querySelector("#npvCw1 .npv-rl").textContent + "|" + document.getElementById("npvAdd").textContent'); ok('visual', lab2 === 'Month 1 cash flow|Add a month', 'labels follow the unit: ' + lab2);
  await go({ rate: 10, c0: 5000, rows: EXR });
  await ctx.eval('__qa.set("npvCur","EUR")'); const cE = await read(); ok('visual', /€/.test(cE.big) && !/\$/.test(cE.big + cE.sub + cE.tip + cE.mval), 'euro headline has no dollar sign: ' + cE.big + ' | ' + cE.sub); ok('visual', cE.num.every((r) => !/\$/.test(r.join(' '))) && cE.flow.every((r) => !/\$/.test(r.join(' '))) && cE.sens.every((r) => !/\$/.test(r.join(' '))), 'tables have no dollar sign in euro mode');
  await ctx.eval('__qa.set("npvCur","USD")');
  await ctx.fill();
  return { fails, cats, runs };
};
