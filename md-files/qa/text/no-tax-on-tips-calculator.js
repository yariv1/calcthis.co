/* FINAL GATE script for no-tax-on-tips-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, the two examples under it, self-employed sentence, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   limit, phase-out start, cap, joint threshold, zero cases against closed forms typed here (no engine code reused).
   visual:     the flow bars and the curve re-measured from the DOM against the numbers, aligned columns, sticky bar, rendered text size, page width. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("ntBig"),sub:g("ntSub"),tip:g("ntTip"),hint:g("ntHint"),ret:rows("ntRet"),chk:rows("ntChk"),tab:rows("ntTab"),mval:g("ntMVal"),flow:[].map.call(document.querySelectorAll("#ntFlow .nt-row"),function(r){return [r.children[0].textContent.trim(),r.children[1].textContent.trim()]})}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("ntClear")', '(function(){var a=document.getElementById("ntAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()',
      '__qa.seg("ntYear","' + (o.year || 2026) + '")', '__qa.seg("ntWork","' + (o.work || 'emp') + '")', '__qa.set("ntStatus","' + (o.status || 'single') + '")'];
    if (o.occ) js.push('__qa.set("ntOcc","' + o.occ + '")');
    ['rep', 'sstb', 'ssn'].forEach((k) => { if (o[k]) js.push('__qa.seg("nt' + k[0].toUpperCase() + k.slice(1) + '","' + o[k] + '")'); });
    [['tips', 'ntTips'], ['other', 'ntOther'], ['biz', 'ntBiz'], ['svc', 'ntSvc'], ['kids', 'ntKids']].forEach(([k, id]) => { if (o[k] !== undefined) js.push('__qa.set("' + id + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const flow = (s, label) => { const r = s.flow.find((x) => x[0].indexOf(label) === 0); return r ? money(r[1]) : NaN; };
  const ret = (s, label) => { const r = s.ret.find((x) => x[0].indexOf(label) === 0); return r ? [money(r[1]), money(r[2])] : [NaN, NaN]; };
  const ded = (s) => flow(s, 'Tips deduction'), saved = (s) => flow(s, 'Federal tax you save');
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');

  if (!ctx.mobile) {
    /* ======== 1. textVsTool ======== */
    const A = await go({ tips: 12000, other: 30000 });
    has(H, usd0(ded(A)) + ' and saves ' + usd0(saved(A)), 'lead deduction and saving');
    const w = ret(A, 'Taxable income'), f = ret(A, 'Federal income tax'), fedSave = ret(A, 'You save');
    has(C, 'Taxable income without the deduction ' + usd0(w[0]), 'example taxable without'); has(C, 'Taxable income with it ' + usd0(w[1]), 'example taxable with');
    has(C, 'Federal tax without it ' + usd(f[0]), 'example tax without'); has(C, 'Federal tax with it ' + usd(f[1]), 'example tax with');
    has(C, 'Federal tax saved ' + usd(fedSave[1]), 'example saved'); has(C, 'Social Security and Medicare still due on the tips ' + usd(flow(A, 'Social Security')), 'example payroll tax');
    has(C, 'an employee still pays ' + usd(flow(A, 'Social Security')) + ' of Social Security', 'payroll sentence'); has(C, 'an employee pays ' + usd(flow(A, 'Social Security')) + ' of Social Security', 'FAQ payroll');
    has(C, 'saves ' + usd0(saved(A)) + ' of federal tax in 2026', 'FAQ saving'); has(C, 'saves ' + usd0(saved(A)) + ' in 2025', 'FAQ 2025 sentence (old)');
    const B = await go({ tips: 25000, other: 30000 }); has(C, 'the saving is ' + usd0(saved(B)) + ' in the same case', 'FAQ 25,000 tips');
    const J = await go({ tips: 15000, other: 80000, status: 'mfj' }); has(C, 'it is ' + usd0(saved(J)), 'married example saving'); has(C, 'a married couple deducts ' + usd0(ded(J)) + ' and saves ' + usd0(saved(J)), 'FAQ married');
    const P = await go({ tips: 30000, other: 150000 }); has(C, 'trims the deduction to ' + usd0(ded(P)), 'income-limit example'); has(C, 'the deduction is ' + usd0(ded(P)), 'FAQ income limit');
    const S1 = await go({ tips: 12000, work: 'self', biz: 9000 }); has(C, 'can deduct ' + usd0(ded(S1)), 'self-employed 9,000');
    const S2 = await go({ tips: 12000, work: 'self', biz: 40000 }); has(C, 'all ' + usd0(ded(S2)) + ' of ' + usd0(ded(S2)) + ' counts', 'self-employed 40,000');
    const S3 = await go({ tips: 12000, work: 'self' }); has(C, 'Self-employment tax is still due on the tips: ' + usd(flow(S3, 'Self-employment tax')), 'SE tax'); has(C, 'pays ' + usd(flow(S3, 'Self-employment tax')) + ' of self-employment tax', 'FAQ SE tax');
    const V = await go({ tips: 12000, other: 30000, svc: 2000 }); has(C, usd0(ded(V)) + ' that can count', 'service charge example');
    const X6 = await go({ tips: 12000, other: 30000, sstb: 'yes' }); has(C, 'the 2026 deduction is ' + usd0(ded(X6)), 'SSTB 2026');
    const X5 = await go({ tips: 12000, other: 30000, sstb: 'yes', year: 2025 }); has(C, 'the 2025 deduction is ' + usd0(ded(X5)), 'SSTB 2025');
    const M = await go({ tips: 12000, other: 30000, status: 'mfs' }); has(C, '(' + usd0(ded(M)) + ' in the calculator)', 'MFS');
    const Y5 = await go({ tips: 12000, other: 30000, year: 2025 }); has(C, usd0(saved(Y5)) + ' in 2025', 'FAQ 2025'); has(C, 'in 2025 and ' + usd0(saved(A)) + ' in 2026', 'FAQ 2026');
    has(C, '71 jobs', 'occupation count'); const nrows = await ctx.eval('document.querySelectorAll(".content .nt-occ tbody tr").length'); ok('textVsTool', nrows === 71, 'occupation tables list ' + nrows + ' rows, text says 71');
    const G = await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll(".content .nt-occ"),function(t){return t.querySelectorAll("tbody tr").length}))'); ok('textVsTool', JSON.parse(G).join(',') === '10,11,4,9,10,11,6,10', '8 group sizes ' + G);
  }

  /* ======== 2. extremes (closed forms typed here) ======== */
  { const cap = (tips, other, status) => { const thr = status === 'mfj' ? 300000 : 150000, agi = other + tips; return Math.max(0, Math.min(tips, 25000) - 100 * Math.floor(Math.max(0, agi - thr) / 1000)); };
    for (const c of [[999999999, 0, 'single'], [40000, 0, 'single'], [10000, 160000, 'single'], [1000, 150000, 'single'], [20000, 310000, 'mfj'], [25000, 400000, 'single'], [300, 20000, 'single'], [25000, 0, 'mfj'], [12000, 149500, 'single'], [9000, 291000, 'mfj']]) {
      const s = await go({ tips: c[0], other: c[1], status: c[2] }); near('extremes', ded(s), cap(c[0], c[1], c[2]), 0.51, 'deduction for tips ' + c[0] + ' other ' + c[1] + ' ' + c[2]); }
    for (const o of [{ status: 'mfs' }, { occ: 'none' }, { rep: 'no' }, { ssn: 'no' }, { sstb: 'yes' }, { svc: 99999 }]) { const s = await go(Object.assign({ tips: 12000, other: 30000 }, o)); near('extremes', ded(s), 0, 0.01, 'zero deduction for ' + JSON.stringify(o)); }
    const t1 = await go({ tips: 5000, other: 20000 }); near('extremes', saved(t1), 500, 0.01, 'bracket case 20,000 + 5,000 tips saves $500 (10% of 5,000)');
    const t2 = await go({ tips: 5000, other: 10000 }); near('extremes', saved(t2), 0, 0.01, 'below the standard deduction nothing is saved');
    const t0 = Date.now(); await go({ tips: 999999999, other: 999999999, work: 'self', biz: 999999999 }); ok('extremes', Date.now() - t0 < 4000, 'huge values answer within 4 s');
    const h = await go({ tips: '', other: 30000 }); const hid = await ctx.eval('document.getElementById("ntBody").style.display'); ok('extremes', hid === 'none' && !/\$\d/.test(h.big), 'empty tips shows no result (body display ' + hid + ', headline "' + h.big + '")');
  }

  /* ======== 3. visual ======== */
  { const s = await go({ tips: 12000, other: 30000, svc: 2000 });
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#ntFlow .nt-row"),function(r){var i=r.querySelector(".nt-track i"),t=r.querySelector(".nt-track");return {v:parseFloat(r.getAttribute("data-v")),w:i?parseFloat(i.style.width):-1,l:i?parseFloat(i.style.left):-1,tw:t?t.getBoundingClientRect().width:0,iw:i?i.getBoundingClientRect().width:0,vr:r.querySelector(".nt-v").getBoundingClientRect().right}}))'));
    ok('visual', bars.length >= 4, 'flow rows ' + bars.length);
    bars.forEach((b, i) => { near('visual', b.w, Math.abs(b.v) / 12000 * 100, 0.05, 'flow row ' + i + ' width % to the tips scale'); if (b.tw > 0) near('visual', b.iw, b.w / 100 * b.tw, 1, 'flow row ' + i + ' drawn width'); ok('visual', b.l >= -0.01 && b.l + b.w <= 100.01, 'flow row ' + i + ' inside the track'); });
    const first = bars[0]; near('visual', first.w, 100, 0.05, 'tips bar spans the whole scale');
    const vr = bars.map((b) => Math.round(b.vr)); ok('visual', Math.max.apply(null, vr) - Math.min.apply(null, vr) <= 1, 'value column aligned: ' + vr.join(','));
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#ntCurve svg");if(!s)return null;var pl=s.querySelector("polyline"),c=s.querySelector("circle"),r=s.getBoundingClientRect(),vb=s.viewBox.baseVal;var ts=[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(t.getAttribute("font-size"))*r.width/vb.width});return {pts:pl.getAttribute("points").split(" ").length,cx:parseFloat(c.getAttribute("cx")),cy:parseFloat(c.getAttribute("cy")),minText:Math.min.apply(null,ts),w:r.width,ww:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,lab:[].map.call(s.querySelectorAll("text"),function(t){return t.textContent})}})())'));
    ok('visual', !!cv, 'curve drawn'); if (cv) { ok('visual', cv.pts === 25, 'curve has 25 points: ' + cv.pts); ok('visual', cv.cx > 52 && cv.cx < 330, 'your dot sits inside the plot: ' + cv.cx); ok('visual', cv.minText >= 11, 'curve text renders at ' + cv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', cv.ww <= cv.cw + 1, 'page width ' + cv.ww + ' vs ' + cv.cw); }
    ok('visual', cv && cv.lab.indexOf('$25,000 limit') >= 0 || (cv && cv.lab.some((t) => /limit/.test(t))), 'the $25,000 limit marker is labelled');
    const rv = ret(s, 'You save'); const mv = money(s.mval); near('visual', mv, rv[1], 0.51, 'sticky bar equals the table saving');
    const tabrows = s.tab.length; ok('visual', tabrows >= 8, 'tips table rows ' + tabrows);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#ntBody td,#ntBody th,#ntFlow .nt-k,#ntFlow .nt-v"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text renders at >= 13px: ' + fs);
    const left = await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#ntChk tr"),function(r){return Math.round(r.children[0].getBoundingClientRect().left)}))'); const L = JSON.parse(left); ok('visual', Math.max.apply(null, L) - Math.min.apply(null, L) <= 1, 'checks table first column aligned');
  }
  return { fails, cats, runs };
};
