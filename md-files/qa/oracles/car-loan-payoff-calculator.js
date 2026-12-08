/* ORACLE for the two payoff calculators (loan and car): an INDEPENDENT re-implementation (never CalcThis.lpEngine).
   Interest per period r = (1 + a/c)^(c/p) - 1 (continuous e^(a/p) - 1); payment k falls in month ceil(12k/p); each payment covers interest first, extras lower principal.
   Original loan: payment = A r / (1 - (1+r)^-n), balance after j payments = A(1+r)^j - pay((1+r)^j - 1)/r. Payoff amount = B + B a / 365 x days + fees + penalty.
   Rule of 78 refund = charge x k(k+1) / (n(n+1)). Needed payment: the shown figure must finish in time and one cent-and-a-bit less must not.
   Compared with what the page DISPLAYS over many random runs. Anchors typed by hand: calculator.net 230,000 at 6% paying 1,500 = 292 payments, 207,677.36;
   with 500 extra 172 payments, 113,122.63; Inch 5,000 at 4.5% paying 250 = 21 payments. */
module.exports = async function (ctx) {
  let seed = 20261208; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const same = (c, m) => { if (!c) bad(m); };
  const near = (got, exp, tag, tol) => same(isFinite(got) && Math.abs(got - exp) <= (tol || Math.max(0.0051, Math.abs(exp) * 1e-9)), tag + ' got ' + got + ' expected ' + (+exp).toFixed(5));
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const monthsOf = (t) => { const y = /(\d+)(?: years?|y)/.exec(t), m = /(\d+)(?: months?|m\b)/.exec(t); return y || m ? (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0) : NaN; };
  const PY = { day: 365, week: 52, two: 26, half: 24, month: 12, quarter: 4, six: 2, year: 1 };
  const rateOf = (a, p, c) => c === 'c' ? Math.expm1(a / p) : c === 'same' ? a / p : Math.pow(1 + a / PY[c], PY[c] / p) - 1;

  const sim = (o) => {
    const p = o.p, r0 = rateOf(o.a, p, o.c), r1 = o.nm ? rateOf(o.nr, p, o.c) : r0;
    let bal = o.B, k = 0, seen = 0, I = 0, T = 0; const rows = [];
    while (bal >= 0.005 && k < p * 100) {
      k++; const m = Math.ceil(k * 12 / p - 1e-9), r = o.nm && m >= o.nm ? r1 : r0, it = bal * r; let x = o.ex || 0;
      for (let q = seen + 1; q <= m; q++) { if (o.ya && (q - 1) % 12 === o.ym) x += o.ya; if (o.ones && o.ones[q]) x += o.ones[q]; }
      seen = m;
      let pay = o.type === 'prin' ? o.pay + it + x : o.pay + x;
      if (o.skip && p === 12 && o.skip.indexOf(m) >= 0) pay = 0;
      if ((o.bl && m >= o.bl) || pay >= bal + it - 0.005) pay = bal + it;
      bal = bal + it - pay; if (bal < 0.005) bal = 0;
      I += it; T += pay; rows.push({ m, pay, it, bal });
      if (bal > o.B * 50 + 1e6) break;
    }
    return { done: bal === 0, n: k, months: bal === 0 ? Math.ceil(k * 12 / p - 1e-9) : null, I, T, rows };
  };
  const origOf = (A, a, n, left, c, type) => {
    const r = rateOf(a, 12, c), j = n - left;
    const pay = type === 'prin' ? A / n : r === 0 ? A / n : A * r / (1 - Math.pow(1 + r, -n));
    const bal = type === 'prin' || r === 0 ? A - pay * j : A * Math.pow(1 + r, j) - pay * (Math.pow(1 + r, j) - 1) / r;
    return { pay, bal: Math.max(0, bal) };
  };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("lpBig"),sub:g("lpSub"),tip:g("lpTip"),hint:g("lpHint"),mval:g("lpMVal"),body:vis("lpBody"),cmp:rows("lpCmpT"),more:rows("lpMoreT"),sch:rows("lpSchT"),now:rows("lpNowT"),pen:rows("lpPenT"),pre:rows("lpPreT"),lump:rows("lpLumpT"),car:rows("lpCarT"),vis:{},cells:{pay:document.querySelectorAll("#lpGrid .lp-cells i:not(.lp-cut)").length,cut:document.querySelectorAll("#lpGrid .lp-cells i.lp-cut").length},svg:document.querySelectorAll("#lpChart svg").length,notes:{}};' +
    '["lpCmpWrap","lpMoreWrap","lpSchWrap","lpNowWrap","lpPenWrap","lpPreWrap","lpLumpWrap","lpCarWrap","lpGridWrap","lpChartWrap"].forEach(function(i){o.vis[i]=vis(i)});[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', click = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("lpAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const CAR = await ctx.eval('!!document.getElementById("lpCar")');
  const go = async (i) => {
    cur = i;
    const a = [click('lpClear'), openA, seg('lpKnow', i.know || 'bal'), seg('lpGoal', i.goal || 'when'), set('lpFreq', i.freq || 'month'), set('lpComp', i.comp || 'same'), set('lpYM', String(i.ym || 0)), set('lpPenK', i.pk || 'pct'), seg('lpBi', i.bi || 'no'), seg('lpType', i.type || 'level'), seg('lpPre', i.pre || 'no'), seg('lpView', 'pay'), set('lpStart', 'Jan 2027')];
    [['B', 'lpBal'], ['r', 'lpRate'], ['pay', 'lpPay'], ['amt', 'lpAmt'], ['term', 'lpTerm'], ['left', 'lpLeft'], ['ex', 'lpExtra'], ['ya', 'lpYA'], ['bl', 'lpBall'], ['skip', 'lpSkip'], ['nr', 'lpNR'], ['nm', 'lpNM'], ['by', 'lpBy'], ['last', 'lpLast'], ['on', 'lpOn'], ['fees', 'lpFees'], ['pen', 'lpPen'], ['lump', 'lpLump'], ['spread', 'lpSpread'], ['val', 'lpCar'], ['drop', 'lpDrop']].forEach((q) => { if (i[q[0]] !== undefined) a.push(set(q[1], i[q[0]])); });
    (i.ones || []).forEach((x, k) => { a.push(click('lpAddOne'), set('lpOA' + (k + 1), x[0]), set('lpOM' + (k + 1), x[1])); });
    await ctx.eval(a.join(';') + ';1'); runs++; return read();
  };

  const common = (i) => {
    const orig = i.know === 'orig', p = PY[orig ? 'month' : i.freq || 'month'], a = i.r / 100, c = i.comp || 'same', type = i.type || 'level';
    let B = i.B, pay = i.pay, g = null;
    if (orig) { g = origOf(i.amt, a, i.term, i.left, c, type); B = g.bal; pay = g.pay; }
    const base = { B, a, p, c, type, pay, nr: i.nr !== undefined && i.nm !== undefined ? i.nr / 100 : undefined, nm: i.nr !== undefined && i.nm !== undefined ? i.nm : 0 };
    const ones = {}; (i.ones || []).forEach((x) => { ones[x[1]] = (ones[x[1]] || 0) + x[0]; });
    const plan = Object.assign({}, base, { ex: i.ex || 0, ya: i.ya || 0, ym: i.ym || 0, ones, skip: i.skip ? String(i.skip).split(',').map(Number) : null, bl: i.bl || 0 });
    return { B, pay, p, a, base, plan, g, type, orig };
  };

  const checkWhen = async (i, tag) => {
    const o = await go(i), c = common(i);
    let plan = c.plan;
    if (i.bi === 'yes' && c.p === 12) plan = Object.assign({}, plan, { p: 26, pay: plan.pay / 2, ex: plan.ex / 2, skip: null });
    const s = sim(plan), b = sim(c.base);
    if (!s.done) { same(o.big === 'Over 100 years', tag + ' never-ending shows ' + o.big); return; }
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    same(monthsOf(o.big) === s.months, tag + ' months ' + o.big + ' expected ' + s.months);
    const sub = /Interest left (\S+), total left to pay (\S+?)\.?$/.exec(o.sub.replace(/\.$/, ''));
    same(!!sub, tag + ' sub form ' + o.sub); if (sub) { near(money(sub[1]), s.I, tag + ' interest left'); near(money(sub[2]), s.T, tag + ' total left'); }
    if (i.know === 'orig') near(money(o.sub), c.B, tag + ' owed now');
    const differs = !b.done || Math.abs(b.T - s.T) > 0.005 || b.rows.length !== s.rows.length;
    if (differs && b.done && b.I - s.I > 0.005) near(money(o.tip.split('save')[1]), b.I - s.I, tag + ' saving');
    const last = o.cmp[0] ? o.cmp[0].length - 1 : 1;
    same(o.cmp.length === 6 && last === (differs ? 2 : 1), tag + ' comparison shape ' + JSON.stringify(o.cmp[0]));
    if (o.cmp.length === 6) {
      near(money(o.cmp[1][last]), s.rows[0].pay, tag + ' first payment'); same(+o.cmp[2][last].replace(/,/g, '') === s.n, tag + ' payments ' + o.cmp[2][last] + ' expected ' + s.n);
      near(money(o.cmp[4][last]), s.I, tag + ' table interest'); near(money(o.cmp[5][last]), s.T, tag + ' table total');
      if (differs && b.done) { near(money(o.cmp[4][1]), b.I, tag + ' as-now interest'); same(+o.cmp[2][1].replace(/,/g, '') === b.n, tag + ' as-now count'); }
    }
    same(o.sch.length === Math.min(24, s.n) + 1, tag + ' schedule rows ' + o.sch.length + ' for ' + s.n);
    [0, Math.min(23, s.n - 1)].forEach((k) => { const row = o.sch[k + 1]; if (!row) return; near(money(row[1]), s.rows[k].pay, tag + ' sch paid ' + k); near(money(row[2]), s.rows[k].it, tag + ' sch interest ' + k); near(money(row[4]), s.rows[k].bal, tag + ' sch balance ' + k); });
    same(o.more.length === 5, tag + ' pay-more rows');
    for (let k = 1; k < o.more.length; k++) { const add = money(o.more[k][0]), x = sim(Object.assign({}, plan, { ex: plan.ex + add })); same(monthsOf(o.more[k][1]) === x.months, tag + ' more months ' + k); near(money(o.more[k][2]), x.I, tag + ' more interest ' + k); near(money(o.more[k][3]), Math.max(0, s.I - x.I), tag + ' more saving ' + k); }
    const per = Math.max(1, Math.ceil(Math.max(b.n, s.n) / 360));
    if (plan.p === c.base.p && b.done) { same(o.cells.pay === Math.ceil(s.n / per), tag + ' grid pay squares ' + o.cells.pay + ' vs ' + Math.ceil(s.n / per)); same(o.cells.cut === Math.max(0, Math.ceil(b.n / per) - Math.ceil(s.n / per)), tag + ' grid cut squares ' + o.cells.cut); }
    same(o.svg === 1, tag + ' chart');
    /* penalty */
    if (i.pen > 0 && b.done && Math.abs(b.I - s.I) > 0.005) {
      const pa = i.pk === 'amt' ? i.pen : i.pk === 'mon' ? c.B * c.a / 12 * i.pen : c.B * i.pen / 100;
      same(o.vis.lpPenWrap, tag + ' penalty shown'); if (o.pen.length === 3) { near(money(o.pen[1][1]), pa, tag + ' penalty amount'); near(money(o.pen[2][1]), Math.abs(b.I - s.I - pa), tag + ' penalty net'); same((b.I - s.I - pa >= 0) === /ahead/.test(o.pen[2][0]), tag + ' penalty verdict'); }
    }
    /* precomputed */
    if (i.pre === 'yes' && c.orig && c.type === 'level' && i.term <= 61) {
      const charge = Math.max(0, c.pay * i.term - i.amt), un = charge * i.left * (i.left + 1) / (i.term * (i.term + 1));
      same(o.vis.lpPreWrap, tag + ' precomputed shown'); if (o.pre.length === 3) { near(money(o.pre[1][1]), c.B, tag + ' simple payoff'); near(money(o.pre[1][2]), Math.max(0, i.left * c.pay - un), tag + ' precomputed payoff'); near(money(o.pre[2][2]), un, tag + ' rebate'); }
    } else if (i.pre !== 'yes') same(!o.vis.lpPreWrap, tag + ' precomputed hidden');
    /* lump or spread */
    if (i.lump > 0 && b.done) {
      const L = Math.min(i.lump, c.B), S = i.spread || 12, ones = {}; for (let k = 1; k <= S; k++) ones[k] = L / S;
      const A = c.B - L > 0.005 ? sim(Object.assign({}, c.base, { B: c.B - L })) : { I: 0, months: 0 }, B2 = sim(Object.assign({}, c.base, { ones }));
      same(o.vis.lpLumpWrap, tag + ' lump shown'); if (o.lump.length === 3) { near(money(o.lump[1][1]), b.I - A.I, tag + ' lump saving'); near(money(o.lump[1][2]), b.I - B2.I, tag + ' spread saving'); }
    }
    if (CAR && i.val > 0) {
      const owed = c.B + (i.pen > 0 ? (i.pk === 'amt' ? i.pen : i.pk === 'mon' ? c.B * c.a / 12 * i.pen : c.B * i.pen / 100) : 0);
      same(o.vis.lpCarWrap, tag + ' car table'); if (o.car.length === 3) { near(money(o.car[1][1]), owed, tag + ' car payoff'); near(money(o.car[2][1]), Math.abs(i.val - owed), tag + ' car gap'); same((i.val >= owed) === /Left over/.test(o.car[2][0]), tag + ' car verdict'); }
    }
  };

  const checkDate = async (i, tag) => {
    const o = await go(i), c = common(i), N = i.by;
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    const pay = money(o.big), t = Object.assign({}, c.plan, { ex: 0, bl: 0, pay });
    const s = sim(t);
    same(s.done && s.months <= N, tag + ' shown payment ' + pay + ' does not finish in ' + N + ' months (' + s.months + ')');
    if (pay > 0.02) { const l = sim(Object.assign({}, t, { pay: pay - 0.011 })); same(!(l.done && l.months <= N), tag + ' a smaller payment than ' + pay + ' also finishes'); }
    near(money(o.sub.split('interest')[1]), s.I, tag + ' interest at that payment');
    if (c.pay > 0 && pay - c.pay > 0.005) near(money(o.tip), pay - c.pay, tag + ' extra needed');
  };

  const dstr = (ms) => new Date(ms).toISOString().slice(0, 10);
  const checkNow = async (i, tag) => {
    const o = await go(i), c = common(i);
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    const days = i.last ? Math.round((Date.parse(i.on) - Date.parse(i.last)) / 864e5) : 0;
    const acc = c.B * c.a / 365 * days, pa = i.pen > 0 ? (i.pk === 'amt' ? i.pen : i.pk === 'mon' ? c.B * c.a / 12 * i.pen : c.B * i.pen / 100) : 0, tot = c.B + acc + (i.fees || 0) + pa;
    near(money(o.big), tot, tag + ' payoff amount');
    if (o.now.length === 5) { near(money(o.now[0][1]), c.B, tag + ' principal'); if (i.last) near(money(o.now[1][1]), acc, tag + ' daily interest'); near(money(o.now[3][1]), pa, tag + ' penalty row'); near(money(o.now[4][1]), tot, tag + ' sum row'); } else bad(tag + ' payoff table');
    near(money(o.tip.split('adds')[1]), c.B * c.a / 365, tag + ' per day');
    if (c.pay > 0) { const b = sim(c.base); if (b.done) { same(o.vis.lpCmpWrap, tag + ' keep-paying table'); near(money(o.cmp[1][1]), b.I, tag + ' interest to come'); near(money(o.cmp[3][1]), b.T, tag + ' total if kept'); } }
  };

  /* anchors */
  let o = await go({ B: 230000, r: 6, pay: 1500 }); same(monthsOf(o.big) === 292, 'anchor 292 months: ' + o.big); same(/\$207,677\.36/.test(o.sub), 'anchor interest ' + o.sub);
  o = await go({ B: 230000, r: 6, pay: 1500, ex: 500 }); same(monthsOf(o.big) === 172, 'anchor 172 months: ' + o.big); same(/\$113,122\.63/.test(o.sub), 'anchor interest extra ' + o.sub);
  o = await go({ know: 'orig', amt: 400000, r: 6, term: 360, left: 300 }); same(/\$372,217\.43/.test(o.sub), 'anchor balance ' + o.sub); same(/\$2,398\.20/.test(o.notes.lpLeftNote), 'anchor payment ' + o.notes.lpLeftNote);
  o = await go({ B: 5000, r: 4.5, pay: 250 }); same(monthsOf(o.big) === 21, 'anchor 21 months: ' + o.big);

  /* every input reacts, prerequisites named */
  o = await go({}); same(!o.body && /Type/.test(o.sub), 'empty start ' + o.sub);
  for (const q of [['ex', 100, 'lpExtraNote', '$100.00'], ['ya', 500, 'lpYANote', '$500.00'], ['bl', 24, 'lpBallNote', 'December 2028'], ['skip', '3, 4', 'lpSkipNote', '2 months'], ['nr', 11, 'lpNRNote', 'Type the month'], ['nm', 13, 'lpNMNote', 'Type the new rate'], ['pen', 2, 'lpPenNote', '2%'], ['lump', 2000, 'lpLumpNote0', '$2,000.00'], ['spread', 6, 'lpSpreadNote', 'Type the lump sum']].concat(CAR ? [['val', 9000, 'lpCarNote0', '$9,000.00'], ['drop', 12, 'lpDropNote', 'Type what the car is worth']] : [])) {
    const i = {}; i[q[0]] = q[1]; o = await go(i); same((o.notes[q[2]] || '').indexOf(q[3]) >= 0, q[0] + ' alone: note ' + q[2] + ' = ' + o.notes[q[2]]);
  }
  o = await go({ goal: 'date', by: 30 }); same(/30 months/.test(o.notes.lpByNote), 'by alone note ' + o.notes.lpByNote);
  o = await go({ goal: 'date', B: 9000, r: 5, ex: 100, by: 24 }); same(/Not used/.test(o.notes.lpExtraNote), 'extra in date mode says so: ' + o.notes.lpExtraNote);
  o = await go({ goal: 'now', B: 9000, r: 5, last: '2027-03-01' }); same(/March 2027/.test(o.notes.lpLastNote), 'last date note ' + o.notes.lpLastNote);
  o = await go({ goal: 'now', B: 9000, r: 5, last: '2027-03-01', on: '2027-02-01' }); same(/before your last payment/.test(o.hint), 'wrong date order hint ' + o.hint); same(o.body, 'wrong date order keeps the result');
  o = await go({ B: 9000, r: 5, pay: 300, ex: 'abc' }); same(o.body && /extra amount/.test(o.hint), 'bad optional keeps result: ' + o.hint);
  o = await go({ B: 9000, r: 5, pay: 300, ones: [[500, '']] }); same(/Type the month too/.test(o.notes.lpON1), 'one-off without month: ' + o.notes.lpON1);
  o = await go({ B: 9000, r: 20, pay: 10 }); same(o.big === 'Over 100 years' && /pay \$/.test(o.tip), 'too small payment explained: ' + o.big + ' ' + o.tip);

  const money2 = () => pick([ri(500, 5000), ri(5000, 60000), ri(60000, 900000), Math.round(R() * 3000000) / 100]);
  const baseCase = () => {
    const B = Math.max(200, money2()), r = pick([0, 3, 4.5, 6, 7.25, 9, 12, 18.9, 29.99]);
    const n = ri(6, 180), pay = Math.ceil((r === 0 ? B / n : B * (r / 1200) / (1 - Math.pow(1 + r / 1200, -n))) * 100) / 100;
    return { B, r, pay };
  };
  for (let k = 0; k < 110; k++) {
    const i = baseCase();
    if (R() < 0.22) { delete i.B; delete i.pay; i.know = 'orig'; i.amt = ri(2000, 90000); i.term = pick([24, 36, 48, 60, 72, 120, 360]); i.left = ri(1, i.term); if (R() < 0.45) i.pre = 'yes'; }
    if (R() < 0.6) i.ex = ri(5, 400);
    if (R() < 0.18) { i.ya = ri(50, 2000); i.ym = ri(0, 11); }
    if (R() < 0.15) i.ones = [[ri(50, 3000), ri(1, 30)], [ri(50, 900), ri(1, 30)]];
    if (R() < 0.1) i.bl = ri(2, 60);
    if (R() < 0.08) i.skip = '2, 3';
    if (R() < 0.12) { i.nr = pick([2, 5.5, 11]); i.nm = ri(2, 24); }
    if (!i.know && R() < 0.25) { i.freq = pick(['day', 'week', 'two', 'half', 'quarter', 'six', 'year']); i.pay = Math.ceil(i.pay * 12 / PY[i.freq] * 100) / 100; }
    if (R() < 0.15) i.comp = pick(['day', 'month', 'six', 'year', 'c']);
    if (R() < 0.1) { i.type = 'prin'; if (!i.know) i.pay = Math.ceil(i.B / ri(12, 90)); }
    if (R() < 0.12 && !i.freq) i.bi = 'yes';
    if (R() < 0.25) { i.pen = pick([1, 2, 3]); i.pk = pick(['pct', 'amt', 'mon']); if (i.pk === 'amt') i.pen = ri(20, 900); }
    if (R() < 0.2) { i.lump = ri(100, 4000); if (R() < 0.6) i.spread = ri(2, 24); }
    if (CAR && R() < 0.5) { i.val = ri(1000, 60000); if (R() < 0.5) i.drop = ri(0, 30); }
    await checkWhen(i, 'when#' + k);
  }
  for (let k = 0; k < 40; k++) {
    const i = baseCase(); i.goal = 'date'; i.by = ri(2, 200); if (R() < 0.4) delete i.pay;
    if (R() < 0.2) { i.ya = ri(50, 1500); i.ym = ri(0, 11); }
    if (R() < 0.2) i.freq = pick(['week', 'two', 'quarter']);
    if (i.freq === 'quarter') i.by = ri(4, 200);
    if (R() < 0.15) i.type = 'prin';
    if (R() < 0.15) { i.nr = 8; i.nm = ri(2, 20); }
    await checkDate(i, 'date#' + k);
  }
  for (let k = 0; k < 35; k++) {
    const i = baseCase(); i.goal = 'now'; if (R() < 0.3) delete i.pay;
    const a = Date.UTC(2026, ri(0, 11), ri(1, 28)); if (R() < 0.85) { i.last = dstr(a); i.on = dstr(a + ri(0, 120) * 864e5); }
    if (R() < 0.4) i.fees = ri(1, 200);
    if (R() < 0.5) { i.pk = pick(['pct', 'amt', 'mon']); i.pen = i.pk === 'amt' ? ri(20, 900) : pick([1, 2, 3]); }
    await checkNow(i, 'now#' + k);
  }
  cur = null;
  return { runs, fails };
};
