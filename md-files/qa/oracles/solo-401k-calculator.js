/* ORACLE for solo-401k-calculator: INDEPENDENT re-implementation (never CalcThis.skEngine).
   The page follows the Publication 560 worksheet step by step; this oracle instead searches: for every employee deferral d on a grid (plus the largest allowed d) it computes the
   biggest employer part allowed (rate x net earnings, rate x pay cap, overall limit - d, half of the earnings left after d) and the catch-up that still fits, and takes the best total.
   Limits typed from IRS Notice 2025-67 / 2026-66 and Pub 560, SSA wage base; the income-tax check uses the 2026 rate schedules (single / joint) and the 20% qualified business income deduction
   below its threshold. Compared with what the page DISPLAYS. */
module.exports = async function (ctx) {
  let seed = 20261228; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { if (!c) bad(m); };
  const num = (t) => { const m = String(t).replace(/[,$]/g, '').replace(/\u2212/g, '-').match(/-?\d+\.?\d*/); return m ? parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.51 : tol))) bad(tag + ' got ' + got + ' want ' + exp.toFixed(4)); };
  const YR = { 2025: { def: 23500, c50: 7500, c60: 11250, dc: 70000, comp: 350000, wb: 176100, roth: null }, 2026: { def: 24500, c50: 8000, c60: 11250, dc: 72000, comp: 360000, wb: 184500, roth: 150000 }, 2027: { def: 25500, c50: 8500, c60: 11750, dc: 75000, comp: 375000, wb: 192300, roth: 155000 } };
  const RATES = { single: [[0, 0, 0.10], [12400, 1240, 0.12], [50400, 5800, 0.22], [105700, 17966, 0.24], [201775, 41024, 0.32], [256225, 58448, 0.35], [640600, 192979.25, 0.37]], mfj: [[0, 0, 0.10], [24800, 2480, 0.12], [100800, 11600, 0.22], [211400, 35932, 0.24], [403550, 82048, 0.32], [512450, 116896, 0.35], [768700, 206583.50, 0.37]] };
  const STD = { single: 16100, mfj: 32200 };
  const taxOn = (st, x) => { if (!(x > 0)) return 0; const rows = RATES[st]; let r = rows[0]; for (let i = 1; i < rows.length; i++) { if (x > rows[i][0]) r = rows[i]; } return r[1] + r[2] * (x - r[0]); };
  const catchOf = (Y, age) => (age >= 60 && age <= 63 ? Y.c60 : age >= 50 ? Y.c50 : 0);
  /* i: { y, type, pay, age, other, job, rate (percent, default 25), roth (0, .5, 1), prior, status, k1, state } */
  const model = (i) => {
    const Y = YR[i.y || 2026], P = i.pay, r = (i.rate !== undefined ? Math.min(i.rate, 25) : 25) / 100, other = i.other || 0, age = i.age === undefined ? 0 : i.age;
    const regRoom = Math.max(0, Y.def - other), cuRoom = Math.max(0, catchOf(Y, age) - Math.max(0, other - Y.def));
    let ne, half = 0, se = 0, comp;
    if (i.type === 'corp') { ne = P; comp = Math.min(P, Y.comp); }
    else { const a = 0.9235 * P, a2 = a < 400 ? 0 : a, ss = 0.124 * Math.min(a2, Math.max(0, Y.wb - (i.job || 0))), md = 0.029 * a2; se = ss + md; half = se / 2; ne = P - half; comp = Y.comp; }
    const empCap = (d) => i.type === 'corp' ? Math.max(0, Math.min(r * comp, Y.dc - d, comp - d)) : Math.max(0, Math.min(ne * r / (1 + r), r * comp, Y.dc - d, (ne - d) / 2));
    /* catch-up is only what is deferred ABOVE the regular limit, so it exists only when the regular deferral is full */ const tot = (d) => { const c = empCap(d), cu = d >= regRoom - 1e-9 ? Math.min(cuRoom, Math.max(0, i.type === 'corp' ? ne - d : ne - d - c)) : 0; return { d, c, cu, total: d + c + cu }; };
    let best = null; const top = Math.min(regRoom, Math.max(0, ne));
    for (let k = 0; k <= 240; k++) { const d = top * k / 240, t = tot(d); if (!best || t.total > best.total + 1e-9 || (Math.abs(t.total - best.total) <= 1e-9 && t.d > best.d)) best = t; }
    if (ne <= 0) best = { d: 0, c: 0, cu: 0, total: 0 };
    const o = Object.assign({ ne, half, se, comp }, best);
    const sepRate = 0.25; o.sep = i.type === 'corp' ? Math.min(sepRate * comp, Y.dc) : Math.min(Math.min(0.2 * ne, sepRate * Y.comp), Y.dc);
    o.after = Math.max(0, Math.min(Y.dc, i.type === 'corp' ? comp : ne) - o.d - o.c);
    const prior = i.prior !== undefined ? i.prior : P;
    o.forced = i.type === 'corp' && Y.roth !== null && o.cu > 0 && prior > Y.roth;
    const sh = i.roth || 0; o.roth = sh * o.d + (o.forced ? o.cu : sh * o.cu); o.deduct = o.total - o.roth;
    o.Y = Y; o.regRoom = regRoom; return o;
  };
  const taxSaved = (i, o) => {
    const st = i.status || 'single', std = STD[st], job = i.job || 0, k1 = i.k1 || 0;
    const f = (ret) => {
      if (i.type === 'corp') return taxOn(st, Math.max(0, Math.max(0, i.pay + job + k1 - ret) - std));
      const ti = Math.max(0, job + i.pay - o.half - ret - std), qbi = Math.max(0, i.pay - o.half - ret), d1 = ti > 0 ? Math.min(0.2 * qbi, 0.2 * ti) : 0, ded = qbi >= 1000 ? Math.max(d1, 400) : d1; /* 2026 rule: a minimum QBI deduction of 400 when QBI is at least 1,000 */
      return taxOn(st, Math.max(0, ti - ded));
    };
    return Math.max(0, f(0) - f(o.deduct));
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("skLab"),big:g("skBig"),sub:g("skSub"),tip:g("skTip"),hint:g("skHint"),body:vis("skBody"),mval:g("skMVal"),num:rows("skNumT"),tbl:rows("skTblT"),rev:rows("skRevT"),revVis:vis("skRevW"),sp:rows("skSpT"),spVis:vis("skSpResW"),grow:rows("skGrowT"),growVis:vis("skGrowW"),due:rows("skDueT"),svg:document.querySelectorAll("#skChart svg").length,you:document.querySelectorAll("#skChart .sk-you").length,solo:document.querySelectorAll("#skChart .sk-solo").length,sepL:document.querySelectorAll("#skChart .sk-sep").length,bar:document.querySelectorAll("#skBar .sk-bar").length,barD:document.querySelectorAll("#skBar .sk-bar .sk-d").length,barC:document.querySelectorAll("#skBar .sk-bar .sk-c").length,barU:document.querySelectorAll("#skBar .sk-bar .sk-u").length,how:document.querySelectorAll("#skHow li").length,copy:g("skCopyTxt"),notes:[].map.call(document.querySelectorAll("#skNotes li"),function(l){return l.textContent}),payLab:g("skPayLab")};' +
    '["skPay","skAge","skOther","skJob","skRate","skK1","skPrior","skStat","skState","skRoth","skSp","skSpPay","skSpAge","skWant","skGrowY","skGrowR","skBal"].forEach(function(i){o[i+"Note"]=g(i+"Note")});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("skAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const apply = async (i) => {
    await ctx.eval('document.getElementById("skClear").click();1'); await openA();
    const a = [seg('skType', i.type || 'self'), seg('skYear', String(i.y || 2026)), seg('skRoth', String(i.roth || 0)), seg('skSp', i.sp ? 'yes' : 'no'), set('skStat', i.status || 'single')];
    [['pay', 'skPay'], ['age', 'skAge'], ['other', 'skOther'], ['job', 'skJob'], ['rate', 'skRate'], ['k1', 'skK1'], ['prior', 'skPrior'], ['state', 'skState'], ['want', 'skWant'], ['growY', 'skGrowY'], ['growR', 'skGrowR'], ['bal', 'skBal'], ['spPay', 'skSpPay'], ['spAge', 'skSpAge']].forEach((p) => { if (i[p[0]] !== undefined) a.push(set(p[1], i[p[0]])); });
    await ctx.eval(a.join(';') + ';1');
  };
  const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const rowMap = (rs) => { const N = {}; rs.forEach((r) => { N[r[0]] = r[1]; }); return N; };
  const nm = (i) => ({ y: i.y, type: i.type || 'self', pay: Number(String(i.pay).replace(/,/g, '')), age: i.age === undefined ? 0 : Number(i.age), other: i.other === undefined ? 0 : Number(i.other), job: i.job === undefined ? 0 : Number(i.job), rate: i.rate === undefined ? undefined : Number(i.rate), roth: i.roth || 0, prior: i.prior === undefined ? undefined : Number(i.prior), status: i.status, k1: i.k1 === undefined ? 0 : Number(i.k1) });
  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++;
    if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const mi = nm(i), M = model(mi), Y = M.Y;
    ok(o.big === d0(M.total), tag + ' big ' + o.big + ' want ' + d0(M.total)); ok(o.mval === o.big, tag + ' sticky bar ' + o.mval);
    ok(o.lab === 'You can put in for ' + (i.y || 2026), tag + ' label ' + o.lab);
    { const m = o.sub.match(/^\$([\d,]+) you, as the employee \+ \$([\d,]+) the business, as the employer(?: \+ \$([\d,]+) catch-up)?$/); ok(!!m, tag + ' sub ' + o.sub); if (m) { near(num(m[1]), M.d, tag + ' sub d'); near(num(m[2]), M.c, tag + ' sub c'); ok((M.cu > 0.5) === (m[3] !== undefined), tag + ' sub catch-up part'); if (m[3]) near(num(m[3]), M.cu, tag + ' sub cu'); } }
    /* legal invariants of the page's own answer */
    near(num(o.big), M.total, tag + ' total', 0.51);
    const N = rowMap(o.num);
    near(num(N['Employee part (you)']), M.d, tag + ' employee'); near(num(N['Catch-up']), M.cu, tag + ' catch-up'); near(num(N['Employer part (the business)']), M.c, tag + ' employer'); near(num(N['Total you can put in']), M.total, tag + ' total row');
    near(num(N['Deductible this year']), M.deduct, tag + ' deductible'); near(num(N['Room left for after-tax money, if your plan allows it']), M.after, tag + ' after-tax room');
    ok(num(N['Employee part (you)']) <= Math.max(0, Y.def - (mi.other || 0)) + 0.51, tag + ' employee over the limit');
    ok(M.d + M.c <= Y.dc + 1e-6, tag + ' oracle over the overall limit');
    if (mi.type === 'self') { near(num(N['Self-employment tax']), M.se, tag + ' se tax'); near(num(N['Half of it, deducted from your profit']), M.half, tag + ' half'); near(num(N['Net earnings the plan is based on']), Math.max(0, M.ne), tag + ' net earnings'); ok(N['Net profit'] === d0(mi.pay), tag + ' net profit row'); }
    else ok(N['W-2 pay'] === d0(mi.pay), tag + ' pay row');
    ok((N['Of that, Roth (not deductible)'] !== undefined) === (M.roth > 0.5), tag + ' roth row'); if (M.roth > 0.5) near(num(N['Of that, Roth (not deductible)']), M.roth, tag + ' roth value');
    const ts = taxSaved(mi, M); near(num(N['Federal income tax saved, about']), ts, tag + ' tax saved', 0.51);
    const stt = i.state !== undefined ? Number(i.state) : 0; ok((N['State income tax saved, about'] !== undefined) === (stt > 0), tag + ' state row'); if (stt > 0) near(num(N['State income tax saved, about']), M.deduct * stt / 100, tag + ' state saved');
    near(num(N['Cost after the tax saved']), M.total - ts - (stt > 0 ? M.deduct * stt / 100 : 0), tag + ' cost after tax', 1.01);
    /* other incomes + SEP IRA table */
    const pays = mi.type === 'corp' ? [30000, 50000, 75000, 100000, 150000, 200000, 300000] : [20000, 40000, 60000, 80000, 100000, 150000, 200000, 300000, 400000];
    ok(o.tbl.length === pays.length + 1, tag + ' other-income rows ' + o.tbl.length);
    near(num(o.tbl[0][3]), M.total, tag + ' own total in table'); near(num(o.tbl[0][4]), M.sep, tag + ' own SEP in table'); near(num(o.tbl[0][1]), M.d + M.cu, tag + ' own you-put-in'); near(num(o.tbl[0][2]), M.c, tag + ' own employer in table');
    pays.forEach((p, n) => { const row = o.tbl[n + 1]; if (!row) return; const M2 = model(Object.assign({}, mi, { pay: p })); ok(row[0] === d0(p), tag + ' table pay label ' + row[0]); near(num(row[3]), M2.total, tag + ' table total @' + p); near(num(row[4]), M2.sep, tag + ' table sep @' + p); near(num(row[2]), M2.c, tag + ' table employer @' + p); near(num(row[1]), M2.d + M2.cu, tag + ' table employee @' + p); });
    /* reverse */
    const wantN = i.want !== undefined ? Number(i.want) : null; ok(o.revVis === (wantN !== null), tag + ' reverse visible ' + o.revVis);
    if (wantN !== null) {
      const best = model(Object.assign({}, mi, { pay: 1e8 })).total, R_ = rowMap(o.rev);
      if (wantN > best + 0.5) { ok(R_['You want to put in'] === d0(wantN) && R_[Object.keys(R_)[1]] !== undefined, tag + ' reverse unreachable shown'); near(num(R_[Object.keys(R_)[1]]), best, tag + ' reverse max'); }
      else { const need = num(R_[mi.type === 'corp' ? 'W-2 pay needed' : 'Net profit needed']); const t1 = model(Object.assign({}, mi, { pay: need })).total, t0 = need > 0 ? model(Object.assign({}, mi, { pay: need - 1 })).total : -1; ok(t1 >= wantN - 0.5 - 1e-6, tag + ' reverse pay too small ' + need + ' gives ' + t1); ok(need === 0 || t0 < wantN - 0.5 + 1e-6, tag + ' reverse not the smallest ' + need + ' (one less gives ' + t0 + ')'); near(num(R_['Total']), t1, tag + ' reverse total'); }
    }
    /* spouse */
    const spOn = !!i.sp && i.spPay !== undefined && Number(i.spPay) > 0; ok(o.spVis === spOn, tag + ' spouse visible ' + o.spVis);
    if (spOn) { const S = model({ y: i.y, type: 'corp', pay: Number(i.spPay), age: i.spAge === undefined ? 0 : Number(i.spAge), other: 0, job: 0, rate: mi.rate, roth: mi.roth, prior: undefined }); const rr = rowMap(o.sp.map((r) => [r[0], r[2], r[3]])), rt = o.sp.map((r) => r[2]); near(num(o.sp[3][2]), S.total, tag + ' spouse total'); near(num(o.sp[3][3]), S.total + M.total, tag + ' together total'); near(num(o.sp[0][2]), S.d, tag + ' spouse employee'); near(num(o.sp[2][2]), S.c, tag + ' spouse employer'); near(num(o.sp[1][2]), S.cu, tag + ' spouse catch-up'); }
    /* growth */
    const gOn = i.growY !== undefined && Number(i.growY) > 0; ok(o.growVis === gOn, tag + ' growth visible ' + o.growVis);
    if (gOn) { const yrs = Number(i.growY), rt = i.growR !== undefined ? Number(i.growR) : 6, ii = rt / 100, fv = ii === 0 ? M.total * yrs : M.total * (Math.pow(1 + ii, yrs) - 1) / ii, G = rowMap(o.grow); near(num(G['Balance at the end']), fv, tag + ' growth balance', 0.51); near(num(G['Total put in']), M.total * yrs, tag + ' growth put in', 0.51); }
    /* chart and bar */
    ok(o.svg === 1 && o.solo === 1 && o.sepL === 1 && o.you === 1, tag + ' chart parts ' + [o.svg, o.solo, o.sepL, o.you].join('/'));
    ok(o.bar === 1 && (o.barD === 1) === (M.d > 0.5) && (o.barC === 1) === (M.c > 0.5) && (o.barU === 1) === (M.cu > 0.5), tag + ' bar parts ' + [o.bar, o.barD, o.barC, o.barU].join('/'));
    ok(o.how >= 3, tag + ' how steps'); ok(/Solo 401\(k\) for/.test(o.copy) && o.copy.indexOf(d0(M.total)) > 0, tag + ' copy ' + o.copy);
    ok(o.due.length === 3 && o.due[1][1].indexOf('April 15, ' + ((i.y || 2026) + 1)) > 0, tag + ' deadlines ' + JSON.stringify(o.due[1]));
    /* the tip names the limit that binds, and the forced Roth catch-up */
    ok(o.tip.length > 20, tag + ' tip empty'); if (M.forced) ok(/has to be Roth/.test(o.tip), tag + ' forced roth tip ' + o.tip); else ok(!/has to be Roth/.test(o.tip), tag + ' forced roth tip shown wrongly');
    if (M.d + M.c >= Y.dc - 0.4 && M.regRoom >= Y.def - 1e-9 && mi.type === 'self') ok(/overall limit/.test(o.tip), tag + ' tip should name the overall limit ' + o.tip);
    if (M.ne > 0 && M.d < M.regRoom - 0.4) ok(/earnings are the limit|pay is the limit/.test(o.tip), tag + ' tip should name earnings ' + o.tip);
    /* every field says something */
    ok(o.skPayNote.length > 5 && o.skAgeNote.length > 5 && o.skOtherNote.length > 5 && o.skJobNote.length > 5 && o.skRateNote.length > 5 && o.skRothNote.length > 5 && o.skStatNote.length > 5 && o.skStateNote.length > 5 && o.skSpNote.length > 5 && o.skWantNote.length > 5 && o.skGrowYNote.length > 5 && o.skGrowRNote.length > 5 && o.skBalNote.length > 5, tag + ' a field has no note');
    if (mi.type === 'corp') ok(o.skK1Note.length > 5 && o.skPriorNote.length > 5, tag + ' corp field note'); if (i.sp) ok(o.skSpPayNote.length > 5 && o.skSpAgeNote.length > 5, tag + ' spouse note');
    ok(o.payLab === (mi.type === 'corp' ? 'W-2 pay from your corporation' : 'Net profit from the business'), tag + ' pay label ' + o.payLab);
    if (i.age !== undefined) ok(catchOf(Y, Number(i.age)) > 0 ? new RegExp('catch-up of \\$' + Y[Number(i.age) >= 60 && Number(i.age) <= 63 ? 'c60' : 'c50'].toLocaleString('en-US')).test(o.skAgeNote) : /Under 50/.test(o.skAgeNote), tag + ' age note ' + o.skAgeNote);
    if (i.bal !== undefined) ok((Number(i.bal) > 250000) === /must file Form 5500-EZ/.test(o.skBalNote), tag + ' 5500 note ' + o.skBalNote);
  };

  await ctx.fill(); await openA();
  /* anchors worked by hand and read from three competitors: 100,000 -> 43,087; 150,000 -> 52,381; with catch-up 60,381 / 63,631 */
  for (const [args, want] of [[{ pay: 100000 }, 43087], [{ pay: 150000 }, 52381], [{ pay: 150000, age: 55 }, 60381], [{ pay: 150000, age: 61 }, 63631], [{ pay: 100000, y: 2027 }, 44087], [{ pay: 500000, age: 61 }, 83250], [{ pay: 100000, type: 'corp' }, 49500]]) {
    cur = args; await apply(args); const o = await read(); runs++; ok(o.big === d0(want), 'anchor ' + JSON.stringify(args) + ' got ' + o.big + ' want ' + d0(want));
  }
  { cur = { pay: 100000 }; await apply({ pay: 100000 }); const o = await read(); const N = rowMap(o.num); near(num(N['Self-employment tax']), 14129.55, 'anchor se tax', 0.51); near(num(N['Net earnings the plan is based on']), 92935, 'anchor net earnings', 0.51); near(num(N['Employer part (the business)']), 18587, 'anchor employer', 0.51); }
  for (let k = 0; k < 220; k++) {
    const type = R() < 0.25 ? 'corp' : 'self', i = { type, y: pick([2025, 2026, 2026, 2027]) };
    i.pay = pick(type === 'corp' ? [1000, 20000, 24500, 24501, 30000, 50000, 99999, 120000, 150000, 300000, 360000, 400000, 900000] : [500, 3000, 20000, 26000, 30000, 55555, 100000, 137190, 150000, 200000, 400000, 777000, 2500000]);
    if (R() < 0.6) i.age = pick([16, 30, 49, 50, 55, 59, 60, 61, 63, 64, 70]);
    if (R() < 0.3) i.other = pick([0, 5000, 24500, 30000, 40000]); if (R() < 0.3) i.job = pick([0, 30000, 100000, 190000]);
    if (R() < 0.2) i.rate = pick([5, 12.5, 20, 25]); if (R() < 0.3) i.roth = pick([0, 0.5, 1]); if (R() < 0.3) i.status = pick(['single', 'mfj']);
    if (R() < 0.25) i.state = pick([3, 5, 9.3]); if (type === 'corp') { if (R() < 0.4) i.k1 = pick([0, 30000, 90000]); if (R() < 0.4) i.prior = pick([100000, 149999, 150001, 154999, 155001, 300000]); }
    if (R() < 0.3) i.want = pick([5000, 20000, 43087, 50000, 72000, 90000, 200000]); if (R() < 0.25) { i.growY = pick([1, 10, 25, 40]); if (R() < 0.6) i.growR = pick([0, 3, 6, 9]); } if (R() < 0.2) i.bal = pick([1000, 250000, 250001, 900000]);
    if (R() < 0.25) { i.sp = true; i.spPay = pick([20000, 60000, 150000, 400000]); if (R() < 0.5) i.spAge = pick([30, 52, 61]); }
    /* the income-tax check is exact only below the qualified business income thresholds: keep taxable income small for the self-employed */
    if (type === 'self' && (i.pay > 190000 || (i.job || 0) > 40000)) { delete i.status; if (i.job > 40000) i.job = 30000; }
    if (type === 'self' && i.pay + (i.job || 0) > 150000) { i.__skipTax = true; }
    cur = i; await apply(i); const o = await read(); runs++; if (!o.body) { bad('run#' + k + ' hidden ' + o.sub + ' ' + o.hint); continue; }
    if (i.__skipTax) { const mi = nm(i), M = model(mi); ok(o.big === d0(M.total), 'run#' + k + ' (large profit) big ' + o.big + ' want ' + d0(M.total)); near(num(rowMap(o.num)['Employee part (you)']), M.d, 'run#' + k + ' large employee'); near(num(rowMap(o.num)['Employer part (the business)']), M.c, 'run#' + k + ' large employer'); continue; }
    await check(i, 'run#' + k); runs--;
  }
  /* cases that must explain themselves */
  for (const i of [{}, { pay: 'abc' }, { pay: '-3' }, { pay: '.' }, { pay: '0' }, { type: 'corp', pay: '0' }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '\u2014', 'hostile result shown ' + JSON.stringify(i)); ok(/Type|Fix|must be above|Finish|loss leaves/i.test(o.sub) || /plain number|negative|Finish|above \$0|loss/.test(o.hint), 'hostile no explanation: ' + o.sub + ' ' + o.hint);
  }
  /* optional-field mistakes keep the result and say why */
  for (const [p, re] of [[{ age: 'x' }, /plain number/], [{ age: '12' }, /at least 16/], [{ age: '2.5' }, /whole number/], [{ other: 'q' }, /plain number/], [{ job: '-4' }, /negative/], [{ rate: '40' }, /no more than/], [{ rate: '0' }, /at least/], [{ state: '55' }, /no more than/], [{ want: 'z' }, /plain number/], [{ growY: '2.5' }, /whole number/], [{ growY: '80' }, /no more than/], [{ growR: '77' }, /no more than/], [{ bal: 'w' }, /plain number/]]) {
    const i = Object.assign({ pay: 100000 }, p); cur = i; await apply(i); const o = await read(); runs++; ok(o.body, 'optional error hid the result ' + JSON.stringify(p)); ok(re.test(o.hint) && /left out|for now/.test(o.hint), 'optional hint ' + o.hint); ok(o.big === d0(43087), 'optional error changed the answer ' + o.big);
  }
  /* prerequisites and unused fields say so */
  { const i = { pay: 100000 }; cur = i; await apply(i); const o = await read(); runs++; ok(/Empty counts as under 50/.test(o.skAgeNote), 'age note empty ' + o.skAgeNote); ok(/Type what you defer/.test(o.skOtherNote), 'other-plan note empty ' + o.skOtherNote); ok(/Type the years/.test(o.skGrowYNote) && /Used with the number of years/.test(o.skGrowRNote), 'growth notes without years ' + o.skGrowYNote + ' / ' + o.skGrowRNote); ok(/Type an amount/.test(o.skWantNote), 'want note empty'); ok(/Type the plan/.test(o.skBalNote), 'balance note empty'); ok(/Turn this on/.test(o.skSpNote), 'spouse note off'); }
  { const i = { pay: 100000, sp: true }; cur = i; await apply(i); const o = await read(); runs++; ok(!o.spVis && /Type your spouse/.test(o.skSpPayNote), 'spouse on without pay says so ' + o.skSpPayNote); }
  { const i = { type: 'corp', pay: 100000, age: 55 }; cur = i; await apply(i); const o = await read(); runs++; ok(/Empty uses this year/.test(o.skPriorNote) && /Type the profit left/.test(o.skK1Note), 'corp notes ' + o.skPriorNote + ' / ' + o.skK1Note); }
  { const i = { type: 'corp', pay: 200000, age: 55, prior: 200000 }; cur = i; await apply(i); const o = await read(); runs++; ok(/has to be Roth/.test(o.tip) && o.notes.some((t) => /catch-up must be Roth/.test(t)), 'forced roth corp ' + o.tip); }
  { const i = { type: 'self', pay: 200000, age: 55 }; cur = i; await apply(i); const o = await read(); runs++; ok(!/has to be Roth/.test(o.tip), 'self-employed never forced to Roth'); }
  { const i = { pay: 100000, y: 2025, age: 55 }; cur = i; await apply(i); const o = await read(); runs++; ok(!o.notes.some((t) => /catch-up must be Roth/.test(t)), '2025 has no Roth catch-up rule'); }
  { const i = { pay: 100000, other: 40000, age: 55 }; cur = i; await apply(i); const o = await read(); runs++; const M = model(nm(i)); ok(M.regRoom === 0 && o.big === d0(M.total), 'other plan over the limit ' + o.big + ' want ' + d0(M.total)); }
  cur = null; await ctx.fill();
  return { runs, fails };
};
