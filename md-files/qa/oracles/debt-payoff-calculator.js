/* ORACLE for debt-payoff-calculator: an INDEPENDENT month-by-month re-implementation (never CalcThis.dbEngine).
   interest = balance x rate / 12; every debt gets its minimum, the rest of the total goes to one debt at a time; a balance under half a cent is zero.
   A loan keeps its typed payment; a card keeps the month-1 share of its balance (floor: 25 or the typed amount if lower).
   Anchors typed by hand from calculator.net: 8,000 at 18% with 200 a month = 62 months; off in 24 months = 399.39 and 1,585.43 interest;
   its three-debt example (4,600/100/18.99, 3,900/90/19.99, 6,000/120/15.99, budget 500) = 38 months and 18,971.20 paid. */
module.exports = async function (ctx) {
  let seed = 20261231; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, curI = null, never = 0, hard = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const same = (c, m) => { if (!c) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const moneys = (t) => (String(t).replace(/,/g, '').match(/\$\d+(?:\.\d+)?/g) || []).map((x) => parseFloat(x.slice(1)));
  const words = (n) => { const y = Math.floor(n / 12), m = n % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !y) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
  const rate = (d, m) => (m <= d.pm ? d.pr : d.apr);
  const owed1 = (d) => d.bal + d.bal * rate(d, 1) / 12;
  const minOf = (d, o) => Math.min(o, d.kind === 'card' ? Math.max(Math.min(d.min, 25), d.min / owed1(d) * o) : d.min);
  function run(ds, mode, budget, order, ex, yearly, roll, max) {
    const B = ds.map((d) => d.bal), per = ds.map(() => ({ int: 0, paid: 0, month: 0 })), rows = []; let ti = 0, tp = 0, short = false;
    for (let m = 1; m <= (max || 1200); m++) {
      const it = ds.map((d, i) => B[i] * rate(d, m) / 12), owe = ds.map((d, i) => B[i] + it[i]), mn = ds.map((d, i) => (owe[i] > 0 ? minOf(d, owe[i]) : 0));
      const sum = mn.reduce((a, b) => a + b, 0);
      let closed = 0; if (m > 1) ds.forEach((d, i) => { if (B[i] === 0) closed += Math.min(owed1(d), d.min); });
      const add = ((ex || {})[m] || 0) + (yearly && m % 12 === 0 ? yearly : 0);
      let pot = mode === 'min' ? sum + add : (roll === false ? budget - closed : budget) + add;
      if (mode !== 'min' && sum > pot + 0.005) short = true;
      const seq = ds.map((d, i) => i);
      if (order === 'small') seq.sort((a, b) => (B[a] !== B[b] ? B[a] - B[b] : rate(ds[a], m) !== rate(ds[b], m) ? rate(ds[b], m) - rate(ds[a], m) : a - b));
      else if (order === 'high') seq.sort((a, b) => (rate(ds[a], m) !== rate(ds[b], m) ? rate(ds[b], m) - rate(ds[a], m) : B[a] !== B[b] ? B[a] - B[b] : a - b));
      const pay = ds.map(() => 0);
      seq.forEach((i) => { const x = Math.min(mn[i], Math.max(pot, 0)); pay[i] = x; pot -= x; });
      seq.forEach((i) => { const x = Math.min(owe[i] - pay[i], Math.max(pot, 0)); if (x > 0) { pay[i] += x; pot -= x; } });
      let left = 0, mp = 0, mi = 0;
      ds.forEach((d, i) => { let r = owe[i] - pay[i]; if (r < 0.005) r = 0; B[i] = r; left += r; mp += pay[i]; mi += it[i]; per[i].int += it[i]; per[i].paid += pay[i]; if (r === 0) { if (!per[i].month) per[i].month = m; } else per[i].month = 0; });
      ti += mi; tp += mp; rows.push({ paid: mp, int: mi, left });
      if (left === 0) return { done: true, n: m, int: ti, paid: tp, per, rows, short };
      if (!(left < 1e13)) break;
    }
    return { done: false, int: ti, paid: tp, per, rows, short };
  }
  const need = (ds, N, order, ex, yearly, roll) => {
    const ok = (b) => { const s = run(ds, 'budget', b, order, ex, yearly, roll, N); return s.done && !s.short; };
    const f0 = first(ds); let lo = 0, hi = f0.bal * 1.2 + f0.min + 100; /* same start as the page: with the total shrinking when a debt ends, the payment that works is not unique */ for (let i = 0; i < 40 && !ok(hi); i++) hi *= 2;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; } return hi;
  };
  const first = (ds) => ds.reduce((a, d) => ({ min: a.min + Math.min(owed1(d), d.min), int: a.int + d.bal * rate(d, 1) / 12, bal: a.bal + d.bal }), { min: 0, int: 0, bal: 0 });

  /* hand anchors */
  const L = (bal, apr, min) => ({ bal, apr: apr / 100, min, kind: 'loan', pr: 0, pm: 0 });
  { const a = run([L(8000, 18, 200)], 'budget', 200, 'high'); same(a.n === 62, 'anchor 62 months ' + a.n); const p = need([L(8000, 18, 1)], 24, 'high'); near(p, 399.39, 'anchor payment'); near(run([L(8000, 18, 1)], 'budget', p, 'high').int, 1585.43, 'anchor interest');
    const t = run([L(4600, 18.99, 100), L(3900, 19.99, 90), L(6000, 15.99, 120)], 'budget', 500, 'high'); same(t.n === 38, 'anchor 38'); near(t.paid, 18971.20, 'anchor total'); }

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("dbBig"),sub:g("dbSub"),tip:g("dbTip"),barNote:g("dbBarNote"),hint:g("dbHint"),mval:g("dbMVal"),body:vis("dbBody"),debt:rows("dbDebtT"),mot:rows("dbMotT"),motVis:vis("dbMotWrap"),motNote:g("dbMotNote"),trap:rows("dbTrapT"),more:rows("dbMoreT"),sch:rows("dbSchT"),ln:rows("dbLnT"),lnVis:vis("dbLnWrap"),lnNote:g("dbLnNote"),how:g("dbHow"),chart:document.querySelectorAll("#dbChart .db-band").length,notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const S = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', G = (id, v) => '__qa.seg("' + id + '","' + v + '")', C = (id) => '__qa.click("' + id + '")';
  const apply = async (i) => {
    const a = [C('dbClear'), '(function(){var a=document.getElementById("dbAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', G('dbMode', i.mode), G('dbOrder', i.order), G('dbRoll', i.roll ? 'yes' : 'no')];
    i.ds.forEach((d, k) => { const n = k + 1; if (k) a.push(C('dbAddDebt')); a.push(S('dbB' + n, d.bal), S('dbR' + n, d.aprT), S('dbM' + n, d.min), S('dbK' + n, d.kind)); if (d.pm) a.push(S('dbPR' + n, Math.round(d.pr * 10000) / 100), S('dbPM' + n, d.pm)); });
    (i.extra || []).forEach((x, k) => { a.push(C('dbAddExtra'), S('dbXA' + (k + 1), x.a), S('dbXM' + (k + 1), x.m)); });
    if (i.yearly) a.push(S('dbYr', i.yearly));
    if (i.mode === 'budget') a.push(S('dbBud', i.budget)); if (i.mode === 'extra' && i.ex !== undefined) a.push(S('dbExtra', i.ex)); if (i.mode === 'time') a.push(S('dbYears', i.y), S('dbMonths', i.mo));
    if (i.ln) { a.push(S('dbLR', i.ln.r), G('dbLK', i.ln.term ? 'term' : 'pay'), S(i.ln.term ? 'dbLT' : 'dbLP', i.ln.v)); if (i.ln.f) a.push(S('dbLF', i.ln.f)); }
    await ctx.eval(a.join(';') + ';1');
  };
  const mk = () => {
    const mode = pick(['budget', 'budget', 'budget', 'extra', 'extra', 'time']), order = pick(['high', 'small', 'mine']), nd = pick([1, 2, 2, 3, 4]);
    const ds = [];
    for (let k = 0; k < nd; k++) {
      const bal = ri(3, 150) * 100 + pick([0, 0, 50, 7.5]), apr = pick([0, 3.5, 6.9, 12, 18, 21.49, 24.99, 29.99]), kind = pick(['loan', 'loan', 'card']);
      const min = Math.max(10, Math.round(bal * pick([0.01, 0.02, 0.03, 0.05]) / 5) * 5);
      const d = { bal, apr: apr / 100, aprT: apr, min, kind, pr: 0, pm: 0 };
      if (R() < 0.18) { d.pr = pick([0, 3.9]) / 100; d.pm = ri(1, 24); }
      ds.push(d);
    }
    const i = { mode, order, ds, roll: R() < 0.75, yearly: R() < 0.2 ? ri(1, 10) * 100 : 0, extra: R() < 0.2 ? [{ a: ri(1, 20) * 100, m: ri(1, 18) }] : [] };
    const f = first(ds);
    if (mode === 'budget') i.budget = R() < 0.07 ? Math.max(1, Math.floor(f.min * 0.5)) : Math.ceil(f.min + ri(0, 40) * 20 + pick([0, 1, 30]));
    if (mode === 'extra') i.ex = pick([0, 25, 100, 250, 1000, undefined]);
    if (mode === 'time') { i.y = pick([0, 1, 2, 3, 5]); i.mo = i.y ? pick([0, 3, 9]) : ri(3, 11); }
    if (R() < 0.3) { const term = R() < 0.6; i.ln = { r: pick([0, 7.5, 11, 14, 26]), term, v: term ? pick([12, 24, 36, 60, 84]) : ri(2, 40) * 50, f: R() < 0.4 ? ri(1, 8) * 40 : 0 }; }
    return i;
  };
  const loan = (P, ln) => {
    const j = ln.r / 1200, pay = ln.term ? (j ? P * j / (1 - Math.pow(1 + j, -ln.v)) : P / ln.v) : ln.v;
    let b = P, m = 0, int = 0; const paid = [];
    while (b > 0 && m < 1200) { m++; const it = b * j; const x = Math.min(pay, b + it); b = b + it - x; if (b < 0.005) b = 0; int += it; paid.push(x); }
    if (b > 0) return null;
    let apr = ln.r / 100;
    if (ln.f) { let lo = 0, hi = 4; const pv = (r) => paid.reduce((a, v, k) => a + v / Math.pow(1 + r, k + 1), 0); for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (pv(mid) > P - ln.f) lo = mid; else hi = mid; } apr = hi * 12; }
    return { pay, months: m, int, apr, total: paid.reduce((a, v) => a + v, 0) + ln.f };
  };
  let loans = 0;
  const check = async (i) => {
    curI = { mode: i.mode, order: i.order, budget: i.budget, ex: i.ex, y: i.y, mo: i.mo, roll: i.roll, yearly: i.yearly, ds: i.ds.map((d) => [d.bal, d.aprT, d.min, d.kind, d.pm]), extra: i.extra, ln: i.ln };
    await apply(i); const o = await read(); runs++;
    const ex = {}; (i.extra || []).forEach((x) => { ex[x.m] = (ex[x.m] || 0) + x.a; });
    const f = first(i.ds);
    same(Object.keys(o.notes).filter((k) => /^db(NN|BN|RN|MN|KN)\d/.test(k)).every((k) => o.notes[k]), 'a debt field note is empty');
    same(i.ds.every((d, k) => !d.pm || (o.notes['dbPRN' + (k + 1)].indexOf(d.pm + ' month') >= 0 && o.notes['dbPMN' + (k + 1)].indexOf('month ' + (d.pm + 1)) >= 0)), 'promo notes');
    same(i.ds.every((d, k) => d.kind === 'card' ? /minimum shrinks/.test(o.notes['dbKN' + (k + 1)]) : /stays/.test(o.notes['dbKN' + (k + 1)])), 'kind notes');
    let budget = i.budget;
    if (i.mode === 'budget' && i.budget + 0.005 < f.min) { hard++; same(!o.body && /minimum payments add up/.test(o.hint), 'budget below minimums must be explained: ' + o.hint); return; }
    if (i.mode === 'extra') budget = f.min + (i.ex || 0);
    if (i.mode === 'time') budget = need(i.ds, i.y * 12 + i.mo, i.order, ex, i.yearly, i.roll);
    const s = run(i.ds, 'budget', budget, i.order, ex, i.yearly, i.roll);
    if (!s.done) { never++; same(o.body && o.big === 'Over 100 years' && o.trap.length >= 1 && o.trap[0][2] === 'Over 100 years' && !o.lnVis, 'never paid off: ' + o.big + ' ' + o.sub + ' ' + JSON.stringify(o.trap)); return; }
    same(o.body, 'result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    if (i.mode === 'time') near(money(o.big), budget, 'needed payment', 0.02); else same(o.big === words(s.n), 'time ' + o.big + ' vs ' + words(s.n));
    const sm = moneys(o.sub), tol = i.mode === 'time' ? 0.3 : 0.0101;
    near(sm[sm.length - 2], s.int, 'interest', tol); near(sm[sm.length - 1], s.paid, 'total paid', tol);
    /* per debt */
    same(o.debt.length === i.ds.length, 'debt rows');
    const got = o.debt.map((r) => money(r[2])).sort((a, b) => a - b), exp = s.per.map((p) => p.int).sort((a, b) => a - b); exp.forEach((v, k) => near(got[k], v, 'debt interest ' + k, tol));
    const gm = o.debt.map((r) => parseInt(r[1], 10) || 0).sort((a, b) => a - b), em = s.per.map((p) => p.month).sort((a, b) => a - b); same(JSON.stringify(gm) === JSON.stringify(em), 'payoff months ' + gm + ' vs ' + em);
    { const P0 = i.ds.reduce((a, d) => a + d.bal, 0), w = i.ds.reduce((a, d) => a + d.bal * rate(d, 1), 0) / P0 * 100; const mt = o.barNote.match(/average rate of ([\d,.]+)%/); same(!!mt, "weighted rate missing: " + o.barNote); if (mt) near(parseFloat(mt[1].replace(/,/g, "")), w, "weighted average rate", 0.0051); }
    same(o.chart === i.ds.length, 'chart bands ' + o.chart);
    /* schedule */
    same(o.sch.length === Math.min(24, s.n), 'schedule length ' + o.sch.length);
    const kk = ri(0, o.sch.length - 1); near(money(o.sch[kk][1]), s.rows[kk].paid, 'schedule paid', tol); near(money(o.sch[kk][2]), s.rows[kk].int, 'schedule interest', tol); near(money(o.sch[kk][3]), s.rows[kk].left, 'schedule owed', i.mode === 'time' ? 1 : 0.0101);
    /* snowball vs avalanche */
    same(o.motVis === (i.ds.length > 1), 'order table shown');
    if (o.motVis) {
      const ords = ['high', 'small']; if (i.order === 'mine') ords.push('mine'); same(o.mot.length === ords.length, 'order rows');
      ords.forEach((ord, k) => { const m = run(i.ds, 'budget', budget, ord, ex, i.yearly, i.roll); if (m.done) { near(money(o.mot[k][2]), m.int, 'order ' + ord, tol); const fm = Math.min.apply(null, m.per.map((p) => p.month)); same(o.mot[k][3].replace(/\u00a0/g, ' ') === 'Month ' + fm, 'first win ' + ord + ' ' + o.mot[k][3] + ' vs ' + fm); } });
      const hi = run(i.ds, 'budget', budget, 'high', ex, i.yearly, i.roll), sn = run(i.ds, 'budget', budget, 'small', ex, i.yearly, i.roll);
      if (hi.done && sn.done && sn.int - hi.int > 0.5) same(/snowball costs/.test(o.motNote), 'snowball note ' + o.motNote);
      if (hi.done && sn.done && sn.int - hi.int < -0.5) same(/snowball costs .* less/.test(o.motNote), 'snowball cheaper note ' + o.motNote);
    }
    /* minimums and 3 years */
    const mn = run(i.ds, 'min', 0, i.order, ex, i.yearly);
    if (mn.done) near(money(o.trap[0][3]), mn.int, 'minimum-only interest'); else same(o.trap[0][2] === 'Over 100 years', 'minimum never');
    const t3 = o.trap.find((r) => /3 years/.test(r[0]));
    const p3 = need(i.ds, 36, i.order, ex, i.yearly, i.roll); same(!!t3, 'three-year row'); if (t3) near(money(t3[1]), p3, '3 year payment', 0.02);
    { const m1 = money(o.more[0][0]); near(m1 - budget, budget < 1000 ? 25 : Math.pow(10, Math.max(1, String(Math.round(budget)).length - 2)) * 2.5, 'pay more step', 0.02); const more = run(i.ds, 'budget', m1, i.order, ex, i.yearly, i.roll); near(money(o.more[0][2]), more.int, 'pay more interest', 1); }
    same(o.how.indexOf('about ' + Math.round(s.n * 365 / 12).toLocaleString('en-US') + ' days') >= 0, 'days in the working ' + o.how.slice(-80));
    /* consolidation loan */
    if (i.ln) {
      const P = i.ds.reduce((a, d) => a + d.bal, 0), Lo = (i.ln.f || 0) < P ? loan(P, i.ln) : null;
      if (!Lo) same(!o.lnVis && /loan check is left out|left out for now/.test(o.hint), 'loan that cannot be built must be explained: ' + o.hint);
      else {
        loans++; same(o.lnVis, 'loan table hidden ' + o.hint); if (o.lnVis) {
          const row = (name) => o.ln.find((r) => r[0] === name) || [];
          near(money(row('A month')[2]), Lo.pay, 'loan payment', 0.02); near(parseFloat(row('Months')[2].replace(/,/g, '')), Lo.months, 'loan months', 0);
          near(money(row('Interest and fee')[2]), Lo.int + i.ln.f, 'loan cost', 0.05); near(money(row('Total paid')[2]), Lo.total, 'loan total', 0.05);
          near(parseFloat(row('Rate a year')[2]), Lo.apr * 100, 'loan apr', 0.011);
          const avg = i.ds.reduce((a, d) => a + d.bal * rate(d, 1), 0) / P; near(parseFloat(row('Rate a year')[1]), avg * 100, 'weighted rate', 0.0051);
          near(money(row('Interest and fee')[1]), s.int, 'plan cost', i.mode === 'time' ? 0.5 : 0.0101);
          const d = Lo.int + i.ln.f - s.int; if (d < -1) same(/saves/.test(o.lnNote), 'loan saves text ' + o.lnNote); if (d > 1) same(/costs/.test(o.lnNote), 'loan costs text ' + o.lnNote);
          same(!(i.extra.length || i.yearly) || /not in the loan/.test(o.lnNote), 'left-out note ' + o.lnNote);
        }
      }
    } else same(!o.lnVis, 'loan table shown with no input');
  };
  for (let k = 0; k < 230; k++) await check(mk());
  const one = (extra) => Object.assign({ bal: 8000, apr: 0.18, aprT: 18, min: 160, kind: 'loan', pr: 0, pm: 0 }, extra);
  await check({ mode: 'budget', order: 'high', roll: true, budget: 120, extra: [], ds: [one({ min: 160 })] });
  await check({ mode: 'budget', order: 'high', roll: true, budget: 160, extra: [], ds: [one({ min: 160 })] });
  await check({ mode: 'budget', order: 'small', roll: false, budget: 400, extra: [], ds: [one({ min: 100 }), one({ bal: 500, min: 50 })] });
  await check({ mode: 'extra', order: 'high', roll: true, ex: 100, extra: [], ds: [one({ min: 300, kind: 'card' }), one({ bal: 900, aprT: 0, apr: 0, min: 60 })] });
  curI = null; same(loans >= 20, 'loan cases not exercised ' + loans); same(hard >= 3, 'below-minimum cases not exercised ' + hard); same(never >= 1, 'never-paid case not exercised ' + never);

  /* currency, notes with a missing partner, partial typing of optional fields */
  for (const [id, val, noteId, re] of [['dbLR', '11', 'dbLRNote', /term in months too|Type the term/], ['dbLT', '36', 'dbLTNote', /loan rate too/], ['dbLF', '200', 'dbLFNote', /Type the loan rate/], ['dbPR1', '0', 'dbPRN1', /months left/], ['dbPM1', '6', 'dbPMN1', /promo rate too/], ['dbYr', '500', 'dbYrNote', /every 12th month/], ['dbExtra', '50', 'dbExtraNote', /on top of the/]]) {
    await ctx.eval([C('dbClear'), '(function(){var a=document.getElementById("dbAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', G('dbMode', id === 'dbExtra' ? 'extra' : 'budget'), S('dbB1', 1000), S('dbR1', 10), S('dbM1', 50), S('dbBud', 100), S(id, val)].join(';') + ';1');
    const o = await read(); runs++; same(re.test(o.notes[noteId] || ''), id + ' alone must explain what is missing: ' + o.notes[noteId]);
  }
  await ctx.eval([C('dbClear'), G('dbMode', 'extra'), S('dbB1', 1000), S('dbR1', 10), S('dbM1', 50), S('dbExtra', '.')].join(';') + ';1');
  { const o = await read(); runs++; same(o.body && /left out for now/.test(o.hint), 'half-typed extra must keep the result: ' + o.hint); }
  await ctx.eval([C('dbClear'), G('dbMode', 'budget'), S('dbB1', 8000), S('dbR1', 18), S('dbM1', 200), S('dbBud', 200), S('dbCur', 'EUR')].join(';') + ';1');
  { const e = await read(); same(/4,308\.98 ?€|€ ?4,308\.98/.test(e.sub), 'euro display ' + e.sub); await ctx.eval(S('dbCur', 'USD') + ';1'); }
  return { runs, fails };
};
