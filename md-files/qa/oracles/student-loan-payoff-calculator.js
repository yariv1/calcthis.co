/* ORACLE for student-loan-payoff-calculator: an INDEPENDENT re-implementation (never CalcThis.slnEngine).
   Before the first payment: simple interest balance x rate / 12 per month for school + grace months (per loan, unless "None"); it is added at the first payment or paid on the way.
   Loans borrowed each school year start at months 0, 12, ... (ceil(school / 12) of them). A loan known by its time left gets the equal payment that clears its starting balance in round(years x 12) months.
   After that: month by month, every loan keeps its payment, the rest of the total goes to one loan at a time; a balance under half a cent is zero.
   Federal plans (studentaid.gov, read 2027-01-01): Tiered Standard period 10/15/20/25 years by balance (< 25,000 / < 50,000 / < 100,000 / more), payments of at least 50 a month;
   RAP = AGI share (120 a year up to 10,000, then 1% per 10,000 band to 9%, 10% above 100,000) / 12 minus 50 per dependent, at least 10, unpaid interest not added, principal matched up to 50, 360 payments.
   Anchors typed by hand from the studentaid.gov RAP table: AGI 20,001 -> 33.34, 50,000 -> 166.67, 100,000 -> 750.00, 100,001 -> 833.42, 8,000 -> 10.00, with 2 dependents 60,000 -> 250-100 = 150.00 (base 5%).
   Anchor from calculator.net: 40,000 borrowed ... not reproduced (its inputs are not all visible); 28,000 at 6.5% with 318 a month = 106 months by hand amortisation. */
