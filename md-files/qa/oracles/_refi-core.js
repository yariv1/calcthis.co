/* ORACLE core for the two refinance calculators (auto loan, cash-out): an INDEPENDENT re-implementation (never CalcThis.rfEngine).
   Level payment P r / (1 - (1+r)^-n), r = rate / 12. The current loan is paid at its typed payment until it ends (month loop).
   Original loan: balance after j payments = A(1+r)^j - pay((1+r)^j - 1)/r. New loan = balance - cash put in + cash taken + fees added.
   Net = current total of payments - (new total + fees paid up front + cash put in) + cash taken. Break-even = ceil(fees / monthly saving).
   Payoff = balance + balance x rate / 365 x days. Cash limit = value x LTV - balance (rolled costs: (value x LTV - costs)/(1 + points) - balance).
   Anchor typed by hand (calculator.net refinance logic): 18,000 at 9% paid 420 a month, new 5.9% over 48 months. */
module.exports = async function (ctx) {
  let seed = 20261209; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const same = (c, m) => { if (!c) bad(m); };
  const near = (got, exp, tag, tol) => same(isFinite(got) && Math.abs(got - exp) <= (tol || Math.max(0.0051, Math.abs(exp) * 1e-9)), tag + ' got ' + got + ' expected ' + (+exp).toFixed(5));
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(\d+(?:\.\d+)?)%/); return m ? parseFloat(m[1]) : NaN; };
  const monthsOf = (t) => { const y = /(\d+(?:\.\d+)?) years?/.exec(t), m = /(\d+) months?/.exec(t); return y || m ? (y ? Math.round(+y[1] * 12) : 0) + (m ? +m[1] : 0) : NaN; };
  const CASH = await ctx.eval('!!document.getElementById("rfValue")');
  const TU = CASH ? 12 : 1;
  const pmtf = (P, a, n) => { const r = a / 12; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); };
  const loop = (P, a, pay) => { let b = P, I = 0, T = 0, k = 0; const r = a / 12; while (b > 0.005 && k < 1300) { const it = b * r, p = Math.min(pay, b + it); b = b + it - p; I += it; T += p; k++; } return { n: k, I, T, done: b <= 0.005 }; };
  const origBal = (A, a, n, left) => { const r = a / 12, j = n - left, p = pmtf(A, a, n); return { pay: p, bal: r === 0 ? A - p * j : A * Math.pow(1 + r, j) - p * (Math.pow(1 + r, j) - 1) / r }; };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("rfBig"),sub:g("rfSub"),tip:g("rfTip"),hint:g("rfHint"),mval:g("rfMVal"),body:vis("rfBody"),cmp:rows("rfCmpT"),lad:rows("rfLadT"),cash:rows("rfCashT"),tru:rows("rfTrueT"),hel:rows("rfHelT"),now:rows("rfNowT"),car:rows("rfCarT"),want:g("rfWantKey"),keep:g("rfKeepNote"),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', click = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("rfAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const MAP = [['B', 'rfBal'], ['pay', 'rfPay'], ['amt', 'rfAmt'], ['term', 'rfTerm'], ['left', 'rfLeft'], ['r', 'rfRate'], ['nr', 'rfNRate'], ['nt', 'rfNTerm'], ['fees', 'rfFees'], ['cash', 'rfCash'], ['down', 'rfDown'], ['val', 'rfValue'], ['ltv', 'rfLtv'], ['pts', 'rfPts'], ['days', 'rfDays'], ['car', 'rfCar'], ['want', 'rfWant'], ['heloc', 'rfHeloc'], ['ht', 'rfHTerm'], ['tax', 'rfTax'], ['ins', 'rfIns'], ['hoa', 'rfHoa'], ['pmi', 'rfPmi']];
  const go = async (i) => {
    cur = i;
    const a = [click('rfClear'), openA, seg('rfKnow', i.know || 'bal'), seg('rfRoll', i.roll || (CASH ? 'no' : 'yes'))];
    MAP.forEach((q) => { if (i[q[0]] !== undefined) a.push(set(q[1], i[q[0]])); });
    await ctx.eval(a.join(';') + ';1'); runs++; return read();
  };
  const rowOf = (rows, label) => (rows.find((r) => r[0] === label) || null);

  const expect = (i) => {
    const orig = i.know === 'orig', a1 = i.r / 100, a2 = i.nr / 100, rolled = (i.roll || (CASH ? 'no' : 'yes')) === 'yes';
    let bal = i.B, pay = i.pay;
    if (orig) { const g = origBal(i.amt, a1, i.term * TU, Math.round(i.left * TU)); bal = g.bal; pay = g.pay; }
    const n2 = Math.max(1, Math.round(i.nt * TU)), closing = i.fees || 0, pts = i.pts || 0, down = i.down || 0;
    let cash = i.cash !== undefined ? i.cash : 0, maxC = null;
    if (CASH && i.val > 0) { const ltv = i.ltv > 0 ? i.ltv : 80, cap = i.val * ltv / 100; maxC = rolled ? (cap - closing) / (1 + pts / 100) - bal : cap - bal; }
    if (CASH && i.cash === undefined) cash = Math.max(0, maxC);
    const fees = CASH ? closing + pts / 100 * (bal + cash) : closing;
    const N = bal - down + cash + (rolled ? fees : 0);
    const c = loop(bal, a1, pay), p2 = pmtf(N, a2, n2), T2 = p2 * n2, I2 = T2 - N, up = (rolled ? 0 : fees) + down;
    const net = c.T - (T2 + up) + cash, s = pay - p2;
    return { bal, pay, a1, a2, n2, fees, cash, maxC, N, c, p2, T2, I2, up, net, s, rolled, down, rate: i.r, nrate: i.nr };
  };
  const check = async (i, tag) => {
    const x = expect(i), d = await go(i);
    if (!x.c.done || !(x.N > 0)) return;
    same(d.body, tag + ' body hidden');
    if (!d.body) return;
    near(money(d.big), CASH ? x.cash - (x.rolled ? 0 : x.fees) : x.p2, tag + ' headline');
    near(money(d.mval), money(d.big), tag + ' sticky bar');
    const lo = rowOf(d.cmp, 'Loan amount'), pm = rowOf(d.cmp, 'Monthly payment'), ti = rowOf(d.cmp, 'Total interest'), tp = rowOf(d.cmp, 'Total of payments'), fe = rowOf(d.cmp, 'Fees and costs'), pu = rowOf(d.cmp, 'Paid up front'), tl = rowOf(d.cmp, 'Time left'), nt = rowOf(d.cmp, 'Net over the life'), ir = rowOf(d.cmp, 'Interest rate');
    same(lo && pm && ti && tp && fe && pu && tl && nt && ir, tag + ' compare rows missing');
    if (!(lo && pm && ti && tp && fe && pu && tl && nt && ir)) return;
    near(money(lo[1]), x.bal, tag + ' old loan'); near(money(lo[2]), x.N, tag + ' new loan');
    near(money(pm[1]), x.pay, tag + ' old payment'); near(money(pm[2]), x.p2, tag + ' new payment');
    near(money(ti[1]), x.c.I, tag + ' old interest', 0.02); near(money(ti[2]), x.I2, tag + ' new interest', 0.02);
    near(money(tp[1]), x.c.T, tag + ' old total', 0.02); near(money(tp[2]), x.T2, tag + ' new total', 0.02);
    near(money(fe[2]), x.fees, tag + ' fees'); near(money(pu[2]), x.up, tag + ' paid up front');
    near(monthsOf(tl[1]), x.c.n, tag + ' time left old', 0); near(monthsOf(tl[2]), x.n2, tag + ' time left new', 0);
    near(money(nt[3]), x.net, tag + ' net', 0.03);
    near(pct(ir[1]), x.rate, tag + ' old rate', 0.0005); near(pct(ir[2]), x.nrate, tag + ' new rate', 0.0005);
    /* break-even */
    if (x.fees > 0) {
      const m = /pay back after (\d+) months?/.exec(d.tip);
      if (x.s > 1e-9) near(m ? +m[1] : NaN, Math.ceil(x.fees / x.s - 1e-9), tag + ' break-even', 0);
      else same(/never pay back/.test(d.tip), tag + ' break-even should never pay back: ' + d.tip);
    }
    /* sign of the net statement */
    if (x.net > 0.005) same(/ahead/.test(d.tip), tag + ' tip should say ahead'); else if (x.net < -0.005) same(/more/.test(d.tip), tag + ' tip should say costs more');
    /* shortest term that keeps the payment */
    { let n = 1; while (n < 2000 && pmtf(x.N, x.a2, n) > x.pay + 1e-9) n++;
      if (n < 2000) { const m = /gone in ([^,.]*(?:month|year)s?)/.exec(d.keep); near(m ? monthsOf(m[1]) : NaN, n, tag + ' keep term', 0); } else same(/cannot be paid off/.test(d.keep), tag + ' keep note: ' + d.keep); }
    /* ladder */
    const terms = CASH ? [10, 15, 20, 25, 30] : [24, 36, 48, 60, 72, 84];
    same(d.lad.length === terms.length + 1, tag + ' ladder rows ' + d.lad.length);
    terms.forEach((t, k) => {
      const r = d.lad[k + 1]; if (!r) return;
      const n = Math.round(t * TU), pp = pmtf(x.N, x.a2, n), ii = pp * n - x.N, nn = x.c.T - (pp * n + x.up) + x.cash;
      near(money(r[1]), pp, tag + ' ladder pay ' + t); near(money(r[2]), ii, tag + ' ladder int ' + t, 0.02); near(money(r[3]), nn, tag + ' ladder net ' + t, 0.03);
    });
    if (CASH) {
      if (i.val > 0) { const mc = rowOf(d.cash, 'Most cash you can take'); same(!!mc, tag + ' most cash row'); if (mc) near(money(mc[1]), Math.max(0, x.maxC), tag + ' most cash'); }
      const ch = rowOf(d.cash, 'Cash in hand'); if (ch) near(money(ch[1]), x.cash - (x.rolled ? 0 : x.fees), tag + ' cash in hand');
      if (x.cash > 0.005) {
        const N0 = x.N - x.cash, p0 = pmtf(N0, x.a2, x.n2), i0 = p0 * x.n2 - N0, ti2 = rowOf(d.tru, 'Total interest');
        same(!!ti2, tag + ' true cost row'); if (ti2) { near(money(ti2[1]), i0, tag + ' interest without cash', 0.02); near(money(ti2[2]), x.I2, tag + ' interest with cash', 0.02); }
      }
      if (i.heloc !== undefined && i.heloc > 0 && x.cash > 0.005) {
        const hn = Math.round((i.ht > 0 ? i.ht : 15) * 12), hp = pmtf(x.cash, i.heloc / 100, hn), hi = hp * hn - x.cash, mr = rowOf(d.hel, 'Monthly payment'), ir2 = rowOf(d.hel, 'Total interest');
        same(!!mr && !!ir2, tag + ' heloc rows'); if (mr && ir2) { near(money(mr[2]), x.pay + hp, tag + ' heloc payment'); near(money(ir2[2]), x.c.I + hi, tag + ' heloc interest', 0.02); }
      }
      const extra = (i.tax || 0) + (i.ins || 0) + (i.hoa || 0), pmi = i.pmi || 0;
      if (extra > 0 || pmi > 0) { const wr = rowOf(d.cmp, 'Payment with extra costs'); same(!!wr, tag + ' extra costs row'); if (wr) { near(money(wr[1]), x.pay + extra, tag + ' payment with extras old'); near(money(wr[2]), x.p2 + extra + pmi, tag + ' payment with extras new'); } }
    } else {
      if (i.days !== undefined && i.days > 0) { const r = rowOf(d.now, 'Payoff amount'); same(!!r, tag + ' payoff row'); if (r) near(money(r[1]), x.bal + x.bal * x.a1 / 365 * i.days, tag + ' payoff'); }
      if (i.car > 0) { const r = rowOf(d.car, 'New loan as a share of the value'); same(!!r, tag + ' car share row'); if (r) near(pct(r[1]), x.N / i.car * 100, tag + ' car share', 0.0006); }
      if (i.want > 0) {
        const net = (a) => { const p = pmtf(x.N, a, x.n2); return x.c.T - (p * x.n2 + x.up) + x.cash; };
        const m = /must be ([\d.,]+)% or lower/.exec(d.want);
        if (net(0) < i.want) same(/Even at 0%/.test(d.want), tag + ' want unreachable: ' + d.want);
        else if (net(1) > i.want) same(/even at 100%/.test(d.want), tag + ' want 100: ' + d.want);
        else { let lo = 0, hi = 1; for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (net(mid) >= i.want) lo = mid; else hi = mid; } near(m ? parseFloat(m[1].replace(/,/g, '')) : NaN, lo * 100, tag + ' rate for goal', 0.002); }
      }
    }
  };
  /* every field must visibly react when typed alone */
  const samples = CASH ? { rfBal: '220000', rfPay: '1500', rfAmt: '250000', rfTerm: '30', rfLeft: '24', rfRate: '7', rfNRate: '6', rfNTerm: '30', rfFees: '6000', rfCash: '30000', rfValue: '400000', rfLtv: '80', rfPts: '1', rfHeloc: '8', rfHTerm: '15', rfTax: '400', rfIns: '120', rfHoa: '60', rfPmi: '150' } : { rfBal: '14000', rfPay: '400', rfAmt: '25000', rfTerm: '60', rfLeft: '36', rfRate: '7.5', rfNRate: '5.5', rfNTerm: '48', rfFees: '300', rfCash: '1000', rfDown: '500', rfDays: '20', rfCar: '12000', rfWant: '800' };
  for (const id of Object.keys(samples)) {
    cur = { field: id };
    await ctx.eval([click('rfClear'), openA, set(id, samples[id])].join(';') + ';1'); runs++;
    const d = await read();
    same(!!d.notes[id + 'Note'] && d.notes[id + 'Note'].length > 3, id + ' typed alone shows no note');
  }
  for (const [id, v] of Object.entries(samples)) {
    cur = { field: id, withAll: true };
    const a = [click('rfClear'), openA, seg('rfRoll', CASH ? 'no' : 'yes')];
    Object.keys(samples).forEach((k) => a.push(set(k, samples[k])));
    a.push(set(id, '')); await ctx.eval(a.join(';') + ';1'); runs++;
    const d = await read(); same(typeof d.notes[id + 'Note'] === 'string', id + ' note missing when emptied');
  }
  /* anchor */
  if (!CASH) { const d = await go({ B: 18000, r: 9, pay: 420, nr: 5.9, nt: 48, fees: 300, roll: 'yes' }); const x = expect({ B: 18000, r: 9, pay: 420, nr: 5.9, nt: 48, fees: 300, roll: 'yes' }); near(money(d.big), pmtf(18300, 0.059, 48), 'anchor payment'); same(x.net > 0, 'anchor net positive'); }
  /* random runs */
  const n = 130;
  for (let k = 0; k < n; k++) {
    const roll = pick(['yes', 'no']), i = { roll };
    i.r = pick([0, ri(2, 20), ri(2, 20) + 0.5, ri(2, 12)]); i.nr = pick([0, ri(1, 20), ri(1, 14) + 0.25]);
    if (CASH) {
      i.val = ri(150000, 900000); i.B = ri(40000, Math.min(500000, i.val - 1000)); const k2 = ri(60, 360); i.pay = Math.ceil(i.B * i.r / 1200 + i.B / k2); i.nt = pick([5, 10, 15, 20, 25, 30]);
      if (R() < 0.7) i.fees = ri(0, 9000); if (R() < 0.3) i.pts = pick([0.5, 1, 2]); if (R() < 0.3) i.ltv = ri(60, 90); if (R() < 0.45) i.cash = ri(0, 90000);
      if (R() < 0.3) { i.heloc = ri(4, 12) + 0.5; if (R() < 0.6) i.ht = ri(5, 25); }
      if (R() < 0.25) { i.tax = ri(0, 600); i.ins = ri(0, 200); i.hoa = ri(0, 150); i.pmi = ri(0, 250); }
      if (R() < 0.2) { const A = ri(100000, 500000), t = pick([15, 20, 30]), l = ri(1, t - 1); i.know = 'orig'; i.amt = A; i.term = t; i.left = l; delete i.B; delete i.pay; }
    } else {
      i.B = ri(500, 60000); const k2 = ri(10, 84); i.pay = Math.ceil(i.B * i.r / 1200 + i.B / k2); i.nt = ri(6, 96);
      if (R() < 0.7) i.fees = ri(0, 800); if (R() < 0.3) i.cash = ri(0, 5000); if (R() < 0.25) i.down = ri(0, Math.floor(i.B / 3));
      if (R() < 0.4) i.days = ri(0, 60); if (R() < 0.4) i.car = ri(1000, 60000); if (R() < 0.4) i.want = pick([200, 800, 1500, 4000, 900000]);
      if (R() < 0.2) { const A = ri(5000, 50000), t = ri(24, 84), l = ri(1, t - 1); i.know = 'orig'; i.amt = A; i.term = t; i.left = l; delete i.B; delete i.pay; }
    }
    await check(i, 'rand#' + k);
  }
  cur = null;
  return { runs, fails };
};
