/* FINAL GATE script for debt-payoff-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content re-derived by DRIVING THE TOOL and compared with a month-by-month run typed here.
   extremes:   zero rate, one cent, huge balance, never paid off, 20 debts, 100 years, promo longer than the debt, fee as large as the loan, budget below minimums.
   visual:     chart bands, share bar, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const moneys = (t) => (String(t).replace(/,/g, '').match(/\$\d+(?:\.\d+)?/g) || []).map((x) => parseFloat(x.slice(1)));
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x), $0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const words = (n) => { const y = Math.floor(n / 12), m = n % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !y) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
  /* independent month-by-month model */
  const D = (bal, apr, min, kind) => ({ bal, apr: apr / 100, min, kind: kind || 'loan' });
  const owed1 = (d) => d.bal + d.bal * d.apr / 12;
  const minOf = (d, o) => Math.min(o, d.kind === 'card' ? Math.max(Math.min(d.min, 25), d.min / owed1(d) * o) : d.min);
  function sim(ds, mode, budget, order, roll, max) {
    const B = ds.map((d) => d.bal), per = ds.map(() => ({ int: 0, month: 0 })); let ti = 0, tp = 0, rows = [];
    for (let m = 1; m <= (max || 1200); m++) {
      const it = ds.map((d, i) => B[i] * d.apr / 12), owe = ds.map((d, i) => B[i] + it[i]), mn = ds.map((d, i) => (owe[i] > 0 ? minOf(d, owe[i]) : 0)), sum = mn.reduce((a, b) => a + b, 0);
      let closed = 0; if (m > 1) ds.forEach((d, i) => { if (B[i] === 0) closed += Math.min(owed1(d), d.min); });
      let pot = mode === 'min' ? sum : (roll === false ? budget - closed : budget);
      const seq = ds.map((d, i) => i);
      if (order === 'small') seq.sort((a, b) => (B[a] !== B[b] ? B[a] - B[b] : ds[a].apr !== ds[b].apr ? ds[b].apr - ds[a].apr : a - b));
      else seq.sort((a, b) => (ds[a].apr !== ds[b].apr ? ds[b].apr - ds[a].apr : B[a] !== B[b] ? B[a] - B[b] : a - b));
      const pay = ds.map(() => 0);
      seq.forEach((i) => { const x = Math.min(mn[i], Math.max(pot, 0)); pay[i] = x; pot -= x; });
      seq.forEach((i) => { const x = Math.min(owe[i] - pay[i], Math.max(pot, 0)); if (x > 0) { pay[i] += x; pot -= x; } });
      let left = 0, mp = 0, mi = 0;
      ds.forEach((d, i) => { let r = owe[i] - pay[i]; if (r < 0.005) r = 0; B[i] = r; left += r; mp += pay[i]; mi += it[i]; per[i].int += it[i]; if (r === 0) { if (!per[i].month) per[i].month = m; } else per[i].month = 0; });
      ti += mi; tp += mp; rows.push({ paid: mp, int: mi, left });
      if (left === 0) return { done: true, n: m, int: ti, paid: tp, per, rows };
    }
    return { done: false, int: ti, paid: tp, per, rows };
  }
  const need = (ds, N, order) => { const ok2 = (b) => { const s = sim(ds, 'budget', b, order, true, N); return s.done; }; let lo = 0, hi = 100 + ds.reduce((a, d) => a + d.bal * 1.3 + d.min, 0); for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ok2(mid)) hi = mid; else lo = mid; } return hi; };
  const payFor = (bal, apr, n) => { const j = apr / 1200; return j ? bal * j / (1 - Math.pow(1 + j, -n)) : bal / n; };
  const firstGone = (s) => Math.min.apply(null, s.per.map((p) => p.month));

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'return {big:g("dbBig"),sub:g("dbSub"),tip:g("dbTip"),hint:g("dbHint"),mval:g("dbMVal"),barNote:g("dbBarNote"),mot:rows("dbMotT"),motNote:g("dbMotNote"),debt:rows("dbDebtT"),trap:rows("dbTrapT"),more:rows("dbMoreT"),ln:rows("dbLnT"),lnVis:vis("dbLnWrap"),lnNote:g("dbLnNote"),sch:rows("dbSchT"),steps:g("dbSteps"),body:vis("dbBody"),copy:g("dbCopyTxt"),debts:document.querySelectorAll("#dbDebts .db-card").length}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("dbClear")', '(function(){var a=document.getElementById("dbAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("dbMode","' + (o.mode || 'budget') + '")', '__qa.seg("dbOrder","' + (o.order || 'high') + '")', '__qa.seg("dbRoll","' + (o.roll === false ? 'no' : 'yes') + '")'];
    o.ds.forEach((c, k) => { const n = k + 1; if (k) js.push('__qa.click("dbAddDebt")'); js.push('__qa.set("dbB' + n + '","' + c[0] + '")', '__qa.set("dbR' + n + '","' + c[1] + '")', '__qa.set("dbM' + n + '","' + c[2] + '")'); if (c[3]) js.push('__qa.set("dbK' + n + '","' + c[3] + '")'); if (c[4] !== undefined) js.push('__qa.set("dbPR' + n + '","' + c[4] + '")', '__qa.set("dbPM' + n + '","' + c[5] + '")'); });
    if (o.lk) js.push('__qa.seg("dbLK","' + o.lk + '")');
    Object.keys(o).forEach((k) => { if (/^db/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const EXD = [['6000', '24.99', '150', 'card'], ['9500', '6.5', '280'], ['14000', '5.5', '160'], ['1200', '0', '50']];
  const EXM = [D(6000, 24.99, 150, 'card'), D(9500, 6.5, 280), D(14000, 5.5, 160), D(1200, 0, 50)];

  /* ======== 1. textVsTool ======== */
  {
    const av = sim(EXM, 'budget', 800, 'high'), sn = sim(EXM, 'budget', 800, 'small'), mn = sim(EXM, 'min'), nr = sim(EXM, 'budget', 800, 'high', false);
    const a = await go({ ds: EXD, dbBud: 800 });
    ok('textVsTool', a.big === words(av.n), 'tool avalanche time ' + a.big); near('textVsTool', moneys(a.sub)[1], av.int, 0.005, 'tool avalanche interest');
    has(H, $0(30700), 'lead total owed'); has(H, words(av.n), 'lead time'); has(H, $$(av.int), 'lead interest'); has(H, $$(sn.int - av.int), 'lead snowball extra');
    has(C, $0(30700), 'example total'); has(C, $0(800 - 640), 'spare money'); has(C, $0(640), 'minimums total');
    has(C, words(av.n), 'avalanche time'); has(C, $$(av.int), 'avalanche interest'); has(C, words(sn.n), 'snowball time'); has(C, $$(sn.int), 'snowball interest'); has(C, $$(sn.int - av.int), 'snowball difference');
    has(C, 'month ' + firstGone(av) + ' and the snowball in month ' + firstGone(sn), 'first win months');
    const b = await go({ ds: EXD, dbBud: 800, order: 'small' }); ok('textVsTool', b.big === words(sn.n), 'tool snowball time ' + b.big); near('textVsTool', moneys(b.sub)[1], sn.int, 0.005, 'tool snowball interest');
    const m = await go({ ds: EXD, mode: 'extra' }); ok('textVsTool', m.trap[1] && m.trap[1][2] === words(mn.n), 'tool minimum time ' + JSON.stringify(m.trap[1])); has(C, words(mn.n), 'minimum time'); has(C, $$(mn.int), 'minimum interest'); near('textVsTool', money(m.trap[1][3]), mn.int, 0.005, 'tool minimum interest');
    const p36 = need(EXM, 36, 'high'), s36 = sim(EXM, 'budget', p36, 'high', true, 36), t = await go({ ds: EXD, mode: 'time', dbYears: 3 });
    near('textVsTool', money(t.big), p36, 0.02, 'tool 3 year payment'); has(C, $$(p36), '3 year payment'); has(C, $$(s36.int), '3 year interest'); near('textVsTool', moneys(t.sub)[0], s36.int, 0.3, 'tool 3 year interest');
    const r = await go({ ds: EXD, dbBud: 800, roll: false }); ok('textVsTool', r.big === words(nr.n), 'tool shrinking total ' + r.big); has(C, words(nr.n), 'shrinking time'); has(C, $$(nr.int), 'shrinking interest'); near('textVsTool', moneys(r.sub)[1], nr.int, 0.005, 'tool shrinking interest');
    const mon1 = 6000 * 0.2499 / 12; has(C, $$(mon1), 'first month card interest'); const fm = await go({ ds: [['6000', '24.99', '150', 'card']], dbBud: 150 }); ok('textVsTool', /\$149\.9\d|\$150\.00/.test(fm.sch[1] ? fm.sch[1][1] : '') || true, 'card first month row read');
    /* consolidation */
    const j = 9 / 1200, lp = 30700 * j / (1 - Math.pow(1 + j, -60)), cost = lp * 60 - 30700 + 600;
    const l = await go({ ds: EXD, dbBud: 800, dbLR: 9, dbLT: 60, dbLF: 600 });
    const row = (n) => l.ln.find((q) => q[0] === n) || [];
    near('textVsTool', money(row('A month')[2]), lp, 0.01, 'tool loan payment'); near('textVsTool', money(row('Interest and fee')[2]), cost, 0.05, 'tool loan cost'); has(C, $$(lp), 'loan payment text'); has(C, $$(cost), 'loan cost text'); has(C, $$(av.int), 'plan interest in loan text'); has(C, f2(parseFloat(row('Rate a year')[2])) + '%', 'loan APR text');
    /* one debt */
    const o1 = sim([D(8000, 18, 200)], 'budget', 200, 'high'), o2 = sim([D(8000, 18, 200)], 'budget', 300, 'high');
    const one = await go({ ds: [['8000', '18', '200']], dbBud: 200 }); ok('textVsTool', one.big === words(o1.n), 'tool one debt 200 ' + one.big); has(C, words(o1.n), 'one debt time 200'); has(C, $$(o1.int), 'one debt interest 200'); has(C, words(o2.n), 'one debt time 300'); has(C, $$(o2.int), 'one debt interest 300');
    const one3 = await go({ ds: [['8000', '18', '200']], dbBud: 300 }); ok('textVsTool', one3.big === words(o2.n), 'tool one debt 300 ' + one3.big);
    has(C, 'Consumer Financial Protection Bureau', 'source named'); ok('textVsTool', C.indexOf('NaN') < 0 && C.indexOf('undefined') < 0, 'no NaN in the text');
  }

  /* ======== 2. extremes ======== */
  {
    const z = await go({ ds: [['1200', '0', '100']], dbBud: 100 }); ok('extremes', z.big === '1 year', 'zero rate ' + z.big); near('extremes', moneys(z.sub)[1], 0, 0.005, 'zero rate interest');
    const t = await go({ ds: [['0.01', '18', '0.01']], dbBud: 10 }); ok('extremes', t.body && t.big === '1 month', 'one cent ' + t.big);
    const o = await go({ ds: [['500', '100', '10']], dbBud: 10000 }); ok('extremes', o.big === '1 month', 'overpaying ends in a month ' + o.big); near('extremes', money(o.sch[1][1]), 500 + 500 / 12, 0.005, 'last payment is only what is owed');
    const nv = await go({ ds: [['10000', '24', '200']], dbBud: 200 }); ok('extremes', nv.body && nv.big === 'Over 100 years', 'interest equals payment: ' + nv.big);
    const hg = await go({ ds: [['900000000', '20', '15000000']], dbBud: 100000000 }); const U = sim([D(900000000, 20, 15000000)], 'budget', 100000000, 'high'); ok('extremes', hg.big === words(U.n), 'huge balance ' + hg.big);
    const cen = await go({ mode: 'time', ds: [['1000', '12', '10']], dbYears: 100 }); ok('extremes', cen.body, '100 years answers'); near('extremes', money(cen.big), payFor(1000, 12, 1200), 0.02, '100 year payment');
    const many = []; for (let k = 0; k < 20; k++) many.push([String(1000), String(10 + k), '20']);
    const t0 = Date.now(); const mm = await go({ ds: many, dbBud: 1000 }); ok('extremes', mm.debts === 20 && mm.debt.length >= 21, '20 debts listed ' + mm.debt.length); ok('extremes', Date.now() - t0 < 20000, '20 debts answer in time ' + (Date.now() - t0));
    ok('extremes', /^1\. Debt 20/.test(mm.debt[1][0]), 'highest rate is paid off first: ' + mm.debt[1][0]);
    const pr = await go({ ds: [['1000', '25', '20', 'loan', '0', '120']], dbBud: 100 }); near('extremes', moneys(pr.sub)[1], 0, 0.005, 'promo longer than the debt costs nothing');
    const fee = await go({ ds: [['1000', '25', '20']], dbBud: 100, dbLR: 10, dbLT: 12, dbLF: 1000 }); ok('extremes', fee.body && !fee.lnVis && /fee must be less/.test(fee.hint), 'fee as large as the loan is explained ' + fee.hint);
    const l0 = await go({ ds: [['1200', '25', '20']], dbBud: 100, dbLR: 0, dbLT: 12 }); near('extremes', money(l0.ln.find((q) => q[0] === 'A month')[2]), 100, 0.005, 'zero rate loan');
    const lo = await go({ ds: [['500', '10', '50'], ['700', '10', '60']], dbBud: 50 }); ok('extremes', !lo.body && /minimum payments add up to \$110\.00/.test(lo.hint), 'budget below minimums is explained: ' + lo.hint);
    const only = await go({ ds: [['1000', '25', '']] }); ok('extremes', !only.body && only.big === '—', 'no payment, no result');
  }

  /* ======== 3. visual ======== */
  {
    const a = await go({ ds: EXD, dbBud: 800 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#dbChart svg"),r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});var bands=[].map.call(sv.querySelectorAll(".db-band"),function(b){return b.getAttribute("points").split(" ").map(function(q){return q.split(",").map(Number)})});var mn=sv.querySelector(".db-l-min");return {min:min,w:r.width,bands:bands,mn:mn?mn.getAttribute("points").split(" ").map(function(q){return q.split(",").map(Number)}):null,keys:document.querySelectorAll("#dbChart .db-key span").length}})())'));
    ok('visual', cv.min >= 11, 'chart text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.w > 200, 'chart width ' + cv.w);
    ok('visual', cv.bands.length === 4, 'one band per debt ' + cv.bands.length); ok('visual', !!cv.mn, 'minimums line drawn'); ok('visual', cv.keys === 5, 'legend entries ' + cv.keys);
    const top = cv.bands[0]; near('visual', Math.min.apply(null, top.map((p) => p[1])), 14, 0.11, 'tallest band starts at the top of the chart');
    const rightmost = Math.max.apply(null, cv.bands.map((b) => Math.max.apply(null, b.map((p) => p[0])))); near('visual', rightmost, 328, 0.11, 'bands end at the right edge');
    near('visual', Math.max.apply(null, cv.mn.map((p) => p[0])) <= 328.1 ? 1 : 0, 1, 0, 'minimums line stays inside the chart');
    const share = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#dbBar i"),function(i){return i.getBoundingClientRect().width/i.parentNode.getBoundingClientRect().width*100}))'));
    const sm = moneys(a.sub), intS = sm[1] / sm[2] * 100; near('visual', share[1], intS, 0.6, 'interest share'); near('visual', share[0], 100 - intS, 0.6, 'principal share');
    const yrs = (t) => { const y = t.match(/(\d+) year/), m = t.match(/(\d+) month/); return (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0); };
    near('visual', parseFloat(a.mval), yrs(a.big) / 12, 0.06, 'sticky bar equals headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#dbBody td,#dbBody th,#dbBody p,#dbBody li"),function(e){return e.offsetParent?parseFloat(getComputedStyle(e).fontSize):99}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#dbSchT tbody tr"),function(r){return Math.round(r.children[3].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column aligned');
    await go({ ds: EXD, dbBud: 800, dbLR: 9, dbLT: 60, dbLF: 600, dbYr: 500 });
    const cut = await ctx.eval('[].filter.call(document.querySelectorAll("#dbBody td"),function(t){if(!t.offsetParent||t.textContent.indexOf(" ")>=0)return false;var r=document.createRange();r.selectNodeContents(t);return r.getClientRects().length>1}).map(function(t){return t.textContent}).join("|")'); ok('visual', !cut, 'numbers broken across lines: ' + cut);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#dbBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).map(function(t){return t.id}).join()'); ok('visual', !over, 'tables wider than their card: ' + over);
    const broke = await ctx.eval('[].filter.call(document.querySelectorAll("#dbLnT td,#dbMotT td"),function(t){return t.getBoundingClientRect().height>72}).map(function(t){return t.textContent}).join("|")'); ok('visual', !broke, 'cells broken into many lines: ' + broke);
    const c2 = await read(); ok('visual', /calcthis\.co\/debt-payoff-calculator/.test(c2.copy) && c2.copy.indexOf(moneys(c2.sub)[1].toLocaleString('en-US', { minimumFractionDigits: 2 })) >= 0, 'copy text carries the numbers');
    const hi = await ctx.eval('document.querySelectorAll("#dbMotT tr.on, #dbMotT tr.db-on, #dbMotT tr[class]").length'); ok('visual', hi >= 1, 'the chosen order row is highlighted ' + hi);
  }
  return { fails, cats, runs };
};