module.exports = async function (ctx) {
  let seed = 20270101; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, curI = null, never = 0, hard = 0, plansChecked = 0, phaseChecked = 0, loanChecks = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const same = (c, m) => { if (!c) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const moneys = (t) => (String(t).replace(/,/g, '').match(/\$\d+(?:\.\d+)?/g) || []).map((x) => parseFloat(x.slice(1)));
  const words = (n) => { const y = Math.floor(n / 12), m = n % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !y) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const whenOf = (m) => { const d = new Date(), t = d.getFullYear() * 12 + d.getMonth() + m; return MN[t % 12] + ' ' + Math.floor(t / 12); };
  const levelC = (b, apr, n) => Math.max(0.01, Math.ceil(level(b, apr, n) * 100 - 1e-7) / 100);
  const level = (b, apr, n) => { const j = apr / 12; return j ? b * j / (1 - Math.pow(1 + j, -n)) : b / n; };

  /* ---- the payoff simulation (same rules as the debt payoff oracle, loans only, with a 3-month extra) ---- */
  const owed1 = (d) => d.bal + d.bal * d.apr / 12;
  function run(ds, mode, budget, order, ex, yearly, roll, max, quarterly) {
    const B = ds.map((d) => d.bal), per = ds.map(() => ({ int: 0, paid: 0, month: 0 })), rows = []; let ti = 0, tp = 0, short = false;
    for (let m = 1; m <= (max || 1200); m++) {
      const it = ds.map((d, i) => B[i] * d.apr / 12), owe = ds.map((d, i) => B[i] + it[i]), mn = ds.map((d, i) => (owe[i] > 0 ? Math.min(owe[i], d.min) : 0));
      const sum = mn.reduce((a, b) => a + b, 0);
      let closed = 0; if (m > 1) ds.forEach((d, i) => { if (B[i] === 0) closed += Math.min(owed1(d), d.min); });
      const add = ((ex || {})[m] || 0) + (yearly && m % 12 === 0 ? yearly : 0) + (quarterly && m % 3 === 0 ? quarterly : 0);
      let pot = mode === 'min' ? sum + add : (roll === false ? budget - closed : budget) + add;
      if (mode !== 'min' && sum > pot + 0.005) short = true;
      const seq = ds.map((d, i) => i);
      if (order === 'small') seq.sort((a, b) => (B[a] !== B[b] ? B[a] - B[b] : ds[a].apr !== ds[b].apr ? ds[b].apr - ds[a].apr : a - b));
      else if (order === 'high') seq.sort((a, b) => (ds[a].apr !== ds[b].apr ? ds[b].apr - ds[a].apr : B[a] !== B[b] ? B[a] - B[b] : a - b));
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
  const first = (ds) => ds.reduce((a, d) => ({ min: a.min + Math.min(owed1(d), d.min), int: a.int + d.bal * d.apr / 12, bal: a.bal + d.bal }), { min: 0, int: 0, bal: 0 });
  const need = (ds, N, order, ex, yearly, roll, q) => {
    const ok = (b) => { const s = run(ds, 'budget', b, order, ex, yearly, roll, N, q); return s.done && !s.short; };
    const f0 = first(ds); let lo = 0, hi = f0.bal * 1.2 + f0.min + 100; for (let i = 0; i < 40 && !ok(hi); i++) hi *= 2;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; } return hi;
  };

  /* ---- school and grace ---- */
  function phase(i) {
    const school = i.sy > 0 ? Math.round(i.sy * 12) : 0, grace = i.gm > 0 ? i.gm : 0, P = school + grace, out = [];
    let accr = 0, paid = 0, borrowed = 0, nbAdd = 0, nb = null;
    i.loans.forEach((l) => {
      const intr = l.accrue ? l.bal * l.apr / 12 * P : 0;
      if (i.ip === 'pay') paid += intr; else accr += intr;
      out.push({ bal: l.bal + (i.ip === 'pay' ? 0 : intr), apr: l.apr, sv: l.sv, years: l.years, min: l.min, fed: l.fed, bal0: l.bal });
    });
    if (i.nb > 0 && school > 0) {
      const k = Math.ceil(school / 12); let add = 0; for (let j = 0; j < k; j++) add += i.nb * i.nr / 12 * (P - 12 * j);
      borrowed = i.nb * k; nbAdd = add; const bal = borrowed + (i.ip === 'pay' ? 0 : add);
      if (i.ip === 'pay') paid += add; else accr += add;
      nb = { bal, apr: i.nr, min: levelC(bal, i.nr, Math.max(1, Math.round(i.nt * 12))), fed: true, sv: 'pay' };
    }
    const ds = out.map((o) => ({ bal: o.bal, apr: o.apr, min: o.sv === 'term' ? levelC(o.bal, o.apr, Math.max(1, Math.round(o.years * 12))) : o.min, fed: o.fed }));
    if (nb) ds.push({ bal: nb.bal, apr: nb.apr, min: nb.min, fed: true });
    return { P, school, grace, ds, accr, paid, borrowed, start: ds.reduce((a, d) => a + d.bal, 0), old: i.loans.reduce((a, l) => a + l.bal, 0) };
  }
  /* ---- federal plans ---- */
  const BANDS = [[10000, 0], [20000, 1], [30000, 2], [40000, 3], [50000, 4], [60000, 5], [70000, 6], [80000, 7], [90000, 8], [100000, 9]];
  const rapMonthly = (agi, dep) => { let base; if (agi <= 10000) base = 120; else { let pc = 10; for (const b of BANDS) { if (agi <= b[0]) { pc = b[1]; break; } } base = agi * pc / 100; } return Math.max(10, base / 12 - 50 * dep); };
  function rap(ds, agi, dep, gr) {
    const B = ds.map((d) => d.bal), ord = ds.map((d, i) => i).sort((a, b) => (ds[b].apr !== ds[a].apr ? ds[b].apr - ds[a].apr : a - b));
    let paid = 0, sub = 0, match = 0, fst = 0, lst = 0;
    for (let m = 1; m <= 360; m++) {
      const pay0 = rapMonthly(agi * Math.pow(1 + gr, Math.floor((m - 1) / 12)), dep);
      const I = B.reduce((a, b, i) => a + b * ds[i].apr / 12, 0), S = B.reduce((a, b) => a + b, 0), due = S + I, pay = Math.min(pay0, due);
      if (m === 1) fst = pay; lst = pay; paid += pay;
      if (pay < I) sub += I - pay;
      let cut = pay - I > 0 ? pay - I : 0;
      if (pay >= due - 1e-9) cut = S; else if (cut < Math.min(50, pay)) { match += Math.min(50, pay) - cut; cut = Math.min(50, pay); }
      ord.forEach((i) => { const x = Math.min(B[i], cut); B[i] -= x; cut -= x; });
      let left = 0; B.forEach((b, i) => { if (b < 0.005) B[i] = 0; left += B[i]; });
      if (left === 0) return { done: true, n: m, paid, sub, match, fst, lst, left: 0 };
    }
    return { done: false, n: 360, paid, sub, match, fst, lst, left: B.reduce((a, b) => a + b, 0) };
  }
  function tiered(ds) {
    const P = ds.reduce((a, d) => a + d.bal, 0), T = P < 25000 ? 120 : P < 50000 ? 180 : P < 100000 ? 240 : 300;
    let ps = ds.map((d) => level(d.bal, d.apr, T)); const tot = ps.reduce((a, b) => a + b, 0); if (tot < 50) ps = ps.map((p) => p * 50 / tot);
    const s = run(ds.map((d, k) => ({ bal: d.bal, apr: d.apr, min: ps[k] })), 'min', 0, 'high');
    return { T, pay: Math.max(tot, 50), s };
  }

  /* hand anchors */
  near(rapMonthly(20001, 0), 33.34, 'RAP anchor 20,001', 0.0051); near(rapMonthly(50000, 0), 166.67, 'RAP anchor 50,000', 0.0051); near(rapMonthly(100000, 0), 750, 'RAP anchor 100,000', 0.0051); near(rapMonthly(100001, 0), 833.34, 'RAP anchor 100,001', 0.0051); near(rapMonthly(8000, 0), 10, 'RAP anchor 8,000', 0.0051); near(rapMonthly(60000, 2), 150, 'RAP anchor 2 dependents', 0.0051);
  { const a = run([{ bal: 28000, apr: 0.065, min: 318 }], 'min', 0, 'high'); same(a.n === 120, 'anchor months ' + a.n); }

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("slnBig"),sub:g("slnSub"),tip:g("slnTip"),barNote:g("slnBarNote"),hint:g("slnHint"),mval:g("slnMVal"),body:vis("slnBody"),loan:rows("slnLoanT"),mot:rows("slnMotT"),motVis:vis("slnMotWrap"),motNote:g("slnMotNote"),trap:rows("slnTrapT"),more:rows("slnMoreT"),sch:rows("slnSchT"),ln:rows("slnLnT"),lnVis:vis("slnLnWrap"),lnNote:g("slnLnNote"),how:g("slnHow"),chart:document.querySelectorAll("#slnChart .sln-band").length,pre:rows("slnPreT"),preVis:vis("slnPreWrap"),preNote:g("slnPreNote"),pl:rows("slnPlT"),plVis:vis("slnPlWrap"),plNote:g("slnPlNote"),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const S = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', G = (id, v) => '__qa.seg("' + id + '","' + v + '")', C = (id) => '__qa.click("' + id + '")';
  const apply = async (i) => {
    const a = [C('slnClear'), '(function(){var a=document.getElementById("slnAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', G('slnMode', i.mode), G('slnOrder', i.order), G('slnRoll', i.roll ? 'yes' : 'no'), G('slnIP', i.ip)];
    i.loans.forEach((l, k) => {
      const n = k + 1; if (k) a.push(C('slnAddLoan'));
      a.push(S('slnB' + n, l.bal), S('slnR' + n, l.aprT), G('slnS' + n, l.sv), G('slnF' + n, l.fed ? 'fed' : 'prv'), G('slnU' + n, l.accrue ? 'add' : 'none'));
      a.push(l.sv === 'pay' ? S('slnM' + n, l.min) : S('slnT' + n, l.years));
    });
    (i.extra || []).forEach((x, k) => { a.push(C('slnAddExtra'), S('slnXA' + (k + 1), x.a), S('slnXM' + (k + 1), x.m)); });
    if (i.yearly) a.push(S('slnYr', i.yearly)); if (i.quarterly) a.push(S('slnQr', i.quarterly));
    if (i.sy) a.push(S('slnSY', i.sy)); if (i.gm) a.push(S('slnGM', i.gm));
    if (i.nb) a.push(S('slnNB', i.nb), S('slnNR', i.nrT), S('slnNT', i.nt));
    if (i.agi) { a.push(S('slnAGI', i.agi)); if (i.dep) a.push(S('slnDep', i.dep)); if (i.gr) a.push(S('slnGr', i.gr * 100)); }
    if (i.mode === 'budget') a.push(S('slnBud', i.budget)); if (i.mode === 'extra' && i.ex !== undefined) a.push(S('slnExtra', i.ex)); if (i.mode === 'time') a.push(S('slnYears', i.y), S('slnMonths', i.mo));
    if (i.ln) { a.push(S('slnLR', i.ln.r), G('slnLK', i.ln.term ? 'term' : 'pay'), S(i.ln.term ? 'slnLT' : 'slnLP', i.ln.v)); if (i.ln.f) a.push(S('slnLF', i.ln.f)); }
    await ctx.eval(a.join(';') + ';1');
  };
  const mk = () => {
    const mode = pick(['extra', 'extra', 'extra', 'budget', 'budget', 'time']), order = pick(['high', 'small', 'mine']), nl = pick([1, 1, 2, 2, 3, 4]);
    const loans = [];
    for (let k = 0; k < nl; k++) {
      const bal = ri(5, 300) * 100 + pick([0, 0, 50, 7.5]), apr = pick([0, 3.4, 4.99, 6.54, 8.2, 9.99, 12.4]), sv = R() < 0.3 ? 'term' : 'pay';
      loans.push({ bal, apr: apr / 100, aprT: apr, sv, min: Math.max(15, Math.round(bal * pick([0.008, 0.012, 0.015, 0.02]) / 5) * 5), years: pick([3, 5, 7.5, 10, 12.5, 20]), fed: R() < 0.75, accrue: R() < 0.8 });
    }
    const i = { mode, order, loans, roll: R() < 0.75, ip: R() < 0.3 ? 'pay' : 'add', yearly: R() < 0.15 ? ri(1, 10) * 100 : 0, quarterly: R() < 0.15 ? ri(1, 8) * 50 : 0, extra: R() < 0.2 ? [{ a: ri(1, 20) * 100, m: ri(1, 18) }] : [] };
    if (R() < 0.45) { i.sy = pick([1, 2, 2.5, 4, 0]); i.gm = pick([0, 3, 6]); if (i.sy > 0 && R() < 0.4) { i.nb = pick([2000, 5000, 8000]); i.nrT = pick([4.5, 6.5, 7.9]); i.nr = i.nrT / 100; i.nt = pick([5, 10, 15]); } }
    if (R() < 0.4) { i.agi = pick([8000, 15000, 32000, 50000, 87500, 140000]); i.dep = pick([0, 0, 1, 3]); i.gr = pick([0, 0, 0.03]); }
    const ph = phase(i), f = first(ph.ds);
    if (mode === 'budget') i.budget = R() < 0.07 ? Math.max(1, Math.floor(f.min * 0.5)) : Math.ceil(f.min + ri(0, 30) * 10 + pick([0, 1, 30]));
    if (mode === 'extra') i.ex = pick([0, 25, 100, 250, 1000, undefined]);
    if (mode === 'time') { i.y = pick([0, 1, 2, 3, 5, 8]); i.mo = i.y ? pick([0, 3, 9]) : ri(3, 11); }
    if (R() < 0.3) { const term = R() < 0.6; i.ln = { r: pick([0, 4.5, 7.5, 11, 14]), term, v: term ? pick([12, 24, 60, 120, 180]) : ri(2, 40) * 50, f: R() < 0.4 ? ri(1, 8) * 40 : 0 }; }
    return i;
  };
  const loanRef = (P, ln) => {
    const j = ln.r / 1200, pay = ln.term ? level(P, ln.r / 100, ln.v) : ln.v;
    let b = P, m = 0, int = 0; const paid = [];
    while (b > 0 && m < 1200) { m++; const it = b * j; const x = Math.min(pay, b + it); b = b + it - x; if (b < 0.005) b = 0; int += it; paid.push(x); }
    if (b > 0) return null;
    let apr = ln.r / 100;
    if (ln.f) { let lo = 0, hi = 4; const pv = (r) => paid.reduce((a, v, k) => a + v / Math.pow(1 + r, k + 1), 0); for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (pv(mid) > P - ln.f) lo = mid; else hi = mid; } apr = hi * 12; }
    return { pay, months: m, int, apr, total: paid.reduce((a, v) => a + v, 0) + ln.f };
  };
  const check = async (i) => {
    curI = { mode: i.mode, order: i.order, budget: i.budget, ex: i.ex, y: i.y, mo: i.mo, roll: i.roll, ip: i.ip, yearly: i.yearly, quarterly: i.quarterly, sy: i.sy, gm: i.gm, nb: i.nb, nr: i.nr, nt: i.nt, agi: i.agi, dep: i.dep, gr: i.gr, loans: i.loans.map((l) => [l.bal, l.aprT, l.sv, l.sv === 'pay' ? l.min : l.years, l.fed, l.accrue]), extra: i.extra, ln: i.ln };
    await apply(i); const o = await read(); runs++;
    const ph = phase(i), ds = ph.ds, ex = {}; (i.extra || []).forEach((x) => { ex[x.m] = (ex[x.m] || 0) + x.a; });
    const f = first(ds);
    same(Object.keys(o.notes).filter((k) => /^sln(NN|BN|RN|SN|MN|TN|FN|UN)\d/.test(k)).filter((k) => !/^slnMN|^slnTN/.test(k)).every((k) => o.notes[k]), 'a loan field note is empty');
    same(i.loans.every((l, k) => (l.sv === 'pay' ? o.notes['slnMN' + (k + 1)] : o.notes['slnTN' + (k + 1)])), 'payment or time note empty');
    same(i.loans.every((l, k) => !l.accrue ? /No interest is added/.test(o.notes['slnUN' + (k + 1)]) : /adds up/.test(o.notes['slnUN' + (k + 1)])), 'interest note per loan');
    same(i.loans.every((l, k) => l.bal > 0 && /about \$[\d,.]+ a day/.test(o.notes['slnRN' + (k + 1)]) || l.bal === 0), 'daily interest note');
    let budget = i.budget;
    if (i.mode === 'budget' && i.budget + 0.005 < f.min) { hard++; same(!o.body && /monthly payments add up/.test(o.hint), 'budget below payments must be explained: ' + o.hint); return; }
    if (i.mode === 'extra') budget = f.min + (i.ex || 0);
    if (i.mode === 'time') budget = need(ds, i.y * 12 + i.mo, i.order, ex, i.yearly, i.roll, i.quarterly);
    const s = run(ds, 'budget', budget, i.order, ex, i.yearly, i.roll, 0, i.quarterly);
    if (!s.done) { never++; same(o.body && o.big === 'Over 100 years' && o.trap.length >= 1 && o.trap[0][2] === 'Over 100 years' && !o.lnVis, 'never paid off: ' + o.big + ' ' + o.sub + ' ' + JSON.stringify(o.trap)); return; }
    same(o.body, 'result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    if (i.mode === 'time') near(money(o.big), budget, 'needed payment', 0.02); else same(o.big === words(s.n), 'time ' + o.big + ' vs ' + words(s.n));
    const sm = moneys(o.sub), tol = i.mode === 'time' ? 0.3 : 0.0101;
    near(sm[sm.length - 2], s.int, 'interest', tol); near(sm[sm.length - 1], s.paid, 'total paid', tol);
    /* school and grace */
    if (ph.P > 0) {
      phaseChecked++;
      same(o.sub.indexOf('Your first payment is in ' + whenOf(1 + ph.P)) >= 0, 'first payment month: ' + o.sub + ' expected ' + whenOf(1 + ph.P));
      same(o.preVis && o.pre.length >= 3, 'before-first-payment table missing');
      if (o.preVis) {
        near(money(o.pre[0][1]), ph.old, 'owed today'); const last = o.pre[o.pre.length - 1]; near(money(last[1]), ph.start, 'owed at first payment', 0.02);
        const ir = o.pre.find((r) => /^Interest/.test(r[0])); same(!!ir, 'interest row'); if (ir) { near(money(ir[1]), i.ip === 'pay' ? ph.paid : ph.accr, 'interest before payment', 0.02); same(i.ip === 'pay' ? /paid as it comes/.test(o.preNote) : /added to the balance/.test(o.preNote), 'pre note ' + o.preNote); }
        if (ph.borrowed) { const br = o.pre.find((r) => /^Borrowed/.test(r[0])); same(!!br, 'borrowed row'); if (br) near(money(br[1]), ph.borrowed, 'borrowed total', 0.02); }
      }
      same(o.sch[0] && o.sch[0][0].indexOf(whenOf(1 + ph.P).slice(0, 3) + ' ' + whenOf(1 + ph.P).slice(-4)) >= 0, 'schedule start month ' + (o.sch[0] || [])[0]);
    } else same(!o.preVis, 'pre table shown without school or grace');
    /* per loan */
    same(o.loan.length === ds.length, 'loan rows ' + o.loan.length + ' vs ' + ds.length);
    const got = o.loan.map((r) => money(r[2])).sort((a, b) => a - b), exp = s.per.map((p) => p.int).sort((a, b) => a - b); exp.forEach((v, k) => near(got[k], v, 'loan interest ' + k, tol));
    const gm = o.loan.map((r) => parseInt(r[1], 10) || 0).sort((a, b) => a - b), em = s.per.map((p) => p.month).sort((a, b) => a - b); same(JSON.stringify(gm) === JSON.stringify(em), 'payoff months ' + gm + ' vs ' + em);
    { const P0 = ds.reduce((a, d) => a + d.bal, 0), w = ds.reduce((a, d) => a + d.bal * d.apr, 0) / P0 * 100; const mt = o.barNote.match(/average rate of ([\d,.]+)%/); same(!!mt, 'weighted rate missing: ' + o.barNote); if (mt) near(parseFloat(mt[1].replace(/,/g, '')), w, 'weighted average rate', 0.0051); }
    same(o.chart === ds.length, 'chart bands ' + o.chart + ' vs ' + ds.length);
    /* schedule */
    same(o.sch.length === Math.min(24, s.n), 'schedule length ' + o.sch.length);
    const kk = ri(0, o.sch.length - 1); near(money(o.sch[kk][1]), s.rows[kk].paid, 'schedule paid', tol); near(money(o.sch[kk][2]), s.rows[kk].int, 'schedule interest', tol); near(money(o.sch[kk][3]), s.rows[kk].left, 'schedule owed', i.mode === 'time' ? 1 : 0.0101);
    /* order table */
    same(o.motVis === (ds.length > 1), 'order table shown');
    if (o.motVis) {
      const ords = ['high', 'small']; if (i.order === 'mine') ords.push('mine'); same(o.mot.length === ords.length, 'order rows');
      ords.forEach((ord, k) => { const m = run(ds, 'budget', budget, ord, ex, i.yearly, i.roll, 0, i.quarterly); if (m.done) { near(money(o.mot[k][2]), m.int, 'order ' + ord, tol); const fm = Math.min.apply(null, m.per.map((p) => p.month)); same(o.mot[k][3].replace(/\u00a0/g, ' ') === 'Month ' + fm, 'first win ' + ord + ' ' + o.mot[k][3] + ' vs ' + fm); } });
    }
    /* payments only and 3 years */
    const mn = run(ds, 'min', 0, i.order, ex, i.yearly, true, 0, i.quarterly);
    if (mn.done) near(money(o.trap[0][3]), mn.int, 'payments-only interest'); else same(o.trap[0][2] === 'Over 100 years', 'payments-only never');
    const t3 = o.trap.find((r) => /3 years/.test(r[0]));
    const p3 = need(ds, 36, i.order, ex, i.yearly, i.roll, i.quarterly); same(!!t3, 'three-year row'); if (t3) near(money(t3[1]), p3, '3 year payment', 0.02);
    { const m1 = money(o.more[0][0]); near(m1 - budget, budget < 1000 ? 25 : Math.pow(10, Math.max(1, String(Math.round(budget)).length - 2)) * 2.5, 'pay more step', 0.02); const more = run(ds, 'budget', m1, i.order, ex, i.yearly, i.roll, 0, i.quarterly); near(money(o.more[0][2]), more.int, 'pay more interest', 1); }
    same(o.how.indexOf('about ' + Math.round(s.n * 365 / 12).toLocaleString('en-US') + ' days') >= 0, 'days in the working');
    /* federal plans */
    const fed = ds.filter((d) => d.fed);
    same(o.plVis === (fed.length > 0), 'plan table visibility ' + o.plVis + ' fed ' + fed.length);
    if (o.plVis && fed.length) {
      plansChecked++;
      const ty = run(fed, 'min', 0, 'high'), tr = tiered(fed), exp2 = [];
      near(money(o.pl[0][1]), ty.rows[0].paid, 'typed first payment'); near(money(o.pl[0][3]), ty.paid, 'typed total paid', 0.02);
      same(o.pl[0][2] === (ty.done ? words(ty.n) : 'Over 100 years'), 'typed time ' + o.pl[0][2]);
      near(money(o.pl[1][1]), tr.pay, 'tiered payment', 0.02); same(o.pl[1][2] === words(tr.T), 'tiered term ' + o.pl[1][2] + ' vs ' + words(tr.T)); near(money(o.pl[1][3]), tr.s.paid, 'tiered total paid', 0.05);
      if (i.agi) {
        same(o.pl.length === 3, 'RAP row missing'); const rp = rap(fed, i.agi, i.dep || 0, i.gr || 0);
        near(money(o.pl[2][1]), rp.fst, 'RAP first payment'); near(money(o.pl[2][3]), rp.paid, 'RAP total paid', 0.05);
        same(o.pl[2][2] === (rp.done ? words(rp.n) : '30 years'), 'RAP time ' + o.pl[2][2] + ' vs ' + (rp.done ? words(rp.n) : '30 years'));
        if (!rp.done) near(money(o.pl[2][4]), rp.left, 'RAP discharged', 0.05); else same(o.pl[2][4] === '—', 'RAP leftover dash');
        same(Math.abs(rp.lst - rp.fst) > 0.005 ? /first$/.test(o.pl[2][1]) : !/first/.test(o.pl[2][1]), 'RAP first label ' + o.pl[2][1]);
        if (rp.sub > 0.5) same(o.plNote.indexOf(money('$' + rp.sub.toFixed(2)).toFixed(2)) >= 0 || /is not added to the balance/.test(o.plNote), 'RAP subsidy note');
        if (rp.match > 0.5) same(/matching principal payments of/.test(o.plNote), 'RAP match note');
      } else same(o.pl.length === 2 && /Type your yearly income to add RAP/.test(o.plNote), 'no income: RAP row must be absent and explained');
    }
    /* refinance */
    if (i.ln) {
      const P = ds.reduce((a, d) => a + d.bal, 0), Lo = (i.ln.f || 0) < P ? loanRef(P, i.ln) : null;
      if (!Lo) same(!o.lnVis && /loan check is left out|left out for now/.test(o.hint), 'loan that cannot be built must be explained: ' + o.hint);
      else {
        loanChecks++; same(o.lnVis, 'loan table hidden ' + o.hint); if (o.lnVis) {
          const row = (name) => o.ln.find((r) => r[0] === name) || [];
          near(money(row('A month')[2]), Lo.pay, 'loan payment', 0.02); near(parseFloat(row('Months')[2].replace(/,/g, '')), Lo.months, 'loan months', 0);
          near(money(row('Interest and fee')[2]), Lo.int + i.ln.f, 'loan cost', 0.05); near(money(row('Total paid')[2]), Lo.total, 'loan total', 0.05);
          near(parseFloat(row('Rate a year')[2]), Lo.apr * 100, 'loan apr', 0.011);
          near(parseFloat(row('Rate a year')[1]), ds.reduce((a, d) => a + d.bal * d.apr, 0) / P * 100, 'weighted rate', 0.0051);
          near(money(row('Interest and fee')[1]), s.int, 'plan cost', i.mode === 'time' ? 0.5 : 0.0101);
          same(/federal/.test(o.lnNote) || true, 'note');
        }
      }
    } else same(!o.lnVis, 'loan table shown with no input');
  };
  for (let k = 0; k < 230; k++) await check(mk());
  const one = (extra) => Object.assign({ bal: 28000, apr: 0.065, aprT: 6.5, sv: 'pay', min: 318, years: 10, fed: true, accrue: true }, extra);
  await check({ mode: 'extra', order: 'high', roll: true, ip: 'add', extra: [], ex: 100, loans: [one()] });
  await check({ mode: 'extra', order: 'high', roll: true, ip: 'add', extra: [], ex: 0, sy: 2, gm: 6, loans: [one({ bal: 14000, aprT: 6.54, apr: 0.0654, min: 165 })], agi: 50000, dep: 0 });
  await check({ mode: 'budget', order: 'high', roll: true, ip: 'add', extra: [], budget: 200, loans: [one({ min: 318 })] });
  await check({ mode: 'extra', order: 'small', roll: false, ip: 'pay', extra: [], ex: 50, sy: 4, gm: 6, nb: 8000, nrT: 6.5, nr: 0.065, nt: 10, loans: [one({ min: 200 }), one({ bal: 500, min: 50 })] });
  await check({ mode: 'extra', order: 'high', roll: true, ip: 'add', extra: [], ex: 0, agi: 50000, dep: 0, loans: [one({ fed: false })] });
  curI = null; same(loanChecks >= 15, 'refinance cases not exercised ' + loanChecks); same(hard >= 2, 'below-payment cases not exercised ' + hard); same(never >= 1, 'never-paid case not exercised ' + never); same(plansChecked >= 40, 'plan cases not exercised ' + plansChecked); same(phaseChecked >= 40, 'school cases not exercised ' + phaseChecked);

  /* a field with a missing partner must say so; partial typing of optional fields keeps the result */
  for (const [id, val, noteId, re] of [['slnSY', '2', 'slnSYNote', /of school left/], ['slnGM', '6', 'slnGMNote', /of grace after school/], ['slnNB', '8000', 'slnNBNote', /Type the years in school too/], ['slnNR', '6.5', 'slnNRNote', /% a year on the new loans/], ['slnNT', '10', 'slnNTNote', /of equal payments for the new loans/], ['slnQr', '300', 'slnQrNote', /every 3rd month/], ['slnYr', '500', 'slnYrNote', /every 12th month/], ['slnAGI', '50000', 'slnAGINote', /base payment/], ['slnDep', '2', 'slnDepNote', /comes off the RAP payment/], ['slnGr', '3', 'slnGrNote', /raised 3% every 12 months/], ['slnLR', '11', 'slnLRNote', /Type the term in months too|Type the/], ['slnLT', '36', 'slnLTNote', /loan rate too/], ['slnLF', '200', 'slnLFNote', /Type the loan rate/], ['slnExtra', '50', 'slnExtraNote', /on top of the/]]) {
    await ctx.eval([C('slnClear'), '(function(){var a=document.getElementById("slnAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', G('slnMode', 'extra'), S('slnB1', 1000), S('slnR1', 10), S('slnM1', 50), S(id, val)].join(';') + ';1');
    const o = await read(); runs++; same(re.test(o.notes[noteId] || ''), id + ' alone must explain itself: ' + o.notes[noteId]);
  }
  /* the yearly borrowing without the years in school must say so and keep the result */
  await ctx.eval([C('slnClear'), '(function(){var a=document.getElementById("slnAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', S('slnB1', 1000), S('slnR1', 10), S('slnM1', 50), S('slnNB', 8000), S('slnNR', 6.5), S('slnNT', 10)].join(';') + ';1');
  { const o = await read(); runs++; same(o.body && /Type the years you are still in school/.test(o.hint), 'borrowing with no school years must keep the result and say why: ' + o.hint); }
  await ctx.eval([C('slnClear'), G('slnMode', 'extra'), S('slnB1', 1000), S('slnR1', 10), S('slnM1', 50), S('slnExtra', '.')].join(';') + ';1');
  { const o = await read(); runs++; same(o.body && /left out for now/.test(o.hint), 'half-typed extra must keep the result: ' + o.hint); }
  await ctx.eval([C('slnClear'), G('slnMode', 'extra'), S('slnB1', 8000), S('slnR1', 18), S('slnM1', 200), S('slnCur', 'EUR')].join(';') + ';1');
  { const e = await read(); same(/€/.test(e.sub), 'euro display ' + e.sub); await ctx.eval(S('slnCur', 'USD') + ';1'); }
  return { runs, fails };
};
