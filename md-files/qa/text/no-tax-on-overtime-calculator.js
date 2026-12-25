/* FINAL GATE script for no-tax-on-overtime-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, by-income table, stub examples, limit table, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   limit, phase-out, joint threshold, zero cases against closed forms typed here, huge values.
   visual:     the split bar and the curve re-measured from the DOM against the numbers, text size, page width, aligned columns. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("noBig"),sub:g("noSub"),tip:g("noTip"),hint:g("noHint"),status:g("noStatusNote"),ttLab:document.getElementById("noTT").closest(".fld").querySelector(".lab").textContent,body:document.getElementById("noBody").style.display,ret:rows("noRet"),ref:rows("noRef"),split:[].map.call(document.querySelectorAll("#noSplit .no-v"),function(e){return e.textContent}),key:g("noSplitKey"),mval:g("noMVal")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("noClear")', '(function(){var a=document.getElementById("noAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()',
      '__qa.seg("noYear","' + (o.year || 2026) + '")', '__qa.seg("noMode","' + (o.mode || 'hours') + '")', '__qa.seg("noKind","total")', '__qa.seg("noMult","' + (o.mult || 1.5) + '")', '__qa.seg("noExempt","' + (o.exempt || 'no') + '")', '__qa.seg("noSsn","' + (o.ssn || 'yes') + '")',
      '__qa.set("noStatus","' + (o.status || 'single') + '")', '__qa.set("noMonth","' + (o.month || 12) + '")'];
    [['rate', 'noRate'], ['hours', 'noHours'], ['weeks', 'noWeeks'], ['st15', 'noSt15'], ['st2', 'noSt2'], ['tt', 'noTT'], ['income', 'noIncome'], ['spouse', 'noSpouse'], ['withheld', 'noWith']].forEach(([k, id]) => { if (o[k] !== undefined) js.push('__qa.set("' + id + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const ded = (s) => money((s.sub.match(/Deduction (\$[\d,]+)/) || [])[1]), saved = (s) => money(s.big);
  const ret = (s, label) => { const r = s.ret.find((x) => x[0].indexOf(label) === 0); return r ? [money(r[1]), money(r[2])] : [NaN, NaN]; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const B = { rate: 25, hours: 8, weeks: 50 };

  if (!ctx.mobile) {
    const A = await go(B);
    has(H, 'can deduct ' + usd0(ded(A)) + ' and save ' + usd0(saved(A)), 'lead deduction and saving');
    const tax = ret(A, 'Federal income tax'), tx = ret(A, 'Taxable income'), agi = ret(A, 'Income (AGI)');
    has(C, 'Overtime pay, 50 weeks at time-and-a-half ' + usd0(money(A.split[0]) + money(A.split[1])), 'example pay');
    has(C, 'Extra half that can be deducted ' + usd0(money(A.split[1])), 'example extra half');
    has(C, 'Total pay for the year ' + usd0(agi[0]), 'example income');
    has(C, 'Taxable income without the deduction ' + usd0(tx[0]), 'taxable without'); has(C, 'Taxable income with it ' + usd0(tx[1]), 'taxable with');
    has(C, 'Federal tax without it ' + usd(tax[0]), 'tax without'); has(C, 'Federal tax with it ' + usd(tax[1]), 'tax with');
    has(C, 'Federal tax saved ' + usd(saved(A)), 'saved'); has(C, 'still paid on the overtime ' + usd(money((A.key.match(/Medicare of (\$[\d,.]+)/) || [])[1])), 'FICA');
    has(C, 'a single person deducts ' + usd0(ded(A)) + ' and saves ' + usd0(saved(A)), 'FAQ how much');
    const W = await go(Object.assign({ withheld: 7000 }, B)); has(C, 'the refund is ' + usd(money(W.ref[3][2])) + ' instead of ' + usd(money(W.ref[3][1])), 'refund sentence');
    const Y = await go(Object.assign({ year: 2025 }, B)); has(C, 'The same overtime in 2025 saves ' + usd(saved(Y)), '2025 sentence');
    /* by-income table */
    for (const a of [2000, 4000, 6000, 8000, 10000, 12500]) {
      const vals = [];
      for (const i of [45000, 75000, 120000, 200000]) { const s = await go({ mode: 'w2', tt: a, income: i }); vals.push(usd0(saved(s))); }
      has(C, usd0(a) + ' ' + vals.join(' '), 'table row ' + a);
    }
    for (const q of [[150000, 'single'], [200000, 'single'], [250000, 'single'], [275000, 'single'], [350000, 'mfj'], [450000, 'mfj']]) {
      const s = await go({ mode: 'w2', tt: 99999, income: q[0], status: q[1] }); has(C, usd0(q[0]) + ' ' + (q[1] === 'mfj' ? 'Joint' : 'Single') + ' ' + usd0(ded(s)), 'limit table ' + q.join(' '));
    }
    const S = await go({ mode: 'stub', year: 2025, st15: 15000, income: 60000 }); has(C, usd0(15000) + ' gives ' + usd0(ded(S)), 'FAQ third');
    const D = await go({ mode: 'stub', year: 2025, st2: 20000, income: 70000 }); has(C, usd0(20000) + ' gives ' + usd0(ded(D)), 'FAQ quarter');
    const Hf = await go({ mode: 'stub', st15: 9000, month: 9, income: 60000 }); has(C, 'through September is ' + usd0(ded(Hf)), 'stub projection example');
    const P = await go({ mode: 'w2', tt: 12500, income: 200000 }); has(C, usd0(200000) + ' of income deducts ' + usd0(ded(P)), 'FAQ phaseout');
    const J = await go({ mode: 'w2', tt: 20000, spouse: 10000, status: 'mfj', income: 180000 }); has(C, usd0(180000) + ' of income, the deduction is ' + usd0(ded(J)), 'FAQ couple');
    /* wording */
    const Y25 = await go({ mode: 'w2', year: 2025, tt: 3000, income: 60000 }); ok('textVsTool', /2025 W-2/.test(Y25.ttLab) && !/code TT/.test(Y25.ttLab), '2025 W-2 label: ' + Y25.ttLab);
    const Y26 = await go({ mode: 'w2', tt: 3000, income: 60000 }); ok('textVsTool', /code TT/.test(Y26.ttLab), '2026 W-2 label: ' + Y26.ttLab);
    const U = await go(Object.assign({ status: 'unsure' }, B)); ok('textVsTool', /as single/.test(U.status) && saved(U) === saved(A), 'unsure status treated as single: ' + U.status + ' ' + U.big);
  }

  /* extremes (closed forms typed here) */
  { const cap = (tt, income, status) => { const lim = status === 'mfj' ? 25000 : 12500, thr = status === 'mfj' ? 300000 : 150000; return Math.max(0, Math.min(tt, lim) - 100 * Math.floor(Math.max(0, income - thr) / 1000)); };
    for (const c of [[999999999, 40000, 'single'], [12500, 150000, 'single'], [12500, 150999, 'single'], [12500, 151000, 'single'], [12500, 275000, 'single'], [25000, 550000, 'mfj'], [40000, 320000, 'mfj'], [100, 20000, 'hoh'], [12500, 999999999, 'single']]) {
      const s = await go({ mode: 'w2', tt: c[0], income: c[1], status: c[2] }); near('extremes', ded(s), cap(c[0], c[1], c[2]), 0.51, 'deduction ' + c.join(' ')); }
    for (const o of [{ status: 'mfs' }, { exempt: 'yes' }, { ssn: 'no' }]) { const s = await go(Object.assign({ mode: 'w2', tt: 9000, income: 60000 }, o)); near('extremes', saved(s), 0, 0.001, 'zero for ' + JSON.stringify(o)); }
    const low = await go({ mode: 'w2', tt: 3000, income: 12000 }); near('extremes', saved(low), 0, 0.001, 'below the standard deduction nothing is saved');
    const t = await go({ mode: 'w2', tt: 5000, income: 40000 }); near('extremes', saved(t), 600, 0.01, '40,000 single: 5,000 at 12% = 600');
    const t0 = Date.now(); const big = await go({ rate: 100000, hours: 128, weeks: 53 }); ok('extremes', Date.now() - t0 < 4000 && big.body !== 'none' && !/NaN|Infinity|undefined/.test(big.big + big.sub + big.tip), 'huge values: ' + big.big + ' ' + big.sub);
    ok('extremes', (await ctx.eval('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1')), 'huge values keep the page width');
    const h = await go({ rate: '', hours: 8 }); ok('extremes', h.body === 'none' && !/\$\d/.test(h.big), 'empty rate shows no result');
  }

  /* visual */
  { const s = await go(Object.assign({ withheld: 7000 }, B));
    const bar = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#noSplit .no-bar i,#noSplit .no-bar span,#noSplit .no-bar>*"),function(e){return e.getBoundingClientRect().width}))'));
    ok('visual', bar.length >= 2, 'split bar segments ' + bar.length);
    if (bar.length >= 2) near('visual', bar[1] / (bar[0] + bar[1]), 1 / 3, 0.01, 'extra half is one third of time-and-a-half pay');
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#noCurve svg");if(!s)return null;var c=s.querySelector("circle"),r=s.getBoundingClientRect(),vb=s.viewBox.baseVal;return {cx:parseFloat(c.getAttribute("cx")),cy:parseFloat(c.getAttribute("cy")),W:vb.width,H:vb.height,min:Math.min.apply(null,[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*r.width/vb.width})),ww:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}})())'));
    ok('visual', !!cv, 'curve drawn'); if (cv) { ok('visual', cv.cx > 0 && cv.cx < cv.W && cv.cy > 0 && cv.cy < cv.H, 'dot inside the plot'); ok('visual', cv.min >= 11, 'curve text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.ww <= cv.cw + 1, 'page width ' + cv.ww + ' vs ' + cv.cw); }
    near('visual', money(s.mval), saved(s), 0.51, 'sticky bar equals headline');
    const small = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#noBody td,#noBody th,#noBody .no-k,#noBody .no-v"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', small >= 13, 'result text >= 13px: ' + small);
    const left = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#noChk tr"),function(r){return Math.round(r.children[0].getBoundingClientRect().left)}))')); ok('visual', Math.max.apply(null, left) - Math.min.apply(null, left) <= 1, 'checks table aligned');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#noBody table,.content table"),function(t){var p=t.closest(".card")||t.parentElement;return t.getBoundingClientRect().right>p.getBoundingClientRect().right+1}).length'); ok('visual', over === 0, 'tables inside their container: ' + over);
    const nsplit = await ctx.eval('[].filter.call(document.querySelectorAll("#noBody td,#noBody th"),function(c){var r=document.createRange();r.selectNodeContents(c);return /^\\$[\\d,.]+$/.test(c.textContent.trim())&&r.getClientRects().length>1}).length'); ok('visual', nsplit === 0, 'money values not split over lines: ' + nsplit);
    ok('visual', s.body !== 'none', 'result visible');
  }
  return { fails, cats, runs };
};
