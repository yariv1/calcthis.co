/* FINAL GATE script for down-payment-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example table, affordable-home paragraph, PMI paragraph, saving paragraph, conforming limit, FAQ) re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero down, 100% down, zero rate, a huge price, closing costs as an amount, FHA premiums, VA, exactly 20%, just under 20%, cash that does not cover closing, already-saved, never-saved.
   visual:     chart marks re-measured from the DOM against the numbers, table rows, units, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("dpBig"),sub:g("dpSub"),tip:g("dpTip"),hint:g("dpHint"),mval:g("dpMVal"),mlab:g("dpMLab"),lab:g("dpLab"),num:rows("dpNumT"),tbl:rows("dpTblT"),sav:rows("dpSavT"),key:g("dpChartKey"),downUnit:g("dpDownUnit"),closeUnit:g("dpCloseUnit")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0] === label) || rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("dpAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('dpClear');
    const a = [sseg('dpMode', o.mode || 'need'), sseg('dpDU', o.du || 'pct'), sseg('dpCU', o.cu || 'pct'), sset('dpType', o.type || 'conv')];
    ['price', 'down', 'cash', 'close', 'rate', 'term', 'pmi', 'uf', 'mip', 'have', 'save', 'ret', 'grow'].forEach((k) => { if (o[k] !== undefined) a.push(sset('dp' + k[0].toUpperCase() + k.slice(1), o[k])); });
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US'), usd2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  const pmt = (L, ratePct, yrs) => { const r = ratePct / 1200, n = yrs * 12; return r === 0 ? L / n : L * r / (1 - Math.pow(1 + r, -n)); };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); const span = (m) => { const y = Math.floor(m / 12), mm = m - 12 * y; return y === 0 ? plural(mm, 'month') : plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : ''); };

  /* ======== 1. textVsTool ======== */
  const P0 = 400000, clos = (P) => P * 0.03;
  const A = await go({ price: P0, down: 10, close: 3, rate: 6.5, term: 30 });
  ok('textVsTool', A.big === usd0(P0 * 0.1 + clos(P0)), 'cash needed headline ' + A.big);
  has('textVsTool', H, '$400,000 home with 10% down and 3% closing costs takes $52,000 in cash: $40,000 down plus $12,000 of closing costs', 'lead');
  has('textVsTool', C, 'For a $400,000 home at 10% that is $40,000. The cash you need at closing is the down payment plus the closing costs: $40,000 + $12,000 (3% of the price) = $52,000', 'FAQ how to calculate');
  const tot10 = money(cell(A.num, 'Monthly payment')), ins10 = money(cell(A.num, 'PMI a month')), pi10 = pmt(360000, 6.5, 30);
  near('textVsTool', tot10, pi10 + 0.005 * 360000 / 12, 0.0101, 'tool monthly payment closed form'); near('textVsTool', ins10, 150, 0.0051, 'PMI 0.5% of 360,000 / 12');
  has('textVsTool', C, '10% down costs ' + usd2(tot10) + ' a month, ' + usd2(ins10) + ' of it PMI', 'PMI paragraph'); has('textVsTool', C, '10% down gives ' + usd2(tot10) + ' a month with PMI at 0.5% a year', 'FAQ 20% rule');
  [3, 3.5, 5, 10, 20].forEach(async () => {});
  for (const p of [3, 3.5, 5, 10, 20]) { const o = await go({ price: P0, down: p, close: 3, rate: 6.5, term: 30 }); const D = P0 * p / 100; near('textVsTool', money(o.big), D + clos(P0), 0.5001, 'cash at ' + p + '%'); has('textVsTool', C, ps(p) + ' ' + usd0(D) + ' ' + usd0(D + clos(P0)) + ' ' + cell(o.num, 'Monthly payment'), 'worked table row ' + p + '%'); }
  const B20 = await go({ price: P0, down: 20, close: 3, rate: 6.5, term: 30 }); has('textVsTool', C, 'and 20% down costs ' + cell(B20.num, 'Monthly payment'), 'PMI paragraph 20%'); has('textVsTool', C, cell(B20.num, 'Monthly payment') + ' at 20% down with no PMI', 'FAQ 20% payment'); near('textVsTool', money(cell(B20.num, 'Monthly payment')), pmt(320000, 6.5, 30), 0.0051, '20% down payment closed form 2,022.62');
  has('textVsTool', C, 'the balance reaches 80% after ' + cell(A.num, 'PMI can be dropped in'), 'FAQ PMI end'); has('textVsTool', C, cell(A.num, 'PMI can be dropped in') + ' into the 10% example', 'PMI paragraph end');
  const AF = await go({ mode: 'afford', cash: 100000, down: 20, close: 3 }); near('textVsTool', money(AF.big), 100000 / 0.23, 0.5001, 'affordable price closed form'); has('textVsTool', C, '$100,000 buys a ' + AF.big + ' home: ' + cell(AF.num, 'Down payment').split(' ')[0] + ' down and ' + cell(AF.num, 'Closing costs').split(' ')[0] + ' of closing costs', 'afford paragraph'); has('textVsTool', C, 'every dollar of price needs 23% in cash', 'afford 23%');
  has('textVsTool', C, 'so $100,000 buys a ' + AF.big + ' home', 'FAQ afford');
  const AF10 = await go({ mode: 'afford', cash: 100000, down: 10, close: 3 }); has('textVsTool', C, 'the same cash buys a ' + AF10.big + ' home, with a larger loan', 'afford 10% paragraph'); near('textVsTool', money(AF10.big), 100000 / 0.13, 0.5001, 'affordable price at 10% closed form');
  const S = await go({ price: P0, down: 10, close: 3, have: 15000, save: 1000, ret: 4, grow: 3 }); const sv0 = cell(S.sav, 'Time to save it, price unchanged'), sv1 = cell(S.sav, 'Time to save it, price rising');
  has('textVsTool', C, 'in ' + sv0 + '. If the home price rises 3% a year', 'saving paragraph'); has('textVsTool', C, 'it takes ' + sv1 + '. Type your own numbers', 'saving paragraph growth'); has('textVsTool', C, 'in ' + sv0 + ' if the price stays put, and in ' + sv1 + ' if the home price rises 3% a year', 'FAQ saving');
  const rm = Math.pow(1.04, 1 / 12) - 1; let bal = 15000, mths = 0; while (bal < 52000 - 1e-9 && mths < 600) { bal = bal * (1 + rm) + 1000; mths++; } ok('textVsTool', sv0 === span(mths), 'saving months closed form ' + sv0 + ' vs ' + span(mths));
  has('textVsTool', C, '$832,750', 'conforming limit'); has('textVsTool', C, '$1,249,125', 'conforming ceiling'); const J = await go({ price: 900000, down: 5, close: 3 }); ok('textVsTool', cell(J.num, '2026 conforming loan limit') === 'Your loan is over $832,750 (likely a jumbo loan)', 'jumbo flag ' + cell(J.num, '2026 conforming loan limit'));
  has('textVsTool', C, 'FHA loans can start at 3.5%', 'FAQ FHA'); has('textVsTool', C, 'HomeReady at 3%', 'FAQ HomeReady'); ['HUD', 'Fannie Mae', 'CFPB', 'FHFA'].forEach((s) => has('textVsTool', C, s, 'source ' + s)); has('textVsTool', C, 'read 30 December 2026', 'source date');

  /* ======== 2. extremes ======== */
  const Z = await go({ price: 300000, down: 0, close: 0 }); ok('extremes', Z.big === '$0' && cell(Z.num, 'Loan amount') === '$300,000', 'zero down: ' + Z.big);
  const F = await go({ price: 300000, down: 100, close: 0, rate: 6, term: 30 }); ok('extremes', cell(F.num, 'Loan amount') === '$0' && !/NaN|Infinity/.test(F.big + F.sub), 'all cash: ' + F.big + ' / ' + cell(F.num, 'Loan amount'));
  const R0 = await go({ price: 360000, down: 0, close: 0, rate: 0, term: 30 }); near('extremes', money(cell(R0.num, 'Principal and interest a month')), 1000, 0.0051, 'zero rate 360,000 over 30 years');
  const Huge = await go({ price: 99999999999, down: 10, close: 3, rate: 6, term: 30 }); ok('extremes', !/NaN|Infinity|undefined/.test(Huge.big + Huge.sub + Huge.tip), 'huge price: ' + Huge.big);
  const U = await go({ mode: 'afford', cash: 50000, down: 10, close: 5000, cu: 'usd' }); near('extremes', money(U.big), 450000, 0.5001, 'afford with closing as an amount (50,000 - 5,000) / 10%');
  const Pc = await go({ mode: 'pct', price: 500000, cash: 100000, close: 3 }); ok('extremes', Pc.big === '17%', 'down payment % from cash: ' + Pc.big);
  const T1 = await go({ price: 200000, down: 20, close: 0, rate: 12, term: 1 }); near('extremes', money(cell(T1.num, 'Principal and interest a month')), pmt(160000, 12, 1), 0.0051, 'one year at 12%');
  const FH = await go({ price: 300000, down: 3.5, close: 3, rate: 6, term: 30, type: 'fha', uf: 1.75, mip: 0.55 }); const fl = 289500 * 1.0175; near('extremes', money(cell(FH.num, 'Principal and interest a month')), pmt(fl, 6, 30), 0.0051, 'FHA loan with upfront premium'); near('extremes', money(cell(FH.num, 'FHA premium a month')), 0.0055 * fl / 12, 0.0051, 'FHA yearly premium'); near('extremes', money(cell(FH.num, 'FHA upfront premium added to the loan')), 289500 * 0.0175, 0.5001, 'FHA upfront premium');
  const VA = await go({ price: 300000, down: 0, close: 3, type: 'va', rate: 6, term: 30 }); ok('extremes', cell(VA.num, 'Lowest down payment for a VA or USDA loan') === '0%' && cell(VA.num, 'Your down payment') === 'At or above the lowest', 'VA zero down: ' + cell(VA.num, 'Your down payment')); ok('extremes', !cell(VA.num, 'PMI a month'), 'VA has no PMI');
  const E20 = await go({ price: 400000, down: 20, close: 3, rate: 6.5, term: 30 }); ok('extremes', cell(E20.num, 'PMI') === 'Not needed at 20% or more down' && !cell(E20.num, 'PMI a month'), 'exactly 20% needs no PMI: ' + cell(E20.num, 'PMI'));
  const E19 = await go({ price: 400000, down: 19.9, close: 3, rate: 6.5, term: 30 }); ok('extremes', money(cell(E19.num, 'PMI a month')) > 0, 'just under 20% has PMI: ' + cell(E19.num, 'PMI a month'));
  const Lo = await go({ price: 400000, down: 2, close: 3 }); ok('extremes', /^Below the lowest, by 1 percentage points$/.test(cell(Lo.num, 'Your down payment')), 'below the 3% minimum: ' + cell(Lo.num, 'Your down payment'));
  const Cv = await go({ mode: 'afford', cash: 5000, down: 10, close: 9000, cu: 'usd' }); ok('extremes', Cv.big === '—' && /closing costs/.test(Cv.sub), 'cash below closing costs gives a message: ' + Cv.sub);
  const Ov = await go({ price: 100000, down: 150000, du: 'usd' }); ok('extremes', Ov.big === '—' && /more than the home price/.test(Ov.sub), 'down payment above the price: ' + Ov.sub);
  const Al = await go({ price: 400000, down: 10, close: 3, have: 100000, save: 0 }); ok('extremes', cell(Al.sav, 'Time to save it, price unchanged') === 'You already have it', 'already saved: ' + cell(Al.sav, 'Time to save it, price unchanged'));
  const Nv = await go({ price: 400000, down: 10, close: 3, have: 0, save: 0 }); ok('extremes', cell(Nv.sav, 'Time to save it, price unchanged') === 'Not within 50 years', 'never saved: ' + cell(Nv.sav, 'Time to save it, price unchanged'));
  await js([sset('dpCur', 'CHF')]); const Fr = await go({ price: 400000, down: 10, close: 3 }); ok('extremes', /CHF/.test(Fr.big) && !/\$/.test(Fr.big + Fr.sub), 'franc code symbol: ' + Fr.big); await js([sset('dpCur', 'USD')]);

  /* ======== 3. visual ======== */
  await go({ price: P0, down: 10, close: 3, rate: 6.5, term: 30, have: 15000, save: 1000, ret: 4, grow: 3 });
  const g = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#dpChart svg");if(!s)return null;var c=s.querySelector(".dp-curve").getAttribute("points").split(" ").map(function(p){return p.split(",").map(Number)}),d=s.querySelector(".dp-dot"),k=s.querySelector(".dp-cliff");var kx=k?(k.getAttribute("x1")!==null?+k.getAttribute("x1"):+k.getAttribute("x")):null;return {n:c.length,p19:c[19],p39:c[39],dx:+d.getAttribute("cx"),dy:+d.getAttribute("cy"),dots:s.querySelectorAll(".dp-dot").length,cliffs:s.querySelectorAll(".dp-cliff").length,kx:kx}})())'));
  ok('visual', !!g, 'chart drawn'); if (g) { ok('visual', g.n === 60, 'curve has 60 points ' + g.n); ok('visual', g.dots === 1, 'one marker for your down payment ' + g.dots); near('visual', g.dx, g.p19[0], 0.6, 'your dot sits on the 10% point (x)'); near('visual', g.dy, g.p19[1], 0.6, 'your dot sits on the curve at 10% (y)'); ok('visual', g.cliffs === 1, 'one 20% line ' + g.cliffs); near('visual', g.kx, g.p39[0], 0.6, '20% line sits on the 20% point'); }
  const sav = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#dpSavChart svg");if(!s)return null;return {line:s.querySelectorAll(".dp-sav").length,target:s.querySelectorAll(".dp-target").length,reach:s.querySelectorAll(".dp-reach").length}})())'));
  ok('visual', !!sav && sav.line >= 1 && sav.target >= 1 && sav.reach === 1, 'saving chart marks ' + JSON.stringify(sav));
  const cl = await go({ mode: 'need', price: P0, down: 10, close: 3, rate: 6.5, term: 30, type: 'va' }); const noCliff = await ctx.eval('document.querySelectorAll("#dpChart .dp-cliff").length'); ok('visual', noCliff === 0, 'no 20% line for a VA loan ' + noCliff); void cl;
  const T = await go({ price: P0, down: 10, close: 3, rate: 6.5, term: 30 }); ok('visual', T.tbl.length === 6 && T.tbl.filter((r) => /\(yours\)/.test(r[0])).length === 1, 'six rows, one marked yours: ' + T.tbl.length);
  const T2 = await go({ price: P0, down: 12, close: 3, rate: 6.5, term: 30 }); ok('visual', T2.tbl.length === 7 && /^12% \(yours\)$/.test(T2.tbl[4][0]), 'seven rows with yours in sorted place: ' + T2.tbl.map((r) => r[0]).join(','));
  ok('visual', await ctx.eval('document.getElementById("dpDownUnit").textContent') === '%' && T2.mlab === 'Cash needed at closing', 'unit and sticky label in need mode'); const M2 = await go({ mode: 'afford', cash: 100000, down: 20, close: 3 }); ok('visual', M2.mlab === 'Home price you can afford' && /\$/.test(M2.mval), 'sticky label and value in afford mode: ' + M2.mlab + ' ' + M2.mval);
  const M3 = await go({ mode: 'pct', price: 500000, cash: 100000, close: 3 }); ok('visual', M3.mlab === 'Down payment' && M3.mval === '17%', 'sticky in percent mode: ' + M3.mval); const du = await go({ price: P0, down: 40000, du: 'usd', close: 3 }); ok('visual', du.downUnit === '$', 'down unit follows the switch: ' + du.downUnit);
  await go({ price: P0, down: 10, close: 3, rate: 6.5, term: 30, have: 15000, save: 1000 });
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#dpBody td,#dpBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#dpBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#dpNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'numbers column is aligned: ' + colR.join(','));
  const mine = await ctx.eval('document.querySelectorAll("#dpTblT tr.prv-sum").length'); ok('visual', mine === 1, 'one highlighted row ' + mine);
  const sticky = await ctx.eval('document.getElementById("dpMVal").textContent'); ok('visual', /\$/.test(sticky), 'sticky bar shows a value ' + sticky);
  return { fails, cats, runs };
};
