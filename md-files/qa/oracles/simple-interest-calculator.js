/* ORACLE for simple-interest-calculator: an INDEPENDENT re-implementation (never CalcThis.siEngine). I = P r t; A = P + I; P = A / (1 + r t) or I / (r t); r = I / (P t); t = I / (P r);
   actual/365, actual/360 and 30/360 bond basis (D1 = min(D1,30); if D1 > 29 then D2 = min(D2,30)); payments cover unpaid interest first, then principal, unpaid interest earns nothing.
   Compared with what the page DISPLAYS over many random runs of the five unknowns, all time units, dates, part payments, a second offer and the compound line.
   Anchors typed by hand: calculator.net 20,000 at 3% 10y = 26,000; CalculatorSoup 10,000 at 3.875% 5y = 11,937.50; Inch 8,000 at 3% 10y = 10,400; Wikipedia 2,500 at 12.99% 1 month = 27.06. */
module.exports = async function (ctx) {
  let seed = 20261207; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag) => { cmp++; if (!(Math.abs(got - exp) <= Math.max(0.0051, Math.abs(exp) * 1e-9))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const same = (cond, m) => { cmp++; if (!cond) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const numT = (t) => parseFloat(String(t).replace(/,/g, ''));
  const iso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return { y: +m[1], m: +m[2], d: +m[3], n: Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 }; };
  const count = (a, b, basis) => { const x = iso(a), y = iso(b); if (basis !== 'b360') return y.n - x.n; const d1 = Math.min(x.d, 30); let d2 = y.d; if (d1 > 29) d2 = Math.min(d2, 30); return 360 * (y.y - x.y) + 30 * (y.m - x.m) + (d2 - d1); };
  const YL = { a365: 365, a360: 360, b360: 360 };
  const frac = (a, b, basis) => count(a, b, basis) / YL[basis];
  const PY = { years: 1, months: 12, weeks: 52, quarters: 4, d365: 365, d360: 360 };
  const NC = { annual: 1, semi: 2, quarterly: 4, monthly: 12, daily: 365 };
  const stmt = (P, r, d1, d2, ev, basis) => {
    let pri = P, un = 0, cur = d1, tot = 0, paid = 0, added = 0; const rows = [];
    const list = ev.map((e, i) => [e, i]).sort((a, b) => (iso(a[0].d).n - iso(b[0].d).n) || (a[1] - b[1])).map((q) => q[0]).concat([{ d: d2, a: 0, k: 'end' }]);
    for (const e of list) {
      const it = pri * r * frac(cur, e.d, basis); un += it; tot += it;
      if (e.k === 'pay') { let a = e.a; const x = Math.min(a, un); un -= x; a -= x; pri -= Math.min(a, pri); paid += e.a; }
      else if (e.k === 'add') { pri += e.a; added += e.a; }
      if (pri < 1e-9) pri = 0; if (un < 1e-9) un = 0;
      rows.push({ it, owed: pri + un, days: count(cur, e.d, basis) }); cur = e.d;
    }
    return { rows, tot, paid, added, owed: pri + un, pri };
  };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("siLab"),big:g("siBig"),sub:g("siSub"),tip:g("siTip"),body:vis("siBody"),hint:g("siHint"),mval:g("siMVal"),num:rows("siNumT"),bas:rows("siBasisT"),stm:rows("siStmtT"),cmp:rows("siCmpT"),sch:rows("siSchT"),basVis:vis("siBasisWrap"),stmVis:vis("siStmtWrap"),cmpVis:vis("siCmpWrap"),schVis:vis("siSchWrap"),strip:[].map.call(document.querySelectorAll("#siStrip .si-row b"),function(b){return b.textContent}),key:g("siChartKey"),keys:[].map.call(document.querySelectorAll("#siChart .si-key span"),function(s){return s.textContent}),svg:document.querySelectorAll("#siChart svg").length,how:document.querySelectorAll("#siHow li").length,notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sclick = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("siAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const apply = async (i) => {
    const a = [sclick('siClear'), openA, sset('siFind', i.f || 'total'), sseg('siRU', i.ru || 'year'), sset('siTU', i.tu || 'years'), sseg('siBasis', i.basis || 'a365'), sset('siComp', i.comp || 'annual')];
    if (i.know) a.push(sseg('siKnow', i.know));
    [['P', 'siP'], ['A', 'siAmt'], ['R', 'siRate'], ['T', 'siT'], ['Tm', 'siTm'], ['d1', 'siD1'], ['d2', 'siD2'], ['br', 'siBR'], ['bt', 'siBT']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    (i.pays || []).forEach((p, k) => { const n = k + 1; a.push(sclick('siAddPay')); if (p.k === 'add') a.push(sseg('siPK' + n, 'add')); if (p.d !== undefined) a.push(sset('siPD' + n, p.d)); if (p.a !== undefined) a.push(sset('siPA' + n, p.a)); });
    await js(a);
  };

  const expect = (i) => {
    const f = i.f || 'total', tu = i.tu || 'years', know = i.know || 'total', basis = i.basis || 'a365';
    const useDates = f !== 'time' && i.d1 !== undefined && i.d2 !== undefined && count(i.d1, i.d2, 'a365') > 0 && count(i.d1, i.d2, basis) > 0 && frac(i.d1, i.d2, basis) <= 100;
    const need = [];
    if (f !== 'principal') need.push(i.P); if (f === 'principal' || f === 'rate' || f === 'time') need.push(i.A); if (f !== 'rate') need.push(i.R);
    if (f !== 'time' && !useDates) need.push(tu === 'ym' ? (i.T === undefined && i.Tm === undefined ? undefined : 1) : i.T);
    if (need.some((x) => x === undefined)) return { err: 'few' };
    let r = f === 'rate' ? null : (i.ru === 'month' ? i.R * 12 : i.R) / 100, t = null;
    if (f !== 'time') { t = useDates ? frac(i.d1, i.d2, basis) : tu === 'ym' ? (i.T || 0) + (i.Tm || 0) / 12 : i.T / PY[tu]; if (!(t > 0) || t > 100) return { err: 't' }; }
    let P = i.P, I;
    if (f === 'total' || f === 'interest') { if (!(P > 0)) return { err: 'P0' }; I = P * r * t; }
    else if (f === 'principal') { if (!(i.A > 0)) return { err: 'A0' }; if (know === 'total') { P = i.A / (1 + r * t); I = i.A - P; } else { if (!(r > 0)) return { err: 'r0' }; P = i.A / (r * t); I = i.A; } }
    else {
      if (!(P > 0)) return { err: 'P0' }; I = know === 'total' ? i.A - P : i.A; if (know === 'total' && I < 0) return { err: 'neg' };
      if (f === 'rate') { r = I / (P * t); if (!(r <= 1e4)) return { err: 'rbig' }; }
      else { if (!(I > 0)) return { err: 'none' }; if (!(r > 0)) return { err: 'r0' }; t = I / (P * r); if (!(t <= 1000)) return { err: 'long' }; }
    }
    if (!(P < 1e15 && P + I < 1e15)) return { err: 'huge' };
    const ev = useDates && (f === 'total' || f === 'interest') ? (i.pays || []).filter((p) => p.d !== undefined && p.a > 0 && iso(p.d).n >= iso(i.d1).n && iso(p.d).n <= iso(i.d2).n) : [];
    return { f, tu, know, basis, useDates, P, I, A: P + I, r, t, st: ev.length ? stmt(P, r, i.d1, i.d2, ev, basis) : null, ev };
  };

  const check = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++; const e = expect(i);
    if (e.err) { same(!o.body, tag + ' result shown for ' + e.err); same(/Type|Fix|Finish|must|zero|smaller|takes|needs|above|no interest/.test(o.sub + ' ' + o.hint), tag + ' no explanation ' + e.err + ': ' + o.sub); return; }
    same(o.body, tag + ' result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    const s = e.st, f = e.f;
    if (s) near(money(o.big), f === 'interest' ? s.tot : s.owed, tag + ' headline (statement)');
    else if (f === 'total') near(money(o.big), e.A, tag + ' total');
    else if (f === 'interest') near(money(o.big), e.I, tag + ' interest');
    else if (f === 'principal') near(money(o.big), e.P, tag + ' principal');
    else if (f === 'rate') { const m = o.big.replace(/,/g, '').match(/^([\d.]+)% a (year|month)$/); same(!!m && m[2] === (i.ru || 'year'), tag + ' rate form ' + o.big); if (m) near(parseFloat(m[1]), e.r * 100 / (i.ru === 'month' ? 12 : 1), tag + ' rate'); }
    else { const y = +(o.big.match(/(\d[\d,]*) years?/) || [0, '0'])[1].replace(/,/g, ''), mo = +(o.big.match(/(\d+) months?/) || [0, 0])[1], d = +(o.big.match(/(\d+) days?/) || [0, 0])[1]; same(Math.abs(y + mo / 12 + d / 365 - e.t) <= 2 / 365, tag + ' time ' + o.big + ' vs ' + e.t); const m = o.sub.replace(/,/g, '').match(/^([\d.]+) years/); same(!!m && Math.abs(parseFloat(m[1]) - e.t) <= 0.0051, tag + ' time in years ' + o.sub); }
    same(o.big.length <= 13 ? o.mval === o.big : o.mval.length > 0 && o.mval.length <= 13, tag + ' sticky bar ' + o.mval + ' vs ' + o.big);
    same(o.svg === 1, tag + ' chart'); same(o.how >= 2, tag + ' steps');
    /* strip */
    const Y = e.useDates || (f === 'time' && i.d1 !== undefined) ? YL[e.basis] : e.tu === 'd360' ? 360 : 365, yearly = (s ? s.pri : e.P) * e.r;
    same(o.strip.length === 4, tag + ' strip bars'); if (o.strip.length === 4) [yearly / Y, yearly / Y * 7, yearly / 12, yearly].forEach((v, k) => near(money(o.strip[k]), v, tag + ' strip ' + k));
    const cell = (lab) => { const row = o.num.find((x) => x[0] === lab); return row ? row[1] : ''; };
    same(o.stmVis === !!s, tag + ' statement visibility'); same(o.schVis === !s, tag + ' schedule visibility');
    if (s) {
      near(money(cell('Interest charged')), s.tot, tag + ' interest charged'); near(money(cell('Total still owed')), s.owed, tag + ' still owed'); near(money(cell('Paid back')), s.paid, tag + ' paid'); near(money(cell('Extra lent')), s.added, tag + ' lent');
      same(o.stm.length === s.rows.length + 2, tag + ' statement rows ' + o.stm.length + ' vs ' + (s.rows.length + 2));
      if (o.stm.length === s.rows.length + 2) s.rows.forEach((row, k) => { const x = o.stm[k + 2]; const dm = x[0].replace(/,/g, '').match(/· (\d+) days?$/); same(!!dm && +dm[1] === row.days, tag + ' stmt days ' + k + ' ' + x[0]); near(money(x[1]), row.it, tag + ' stmt interest ' + k); near(money(x[2]), row.owed, tag + ' stmt owed ' + k); });
    } else {
      near(money(cell('Principal')), e.P, tag + ' principal row'); near(money(cell('Interest')), e.I, tag + ' interest row'); near(money(cell('Total amount')), e.A, tag + ' total row');
      const last = o.sch[o.sch.length - 1]; near(money(last[2]), e.I, tag + ' schedule total interest'); near(money(last[3]), e.A, tag + ' schedule balance');
      const comp = e.P * Math.pow(1 + e.r / NC[i.comp || 'annual'], NC[i.comp || 'annual'] * e.t);
      if (comp < 1e15) { const ck = o.keys.find((x) => /^Compound/.test(x)); same(!!ck, tag + ' compound key'); if (ck) near(money(ck), comp, tag + ' compound end'); const sk = o.keys.find((x) => /^Simple/.test(x)); if (sk) near(money(sk), e.A, tag + ' simple end'); const gap = comp - e.A; if (Math.abs(gap) >= 0.005) near(money(o.key.replace(/^[^$]*/, '')), Math.abs(gap), tag + ' gap'); }
    }
    same(o.basVis === e.useDates, tag + ' basis table visibility');
    if (e.useDates) ['a365', 'a360', 'b360'].forEach((b, k) => {
      const row = o.bas[k + 1]; near(numT(row[1]), count(i.d1, i.d2, b), tag + ' days ' + b); const tb = frac(i.d1, i.d2, b); if (!(tb > 0)) return;
      if (s) { const x = stmt(e.P, e.r, i.d1, i.d2, e.ev, b); near(money(row[2]), f === 'interest' ? x.tot : x.owed, tag + ' basis stmt ' + b); }
      else if (f === 'total') near(money(row[2]), e.P + e.P * e.r * tb, tag + ' basis total ' + b);
      else if (f === 'interest') near(money(row[2]), e.P * e.r * tb, tag + ' basis interest ' + b);
      else if (f === 'principal') near(money(row[2]), e.know === 'total' ? i.A / (1 + e.r * tb) : i.A / (e.r * tb), tag + ' basis principal ' + b);
      else near(numT(row[2]), e.I / (e.P * tb) * 100, tag + ' basis rate ' + b);
    });
    const tb2 = i.bt > 0 ? i.bt / (e.tu === 'ym' ? 1 : PY[e.tu]) : e.t, r2 = i.br !== undefined ? (i.ru === 'month' ? i.br * 12 : i.br) / 100 : e.r;
    const cmpOn = !s && (f === 'total' || f === 'interest') && (i.br !== undefined || i.bt > 0) && tb2 <= 100;
    same(o.cmpVis === cmpOn, tag + ' compare visibility ' + o.cmpVis);
    if (cmpOn) { near(money(o.cmp[3][1]), e.I, tag + ' offer A interest'); near(money(o.cmp[3][2]), e.P * r2 * tb2, tag + ' offer B interest'); near(money(o.cmp[4][2]), e.P + e.P * r2 * tb2, tag + ' offer B total'); }
    [['P', 'siPNote'], ['R', 'siRateNote']].forEach((q) => { if (i[q[0]] !== undefined && !(q[0] === 'P' && f === 'principal') && !(q[0] === 'R' && f === 'rate')) same(!!o.notes[q[1]], tag + ' silent ' + q[1]); });
    if (i.br !== undefined) same(!!o.notes.siBRNote, tag + ' silent offer B rate');
  };

  const money2 = (a, b) => Math.round((a + R() * (b - a)) * 100) / 100;
  const date = (y0, y1) => ri(y0, y1) + '-' + String(ri(1, 12)).padStart(2, '0') + '-' + String(pick([1, 5, 15, 28, 28])).padStart(2, '0');
  const gen = () => {
    const f = pick(['total', 'total', 'total', 'interest', 'principal', 'rate', 'time']), i = { f };
    i.ru = pick(['year', 'year', 'month']); i.tu = pick(['years', 'years', 'months', 'ym', 'quarters', 'weeks', 'd365', 'd360']);
    i.P = pick([money2(10, 5000), money2(1000, 3e6), 5000, 10000]); i.R = i.ru === 'month' ? pick([0, 0.5, 1.5, 3]) : pick([0, 0.5, 3.875, 6, 12.99, 36]);
    i.T = { years: pick([0.25, 1, 3, 5, 10, 30]), months: pick([1, 3, 18, 60]), ym: pick([0, 1, 4]), quarters: pick([1, 6, 20]), weeks: pick([1, 13, 104]), d365: pick([1, 20, 90, 400]), d360: pick([1, 30, 180]) }[i.tu];
    if (i.tu === 'ym') i.Tm = pick([0, 1, 6, 11, 30]);
    if (f === 'principal' || f === 'rate' || f === 'time') { i.know = pick(['total', 'interest']); i.A = i.know === 'total' ? Math.round(i.P * pick([0.5, 1.1, 1.5, 2]) * 100) / 100 : money2(1, 5000); }
    if (f === 'principal') delete i.P; if (f === 'rate') delete i.R; if (f === 'time') { delete i.T; delete i.Tm; }
    if (R() < 0.3) { i.basis = pick(['a365', 'a360', 'b360']); i.d1 = date(2020, 2026); i.d2 = date(2027, 2033); if (f === 'time') delete i.d2; }
    if (f !== 'time' && (f === 'total' || f === 'interest') && R() < 0.25) { i.br = pick([0, 2, 7, 20]); if (R() < 0.5) i.bt = pick([1, 2, 8]); }
    if (R() < 0.25) i.comp = pick(['semi', 'quarterly', 'monthly', 'daily']);
    return i;
  };
  const genPays = () => {
    const i = { f: pick(['total', 'interest']), P: pick([1000, 10000, 25000.5]), R: pick([5, 8, 18]), basis: pick(['a365', 'a360', 'b360']), d1: '2026-01-01', d2: pick(['2026-07-01', '2027-12-31', '2029-03-15']) };
    i.pays = []; const n = ri(1, 4); for (let k = 0; k < n; k++) i.pays.push({ d: pick(['2026-02-15', '2026-04-01', '2026-06-30', '2026-01-01', '2027-05-05', '2025-12-01']), a: pick([100, 1000, 3000, 30000]), k: pick(['pay', 'pay', 'pay', 'add']) });
    return i;
  };

  await ctx.fill();
  await check({ f: 'total', P: 20000, R: 3, T: 10 }, 'anchor calculator.net'); near(money((await read()).big), 26000, 'anchor 26,000');
  await check({ f: 'total', P: 10000, R: 3.875, T: 5 }, 'anchor soup'); near(money((await read()).big), 11937.5, 'anchor 11,937.50');
  await check({ f: 'total', P: 8000, R: 3, T: 10 }, 'anchor inch'); near(money((await read()).big), 10400, 'anchor 10,400');
  await check({ f: 'interest', P: 2500, R: 12.99, T: 1, tu: 'months' }, 'anchor wiki'); near(money((await read()).big), 27.06, 'anchor 27.06');
  await check({ f: 'interest', P: 2500, R: 12.99, T: 3, tu: 'months' }, 'anchor wiki 3'); near(money((await read()).big), 81.19, 'anchor 81.19');
  for (let k = 0; k < 170; k++) await check(gen(), 'run#' + k);
  for (let k = 0; k < 60; k++) await check(genPays(), 'pay#' + k);

  const bads = [
    [{ P: 0, R: 5, T: 2 }, /above zero/], [{ P: 'abc', R: 5, T: 2 }, /plain number/], [{ P: 100, R: -2, T: 2 }, /negative/], [{ P: 100, R: 5, T: 0 }, /above zero/],
    [{ P: 100, R: 5, T: 500 }, /no more than 100 years/], [{ f: 'rate', P: 100, A: 50, T: 2 }, /smaller than the principal/], [{ f: 'time', P: 100, A: 200, R: 0 }, /never/], [{ f: 'principal', know: 'interest', A: 100, R: 0, T: 2 }, /cannot be found/]
  ];
  for (const b of bads) { curI = b[0]; await apply(b[0]); const o = await read(); runs++; same(!o.body, 'hostile result shown'); same(b[1].test(o.sub + ' ' + o.hint), 'hostile explanation: ' + o.sub + ' / ' + o.hint); }
  const silent = async (i, id, re, tag) => { curI = i; await apply(i); const o = await read(); runs++; same(re.test(o.notes[id] || ''), tag + ': [' + (o.notes[id] || '') + ']'); };
  await silent({ d1: '2026-01-01' }, 'siD1Note', /end date too/, 'start date alone');
  await silent({ d2: '2026-07-01' }, 'siD2Note', /start date too/, 'end date alone');
  await silent({ br: 7 }, 'siBRNote', /Offer B rate/, 'offer B rate alone');
  await silent({ bt: 7 }, 'siBTNote', /Offer B time/, 'offer B time alone');
  await silent({ pays: [{ a: 100 }] }, 'siPN1', /type its date/, 'payment without date');
  await silent({ pays: [{ d: '2026-04-01' }] }, 'siPN1', /amount too/, 'payment without amount');
  await silent({ pays: [{ d: '2026-04-01', a: 100 }] }, 'siPN1', /type the start date and the end date/, 'payment without the loan dates');
  await silent({ d1: '2026-01-01', d2: '2026-07-01', P: 100, R: 5, pays: [{ d: '2030-04-01', a: 100 }] }, 'siPN1', /outside the dates/, 'payment outside');
  curI = null; await apply({ P: 100, R: 5, T: 2, d1: '2026-07-01', d2: '2026-01-01' }); { const o = await read(); runs++; same(o.body && /after the start date/.test(o.hint), 'reversed dates keep the result and explain: ' + o.hint); }
  await ctx.fill();
  return { runs, fails };
};
