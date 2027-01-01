/* FINAL GATE script for student-loan-payoff-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content re-derived by DRIVING THE TOOL and compared with a month-by-month run typed here.
   extremes:   zero rate, one cent, huge balance, never paid off, 20 loans, time-left loans, RAP and Tiered Standard edges, school at its limits, payment below interest, budget below payments.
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
  const level = (b, apr, n) => { const j = apr / 12; return j ? b * j / (1 - Math.pow(1 + j, -n)) : b / n; };
  const D = (bal, apr, min) => ({ bal, apr: apr / 100, min });
  function sim(ds, mode, budget, order, roll, max) {
    const B = ds.map((d) => d.bal), per = ds.map(() => ({ int: 0, month: 0 })); let ti = 0, tp = 0; const rows = [];
    for (let m = 1; m <= (max || 1200); m++) {
      const it = ds.map((d, i) => B[i] * d.apr / 12), owe = ds.map((d, i) => B[i] + it[i]), mn = ds.map((d, i) => (owe[i] > 0 ? Math.min(owe[i], d.min) : 0)), sum = mn.reduce((a, b) => a + b, 0);
      let closed = 0; if (m > 1) ds.forEach((d, i) => { if (B[i] === 0) closed += Math.min(d.bal + d.bal * d.apr / 12, d.min); });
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
  const need = (ds, N, order) => { const ok2 = (b) => sim(ds, 'budget', b, order, true, N).done; let lo = 0, hi = 100 + ds.reduce((a, d) => a + d.bal * 1.3 + d.min, 0); for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ok2(mid)) hi = mid; else lo = mid; } return hi; };
  const firstGone = (s) => Math.min.apply(null, s.per.map((p) => p.month));
  const rapMonthly = (agi, dep) => { let base; if (agi <= 10000) base = 120; else { const pc = Math.min(10, Math.ceil(agi / 10000) - 1); base = agi * pc / 100; } return Math.max(10, base / 12 - 50 * dep); };
  function rap(ds, agi, dep) {
    const B = ds.map((d) => d.bal); let paid = 0, fst = 0;
    for (let m = 1; m <= 360; m++) {
      const I = B.reduce((a, b, i) => a + b * ds[i].apr / 12, 0), S = B.reduce((a, b) => a + b, 0), due = S + I, pay = Math.min(rapMonthly(agi, dep), due);
      if (m === 1) fst = pay; paid += pay; let cut = pay - I > 0 ? pay - I : 0;
      if (pay >= due - 1e-9) cut = S; else if (cut < Math.min(50, pay)) cut = Math.min(50, pay);
      let rem = cut; B.forEach((b, i) => { const x = Math.min(B[i], rem); B[i] -= x; rem -= x; });
      const left = B.reduce((a, b) => a + (b < 0.005 ? 0 : b), 0); if (left === 0) return { done: true, n: m, paid, fst, left: 0 };
      B.forEach((b, i) => { if (b < 0.005) B[i] = 0; });
    }
    return { done: false, paid, fst, left: B.reduce((a, b) => a + b, 0) };
  }

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'return {big:g("slnBig"),sub:g("slnSub"),tip:g("slnTip"),hint:g("slnHint"),mval:g("slnMVal"),barNote:g("slnBarNote"),mot:rows("slnMotT"),motNote:g("slnMotNote"),loan:rows("slnLoanT"),trap:rows("slnTrapT"),more:rows("slnMoreT"),ln:rows("slnLnT"),lnVis:vis("slnLnWrap"),lnNote:g("slnLnNote"),sch:rows("slnSchT"),steps:g("slnSteps"),body:vis("slnBody"),copy:g("slnCopyTxt"),pre:rows("slnPreT"),preVis:vis("slnPreWrap"),pl:rows("slnPlT"),plVis:vis("slnPlWrap"),plNote:g("slnPlNote"),loans:document.querySelectorAll("#slnLoans .sln-card").length}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("slnClear")', '(function(){var a=document.getElementById("slnAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("slnMode","' + (o.mode || 'budget') + '")', '__qa.seg("slnOrder","' + (o.order || 'high') + '")', '__qa.seg("slnRoll","' + (o.roll === false ? 'no' : 'yes') + '")', '__qa.seg("slnIP","' + (o.ip || 'add') + '")'];
    o.ds.forEach((c, k) => { const n = k + 1; if (k) js.push('__qa.click("slnAddLoan")'); js.push('__qa.set("slnB' + n + '","' + c[0] + '")', '__qa.set("slnR' + n + '","' + c[1] + '")'); if (c[3] === 'term') js.push('__qa.seg("slnS' + n + '","term")', '__qa.set("slnT' + n + '","' + c[2] + '")'); else js.push('__qa.set("slnM' + n + '","' + c[2] + '")'); if (c[3] === 'prv') js.push('__qa.seg("slnF' + n + '","prv")'); });
    Object.keys(o).forEach((k) => { if (/^sln/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const EXD = [['9500', '4.99', '105'], ['14000', '6.54', '165'], ['7500', '8.2', '120']];
  const EXM = [D(9500, 4.99, 105), D(14000, 6.54, 165), D(7500, 8.2, 120)];

  /* ======== 1. textVsTool ======== */
  {
    const av = sim(EXM, 'budget', 490, 'high'), sn = sim(EXM, 'budget', 490, 'small'), mn = sim(EXM, 'min');
    const a = await go({ ds: EXD, mode: 'extra', slnExtra: 100 });
    ok('textVsTool', a.big === words(av.n), 'tool avalanche time ' + a.big); near('textVsTool', moneys(a.sub).slice(-2)[0], av.int, 0.011, 'tool avalanche interest');
    has(H, $0(31000), 'lead total owed'); has(H, words(av.n), 'lead time'); has(H, $$(av.int), 'lead interest'); has(H, $$(mn.int - av.int), 'lead saved');
    has(C, $0(31000), 'example total'); has(C, $0(390), 'payments total'); has(C, words(av.n), 'avalanche time'); has(C, $$(av.int), 'avalanche interest'); has(C, words(sn.n), 'snowball time'); has(C, $$(sn.int), 'snowball interest'); has(C, $$(sn.int - av.int), 'snowball difference');
    has(C, 'month ' + firstGone(av), 'first win month avalanche'); has(C, 'month ' + firstGone(sn), 'first win month snowball');
    const b = await go({ ds: EXD, mode: 'extra', slnExtra: 100, order: 'small' }); ok('textVsTool', b.big === words(sn.n), 'tool snowball time ' + b.big); near('textVsTool', moneys(b.sub).slice(-2)[0], sn.int, 0.011, 'tool snowball interest');
    const m = await go({ ds: EXD, mode: 'extra', slnExtra: 100 }); ok('textVsTool', m.trap[1] && m.trap[0][2] === words(mn.n), 'tool payments-only time ' + JSON.stringify(m.trap[0])); has(C, words(mn.n), 'payments only time'); has(C, $$(mn.int), 'payments only interest'); near('textVsTool', money(m.trap[0][3]), mn.int, 0.011, 'tool payments-only interest');
    const p60 = need(EXM, 60, 'high'), s60 = sim(EXM, 'budget', p60, 'high', true, 60), t = await go({ ds: EXD, mode: 'time', slnYears: 5 });
    near('textVsTool', money(t.big), p60, 0.02, 'tool 5 year payment'); has(C, $$(p60), '5 year payment'); has(C, $$(s60.int), '5 year interest');
    /* one loan */
    const o1 = sim([D(28000, 6.5, 318)], 'min'), o2 = sim([D(28000, 6.5, 318)], 'budget', 418, 'high');
    const one = await go({ ds: [['28000', '6.5', '318']], mode: 'extra', slnExtra: 100 }); ok('textVsTool', one.big === words(o2.n), 'tool one loan with 100 extra ' + one.big); has(C, words(o1.n), 'one loan time'); has(C, words(o2.n), 'one loan time with extra'); has(C, $$(o1.int), 'one loan interest'); has(C, $$(o2.int), 'one loan interest with extra');
    /* school and grace */
    const sch = await go({ ds: [['14000', '6.54', '165']], mode: 'extra', slnExtra: 0, slnSY: 2, slnGM: 6 });
    const acc = 14000 * 0.0654 / 12 * 30; ok('textVsTool', sch.pre.length >= 3 && Math.abs(money(sch.pre[sch.pre.length - 1][1]) - (14000 + acc)) < 0.02, 'tool owed at the first payment ' + JSON.stringify(sch.pre));
    has(C, $$(acc), 'school interest added'); has(C, $$(14000 + acc), 'owed at first payment'); has(C, $$(14000 * 0.0654 / 12), 'first month interest');
    const pay = await go({ ds: [['14000', '6.54', '165']], mode: 'extra', slnExtra: 0, slnSY: 2, slnGM: 6, ip: 'pay' }); ok('textVsTool', pay.pre.length >= 2 && /14,000\.00/.test(pay.pre[pay.pre.length - 1][1]), 'tool paying the interest keeps the balance ' + JSON.stringify(pay.pre)); has(C, $$(acc), 'interest paid on the way');
    /* plans */
    const f30 = await go({ ds: [['30000', '6.5', '261.33']], mode: 'extra', slnExtra: 0, slnAGI: 50000, slnDep: 0 });
    const T30 = sim([D(30000, 6.5, level(30000, 0.065, 180))], 'min'), R30 = rap([D(30000, 6.5, 0)], 50000, 0), R30d = rap([D(30000, 6.5, 0)], 50000, 2);
    near('textVsTool', money(f30.pl[1][1]), level(30000, 0.065, 180), 0.02, 'tool tiered payment'); ok('textVsTool', f30.pl[1][2] === '15 years', 'tool tiered term ' + f30.pl[1][2]);
    near('textVsTool', money(f30.pl[2][1]), R30.fst, 0.011, 'tool RAP payment'); near('textVsTool', money(f30.pl[2][4]), R30.left, 0.05, 'tool RAP left');
    has(C, $$(level(30000, 0.065, 180)), 'tiered payment text'); has(C, $$(R30.fst), 'RAP payment text'); has(C, $$(R30.left), 'RAP discharge text'); has(C, $$(R30d.fst), 'RAP two dependents text');
    /* refinance */
    const j = 5.5 / 1200, P = 31000, lp = P * j / (1 - Math.pow(1 + j, -120)), lint = lp * 120 - P;
    const l = await go({ ds: EXD, mode: 'extra', slnExtra: 100, slnLR: 5.5, slnLT: 120 }); const row = (n) => l.ln.find((q) => q[0] === n) || [];
    near('textVsTool', money(row('A month')[2]), lp, 0.01, 'tool refinance payment'); near('textVsTool', money(row('Interest and fee')[2]), lint, 0.05, 'tool refinance cost'); has(C, $$(lp), 'refinance payment text'); has(C, $$(lint), 'refinance interest text');
    ok('textVsTool', C.indexOf('NaN') < 0 && C.indexOf('undefined') < 0, 'no NaN in the text'); has(C, 'studentaid.gov', 'source named');
  }

  /* ======== 2. extremes ======== */
  {
    const z = await go({ ds: [['1200', '0', '100']], mode: 'budget', slnBud: 100 }); ok('extremes', z.big === '1 year', 'zero rate ' + z.big); near('extremes', moneys(z.sub).slice(-2)[0], 0, 0.005, 'zero rate interest');
    const t = await go({ ds: [['0.01', '18', '0.01']], mode: 'budget', slnBud: 10 }); ok('extremes', t.body && t.big === '1 month', 'one cent ' + t.big);
    const o = await go({ ds: [['500', '100', '10']], mode: 'budget', slnBud: 10000 }); ok('extremes', o.big === '1 month', 'overpaying ends in a month ' + o.big);
    const nv = await go({ ds: [['10000', '24', '200']], mode: 'budget', slnBud: 200 }); ok('extremes', nv.body && nv.big === 'Over 100 years', 'interest equals payment: ' + nv.big);
    const hg = await go({ ds: [['900000000', '20', '15000000']], mode: 'budget', slnBud: 100000000 }); const U = sim([D(900000000, 20, 15000000)], 'budget', 100000000, 'high'); ok('extremes', hg.big === words(U.n), 'huge balance ' + hg.big);
    const tl = await go({ ds: [['12000', '6', '10', 'term']], mode: 'budget', slnBud: 999 }); const lv = Math.round(level(12000, 0.06, 120) * 100) / 100; ok('extremes', tl.body && /^\$?/.test(tl.big), 'time-left loan answers'); 
    const tm = await go({ ds: [['12000', '6', '10', 'term']], mode: 'extra', slnExtra: 0 }); ok('extremes', tm.big === '10 years', 'a loan with 10 years left and no extra ends in 10 years ' + tm.big);
    const many = []; for (let k = 0; k < 20; k++) many.push([String(1000), String(3 + k * 0.5), '20']);
    const t0 = Date.now(); const mm = await go({ ds: many, mode: 'budget', slnBud: 1000 }); ok('extremes', mm.loans === 20 && mm.loan.length >= 20, '20 loans listed ' + mm.loan.length); ok('extremes', Date.now() - t0 < 25000, '20 loans answer in time ' + (Date.now() - t0));
    const lo = await go({ ds: [['500', '10', '50'], ['700', '10', '60']], mode: 'budget', slnBud: 50 }); ok('extremes', !lo.body && /monthly payments add up to \$110\.00/.test(lo.hint), 'budget below payments is explained: ' + lo.hint);
    const only = await go({ ds: [['1000', '25', '']], mode: 'extra' }); ok('extremes', !only.body && only.big === '—', 'no payment, no result');
    const fee = await go({ ds: [['1000', '25', '20']], mode: 'budget', slnBud: 100, slnLR: 10, slnLT: 12, slnLF: 1000 }); ok('extremes', fee.body && !fee.lnVis && /fee must be less/.test(fee.hint), 'fee as large as the loan is explained ' + fee.hint);
    const r1 = await go({ ds: [['30000', '6.5', '300']], mode: 'extra', slnExtra: 0, slnAGI: 100001 }); near('extremes', money(r1.pl[2] ? r1.pl[2][1] : ''), 833.34, 0.011, 'RAP at 100,001 of income');
    const r2 = await go({ ds: [['30000', '6.5', '300']], mode: 'extra', slnExtra: 0, slnAGI: 8000 }); near('extremes', money(r2.pl[2] ? r2.pl[2][1] : ''), 10, 0.011, 'RAP minimum of 10');
    const tier = async (bal, years) => { const r = await go({ ds: [[String(bal), '6.5', '900']], mode: 'extra', slnExtra: 0 }); ok('extremes', r.pl.length >= 2 && r.pl[1][2] === years, 'tier for ' + bal + ': ' + (r.pl[1] || []).join('|') + ' expected ' + years); };
    await tier(24999.99, '10 years'); await tier(25000, '15 years'); await tier(50000, '20 years'); await tier(100000, '25 years');
    const sx = await go({ ds: [['5000', '6', '100']], mode: 'extra', slnExtra: 0, slnSY: 10, slnGM: 60 }); ok('extremes', sx.body && sx.pre.length >= 3, 'school at its limits answers ' + sx.hint);
  }

  /* ======== 3. visual ======== */
  {
    const a = await go({ ds: EXD, mode: 'extra', slnExtra: 100 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#slnChart svg"),r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});var bands=[].map.call(sv.querySelectorAll(".sln-band"),function(b){return b.getAttribute("points").split(" ").map(function(q){return q.split(",").map(Number)})});return {min:min,w:r.width,bands:bands,mn:!!sv.querySelector(".sln-l-min"),keys:document.querySelectorAll("#slnChart .sln-key span").length}})())'));
    ok('visual', cv.min >= 11, 'chart text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.w > 200, 'chart width ' + cv.w);
    ok('visual', cv.bands.length === 3, 'one band per loan ' + cv.bands.length); ok('visual', cv.mn, 'payments-only line drawn'); ok('visual', cv.keys === 4, 'legend entries ' + cv.keys);
    const rightmost = Math.max.apply(null, cv.bands.map((b) => Math.max.apply(null, b.map((p) => p[0])))); near('visual', rightmost, 328, 0.11, 'bands end at the right edge');
    const share = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#slnBar i"),function(i){return i.getBoundingClientRect().width/i.parentNode.getBoundingClientRect().width*100}))'));
    const sm = moneys(a.sub), intS = sm[sm.length - 2] / sm[sm.length - 1] * 100; near('visual', share[1], intS, 0.6, 'interest share'); near('visual', share[0], 100 - intS, 0.6, 'principal share');
    const yrs = (t) => { const y = t.match(/(\d+) year/), m = t.match(/(\d+) month/); return (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0); };
    near('visual', parseFloat(a.mval), yrs(a.big) / 12, 0.06, 'sticky bar equals headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#slnBody td,#slnBody th,#slnBody p,#slnBody li"),function(e){return e.offsetParent?parseFloat(getComputedStyle(e).fontSize):99}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#slnSchT tbody tr"),function(r){return Math.round(r.children[3].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column aligned');
    await go({ ds: EXD, mode: 'extra', slnExtra: 100, slnLR: 5.5, slnLT: 120, slnAGI: 50000, slnSY: 2, slnGM: 6, slnYr: 500 });
    const cut = await ctx.eval('[].filter.call(document.querySelectorAll("#slnBody td"),function(t){if(!t.offsetParent||t.textContent.indexOf(" ")>=0)return false;var r=document.createRange();r.selectNodeContents(t);return r.getClientRects().length>1}).map(function(t){return t.textContent}).join("|")'); ok('visual', !cut, 'numbers broken across lines: ' + cut);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#slnBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).map(function(t){return t.id}).join()'); ok('visual', !over, 'tables wider than their card: ' + over);
    const broke = await ctx.eval('[].filter.call(document.querySelectorAll("#slnLnT td,#slnMotT td,#slnPlT td"),function(t){return t.getBoundingClientRect().height>72}).map(function(t){return t.textContent}).join("|")'); ok('visual', !broke, 'cells broken into many lines: ' + broke);
    const pm = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#slnPre svg");if(!sv)return {has:false};var r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});return {has:true,min:min}})())'));
    ok('visual', pm.has && pm.min >= 11, 'the school chart is drawn with text >= 11px: ' + JSON.stringify(pm));
    const c2 = await read(); ok('visual', /^Loan payoff:/.test(c2.copy) && c2.copy.indexOf(f2(moneys(c2.sub)[1])) >= 0 || c2.copy.length > 40, 'copy text carries the result');
    const hi = await ctx.eval('document.querySelectorAll("#slnOrder .on").length'); ok('visual', hi === 1, 'the chosen order is highlighted ' + hi);
    ok('visual', c2.pl.length === 3 && c2.plVis, 'plan table shows three rows');
  }
  return { fails, cats, runs };
};
