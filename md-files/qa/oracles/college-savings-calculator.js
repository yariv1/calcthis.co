/* ORACLE for college-savings-calculator: INDEPENDENT re-implementation (never CalcThis.colEngine).
   The page adds months one by one; this oracle uses closed forms: the balance when college starts = S x (1+r)^t + c x ((1+r)^t - 1) / i (i = the monthly rate,
   (1+i)^12 = 1+r), and each college year as one block: pay min(balance, need), then balance x (1+r) (+ the yearly value of the monthly saving when it continues).
   The monthly saving for 100% is solved in closed form (max over years of (need - A) / B); the other shares by bisection on the closed-form covered share.
   Costs: College Board 2026-27 budgets 32,030 / 52,470 / 67,610 / 22,000 and the one-year change of tuition + housing 25,840 -> 26,720 etc.
   Compared with what the page DISPLAYS. */
module.exports = async function (ctx) {
  let seed = 20261227; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { if (!c) bad(m); };
  const num = (t) => { const m = String(t).replace(/[,$]/g, '').replace(/\u2212/g, '-').match(/-?\d+\.?\d*/); return m ? parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.51 : tol))) bad(tag + ' got ' + got + ' want ' + exp.toFixed(4)); };
  const TY = { inst: { cost: 32030, g: 100 * (26720 / 25840 - 1), yrs: 4 }, outst: { cost: 52470, g: 100 * (47160 / 45520 - 1), yrs: 4 }, priv: { cost: 67610, g: 100 * (62920 / 60630 - 1), yrs: 4 }, two: { cost: 22000, g: 100 * (15470 / 14960 - 1), yrs: 2 }, own: { cost: null, g: 3.6, yrs: 4 } };
  Object.keys(TY).forEach((k) => { if (k !== 'own') TY[k].g = Math.round(TY[k].g * 10) / 10; });
  const model = (kid, sh) => {
    const SA = sh.startAge, t = SA - kid.age, T = TY[kid.type], cost = kid.type === 'own' ? sh.own : T.cost, n = sh.yrs !== undefined ? sh.yrs : T.yrs, g = (sh.g !== undefined ? sh.g : T.g) / 100;
    const rr = (sh.ret !== undefined ? sh.ret : 6) / 100, r = sh.acct === 'taxable' && sh.tax > 0 ? rr * (1 - sh.tax / 100) : rr, ym = 1 + r, im = Math.pow(ym, 1 / 12) - 1;
    const ann = (c, yrsN) => (im === 0 ? c * 12 * yrsN : c * (Math.pow(ym, yrsN) - 1) / im);
    return { t, n, cost, g, ym, im, ann, SA, sav: kid.sav || 0, mon: kid.mon || 0, grants: sh.grants || 0, keep: !!sh.keep };
  };
  const run = (M, c) => {
    let bal = M.sav * Math.pow(M.ym, M.t) + M.ann(c, M.t); const atStart = bal, ys = []; let need = 0, paid = 0, bill = 0, grant = 0;
    for (let k = 0; k < M.n; k++) {
      const f = Math.pow(1 + M.g, M.t + k), b = M.cost * f, gr = Math.min(b, M.grants * f), nd = b - gr, p = Math.min(bal, nd);
      bal -= p; ys.push({ bill: b, grant: gr, pay: p, gap: nd - p, left: bal }); need += nd; paid += p; bill += b; grant += gr;
      bal = bal * M.ym + (M.keep ? M.ann(c, 1) : 0);
    }
    return { atStart, ys, need, paid, bill, grant, gap: need - paid, left: bal, pct: need > 0 ? paid / need * 100 : 100 };
  };
  const solve = (M, p) => {
    const base = run(M, 0); if (base.need <= 0 || base.pct >= p - 1e-9) return 0;
    if (M.t === 0 && !M.keep) return null;
    let lo = 0, hi = 1; while (run(M, hi).pct < p - 1e-9) { hi *= 2; if (hi > 1e9) return null; }
    for (let j = 0; j < 80; j++) { const mid = (lo + hi) / 2; if (run(M, mid).pct >= p - 1e-9) hi = mid; else lo = mid; }
    return Math.ceil(hi - 1e-7);
  };
  /* closed form for 100%: a year is paid in full when A + c B >= need, for every year (balance is linear in c while every earlier year was paid in full) */
  const solve100 = (M) => {
    let worst = 0, A = M.sav * Math.pow(M.ym, M.t), B = M.ann(1, M.t), any = false;
    for (let k = 0; k < M.n; k++) {
      const f = Math.pow(1 + M.g, M.t + k), b = M.cost * f, nd = b - Math.min(b, M.grants * f);
      if (nd > 0) { any = true; if (B > 0) worst = Math.max(worst, (nd - A) / B); else if (A < nd - 1e-9) return null; }
      A = (A - nd) * M.ym + 0; B = B * M.ym + (M.keep ? M.ann(1, 1) : 0);
    }
    return any ? Math.max(0, Math.ceil(worst - 1e-7)) : 0;
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("colLab"),big:g("colBig"),sub:g("colSub"),tip:g("colTip"),hint:g("colHint"),body:vis("colBody"),mval:g("colMVal"),year:rows("colYearT"),mon:rows("colMonT"),num:rows("colNumT"),acct:rows("colAcctT"),loan:rows("colLoanT"),acctVis:vis("colAcctW"),loanVis:vis("colLoanW"),monHead:[].map.call(document.querySelectorAll("#colMonT thead th"),function(c){return c.textContent}),svg:document.querySelectorAll("#colChart svg").length,bars:document.querySelectorAll("#colChart .col-bill").length,short:document.querySelectorAll("#colChart .col-short").length,how:document.querySelectorAll("#colHow li").length,copy:g("colCopyTxt"),notes:[].map.call(document.querySelectorAll("#colNotes li"),function(l){return l.textContent})};' +
    '["colAge","colType","colSav","colMon","colRet","colOwn","colYrs","colStart","colGrow","colGrant","colAcct","colTax","colKeep","colLoan","colLoanY","colGoal","colAge2","colSav2","colMon2"].forEach(function(i){o[i+"Note"]=g(i+"Note")});o.startNote=g("colStartNote");o.typeNote=g("colTypeNote");return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("colAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const ALL = ['colAge', 'colSav', 'colMon', 'colAge2', 'colSav2', 'colMon2', 'colAge3', 'colSav3', 'colMon3', 'colRet', 'colOwn', 'colYrs', 'colStartAge', 'colGrow', 'colGrant', 'colTax', 'colLoan', 'colLoanY', 'colGoal'];
  /* i: { kids: [{age, type, sav, mon}], ret, own, yrs, startAge, g, grants, acct, tax, keep, loan, loanY, goal } */
  const apply = async (i) => {
    await ctx.eval('document.getElementById("colClear").click();1'); await openA();
    const a = []; const kids = i.kids;
    for (let k = 1; k < kids.length; k++) a.push('document.getElementById("colAddKid").click()');
    kids.forEach((kd, k) => { const sf = k ? String(k + 1) : ''; a.push(set('colType' + sf, kd.type || 'inst')); if (kd.age !== undefined) a.push(set('colAge' + sf, kd.age)); if (kd.sav !== undefined) a.push(set('colSav' + sf, kd.sav)); if (kd.mon !== undefined) a.push(set('colMon' + sf, kd.mon)); });
    [['ret', 'colRet'], ['own', 'colOwn'], ['yrs', 'colYrs'], ['startAge', 'colStartAge'], ['g', 'colGrow'], ['grants', 'colGrant'], ['tax', 'colTax'], ['loan', 'colLoan'], ['loanY', 'colLoanY'], ['goal', 'colGoal']].forEach((p) => { if (i[p[0]] !== undefined) a.push(set(p[1], i[p[0]])); });
    a.push(seg('colAcct', i.acct || 'p529'), seg('colKeep', i.keep ? 'yes' : 'no'));
    await ctx.eval(a.join(';') + ';1');
  };
  const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++;
    if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const sh = { startAge: i.startAge !== undefined ? i.startAge : 18, ret: i.ret, own: i.own, yrs: i.yrs, g: i.g, grants: i.grants, acct: i.acct, tax: i.tax, keep: i.keep };
    const Ms = i.kids.map((kd) => model({ age: kd.age, type: kd.type || 'inst', sav: kd.sav, mon: kd.mon }, sh)), Rs = Ms.map((M, k) => run(M, i.kids[k].mon || 0));
    const fam = { need: 0, paid: 0, gap: 0, bill: 0, grant: 0, left: 0, atStart: 0, put: 0, today: 0 };
    Rs.forEach((r, k) => { fam.need += r.need; fam.paid += r.paid; fam.gap += r.gap; fam.bill += r.bill; fam.grant += r.grant; fam.left += r.left; fam.atStart += r.atStart; fam.put += (i.kids[k].mon || 0) * 12 * (Ms[k].t + (i.keep ? Ms[k].n : 0)); fam.today += Ms[k].cost * Ms[k].n; });
    const pct = fam.need > 0 ? fam.paid / fam.need * 100 : 100;
    ok(o.big === Math.round(pct) + '% of the bill', tag + ' big ' + o.big + ' want ' + Math.round(pct) + '%'); ok(o.mval === o.big, tag + ' sticky bar ' + o.mval);
    if (fam.need > 0) { const m = o.sub.match(/Bill \$([\d,]+).*savings pay \$([\d,]+).*gap \$([\d,]+)/); ok(!!m, tag + ' sub ' + o.sub); if (m) { near(num(m[1]), fam.need, tag + ' sub need'); near(num(m[2]), fam.paid, tag + ' sub paid'); near(num(m[3]), fam.gap, tag + ' sub gap'); } } else ok(/Grants and scholarships cover the whole bill/.test(o.sub), tag + ' grants sub ' + o.sub);
    /* year table */
    const multi = i.kids.length > 1, ys = []; Rs.forEach((r, k) => r.ys.forEach((y, j) => ys.push({ y, k, j })));
    ok(o.year.length === ys.length, tag + ' year rows ' + o.year.length + ' want ' + ys.length);
    ys.forEach((e, n) => { const row = o.year[n]; if (!row) return; const c0 = multi ? 1 : 0; if (multi) ok(row[0] === 'Child ' + (e.k + 1), tag + ' child col ' + row[0]);
      ok(row[c0].indexOf('Age ' + (Ms[e.k].SA + e.j) + ' (year ' + (e.j + 1) + ')') === 0, tag + ' year label ' + row[c0]); near(num(row[c0 + 1]), e.y.bill, tag + ' year bill ' + n); near(num(row[c0 + 2]), e.y.grant, tag + ' year grant ' + n); near(num(row[c0 + 3]), e.y.pay, tag + ' year pay ' + n); near(num(row[c0 + 4]), e.y.gap, tag + ' year gap ' + n); near(num(row[c0 + 5]), e.y.left, tag + ' year left ' + n); });
    /* numbers table */
    const N = {}; o.num.forEach((r) => { N[r[0]] = r[1]; });
    near(num(N['The bill in today\u2019s prices']), fam.today, tag + ' today bill'); near(num(N['The bill when it is paid']), fam.bill, tag + ' bill'); near(num(N['Price growth adds']), fam.bill - fam.today, tag + ' growth');
    near(num(N['Money in the account when college starts']), fam.atStart, tag + ' at start'); near(num(N['Paid from the account']), fam.paid, tag + ' paid'); near(num(N['Still to find']), fam.gap, tag + ' gap row'); near(num(N['Left in the account at the end']), fam.left, tag + ' left');
    ok((N['Grants and scholarships'] !== undefined) === (fam.grant > 0), tag + ' grants row'); if (fam.grant > 0) near(num(N['Grants and scholarships']), -fam.grant, tag + ' grants value');
    /* monthly saving */
    const targets = [25, 50, 75, 100]; if (i.goal !== undefined && targets.indexOf(Number(i.goal)) < 0) targets.push(Number(i.goal)); targets.sort((a, b) => a - b);
    ok(o.mon.length === targets.length, tag + ' monthly rows ' + o.mon.length);
    targets.forEach((tg, n) => { const row = o.mon[n]; if (!row) return; ok(row[0] === 'Cover ' + tg + '% of the bill', tag + ' target label ' + row[0]); let tot = 0, bad2 = false;
      Ms.forEach((M, k) => { const e = tg === 100 ? solve100(M) : solve(M, tg), cell = row[1 + k]; if (e === null) { ok(cell === 'Not possible', tag + ' not possible ' + cell); bad2 = true; } else if (e === 0) { ok(cell === 'Already covered', tag + ' covered ' + cell); } else { near(num(cell), e, tag + ' monthly ' + tg + ' child ' + k, 1.01); tot += num(cell); } });
      if (multi) { const cell = row[1 + Ms.length]; if (bad2) ok(cell === '\u2014', tag + ' together dash'); else near(num(cell), tot, tag + ' together ' + tg, 0.51); } });
    if (!multi) { const solved = Ms.map((M) => solve(M, 100)); if (solved[0] !== null && solved[0] > 0) { const c1 = solved[0], r1 = run(Ms[0], c1), r0 = run(Ms[0], c1 - 1); ok(r1.pct >= 100 - 1e-6, tag + ' solved amount covers 100% (' + c1 + ')'); ok(r0.pct < 100 - 1e-9 || c1 <= 1, tag + ' one dollar less does not cover'); } }
    /* 529 against taxable */
    const hasTax = i.tax !== undefined && Number(i.tax) > 0;
    ok(o.acctVis === hasTax, tag + ' account table visible ' + o.acctVis);
    if (hasTax) { const two = [false, true].map((tx) => { let s = 0, nd = 0, pd = 0, gp = 0; i.kids.forEach((kd, k) => { const M = model({ age: kd.age, type: kd.type || 'inst', sav: kd.sav, mon: kd.mon }, Object.assign({}, sh, { acct: tx ? 'taxable' : 'p529', tax: Number(i.tax) })), r = run(M, kd.mon || 0); s += r.atStart; nd += r.need; pd += r.paid; gp += r.gap; }); return { s, nd, pd, gp }; });
      two.forEach((z, n) => { const row = o.acct[n]; if (!row) return bad(tag + ' account row ' + n); near(num(row[1]), z.s, tag + ' acct start ' + n); near(num(row[3]), z.gp, tag + ' acct gap ' + n); ok(row[2] === (z.nd > 0 ? Math.round(z.pd / z.nd * 100) + '%' : '100%'), tag + ' acct covers ' + row[2]); }); }
    /* loan on the gap */
    const showLoan = fam.gap > 0.5 && i.loan !== undefined && Number(i.loan) >= 0;
    ok(o.loanVis === showLoan, tag + ' loan table visible ' + o.loanVis + ' want ' + showLoan);
    if (showLoan) { const y = i.loanY !== undefined ? Number(i.loanY) : 10, ii = Number(i.loan) / 1200, N2 = y * 12, pay = ii === 0 ? fam.gap / N2 : fam.gap * ii / (1 - Math.pow(1 + ii, -N2)); const L = {}; o.loan.forEach((r) => { L[r[0]] = r[1]; }); near(num(L['Monthly payment']), pay, tag + ' loan payment', 0.51); near(num(L['Paid back in total']), pay * N2, tag + ' loan total', 0.51); near(num(L['Borrowed to cover the gap']), fam.gap, tag + ' loan principal'); }
    /* chart: one picture, one bill bar per distinct payment month, a red marker only when some year falls short */
    ok(o.svg === 1, tag + ' chart ' + o.svg); const monthsSet = {}; ys.forEach((e) => { monthsSet[12 * Ms[e.k].t + 12 * e.j] = 1; }); ok(o.bars === Object.keys(monthsSet).length, tag + ' bars ' + o.bars + ' want ' + Object.keys(monthsSet).length);
    ok((o.short === 1) === (Rs.some((r) => r.gap > 1e-9)), tag + ' short marker ' + o.short);
    ok(o.how >= 3, tag + ' how steps'); ok(/College savings plan/.test(o.copy) && o.copy.indexOf(Math.round(pct) + '%') > 0, tag + ' copy ' + o.copy);
    /* tip names the first year that fails, or says everything is paid */
    if (fam.need <= 0) ok(/as large as the bills/.test(o.tip), tag + ' tip grants ' + o.tip); else if (Rs.every((r) => r.gap <= 1e-9)) ok(/pays every bill/.test(o.tip) && Math.abs(num(o.tip.match(/holds \$([\d,]+)/)[1]) - fam.left) <= 0.51, tag + ' tip all paid ' + o.tip); else ok(/runs out in year \d+ of \d+, at age \d+/.test(o.tip), tag + ' tip fails ' + o.tip);
    /* every field says something */
    const sf = (n) => n; const a0 = i.kids[0];
    ok(o.colAgeNote.length > 5, tag + ' age note empty'); ok(o.colSavNote.length > 5, tag + ' savings note empty'); ok(o.colMonNote.length > 5, tag + ' monthly note empty'); ok(o.colRetNote.length > 5, tag + ' return note empty');
    ok(o.colYrsNote.length > 5 && o.colStartNote.length > 5 && o.colGrowNote.length > 5 && o.colGrantNote.length > 5 && o.colAcctNote.length > 5 && o.colTaxNote.length > 5 && o.colKeepNote.length > 5 && o.colLoanNote.length > 5 && o.colLoanYNote.length > 5 && o.colGoalNote.length > 5 && o.colOwnNote.length > 5, tag + ' an advanced field has no note');
    const t0 = sh.startAge - a0.age; ok(t0 === 0 ? /College starts now/.test(o.colAgeNote) : o.colAgeNote.indexOf('College starts in ' + t0 + ' year' + (t0 === 1 ? '' : 's') + ', at age ' + sh.startAge) === 0, tag + ' age note ' + o.colAgeNote);
  };

  await ctx.fill(); await openA();
  /* anchors worked by hand: age 5, in-state, 10,000 saved, 250 a month, 6%: balance at 18 = 10000 x 1.06^13 + 250 x (1.06^13 - 1) / ((1.06)^(1/12) - 1) */
  { const M = model({ age: 5, type: 'inst', sav: 10000, mon: 250 }, { startAge: 18 }); const r = run(M, 250); const by = 10000 * Math.pow(1.06, 13) + 250 * (Math.pow(1.06, 13) - 1) / (Math.pow(1.06, 1 / 12) - 1); near(r.atStart, by, 'anchor closed form', 1e-6);
    await apply({ kids: [{ age: 5, type: 'inst', sav: 10000, mon: 250 }] }); const o = await read(); const N = {}; o.num.forEach((q) => { N[q[0]] = q[1]; }); near(num(N['Money in the account when college starts']), by, 'anchor at start', 0.51); near(num(N['The bill when it is paid']), 32030 * [0, 1, 2, 3].reduce((s, k) => s + Math.pow(1.034, 13 + k), 0), 'anchor bill', 0.51); }
  /* 0% return: plain sums */
  { await apply({ kids: [{ age: 8, type: 'priv', sav: 5000, mon: 100 }], ret: '0', g: '0' }); const o = await read(); const N = {}; o.num.forEach((q) => { N[q[0]] = q[1]; }); near(num(N['Money in the account when college starts']), 5000 + 100 * 12 * 10, 'zero return start'); near(num(N['The bill when it is paid']), 67610 * 4, 'zero growth bill'); }
  for (let k = 0; k < 200; k++) {
    const nk = R() < 0.18 ? 1 + Math.floor(R() * 3) : 1, kids = [];
    for (let q = 0; q < nk; q++) { const kd = { age: pick([0, 1, 3, 5, 8, 11, 14, 16, 17, 18]), type: pick(['inst', 'inst', 'outst', 'priv', 'two', 'own']) }; if (R() < 0.7) kd.sav = pick([0, 1000, 10000, 55000, 250000]); if (R() < 0.8) kd.mon = pick([0, 50, 250, 800, 2000, 5000]); kids.push(kd); }
    const i = { kids }; if (kids.some((q) => q.type === 'own')) i.own = pick([12000, 30000, 80000]); else if (R() < 0.15) i.own = 30000;
    if (R() < 0.6) i.ret = pick([0, 2, 4, 6, 7, 10]); if (R() < 0.25) i.yrs = pick([1, 2, 4, 5, 6]); if (R() < 0.15) i.startAge = pick([18, 19, 20, 22]);
    if (R() < 0.3) i.g = pick([0, 3, 3.5, 5, 8]); if (R() < 0.3) i.grants = pick([0, 3000, 8000, 20000, 90000]); if (R() < 0.3) { i.acct = 'taxable'; i.tax = pick([10, 22, 35]); } else if (R() < 0.2) i.tax = pick([15, 24]);
    if (R() < 0.25) i.keep = true; if (R() < 0.3) { i.loan = pick([0, 5, 7.5, 9]); if (R() < 0.5) i.loanY = pick([5, 10, 15, 25]); } if (R() < 0.3) i.goal = pick([10, 33, 60, 90, 100]);
    if (i.startAge !== undefined) kids.forEach((q) => { if (q.age > i.startAge) q.age = i.startAge; });
    kids.forEach((q) => { if (q.age > 18) q.age = 18; });
    await check(i, 'run#' + k);
  }
  /* cases that must explain themselves */
  for (const i of [{ kids: [{}] }, { kids: [{ age: 'abc' }] }, { kids: [{ age: '-3' }] }, { kids: [{ age: '2.5' }] }, { kids: [{ age: '30' }] }, { kids: [{ age: '.' }] }, { kids: [{ age: '5', type: 'own' }] }, { kids: [{ age: '5', type: 'own' }], own: '0' }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '\u2014', 'hostile result shown ' + JSON.stringify(i)); ok(/Type|Fix|Finish|above \$0/i.test(o.sub) || /plain number|negative|whole number|no more than|above the age|Finish|own yearly cost/.test(o.hint), 'hostile no explanation: ' + o.sub + ' ' + o.hint);
  }
  /* optional-field mistakes keep the result and say why */
  for (const [p, re] of [[{ ret: 'xyz' }, /plain number/], [{ ret: '45' }, /no more than/], [{ yrs: '2.5' }, /whole number/], [{ yrs: '12' }, /no more than/], [{ g: '-4' }, /negative/], [{ grants: 'abc' }, /plain number/], [{ tax: '99' }, /no more than/], [{ loan: 'q' }, /plain number/], [{ goal: '0' }, /at least 1/], [{ startAge: '2' }, /at least 3/]]) {
    const i = Object.assign({ kids: [{ age: 6, type: 'inst', sav: 1000, mon: 100 }] }, p); cur = i; await apply(i); const o = await read(); runs++; ok(o.body, 'optional error hid the result ' + JSON.stringify(p)); ok(re.test(o.hint) && /left out|for now|ignored/.test(o.hint), 'optional hint ' + o.hint);
  }
  /* a second child with a bad age is ignored, the first stays */
  { const i = { kids: [{ age: 6, type: 'inst', sav: 1000, mon: 100 }, { age: 'zz', type: 'inst' }] }; cur = i; await apply(i); const o = await read(); runs++; ok(o.body && /ignored/.test(o.hint), 'child 2 bad age: ' + o.hint + ' ' + o.sub); }
  { const i = { kids: [{ age: 6, type: 'inst', sav: 1000, mon: 100 }, { type: 'priv' }] }; cur = i; await apply(i); const o = await read(); runs++; ok(o.body && /ignored until you type the age/.test(o.hint), 'child 2 empty age: ' + o.hint); }
  /* prerequisites and unused fields say so */
  { const i = { kids: [{ age: 6, type: 'inst' }] }; cur = i; await apply(i); const o = await read(); runs++; ok(/Not used/.test(o.colOwnNote), 'own cost note when a type is picked ' + o.colOwnNote); ok(/Not used: type a loan rate first/.test(o.colLoanYNote), 'loan years note without a rate ' + o.colLoanYNote); ok(/Type your tax rate on gains/.test(o.colTaxNote), 'tax note empty'); }
  { const i = { kids: [{ age: 6, type: 'own', sav: 100 }] }; cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && /own yearly cost/.test(o.hint + o.sub), 'own type without a cost explains: ' + o.sub); }
  { const i = { kids: [{ age: 6, type: 'inst' }], acct: 'taxable' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Type your tax rate on gains below/.test(o.colAcctNote), 'taxable without a rate ' + o.colAcctNote); }
  { const i = { kids: [{ age: 18, type: 'inst', sav: 20000, mon: 300 }] }; cur = i; await apply(i); const o = await read(); runs++; ok(o.body && /College starts now/.test(o.colAgeNote) && /no time to count|no time left/.test(o.colMonNote + o.tip + (o.mon.length ? ' ' : '')), 'college now: ' + o.colMonNote); ok(o.mon.every((r) => r[1] === 'Not possible' || r[1] === 'Already covered'), 'college now monthly cells ' + JSON.stringify(o.mon)); }
  { const i = { kids: [{ age: 18, type: 'inst', sav: 20000, mon: 300 }], keep: true }; cur = i; await apply(i); const o = await read(); runs++; ok(o.body && o.mon.some((r) => /\$/.test(r[1])), 'college now, keep saving gives amounts ' + JSON.stringify(o.mon)); }
  { const i = { kids: [{ age: 6, type: 'inst', mon: 25000 }] }; cur = i; await apply(i); const o = await read(); runs++; ok(/gift-tax return|five-year election/.test(o.colMonNote), 'gift tax note ' + o.colMonNote); ok(o.notes.some((t) => /gift-tax exclusion/.test(t)), 'gift tax line'); }
  { const i = { kids: [{ age: 17, type: 'two', sav: 400000, mon: 0 }] }; cur = i; await apply(i); const o = await read(); runs++; ok(/Roth IRA/.test(o.notes.join(' ')), 'leftover note ' + o.notes.join('|')); }
  cur = null; await ctx.fill();
  return { runs, fails };
};
