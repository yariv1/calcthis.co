/* ORACLE for credit-card-payoff-calculator: an INDEPENDENT month-by-month re-implementation (never CalcThis.cardEngine).
   interest = balance x rate / 12; new charges added; every card gets its minimum, spare money goes to one card at a time; a balance under half a cent is zero.
   Anchors typed by hand: calculator.net 8,000/18%/200 = 62 months; 24 months = 399.39 and 1,585.43 interest; its three-card example = 38 months and 18,971.20 total;
   Amex agreement example: 2,900 balance, 29.57 interest -> 58.27 minimum. */
module.exports = async function (ctx) {
  let seed = 20261208; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, curI = null, relaxed = 0, never = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const same = (c, m) => { if (!c) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const moneys = (t) => (String(t).replace(/,/g, '').match(/\$\d+(?:\.\d+)?/g) || []).map((x) => parseFloat(x.slice(1)));
  const words = (n) => { const y = Math.floor(n / 12), m = n % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !y) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
  const FL = {
    int1: (o, I) => Math.max(25, I + (o - I) / 100), p2: (o) => Math.max(20, o / 50), p3: (o) => Math.max(25, o * 3 / 100), p4: (o) => Math.max(25, o / 25), p5: (o) => Math.max(25, o / 20),
    chase: (o, I) => Math.max(40, o / 100 + I), citid: (o, I) => Math.max(41, Math.round(o / 100) + I), citis: (o, I) => Math.max(20, Math.round(o / 100) + I), amex: (o, I) => Math.max(I + (o - I) / 100, o / 50, 40)
  };
  const rate = (c, m) => (m <= c.pm ? c.pr : c.apr);
  const minOf = (c, o, I) => Math.min(o, c.form === 'type' ? (c.amt === undefined ? FL.int1(o, I) : c.amt) : FL[c.form](o, I));
  function run(cards, mode, budget, order, ex, max) {
    const B = cards.map((c) => c.bal), per = cards.map(() => ({ int: 0, paid: 0, month: 0 })), rows = []; let ti = 0, tp = 0, short = false;
    for (let m = 1; m <= (max || 1200); m++) {
      const it = cards.map((c, i) => B[i] * rate(c, m) / 12), owe = cards.map((c, i) => B[i] + it[i] + c.spend), mn = cards.map((c, i) => (owe[i] > 0 ? minOf(c, owe[i], it[i]) : 0));
      const sum = mn.reduce((a, b) => a + b, 0); let pot = (mode === 'min' ? sum : budget) + ((ex || {})[m] || 0);
      if (mode !== 'min' && sum > pot + 0.005) short = true;
      const seq = cards.map((c, i) => i);
      if (order === 'small') seq.sort((a, b) => (cards[a].bal !== cards[b].bal ? cards[a].bal - cards[b].bal : cards[a].apr !== cards[b].apr ? cards[b].apr - cards[a].apr : a - b));
      else if (order === 'high') seq.sort((a, b) => (rate(cards[a], m) !== rate(cards[b], m) ? rate(cards[b], m) - rate(cards[a], m) : cards[a].bal !== cards[b].bal ? cards[a].bal - cards[b].bal : a - b));
      const pay = cards.map(() => 0);
      seq.forEach((i) => { const x = Math.min(mn[i], Math.max(pot, 0)); pay[i] = x; pot -= x; });
      seq.forEach((i) => { const x = Math.min(owe[i] - pay[i], Math.max(pot, 0)); if (x > 0) { pay[i] += x; pot -= x; } });
      let left = 0, mp = 0, mi = 0;
      cards.forEach((c, i) => { let r = owe[i] - pay[i]; if (r < 0.005) r = 0; B[i] = r; left += r; mp += pay[i]; mi += it[i]; per[i].int += it[i]; per[i].paid += pay[i]; if (r === 0) { if (!per[i].month) per[i].month = m; } else per[i].month = 0; });
      ti += mi; tp += mp; rows.push({ paid: mp, int: mi, left });
      if (left === 0) return { done: true, n: m, int: ti, paid: tp, per, rows, short };
      if (!(left < 1e13)) break;
    }
    return { done: false, int: ti, paid: tp, per, rows, short };
  }
  const need = (cards, N, order, ex) => {
    const ok = (b) => { const s = run(cards, 'budget', b, order, ex, N); return s.done && !s.short; };
    let lo = 0, hi = 100 + cards.reduce((a, c) => a + c.bal * 1.3 + c.spend + (c.amt || 0), 0); for (let i = 0; i < 40 && !ok(hi); i++) hi *= 2;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; } return hi;
  };
  const first = (cards) => cards.reduce((a, c) => { const I = c.bal * rate(c, 1) / 12, o = c.bal + I + c.spend; return { min: a.min + (o > 0 ? minOf(c, o, I) : 0), int: a.int + I }; }, { min: 0, int: 0 });

  /* hand anchors */
  const plain = (bal, apr, amt) => ({ bal, apr: apr / 100, form: 'type', amt, pr: 0, pm: 0, spend: 0 });
  { const a = run([plain(8000, 18, 0)], 'budget', 200, 'high'); same(a.n === 62, 'anchor 62 months ' + a.n); const p = need([plain(8000, 18, 0)], 24, 'high'); near(p, 399.39, 'anchor payment'); near(run([plain(8000, 18, 0)], 'budget', p, 'high').int, 1585.43, 'anchor interest');
    const t = run([plain(4600, 18.99, 100), plain(3900, 19.99, 90), plain(6000, 15.99, 120)], 'budget', 500, 'high'); same(t.n === 38, 'anchor 38'); near(t.paid, 18971.20, 'anchor total'); near(FL.amex(2900, 29.57), 58.27, 'amex example'); }

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("cdBig"),sub:g("cdSub"),tip:g("cdTip"),hint:g("cdHint"),mval:g("cdMVal"),body:vis("cdBody"),card:rows("cdCardT"),meth:rows("cdMethT"),methVis:vis("cdMethWrap"),trap:rows("cdTrapT"),more:rows("cdMoreT"),sch:rows("cdSchT"),tr:rows("cdTrT"),trVis:vis("cdTrWrap"),trNote:g("cdTrNote"),ln:rows("cdLnT"),lnVis:vis("cdLnWrap"),lnNote:g("cdLnNote"),how:g("cdHow"),roads:[].map.call(document.querySelectorAll("#cdRoad .cd-road"),function(r){return r.getAttribute("data-end")}),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const S = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', G = (id, v) => '__qa.seg("' + id + '","' + v + '")', C = (id) => '__qa.click("' + id + '")';
  const apply = async (i) => {
    const a = [C('cdClear'), '(function(){var a=document.getElementById("cdAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', G('cdMode', i.mode), G('cdOrder', i.order)];
    i.cards.forEach((c, k) => { const n = k + 1; if (k) a.push(C('cdAddCard')); a.push(S('cdB' + n, c.balT), S('cdR' + n, c.aprT), S('cdF' + n, c.form)); if (c.amt !== undefined && c.form === 'type') a.push(S('cdM' + n, c.amt)); if (c.pm) a.push(S('cdPR' + n, Math.round(c.pr * 10000) / 100), S('cdPM' + n, c.pm)); if (c.spend) a.push(S('cdS' + n, c.spend)); });
    (i.extra || []).forEach((x, k) => { a.push(C('cdAddExtra'), S('cdXA' + (k + 1), x.a), S('cdXM' + (k + 1), x.m)); });
    if (i.mode === 'budget') a.push(S('cdBud', i.budget)); if (i.mode === 'time') a.push(S('cdYears', i.y), S('cdMonths', i.mo));
    if (i.tr) a.push(S('cdTR', i.tr.r), S('cdTM', i.tr.m), S('cdTF', i.tr.f), S('cdTA', i.tr.a === undefined ? '' : i.tr.a), S('cdTAf', i.tr.af === undefined ? '' : i.tr.af));
    if (i.ln) { a.push(S('cdLR', i.ln.r), G('cdLK', i.ln.term ? 'term' : 'pay'), S(i.ln.term ? 'cdLT' : 'cdLP', i.ln.v)); if (i.ln.f) a.push(S('cdLF', i.ln.f)); }
    await ctx.eval(a.join(';') + ';1');
  };
  const mk = () => {
    const mode = pick(['budget', 'budget', 'budget', 'time', 'min']), order = pick(['high', 'small', 'mine']), nc = pick([1, 1, 2, 3, 4]);
    const cards = [];
    for (let k = 0; k < nc; k++) {
      const bal = ri(3, 150) * 100 + pick([0, 0, 50, 7.5]), apr = pick([0, 6.9, 12, 18, 21.49, 24.99, 29.99]);
      const form = pick(['type', 'type', 'int1', 'p2', 'p3', 'p4', 'p5', 'chase', 'citid', 'citis', 'amex']);
      const c = { bal, apr: apr / 100, balT: bal, aprT: apr, form, amt: form === 'type' && R() < 0.5 ? ri(1, 8) * 25 : undefined, pr: 0, pm: 0, spend: 0 };
      if (R() < 0.2) { c.pr = pick([0, 3.9]) / 100; c.pm = ri(1, 24); }
      if (R() < 0.12) c.spend = ri(1, 6) * 20;
      cards.push(c);
    }
    const i = { mode, order, cards, extra: R() < 0.2 ? [{ a: ri(1, 20) * 100, m: ri(1, 18) }] : [] };
    const f = first(cards);
    if (mode === 'budget') i.budget = R() < 0.07 ? Math.max(1, Math.floor(f.min * 0.5)) : Math.ceil(f.min + ri(0, 40) * 20 + pick([0, 1, 30]));
    if (mode === 'time') { i.y = pick([0, 1, 2, 3, 5]); i.mo = i.y ? pick([0, 3, 9]) : ri(3, 11); }
    if (R() < 0.25 && mode !== 'min') i.tr = { r: pick([0, 2.9]), m: ri(6, 21), f: pick([0, 3, 5]), a: R() < 0.5 ? ri(1, 40) * 100 : undefined, af: R() < 0.5 ? pick([15, 26]) : undefined };
    if (R() < 0.3) { const term = R() < 0.6; i.ln = { r: pick([0, 7.5, 11, 14, 26]), term, v: term ? pick([12, 24, 36, 60, 84]) : ri(2, 40) * 50, f: R() < 0.4 ? ri(1, 8) * 40 : 0 }; }
    return i;
  };
  /* consolidation loan, re-worked here: annuity payment, month-by-month run, APR by bisection on the monthly rate */
  const loan = (P, ln) => {
    const j = ln.r / 1200, pay = ln.term ? (j ? P * j / (1 - Math.pow(1 + j, -ln.v)) : P / ln.v) : ln.v;
    let b = P, m = 0, int = 0; const paid = [];
    while (b > 0 && m < 1200) { m++; const it = b * j; let x = Math.min(pay, b + it); b = b + it - x; if (b < 0.005) b = 0; int += it; paid.push(x); }
    if (b > 0) return null;
    let apr = ln.r / 100;
    if (ln.f) { let lo = 0, hi = 4; const pv = (r) => paid.reduce((a, v, k) => a + v / Math.pow(1 + r, k + 1), 0); for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (pv(mid) > P - ln.f) lo = mid; else hi = mid; } apr = hi * 12; }
    return { pay, months: m, int, apr, total: paid.reduce((a, v) => a + v, 0) + ln.f };
  };
  let loans = 0;
  const check = async (i) => {
    curI = { mode: i.mode, order: i.order, budget: i.budget, y: i.y, mo: i.mo, cards: i.cards.map((c) => [c.balT, c.aprT, c.form, c.amt, c.pm, c.spend]), extra: i.extra, tr: i.tr };
    await apply(i); const o = await read(); runs++;
    const ex = {}; (i.extra || []).forEach((x) => { ex[x.m] = (ex[x.m] || 0) + x.a; });
    const f = first(i.cards);
    same(Object.keys(o.notes).filter((k) => /^cd(NN|BN|RN|MN)\d/.test(k)).every((k) => o.notes[k]), 'a card field note is empty');
    same(i.cards.every((c, k) => !c.pm || (o.notes['cdPRN' + (k + 1)].indexOf(c.pm + ' month') >= 0 && o.notes['cdPMN' + (k + 1)].indexOf('month ' + (c.pm + 1)) >= 0)), 'promo notes');
    same(i.cards.every((c, k) => !c.spend || o.notes['cdSN' + (k + 1)].indexOf('added to this card') >= 0), 'spend note');
    let cards = i.cards;
    if (i.mode === 'budget' && i.budget + 0.005 < f.min) {
      /* optional boxes that push the minimums above the payment are left out, with a hint; otherwise it is an error */
      const copy = (fn) => i.cards.map((c) => { const x = Object.assign({}, c); fn(x); return x; }), fits = (cs) => i.budget + 0.005 >= first(cs).min;
      const noTyped = copy((x) => { x.amt = undefined; }), noSpend = copy((x) => { x.amt = undefined; x.spend = 0; }), noPromo = copy((x) => { x.pm = 0; });
      let alt = null, re = null;
      if (i.cards.some((c) => c.amt !== undefined) && fits(noTyped)) { alt = noTyped; re = /minimum you typed is left out/; }
      else if (i.cards.some((c) => c.spend > 0) && fits(noSpend)) { alt = noSpend; re = /New spending and typed minimums are left out/; }
      else if (i.cards.some((c) => c.pm > 0) && fits(noPromo)) { alt = noPromo; re = /promo rate is left out/; }
      if (!alt) { same(!o.body && /add up to/.test(o.hint), 'budget below minimums must be explained: ' + o.hint); return; }
      same(re.test(o.hint), 'left-out box must be named: ' + o.hint); cards = alt; relaxed++;
    }
    i = Object.assign({}, i, { cards });
    let budget = i.budget;
    if (i.mode === 'time') budget = need(i.cards, i.y * 12 + i.mo, i.order, ex);
    const s = run(i.cards, i.mode === 'min' ? 'min' : 'budget', budget, i.order, ex);
    if (!s.done) { never++; same(o.body && o.big === 'Over 100 years' && o.trap.length >= 1 && o.trap[0][2] === 'Over 100 years' && !o.trVis, 'never paid off: ' + o.big + ' ' + o.sub + ' ' + JSON.stringify(o.trap)); return; }
    same(o.body, 'result hidden: ' + o.sub + ' / ' + o.hint); if (!o.body) return;
    if (i.mode === 'time') near(money(o.big), budget, 'needed payment', 0.02); else same(o.big === words(s.n), 'time ' + o.big + ' vs ' + words(s.n));
    const sm = moneys(o.sub), tol = i.mode === 'time' ? 0.3 : 0.0101;
    near(sm[sm.length - 2], s.int, 'interest', tol); near(sm[sm.length - 1], s.paid, 'total paid', tol);
    /* per card */
    same(o.card.length === i.cards.length, 'card rows');
    const got = o.card.map((r) => money(r[2])).sort((a, b) => a - b), exp = s.per.map((p) => p.int).sort((a, b) => a - b); exp.forEach((v, k) => near(got[k], v, 'card interest ' + k, tol));
    same(JSON.stringify(o.roads.map(Number)) === JSON.stringify(s.per.map((p) => p.month)), 'road map months ' + o.roads + ' vs ' + s.per.map((p) => p.month));
    /* schedule */
    same(o.sch.length === Math.min(24, s.n), 'schedule length ' + o.sch.length);
    const kk = ri(0, o.sch.length - 1); near(money(o.sch[kk][1]), s.rows[kk].paid, 'schedule paid', tol); near(money(o.sch[kk][2]), s.rows[kk].int, 'schedule interest', tol); near(money(o.sch[kk][3]), s.rows[kk].left, 'schedule owed', i.mode === 'time' ? 1 : 0.0101);
    /* methods */
    same(o.methVis === (i.cards.length > 1 && i.mode !== 'min'), 'method table shown');
    if (o.methVis) { ['high', 'small'].forEach((ord, k) => { const m = run(i.cards, 'budget', budget, ord, ex); if (m.done) near(money(o.meth[k][2]), m.int, 'method ' + ord, tol); }); }
    /* minimums and 3 years */
    const mn = run(i.cards, 'min', 0, i.order, null === null && i.mode === 'min' ? ex : {});
    if (mn.done) near(money(o.trap[0][3]), mn.int, 'minimum-only interest'); else same(o.trap[0][2] === 'Over 100 years', 'minimum never');
    const p3 = need(i.cards, 36, i.order, ex); near(money(o.trap[1][1]), p3, '3 year payment', 0.02);
    if (i.mode !== 'min') { const m1 = money(o.more[0][0]); near(m1 - budget, budget < 1000 ? 25 : Math.pow(10, Math.max(1, String(Math.round(budget)).length - 2)) * 2.5, 'pay more step', 0.02); const more = run(i.cards, 'budget', m1, i.order, ex); near(money(o.more[0][2]), more.int, 'pay more interest', 1); }
    same(o.how.indexOf('about ' + Math.round(s.n * 365 / 12).toLocaleString('en-US') + ' days') >= 0, 'days in the working ' + o.how.slice(-80));
    /* consolidation loan */
    if (i.ln) {
      const P = i.cards.reduce((a, c) => a + c.bal, 0), L = (i.ln.f || 0) < P ? loan(P, i.ln) : null;
      if (!L) same(!o.lnVis && /loan check is left out|left out for now/.test(o.hint), 'loan that cannot be built must be explained: ' + o.hint);
      else {
        loans++; same(o.lnVis, 'loan table hidden ' + o.hint); if (o.lnVis) {
          const bare = i.cards.map((c) => Object.assign({}, c, { spend: 0 }));
          const left = i.cards.some((c) => c.spend) || (i.extra || []).length;
          const base = left ? run(bare, i.mode === 'min' ? 'min' : 'budget', budget, i.order, {}) : s;
          const row = (name) => o.ln.find((r) => r[0] === name) || [];
          near(money(row('A month')[2]), L.pay, 'loan payment', 0.02); near(parseFloat(row('Months')[2].replace(/,/g, '')), L.months, 'loan months', 0);
          near(money(row('Interest and fee')[2]), L.int + i.ln.f, 'loan cost', 0.05); near(money(row('Total paid')[2]), L.total, 'loan total', 0.05);
          near(parseFloat(row('Rate a year')[2]), L.apr * 100, 'loan apr', 0.011);
          const avg = i.cards.reduce((a, c) => a + c.bal * rate(c, 1), 0) / P; near(parseFloat(row('Rate a year')[1]), avg * 100, 'weighted rate', 0.0051);
          if (base.done) { near(money(row('Interest and fee')[1]), base.int, 'cards cost', i.mode === 'time' ? 0.5 : 0.0101); const d = L.int + i.ln.f - base.int; if (d < -1) same(/saves/.test(o.lnNote), 'loan saves text ' + o.lnNote); if (d > 1) same(/costs/.test(o.lnNote), 'loan costs text ' + o.lnNote); }
          same(!left || /left out of this comparison/.test(o.lnNote), 'left-out note ' + o.lnNote);
        }
      }
    } else same(!o.lnVis, 'loan table shown with no input');
    /* transfer */
    if (i.tr) {
      const owedTotal = i.cards.reduce((a, c) => a + c.bal, 0);
      let amt = i.tr.a === undefined ? owedTotal : Math.min(i.tr.a, owedTotal), moved = 0;
      const cp = i.cards.map((c) => Object.assign({}, c));
      const seq = cp.map((c, k) => k).sort((a, b) => (rate(i.cards[b], 1) - rate(i.cards[a], 1)) || (i.cards[a].bal - i.cards[b].bal) || (a - b));
      seq.forEach((k) => { const t = Math.min(amt, cp[k].bal); cp[k].bal -= t; amt -= t; moved += t; });
      const fee = moved * i.tr.f / 100, top = Math.max.apply(null, i.cards.map((c) => c.apr));
      cp.push({ bal: moved + fee, apr: i.tr.af === undefined ? top : i.tr.af / 100, form: 'type', amt: 0, pr: i.tr.r / 100, pm: i.tr.m, spend: 0 });
      const t = run(cp, 'budget', budget, i.order === 'mine' ? 'high' : i.order, ex);
      same(o.trVis, 'transfer table hidden');
      if (t.short) same(/cannot be compared/.test(o.trNote), 'short transfer ' + o.trNote);
      else if (t.done) { near(money(o.tr[1][2]), fee, 'fee'); near(money(o.tr[2][2]), t.int + fee, 'interest and fee', i.mode === 'time' ? 1 : 0.0101); const d = s.int - t.int - fee; if (d > 1.5) same(/saves/.test(o.trNote), 'saves text ' + o.trNote); if (d < -1.5) same(/costs/.test(o.trNote), 'costs text ' + o.trNote); }
    } else same(!o.trVis, 'transfer table shown with no input');
  };
  for (let k = 0; k < 210; k++) await check(mk());
  /* forced cases: each left-out box and a debt that is never paid off */
  const one = (extra) => Object.assign({ bal: 8000, apr: 0.18, balT: 8000, aprT: 18, form: 'type', amt: undefined, pr: 0, pm: 0, spend: 0 }, extra);
  await check({ mode: 'budget', order: 'high', budget: 250, extra: [], cards: [one({ amt: 400 })] });
  await check({ mode: 'budget', order: 'high', budget: 250, extra: [], cards: [one({ spend: 20000 })] });
  await check({ mode: 'budget', order: 'high', budget: 250, extra: [], cards: [one({ pr: 0.9, pm: 12 })] });
  await check({ mode: 'budget', order: 'high', budget: 300, extra: [], cards: [one({ spend: 100, amt: 25 }), one({ bal: 100, balT: 100, spend: 200 })] });
  await check({ mode: 'min', order: 'high', extra: [], cards: [one({ amt: 50 })] });
  curI = null; same(loans >= 20, 'loan cases not exercised ' + loans); same(relaxed >= 3, 'left-out cases not exercised ' + relaxed); same(never >= 1, 'never-paid case not exercised ' + never);

  /* CSV, share link round trip, currency, notes with a missing partner */
  curI = null;
  await ctx.eval('[' + [C('cdEx')].join(',') + '];1');
  await ctx.eval('window.HTMLAnchorElement.prototype.click=function(){};document.getElementById("cdCsv").click();1');
  const csv = String(await ctx.eval('window.__cdCsv||""')).trim().split('\r\n');
  const ex3 = run([plain(1500, 15, 40), plain(6000, 24.99, 150), plain(4000, 19.99, 100)], 'budget', 500, 'high');
  same(csv.length === ex3.n + 1, 'csv rows ' + csv.length + ' vs ' + (ex3.n + 1)); near(parseFloat(csv[csv.length - 1].split(',')[4]), 0, 'csv ends at zero'); near(csv.slice(1).reduce((a, l) => a + parseFloat(l.split(',')[3]), 0), ex3.int, 'csv interest', 0.2);
  const link = String(await ctx.eval('document.getElementById("cdShareBtn").click();document.getElementById("cdShareTxt").textContent'));
  same(/#d=/.test(link), 'share link');
  const state = JSON.parse(decodeURIComponent(link.split('#d=')[1] || '{}')); same(state.c && state.c.length === 3 && state.f[0] === '500', 'share state ' + JSON.stringify(state).slice(0, 200));
  for (const [id, val, noteId, re] of [['cdLR', '11', 'cdLRNote', /term in months too/], ['cdLT', '36', 'cdLTNote', /loan rate too/], ['cdLF', '200', 'cdLFNote', /Type the loan rate/], ['cdPR1', '0', 'cdPRN1', /months left/], ['cdPM1', '6', 'cdPMN1', /promo rate too/], ['cdTF', '3', 'cdTFNote', /Type the rate and the months/], ['cdTA', '500', 'cdTANote', /Type the rate and the months/], ['cdTAf', '20', 'cdTAfNote', /Type the rate and the months/], ['cdTR', '0', 'cdTRNote', /promo months/], ['cdTM', '12', 'cdTMNote', /rate on the new card/]]) {
    await ctx.eval([C('cdClear'), '(function(){var a=document.getElementById("cdAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', S('cdB1', 1000), S('cdR1', 10), S('cdBud', 100), S(id, val)].join(';') + ';1');
    const o = await read(); runs++; same(re.test(o.notes[noteId] || ''), id + ' alone must explain what is missing: ' + o.notes[noteId]);
  }
  await ctx.eval([C('cdClear'), S('cdB1', 8000), S('cdR1', 18), S('cdBud', 200), S('cdCur', 'EUR')].join(';') + ';1');
  const e = await read(); same(/4,308\.98 ?€|€ ?4,308\.98/.test(e.sub), 'euro display ' + e.sub); await ctx.eval(S('cdCur', 'USD') + ';1');
  return { runs, fails };
};
