/* ORACLE for the mortgage payoff calculator: an INDEPENDENT re-implementation (never CalcThis.mpEngine / lpEngine).
   Interest per payment r = (1 + a/c)^(c/p) - 1 (c = 12 US monthly, 2 Canadian); payment k falls in month ceil(12k/p); each payment covers interest first, extras lower principal.
   Original loan: pay = A r / (1 - (1+r)^-n), balance after j payments = A(1+r)^j - pay((1+r)^j - 1)/r. PMI: ask at balance <= 80% of value, automatic at 78% scheduled or halfway (CFPB).
   Anchors typed by hand: calculator.net 400,000 at 6% for 30 years, 25 left, +500 = balance 372,217.43, payment 2,398.20, 17y 3m, saves 122,306; 230,000 at 6% paying 1,500 = 292 payments, 207,677 interest,
   +500 = 172 payments, 113,123. Compared with what the page DISPLAYS over many random runs. */
module.exports = async function (ctx) {
  let seed = 20261226; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const same = (c, m) => { if (!c) bad(m); };
  const near = (got, exp, tag, tol) => same(isFinite(got) && Math.abs(got - exp) <= (tol || Math.max(0.0051, Math.abs(exp) * 1e-9)), tag + ' got ' + got + ' expected ' + (+exp).toFixed(5));
  const near0 = (got, exp, tag) => near(got, exp, tag, 0.5001 + Math.abs(exp) * 1e-9);
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const monthsOf = (t) => { const y = /(\d+) years?/.exec(t), m = /(\d+) months?/.exec(t); return y || m ? (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0) : NaN; };
  const tmonths = (t) => { const y = /(\d+)y/.exec(t), m = /(\d+)m/.exec(t); return y || m ? (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0) : NaN; };
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const FIRST = 2027 * 12, wh = (m) => m === null ? '—' : MN[(FIRST + m - 1) % 12] + ' ' + Math.floor((FIRST + m - 1) / 12), whs = (m) => m === null ? '—' : wh(m).replace(/^(\w{3})\w*/, '$1');
  const PP = { month: 12, two: 26, week: 52 };
  const rate = (a, p, c) => Math.pow(1 + a / c, c / p) - 1;

  const sim = (o) => {
    const p = o.p, r = rate(o.a, p, o.c || 12);
    let bal = o.B, k = 0, seen = 0, I = 0, T = 0; const rows = [];
    while (bal >= 0.005 && k < p * 100) {
      k++; const m = Math.ceil(k * 12 / p - 1e-9), it = bal * r; let x = o.ex || 0;
      for (let q = seen + 1; q <= m; q++) { if (o.ya && (q - 1) % 12 === o.ym) x += o.ya; if (o.ones && o.ones[q]) x += o.ones[q]; }
      seen = m;
      let pay = o.pay + x; if (pay >= bal + it - 0.005) pay = bal + it;
      bal = bal + it - pay; if (bal < 0.005) bal = 0;
      I += it; T += pay; rows.push({ m, pay, it, bal });
    }
    return { done: bal === 0, n: k, months: bal === 0 ? Math.ceil(k * 12 / p - 1e-9) : null, I, T, rows };
  };
  const origOf = (A, a, n, left, c) => {
    const r = rate(a, 12, c), j = n - left, pay = r === 0 ? A / n : A * r / (1 - Math.pow(1 + r, -n));
    return { pay, bal: Math.max(0, r === 0 ? A - pay * j : A * Math.pow(1 + r, j) - pay * (Math.pow(1 + r, j) - 1) / r) };
  };
  const spanT = (m) => m < 12 ? m + 'm' : Math.floor(m / 12) + 'y' + (m % 12 ? ' ' + m % 12 + 'm' : '');

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("mpBig"),sub:g("mpSub"),tip:g("mpTip"),hint:g("mpHint"),mval:g("mpMVal"),body:vis("mpBody"),dates:rows("mpDatesT"),cmp:rows("mpCmpT"),pay:rows("mpPayT"),now:rows("mpNowT"),rec:rows("mpRecT"),inv:rows("mpInvT"),rf:rows("mpRfT"),more:rows("mpMoreT"),sch:rows("mpSchT"),vis:{},svg:document.querySelectorAll("#mpChart svg").length,notes:{}};' +
    '["mpDatesWrap","mpChartWrap","mpCmpWrap","mpPayWrap","mpNowWrap","mpRecWrap","mpInvWrap","mpRfWrap","mpMoreWrap","mpSchWrap"].forEach(function(i){o.vis[i]=vis(i)});[].forEach.call(document.querySelectorAll(".card .av-note[id],.card .cb-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', click = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("mpAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const yrs = (m) => m % 12 === 0 ? String(m / 12) : Math.floor(m / 12) + 'y ' + (m % 12) + 'm';
  const go = async (i) => {
    cur = i;
    const a = [click('mpClear'), openA, seg('mpKnow', i.know || 'bal'), seg('mpGoal', i.goal || 'when'), seg('mpFreq', i.freq || 'month'), seg('mpAccel', i.accel || 'yes'), seg('mpView', 'pay'), set('mpComp', i.comp || 'month'), set('mpYM', String(i.ym || 0)), set('mpStart', 'Jan 2027')];
    [['B', 'mpBal'], ['r', 'mpRate'], ['pay', 'mpPay'], ['amt', 'mpAmt'], ['term', 'mpTerm'], ['left', 'mpLeft'], ['first', 'mpFirst'], ['ex', 'mpExtra'], ['exf', 'mpExFrom'], ['ya', 'mpYA'], ['one', 'mpOne'], ['onem', 'mpOneM'], ['by', 'mpBy'], ['val', 'mpVal'], ['pmi', 'mpPmi'], ['esc', 'mpEsc'], ['inv', 'mpInv'], ['rfr', 'mpRfRate'], ['rft', 'mpRfTerm'], ['rfc', 'mpRfCost']].forEach((q) => { if (i[q[0]] !== undefined) a.push(set(q[1], i[q[0]])); });
    await ctx.eval(a.join(';') + ';1'); runs++; return read();
  };

  /* what the page works from, re-derived */
  const common = (i) => {
    const orig = i.know === 'orig', c = i.comp === 'six' ? 2 : 12, a = i.r / 100;
    let B = i.B, pay = i.pay, g = null, made = 0, termM = 0;
    if (orig) { const termMo = i.termM, leftMo = i.leftM !== undefined ? i.leftM : termMo - i.madeM; g = origOf(i.amt, a, termMo, leftMo, c); B = g.bal; pay = g.pay; made = termMo - leftMo; termM = termMo; }
    return { orig, c, a, B, pay, made, termM };
  };
  const planOf = (i, c) => {
    const f = i.freq || 'month', p = PP[f], acc = (i.accel || 'yes') === 'yes', fac = p === 12 ? 1 : acc ? (p === 26 ? 0.5 : 0.25) : 12 / p;
    const ones = {}; if (i.one > 0) ones[i.onem >= 1 ? i.onem : 1] = i.one;
    let ex = (i.ex || 0) * fac; if (i.exfN > 1 && i.ex > 0) { ex = 0; for (let q = i.exfN; q < i.exfN + 1200; q++) ones[q] = (ones[q] || 0) + i.ex; }
    return { B: c.B, a: c.a, c: c.c, p, pay: c.pay * fac, ex, ya: i.ya || 0, ym: i.ym || 0, ones, fac };
  };
  const baseOf = (c) => ({ B: c.B, a: c.a, c: c.c, p: 12, pay: c.pay, ex: 0, ya: 0, ym: 0, ones: {} });

  const checkWhen = async (i, tag) => {
    const o = await go(i), c = common(i), plan = planOf(i, c), s = sim(plan), b = sim(baseOf(c));
    if (!s.done) { same(o.big === 'Over 100 years', tag + ' never-ending shows ' + o.big); return; }
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    same(monthsOf(o.big) === s.months, tag + ' months ' + o.big + ' expected ' + s.months);
    const sub = /Interest left (\S+), total left to pay (\S+?)\.?$/.exec(o.sub.replace(/\.$/, ''));
    same(!!sub, tag + ' sub form ' + o.sub); if (sub) { near0(money(sub[1]), s.I, tag + ' interest left'); near0(money(sub[2]), s.T, tag + ' total left'); }
    if (c.orig) near(money(o.sub), c.B, tag + ' owed now', 0.0051);
    const differs = !b.done || Math.abs(b.T - s.T) > 0.005 || b.rows.length !== s.rows.length;
    if (differs && b.done && b.I - s.I > 0.005) near0(money(o.tip.split('save')[1]), b.I - s.I, tag + ' saving');
    const last = o.cmp[0] ? o.cmp[0].length - 1 : 1;
    same(o.cmp.length === (c.orig ? 8 : 6) && last === (differs ? 2 : 1), tag + ' comparison shape ' + JSON.stringify(o.cmp[0]) + ' rows ' + o.cmp.length);
    if (o.cmp.length === (c.orig ? 8 : 6)) {
      if (c.orig) { const whole = c.pay * c.made, intr0 = whole - (i.amt - c.B); near0(money(o.cmp[6][last]), intr0 + s.I, tag + ' whole-loan interest'); near0(money(o.cmp[7][last]), whole + s.T, tag + ' whole-loan payments'); if (differs && b.done) near0(money(o.cmp[6][1]), intr0 + b.I, tag + ' whole-loan interest as now'); }
      near(money(o.cmp[1][last]), s.rows[0].pay, tag + ' first payment'); same(+o.cmp[2][last].replace(/,/g, '') === s.n, tag + ' payments ' + o.cmp[2][last] + ' expected ' + s.n);
      near0(money(o.cmp[4][last]), s.I, tag + ' table interest'); near0(money(o.cmp[5][last]), s.T, tag + ' table total');
      if (differs && b.done) { near0(money(o.cmp[4][1]), b.I, tag + ' as-now interest'); same(+o.cmp[2][1].replace(/,/g, '') === b.n, tag + ' as-now count'); }
    }
    same(o.sch.length === Math.min(24, s.n) + 1, tag + ' schedule rows ' + o.sch.length + ' for ' + s.n);
    [0, Math.min(23, s.n - 1)].forEach((k) => { const row = o.sch[k + 1]; if (!row) return; near(money(row[1]), s.rows[k].pay, tag + ' sch paid ' + k); near(money(row[2]), s.rows[k].it, tag + ' sch interest ' + k); near(money(row[4]), s.rows[k].bal, tag + ' sch balance ' + k); });
    same(o.svg === 1, tag + ' chart');
    /* pay more */
    const mEq = plan.p / 12 * (plan.pay + plan.ex), unit = Math.pow(10, Math.max(1, String(Math.round(mEq)).length - 2)), adds = mEq < 2000 ? [50, 100, 250, 500] : [unit * 2.5, unit * 5, unit * 10, unit * 20];
    same(o.more.length === 5, tag + ' pay-more rows ' + o.more.length);
    if (o.more.length === 5) for (let k = 0; k < 4; k++) {
      const x = sim(planOf(Object.assign({}, i, { ex: (i.ex || 0) + adds[k] }), c)), row = o.more[k + 1];
      near(money(row[0]), adds[k], tag + ' more extra ' + k);
      if (x.done) { same(tmonths(row[1]) === x.months, tag + ' more months ' + k + ' ' + row[1] + ' vs ' + x.months); near0(money(row[2]), Math.max(0, s.I - x.I), tag + ' more saving ' + k); } else same(/Over/.test(row[1]), tag + ' more never');
    }
    /* PMI dates */
    if (i.val > 0 && b.done) {
      const firstBelow = (sm, thr) => { if (c.B <= thr) return 0; for (const r of sm.rows) if (r.bal <= thr) return r.m; return null; };
      const b80 = firstBelow(b, 0.8 * i.val), p80 = firstBelow(s, 0.8 * i.val), b78 = firstBelow(b, 0.78 * i.val), mid = c.termM > 0 ? Math.max(0, Math.floor(c.termM / 2) - c.made) : null;
      let auto = b78; if (mid !== null && (auto === null || mid < auto)) auto = mid;
      same(o.vis.mpDatesWrap && o.dates.length >= 4, tag + ' dates table ' + o.dates.length);
      if (o.dates.length >= 4) {
        const show = (m) => m === 0 ? 'Already' : whs(m);
        same(o.dates[1][1] === whs(b.months) && o.dates[1][2] === whs(s.months), tag + ' payoff dates ' + JSON.stringify(o.dates[1]));
        same(o.dates[2][1] === show(b80) && o.dates[2][2] === show(p80), tag + ' cancel dates ' + JSON.stringify(o.dates[2]) + ' expected ' + show(b80) + '/' + show(p80));
        same(o.dates[3][1] === show(auto) && o.dates[3][2] === show(auto), tag + ' automatic dates ' + JSON.stringify(o.dates[3]) + ' expected ' + show(auto));
        if (i.pmi > 0 && b80 !== null && p80 !== null) { same(o.dates.length === 5, tag + ' pmi row'); if (o.dates[4]) { near0(money(o.dates[4][1]), i.pmi * b80, tag + ' pmi to cancel'); near0(money(o.dates[4][2]), i.pmi * p80, tag + ' pmi plan'); } }
      }
    } else if (!(i.val > 0)) same(o.dates.length === 2, tag + ' dates table shows only payoff without a home value ' + o.dates.length);
    /* full payment */
    if (i.pmi > 0 || i.esc > 0) {
      same(o.vis.mpPayWrap && o.pay.length === 5, tag + ' payment table');
      if (o.pay.length === 5) { const tot = (i.pmi || 0) + (i.esc || 0) + plan.p / 12 * (plan.pay + plan.ex); near(money(o.pay[4][1]), tot, tag + ' payment today'); near(money(o.pay[4][3]), i.esc || 0, tag + ' payment after payoff'); }
    } else same(!o.vis.mpPayWrap, tag + ' payment table hidden');
    /* recast */
    if (i.one > 0 && b.done && c.B - Math.min(i.one, c.B) > 0.005) {
      const B2 = c.B - Math.min(i.one, c.B), r = rate(c.a, 12, c.c), np = r === 0 ? B2 / b.n : B2 * r / (1 - Math.pow(1 + r, -b.n));
      const keep = sim(Object.assign(baseOf(c), { B: B2 })), rc = sim(Object.assign(baseOf(c), { B: B2, pay: np }));
      same(o.vis.mpRecWrap && o.rec.length === 6, tag + ' recast table');
      if (o.rec.length === 6) { near(money(o.rec[1][2]), np, tag + ' recast payment'); same(tmonths(o.rec[2][1]) === keep.months && tmonths(o.rec[2][2]) === rc.months, tag + ' recast months ' + JSON.stringify(o.rec[2])); near0(money(o.rec[4][1]), keep.I, tag + ' keep interest'); near0(money(o.rec[4][2]), rc.I, tag + ' recast interest'); near0(money(o.rec[5][1]), b.I - keep.I, tag + ' keep saved'); }
    } else same(!o.vis.mpRecWrap, tag + ' recast hidden');
    /* invest */
    if (i.inv !== undefined && i.ex > 0 && b.done) {
      const ex = i.ex, bo = baseOf(c); if (i.exfN > 1) { for (let q = i.exfN; q < i.exfN + 1200; q++) bo.ones[q] = (bo.ones[q] || 0) + ex; } else bo.ex = ex; const a2 = sim(bo), T = b.n, j = i.inv / 1200, bud = c.pay + ex;
      let WA = 0, WB = 0; for (let m = 1; m <= T; m++) { WA = WA * (1 + j) + (bud - (m <= a2.n ? a2.rows[m - 1].pay : 0)); WB = WB * (1 + j) + (bud - b.rows[m - 1].pay); }
      same(o.vis.mpInvWrap && o.inv.length === 4, tag + ' invest table');
      if (o.inv.length === 4) { near0(money(o.inv[2][1]), WA, tag + ' invest A'); near0(money(o.inv[2][2]), WB, tag + ' invest B'); same(tmonths(o.inv[1][1]) === a2.months && tmonths(o.inv[1][2]) === b.months, tag + ' invest months'); near0(money(o.inv[3][1]), Math.abs(WA - WB), tag + ' invest diff'); same((WA >= WB) === /Paying extra/.test(o.inv[3][0]), tag + ' invest verdict'); }
    }
    /* refinance */
    if (i.rfr !== undefined) {
      const termM = i.rft ? i.rft * 12 : 360, rr = rate(i.rfr / 100, 12, c.c), pay2 = rr === 0 ? c.B / termM : c.B * rr / (1 - Math.pow(1 + rr, -termM)), rf = sim({ B: c.B, a: i.rfr / 100, c: c.c, p: 12, pay: pay2, ex: 0, ya: 0, ym: 0, ones: {} }), cost = i.rfc || 0;
      same(o.vis.mpRfWrap && o.rf.length === 6, tag + ' refinance table');
      if (o.rf.length === 6) { near(money(o.rf[1][3]), pay2, tag + ' refi payment'); near0(money(o.rf[3][3]), rf.I, tag + ' refi interest'); near0(money(o.rf[4][3]), cost, tag + ' refi costs'); near0(money(o.rf[5][3]), rf.I + cost, tag + ' refi total'); same(tmonths(o.rf[2][3]) === rf.months, tag + ' refi months'); }
    }
  };

  const checkDate = async (i, tag) => {
    const o = await go(i), c = common(i), N = i.byN;
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    const m = /Pay (\$[\d,.]+) a month in all/.exec(o.sub); same(!!m, tag + ' sub ' + o.sub); if (!m) return;
    const need = money(m[1]), t = Object.assign(baseOf(c), { pay: need }), s = sim(t);
    same(s.done && s.months <= N, tag + ' shown payment ' + need + ' does not finish in ' + N + ' months (' + s.months + ')');
    if (need > 0.02) { const l = sim(Object.assign({}, t, { pay: need - 0.011 })); same(!(l.done && l.months <= N), tag + ' a smaller payment than ' + need + ' also finishes'); }
    near0(money(o.sub.split('interest')[1]), s.I, tag + ' interest at that payment');
    if (c.pay > 0 && need - c.pay > 0.005) near(money(o.big), need - c.pay, tag + ' extra needed');
    same(o.vis.mpChartWrap && o.svg === 1, tag + ' chart');
  };

  const checkNow = async (i, tag) => {
    const o = await go(i), c = common(i), b = sim(baseOf(c));
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    near(money(o.big), c.B, tag + ' payoff balance');
    if (b.done) { same(o.now.length === 5, tag + ' now table ' + o.now.length); if (o.now.length === 5) { near0(money(o.now[2][1]), b.I, tag + ' interest if kept'); near0(money(o.now[3][1]), b.T, tag + ' total if kept'); near0(money(o.now[3][2]), c.B, tag + ' total now'); near0(money(o.now[4][2]), b.I, tag + ' you skip'); } }
  };

  /* anchors */
  let o = await go({ know: 'orig', amt: 400000, r: 6, term: '30', left: '25', ex: 500 });
  same(/\$372,217\.43/.test(o.notes.mpLeftNote), 'anchor balance ' + o.notes.mpLeftNote); same(/\$2,398\.20/.test(o.notes.mpLeftNote), 'anchor payment ' + o.notes.mpLeftNote);
  same(o.big === '17 years 3 months', 'anchor 17y3m ' + o.big); same(/\$122,306/.test(o.tip), 'anchor saved ' + o.tip);
  o = await go({ B: 230000, r: 6, pay: 1500 }); same(monthsOf(o.big) === 292, 'anchor 292 months: ' + o.big); same(/\$207,677/.test(o.sub), 'anchor interest ' + o.sub);
  o = await go({ B: 230000, r: 6, pay: 1500, ex: 500 }); same(monthsOf(o.big) === 172, 'anchor 172 months: ' + o.big); same(/\$113,123/.test(o.sub), 'anchor interest extra ' + o.sub);

  /* every input reacts, prerequisites named */
  o = await go({}); same(!o.body && /Type/.test(o.sub), 'empty start ' + o.sub);
  for (const q of [['ex', 200, 'mpExtraNote', '$200.00'], ['ya', 2000, 'mpYANote', '$2,000.00'], ['one', 10000, 'mpOneNote', '$10,000.00'], ['onem', 3, 'mpOneMNote', 'Month 3 is March 2027'], ['val', 320000, 'mpValNote', 'Type your balance'], ['pmi', 150, 'mpPmiNote', 'original value'], ['esc', 600, 'mpEscNote', '$600.00'], ['inv', 7, 'mpInvNote', 'Type your extra'], ['rfr', 5, 'mpRfRateNote', '5%'], ['rft', 30, 'mpRfTermNote', '30 years'], ['rfc', 4000, 'mpRfCostNote', '$4,000.00'], ['first', 'Jan 2020', 'mpFirstNote', 'first payment was January 2020'], ['exf', 'Mar 2028', 'mpExFromNote', 'Used once you type an extra'], ['amt', 300000, 'mpAmtNote', '$300,000.00']]) {
    const i = {}; i[q[0]] = q[1]; o = await go(i); same((o.notes[q[2]] || '').indexOf(q[3]) >= 0, q[0] + ' alone: note ' + q[2] + ' = ' + o.notes[q[2]]);
  }
  o = await go({ goal: 'date', by: '15' }); same(/15 years/.test(o.notes.mpByNote), 'by alone note ' + o.notes.mpByNote);
  o = await go({ goal: 'date', B: 200000, r: 6, pay: 1500, ex: 100, by: '15' }); same(/Not used/.test(o.notes.mpExtraNote), 'extra in date mode says so: ' + o.notes.mpExtraNote);
  o = await go({ B: 200000, r: 6, pay: 1500, ex: 'abc' }); same(o.body && /extra amount/.test(o.hint), 'bad optional keeps result: ' + o.hint);
  o = await go({ B: 200000, r: 20, pay: 100 }); same(o.big === 'Over 100 years' && /To be done in 30 years, pay \$/.test(o.tip), 'too small payment explained: ' + o.big + ' ' + o.tip);
  o = await go({ goal: 'date', B: 200000, r: 6, pay: 1500, by: '2040' }); same(!o.body && /type a month too/.test(o.hint), 'bare year hint ' + o.hint);
  o = await go({ goal: 'date', B: 200000, r: 6, pay: 1500, by: 'Jan 2020' }); same(!o.body && /before your next payment/.test(o.hint), 'past month hint ' + o.hint);
  o = await go({ know: 'orig', amt: 300000, r: 6, term: '30', left: '31' }); same(!o.body && /cannot be more than/.test(o.hint), 'left over term ' + o.hint);

  const bal = () => pick([ri(20000, 90000), ri(90000, 400000), ri(400000, 1500000), 4999.5 + ri(0, 100)]);
  const baseCase = () => {
    const B = bal(), r = pick([0, 2.5, 3.25, 4.5, 6, 6.875, 8, 11.5]), n = pick([60, 120, 180, 240, 300, 360]);
    const rr = r === 0 ? 0 : rate(r / 100, 12, 12), pay = Math.ceil((r === 0 ? B / n : B * rr / (1 - Math.pow(1 + rr, -n))) * 100) / 100;
    return { B, r, pay };
  };
  for (let k = 0; k < 130; k++) {
    const i = baseCase();
    if (R() < 0.35) {
      delete i.B; delete i.pay; i.know = 'orig'; i.amt = ri(80000, 900000); const T = pick([15, 20, 30]) * 12; i.termM = T; i.term = String(T / 12);
      if (R() < 0.5) { i.leftM = ri(24, T - 1); i.left = yrs(i.leftM); } else { i.madeM = ri(1, T - 24); i.first = (i.madeM >= 12 ? '' : '') + MN[(0)].slice(0, 3) + ' ' + (2027 - Math.floor(i.madeM / 12) - 0); i.madeM = Math.floor(i.madeM / 12) * 12; i.first = 'Jan ' + (2027 - i.madeM / 12); }
      if (i.leftM !== undefined && i.leftM > T) i.leftM = T;
    }
    if (R() < 0.65) i.ex = ri(10, 800);
    if (i.ex && R() < 0.3) { i.exfN = ri(2, 70); i.exf = MN[(i.exfN - 1) % 12].slice(0, 3) + ' ' + (2027 + Math.floor((i.exfN - 1) / 12)); }
    if (R() < 0.2) { i.ya = ri(500, 6000); i.ym = ri(0, 11); }
    if (R() < 0.25) { i.one = ri(1000, 40000); if (R() < 0.7) i.onem = ri(1, 18); }
    if (R() < 0.18) { i.freq = pick(['two', 'week']); if (R() < 0.4) i.accel = 'no'; }
    if (R() < 0.15) i.comp = 'six';
    if (R() < 0.45) { i.val = ri(120000, 1200000); if (R() < 0.7) i.pmi = ri(40, 300); }
    if (R() < 0.3) i.esc = ri(100, 1500);
    if (R() < 0.3) i.inv = pick([0, 3, 5.5, 7, 10]);
    if (R() < 0.3) { i.rfr = pick([0, 3, 5, 6.25]); if (R() < 0.6) i.rft = pick([10, 15, 30]); if (R() < 0.6) i.rfc = ri(500, 8000); }
    await checkWhen(i, 'when#' + k);
  }
  for (let k = 0; k < 40; k++) {
    const i = baseCase(); i.goal = 'date'; if (R() < 0.4) delete i.pay;
    if (R() < 0.3) { delete i.B; delete i.pay; i.know = 'orig'; i.amt = ri(80000, 900000); i.termM = pick([15, 30]) * 12; i.term = String(i.termM / 12); i.leftM = ri(36, i.termM - 1); i.left = yrs(i.leftM); }
    if (R() < 0.5) { i.byN = ri(2, 40) * 12; i.by = String(i.byN / 12); } else { i.byN = ri(3, 300); i.by = MN[(0 + i.byN - 1) % 12].slice(0, 3) + ' ' + (2027 + Math.floor((i.byN - 1) / 12)); }
    await checkDate(i, 'date#' + k);
  }
  for (let k = 0; k < 20; k++) { const i = baseCase(); i.goal = 'now'; if (R() < 0.3) delete i.pay; await checkNow(i, 'now#' + k); }
  cur = null;
  return { runs, fails };
};
