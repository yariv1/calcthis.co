/* FINAL GATE script for the two refinance pages (md-files/qa/final.js).
   textVsTool: the numbers written in the page content re-derived by DRIVING THE TOOL with the example numbers and found in the text.
   extremes:   zero rates, one-month terms, huge balances, a payment barely above the interest, cash above the limit, closed-form checks.
   visual:     chart lines, bars, sticky bar, text size and page width re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const CASH = await ctx.eval('!!document.getElementById("rfValue")');
  const pmt = (P, a, n) => { const r = a / 12; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); };
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', click = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("rfAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};return {big:g("rfBig"),sub:g("rfSub"),tip:g("rfTip"),hint:g("rfHint"),mval:g("rfMVal"),body:document.getElementById("rfBody").style.display,cmp:rows("rfCmpT"),lad:rows("rfLadT"),cash:rows("rfCashT"),tru:rows("rfTrueT"),hel:rows("rfHelT"),now:rows("rfNowT"),keep:g("rfKeepNote"),want:g("rfWantKey"),content:document.querySelector(".content").textContent.replace(/\\s+/g," ")}})())';
  const run = async (pairs, segs) => { const a = [click('rfClear'), openA].concat(Object.entries(segs || {}).map(([k, v]) => seg(k, v))).concat(pairs.map(([k, v]) => set(k, v))); await ctx.eval(a.join(';') + ';1'); runs++; return JSON.parse(await ctx.eval(READ)); };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const row = (rows, l) => rows.find((r) => r[0] === l) || [];

  /* ---- textVsTool ---- */
  const inText = (d, s, msg) => ok('textVsTool', d.content.indexOf(s) >= 0, msg + ': "' + s + '" not in the page text');
  if (!CASH) {
    const d = await run([['rfBal', '18000'], ['rfRate', '12'], ['rfPay', '450'], ['rfNRate', '5.5'], ['rfNTerm', '48'], ['rfFees', '300']]);
    const lo = row(d.cmp, 'Loan amount'), pm = row(d.cmp, 'Monthly payment'), ti = row(d.cmp, 'Total interest'), nt = row(d.cmp, 'Net over the life');
    inText(d, lo[2], 'new loan'); inText(d, pm[2], 'new payment'); inText(d, ti[1], 'old interest'); inText(d, ti[2], 'new interest');
    inText(d, '$' + f2(money(nt[3])), 'net saving'); inText(d, f2(450 - money(pm[2])), 'monthly saving');
    const be = /after (\d+) months/.exec(d.tip); ok('textVsTool', !!be && d.content.indexOf(be[1] + ' months') >= 0, 'break-even months in text');
    const l36 = row(d.lad, '36 months'), l60 = row(d.lad, '60 months'), l48 = row(d.lad, '48 months');
    inText(d, l36[1], 'payment at 36'); inText(d, l60[1], 'payment at 60'); inText(d, l60[3].replace('+', ''), 'net at 60'); inText(d, l36[3].replace('+', ''), 'net at 36'); inText(d, l48[1], 'payment at 48');
    const kp = /gone in ([\d]+ years?(?: \d+ months?)?|\d+ months?)/.exec(d.keep); ok('textVsTool', !!kp && d.content.indexOf(kp[1]) >= 0, 'keep-payment term in text');
    const d2 = await run([['rfBal', '18000'], ['rfRate', '12'], ['rfPay', '450'], ['rfNRate', '5.5'], ['rfNTerm', '48'], ['rfFees', '300'], ['rfDays', '20'], ['rfWant', '1500']]);
    inText(d2, f2(money(row(d2.now, 'Interest for 20 days')[1])), 'interest for 20 days');
    const rm = /must be ([\d.]+)% or lower/.exec(d2.want); ok('textVsTool', !!rm && d2.content.indexOf(rm[1] + '%') >= 0, 'rate for 1500 in text');
  } else {
    const d = await run([['rfValue', '400000'], ['rfBal', '220000'], ['rfRate', '7'], ['rfPay', '1500'], ['rfNRate', '6'], ['rfNTerm', '30'], ['rfFees', '6000'], ['rfHeloc', '8'], ['rfHTerm', '15']], { rfRoll: 'no' });
    const lo = row(d.cmp, 'Loan amount'), pm = row(d.cmp, 'Monthly payment'), ti = row(d.cmp, 'Total interest'), cs = row(d.cash, 'Cash you take'), ch = row(d.cash, 'Cash in hand');
    inText(d, lo[2], 'new loan'); inText(d, pm[2], 'new payment'); inText(d, cs[1], 'cash taken'); inText(d, ch[1], 'cash in hand'); inText(d, ti[1], 'old interest'); inText(d, ti[2], 'new interest');
    const tr = row(d.tru, 'Total interest'); const r0 = (x) => Math.round(x).toLocaleString('en-US'); inText(d, r0(money(tr[1])), 'interest without cash'); inText(d, r0(money(tr[3])), 'cost of the cash');
    inText(d, row(d.hel, 'Monthly payment')[2] ? f2(money(row(d.hel, 'Monthly payment')[2]) - 1500) : 'x', 'home equity payment');
    inText(d, r0(money(row(d.hel, 'Total interest')[2]) - money(ti[1])), 'home equity interest');
    const d2 = await run([['rfValue', '400000'], ['rfBal', '220000'], ['rfRate', '7'], ['rfPay', '1500'], ['rfNRate', '6'], ['rfNTerm', '30'], ['rfFees', '6000']], { rfRoll: 'yes' });
    inText(d2, f2(money(row(d2.cash, 'Most cash you can take')[1])), 'most cash with costs added to the loan');
  }

  /* ---- extremes ---- */
  const base = CASH ? [['rfValue', '400000'], ['rfBal', '220000'], ['rfRate', '7'], ['rfPay', '1500'], ['rfNRate', '6'], ['rfNTerm', '30']] : [['rfBal', '14000'], ['rfRate', '9'], ['rfPay', '400'], ['rfNRate', '5.9'], ['rfNTerm', '48']];
  const over = (o) => { const m = {}; base.forEach(([k, v]) => { m[k] = v; }); Object.entries(o).forEach(([k, v]) => { m[k] = v; }); return Object.entries(m); };
  const clean = (d, msg) => { ok('extremes', !/NaN|undefined|Infinity/.test(d.big + d.sub + d.tip + JSON.stringify(d.cmp)), msg + ' shows NaN/undefined/Infinity'); };
  { const d = await run(over({ rfRate: '0', rfNRate: '0' }), {}); clean(d, 'zero rates'); const x = row(d.cmp, 'Monthly payment'); near('extremes', money(x[2]), CASH ? (d.cash.length ? money(row(d.cmp, 'Loan amount')[2]) / 360 : 0) : 14000 / 48, 0.006, 'zero-rate payment'); }
  { const d = await run(over({ rfNTerm: CASH ? '1' : '1' }), {}); clean(d, 'one period term'); const ln = money(row(d.cmp, 'Loan amount')[2]); near('extremes', money(row(d.cmp, 'Monthly payment')[2]), pmt(ln, CASH ? 0.06 : 0.059, CASH ? 12 : 1), 0.006, 'one-period payment'); }
  { const d = await run(over({ rfBal: '9999999', rfPay: '99999' }), {}); clean(d, 'huge balance'); ok('extremes', d.body !== 'none' || d.hint.length > 0, 'huge balance neither result nor hint'); }
  { const d = await run(over({ rfBal: '100', rfPay: '50' }), {}); clean(d, 'tiny balance'); }
  { const d = await run(over({ rfPay: CASH ? '1284' : '106' }), {}); clean(d, 'payment barely above interest'); ok('extremes', d.body !== 'none' || d.hint.length > 0, 'barely-above payment neither result nor hint'); }
  { const d = await run(over({ rfNRate: '100' }), {}); clean(d, '100% new rate'); }
  { const d = await run(over({ rfRate: '100', rfPay: CASH ? '20000' : '5000' }), {}); clean(d, '100% current rate'); }
  { const d = await run(over({ rfNTerm: CASH ? '50' : '600' }), {}); clean(d, 'longest term'); ok('extremes', d.lad.length > 3, 'ladder rows at the longest term'); }
  { const d = await run(over({ rfFees: '5000' }), {}); clean(d, 'large fees'); }
  if (CASH) {
    const d = await run(over({ rfCash: '900000', rfFees: '1000' }), {}); clean(d, 'cash above limit'); ok('extremes', /above the limit|above the most/.test(d.tip + d.content), 'cash above the limit is flagged'); ok('extremes', d.body !== 'none', 'cash above the limit still shows a result');
    const e = await run(over({ rfValue: '200000' }), {}); clean(e, 'no room for cash'); near('extremes', money(row(e.cash, 'Cash in hand')[1]), 0 - 0, 0.006, 'no cash at 80% of 200k with 220k owed');
    const f = await run(over({ rfLtv: '100', rfFees: '0' }), {}); near('extremes', money(row(f.cash, 'Most cash you can take')[1]), 180000, 0.006, 'LTV 100');
  } else {
    const d = await run(over({ rfDown: '20000' }), {}); clean(d, 'down payment above the balance'); ok('extremes', d.body !== 'none', 'oversized down payment keeps the result');
    const e = await run(over({ rfCash: '5000', rfDown: '1000', rfFees: '200' }), {}); const ln = money(row(e.cmp, 'Loan amount')[2]); near('extremes', ln, 14000 - 1000 + 5000 + 200, 0.006, 'loan amount with cash, down payment and rolled fees');
  }

  /* ---- visual ---- */
  const d = await run(over(CASH ? { rfFees: '6000' } : { rfFees: '300' }), {});
  const m = JSON.parse(await ctx.eval('JSON.stringify((function(){var q=function(s){return document.querySelectorAll(s)};var tiny=0;[].forEach.call(q("#rfBody *"),function(e){if(e.children.length===0&&e.textContent.trim()){var fs=parseFloat(getComputedStyle(e).fontSize);if(fs<11)tiny++}});var segw=0;[].forEach.call(q("#rfBar .rf-bar"),function(b){var t=0;[].forEach.call(b.children,function(i){t+=parseFloat(i.style.width)||0});segw=Math.max(segw,t)});var l1=q("#rfChart .rf-l-cur"),l2=q("#rfChart .rf-l-new");return {svg:q("#rfChart svg").length,l1:l1.length?l1[0].getAttribute("points").split(" ").length:0,l2:l2.length?l2[0].getAttribute("points").split(" ").length:0,bars:q("#rfBar .rf-bar").length,segw:segw,tiny:tiny,sw:document.documentElement.scrollWidth,iw:window.innerWidth,mbar:(document.getElementById("rfMVal")||{}).textContent,big:document.getElementById("rfBig").textContent,keys:q("#rfChart .rf-key span").length,svgtext:[].map.call(q("#rfChart svg text"),function(t){return parseFloat(t.getAttribute("font-size"))})}})())'));
  ok('visual', m.svg === 1, 'one chart'); ok('visual', m.l1 > 5 && m.l2 > 5, 'both balance lines have points'); ok('visual', m.bars === 2, 'two money bars');
  ok('visual', m.segw <= 100.01 && m.segw > 50, 'money bar widths within 100% (' + m.segw + ')'); ok('visual', m.tiny === 0, 'text below 11px: ' + m.tiny);
  ok('visual', m.sw <= m.iw + 1, 'page wider than the viewport'); ok('visual', m.mbar === m.big, 'sticky bar equals the headline');
  ok('visual', m.svgtext.every((s) => s >= 11), 'chart text size'); ok('visual', m.keys >= 2, 'chart key');
  const be = /pay back after (\d+) months/.exec(d.tip); ok('visual', !be || /Break-even/.test(await ctx.eval('document.querySelector("#rfChart .rf-key").textContent')) || +be[1] > 600, 'break-even marked on the chart');
  ok('visual', await ctx.eval('document.querySelectorAll("#rfLadT tbody tr.rf-click").length') >= 5, 'ladder rows clickable');
  ok('visual', await ctx.eval('(function(){var s=document.querySelector("#rfChart svg").getBoundingClientRect();return s.width>150&&s.height>100})()'), 'chart has a size');
  ok('visual', await ctx.eval('document.getElementById("rfBody").getBoundingClientRect().width<=window.innerWidth'), 'result card fits');
  return { fails, cats, runs };
};
