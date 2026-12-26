/* FINAL GATE script for cd-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example table, goal paragraph, early-withdrawal paragraph, APY paragraph, ladder paragraph, FAQ) re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero rate, a one month CD, 50 years, continuous compounding against e^r, the 250,000 limit, penalty larger than the balance, rate equal to the new rate.
   visual:     chart marks re-measured from the DOM against the numbers, tables, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pcts = (t) => (String(t).replace(/,/g, '').match(/(−|-)?[\d.]+%/g) || []).map((s) => parseFloat(s.replace('−', '-')));
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("cxBig"),sub:g("cxSub"),tip:g("cxTip"),hint:g("cxHint"),mval:g("cxMVal"),lab:g("cxLab"),num:rows("cxNumT"),ew:rows("cxEwT"),cmp:rows("cxCmpT"),lad:rows("cxLadT"),sch:rows("cxSchT"),key:g("cxChartKey"),ewKey:g("cxEwKey"),cmpKey:g("cxCmpKey"),ladKey:g("cxLadKey"),how:g("cxHow")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("cxAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('cxClear');
    const a = [sseg('cxKind', o.kind || 'apy'), sseg('cxTU', o.tu || 'months'), sset('cxPay', o.pay || 'comp'), sset('cxComp', o.comp || 'monthly'), sset('cxRate', o.rate), sset('cxDep', o.dep), sset('cxTerm', o.term)];
    ['cxStart', 'cxTax', 'cxInf', 'cxGoal', 'cxEw', 'cxPen', 'cxNew', 'cxRen', 'cxRenT', 'cxB', 'cxBT', 'cxC', 'cxCT', 'cxRoll', 'cxLadTot', 'cxLadR'].forEach((k) => { if (o[k] !== undefined) a.push(sset(k, o[k])); });
    if (o.ladN) a.push(sset('cxLadN', o.ladN));
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';
  const bal = (D, a, m) => D * Math.pow(1 + a, m / 12), mr = (a) => Math.pow(1 + a, 1 / 12) - 1;

  /* ======== 1. textVsTool ======== */
  const A = await go({ rate: 5, dep: 10000, term: 36 });
  ok('textVsTool', A.big === usd2(bal(10000, 0.05, 36)), 'example balance ' + A.big); has(H, A.big, 'lead balance'); has(H, '$10,000 in a 3-year CD at 5% APY grows to', 'lead sentence');
  const int36 = money(cell(A.num, 'Interest earned')); has(H, usd2(int36) + ' of interest', 'lead interest'); ok('textVsTool', A.sub === usd2(int36) + ' of interest earned in 3 years at 5.00% APY', 'result subline ' + A.sub);
  has(C, 'grows to ' + A.big + ' in 3 years' === '' ? '' : ('so the interest is ' + usd2(int36)), 'FAQ how to calculate');
  has(C, 'After 3 years the $10,000 is ' + A.big + ', so the CD earned ' + usd2(int36), 'worked example sentence');
  [12, 24, 36, 60].forEach((mm) => { const o = bal(10000, 0.05, mm); const lab = mm / 12 + (mm === 12 ? ' year' : ' years'); has(C, lab + ' ' + usd2(o - 10000) + ' ' + usd2(o), 'worked table row ' + mm); });
  const APR = await go({ kind: 'apr', comp: 'monthly', rate: 5, dep: 10000, term: 36 }); const apyM = Math.pow(1 + 0.05 / 12, 12) - 1;
  ok('textVsTool', APR.big === usd2(bal(10000, apyM, 36)), 'stated rate 5% monthly ' + APR.big); has(C, 'compounded monthly is ' + pc(apyM) + ' APY and gives ' + APR.big, 'FAQ APY vs stated'); has(C, 'the APY is ' + pc(apyM) + ' and the balance is ' + APR.big, 'worked example apr');
  has(C, '5% compounded monthly the APY is ' + pc(apyM) + ', compounded daily ' + pc(Math.pow(1 + 0.05 / 365, 365) - 1) + ' and compounded continuously ' + pc(Math.exp(0.05) - 1), 'APY paragraph');
  const E = await go({ rate: 5, dep: 10000, term: 36, cxEw: 12, cxPen: 3, cxNew: 6 }); const m = mr(0.05), Bm = bal(10000, 0.05, 12), cash = Bm - 3 * 10000 * m, stay = bal(10000, 0.05, 36);
  ok('textVsTool', money(cell(E.ew, 'You receive')) === Math.round(cash * 100) / 100 || Math.abs(money(cell(E.ew, 'You receive')) - cash) < 0.006, 'tool cash ' + cell(E.ew, 'You receive'));
  has(C, 'pays ' + cell(E.ew, 'You receive') + ' instead of ' + cell(E.ew, 'Balance if you hold'), 'early paragraph'); has(C, 'gives you ' + cell(E.ew, 'You receive') + ' instead of ' + cell(E.ew, 'Balance if you hold') + ' at maturity', 'FAQ early');
  const be = cell(E.ew, 'Months to break even'); const kk = Math.round(12 * Math.log(Bm / cash) / Math.log(1.06 / 1.05) * 10) / 10; ok('textVsTool', be === kk + ' months' || be.indexOf(kk + ' months') === 0, 'break-even ' + be + ' vs ' + kk); has(C, 'takes about ' + kk + ' months', 'early break-even'); has(C, 'needs about ' + kk + ' months', 'FAQ break-even');
  const PO = await go({ rate: 5, dep: 10000, term: 36, pay: 'out' }); const outM = 10000 * m; ok('textVsTool', Math.abs(money(cell(PO.num, 'Interest paid out each month')) - outM) < 0.006, 'monthly payout ' + cell(PO.num, 'Interest paid out each month'));
  has(C, 'against ' + usd2(10000 + outM * 36) + ' in total when ' + usd2(outM) + ' a month is paid out', 'FAQ payout'); ok('textVsTool', Math.abs(money(PO.big) - (10000 + outM * 36)) < 0.011, 'payout headline ' + PO.big);
  const G = await go({ rate: 5, dep: 10000, term: 36, cxGoal: 15000 }); ok('textVsTool', Math.abs(money(cell(G.num, 'Deposit needed')) - 15000 / Math.pow(1.05, 3)) < 0.006, 'goal deposit ' + cell(G.num, 'Deposit needed')); has(C, 'you need to deposit ' + cell(G.num, 'Deposit needed'), 'goal paragraph deposit'); has(C, 'you would need an APY of ' + cell(G.num, 'APY needed'), 'goal paragraph apy'); near('textVsTool', pcts(cell(G.num, 'APY needed'))[0], (Math.pow(1.5, 1 / 3) - 1) * 100, 0.0051, 'goal apy closed form');
  const L = await go({ rate: 4.2, dep: 50000, term: 12, cxLadTot: 50000, ladN: 5, cxLadR: '4.2, 4.1, 4, 3.9, 3.8' }); has(C, 'gives an average APY of ' + cell(L.lad, 'Whole ladder', 1) + ' and ' + cell(L.lad, 'CD 1', 4) + ' coming due after the first year', 'FAQ ladder');
  has(C, 'averages ' + cell(L.lad, 'Whole ladder', 1) + ', and ' + cell(L.lad, 'CD 1', 4) + ' is available after the first year', 'ladder paragraph'); ok('textVsTool', Math.abs(money(cell(L.lad, 'CD 1', 4)) - bal(10000, 0.042, 12)) < 0.006, 'rung 1 closed form'); ok('textVsTool', pcts(cell(L.lad, 'Whole ladder', 1))[0] === 4, 'average APY 4.00% ' + cell(L.lad, 'Whole ladder', 1));
  const CP = await go({ rate: 5, dep: 10000, term: 12, cxB: 4.5, cxBT: 24, cxRoll: 3 }); has(C, 'ends the 2 years at ' + cell(CP.cmp, 'CD A', 4) + ' and ' + cell(CP.cmp, 'CD B', 4), 'FAQ short vs long'); ok('textVsTool', Math.abs(money(cell(CP.cmp, 'CD A', 4)) - bal(bal(10000, 0.05, 12), 0.03, 12)) < 0.006, 'CD A rolled closed form'); ok('textVsTool', Math.abs(money(cell(CP.cmp, 'CD B', 4)) - bal(10000, 0.045, 24)) < 0.006, 'CD B closed form');
  const D5 = await go({ rate: 5, dep: 10000, term: 5, tu: 'years' }); ok('textVsTool', D5.big === usd2(bal(10000, 0.05, 60)), 'five years via years switch ' + D5.big); has(C, '$250,000 per depositor, per bank', 'FDIC text'); has(C, 'FDIC: Understanding Deposit Insurance', 'source named'); has(C, 'CFPB', 'source named 2');

  /* ======== 2. extremes ======== */
  const Z = await go({ rate: 0, dep: 5000, term: 24 }); ok('extremes', Z.big === '$5,000.00' && cell(Z.num, 'Interest earned') === '$0.00', 'zero rate keeps the deposit: ' + Z.big);
  const O = await go({ rate: 12, dep: 1000, term: 1 }); near('extremes', money(O.big), 1000 * Math.pow(1.12, 1 / 12), 0.0051, 'one month at 12% APY');
  const Y50 = await go({ rate: 5, dep: 1000, term: 50, tu: 'years' }); near('extremes', money(Y50.big), 1000 * Math.pow(1.05, 50), 0.0051, '50 years'); ok('extremes', Y50.sch.length === 50, '50 yearly rows ' + Y50.sch.length);
  const Ct = await go({ kind: 'apr', comp: 'cont', rate: 5, dep: 10000, term: 12 }); near('extremes', money(Ct.big), 10000 * Math.exp(0.05), 0.0051, 'continuous compounding is e^r');
  const An = await go({ kind: 'apr', comp: 'annual', rate: 5, dep: 10000, term: 12 }); near('extremes', money(An.big), 10500, 0.0051, 'annual compounding for a year');
  const Ov = await go({ rate: 5, dep: 250001, term: 12 }); ok('extremes', cell(Ov.num, 'FDIC') === 'Over by $1.00', 'FDIC over by one dollar: ' + cell(Ov.num, 'FDIC')); const At = await go({ rate: 5, dep: 250000, term: 12 }); ok('extremes', cell(At.num, 'FDIC') === 'Within the limit', 'FDIC at the limit: ' + cell(At.num, 'FDIC'));
  const Big = await go({ rate: 100, dep: 100, term: 12, cxEw: 1, cxPen: 60 }); ok('extremes', money(cell(Big.ew, 'You receive')) === 0, 'penalty larger than the balance gives $0: ' + cell(Big.ew, 'You receive'));
  const Eq = await go({ rate: 5, dep: 10000, term: 36, cxEw: 12, cxPen: 3, cxNew: 5 }); ok('extremes', /^Never/.test(cell(Eq.ew, 'Months to break even')), 'same new APY never breaks even: ' + cell(Eq.ew, 'Months to break even'));
  const Np = await go({ rate: 5, dep: 10000, term: 36, cxEw: 12, cxPen: 0, cxNew: 6 }); ok('extremes', cell(Np.ew, 'Months to break even') === 'Immediately', 'no penalty and a higher new APY pays at once: ' + cell(Np.ew, 'Months to break even')); near('extremes', money(cell(Np.ew, 'You receive')), bal(10000, 0.05, 12), 0.0051, 'no penalty pays the whole balance');
  const Odd = await go({ rate: 4, dep: 7777.77, term: 13 }); near('extremes', money(Odd.big), 7777.77 * Math.pow(1.04, 13 / 12), 0.0051, '13 months'); ok('extremes', cell(Odd.num, 'Term') === '1 year 1 month', 'term text ' + cell(Odd.num, 'Term')); ok('extremes', Odd.sch.length === 2 && /Year 2 \(1 month\)/.test(Odd.sch[1][0]), 'part year row ' + (Odd.sch[1] || []).join('|'));
  const Dt = await go({ rate: 5, dep: 10000, term: 12, cxStart: '2028-02-29' }); ok('extremes', cell(Dt.num, 'Matures on') === 'Feb 28, 2029', 'leap day plus a year ' + cell(Dt.num, 'Matures on'));
  const Cur = await go({ rate: 5, dep: 300000, term: 12 }); await js([sset('cxCur', 'JPY')]); const J = await read(); ok('extremes', !/\./.test(J.big.replace(/,/g, '')) || /¥|JPY/.test(J.big), 'yen shows no decimals: ' + J.big); await js([sset('cxCur', 'CHF')]); const F = await read(); ok('extremes', /CHF/.test(F.big) && !/\$/.test(F.big + F.sub), 'franc code symbol: ' + F.big); await js([sset('cxCur', 'USD')]); void Cur;

  /* ======== 3. visual ======== */
  await go({ rate: 5, dep: 10000, term: 36, cxEw: 12, cxPen: 3, cxB: 4.5, cxBT: 24, cxC: 4.1, cxCT: 6, cxLadTot: 50000 });
  const sv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#cxChart svg"),s2=document.querySelector("#cxChart2 svg");if(!s||!s2)return null;return {pts:s.querySelector(".cx-curve").getAttribute("points").split(" ").length,gap:s.querySelectorAll(".cx-gap").length,cash:s.querySelectorAll(".cx-cash").length,ew:s.querySelectorAll(".cx-dot-ew").length,end:s.querySelectorAll(".cx-dot-end").length,bars:s2.querySelectorAll("rect").length,best:s2.querySelectorAll(".cx-bar-best").length}})())'));
  ok('visual', !!sv, 'charts drawn'); if (sv) { ok('visual', sv.pts === 49, 'curve has 49 points ' + sv.pts); ok('visual', sv.gap === 1 && sv.cash === 1 && sv.ew === 1 && sv.end === 1, 'penalty gap, cash line, cash-out dot and end dot: ' + JSON.stringify(sv)); ok('visual', sv.bars === 3 && sv.best === 1, 'three bars, one best: ' + JSON.stringify(sv)); }
  const geo = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#cxChart svg"),c=s.querySelector(".cx-curve").getAttribute("points").split(" ").map(function(p){return p.split(",").map(Number)}),e=s.querySelector(".cx-dot-end"),w=s.querySelector(".cx-dot-ew"),b=s.querySelector(".cx-base");return {fx:c[0][0],fy:c[0][1],lx:c[48][0],ly:c[48][1],ex:+e.getAttribute("cx"),ey:+e.getAttribute("cy"),wx:+w.getAttribute("cx"),by:+b.getAttribute("y1")}})())'));
  near('visual', geo.fy, geo.by, 0.11, 'curve starts on the deposit line'); near('visual', geo.lx, geo.ex, 0.11, 'end dot at the end of the curve (x)'); near('visual', geo.ly, geo.ey, 0.11, 'end dot at the end of the curve (y)'); near('visual', (geo.wx - geo.fx) / (geo.lx - geo.fx), 12 / 36, 0.005, 'cash-out dot sits at month 12 of 36');
  const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cxChart2 rect"),function(r){return +r.getAttribute("height")}))')); const cmp = (await read()).cmp.map((r) => money(r[3]));
  ok('visual', bars.length === 3 && cmp.length === 3, 'bars and rows ' + bars.length + '/' + cmp.length); if (bars.length === 3) { const top = Math.max.apply(null, cmp); bars.forEach((h, j) => near('visual', h / (bars[cmp.indexOf(top)] || 1), cmp[j] / top, 0.012, 'bar ' + j + ' height proportional to interest')); }
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cxBody td,#cxBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cxBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cxNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'numbers column is aligned: ' + colR.join(','));
  const lab = await ctx.eval('document.getElementById("cxTermLab").textContent + "|" + document.getElementById("cxBTLab").textContent'); ok('visual', lab === 'Term in months|CD B term in months', 'unit labels follow the switch: ' + lab); await js([sseg('cxTU', 'years')]); const lab2 = await ctx.eval('document.getElementById("cxTermLab").textContent + "|" + document.getElementById("cxRenTLab").textContent'); ok('visual', lab2 === 'Term in years|Renewal term in years', 'unit labels in years: ' + lab2);
  const key = (await read()); ok('visual', /dashed red line/.test(key.key), 'chart note explains the red line: ' + key.key); const sticky = await ctx.eval('document.getElementById("cxMVal").textContent'); ok('visual', /\$/.test(sticky), 'sticky bar shows a value ' + sticky);
  await go({ rate: 5, dep: 10000, term: 36 }); const kk2 = (await ctx.eval('document.querySelectorAll("#cxChart svg .cx-gap").length')); ok('visual', kk2 === 0, 'no penalty gap without an early withdrawal'); const lg = await ctx.eval('document.querySelector("#cxChart .prv-bar-k").textContent'); ok('visual', /Balance/.test(lg) && !/cash out/i.test(lg), 'legend without the cash-out entries: ' + lg);
  return { fails, cats, runs };
};
