/* FINAL GATE script for cagr-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, FAQ, sections) re-derived by DRIVING THE TOOL and compared with a closed form typed here.
   extremes:   closed forms: no growth, doubling in a year, total loss, zero rate, negative rate, huge ratio, limits, empty prerequisites.
   visual:     chart marks, strip bars, tables, sticky bar and text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const numT = (t) => { const m = String(t).replace(/,/g, '').replace(/−/g, '-').match(/(-)?(\d+\.?\d*(?:e\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').replace(/−/g, '-').match(/(-)?(\d+\.?\d*(?:e\d+)?)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("cagBig"),sub:g("cagSub"),tip:g("cagTip"),hint:g("cagHint"),mval:g("cagMVal"),lab:g("cagLab"),num:rows("cagNumT"),real:rows("cagRealT"),prj:rows("cagProjT"),goal:g("cagGoalT"),lst2:g("cagListT2"),speed:[].map.call(document.querySelectorAll("#cagSpeed .cag-row b"),function(b){return b.textContent}),cmp:[].map.call(document.querySelectorAll("#cagCmp .cag-row b"),function(b){return b.textContent}),body:document.getElementById("cagBody").style.display}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const IDS = ['cagStart', 'cagEnd', 'cagRate', 'cagT', 'cagD1', 'cagD2', 'cagList', 'cagInfl', 'cagFee', 'cagProj', 'cagGoal', 'cagBS', 'cagBE', 'cagBT', 'cagCS', 'cagCE', 'cagCT'];
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("cagAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.set("cagFind","' + (o.find || 'rate') + '")', '__qa.seg("cagTU","' + (o.tu || 'years') + '")', '__qa.seg("cagLU","' + (o.lu || 'year') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf(k) >= 0) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const G = (S, E, t) => (Math.pow(E / S, 1 / t) - 1) * 100;

  /* ======== 1. textVsTool ======== */
  { const a = await go({ cagStart: 10000, cagEnd: 12000, cagT: 5 }); const g1 = G(10000, 12000, 5);
    near('textVsTool', pct(a.big), g1, 0.0051, 'tool 10,000 to 12,000'); has(H, f2(g1) + '%', 'lead CAGR'); has(C, f2(g1) + '%', 'worked example CAGR'); has(C, '4%', 'simple average 4%');
    has(C, '$' + Math.round(10000 * Math.pow(1.04, 5)).toLocaleString('en-US'), 'growing 4% a year gives');
    near('textVsTool', pct(cell(a.num, 'Simple average')), 4, 0.0051, 'tool simple average of the example');
    const b = await go({ cagStart: 100, cagEnd: 800, cagT: 15 }); const g2 = G(100, 800, 15); near('textVsTool', pct(b.big), g2, 0.0051, 'tool 100 to 800');
    has(C, f2(g2) + '%', 'Wikipedia example in FAQ'); has(C, (Math.round(g2 * 100) / 10000).toFixed(4), 'RRI returns'); has(C, '=(800/100)^(1/15)-1', 'plain Excel formula'); has(C, '=RRI(nper, pv, fv)', 'RRI function named'); has(C, 'Wikipedia', 'Wikipedia source named');
    const e = await go({ find: 'end', cagStart: 5000, cagRate: 8, cagT: 10 }); near('textVsTool', numT(e.big), 5000 * Math.pow(1.08, 10), 0.006, 'tool end value'); has(C, '$' + f2(5000 * Math.pow(1.08, 10)), 'end value text');
    const s = await go({ find: 'start', cagEnd: 20000, cagRate: 8, cagT: 10 }); near('textVsTool', numT(s.big), 20000 / Math.pow(1.08, 10), 0.006, 'tool start value'); has(C, '$' + f2(20000 / Math.pow(1.08, 10)), 'start value text');
    const t = await go({ find: 'time', cagStart: 1000, cagEnd: 2000, cagRate: 7 }); const t7 = Math.log(2) / Math.log(1.07); near('textVsTool', numT(t.big), t7, 0.0051, 'tool time to double at 7%'); has(C, f2(t7) + ' years', 'time to double text');
    const d = Math.log(2) / Math.log(1.072); has(C, f2(d) + ' years', 'doubling at 7.2%');
    const l = await go({ cagStart: 100, cagEnd: 200, cagT: 5, cagList: '100 112 130 128 151' }); const per = [12, 130 / 112 * 100 - 100, 128 / 130 * 100 - 100, 151 / 128 * 100 - 100], avg = per.reduce((x, y) => x + y, 0) / 4, an = G(100, 151, 4);
    near('textVsTool', pct(l.big), an, 0.0051, 'tool list CAGR'); has(C, f2(avg) + '%', 'list average in text'); has(C, f2(an) + '%', 'list CAGR in text');
    ok('textVsTool', l.lst2.indexOf(f2(avg) + '%') >= 0, 'list sentence carries the average ' + l.lst2);
    const n = await go({ cagStart: 1000, cagEnd: 600, cagT: 5 }); const gl = G(1000, 600, 5); near('textVsTool', pct(n.big), gl, 0.0051, 'tool loss'); has(C, f2(gl).replace('-', '−') + '%', 'loss text');
    const m = await go({ cagStart: 1000, cagEnd: 1180, cagT: 18, tu: 'months' }); const gm = G(1000, 1180, 1.5); near('textVsTool', pct(m.big), gm, 0.0051, 'tool months'); has(C, f2(gm) + '%', 'months text');
    const dt = await go({ cagStart: 1000, cagEnd: 1500, cagD1: '2021-03-15', cagD2: '2025-03-15' }); const yd = 1461 / 365.25; near('textVsTool', pct(dt.big), G(1000, 1500, yd), 0.0051, 'tool dates'); has(C, '1,461 days', 'days between the dates'); has(C, f2(yd) + ' years', 'years between the dates');
    const re = await go({ cagStart: 1000, cagEnd: 2000, cagT: 5, cagInfl: 3, cagFee: 1 }); const gx = G(1000, 2000, 5) - 1, rr = ((1 + gx / 100) / 1.03 - 1) * 100; near('textVsTool', pct(cell(re.real, 'After inflation')), rr, 0.0051, 'tool real rate');
    const r7 = ((1.07) / 1.03 - 1) * 100; has(C, f2(r7) + '%', 'real rate text');
    const sp = await go({ cagStart: 1000, cagEnd: 2000, cagT: 5 }); [[0, 2.5], [1, 5], [2, 7.5], [3, 10]].forEach((q) => near('textVsTool', pct(sp.speed[q[0]]), G(1000, 2000, q[1]), 0.0051, 'strip ' + q[1] + ' years')); has(C, f2(G(1000, 2000, 2.5)) + '%', 'half-time text'); has(C, f2(G(1000, 2000, 10)) + '%', 'double-time text');
    const gg = await go({ cagStart: 10000, cagEnd: 12000, cagT: 8, cagGoal: 20000 }); near('textVsTool', parseFloat(gg.goal.replace(/,/g, '').match(/takes ([\d.]+)%/)[1]), G(10000, 20000, 8), 0.0051, 'tool goal rate'); has(C, f2(G(10000, 20000, 8)) + '%', 'goal text');
    const big = await go({ cagStart: 2000000, cagEnd: 5000000, cagT: 7 }); near('textVsTool', pct(big.big), G(2000000, 5000000, 7), 0.0051, 'tool 2 million to 5 million'); has(C, f2(G(2000000, 5000000, 7)) + '%', 'big company text');
    const h = await go({ cagStart: 100, cagEnd: 200, cagT: 10 }); has(C, f2(G(100, 200, 10)) + '%', 'a 100 that is 200 after ten years'); near('textVsTool', pct(h.big), G(100, 200, 10), 0.0051, 'tool 100 to 200');
    const e2 = await go({ find: 'end', cagStart: 1000, cagRate: 8, cagT: 10, cagProj: 10 }); near('textVsTool', numT(e2.prj[e2.prj.length - 1][1]), 1000 * Math.pow(1.08, 10) * Math.pow(1.08, 10), 0.006, 'tool forecast');
  }

  /* ======== 2. extremes (closed forms typed here) ======== */
  { for (const c of [[1000, 1000, 5], [1000, 2000, 1], [1000, 1, 3], [1000, 0, 4], [50, 5000, 0.5], [1, 1000000, 10], [250, 275, 0.25], [40000, 41234.56, 7.25]]) {
      const s = await go({ cagStart: c[0], cagEnd: c[1], cagT: c[2] }); const g = G(c[0], c[1], c[2]);
      if (Math.abs(g) >= 1e12) ok('extremes', /e\d+%/.test(s.big), 'huge rate shown in e notation: ' + s.big); else near('extremes', pct(s.big), g, 0.0051 + Math.abs(g) * 1e-9 + (Math.abs(g) >= 1e6 ? 0.5 : 0), 'CAGR ' + c[0] + ' to ' + c[1] + ' in ' + c[2] + ' years');
      near('extremes', pct(cell(s.num, 'Total growth')), (c[1] / c[0] - 1) * 100, 0.0051 + (c[1] / c[0]) * 1e-9, 'total growth ' + c[0] + ' to ' + c[1]);
    }
    const z = await go({ find: 'end', cagStart: 1000, cagRate: 0, cagT: 5 }); near('extremes', numT(z.big), 1000, 0.006, 'zero rate keeps the value');
    const neg = await go({ find: 'end', cagStart: 1000, cagRate: -10, cagT: 3 }); near('extremes', numT(neg.big), 729, 0.006, 'negative rate: 1,000 at -10% for 3 years');
    const dbl = await go({ find: 'time', cagStart: 1, cagEnd: 2, cagRate: 100 }); near('extremes', numT(dbl.big), 1, 0.0051, 'doubling at 100% takes 1 year');
    const dec = await go({ find: 'time', cagStart: 2000, cagEnd: 1000, cagRate: -50 }); near('extremes', numT(dec.big), 1, 0.0051, 'halving at -50% takes 1 year');
    const sm = await go({ cagStart: 1000, cagEnd: 1000, cagT: 5 }); near('extremes', pct(sm.big), 0, 0.0051, 'no change is 0%'); ok('extremes', !/Doubling|Halving/.test(JSON.stringify(sm.num)), 'no doubling row at 0%');
    const st = await go({ find: 'start', cagEnd: 1000, cagRate: 100, cagT: 1 }); near('extremes', numT(st.big), 500, 0.006, 'start from 1,000 at 100% for 1 year is 500');
    const day = await go({ cagStart: 100, cagEnd: 110, cagT: 365.25, tu: 'days' }); near('extremes', pct(day.big), 10, 0.0051, '365.25 days is one year');
    const lim = await go({ cagStart: 100, cagEnd: 200, cagT: 1001 }); ok('extremes', lim.body === 'none' && /1,000 years/.test(lim.hint + lim.sub), 'over 1,000 years is explained: ' + lim.hint);
    const z0 = await go({ cagStart: 0, cagEnd: 200, cagT: 5 }); ok('extremes', z0.body === 'none' && /above zero/.test(z0.hint + z0.sub), 'zero start is explained: ' + z0.hint);
    const nv = await go({ find: 'time', cagStart: 100, cagEnd: 50, cagRate: 5 }); ok('extremes', nv.body === 'none' && /never/.test(nv.sub), 'a shrinking target at a growing rate never gets there: ' + nv.sub);
    const e = await go({ cagStart: 1000 }); ok('extremes', e.body === 'none' && e.big === '—', 'only the start shows no result');
    const t0 = Date.now(); await go({ cagStart: 0.01, cagEnd: 999999999999, cagT: 0.01, cagList: '1 2 3 4 5 6 7 8 9 10', cagProj: 100, cagGoal: 1e12 }); ok('extremes', Date.now() - t0 < 4000, 'huge values answer within 4 s');
    const lst = await go({ cagList: '100 100 100' }); near('extremes', pct(lst.big), 0, 0.0051, 'a flat list is 0%');
    const l2 = await go({ cagList: '100 50' }); near('extremes', pct(l2.big), -50, 0.0051, 'a halving list is -50% a year');
    const l3 = await go({ cagList: '100 200 400', lu: 'quarter' }); near('extremes', pct(l3.big), (Math.pow(2, 4) - 1) * 100, 0.0051, 'doubling each quarter is 1500% a year');
  }

  /* ======== 3. visual ======== */
  { const s = await go({ cagStart: 1000, cagEnd: 2000, cagT: 5, cagList: '1000 1100 1500 1400 2000 2000' });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#cagChart svg");if(!sv)return null;var pls=sv.querySelectorAll("polyline"),cs=sv.querySelectorAll("circle"),r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal,sc=r.width/vb.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});return {pl:pls.length,circles:cs.length,minText:min,w:r.width}})())'));
    ok('visual', !!cv, 'growth chart drawn'); if (cv) { ok('visual', cv.pl >= 3, 'chart has the curve, the straight line and the own-values line: ' + cv.pl); ok('visual', cv.circles >= 2 + 6, 'chart has two end dots and six own-value dots: ' + cv.circles); ok('visual', cv.minText >= 11, 'chart text renders at ' + cv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', cv.w > 200, 'chart is wide enough ' + cv.w); }
    const keyN = await ctx.eval('document.querySelectorAll("#cagChart .cag-key span").length'); ok('visual', keyN === 3, 'legend explains 3 lines: ' + keyN);
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cagSpeed .cag-row"),function(r){return {w:parseFloat(r.querySelector(".cag-track i").style.width),v:r.querySelector("b").textContent,on:r.classList.contains("cag-on")}}))'));
    ok('visual', bars.length === 4, 'strip shows 4 bars: ' + bars.length); if (bars.length === 4) { const vals = bars.map((q) => pct(q.v)), mx = Math.max.apply(null, vals.map(Math.abs)); bars.forEach((q, k) => near('visual', q.w, Math.abs(vals[k]) / mx * 100, 0.02, 'strip bar ' + k + ' width')); ok('visual', bars[1].on && !bars[0].on, 'your own time is the marked bar'); ok('visual', vals[0] > vals[1] && vals[1] > vals[2] && vals[2] > vals[3], 'less time needs a higher rate'); }
    near('visual', pct(s.mval), pct(s.big), 0.0051, 'sticky bar equals the headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cagBody td,#cagBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text renders at >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cagNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column is right-aligned');
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
    const lt = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cagListT tbody tr"),function(r){return [r.children[0].textContent,r.className]}))')); ok('visual', lt.length === 6, 'list table has 6 rows: ' + lt.length); ok('visual', lt.some((q) => /cag-best/.test(q[1])) && lt.some((q) => /cag-worst/.test(q[1])), 'best and worst period are marked');
    const c3 = await go({ cagStart: 1000, cagEnd: 2000, cagT: 5, cagBS: 1000, cagBE: 1500, cagBT: 5, cagCS: 1000, cagCE: 3000, cagCT: 5 }); const cb = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cagCmp .cag-row"),function(r){return {n:r.querySelector(".cag-rl").textContent,w:parseFloat(r.querySelector(".cag-track i").style.width),v:r.querySelector("b").textContent}}))'));
    ok('visual', cb.length === 3, 'compare shows 3 bars: ' + cb.length); if (cb.length === 3) { ok('visual', cb[0].w === 100 && /Growth C/.test(cb[0].n), 'best growth has the full bar and is first: ' + cb[0].n); ok('visual', pct(cb[0].v) > pct(cb[1].v) && pct(cb[1].v) > pct(cb[2].v), 'compare is ranked best first'); }
    const lo = await go({ cagStart: 1000, cagEnd: 500, cagT: 5 }); const neg = await ctx.eval('document.querySelectorAll("#cagSpeed .cag-track i.cag-neg").length'); ok('visual', neg === 4, 'a loss draws red bars: ' + neg);
    const cp = await ctx.eval('document.getElementById("cagCopyTxt").textContent'); ok('visual', /CAGR: 1,000 → 500 over 5 years/.test(cp) && /calcthis\.co\/cagr-calculator/.test(cp), 'copy text carries the user numbers: ' + cp.slice(0, 80));
  }
  return { fails, cats, runs };
};
