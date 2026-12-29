/* FINAL GATE script for irr-calculator (md-files/qa/final.js).
   textVsTool: every number in the page text (lead, worked example, account table, XIRR example, two IRRs, what it takes, quarterly, FAQ) re-derived by DRIVING THE TOOL and closed forms typed here.
   extremes: 0% IRR, single in / single out closed form, one day, 100 years, weekly, 60 rows, negative IRR, huge multiples.
   visual: chart marks re-measured from the DOM, tables, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};var cnt=function(s){return document.querySelectorAll(s).length};' +
    'return {big:g("irBig"),sub:g("irSub"),tip:g("irTip"),hint:g("irHint"),mval:g("irMVal"),num:rows("irNumT"),what:rows("irWhatT"),time:rows("irTimeT"),flow:rows("irFlowT"),key:g("irChartKey"),key2:g("irChart2Key"),how:g("irHow"),svgs:cnt("#irChart svg"),svg2:cnt("#irChart2 svg"),bars:cnt("#irChart rect.ir-in,#irChart rect.ir-out"),end:cnt("#irChart .ir-end"),dots:cnt("#irChart2 .ir-dot-irr"),you:cnt("#irChart2 .ir-dot-you"),curve:(document.querySelector("#irChart2 polyline")||{getAttribute:function(){return ""}}).getAttribute("points").split(" ").length}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const pv = (t) => parseFloat(String(t).replace(/,/g, '').replace('−', '-'));
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pc = (x) => (x < 0 ? '−' : '') + f2(Math.abs(x) * 100) + '%';
  const goList = async (c0, rows, o) => {
    o = o || {}; await ctx.eval('(function(){var a=document.getElementById("irAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'); await ctx.click('irClear'); await ctx.eval(sseg('irMode', 'list') + ';1');
    for (let k = 5; k < rows.length; k++) await ctx.click('irAdd');
    const a = [sset('irPU', o.pu || 'years'), sset('irTim', o.tim || 'end'), sset('irC0', c0), sset('irHur', o.hur === undefined ? '' : o.hur)]; rows.forEach((v, j) => a.push(sset('irC' + (j + 1), v))); await js(a); runs++; return read();
  };
  const goDates = async (rows) => {
    await ctx.eval('(function(){var a=document.getElementById("irAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'); await ctx.click('irClear'); await ctx.eval(sseg('irMode', 'dates') + ';1');
    for (let k = 4; k < rows.length; k++) await ctx.click('irDAdd');
    const a = []; rows.forEach((r, k) => { a.push(sset('irDt' + k, r[0])); a.push(sset('irAm' + k, r[1])); }); await js(a); runs++; return read();
  };
  const goDep = async (I, Y, M, End, A, dw, f, when) => {
    await ctx.eval('(function(){var a=document.getElementById("irAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'); await ctx.click('irClear'); await ctx.eval(sseg('irMode', 'dep') + ';1');
    await js([sset('irInit', I), sset('irYrs', Y), sset('irMos', M), sset('irEnd', End), sset('irAmt', A), sseg('irDW', dw), sset('irFq', f), sseg('irWhen', when)]); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => (x < 0 ? '−' : '') + '$' + Math.round(Math.abs(x)).toLocaleString('en-US'), usd2 = (x) => (x < 0 ? '−' : '') + '$' + f2(Math.abs(x));

  /* ===== 1. textVsTool ===== */
  const A = await goList(5000, [1300, 1300, 1300, 1300, 1300]);
  ok('textVsTool', A.big === '9.43%', 'headline ' + A.big); has(H, '9.43% a year', 'lead'); has(H, '$5,000', 'lead put in'); has(H, '$1,300 a year for 5 years', 'lead flows');
  let lo = 0, hi = 1; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2, v = -5000 + [1, 2, 3, 4, 5].reduce((q, j) => q + 1300 / Math.pow(1 + m, j), 0); if (v > 0) lo = m; else hi = m; } const x1 = (lo + hi) / 2; near('textVsTool', x1, pv(A.big) / 100, 0.00006, 'bisection vs headline');
  for (let k = 0; k < 6; k++) { const v = k === 0 ? -5000 : 1300, df = Math.pow(1 + x1, -k); has(C, usd2(v * df), 'worked example row ' + k); has(C, df.toFixed(4), 'discount factor ' + k); }
  has(C, 'Discount factor at ' + A.big, 'worked example heading');
  A.flow.forEach((r, k) => { has(C, r[3], 'account table row ' + k + ' ' + r[3]); has(C, r[2], 'growth row ' + k); });
  ok('textVsTool', C.indexOf('$1,500 of gain on $5,000 over 5 years is 6.00% a year') >= 0, 'simple average sentence');
  const S = await goList(5000, [1300, 1300, 1300, 1300, 1300]); ok('textVsTool', cell(S.num, 'Simple average') === '6.00% a year' || /^6\.00%/.test(cell(S.num, 'Simple average')), 'simple average ' + cell(S.num, 'Simple average'));
  const N5 = await goList(5000, [1300, 1300, 1300, 1300, 1300], { hur: 12 });
  const needT = (N5.what.find((r) => /^For 12\.00%/.test(r[0])) || [])[1]; has(C, 'would have to be ' + needT + ' instead of $1,300', 'payout needed for 12%');
  const L70 = N5.what.find((r) => /^30% less/.test(r[0])); has(C, '(' + usd0(910) + ') lowers the IRR to ' + L70[2].replace(' a year', ''), '30% less');
  const LT = await goList(5000, [1300, 1300, 1300, 1300, 0, 1300], {}); has(C, 'receiving it a year late lowers it to ' + LT.big, 'a year late (flow in year 6)');
  const ER = await goList(5000, [1300, 1300, 1300, 1300 + 1300]); has(C, 'a year early raises it to ' + ER.big, 'a year early');
  /* the 'a year late' row of the time table */
  const tm = A.time.find((r) => /^1 year later/.test(r[0])); ok('textVsTool', tm && tm[1] === LT.big + ' a year', 'time table 1 year later ' + (tm && tm[1]) + ' vs ' + LT.big);
  const MS = await goDates([['2008-01-01', 10000], ['2008-03-01', 2750], ['2008-10-30', 4250], ['2009-02-15', 3250], ['2009-04-01', 2750]]);
  ok('textVsTool', MS.big === '37.34%', 'Microsoft XIRR ' + MS.big); has(C, 'the XIRR is 37.34%', 'XIRR text');
  const MP = await goList(10000, [2750, 4250, 3250, 2750]); ok('textVsTool', C.indexOf('would give ' + MP.big + '.') >= 0, 'MSP ' + MP.big);
  const PAx = await goList(10000, [0, 0, 0, 0, 15000]), PBx = await goList(10000, [3000, 3000, 3000, 3000, 3000]);
  has(C, 'the IRR is ' + PAx.big, 'project A'); has(C, 'it is ' + PBx.big, 'project B');
  const M2 = await goList(10, [21, -11]); has(C, '0.00% and 10.00%', 'two IRRs'); ok('textVsTool', /2 IRRs found/.test(M2.sub), 'two IRR warning');
  const Q = await goList(5000, Array(20).fill(325), { pu: 'quarters' }); has(C, 'the IRR is ' + Q.big + ' a year', 'quarterly'); const qr = (Math.pow(1 + pv(cell(Q.num, 'Internal rate')) / 100, 0.25) - 1); has(C, '(about ' + pc(qr) + ' each quarter)', 'quarter rate');
  const D = await goDep(10000, 2, 6, 15000, 100, 'dep', 12, 'end'); has(C, 'earns ' + D.big + ' a year', 'deposit example');
  for (const q of ['What is IRR?']) { has(C, 'that rate is 9.43% a year', 'FAQ 1'); }

  /* ===== 2. extremes ===== */
  const Z = await goList(1000, [1000]); ok('extremes', Z.big === '0.00%', 'zero IRR ' + Z.big);
  for (const [i, o, y] of [[1000, 2000, 1], [1000, 1500, 3], [100, 100000, 10], [5000, 4000, 2]]) { const r = await goList(i, [o], {}); await ctx.eval(sseg('irMode', 'list') + ';1'); const k = await goList(i, Array(y - 1).fill(0).concat([o])); near('extremes', pv(k.big) / 100, Math.pow(o / i, 1 / y) - 1, 0.00006, 'closed form ' + i + ' -> ' + o + ' in ' + y); void r; }
  const Dd = await goDates([['2024-01-01', 1000], ['2024-01-02', 1010]]); near('extremes', pv(Dd.big) / 100, Math.pow(1.01, 365) - 1, 0.01 * Math.pow(1.01, 365) * 0.0001, 'one day 1%'); ok('extremes', /^\d/.test(Dd.big) , 'one-day headline');
  const Y100 = await goDep(1000, 100, 0, 5000, 10, 'dep', 52, 'end'); ok('extremes', /%/.test(Y100.big) && Y100.num.length > 5, '100 years weekly ' + Y100.big);
  const Wk = await goDep(10000, 2, 6, 15000, 100, 'dep', 52, 'end'); near('extremes', pv(Wk.big), -22.26, 0.0051, 'calculator.net weekly');
  const Neg = await goList(5000, [100, 100, 100, 100, 100]); ok('extremes', /^−/.test(Neg.big), 'negative IRR ' + Neg.big);
  const Big = await goList(1, [1000000]); ok('extremes', /%/.test(Big.big) && Big.body !== false, 'huge multiple ' + Big.big);
  const R60 = await goList(1000, Array(60).fill(30), { pu: 'months' }); ok('extremes', /%/.test(R60.big) && R60.flow.length === 61, '60 rows ' + R60.big + ' flow rows ' + R60.flow.length);
  const Sx = await goList(10000, [3000, 4000, 5000, 3000], { hur: 10 }); ok('extremes', Sx.big === '18.03%' && cell(Sx.num, 'Modified') === '14.74% a year' && cell(Sx.num, 'Total at your') === '$1,838.67', 'Snowball example ' + Sx.big + ' ' + cell(Sx.num, 'Modified') + ' ' + cell(Sx.num, 'Total at your'));
  const Sd = await goDates([['2027-01-01', 10000], ['2028-01-01', 3000], ['2029-01-01', 4000], ['2030-01-01', 5000], ['2031-01-01', 3000]]); near('extremes', pv(Sd.big), 18.01, 0.0051, 'Snowball XIRR 18.01%');

  /* ===== 3. visual ===== */
  const V = await goList(5000, [1300, 1300, 1300, 1300, 1300], { hur: 10 });
  ok('visual', V.svgs === 1 && V.svg2 === 1, 'two chart svgs ' + V.svgs + '/' + V.svg2); ok('visual', V.bars === 6, '6 cash-flow bars ' + V.bars); ok('visual', V.end === 1, 'end dot'); ok('visual', V.dots === 1, 'IRR dot on the curve ' + V.dots); ok('visual', V.you === 1, 'target-rate dot ' + V.you); ok('visual', V.curve === 49, 'curve points ' + V.curve);
  const M3 = await goList(10, [21, -11]); ok('visual', M3.dots === 2, 'two IRR dots ' + M3.dots);
  const nh = await goList(5000, [1300, 1300, 1300, 1300, 1300]); ok('visual', nh.you === 0, 'no target dot without a rate');
  const fs = JSON.parse(await ctx.eval('JSON.stringify((function(){var m=1e9,n=0;[].forEach.call(document.querySelectorAll("#irChart text,#irChart2 text"),function(e){var b=e.getBoundingClientRect();if(!b.width)return;n++;var s=parseFloat(getComputedStyle(e).fontSize)*(b.width/(e.getComputedTextLength?e.getComputedTextLength()||b.width:b.width));if(s<m)m=s});return {n:n,min:m}})())'));
  ok('visual', fs.n >= 8, 'chart labels ' + fs.n); ok('visual', fs.min >= 11, 'chart text rendered at least 11px, smallest ' + fs.min);
  const body = JSON.parse(await ctx.eval('JSON.stringify({w:document.documentElement.scrollWidth,vw:window.innerWidth,tb:[].map.call(document.querySelectorAll("#irBody table"),function(t){return t.getBoundingClientRect().width<=document.getElementById("irBody").getBoundingClientRect().width+1}),mb:document.getElementById("irMVal").textContent})'));
  ok('visual', body.w <= body.vw + 1, 'no horizontal overflow ' + body.w + ' vs ' + body.vw); ok('visual', body.tb.length >= 4 && body.tb.every(Boolean), 'tables fit ' + JSON.stringify(body.tb)); ok('visual', body.mb === nh.big, 'sticky bar shows the headline ' + body.mb);
  const small = JSON.parse(await ctx.eval('JSON.stringify([].filter.call(document.querySelectorAll(".content p,.content li,.content td,#irBody td,#irBody p"),function(e){return e.getBoundingClientRect().width>0&&parseFloat(getComputedStyle(e).fontSize)<12}).length)'));
  ok('visual', small === 0, 'text under 12px: ' + small); ok('visual', nh.key.length > 40 && nh.key2.length > 40 && nh.how.length > 80, 'key texts and steps present');
  ok('visual', nh.flow.length === 6, 'account rows ' + nh.flow.length); ok('visual', money(nh.flow[5][3]) === 0, 'account ends at zero ' + nh.flow[5][3]);
  return { fails, cats, runs };
};
