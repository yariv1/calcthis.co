/* FINAL GATE script for rule-of-72-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page content (lead, tables, FAQ) re-derived by DRIVING THE TOOL and compared with a closed form typed here.
   extremes:   closed forms: huge and tiny rates, doubling in one period, negative and zero rates, big multiples, fee larger than growth.
   visual:     chart marks, bar widths, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const clean = (t) => String(t).replace(/,/g, '').replace(/−/g, '-');
  const num = (t) => { const m = clean(t).match(/-?\d+\.?\d*(e\d+)?/); return m ? parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const T = (r, m) => Math.log(m || 2) / Math.log(1 + r / 100);
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};return {big:g("r72Big"),sub:g("r72Sub"),tip:g("r72Tip"),hint:g("r72Hint"),mval:g("r72MVal"),rules:rows("r72RulesT"),mile:rows("r72MileT"),real:rows("r72RealT"),age:rows("r72AgeT"),ageT:g("r72AgeT1"),body:document.getElementById("r72Body").style.display}})())';
  const IDS = ['r72Rate', 'r72Years', 'r72Mult', 'r72Amt', 'r72Goal', 'r72Infl', 'r72Fee', 'r72Age', 'r72Until', 'r72B', 'r72C'];
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("r72AdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.seg("r72Find","' + (o.find || 'time') + '")', '__qa.seg("r72Unit","' + (o.unit || 'year') + '")', '__qa.set("r72Comp","' + (o.comp || 'year') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf('r72' + k) >= 0) js.push('__qa.set("r72' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return JSON.parse(await ctx.eval(READ));
  };
  const exact = (s) => num(s.sub.split('Exact:')[1] || '');
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  { const a = await go({ Rate: 8 }); near('textVsTool', num(a.big), 9, 0.001, 'tool 8%'); near('textVsTool', exact(a), T(8), 0.0051, 'tool exact 8%'); has(H, '9 years', 'lead rule'); has(H, f2(T(8)) + ' years', 'lead exact');
    for (const r of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]) { const s = await go({ Rate: r }); near('textVsTool', num(s.big), 72 / r, 0.0051, 'tool rule ' + r + '%'); near('textVsTool', exact(s), T(r), 0.0051, 'tool exact ' + r + '%'); has(C, r + '% ' + f2(72 / r) + ' years ' + f2(T(r)) + ' years', 'table row ' + r + '%'); }
    for (const r of [2, 20, 50]) has(C, f2(T(r)), 'accuracy FAQ exact ' + r);
    const rt = await go({ find: 'rate', Years: 10 }); near('textVsTool', num(rt.big), 7.2, 0.001, 'tool rate'); has(C, f2((Math.pow(2, 0.1) - 1) * 100) + '%', 'exact rate text');
    const tr = await go({ Rate: 8, Mult: 3 }); near('textVsTool', num(tr.rules[3][1]), 115 / 8, 0.0051, 'tool 115'); has(C, f2(115 / 8) + ' years', 'rule of 115 text'); has(C, f2(T(8, 3)), 'exact tripling text');
    const l2 = await go({ Rate: 2 }); near('textVsTool', num(l2.rules[1][1]), 35, 0.001, 'tool rule of 70 at 2%'); has(C, 'rule of 70 gives 35 years', 'rule of 70 text');
    const hv = await go({ find: 'halve', Rate: 3 }); near('textVsTool', num(hv.big), 24, 0.001, 'tool halve'); has(C, '24 years', 'halve rule text'); has(C, f2(T(3)) + ' years', 'halve exact text');
    const mo = await go({ Rate: 8, comp: 'month' }); const tm = Math.log(2) / (12 * Math.log(1 + 0.08 / 12)); near('textVsTool', exact(mo), tm, 0.0051, 'tool monthly'); has(C, f2(tm) + ' years', 'monthly text');
    const co = await go({ Rate: 8, comp: 'cont' }); near('textVsTool', exact(co), Math.log(2) / 0.08, 0.0051, 'tool continuous'); has(C, f2(Math.log(2) / 0.08) + ' years', 'continuous text');
    const fe = await go({ Rate: 7, Fee: 1 }); near('textVsTool', num((fe.real.find((q) => /^Exact time/.test(q[0])) || ['', ''])[1]), T(6), 0.0051, 'tool fee'); has(C, f2(T(6)) + ' years', 'fee text'); has(C, f2(T(7)) + ' years', 'no fee text');
    const inf = await go({ Rate: 8, Infl: 3 }); const real = (1.08 / 1.03 - 1) * 100; near('textVsTool', num((inf.real.find((q) => /^Real growth/.test(q[0])) || ['', ''])[1]), real, 0.0051, 'tool real'); has(C, f2(real) + '%', 'real text'); has(C, f2(T(real)) + ' years', 'real time text');
    const am = await go({ Rate: 8, Amt: 10000 }); [0, 1, 2].forEach((k) => { near('textVsTool', num(am.mile[k][2]), 10000 * Math.pow(2, k + 1), 0.001, 'tool example amount ' + k); has(C, Math.pow(2, k + 1) + '× ' + f2(T(8) * (k + 1)) + ' years $' + (10000 * Math.pow(2, k + 1)).toLocaleString('en-US'), 'worked example row ' + k); });
    const ag = await go({ Rate: 8, Age: 30, Until: 65 }); ok('textVsTool', ag.ageT.indexOf(f2(35 / T(8)) + ' doublings') >= 0 && ag.ageT.indexOf(f2(Math.pow(1.08, 35)) + ' times') >= 0, 'tool ages ' + ag.ageT); has(C, f2(35 / T(8)) + ' doublings', 'ages doublings text'); has(C, 'grows ' + f2(Math.pow(1.08, 35)) + ' times', 'ages factor text');
    const pm = await go({ Rate: 2, unit: 'month' }); near('textVsTool', exact(pm), T(2), 0.0051, 'tool monthly rate'); has(C, '36 months, exactly ' + f2(T(2)), 'per month text');
  }

  /* ======== 2. extremes ======== */
  { for (const r of [0.01, 0.1, 100, 250, 1000]) { const s = await go({ Rate: r }); near('extremes', num(s.big), 72 / r, (72 / r >= 100 ? 0.0051 : 0.0051), 'rule at ' + r + '%'); near('extremes', exact(s), T(r), 0.0051, 'exact at ' + r + '%'); }
    const big = await go({ Rate: 8, Mult: 1000000 }); near('extremes', exact(big), T(8, 1e6), 0.0051, 'a millionfold'); near('extremes', num(big.big), 72 * Math.log2(1e6) / 8, 0.0051, 'millionfold rule');
    const t1 = await go({ find: 'rate', Years: 1 }); near('extremes', exact(t1), 100, 0.0051, 'doubling in one year needs 100%');
    const t1000 = await go({ find: 'rate', Years: 1000 }); near('extremes', exact(t1000), (Math.pow(2, 0.001) - 1) * 100, 0.0051, 'doubling in 1,000 years');
    const tiny = await go({ find: 'rate', Years: 0.001 }); ok('extremes', tiny.body === 'none', 'a tiny time is refused: ' + tiny.big);
    const neg = await go({ Rate: -50 }); ok('extremes', neg.body === 'none' && /halves in 1 year/.test(neg.sub), 'negative rate explains halving: ' + neg.sub);
    const zero = await go({ Rate: 0 }); ok('extremes', zero.body === 'none' && /At 0%/.test(zero.sub), 'zero rate: ' + zero.sub);
    const over = await go({ Rate: 1001 }); ok('extremes', over.body === 'none' && /no more than/.test(over.hint), 'rate above the limit: ' + over.hint);
    const fee = await go({ Rate: 2, Fee: 5 }); ok('extremes', fee.body !== 'none' && fee.real.every((q) => !/Exact time/.test(q[0])), 'fee above growth never doubles');
    const amt = await go({ Rate: 8, Amt: '1000000000000' }); ok('extremes', !/NaN|Infinity|undefined/.test(JSON.stringify(amt)), 'trillion amount stays clean');
    const t0 = Date.now(); const h = await go({ Rate: 0.000001, Mult: 1000000, Amt: '999999999999', Age: 0, Until: 120, B: 1000, C: 0.01 }); ok('extremes', Date.now() - t0 < 4000 && !/NaN|undefined/.test(JSON.stringify(h)), 'extreme mix answers cleanly');
  }

  /* ======== 3. visual ======== */
  { const s = await go({ Rate: 8, Amt: 10000, Mult: 5, B: 6, C: 12 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#r72Body svg"),function(sv){var r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal,sc=r.width/vb.width,min=99,out=0;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size"))*sc;if(f<min)min=f;var b=t.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)out++});return {min:min,out:out,w:r.width,poly:sv.querySelectorAll("polyline").length}}))'));
    ok('visual', cv.length === 3, 'three pictures: ' + cv.length); cv.forEach((c, k) => { ok('visual', c.min >= 11, 'picture ' + k + ' text ' + c.min.toFixed(1) + 'px'); ok('visual', c.out === 0, 'picture ' + k + ' has ' + c.out + ' labels outside'); ok('visual', c.w > 200, 'picture ' + k + ' width ' + c.w); });
    /* dots of the staircase sit at 2, 4, 8 ... of the axis */
    const dots = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#r72Stair .r72-dot"),function(c){return [+c.getAttribute("cx"),+c.getAttribute("cy")]}))'));
    ok('visual', dots.length === 4, 'four doubling dots: ' + dots.length);
    if (dots.length === 4) { const base = 22 + 194; const h = dots.map((d) => base - d[1]); [1, 2, 3].forEach((k) => near('visual', h[k] / h[0], Math.pow(2, k), 0.06, 'dot ' + k + ' height')); near('visual', dots[1][0] - dots[0][0], dots[3][0] - dots[2][0], 0.2, 'dots evenly spaced'); }
    const goal = JSON.parse(await ctx.eval('JSON.stringify((function(){var g=document.querySelector("#r72Stair .r72-goal");return g?[+g.getAttribute("cx"),+g.getAttribute("cy")]:null})())'));
    ok('visual', !!goal, 'goal marker for 5x'); if (goal && dots.length === 4) { near('visual', (216 - goal[1]) / (216 - dots[0][1]), 2.5, 0.05, 'goal height is 5x'); near('visual', (goal[0] - 46) / (dots[0][0] - 46), Math.log2(5), 0.02, 'goal sits at log2(5) doublings'); }
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#r72Cmp .r72-row"),function(r){return {w:parseFloat(r.querySelector(".r72-track i").style.width),v:r.querySelector("b").textContent}}))'));
    ok('visual', bars.length === 3, 'compare bars ' + bars.length); if (bars.length === 3) { const v = bars.map((q) => num(q.v)); ok('visual', v[0] < v[1] && v[1] < v[2], 'quickest first'); bars.forEach((q, k) => near('visual', q.w, v[k] / v[2] * 100, 0.2, 'bar ' + k + ' width')); }
    ok('visual', s.mval === s.big, 'sticky bar equals headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#r72Body td,#r72Body th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'table text ' + fs);
    const col = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#r72RulesT tbody tr"),function(r){return Math.round(r.children[2].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, col) - Math.min.apply(null, col) <= 1, 'number column aligned');
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll ' + wd);
    const cp = await ctx.eval('document.getElementById("r72CopyTxt").textContent'); ok('visual', /72 × 2\.32 doublings ÷ 8/.test(cp) && /calcthis\.co\/rule-of-72-calculator/.test(cp), 'copy text: ' + cp);
  }
  return { fails, cats, runs };
};
