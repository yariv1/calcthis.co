/* REFI-ENGINE:START */
/* Auto loan refinance and cash-out refinance calculators (page kinds 'auto' and 'cash').
   Level payment = B r / (1 - (1+r)^-n) with r = yearly rate / 12; the current loan is paid at its typed payment until it ends.
   New loan = balance - cash put in + cash taken out + fees when they are added to the loan. Break-even = fees / monthly saving.
   Net = what the current loan would still cost - what the new one costs (payments + paid-up-front fees + cash put in) + cash taken out.
   Payoff amount = balance + balance x rate / 365 x days. Cash-out limit = home value x LTV - balance (less rolled costs). */
CalcThis.rfEngine = (function () {
  function pmt(B, a, n) { var r = a / 12; return r === 0 ? B / n : B * r / (1 - Math.pow(1 + r, -n)); }
  /* pay p a month until the balance is gone (or cap payments); rows[k] = balance after k payments */
  function sched(B, a, p, cap) {
    var r = a / 12, bal = B, rows = [B], I = 0, T = 0, k = 0;
    if (!(B > 0)) return { done: true, n: 0, I: 0, T: 0, rows: rows };
    if (r > 0 && p <= B * r + 1e-9) return { done: false, n: 0, I: 0, T: 0, rows: rows };
    while (bal >= 0.005 && k < cap) {
      var it = bal * r, pay = Math.min(p, bal + it);
      bal = bal + it - pay; if (bal < 0.005) bal = 0;
      I += it; T += pay; k++; rows.push(bal);
    }
    return { done: bal === 0, n: k, I: I, T: T, rows: rows };
  }
  /* o: { B, a1, p1, a2, n2, fees, rolled, cash, down } */
  function refi(o) {
    var cur = sched(o.B, o.a1, o.p1, 1200);
    var N = o.B - (o.down || 0) + (o.cash || 0) + (o.rolled ? o.fees : 0);
    if (!(N > 0)) return { cur: cur, N: N, bad: true };
    var p2 = pmt(N, o.a2, o.n2), nw = sched(N, o.a2, p2, o.n2 + 2);
    var upfront = (o.rolled ? 0 : o.fees) + (o.down || 0);
    var net = cur.T - (nw.T + upfront) + (o.cash || 0);
    var s = o.p1 - p2, be = o.fees > 0 ? (s > 0 ? Math.ceil(o.fees / s - 1e-9) : null) : 0;
    return { cur: cur, nw: nw, N: N, p2: p2, upfront: upfront, net: net, s: s, be: be, bad: false };
  }
  /* fewest months that keep the payment at or below p */
  function keepTerm(N, a, p) {
    var r = a / 12, n;
    if (!(N > 0) || !(p > 0)) return null;
    if (r === 0) return Math.max(1, Math.ceil(N / p - 1e-9));
    if (p <= N * r + 1e-12) return null;
    n = Math.max(1, Math.ceil(-Math.log(1 - N * r / p) / Math.log(1 + r) - 1e-9));
    while (n > 1 && pmt(N, a, n - 1) <= p + 1e-9) n--;
    while (pmt(N, a, n) > p + 1e-9) n++;
    return n;
  }
  /* new yearly rate (fraction) at which the net saving equals want; null when out of reach, 1 when 100% still saves more */
  function rateFor(o, want) {
    function net(a) { var x = {}, k; for (k in o) x[k] = o[k]; x.a2 = a; return refi(x).net; }
    if (net(0) < want) return null;
    if (net(1) > want) return 1;
    var lo = 0, hi = 1, i;
    for (i = 0; i < 100; i++) { var mid = (lo + hi) / 2; if (net(mid) >= want) lo = mid; else hi = mid; }
    return lo;
  }
  function maxCash(V, ltv, B, closing, pts, rolled) {
    var cap = V * ltv / 100;
    return rolled ? (cap - closing) / (1 + pts / 100) - B : cap - B;
  }
  function payoff(B, a, days) { return B + B * a / 365 * days; }
  return { pmt: pmt, sched: sched, refi: refi, keepTerm: keepTerm, rateFor: rateFor, maxCash: maxCash, payoff: payoff };
})();
/* REFI-ENGINE:END */
