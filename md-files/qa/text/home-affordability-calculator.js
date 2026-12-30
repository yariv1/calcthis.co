/* FINAL GATE script for home-affordability-calculator (md-files/qa/final.js).
   textVsTool: every number in the lead, worked example, rate / income / debt / PMI paragraphs and the FAQ re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero rate, zero down, 100% down, huge income, tiny income, debts over the limit, short and long terms, dollar down payment, cash that stops the price, own ratios, no income in budget mode.
   visual:     bar widths, chart marks, table marks, units, sticky bar, text size, no overflow re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'return {big:g("afBig"),sub:g("afSub"),tip:g("afTip"),hint:g("afHint"),mval:g("afMVal"),mlab:g("afMLab"),lab:g("afLab"),ans:rows("afAnsT"),num:rows("afNumT"),rate:rows("afRateT"),sal:rows("afSalT"),downUnit:g("afDownUnit"),how:g("afHow")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x.t[0] === label); return r ? r.t[col === undefined ? 1 : col] : ''; };
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("afAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('afClear');
    const a = [sseg('afMode', o.mode || 'inc'), sseg('afDU', o.du || 'pct'), sset('afRule', o.rule || 'conv45')];
    ['inc', 'debt', 'bud', 'down', 'rate', 'term', 'tax', 'ins', 'hoa', 'close', 'pmi', 'mip', 'front', 'back', 'oth', 'take', 'cash'].forEach((k) => { if (o[k] !== undefined) a.push(sset('af' + k[0].toUpperCase() + k.slice(1), o[k])); });
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US'), usd2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  /* independent closed form: price for a percentage down payment, tax and insurance typed */
  const K = (r, n) => r === 0 ? 1 / n : (r / 1200) / (1 - Math.pow(1 + r / 1200, -n * 12));
  const priceOf = (H0, o) => { const d = o.down / 100, base = 1 - d, pmi = (o.type === 'conv' && base > 0.8 + 1e-12) ? o.pmi / 1200 * base : 0; return Math.floor((H0 - o.ins / 12 - (o.hoa || 0)) / (base * K(o.rate, o.term) + o.tax / 1200 + pmi) + 1e-7); };
  const EX = { inc: 100000, debt: 500, down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500 };
  const exIn = (o) => Object.assign({}, EX, o), G0 = 100000 / 12;
  const comfH = (inc, debt) => Math.min(0.28 * inc / 12, 0.36 * inc / 12 - debt);

  /* ======== 1. textVsTool ======== */
  const A = await go(EX);
  const P1 = priceOf(comfH(100000, 500), { down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 });
  ok('textVsTool', A.big === usd0(P1) && P1 === 374937, 'headline vs closed form ' + A.big + ' / ' + P1);
  has('textVsTool', H, '$100,000 a year with $500 of debts and 20% down, the 28/36 rule points to a home of about $374,937, at $2,333 a month', 'lead'); has('textVsTool', H, 'A lender may allow up to $530,571', 'lead lender');
  const P45 = priceOf(0.45 * G0 - 500, { down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }); ok('textVsTool', P45 === 530571 && A.ans[1].t[1] === usd0(P45), 'lender price ' + A.ans[1].t[1] + ' / ' + P45);
  has('textVsTool', C, 'a housing budget of $2,333.33 a month and a home of about $374,937', 'FAQ income'); has('textVsTool', C, 'At 45% of income a lender may allow $530,571', 'FAQ lender');
  has('textVsTool', C, '$2,333.33 for housing, and $3,000.00 for all debts, so $2,500.00 for housing after $500 of debts', 'FAQ 28/36'); has('textVsTool', C, 'On $100,000 a year that is $2,333.33 for housing and $3,000.00 for everything, so $2,500.00 for housing after $500 of debts', 'rule section');
  /* worked example rows */
  const FHAo = await go(exIn({ down: 3.5, rule: 'fha', mip: 0 })), VAo = await go(exIn({ down: 0, rule: 'va' }));
  const fhaP = priceOf(Math.min(0.31 * G0, 0.43 * G0 - 500), { down: 3.5, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'fha', mip: 0 }), vaP = priceOf(0.41 * G0 - 500, { down: 0, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'va' });
  ok('textVsTool', money(FHAo.ans[1].t[1]) === fhaP && money(VAo.ans[1].t[1]) === vaP, 'FHA / VA prices vs closed form ' + FHAo.ans[1].t[1] + ' ' + fhaP + ' / ' + VAo.ans[1].t[1] + ' ' + vaP);
  has('textVsTool', C, 'with FHA 3.5% down and 31/43 about ' + usd0(fhaP), 'FAQ FHA'); has('textVsTool', C, 'With 0% down and the 41% limit the example gives about ' + usd0(vaP), 'FAQ VA'); has('textVsTool', C, usd0(fhaP) + ' ' + usd2(money(FHAo.ans[1].t[2])), 'worked table FHA row'); has('textVsTool', C, usd0(vaP) + ' ' + usd2(money(VAo.ans[1].t[2])), 'worked table VA row');
  /* rates */
  const rates = { 5.5: 0, 7.5: 0, 8.5: 0 }; for (const r of Object.keys(rates)) { const o = await go(exIn({ rate: Number(r) })); const p = priceOf(comfH(100000, 500), { down: 20, rate: Number(r), term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }); near('textVsTool', money(o.big), p, 0, 'price at ' + r + '%'); rates[r] = p; }
  has('textVsTool', C, '5.5% buys ' + usd0(rates[5.5]) + ', 6.5% buys $374,937, 7.5% buys ' + usd0(rates[7.5]) + ' and 8.5% buys ' + usd0(rates[8.5]), 'rate paragraph');
  const rt = A.rate.map((r) => money(r.t[1])); ok('textVsTool', rt[0] === 0 || rt.length === 5 && rt[2] === 374937 && rt[1] === rates[5.5] && rt[3] === rates[7.5] && rt[4] === rates[8.5], 'result rate table equals the page paragraph ' + rt.join(','));
  /* debts */
  const dd = {}; for (const d of [0, 1000, 1500]) { const o = await go(exIn({ debt: d })); dd[d] = o; const p = comfH(100000, d) > 0 ? priceOf(comfH(100000, d), { down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }) : null; if (p !== null) near('textVsTool', money(o.big), p, 0, 'price with debts ' + d); }
  ok('textVsTool', dd[0].big === '$374,937', 'no debts gives the same price as $500 (28% binds): ' + dd[0].big); has('textVsTool', C, 'above about $667 a month', 'debts threshold');
  has('textVsTool', C, 'So no other debts and $500 a month both give $374,937, and $1,000 a month gives ' + dd[1000].big + ' and with $1,500 a month ' + dd[1500].big, 'FAQ debts'); has('textVsTool', C, 'so no other debts and $500 a month both give $374,937, and $1,000 a month gives ' + dd[1000].big, 'debts section');
  /* PMI paragraph */
  const dn = {}; for (const d of [5, 10, 20]) { const o = await go(exIn({ down: d })); dn[d] = o; const p = priceOf(comfH(100000, 500), { down: d, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }); near('textVsTool', money(o.big), p, 0, 'price at ' + d + '% down'); }
  has('textVsTool', C, 'a 5% down payment gives a 28/36 price of ' + dn[5].big + ', 10% gives ' + dn[10].big + ' and 20% gives $374,937', 'FAQ down payment'); has('textVsTool', C, 'comfortable price is ' + dn[5].big + ' at 5% down, ' + dn[10].big + ' at 10% and $374,937 at 20%', 'PMI paragraph');
  /* income table in the page */
  const SALS = [60000, 100000, 150000];
  for (const iv of SALS) { const p = priceOf(comfH(iv, 500), { down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }); has('textVsTool', C, usd0(iv) + ' ' + usd0(p), 'price-by-income row ' + iv); }
  has('textVsTool', C, '0.94%', 'median tax'); has('textVsTool', C, '$3,119 on a $332,700 home', 'census figures'); has('textVsTool', C, 'read 30 December 2026', 'source date'); ['Fannie Mae', 'CFPB', 'VA'].forEach((s) => has('textVsTool', C, s, 'source ' + s));

  /* ======== 2. extremes ======== */
  const Z = await go({ inc: 100000, down: 20, rate: 0, term: 30 }); near('extremes', money(Z.big), Math.floor((2333.3333333 ) / (0.8 / 360)), 1.01, 'zero rate closed form');
  const D0 = await go(exIn({ down: 0 })); ok('extremes', money(cell(D0.num, 'Down payment')) === 0 && money(cell(D0.num, 'Loan amount')) === money(D0.big), 'zero down: loan equals price ' + D0.big + ' / ' + cell(D0.num, 'Loan amount'));
  const F100 = await go(exIn({ down: 100 })); ok('extremes', !/NaN|Infinity|undefined/.test(F100.big + F100.sub + F100.tip), '100% down shows no NaN: ' + F100.big);
  const Hg = await go({ inc: 99999999999, down: 20, rate: 6.5, term: 30 }); ok('extremes', !/NaN|Infinity|undefined/.test(Hg.big + Hg.sub + Hg.tip), 'huge income: ' + Hg.big);
  const Ti = await go({ inc: 1000, down: 20, rate: 6.5, term: 30 }); ok('extremes', !/NaN|Infinity|undefined/.test(Ti.big + Ti.sub) && money(Ti.big) < 10000, 'tiny income: ' + Ti.big);
  const Dt = await go(exIn({ debt: 3000 })); ok('extremes', Dt.big === '$0' && /use up 43\.2/.test(Dt.sub) === false && /nothing for housing/.test(Dt.sub), 'debts above the 36% line: ' + Dt.sub);
  const T1 = await go({ inc: 100000, down: 20, rate: 6, term: 1 }); near('extremes', money(T1.big), Math.floor(2333.3333333 / (0.8 * K(6, 1))), 1.01, 'one-year loan closed form');
  const T40 = await go({ inc: 100000, down: 20, rate: 6, term: 40 }); near('extremes', money(T40.big), Math.floor(2333.3333333 / (0.8 * K(6, 40))), 1.01, 'forty-year loan closed form');
  const Du = await go({ inc: 100000, down: 50000, du: 'usd', rate: 6.5, term: 30 }); const Pu = money(Du.big); const pay = (P) => (P - 50000) * K(6.5, 30) + (P - 50000 > 0.8 * P ? 0.005 / 12 * (P - 50000) : 0); const lo = pay(Pu), lo1 = pay(Pu + 1); ok('extremes', lo <= 2333.3334 && lo1 > 2333.3333, 'dollar down: price is the largest that fits ' + Du.big); ok('extremes', Du.downUnit === '$', 'unit follows the switch ' + Du.downUnit);
  const Cs = await go(exIn({ close: 3, cash: 60000 })); near('extremes', money(Cs.big), Math.floor(60000 / 0.23), 0, 'cash 60,000 stops the price at cash / 23%'); ok('extremes', /cash is what stops you/.test(Cs.tip) && /limited by your cash/.test(Cs.sub), 'cash binding is said: ' + Cs.sub);
  const Ow = await go(exIn({ rule: 'own', front: 25, back: 40 })); const Hown = Math.min(0.25 * G0, 0.40 * G0 - 500); near('extremes', money(Ow.ans[1].t[1]), priceOf(Hown, { down: 20, rate: 6.5, term: 30, tax: 1, ins: 1500, type: 'conv', pmi: 0.5 }), 0, 'own ratios 25 / 40'); ok('extremes', Ow.ans[1].t[0] === 'Lender limit: your ratios', 'own ratio label ' + Ow.ans[1].t[0]);
  const Bm = await go({ mode: 'bud', bud: 2500, down: 20, rate: 6.5, term: 30 }); near('extremes', money(Bm.big), Math.floor(2500 / (0.8 * K(6.5, 30))), 1.01, 'budget mode without income'); ok('extremes', Bm.ans.length === 1 && /\$/.test(Bm.big), 'budget mode without income has one answer');
  const Pm = await go(exIn({ down: 10, pmi: 1.2 })); const pmiRow = cell(Pm.num, 'PMI a month'); const Pb = money(Pm.big); near('extremes', money(pmiRow), 0.012 * (Pb * 0.9) / 12, 0.0051, 'PMI rate typed 1.2% of the loan');
  const Ex = await go(exIn({ oth: 800, take: 6000 })); near('extremes', money(cell(Ex.num, 'Left over each month before tax')), Math.max(0, G0 - money(cell(Ex.num, 'Monthly housing payment')) - 500 - 800), 0.0101, 'left over with other costs');

  /* ======== 3. visual ======== */
  await go(EX); const V = await read();
  const bar = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#afBar svg");if(!sv)return null;var r=[].map.call(sv.querySelectorAll(".af-seg"),function(e){return {k:e.getAttribute("data-k"),x:+e.getAttribute("x"),w:+e.getAttribute("width")}});return {segs:r,lims:[].map.call(sv.querySelectorAll(".af-lim"),function(e){return +(e.getAttribute("x1")!==null?e.getAttribute("x1"):e.getAttribute("x"))}),vb:sv.viewBox.baseVal.width}})())'));
  ok('visual', !!bar && bar.segs.length === 3, 'bar has housing, debts and left over: ' + (bar && bar.segs.map((s) => s.k).join(',')));
  if (bar) { const hw = bar.segs.find((s) => s.k === 'house'), dw = bar.segs.find((s) => s.k === 'debt'); const pxPer = (bar.segs.reduce((a, s) => a + s.w, 0)) / 100; near('visual', hw.w / pxPer, 28, 0.05, 'housing segment is 28% of the bar'); near('visual', dw.w / pxPer, 6, 0.05, 'debts segment is 6% (500 of 8,333)'); ok('visual', bar.lims.length === 2 && Math.abs((bar.lims[1] - bar.lims[0]) / pxPer - 8) < 0.1, 'the 28 and 36 marks are 8 points apart: ' + bar.lims.join(',')); }
  const ch = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#afChart svg");if(!s)return null;var c=s.querySelector(".af-curve").getAttribute("points").split(" ").map(function(p){return p.split(",").map(Number)});var d=[].map.call(s.querySelectorAll(".af-dot"),function(e){return [+e.getAttribute("cx"),+e.getAttribute("cy")]});return {n:c.length,mono:c.every(function(p,i){return i===0||p[0]>=c[i-1][0]}),up:c[c.length-1][1]<c[0][1],dots:d,refs:s.querySelectorAll(".af-ref").length}})())'));
  ok('visual', !!ch && ch.n === 41 && ch.mono && ch.up, 'curve has 41 points, runs left to right and upward ' + JSON.stringify(ch && [ch.n, ch.mono, ch.up])); ok('visual', ch && ch.dots.length === 2 && ch.refs === 2, 'two answer dots and the 36% and 45% reference lines: ' + (ch && ch.dots.length + '/' + ch.refs));
  ok('visual', V.ans.length === 2 && V.ans.filter((r) => r.c === 'prv-sum').length === 1 && V.ans[0].c === 'prv-sum', 'answers table marks the headline row'); ok('visual', V.rate.length === 5 && V.rate.filter((r) => r.c === 'prv-sum').length === 1 && /\(yours\)/.test(V.rate[2].t[0]), 'rate table has five rows, yours in the middle');
  ok('visual', V.sal.length === 7 && V.sal.filter((r) => /\(yours\)/.test(r.t[0])).length === 1, 'income table has the seven incomes with yours marked'); const V2 = await go(exIn({ inc: 110000 })); ok('visual', V2.sal.length === 8 && V2.sal.filter((r) => /\(yours\)/.test(r.t[0])).length === 1 && /110,000 \(yours\)/.test(V2.sal[3].t[0]), 'an own income is added in sorted place: ' + V2.sal.map((r) => r.t[0]).join(','));
  ok('visual', V.mlab === 'Home price you can afford' && V.mval === V.big, 'sticky label and value follow the headline'); const Vb = await go({ mode: 'bud', bud: 2500, inc: 100000, down: 20, rate: 6.5, term: 30 }); ok('visual', Vb.mlab === 'Home price you can afford' && Vb.ans.length === 3, 'budget mode with income adds the third answer');
  await go(EX);
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#afBody td,#afBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#afBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#afNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'numbers column is aligned: ' + colR.join(','));
  const wide = await ctx.eval('Math.max.apply(null,[].map.call(document.querySelectorAll("#afBody table"),function(t){return t.getBoundingClientRect().right-document.documentElement.clientWidth}))'); ok('visual', wide <= 0, 'no table is wider than the screen (' + wide + ')');
  const sticky = await ctx.eval('document.getElementById("afMVal").textContent'); ok('visual', /\$374,937/.test(sticky), 'sticky bar shows the value ' + sticky);
  return { fails, cats, runs };
};
