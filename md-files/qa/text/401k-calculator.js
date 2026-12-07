/* FINAL GATE script for 401k-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, limits, match table, withdrawals, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   limit edges by age and year, additions cap, pay cap, timing closed forms, huge values (closed forms typed here, no engine code reused).
   visual:     chart polygons, limit bar and match bar widths, legend, sticky bar and text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("k4Big"),sub:g("k4Sub"),tip:g("k4Tip"),hint:g("k4Hint"),mval:g("k4MVal"),split:rows("k4Split"),lim:rows("k4LimT"),sched:rows("k4Sched"),draw:rows("k4Draw"),matchT:rows("k4MatchTbl"),earlyT:rows("k4EarlyT"),tradT:rows("k4TradT"),goalT:g("k4GoalT"),lastT:g("k4LastT"),limText:g("k4LimText"),matchText:g("k4MatchT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("k4Clear")', '(function(){var a=document.getElementById("k4AdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("k4Mode","' + (o.monthly !== undefined ? 'amt' : 'pct') + '")', '__qa.seg("k4When","' + (o.when || 'mid') + '")', '__qa.seg("k4Comp","' + (o.comp || 'yearly') + '")', '__qa.set("k4Year","' + (o.year || 2026) + '")'];
    [['age', 'k4Age'], ['ret', 'k4Ret'], ['rate', 'k4Rate'], ['sal', 'k4Sal'], ['pct', 'k4Amt'], ['monthly', 'k4Amt'], ['bal', 'k4Bal'], ['mpct', 'k4MPct'], ['mlim', 'k4MLim'], ['life', 'k4Life'], ['raise', 'k4Raise'], ['fee', 'k4Fee'], ['infl', 'k4Infl'], ['ps', 'k4PS'], ['goal', 'k4Goal'], ['take', 'k4Take'], ['taxNow', 'k4TaxNow'], ['taxRet', 'k4TaxRet'], ['eamt', 'k4EAmt'], ['efed', 'k4EFed'], ['est', 'k4ESt']].forEach(([k, id]) => { if (o[k] !== undefined) js.push('__qa.set("' + id + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const row = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? money(r[col === undefined ? 1 : col]) : NaN; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const BASE = { age: 30, ret: 65, rate: 6, sal: 75000, bal: 35000, pct: 10, mpct: 50, mlim: 3, raise: 3, infl: 3 };
  const mk = (x) => Object.assign({}, BASE, x);

  if (!ctx.mobile) {
    /* ======== 1. textVsTool ======== */
    const A = await go(BASE); const bal = money(A.big), real = money(A.sub);
    has(H, usd0(bal) + ' at 65', 'lead balance'); has(H, usd0(real) + ' in today’s money', 'lead real');
    has(C, 'Put in by you, plus the money already there ' + usd0(row(A.split, 'Money you put in') + 35000), 'example own'); has(C, 'Added by your employer ' + usd0(row(A.split, 'Money your employer adds')), 'example employer');
    has(C, 'Growth ' + usd0(row(A.split, 'Growth')), 'example growth'); has(C, 'Balance at 65 ' + usd0(bal), 'example balance'); has(C, 'In today’s money ' + usd0(real), 'example real');
    const N = await go(mk({ mpct: 0, mlim: 0 })); has(C, 'Without the match the same plan reaches ' + usd0(money(N.big)) + ', ' + usd0(Math.round(bal) - Math.round(money(N.big))) + ' less', 'example no match');
    const E1 = await go(mk({ when: 'end' })); const M1 = await go(mk({ when: 'end', comp: 'monthly' }));
    has(C, 'the balance would be ' + usd0(money(E1.big)) + '; with monthly steps, ' + usd0(money(M1.big)), 'example timing variants');
    has(C, 'reach ' + usd0(bal) + ' at 65, or ' + usd0(real) + ' in today’s money at 3% inflation', 'FAQ balance at 65');
    const F = await go(mk({ fee: 1 })); has(C, 'from ' + usd0(bal) + ' to ' + usd0(money(F.big)) + ', ' + usd0(Math.round(bal) - Math.round(money(F.big))) + ' less', 'FAQ fees');
    const P3 = await go(mk({ mlim: 6, pct: 3 })), P6 = await go(mk({ mlim: 6, pct: 6 }));
    has(C, 'putting in only 3% earns ' + usd0(row(P3.matchT, 'You get', 1)) + ' in the first year, against ' + usd0(row(P3.matchT, 'Full match', 1)) + ' for the full match', 'FAQ match first year');
    has(C, 'Over 35 years with 3% raises that is ' + usd0(row(P3.matchT, 'Left on the table', 2)) + ' of match you never receive', 'FAQ match lost'); has(C, 'ends at ' + usd0(money(P6.big)) + ' instead of ' + usd0(money(P3.big)), 'FAQ 6% vs 3%');
    for (const [c, k] of [[1, 'k1'], [10, 'k10']]) { const s = await go(mk({ pct: c, ret: 31, bal: 0, raise: 0, infl: undefined })); has(C, (c===1?'Put in 1% and you get ':'put in 10% and you still get ') + usd0(row(s.matchT, 'You get', 1)), 'match text ' + k); }
    for (const c of [1, 3, 6, 10]) { const s = await go({ age: 30, ret: 31, rate: 6, sal: 75000, pct: c, mpct: 50, mlim: 6 }); has(C, c + '% ' + usd0(row(s.matchT, 'You get', 1)) + ' ' + usd0(row(s.matchT, 'Left on the table', 1)), 'match table row ' + c); }
    /* withdrawals */
    const d = A.draw; const fixM = row(d, 'Same every month'), fixY = row(d, 'Same every year', 2), powM = row(d, 'Same buying power'), ruleM = row(d, '4% of balance'), powToday = row(d, 'Same buying power', 3);
    has(C, usd0(bal) + ' over 20 years at 6% gives ' + usd0(fixM) + ' a month the same every month, ' + usd0(fixY) + ' a year the same every year, or ' + usd0(powM) + ' a month in the first year', 'withdrawal paragraph');
    has(C, 'the buying power of ' + usd0(powToday) + ' a month today', 'buying power today'); has(C, 'The 4% of the balance rule of thumb gives ' + usd0(ruleM) + ' a month', 'rule of thumb');
    has(C, 'the same amount every month is ' + usd0(fixM) + ', or ' + usd0(fixY) + ' a year', 'FAQ draw'); has(C, 'the first month is ' + usd0(powM), 'FAQ draw power');
    const L = await go(mk({ take: Math.round(fixM) })); ok('textVsTool', /lasts 20 years/.test(L.lastT), 'FAQ lasts 20 years at the fixed monthly amount: ' + L.lastT);
    const G = await go(mk({ goal: 5000 })); const need = G.goalT.match(/needs (\$[\d,]+) at 65/), pc = G.goalT.match(/takes ([\d.]+)% of your pay/);
    ok('textVsTool', !!need && !!pc, 'goal text ' + G.goalT); if (need && pc) { has(C, 'needs ' + need[1] + ' at 65 in the example', 'FAQ goal need'); has(C, pc[1] + '% for the example', 'FAQ goal percent'); }
    const W = await go(mk({ eamt: 10000, efed: 22, est: 5 })); has(C, 'leaves ' + usd0(row(W.earlyT, 'You receive')) + ' after ' + usd0(row(W.earlyT, 'Federal tax')) + ' federal tax, ' + usd0(row(W.earlyT, 'State and local')) + ' state tax and the ' + usd0(row(W.earlyT, 'Extra 10%')) + ' extra tax', 'early paragraph'); has(C, 'you receive ' + usd0(row(W.earlyT, 'You receive')), 'FAQ early');
    /* limits in the text, per year and age */
    const LT = {};
    for (const y of [2025, 2026, 2027]) { const s = await go({ age: 30, ret: 31, rate: 0, sal: 500000, pct: 1, year: y }); LT[y] = { ded: row(s.lim, 'You can defer'), tot: row(s.lim, 'You and your employer together'), comp: row(s.lim, 'Pay counted'), cu: row(s.lim, 'Catch-up at 50 and over'), sup: row(s.lim, 'Catch-up at ages 60 to 63') }; }
    for (const y of [2025, 2026, 2027]) has(C, usd0(LT[y].ded), 'limit ' + y + ' defer');
    has(C, 'You can defer ' + usd0(LT[2027].ded) + ' ' + usd0(LT[2026].ded) + ' ' + usd0(LT[2025].ded), 'limits table defer row'); has(C, 'Catch-up, age 50 and over ' + usd0(LT[2027].cu) + ' ' + usd0(LT[2026].cu) + ' ' + usd0(LT[2025].cu), 'limits table catch-up row');
    has(C, 'Catch-up, ages 60 to 63 ' + usd0(LT[2027].sup) + ' ' + usd0(LT[2026].sup) + ' ' + usd0(LT[2025].sup), 'limits table 60 to 63 row'); has(C, 'You and your employer together ' + usd0(LT[2027].tot) + ' ' + usd0(LT[2026].tot) + ' ' + usd0(LT[2025].tot), 'limits table total row'); has(C, 'Pay your plan can count ' + usd0(LT[2027].comp) + ' ' + usd0(LT[2026].comp) + ' ' + usd0(LT[2025].comp), 'limits table pay row');
    for (const [age, yr] of [[55, 2026], [62, 2026]]) { const s = await go({ age, ret: age + 1, rate: 0, sal: 500000, pct: 100, year: yr }); has(C, 'up to ' + usd0(money(s.big)), 'limit sentence age ' + age); }
    const H1 = await go({ age: 50, ret: 65, rate: 6, sal: 200000, pct: 20 }); has(C, 'ends at 6% ... '.slice(0, 0) + usd0(money(H1.big)), 'age 50 high pay balance');
    const H2 = await go({ age: 60, ret: 64, rate: 6, sal: 120000, pct: 30 }); has(C, usd0(money(H2.big)) + ' is the balance at 64', 'age 60 balance');
    has(C, 'in 2026 you can defer up to ' + usd0(LT[2026].ded + LT[2026].cu), 'defer with catch-up');
  }

  /* ======== 2. extremes (closed forms typed here) ======== */
  {
    const one = async (o, exp, tag, tol) => { const s = await go(o); near('extremes', money(s.big), exp, tol === undefined ? 0.51 : tol, tag); return s; };
    await one({ age: 40, ret: 41, rate: 0, sal: 100000, pct: 10, when: 'end' }, 10000, 'one year, no return, 10% of 100,000');
    await one({ age: 40, ret: 41, rate: 0, sal: 100000, pct: 10, mpct: 100, mlim: 5, when: 'end' }, 15000, 'match 100% of first 5%');
    await one({ age: 40, ret: 42, rate: 10, sal: 100000, monthly: 100, bal: 1000, when: 'end' }, (1000 * 1.1 + 1200) * 1.1 + 1200, 'two years at 10%, end of year');
    await one({ age: 40, ret: 42, rate: 10, sal: 100000, monthly: 100, bal: 1000, when: 'start' }, (1000 + 1200) * 1.1 * 1.1 + 1200 * 1.1, 'two years, start of year');
    await one({ age: 40, ret: 41, rate: 10, sal: 100000, monthly: 100, bal: 1000, when: 'mid' }, 1000 * 1.1 + 1200 * 1.05, 'one year, through the year');
    const mo = 1.1 / 12; { let b = 1000; for (let i = 0; i < 12; i++) b = b * (1 + 0.10 / 12) + 100; await one({ age: 40, ret: 41, rate: 10, sal: 100000, monthly: 100, bal: 1000, when: 'end', comp: 'monthly' }, b, 'one year, monthly steps'); }
    for (const [age, yr, exp] of [[49, 2026, 24500], [50, 2026, 32500], [59, 2026, 32500], [60, 2026, 35750], [63, 2026, 35750], [64, 2026, 32500], [49, 2025, 23500], [50, 2025, 31000], [60, 2025, 34750], [49, 2027, 25500], [60, 2027, 37250], [64, 2027, 34000]]) await one({ age, ret: age + 1, rate: 0, sal: 1000000, pct: 100, year: yr, when: 'end' }, exp, 'limit age ' + age + ' year ' + yr);
    await one({ age: 30, ret: 31, rate: 0, sal: 1000000, pct: 100, mpct: 100, mlim: 100, when: 'end' }, 24500 + 24500, 'deferral plus an equal match');
    await one({ age: 30, ret: 31, rate: 0, sal: 1000000, pct: 100, mpct: 100, mlim: 100, ps: 20, when: 'end' }, 72000, 'everything added is capped at 72,000');
    await one({ age: 30, ret: 31, rate: 0, sal: 1000000, pct: 10, mpct: 100, mlim: 3, when: 'end' }, 24500 + 10800, 'match counts pay only up to 360,000');
    await one({ age: 30, ret: 31, rate: 0, sal: 1000000, pct: 10, mpct: 50, mlim: 4, m2pct: 25, m2lim: 2, when: 'end', year: 2026 }, 24500 + 0.5 * 14400 + 0.25 * 7200 * 0 + 0, 'second tier needs the second fields');
    const t0 = Date.now(); await go({ age: 18, ret: 110, rate: 30, bal: 999999999, sal: 100000000, pct: 100, mpct: 100, mlim: 100, ps: 50, raise: 30, life: 120, infl: 30, taxNow: 60, goal: 9999999, take: 9999999, eamt: 999999999 }); ok('extremes', Date.now() - t0 < 5000, 'huge values answer within 5 s');
    const e = await go({ age: 30, ret: 65 }); const hid = await ctx.eval('document.getElementById("k4Body").style.display'); ok('extremes', hid === 'none' && !/\$\d/.test(e.big), 'missing fields show no result (body display ' + hid + ')');
    const nv = await go(mk({ bal: 1000000, take: 1000, infl: undefined, raise: undefined, mpct: undefined, mlim: undefined })); ok('extremes', /never uses up/.test(nv.lastT), 'a small monthly amount never runs out: ' + nv.lastT);
    const gr = await go(mk({ bal: 20000000, goal: 1000 })); ok('extremes', /already reaches it/.test(gr.goalT), 'goal already reached: ' + gr.goalT);
    const lf = await go(mk({ life: 60 })); const rv = await ctx.eval('document.getElementById("k4RetWrap").style.display'); ok('extremes', rv === 'none', 'life expectancy before retirement hides withdrawals');
    const ze = await go(mk({ pct: 0 })); near('extremes', money(ze.big) > 0 ? 1 : 0, 1, 0, 'zero contribution still shows the balance growing'); ok('extremes', /^\$/.test(ze.big), 'zero contribution headline ' + ze.big);
  }

  /* ======== 3. visual ======== */
  {
    const s = await go(mk({ mlim: 6, pct: 3, taxNow: 22, taxRet: 12 }));
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#k4Chart svg");if(!sv)return null;var pg=sv.querySelectorAll("polygon"),pl=sv.querySelectorAll("polyline"),r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal;var ts=[].map.call(sv.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*(r.width/vb.width)});return {pg:pg.length,pl:pl.length,pts:pg[2]?pg[2].getAttribute("points").trim().split(/\\s+/).length:0,minText:Math.min.apply(null,ts),w:r.width,key:document.querySelectorAll("#k4Chart .k4-key span").length}})())'));
    ok('visual', !!cv, 'chart drawn');
    if (cv) { ok('visual', cv.pg === 3, 'three stacked layers: ' + cv.pg); ok('visual', cv.pts === 72, 'growth layer has a point per year on both edges: ' + cv.pts); ok('visual', cv.minText >= 11, 'chart text renders at ' + cv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', cv.key === 4 || cv.key === 3, 'legend entries ' + cv.key); ok('visual', cv.pl === 1, 'dashed today’s-money line drawn with inflation (' + cv.pl + ')'); }
    const lb = JSON.parse(await ctx.eval('JSON.stringify((function(){var t=document.querySelector("#k4LimBar .k4-bar"),sg=[].map.call(t.querySelectorAll(".k4-seg"),function(e){return parseFloat(e.style.width)});return {sg:sg}})())'));
    ok('visual', lb.sg.length === 3, 'limit bar has 3 segments'); near('visual', lb.sg[0], 2250 / 24500 * 100, 0.01, 'limit bar: your share of the limit to scale (3% of 75,000 = 2,250 of 24,500)'); near('visual', lb.sg[0] + lb.sg[1] + lb.sg[2], 100, 0.01, 'limit bar fills the track');
    const mb = JSON.parse(await ctx.eval('JSON.stringify((function(){var t=document.querySelector("#k4MatchBar .k4-bar"),sg=[].map.call(t.querySelectorAll(".k4-seg"),function(e){return parseFloat(e.style.width)});return {sg:sg}})())'));
    near('visual', mb.sg[0], 1125 / 2250 * 100, 0.01, 'match bar: match received vs full match (1,125 of 2,250)'); near('visual', mb.sg[0] + mb.sg[1], 100, 0.01, 'match bar fills the track');
    near('visual', money(s.mval), money(s.big), 0.51, 'sticky bar equals the headline');
    ok('visual', s.sched.length === 36, 'schedule rows ' + s.sched.length);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#k4Body td,#k4Body th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text renders at >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#k4LimT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'limit table values aligned right: ' + colR.join(','));
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
    const fl = await ctx.eval('document.querySelectorAll("#k4Sched tr.cc-flag").length'); ok('visual', fl === 0, 'no schedule row flagged when under the limit: ' + fl);
    const cap = await go({ age: 30, ret: 40, rate: 6, sal: 500000, pct: 20 }); const fl2 = await ctx.eval('document.querySelectorAll("#k4Sched tr.cc-flag").length'); ok('visual', fl2 === 10, 'every year over the limit flagged: ' + fl2);
  }
  return { fails, cats, runs };
};
