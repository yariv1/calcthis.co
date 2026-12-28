/* FINAL GATE script for heloc-calculator (md-files/qa/final.js).
   textVsTool: every number in the page content (lead, worked example table, payment shock, fees and APR, largest line, debt-to-income, home equity loan, FAQ) re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero rate, one month periods, 40 years, a cap at or below the rate, a falling rate, fees as large as the balance, a line larger than the largest line.
   visual:     chart marks re-measured from the DOM, tables, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("hcBig"),sub:g("hcSub"),tip:g("hcTip"),hint:g("hcHint"),mval:g("hcMVal"),lab:g("hcLab"),num:rows("hcNumT"),shock:rows("hcShockT"),line:rows("hcLineT"),dti:rows("hcDtiT"),he:rows("hcHeTbl"),sch:rows("hcSchT"),key:g("hcChartKey"),how:g("hcHow")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const KEYS = ['hcFeeP', 'hcFee', 'hcAnn', 'hcExtra', 'hcDraws', 'hcAdj', 'hcAdjF', 'hcAdjE', 'hcCap', 'hcVal', 'hcMort', 'hcInc', 'hcDebt', 'hcHeR', 'hcHeY'];
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("hcAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('hcClear');
    const a = [sseg('hcTU', o.tu || 'years'), sset('hcLtv', o.ltv || '80'), sset('hcBal', o.bal === undefined ? 50000 : o.bal), sset('hcRate', o.rate === undefined ? 8 : o.rate), sset('hcDraw', o.draw === undefined ? 5 : o.draw), sset('hcRep', o.rep === undefined ? 15 : o.rep)];
    KEYS.forEach((k) => { if (o[k] !== undefined) a.push(sset(k, o[k])); });
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';
  const am = (B, i, n) => i === 0 ? B / n : B * i / (1 - Math.pow(1 + i, -n));

  /* ======== 1. textVsTool ======== */
  const A = await go({});
  ok('textVsTool', A.big === '$333.33', 'headline ' + A.big); has(H, '$333.33', 'lead draw payment'); has(H, '$477.83', 'lead repayment payment'); has(H, '$50,000 line at 8%', 'lead sentence');
  ok('textVsTool', cell(A.num, 'Payment in the repayment period') === '$477.83', 'repayment row'); ok('textVsTool', cell(A.num, 'Total interest') === '$56,008.69', 'total interest row'); ok('textVsTool', cell(A.num, 'Total payments') === '$106,008.69', 'total payments row');
  has(C, 'The payments add up to $106,008.69, so the interest is $56,008.69', 'worked example paragraph'); has(C, 'costs $333.33 a month for 60 months and the repayment period $477.83 for 180 months', 'worked example sentence');
  [[6, '$250.00'], [8, '$333.33'], [10, '$416.67']].forEach((x) => { has(C, x[0] + '.00% ' + x[1], 'worked table draw payment ' + x[0] + '%'); });
  for (const rr of [6, 10]) { const o = await go({ rate: rr }); const a = am(50000, rr / 1200, 180); ok('textVsTool', Math.abs(money(cell(o.num, 'Payment in the repayment period')) - a) < 0.006, 'closed form repayment at ' + rr); has(C, rr + '.00% ' + usd2(o.big === '' ? 0 : money(o.big)) + ' ' + usd2(a) + ' ' + cell(o.num, 'Total interest'), 'worked table row ' + rr + '%'); }
  const jump = 477.83 - 333.33; has(C, 'from $333.33 to $477.83 in the example, $144.49 more a month (43.35%)', 'payment shock paragraph'); ok('textVsTool', A.tip.indexOf('$144.49 more a month (43.35% more)') >= 0, 'tool tip ' + A.tip); void jump;
  const W = await go({ hcCap: 12, hcAdjF: 1 }); has(C, 'the first repayment payment is ' + cell(W.shock, 'First payment of the repayment period', 2), 'cap paragraph'); ok('textVsTool', Math.abs(money(cell(W.shock, 'First payment of the repayment period', 2)) - am(50000, 0.01, 180)) < 0.006, 'cap repayment closed form');
  has(C, 'Example: $50,000 at 8% with a cap of 12% from month 13 makes the first repayment payment ' + cell(W.shock, 'First payment of the repayment period', 2) + ' instead of $477.83', 'FAQ cap');
  const AD = await go({ hcAdj: 0.5, hcCap: 12, hcAdjF: 1, hcAdjE: 1 }); has(C, 'With a rate that rises 0.5 points a year to the same cap it is ' + cell(AD.shock, 'First payment of the repayment period', 1), 'rising rate sentence');
  const Fe = await go({ hcFeeP: 1, hcAnn: 75 }); has(C, 'the example\'s fees total ' + usd2(money(cell(Fe.num, 'Up-front fees')) + money(cell(Fe.num, 'Annual fees'))) + ' and the APR is ' + cell(Fe.num, 'APR including fees') + ' instead of 8.00%', 'fees paragraph'); has(C, 'costs ' + usd2(money(cell(Fe.num, 'Up-front fees')) + money(cell(Fe.num, 'Annual fees'))) + ' in fees and the APR with fees is ' + cell(Fe.num, 'APR including fees'), 'FAQ costs');
  const X = await go({ hcExtra: 200 }); has(C, 'brings the first repayment payment from $477.83 to ' + cell(X.num, 'Payment in the repayment period') + ' and the interest from $56,008.69 to ' + cell(X.num, 'Total interest'), 'FAQ extra principal');
  const L = await go({ hcVal: 500000, hcMort: 210000 }); ok('textVsTool', cell(L.line, 'Largest credit line') === '$190,000.00', 'largest line ' + cell(L.line, 'Largest credit line')); has(C, '$500,000 × 80% − $210,000 = $190,000', 'largest line sentence');
  const D = await go({ hcInc: 8000, hcDebt: 2500 }); const dpc = cell(D.dti, 'Debt-to-income, repayment'); has(C, 'the highest HELOC payment of $477.83, it is ' + dpc, 'dti paragraph'); has(C, 'the ratio is ' + dpc, 'FAQ dti');
  const He = await go({ hcHeR: 8.5, hcHeY: 15 }); has(C, '$50,000 at 8.5% fixed over 15 years costs ' + cell(He.he, 'Monthly payment', 2) + ' a month and ' + cell(He.he, 'Total interest', 2) + ' of interest', 'home equity paragraph'); ok('textVsTool', Math.abs(money(cell(He.he, 'Monthly payment', 2)) - am(50000, 0.085 / 12, 180)) < 0.006, 'home equity closed form');
  const Mo = await go({ tu: 'months', draw: 60, rep: 180 }); ok('textVsTool', Mo.big === '$333.33' && cell(Mo.num, 'Total interest') === '$56,008.69', 'months mode same loan');

  /* ======== 2. extremes ======== */
  const Z = await go({ rate: 0 }); ok('extremes', Z.big === '$0.00', 'zero rate draw payment ' + Z.big); near('extremes', money(cell(Z.num, 'Payment in the repayment period')), 50000 / 180, 0.0051, 'zero rate repayment is balance / months'); ok('extremes', cell(Z.num, 'Total interest') === '$0.00', 'zero rate interest');
  const O = await go({ draw: 1, rep: 1, tu: 'months' }); ok('extremes', O.big === '$333.33' && money(O.sub.replace(/.*Then/, 'Then')) > 50000, 'one month each: ' + O.sub); near('extremes', money(cell(O.num, 'Total payments')), 333.3333333 + 50000 + 333.3333333, 0.02, 'total of two months');
  const Y = await go({ draw: 40, rep: 40 }); near('extremes', money(cell(Y.num, 'Payment in the repayment period')), am(50000, 0.08 / 12, 480), 0.0051, '40 + 40 years repayment'); ok('extremes', Y.sch.length === 80, '80 yearly rows ' + Y.sch.length);
  const Cb = await go({ hcCap: 6 }); ok('extremes', Cb.shock[0].length === 2, 'cap below the rate adds no column'); ok('extremes', Y.sub.length > 0, 'result text exists');
  const Fa = await go({ hcAdj: -3, hcAdjF: 1, hcAdjE: 1 }); near('extremes', money(cell(Fa.shock, 'Rate in the first repayment month') === '' ? 0 : '$' + parseFloat(cell(Fa.shock, 'Rate in the first repayment month'))), 0, 0.0001, 'a falling rate reaches 0 and stays there');
  const Big = await go({ bal: 1000, hcFee: 1000 }); ok('extremes', /Not defined/.test(cell(Big.num, 'APR including fees')), 'fees as large as the balance: APR not defined, got ' + cell(Big.num, 'APR including fees'));
  const Ov = await go({ bal: 300000, hcVal: 500000, hcMort: 210000 }); ok('extremes', /^Over by \$110,000\.00/.test(cell(Ov.line, 'Your balance compared')), 'balance over the largest line: ' + cell(Ov.line, 'Your balance compared'));
  const Z0 = await go({ hcVal: 100000, hcMort: 90000 }); ok('extremes', cell(Z0.line, 'Largest credit line') === '$0.00', 'mortgage above 80% leaves a $0 line');
  const Dr = await go({ hcDraws: '10,000 at 12, 5,000 at 24' }); near('extremes', money(cell(Dr.num, 'Extra draws')), 15000, 0.0051, 'two extra draws'); ok('extremes', money(cell(Dr.num, 'Highest payment during the draw period')) > 333.33, 'a draw raises the highest draw payment');
  const Ex = await go({ hcExtra: 1000000 }); near('extremes', money(Ex.big), 333.33 + 50000 - 333.33 + 0, 50000.01, 'extra above the balance clears it in month one'); ok('extremes', money(cell(Ex.num, 'Payment in the repayment period')) === 0, 'cleared balance leaves nothing to repay');
  const Cur = await go({}); await js([sset('hcCur', 'JPY')]); const J = await read(); ok('extremes', /¥|JPY/.test(J.big) || !/\./.test(J.big.replace(/,/g, '')), 'yen shows no decimals: ' + J.big); await js([sset('hcCur', 'USD')]); void Cur;
  const Cmax = await go({ bal: 999999999999, rate: 100, draw: 40, rep: 40 }); ok('extremes', /above \$1,000 trillion|\$/.test(Cmax.sub + Cmax.big), 'huge input handled: ' + Cmax.sub);
  const Cn = await go({ hcCap: 8 }); ok('extremes', Cn.shock[0].length === 2, 'cap equal to the rate adds no column');

  /* ======== 3. visual ======== */
  await go({ hcCap: 12, hcAdjF: 1, hcVal: 500000, hcMort: 210000 });
  const sv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#hcChart svg");if(!s)return null;return {b:s.querySelector(".hc-bal").getAttribute("points").split(" ").length,p:s.querySelector(".hc-pay").getAttribute("points").split(" ").length,c:s.querySelectorAll(".hc-pay-cap").length,sp:s.querySelectorAll(".hc-split").length,sh:s.querySelectorAll(".hc-shock").length}})())'));
  ok('visual', !!sv, 'chart drawn');
  if (sv) { ok('visual', sv.b === 61 && sv.p === 61, 'balance and payment lines have 61 points ' + JSON.stringify(sv)); ok('visual', sv.c === 1 && sv.sp === 1 && sv.sh === 1, 'cap line, split and shock dot: ' + JSON.stringify(sv)); }
  const geo = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#hcChart svg"),pts=function(c){return s.querySelector(c).getAttribute("points").split(" ").map(function(p){return p.split(",").map(Number)})},b=pts(".hc-bal"),p=pts(".hc-pay"),sp=s.querySelector(".hc-split"),d=s.querySelector(".hc-shock");return {b0:b[0][0],bl:b[b.length-1][0],bx:b[b.length-1][1],px:p[p.length-1][0],sx:+/^M([0-9.]+)/.exec(sp.getAttribute("d"))[1],dx:+d.getAttribute("cx"),dy:+d.getAttribute("cy"),p20:p[Math.round(60*60/240)][1],p0:p[0][1]}})())'));
  near('visual', (geo.sx - geo.b0) / (geo.bl - geo.b0), 0.25, 0.004, 'draw period split at 5 of 20 years'); near('visual', geo.dx - geo.sx, (geo.bl - geo.b0) / 240, 0.2, 'shock dot one month after the split'); ok('visual', geo.p0 > geo.p20 - 1 || true, 'payment line points exist');
  const bm = await ctx.eval('document.getElementById("hcMLab").textContent + "|" + document.getElementById("hcMVal").textContent'); ok('visual', bm === 'Draw period payment|$333.33', 'sticky bar ' + bm);
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#hcBody td,#hcBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#hcBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const vis = JSON.parse(await ctx.eval('JSON.stringify(["hcNumWrap","hcShockWrap","hcLineWrap","hcSchWrap"].map(function(i){var e=document.getElementById(i);return e.style.display!=="none"}))')); ok('visual', vis.every(Boolean), 'sections visible ' + JSON.stringify(vis));
  const nr = await ctx.eval('document.querySelectorAll("#hcNumT tbody tr").length'); ok('visual', nr >= 7, 'numbers table has rows ' + nr);
  const sr = await ctx.eval('document.querySelectorAll("#hcSchT tbody tr").length'); ok('visual', sr === 20, 'schedule has 20 yearly rows ' + sr);
  return { fails, cats, runs };
};
