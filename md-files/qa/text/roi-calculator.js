/* FINAL GATE script for roi-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, comparison table, fees / added-money / rental / marketing examples, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms typed here (no engine code reused): zero and total loss, one-month doubling, two-of-four solving, a payment-schedule solver by bisection, huge values.
   visual:     money bar, spread chart, compare bars, tables, sticky bar and text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("roBig"),sub:g("roSub"),tip:g("roTip"),hint:g("roHint"),mval:g("roMVal"),lab:g("roLab"),num:rows("roNumT"),tgt:rows("roTargetT"),cmp:rows("roCmpT"),rt:rows("rtT"),mk:rows("mkT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const IDS = ['roInv', 'roRet', 'roGain', 'roPct', 'roT', 'roD1', 'roD2', 'roInc', 'roCost', 'roTax', 'roAdd', 'roTarget', 'roBI', 'roBR', 'roBT', 'roCI', 'roCR', 'roCT', 'rtPrice', 'rtRent', 'rtCost', 'rtExp', 'rtVac', 'rtDown', 'rtRate', 'rtTerm', 'mkSpend', 'mkRev', 'mkMargin', 'mkTarget'];
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("roAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.seg("roMode","' + (o.mode || 'inv') + '")', '__qa.seg("roTU","' + (o.tu || 'years') + '")', '__qa.set("roAddF","' + (o.freq || 'none') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf(k) >= 0) js.push('__qa.set("' + k + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => (x < 0 ? '−' : '') + '$' + Math.round(Math.abs(x)).toLocaleString('en-US');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const p2 = (x) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2) + '%';

  if (!ctx.mobile) {
    /* ======== 1. textVsTool ======== */
    const A = await go({ roInv: 1000, roRet: 2000, roT: 4 });
    ok('textVsTool', A.big === '100.00%', 'worked example ROI ' + A.big); ok('textVsTool', cell(A.num, 'Annualized ROI') === '18.92%', 'worked example annualized ' + cell(A.num, 'Annualized ROI'));
    has(H, '100.00%', 'lead ROI'); has(H, '18.92% a year', 'lead annualized'); has(C, 'Annualized ROI 18.92%', 'example annualized row'); has(C, 'ROI 100.00%', 'example ROI row'); has(C, 'Gain $1,000.00', 'example gain row');
    const A2 = await go({ roInv: 1000, roRet: 2000, roT: 2 }); has(C, 'Same ROI in 2 years ' + p2(pct(cell(A2.num, 'Annualized ROI'))) + ' a year', 'example 2-year row'); has(C, 'over 2 years would be ' + p2(pct(cell(A2.num, 'Annualized ROI'))) + ' a year', 'FAQ 2-year');
    const L = await go({ roInv: 1000, roRet: 800, roT: 2 }); has(C, 'ends at $800 is an ROI of ' + p2(pct(L.big)) + ', or ' + p2(pct(cell(L.num, 'Annualized ROI'))) + ' a year over 2 years', 'loss example'); has(C, '$800 is ' + p2(pct(L.big)), 'FAQ loss');
    const B1 = await go({ roInv: 1000, roRet: 1150, roT: 1 }), B2 = await go({ roInv: 600, roRet: 800, roT: 3 });
    has(C, '$1,000 to $1,150 in 1 year ' + p2(pct(B1.big)) + ' ' + p2(pct(cell(B1.num, 'Annualized ROI'))), 'compare row 1'); has(C, '$600 to $800 in 3 years ' + p2(pct(B2.big)) + ' ' + p2(pct(cell(B2.num, 'Annualized ROI'))), 'compare row 2');
    has(C, 'is ' + p2(pct(B2.big)) + ' (' + p2(pct(cell(B2.num, 'Annualized ROI'))) + ' a year)', 'FAQ compare 2'); has(C, 'is ' + p2(pct(B1.big)) + ' (' + p2(pct(cell(B1.num, 'Annualized ROI'))) + ' a year)', 'FAQ compare 1');
    const F = await go({ roInv: 10000, roRet: 13000, roInc: 200, roCost: 150, roTax: 15 }); const fin = money(cell(F.num, 'Final value after costs'));
    has(C, 'the final value after costs and tax is ' + usd2(fin) + ', an ROI of ' + p2(pct(F.big)) + ' instead of 30.00%', 'fees example'); has(C, 'is ' + usd2(fin) + ' and the ROI is ' + p2(pct(F.big)) + ', not 30.00%', 'FAQ fees');
    const D = await go({ roInv: 1000, roRet: 9000, roT: 5, roAdd: 100, freq: 'monthly' }); const put = money(cell(D.num, 'Total you put in')), yr = pct(cell(D.num, 'Yearly rate'));
    has(C, 'puts in ' + usd0(put) + ', an ROI of ' + p2(pct(D.big)) + ' and a yearly rate of ' + p2(yr), 'added money example'); has(C, 'puts in ' + usd0(put) + ' and has an ROI of ' + p2(pct(D.big)) + ', a yearly rate of ' + p2(yr), 'FAQ added money');
    const T = await go({ roInv: 10000, roRet: 13000, roT: 5, roTarget: 10 }); const need = money(cell(T.tgt, 'You would need to end with'));
    has(C, 'you would need to end with ' + usd2(need), 'target sentence');
    const R = await go({ mode: 'rent', rtPrice: 250000, rtRent: 1800, rtExp: 600, rtVac: 5, rtCost: 8000, rtDown: 50000, rtRate: 6.5, rtTerm: 30 });
    has(C, 'Rent a year after 5% empty ' + usd0(money(cell(R.rt, 'Rent after vacancy'))), 'rental after vacancy'); has(C, 'Net operating income ' + usd0(money(cell(R.rt, 'Net operating income'))), 'rental NOI'); has(C, 'Cap rate ' + p2(pct(cell(R.rt, 'Cap rate'))), 'rental cap');
    has(C, '$200,000 at 6.5% for 30 years ' + usd0(money(cell(R.rt, 'Loan of', 1))) + ' a month', 'rental payment'); has(C, 'Cash flow after the loan ' + usd0(money(cell(R.rt, 'Cash flow after the loan'))), 'rental flow'); has(C, 'Cash you put in ($50,000 plus $8,000) ' + usd0(money(cell(R.rt, 'Cash you put in'))), 'rental cash in');
    has(C, 'Cash-on-cash ROI ' + p2(pct(cell(R.rt, 'Cash-on-cash ROI'))), 'rental coc'); has(C, 'the cash-on-cash ROI is ' + p2(pct(cell(R.rt, 'Cash-on-cash ROI'))), 'FAQ rental coc'); has(C, 'the cap rate is ' + p2(pct(cell(R.rt, 'Cap rate'))), 'FAQ rental cap');
    const R0 = await go({ mode: 'rent', rtPrice: 250000, rtRent: 1800, rtExp: 600, rtVac: 5, rtCost: 8000 });
    has(C, 'cash-on-cash ROI of ' + p2(pct(cell(R0.rt, 'Cash-on-cash ROI'))) + ' on ' + usd0(money(cell(R0.rt, 'Cash you put in'))), 'paid in cash sentence');
    const M = await go({ mode: 'mkt', mkSpend: 5000, mkRev: 20000, mkMargin: 40 }); const profit = money((M.mk.find((x) => x[0] === 'Profit') || [])[1]);
    has(C, 'the profit is ' + usd0(profit) + ' and the ROI is ' + p2(pct(M.big)), 'marketing example'); has(C, 'made ' + usd0(profit) + ' of profit, an ROI of ' + p2(pct(M.big)), 'FAQ marketing'); has(C, 'is ' + parseFloat(cell(M.mk, 'Revenue per $1')).toFixed(2) + ' for the same campaign', 'ROAS');
    has(C, 'breaks even at ' + usd0(money(cell(M.mk, 'Break-even revenue'))) + ' of revenue', 'break-even'); has(C, 'ROAS, revenue divided by spend, is ' + parseFloat(cell(M.mk, 'Revenue per $1')).toFixed(2), 'FAQ ROAS');
    ok('textVsTool', C.indexOf('=(B2-A2)/A2') >= 0 && C.indexOf('=RRI(C2,A2,B2)') >= 0, 'Excel formulas present');
  }

  /* ======== 2. extremes (closed forms typed here) ======== */
  { const ann = (roi, y) => (Math.pow(1 + roi, 1 / y) - 1) * 100;
    for (const c of [[1000, 1000, 3], [1000, 1500, 1], [100, 101, 1 / 365.25 * 1, 'days'], [5000, 250, 10], [1, 100000, 7], [250, 275, 0.5], [40000, 41234.56, 7.25]]) {
      const tu = c[3] === 'days' ? 'days' : 'years'; const t = c[3] === 'days' ? 1 : c[2]; const y = c[3] === 'days' ? 1 / 365.25 : c[2];
      const s = await go({ roInv: c[0], roRet: c[1], roT: t, tu });
      if ((c[1] - c[0]) / c[0] * 100 >= 1e6) ok('extremes', /over 1,000,000%/.test(s.big), 'huge ROI is shown as over 1,000,000%: ' + s.big); else near('extremes', pct(s.big), (c[1] - c[0]) / c[0] * 100, 0.0051 + (c[1] / c[0]) * 1e-9, 'ROI ' + c[0] + ' to ' + c[1]);
      const a = ann((c[1] - c[0]) / c[0], y); if (a < 1e6) near('extremes', pct(cell(s.num, 'Annualized ROI')), a, 0.0051 + Math.abs(a) * 1e-9, 'annualized ' + c[0] + ' to ' + c[1] + ' in ' + y + ' years');
    }
    const tl = await go({ roInv: 1000, roRet: 0, roT: 3 }); near('extremes', pct(tl.big), -100, 0.0051, 'total loss ROI'); near('extremes', pct(cell(tl.num, 'Annualized ROI')), -100, 0.0051, 'total loss annualized');
    const mo = await go({ roInv: 1000, roRet: 2000, roT: 1, tu: 'months' }); near('extremes', pct(cell(mo.num, 'Annualized ROI')), (Math.pow(2, 12) - 1) * 100, 0.51, 'doubling in a month');
    const g2 = await go({ roRet: 1500, roPct: 50 }); near('extremes', money(cell(g2.num, 'Total you put in')), 1000, 0.01, 'invested from final value and ROI');
    const g3 = await go({ roGain: 500, roPct: 25 }); near('extremes', money(cell(g3.num, 'Total you put in')), 2000, 0.01, 'invested from gain and ROI'); near('extremes', money(cell(g3.num, 'Final value')), 2500, 0.01, 'final from gain and ROI');
    const g4 = await go({ roRet: 2500, roGain: 500 }); near('extremes', money(cell(g4.num, 'Total you put in')), 2000, 0.01, 'invested from final value and gain'); near('extremes', pct(g4.big), 25, 0.0051, 'ROI from final value and gain');
    const g5 = await go({ roInv: 1000, roGain: -250 }); near('extremes', pct(g5.big), -25, 0.0051, 'loss typed as gain'); const g6 = await go({ roInv: 1000, roPct: 12.5 }); near('extremes', money(cell(g6.num, 'Final value')), 1125, 0.01, 'final from ROI');
    /* payment schedule solver typed here: 1000 at t0 and 100 at the end of each year for 2 years -> 1300 */
    const sc = await go({ roInv: 1000, roRet: 1300, roT: 2, roAdd: 100, freq: 'annual' });
    let lo = -0.99, hi = 5; const f = (r) => 1000 * Math.pow(1 + r, 2) + 100 * (1 + r) + 100 - 1300; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
    near('extremes', pct(cell(sc.num, 'Yearly rate')), (lo + hi) / 2 * 100, 0.0051, 'yearly rate with 2 yearly payments'); near('extremes', money(cell(sc.num, 'Total you put in')), 1200, 0.01, 'total in with 2 payments');
    const net = await go({ roInv: 1000, roRet: 1500, roInc: 100, roCost: 50, roTax: 20 }); const r = 1500 + 100 - 50, fv = r - (r - 1000) * 0.2; near('extremes', money(cell(net.num, 'Final value after costs')), fv, 0.01, 'final after costs and tax');
    const nt = await go({ roInv: 1000, roRet: 900, roInc: 0, roCost: 0, roTax: 30 }); near('extremes', pct(nt.big), -10, 0.0051, 'no tax on a loss');
    const rn = await go({ mode: 'rent', rtPrice: 100000, rtRent: 1000 }); near('extremes', pct(cell(rn.rt, 'Cap rate')), 12, 0.0051, 'cap rate with no expenses'); near('extremes', pct(cell(rn.rt, 'Gross yield')), 12, 0.0051, 'gross yield');
    const rv = await go({ mode: 'rent', rtPrice: 100000, rtRent: 1000, rtVac: 100 }); near('extremes', money(cell(rv.rt, 'Net operating income')), 0, 0.01, 'all vacant');
    const mk1 = await go({ mode: 'mkt', mkSpend: 1000, mkRev: 1000 }); near('extremes', pct(mk1.big), 0, 0.0051, 'marketing break-even at full margin');
    const mk2 = await go({ mode: 'mkt', mkSpend: 100, mkRev: 0 }); near('extremes', pct(mk2.big), -100, 0.0051, 'marketing no revenue');
    const t0 = Date.now(); await go({ roInv: 0.01, roRet: 999999999999, roT: 0.001, roAdd: 9999999, freq: 'weekly', roBI: 1, roBR: 2, roBT: 1, roTarget: 100000 }); ok('extremes', Date.now() - t0 < 4000, 'huge values answer within 4 s');
    const e = await go({ roInv: 1000 }); const hid = await ctx.eval('document.getElementById("roBody").style.display'); ok('extremes', hid === 'none' && e.big === '—', 'only the amount invested shows no result (body ' + hid + ', headline "' + e.big + '")');
  }

  /* ======== 3. visual ======== */
  { const s = await go({ roInv: 1000, roRet: 2000, roT: 4, roBI: 600, roBR: 800, roBT: 3, roCI: 1000, roCR: 1150, roCT: 1 });
    const bar = JSON.parse(await ctx.eval('JSON.stringify((function(){var sg=[].map.call(document.querySelectorAll("#roBar .ro-seg"),function(e){return {l:parseFloat(e.style.left),w:parseFloat(e.style.width)}}),t=document.querySelector("#roBar .ro-tick");return {sg:sg,tick:t?parseFloat(t.style.left):-1}})())'));
    ok('visual', bar.sg.length === 2, 'money bar has 2 segments'); near('visual', bar.sg[0].w, 50, 0.01, 'kept part is half of the bar'); near('visual', bar.sg[1].w, 50, 0.01, 'gain part is half of the bar'); near('visual', bar.tick, 50, 0.01, 'tick sits at the amount put in');
    const l = await go({ roInv: 1000, roRet: 400 }); const bl = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#roBar .ro-seg"),function(e){return {c:e.className,w:parseFloat(e.style.width)}}))')); ok('visual', /ro-loss/.test(bl[1].c), 'a loss is drawn in the loss colour'); near('visual', bl[0].w, 40, 0.01, 'kept part of a loss'); near('visual', bl[1].w, 60, 0.01, 'lost part of a loss'); void l;
    await go({ roInv: 1000, roRet: 2000, roT: 4, roBI: 600, roBR: 800, roBT: 3, roCI: 1000, roCR: 1150, roCT: 1 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#roSpread svg");if(!s)return null;var pl=s.querySelector("polyline"),c=s.querySelector("circle"),r=s.getBoundingClientRect(),vb=s.viewBox.baseVal;var ts=[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(t.getAttribute("font-size"))*r.width/vb.width});return {pts:pl.getAttribute("points").split(" ").length,minText:Math.min.apply(null,ts),ww:r.width,cw:s.parentNode.getBoundingClientRect().width,cx:parseFloat(c.getAttribute("cx")),cy:parseFloat(c.getAttribute("cy")),lab:[].map.call(s.querySelectorAll("text"),function(t){return t.textContent})}})())'));
    ok('visual', !!cv, 'spread chart drawn'); if (cv) { ok('visual', cv.pts === 41, 'spread line has 41 points: ' + cv.pts); ok('visual', cv.minText >= 11, 'chart text renders at ' + cv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', cv.ww <= cv.cw + 1, 'chart fits its box'); ok('visual', cv.lab.indexOf('100%') >= 0 || cv.lab.some((t) => /%$/.test(t)), 'axis shows percents'); ok('visual', cv.cx > 56 && cv.cx < 340 && cv.cy > 12 && cv.cy < 230, 'your dot sits inside the plot: ' + cv.cx + ',' + cv.cy); }
    const cm = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#roCmpBar .ro-cmp-r"),function(r){return {n:r.querySelector(".ro-cmp-n").textContent.replace(/\\s+/g," ").trim(),w:parseFloat(r.querySelector(".ro-cmp-t i").style.width),v:r.querySelector(".ro-cmp-v").textContent}}))'));
    ok('visual', cm.length === 3, 'compare shows 3 bars: ' + cm.length); if (cm.length === 3) { const mx = Math.max.apply(null, cm.map((q) => pct(q.v))); cm.forEach((q) => near('visual', q.w, Math.max(1.5, pct(q.v) / mx * 100), 0.02, 'compare bar width for ' + q.n)); ok('visual', /best/.test(cm[0].n) && pct(cm[0].v) >= pct(cm[1].v) && pct(cm[1].v) >= pct(cm[2].v), 'compare bars ranked best first'); }
    near('visual', pct(s.mval), pct(s.big), 0.0051, 'sticky bar equals the headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#roBody td,#roBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text renders at >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#roNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'numbers table value column aligned right: ' + colR.join(','));
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
    const hx = JSON.parse(await ctx.eval('JSON.stringify((function(){var o=document.getElementById("roEmbedBtn");return {btn:!!o,pre:document.getElementById("roEmbedTxt").textContent.length}})())')); ok('visual', hx.btn && hx.pre > 80, 'embed code present (' + hx.pre + ' chars)');
    const rn = await go({ mode: 'rent', rtPrice: 250000, rtRent: 1800 }); const rc = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#rtT td"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', rc >= 13, 'rental table text renders at >= 13px: ' + rc); near('visual', pct(rn.mval), pct(rn.big), 0.0051, 'rental sticky bar equals the headline');
    const mk = await go({ mode: 'mkt', mkSpend: 5000, mkRev: 20000, mkMargin: 40 }); near('visual', pct(mk.mval), pct(mk.big), 0.0051, 'marketing sticky bar equals the headline');
    const mw = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', mw <= 0, 'no horizontal scroll in marketing mode (' + mw + 'px)');
  }
  /* currency picker: every money figure follows it, no stray dollar sign */
  await go({ mode: 'inv', roInv: 1000, roRet: 1500 });
  await ctx.eval('__qa.set("roCur","EUR")'); const cE = await read(); ok('visual', /€/.test(cE.big + cE.sub + cE.tip) && !/\$/.test(cE.big + cE.sub + cE.tip + cE.mval), 'euro result has no dollar sign: ' + cE.sub + ' | ' + cE.tip);
  await ctx.eval('__qa.set("roCur","USD")');
  return { fails, cats, runs };
};
