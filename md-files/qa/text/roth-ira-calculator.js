/* FINAL GATE script for roth-ira-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, FAQ, phase-out tables, limit sentences) re-derived by DRIVING THE TOOL.
   extremes:   phase-out edges, zero cases, huge values against closed forms typed here (no engine code reused).
   visual:     limit bar, chart, tables, sticky bar and text size re-measured from the DOM against the numbers. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("riBig"),sub:g("riSub"),tip:g("riTip"),hint:g("riHint"),mval:g("riMVal"),mlab:g("riMLab"),split:rows("riSplit"),lim:rows("riLimT"),sched:rows("riSched"),taxT:rows("riTaxT"),tradT:rows("riTradT"),magiNote:g("riMagiNote"),goalT:g("riGoalT"),limKey:g("riLimKey")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("riClear")', '(function(){var a=document.getElementById("riAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.set("riStatus","' + (o.status || 'single') + '")', '__qa.seg("riWhen","' + (o.when || 'end') + '")'];
    [['age', 'riAge'], ['ret', 'riRet'], ['rate', 'riRate'], ['magi', 'riMagi'], ['bal', 'riBal'], ['amt', 'riAmt'], ['comp', 'riComp'], ['infl', 'riInfl'], ['goal', 'riGoal'], ['gain', 'riGain'], ['tax', 'riTax'], ['taxRet', 'riTaxRet']].forEach(([k, id]) => { if (o[k] !== undefined) js.push('__qa.set("' + id + '","' + o[k] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const row = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? money(r[col === undefined ? 1 : col]) : NaN; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');

  if (!ctx.mobile) {
    /* ======== 1. textVsTool ======== */
    const A = await go({ age: 30, ret: 65, rate: 7 }); const roth = money(A.big), growth = row(A.split, 'Growth, never taxed'), put = row(A.split, 'Money you put in');
    has(H, usd0(roth), 'lead balance'); has(H, usd0(growth) + ' is growth', 'lead growth');
    has(C, 'Total put in over 35 years ' + usd0(put), 'example total put in'); has(C, 'Balance at 65 ' + usd0(roth), 'example balance'); has(C, 'Growth, never taxed ' + usd0(growth), 'example growth');
    has(C, 'Put in each year, age 30 to 49 ' + usd0(A.sched[1] ? money(A.sched[1][1]) : 0), 'example yearly amount young'); has(C, 'Put in each year, age 50 to 64 ' + usd0(money(A.sched[A.sched.length - 1][1])), 'example yearly amount from 50');
    has(C, 'Putting in the most you can each year from age 30 to 65 at 7% a year gives ' + usd0(roth) + ' (' + usd0(put) + ' put in)', 'FAQ balance at 65');
    const I = await go({ age: 30, ret: 65, rate: 7, infl: 2.5 }); const real = row(I.split, 'In today');
    has(C, 'In today’s dollars at 2.5% inflation ' + usd0(real), 'example real'); has(C, usd0(roth) + ' at 65 is worth ' + usd0(real) + ' today', 'FAQ inflation');
    const T = await go({ age: 30, ret: 65, rate: 7, gain: 15 }); const tb = row(T.taxT, 'Balance at 65', 2), ahead = row(T.taxT, 'Roth ahead by');
    has(C, 'reach ' + usd0(tb) + ', ' + usd0(ahead) + ' less', 'example taxable'); has(C, 'reach ' + usd0(tb) + ' instead of ' + usd0(roth) + ' in the Roth, a difference of ' + usd0(ahead), 'FAQ taxable');
    const F = await go({ age: 50, ret: 65, rate: 7 }); has(C, 'from age 50 to 65 reaches ' + usd0(money(F.big)), 'example from 50'); has(C, 'Starting at 50 for 15 years gives ' + usd0(money(F.big)), 'FAQ from 50');
    const N = await go({ age: 30, ret: 65, rate: 6, bal: 30000, amt: 7500 }); has(C, 'at 6% for 35 years, with each deposit at the end of the year, gives ' + usd0(money(N.big)), 'calculator.net check sentence');
    const D = await go({ age: 30, ret: 65, rate: 7, tax: 22, taxRet: 12 }); const dT = row(D.tradT, 'After tax at 65', 2), dR = row(D.tradT, 'After tax at 65', 1);
    has(C, usd0(dT) + ' for the traditional IRA beats ' + usd0(dR) + ' for the Roth', 'FAQ traditional wins'); ok('textVsTool', [0,1,-1].some((k) => C.indexOf('ends ' + usd0(dT - dR + k) + ' ahead on') >= 0), 'text traditional ahead (within $1 rounding)');
    const U = await go({ age: 30, ret: 65, rate: 7, tax: 22, taxRet: 32 }); const uT = row(U.tradT, 'After tax at 65', 2), uR = row(U.tradT, 'After tax at 65', 1);
    has(C, 'the Roth wins with ' + usd0(uR) + ' against ' + usd0(uT), 'FAQ Roth wins'); ok('textVsTool', [0,1,-1].some((k) => C.indexOf('the Roth ends ' + usd0(uR - uT + k) + ' ahead') >= 0), 'text Roth ahead (within $1 rounding)');
    const S = await go({ age: 30, ret: 65, rate: 7, magi: 160000 }); const l160 = row(S.lim, 'After the income phase-out');
    has(C, 'the 2026 limit drops from $7,500 to ' + usd0(l160), 'FAQ 160,000 limit'); has(C, 'is 0.467 of the way', 'FAQ share'); ok('textVsTool', /reduced to \$4,000 \(from \$7,500\)/.test(S.magiNote), 'note for 160,000 says reduced to $4,000: ' + S.magiNote);
    const J = await go({ age: 30, ret: 65, rate: 7, magi: 245000, status: 'mfj' }); has(C, 'gets ' + usd0(row(J.lim, 'After the income phase-out')), 'FAQ joint 245,000');
    const O = await go({ age: 55, ret: 65, rate: 7, magi: 160000 }); has(C, 'a single person at $160,000 of income gets ' + usd0(row(O.lim, 'After the income phase-out')), 'catch-up phase-out sentence');
    const M = await go({ age: 30, ret: 65, rate: 7, comp: 3000 }); has(C, 'someone who earned $3,000 can put in at most ' + usd0(row(M.lim, 'After the income phase-out')), 'pay cap sentence');
    /* the two phase-out tables */
    for (const [st, vals] of [['single', [150000, 153000, 155000, 160000, 165000, 168000]], ['mfj', [240000, 242000, 245000, 248000, 250000, 252000]]]) {
      for (const v of vals) { const s = await go({ age: 30, ret: 65, rate: 7, magi: v, status: st }); const lim = row(s.lim, 'After the income phase-out'); has(C, usd0(v) + ' ' + usd0(lim) + ' ' + (lim === 7500 ? 'Full' : lim === 0 ? 'None' : 'Reduced'), 'phase-out table row ' + st + ' ' + v); }
    }
    const nTab = await ctx.eval('document.querySelectorAll(".content .ri-ex-t tbody tr").length'); ok('textVsTool', nTab === 7 + 5 + 6 + 6, 'text tables list ' + nTab + ' rows');
    ok('textVsTool', C.indexOf('$153,000') >= 0 && C.indexOf('$168,000') >= 0 && C.indexOf('$242,000') >= 0 && C.indexOf('$252,000') >= 0, 'IRS ranges appear in the text');
  }

  /* ======== 2. extremes (closed forms typed here) ======== */
  { const BANDS = { single: [153000, 168000], mfj: [242000, 252000], mfs: [0, 10000], mfsapart: [153000, 168000] };
    const lim = (st, m, age, comp) => { const b = BANDS[st]; let base = 7500 + (age >= 50 ? 1100 : 0); if (comp !== undefined) base = Math.min(base, comp); if (m <= b[0]) return base; if (m >= b[1]) return 0; const F = Math.round((m - b[0]) * 1000 / (b[1] - b[0])); let l8 = Math.ceil(base * (1000 - F) / 10000) * 10; if (l8 < 200) l8 = 200; return Math.min(l8, base); };
    for (const c of [['single', 153000, 30], ['single', 153001, 30], ['single', 167999, 30], ['single', 168000, 30], ['single', 160500, 52], ['mfj', 242000, 30], ['mfj', 251995, 30], ['mfj', 252000, 30], ['mfs', 0, 30], ['mfs', 1, 30], ['mfs', 9999, 30], ['mfs', 10000, 30], ['mfsapart', 160000, 30], ['single', 0, 49], ['single', 0, 50]]) {
      const s = await go({ age: c[2], ret: c[2] + 10, rate: 5, magi: c[1], status: c[0] }); near('extremes', row(s.lim, 'After the income phase-out'), lim(c[0], c[1], c[2]), 0.01, 'limit ' + c[0] + ' income ' + c[1] + ' age ' + c[2]); }
    for (const c of [['single', 0, 3000], ['single', 40000, 0]]) { const s = await go({ age: 30, ret: 40, rate: 5, magi: c[1], status: c[0], comp: c[2] }); near('extremes', row(s.lim, 'After the income phase-out'), lim(c[0], c[1], 30, c[2]), 0.01, 'pay cap ' + c[2]); }
    const z = await go({ age: 30, ret: 31, rate: 0 }); near('extremes', money(z.big), 7500, 0.01, 'one year, zero return: just one contribution');
    const z2 = await go({ age: 30, ret: 32, rate: 10, bal: 1000, amt: 1000 }); near('extremes', money(z2.big), (1000 * 1.1 + 1000) * 1.1 + 1000, 0.51, 'two years at 10% from 1,000 with 1,000 a year');
    const z3 = await go({ age: 30, ret: 32, rate: 10, bal: 1000, amt: 1000, when: 'start' }); near('extremes', money(z3.big), (1000 + 1000) * 1.1 * 1.1 + 1000 * 1.1, 0.51, 'two years, deposits at the start');
    const t0 = Date.now(); await go({ age: 1, ret: 110, rate: 30, bal: 999999999, amt: 7500, gain: 60, tax: 60 }); ok('extremes', Date.now() - t0 < 4000, 'huge values answer within 4 s');
    const e = await go({ age: 30, ret: 65 }); const hid = await ctx.eval('document.getElementById("riBody").style.display'); ok('extremes', hid === 'none' && !/\$\d/.test(e.big), 'no return typed shows no result (body display ' + hid + ', headline "' + e.big + '")');
    const g = await go({ age: 30, ret: 65, rate: 7, bal: 10000000, goal: 1000 }); ok('extremes', /goal|past/.test(g.goalT), 'goal already reached says so: ' + g.goalT);
    const over = await go({ age: 30, ret: 65, rate: 7, magi: 300000 }); ok('extremes', /above the Roth limit/.test(over.tip) && money(over.big) === 0, 'income above the range: ' + over.tip);
  }

  /* ======== 3. visual ======== */
  { const s = await go({ age: 30, ret: 65, rate: 7, magi: 160000, gain: 15 });
    const lb = JSON.parse(await ctx.eval('JSON.stringify((function(){var t=document.querySelector("#riLimBar .ri-lim"),sg=[].map.call(t.querySelectorAll(".ri-seg"),function(e){return {l:parseFloat(e.style.left),w:parseFloat(e.style.width)}}),d=t.querySelector(".ri-dot");return {tw:t.getBoundingClientRect().width,sg:sg,dot:d?parseFloat(d.style.left):-1,dw:d?d.getBoundingClientRect().width:0}})())'));
    ok('visual', lb.sg.length === 3, 'limit bar has 3 segments'); near('visual', lb.sg[0].w + lb.sg[1].w + lb.sg[2].w, 100, 0.01, 'limit bar segments fill the track');
    const top = 168000 * 1.18; near('visual', lb.sg[0].w, 153000 / top * 100, 0.01, 'full-limit segment width to scale'); near('visual', lb.sg[1].w, 15000 / top * 100, 0.01, 'reduced segment width to scale'); near('visual', lb.dot, 160000 / top * 100, 0.01, 'your dot sits at your income on the scale');
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#riChart svg");if(!s)return null;var pls=s.querySelectorAll("polyline"),c=s.querySelector("circle"),r=s.getBoundingClientRect(),vb=s.viewBox.baseVal;var ts=[].map.call(s.querySelectorAll("text"),function(t){return parseFloat(t.getAttribute("font-size"))*r.width/vb.width});return {n:pls.length,pts:pls[1]?pls[1].getAttribute("points").split(" ").length:0,minText:Math.min.apply(null,ts),cx:parseFloat(c.getAttribute("cx")),cy:parseFloat(c.getAttribute("cy")),ww:r.width,cw:s.parentNode.getBoundingClientRect().width,lab:[].map.call(s.querySelectorAll("text"),function(t){return t.textContent})}})())'));
    ok('visual', !!cv, 'chart drawn'); if (cv) { ok('visual', cv.n >= 3, 'chart lines (Roth, money in, taxable): ' + cv.n); ok('visual', cv.pts === 36, 'Roth line has one point a year plus the start: ' + cv.pts); ok('visual', cv.minText >= 11, 'chart text renders at ' + cv.minText.toFixed(1) + 'px (floor 11)'); ok('visual', cv.ww <= cv.cw + 1, 'chart fits its box'); ok('visual', cv.lab.some((t) => /59/.test(t)), 'the 59½ marker is labelled'); ok('visual', cv.lab.indexOf('Age 30') >= 0 && cv.lab.indexOf('Age 65') >= 0, 'axis shows both ages'); ok('visual', cv.cx > 58 && cv.cx < 340, 'end dot sits inside the plot: ' + cv.cx); }
    near('visual', money(s.mval), money(s.big), 0.51, 'sticky bar equals the headline');
    ok('visual', s.sched.length === 36, 'schedule rows ' + s.sched.length);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#riBody td,#riBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text renders at >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#riLimT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'limit table value column aligned right: ' + colR.join(','));
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
    const hx = JSON.parse(await ctx.eval('JSON.stringify((function(){var o=document.getElementById("riEmbedBtn");return {btn:!!o,pre:document.getElementById("riEmbedTxt").textContent.length}})())')); ok('visual', hx.btn && hx.pre > 80, 'embed code present (' + hx.pre + ' chars)');
  }
  return { fails, cats, runs };
};
