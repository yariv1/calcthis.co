/* LEASE:BEGIN */
/* =========================================================
   CAR LEASE calculator (/car-lease-calculator/). Competitors opened live and notes: md-files/calcthis-carlease-research.md.
   Model (Regulation M terms, 12 CFR 1013.4): adjusted cap cost = price + fees rolled in + negative equity - cash down - trade-in equity - rebates;
   depreciation = (cap - residual) / months; rent charge = (cap + residual) x money factor (APR / 2400); base payment = both; tax on each payment
   (or on the cash down too, or once on the whole lease). Buying: same price, one loan, tax on the price paid up front.
   ========================================================= */
/* LEASE-ENGINE:START */
CalcThis.lsEngine = (function () {
  function pmt(P, r, n) { if (P <= 0) return 0; if (r === 0) return P / n; return P * r / (1 - Math.pow(1 + r, -n)); }
  function parts(i) {
    var fees = (i.acq || 0) + (i.reg || 0), eq = (i.trade || 0) - (i.owed || 0), price = i.price;
    var gross = price + (i.feesIn ? fees : 0) + Math.max(0, -eq);
    var red = (i.down || 0) + Math.max(0, eq) + (i.rebate || 0);
    var msrp = i.msrp === undefined ? price : i.msrp;
    var residual = i.resMode === 'pct' ? msrp * i.res / 100 : i.res;
    return { fees: fees, eq: eq, gross: gross, red: red, cap: gross - red, residual: residual, msrp: msrp };
  }
  function lease(i) {
    var T = i.term, p = parts(i), cap = p.cap, mf = i.chg !== undefined ? i.chg / ((cap + p.residual) * T) : i.mf, dep = (cap - p.residual) / T, rent = (cap + p.residual) * mf, base = dep + rent, rate = i.tax || 0;
    var taxM = i.taxMode === 'all' ? 0 : rate * base;
    var upTax = i.taxMode === 'all' ? rate * base * T : (i.taxMode === 'down' ? rate * (i.down || 0) : 0);
    var pay = base + taxM, feesAt = i.feesIn ? 0 : p.fees, tradeEq = Math.max(0, p.eq);
    var atSign = (i.down || 0) + feesAt + pay + upTax + (i.deposit || 0);
    var paid = pay * T, outlay = (i.down || 0) + tradeEq + feesAt + upTax + paid;
    return { cap: cap, gross: p.gross, red: p.red, residual: p.residual, msrp: p.msrp, fees: p.fees, eq: p.eq, dep: dep, rent: rent, base: base, taxM: taxM, upTax: upTax, pay: pay,
      feesAt: feesAt, tradeEq: tradeEq, atSign: atSign, paid: paid, outlay: outlay, apr: mf * 2400, mf: mf, T: T,
      buyout: p.residual * (1 + rate), ownAfter: outlay + p.residual * (1 + rate) };
  }
  function priceFor(i, target) {
    var lo = 0, hi = 1e9, k, j;
    function f(x) { var q = {}; for (j in i) q[j] = i[j]; q.price = x; return lease(q).pay; }
    if (f(hi) < target) return null;
    for (k = 0; k < 200; k++) { var mid = (lo + hi) / 2; if (f(mid) < target) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function rateFor(i, target) {
    var q = {}, j; for (j in i) q[j] = i[j]; q.mf = 0;
    var L = lease(q), rate = i.tax || 0, base = i.taxMode === 'all' ? target : target / (1 + rate);
    return { mf: (base - L.dep) / (L.cap + L.residual), dep: L.dep, base: base };
  }
  function buy(i, apr) {
    var p = parts(i), T = i.term, r = apr / 12, rate = i.tax || 0;
    var principal = Math.max(0, i.price + (i.feesIn ? p.fees : 0) + Math.max(0, -p.eq) - p.red);
    var pay = pmt(principal, r, T), tax = rate * i.price, feesAt = i.feesIn ? 0 : p.fees, tradeEq = Math.max(0, p.eq);
    var cash0 = (i.down || 0) + tradeEq + feesAt + tax, paid = pay * T, total = cash0 + paid;
    return { principal: principal, pay: pay, tax: tax, feesAt: feesAt, cash0: cash0, atSign: (i.down || 0) + feesAt + tax + (0), paid: paid, total: total, r: r, T: T, apr: apr,
      interest: paid - principal,
      bal: function (m) { if (principal <= 0) return 0; if (r === 0) return Math.max(0, principal - pay * m); return principal * Math.pow(1 + r, m) - pay * (Math.pow(1 + r, m) - 1) / r; } };
  }
  /* cumulative cash out by month for both, and the buyer's net cost once the car's worth is taken off */
  function series(i, L, B, resale) {
    var T = i.term, c0 = (i.down || 0) + L.tradeEq + L.feesAt + L.upTax, out = [], m, cross = null;
    for (m = 0; m <= T; m++) {
      var lc = c0 + L.pay * m, bc = B.cash0 + B.pay * m, net = null;
      if (resale !== undefined) { var val = i.price + (resale - i.price) * m / T; net = bc - (val - B.bal(m)); }
      out.push({ m: m, lease: lc, buy: bc, net: net });
      if (net !== null && cross === null && net <= lc) cross = m;
    }
    return { pts: out, cross: cross };
  }
  return { lease: lease, buy: buy, priceFor: priceFor, rateFor: rateFor, series: series, pmt: pmt, parts: parts };
})();
/* LEASE-ENGINE:END */

CalcThis.initLeaseCalc = function () {
  var E = CalcThis.lsEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('lsMain')) return;
  var st = { mode: 'pay', rt: 'mf', rs: 'pct', tx: 'pay', fee: 'in', adv: false, cur: 'USD', dec: 2 };
  var SE = CalcThis.salaryEngine, NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function decOf(c) { try { return Math.min(2, new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits); } catch (e) { return 2; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  function cf(x, d) {
    var k = st.cur + d;
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
    return CalcThis.fmtMoney(NF[k], st.cur, Math.abs(x));
  }
  function cpk(s) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: s }]; }, format: function () { return s; } }, st.cur, 0); }
  function m2(x) { if (!isFinite(x) || Math.abs(x) < Math.pow(10, -st.dec) / 2) x = 0; return (x < 0 ? '−' : '') + cf(x, st.dec); }
  function shortM(x) { var a = Math.abs(x); if (a >= 1e12) return cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return cpk(Math.round(a / 100) / 10 + 'K'); return cpk(String(Math.round(a))); }
  function grp(x, d) { return x.toLocaleString('en-US', { maximumFractionDigits: d }); }
  function pl(n, w) { return grp(n, 2) + ' ' + w + (n === 1 ? '' : 's'); }
  function mfs(x) { return x.toFixed(5); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var H = $('lsHint');
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function parkHint() { $('lsMain').appendChild(H); }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
    else if (!m) parkHint();
  }
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$€£¥₹₪,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t), max = o.max === undefined ? 1e9 : o.max;
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (v > max) return { msg: o.name + ' must be no more than ' + grp(max, o.maxd === undefined ? 0 : o.maxd) + '.' };
    if (o.int && v !== Math.floor(v)) return { msg: o.name + ' must be a whole number.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (k && String(c).indexOf(' ') < 0 ? ' class="ls-n"' : '') + (k && head && head[k] ? ' data-h="' + esc(head[k]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fitTables() {
    [].forEach.call(document.querySelectorAll('#lsBody table'), function (t) {
      t.classList.remove('ls-tight', 'ls-stack');
      var wd = t.parentNode.clientWidth; if (!wd) return;
      function wide() { return t.getBoundingClientRect().width > wd + 0.5; }
      if (wide()) { t.classList.add('ls-tight'); if (wide()) t.classList.add('ls-stack'); }
    });
  }

  /* ---------- reading the fields ---------- */
  var ED = '';
  function readAll() {
    var o = { soft: null, empty: null, req: null }, i = {}, mode = st.mode;
    function need(msg, text, at) { if (!o.empty) { o.empty = msg; if (text) o.req = { msg: text, at: at }; } }
    function soft(r, id, tail) { if (r.msg) o.soft = o.soft || { msg: r.msg + ' ' + tail, at: id }; else if (r.partial) o.soft = o.soft || { msg: 'Finish the number. ' + tail, at: id }; }
    var P = read('lsP', { name: 'The price', ex: '36000' }), TP = read('lsTP', { name: 'The payment', ex: '450' });
    var T = read('lsT', { name: 'The lease term', ex: '36', max: 120, int: true });
    var R = st.rt === 'mf' ? read('lsR', { name: 'The money factor', ex: '0.0025', max: 0.02, maxd: 3 }) : st.rt === 'chg' ? read('lsR', { name: 'The rent charge', ex: '2900' }) : read('lsR', { name: 'The interest rate', ex: '6', pc: true, max: 48 });
    var Res = st.rs === 'pct' ? read('lsRes', { name: 'The residual', ex: '60', pc: true, max: 100 }) : read('lsRes', { name: 'The residual value', ex: '21000' });
    var M = read('lsM', { name: 'The sticker price', ex: '38000' }), D = read('lsD', { name: 'The down payment', ex: '2000' }), X = read('lsX', { name: 'The sales tax', ex: '6', pc: true, max: 30 });
    var Aq = read('lsAq', { name: 'The acquisition fee', ex: '795' }), Rg = read('lsRg', { name: 'The registration fee', ex: '400' });
    var Tr = read('lsTr', { name: 'The trade-in value', ex: '5000' }), Ow = read('lsOw', { name: 'The amount owed', ex: '3000' }), Rb = read('lsRb', { name: 'The rebate', ex: '1000' }), Dp = read('lsDp', { name: 'The deposit', ex: '500' });
    var AM = read('lsAM', { name: 'The miles a year', ex: '12000' }), EM = read('lsEM', { name: 'The miles you expect', ex: '13500' }), OF = read('lsOF', { name: 'The fee per mile', ex: '0.25', maxd: 2 });
    var BR = read('lsBR', { name: 'The loan rate', ex: '6.5', pc: true, max: 48 }), RV = read('lsRV', { name: 'The value at the end', ex: '20000' });
    o.r = { P: P, TP: TP, T: T, R: R, Res: Res, M: M, D: D, X: X, Aq: Aq, Rg: Rg, Tr: Tr, Ow: Ow, Rb: Rb, Dp: Dp, AM: AM, EM: EM, OF: OF, BR: BR, RV: RV };
    function chk(r, label, id, mustPos) {
      if (r.msg) need('Fix the ' + label + '.', r.msg, id);
      else if (r.partial) need('Finish typing the ' + label + '.', 'Finish the number.', id);
      else if (r.e) need('Type the ' + label + '.');
      else if (mustPos && !(r.v > 0)) need('The ' + label + ' must be above zero.', 'The ' + label + ' must be above zero.', id);
    }
    if (mode !== 'price') chk(P, 'price', 'lsP', true);
    if (mode !== 'pay') chk(TP, 'monthly payment', 'lsTP', true);
    chk(T, 'lease term in months', 'lsT', true);
    if (mode !== 'rate') chk(R, st.rt === 'mf' ? 'money factor' : st.rt === 'chg' ? 'rent charge' : 'interest rate', 'lsR', false);
    chk(Res, st.rs === 'pct' ? 'residual percent' : 'residual value', 'lsRes', false);
    if (o.empty) return o;
    if (M.msg || M.partial) soft(M, 'lsM', 'It is left out for now.');
    ['D', 'X', 'Aq', 'Rg', 'Tr', 'Ow', 'Rb', 'Dp', 'AM', 'EM', 'OF', 'BR', 'RV'].forEach(function (k) { soft(o.r[k], { D: 'lsD', X: 'lsX', Aq: 'lsAq', Rg: 'lsRg', Tr: 'lsTr', Ow: 'lsOw', Rb: 'lsRb', Dp: 'lsDp', AM: 'lsAM', EM: 'lsEM', OF: 'lsOF', BR: 'lsBR', RV: 'lsRV' }[k], 'It is left out for now.'); });
    i.term = T.v; i.resMode = st.rs; i.res = Res.v; i.msrp = M.v; i.down = D.v || 0; i.tax = (X.v || 0) / 100; i.taxMode = st.tx; i.feesIn = st.fee === 'in';
    i.acq = Aq.v || 0; i.reg = Rg.v || 0; i.trade = Tr.v || 0; i.owed = Ow.v || 0; i.rebate = Rb.v || 0; i.deposit = Dp.v || 0;
    if (mode !== 'price') i.price = P.v;
    if (mode !== 'rate') { if (st.rt === 'chg') i.chg = R.v; else i.mf = st.rt === 'mf' ? R.v : R.v / 2400; }
    o.i = i; o.target = TP.v;
    return o;
  }
  function withoutReductions(i) { var q = {}, k; for (k in i) q[k] = i[k]; q.down = 0; q.trade = 0; q.owed = 0; q.rebate = 0; return q; }

  /* ---------- field notes ---------- */
  function notes(o, L, price) {
    var r = o.r, i = o.i || {}, T = r.T.v;
    setNote('lsModeNote', st.mode === 'pay' ? 'Type the deal and get the monthly payment.' : st.mode === 'price' ? 'Type the payment you want and get the price to agree with the dealer.' : 'Type a quote and see the money factor and APR hidden in it.');
    setNote('lsPN', r.P.v > 0 ? 'The lease is worked out on ' + m2(r.P.v) + '.' : 'The price you agreed with the dealer, before fees and tax.');
    setNote('lsTPN', r.TP.v > 0 ? 'You want ' + m2(r.TP.v) + ' a month' + (st.mode === 'price' ? ', tax included.' : ' as in the quote, tax included.') : 'The payment a month you want, or the one in the quote, with tax.');
    setNote('lsTN', T > 0 ? pl(T, 'month') + (T % 12 === 0 ? ' (' + pl(T / 12, 'year') + ').' : ' (' + grp(T / 12, 2) + ' years).') : 'How long the lease runs. Most are 24 to 48 months.');
    var rt = st.rt === 'mf';
    if (st.mode === 'rate') setNote('lsRN', '');
    else if (r.R.v !== undefined && st.rt === 'chg') setNote('lsRN', L ? m2(r.R.v) + ' of rent charge over ' + pl(L.T, 'month') + ' is a money factor of ' + mfs(L.mf) + ', an APR of ' + grp(L.apr, 2) + '%.' : m2(r.R.v) + ' of rent charge for the whole lease. Type the price, term and residual to see the money factor.');
    else if (r.R.v !== undefined) setNote('lsRN', rt ? 'Money factor ' + mfs(r.R.v) + ' is an APR of ' + grp(r.R.v * 2400, 2) + '%.' : 'An APR of ' + grp(r.R.v, 2) + '% is a money factor of ' + mfs(r.R.v / 2400) + '.');
    else setNote('lsRN', rt ? 'On the quote, about 0.0005 to 0.004. Multiply by 2400 to get the APR.' : st.rt === 'chg' ? 'The total rent charge (finance charge) of the lease, from the quote. It is turned into a money factor.' : 'The yearly rate of the lease. The money factor is this rate divided by 2400.');
    setNote('lsSN', st.rs === 'pct' ? 'The dealer gives the residual as a percent of the sticker price (MSRP).' : 'The dealer gives the value at the end of the lease in money.');
    if (r.Res.v !== undefined) setNote('lsResN', L ? (st.rs === 'pct' ? grp(r.Res.v, 2) + '% of ' + m2(L.msrp) + ' = ' + m2(L.residual) + ' left at the end.' : m2(L.residual) + ' is the value at the end, ' + grp(price > 0 ? L.residual / price * 100 : 0, 1) + '% of the price.') : (st.rs === 'pct' ? grp(r.Res.v, 2) + '% of the sticker price is the value at the end.' : m2(r.Res.v) + ' is the value at the end.'));
    else setNote('lsResN', 'What the car is worth at the end of the lease, as the dealer sets it.');
    if (r.M.v !== undefined) setNote('lsMN', st.rs === 'pct' ? 'The residual is worked out on ' + m2(r.M.v) + '.' : 'The residual is typed in money, so the sticker price is not needed.');
    else setNote('lsMN', st.rs === 'pct' ? 'Empty means the price is used as the sticker price.' : '');
    setNote('lsDN', r.D.v !== undefined ? (r.D.v > 0 ? m2(r.D.v) + ' in cash is taken off what you lease.' : 'No cash down.') : 'Cash you pay at signing to lower the payment. Empty means none.');
    var tx = st.tx === 'all' ? ' is charged once, on all payments, at signing.' : st.tx === 'down' ? ' is added to each payment and charged on the cash down.' : ' is added to each payment.';
    setNote('lsXN', r.X.v !== undefined ? (r.X.v > 0 ? grp(r.X.v, 3) + '% tax' + tx : 'No sales tax.') : 'Empty means no tax. Rules differ by state; see the tax option under Go advanced.');
    setNote('lsTXN', st.tx === 'pay' ? 'Tax is added to every monthly payment.' : st.tx === 'down' ? 'Tax is added to every payment and also charged on the cash down payment.' : 'Tax is charged once on the total of the payments, paid at signing.');
    setNote('lsFeeN', st.fee === 'in' ? 'Fees are added to what you lease, so you pay them over the term with interest.' : 'Fees are paid at signing and do not change the payment.');
    setNote('lsAqN', r.Aq.v !== undefined ? m2(r.Aq.v) + (st.fee === 'in' ? ' is added to the lease.' : ' is paid at signing.') : 'The bank or acquisition fee on the quote. Empty means none.');
    setNote('lsRgN', r.Rg.v !== undefined ? m2(r.Rg.v) + (st.fee === 'in' ? ' is added to the lease.' : ' is paid at signing.') : 'Registration, title and document fees. Empty means none.');
    var eq = (r.Tr.v || 0) - (r.Ow.v || 0);
    setNote('lsTrN', r.Tr.v !== undefined ? (r.Ow.v !== undefined ? (eq >= 0 ? m2(eq) + ' of equity lowers what you lease.' : m2(-eq) + ' of negative equity is added to what you lease.') : m2(r.Tr.v) + ' lowers what you lease. Type what you still owe on it too, if anything.') : 'What the dealer gives for your old car. Empty means no trade-in.');
    setNote('lsOwN', r.Ow.v !== undefined ? (r.Tr.v !== undefined ? (eq >= 0 ? 'The trade-in covers the loan with ' + m2(eq) + ' to spare.' : 'You owe ' + m2(-eq) + ' more than the trade-in is worth; it is added to the lease.') : 'Type the trade-in value too. Without it the whole ' + m2(r.Ow.v) + ' is added to the lease.') : 'What you still owe the bank on your old car. Empty means nothing.');
    setNote('lsRbN', r.Rb.v !== undefined ? m2(r.Rb.v) + ' from the maker or dealer is taken off what you lease.' : 'Rebates and incentives on the quote. Empty means none.');
    setNote('lsDpN', r.Dp.v !== undefined ? m2(r.Dp.v) + ' is due at signing and given back at the end, so it is not a cost.' : 'A refundable security deposit. Empty means none.');
    var spend = r.AM.v > 0 && T > 0;
    setNote('lsAMN', r.AM.v !== undefined ? (T > 0 ? grp(r.AM.v * T / 12, 0) + ' miles are allowed over ' + pl(T, 'month') + '.' : grp(r.AM.v, 0) + ' miles are allowed a year. Type the lease term too.') : 'The yearly mileage limit in the lease. Most are 10,000 to 15,000.');
    setNote('lsEMN', r.EM.v !== undefined ? (r.AM.v === undefined ? grp(r.EM.v, 0) + ' miles a year. Type the miles the lease allows too.' : (r.EM.v > r.AM.v ? 'That is ' + grp(r.EM.v - r.AM.v, 0) + ' miles a year over the limit.' : 'That is within the limit.')) : 'How many miles you really drive a year.');
    setNote('lsOFN', r.OF.v !== undefined ? (r.AM.v === undefined || r.EM.v === undefined ? m2(r.OF.v) + ' for each mile over. Type the allowed and expected miles too.' : m2(r.OF.v) + ' for each mile over the limit.') : 'The fee per extra mile in the lease, often 15 to 30 cents. Empty means no fee.');
    setNote('lsBRN', r.BR.v !== undefined ? 'Buying is compared with a ' + grp(r.BR.v, 2) + '% loan for ' + pl(T > 0 ? T : 0, 'month') + '.' : 'Empty means the lease’s own rate is used for the loan.');
    setNote('lsRVN', r.RV.v !== undefined ? 'If you bought, the car would be worth ' + m2(r.RV.v) + ' after ' + pl(T > 0 ? T : 0, 'month') + '.' : 'Type what you think the car is worth when the lease ends to see the cost of buying after resale.');
    return spend;
  }

  /* ---------- result ---------- */
  function blankResult(lab, mlab, msg) {
    $('lsLab').textContent = lab; $('lsBig').textContent = '—'; $('lsBig').parentNode.classList.remove('cc-long'); $('lsSub').textContent = msg; $('lsBody').style.display = 'none';
    $('lsMLab').textContent = mlab; $('lsMVal').textContent = '—';
  }
  function chart(S, T, cross, hasNet, price) {
    var W = 340, Ht = 230, top = 0, k;
    S.pts.forEach(function (p) { top = Math.max(top, p.lease, p.buy); });
    top = Math.max(top, 1);
    var L = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, B = 32, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(m) { return L + m / T * pw; } function Y(v) { return Tp + ph - Math.max(0, v) / top * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Cash paid so far, lease against buying, month by month" class="ls-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    function line(key, col, dash, cls) { return '<polyline class="' + cls + '" fill="none" stroke="' + col + '" stroke-width="2.4"' + (dash ? ' stroke-dasharray="5 4"' : '') + ' stroke-linejoin="round" points="' + S.pts.map(function (p) { return X(p.m).toFixed(1) + ',' + Y(p[key]).toFixed(1); }).join(' ') + '"/>'; }
    s += line('buy', '#B5761F', true, 'ls-l-buy') + line('lease', '#37503F', false, 'ls-l-lease');
    if (hasNet) s += line('net', '#6B5F52', false, 'ls-l-net');
    if (cross !== null) { var cp = S.pts[cross]; s += '<circle class="ls-dot" cx="' + X(cross).toFixed(1) + '" cy="' + Y(cp.lease).toFixed(1) + '" r="5" fill="#B5503F" stroke="#fff" stroke-width="1.5"/>'; }
    s += '<text x="' + L + '" y="' + (Ht - 9) + '" font-size="14" fill="#6B5F52">Start</text><text x="' + (W - Rr) + '" y="' + (Ht - 9) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + esc(pl(T, 'month')) + '</text></svg>';
    s += '<div class="ls-key"><span><b class="ls-sw" style="background:#37503F"></b>Lease: cash paid so far</span><span><b class="ls-sw ls-sw-dash" style="border-top-color:#B5761F"></b>Buy: cash paid so far</span>' + (hasNet ? '<span><b class="ls-sw" style="background:#6B5F52"></b>Buy, after the car’s worth</span>' : '') + (cross !== null ? '<span><b class="ls-sw" style="background:#B5503F;border-radius:50%;width:10px"></b>Buying costs less from month ' + cross + '</span>' : '') + '</div>';
    $('lsChart').innerHTML = s;
  }
  function setLab(id, html, ph) { var l = document.querySelector('label[for="' + id + '"]'); if (l && l.getAttribute('data-k') !== html) { l.innerHTML = html; l.setAttribute('data-k', html); } var e = $(id); if (e && e.getAttribute('placeholder') !== ph) e.setAttribute('placeholder', ph); }
  var SECTIONS = ['lsBar', 'lsBarKey', 'lsBarNote', 'lsSignWrap', 'lsCostWrap', 'lsMiWrap', 'lsBuyWrap', 'lsChartWrap', 'lsLadWrap', 'lsTools', 'lsHowH', 'lsHow'];
  function render() {
    show('lsPF', st.mode !== 'price'); show('lsTPF', st.mode !== 'pay'); show('lsRF', st.mode !== 'rate'); show('lsMF', st.rs === 'pct');
    setLab('lsR', st.rt === 'mf' ? 'Money factor' : st.rt === 'chg' ? 'Total rent charge of the lease <span class="unit">$</span>' : 'Lease interest rate <span class="unit">%</span>', st.rt === 'mf' ? 'e.g. 0.0025' : st.rt === 'chg' ? 'e.g. 2900' : 'e.g. 6');
    setLab('lsRes', st.rs === 'pct' ? 'Residual value <span class="unit">%</span>' : 'Residual value <span class="unit">$</span>', st.rs === 'pct' ? 'e.g. 60' : 'e.g. 21000');
    var LAB = st.mode === 'price' ? 'Price to agree on' : st.mode === 'rate' ? 'Money factor in the quote' : 'Monthly payment', MLAB = st.mode === 'price' ? 'Price' : st.mode === 'rate' ? 'Money factor' : 'Payment a month';
    var o = readAll(), r = o.r;
    if (o.empty) {
      blankResult(LAB, MLAB, o.empty); notes(o, null, 0);
      setHint(o.req ? o.req.msg : '', o.req ? o.req.at : null); return;
    }
    var i = o.i, price, L, rf = null;
    if (st.mode === 'price') {
      var q = {}, k; for (k in i) q[k] = i[k]; q.price = 1;
      price = E.priceFor(i, o.target);
      if (price === null) { blankResult(LAB, MLAB, 'That payment is too large to work out.'); notes(o, null, 0); setHint('Type a smaller payment.', 'lsTP'); return; }
      i.price = price;
    } else price = i.price;
    if (st.mode === 'rate') {
      rf = E.rateFor(i, o.target);
      if (!(rf.mf >= 0)) {
        var iS = withoutReductions(i); iS.msrp = undefined; iS.acq = 0; iS.reg = 0; var rfS = E.rateFor(iS, o.target);
        if (rfS.mf >= 0) { i = iS; rf = rfS; o.soft = { msg: 'With the extras you typed, the quote would leave nothing for the rent charge, so they are left out for now.', at: 'lsTP' }; }
      }
      if (!(rf.mf >= 0)) {
        blankResult(LAB, MLAB, 'That payment is below the car’s loss in value alone.'); notes(o, null, price);
        setHint('The car loses ' + m2(rf.dep) + ' a month (before tax) and the quote is ' + m2(o.target) + ' with tax, so it leaves nothing for the rent charge. Check the price, the residual and the payment.', 'lsTP'); return;
      }
      i.mf = rf.mf;
    }
    var reduced = false;
    L = E.lease(i);
    if (!(L.dep > 0) && L.red > 0) {
      var i2 = withoutReductions(i); var L2 = E.lease(i2);
      if (L2.dep > 0) { i = i2; L = L2; reduced = true; o.soft = { msg: 'Your down payment, trade-in and rebates add up to more than the lease costs above the end value, so they are left out for now.', at: 'lsD' }; }
    }
    if (!(L.dep > 0) && i.msrp !== undefined) {
      var i3 = Object.assign({}, i); i3.msrp = undefined; var L3 = E.lease(i3);
      if (L3.dep > 0) { i = i3; L = L3; o.soft = { msg: 'With that sticker price the value at the end would be at least what you lease, so it is left out for now.', at: 'lsM' }; }
    }
    if (!(L.dep > 0)) { blankResult(LAB, MLAB, 'The value at the end must be less than the price.'); notes(o, null, price); setHint('The car is worth ' + m2(L.residual) + ' at the end, at least what you lease (' + m2(L.cap) + '). Lower the residual or raise the price.', 'lsRes'); return; }
    notes(o, L, price);
    SECTIONS.forEach(function (id) { show(id, true); });
    var big, sub;
    if (st.mode === 'pay') { big = m2(L.pay); sub = 'For ' + pl(L.T, 'month') + ': ' + m2(L.base) + ' before tax' + (L.taxM > 0 ? ' plus ' + m2(L.taxM) + ' tax' : '') + '. Due at signing ' + m2(L.atSign) + '.'; }
    else if (st.mode === 'price') { big = m2(price); sub = 'For a payment of ' + m2(L.pay) + ' a month over ' + pl(L.T, 'month') + '. Due at signing ' + m2(L.atSign) + '.'; }
    else { big = mfs(L.mf); sub = 'The same as an APR of ' + grp(L.apr, 2) + '%. Your payment of ' + m2(L.pay) + ' a month for ' + pl(L.T, 'month') + '.'; }
    $('lsLab').textContent = LAB; $('lsBig').textContent = big; $('lsBig').parentNode.classList.toggle('cc-long', big.length > 14); $('lsSub').textContent = sub; $('lsBody').style.display = '';
    $('lsMLab').textContent = MLAB; $('lsMVal').textContent = big.length > 13 ? shortM(st.mode === 'price' ? price : L.pay) : big;
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    var loss = L.dep / L.pay * 100, rentSh = L.rent / L.pay * 100, taxSh = L.taxM / L.pay * 100;
    $('lsTip').textContent = 'Of each ' + m2(L.pay) + ' payment, ' + m2(L.dep) + ' is the car losing value, ' + m2(L.rent) + ' is the rent charge' + (L.taxM > 0 ? ' and ' + m2(L.taxM) + ' is tax.' : '.');
    $('lsBar').innerHTML = '<i class="ls-p" style="width:' + loss.toFixed(3) + '%"></i><i class="ls-i" style="width:' + rentSh.toFixed(3) + '%"></i><i class="ls-t" style="width:' + taxSh.toFixed(3) + '%"></i>';
    $('lsBarKey').innerHTML = '<span><b class="ls-sw ls-p"></b>Car losing value</span><span><b class="ls-sw ls-i"></b>Rent charge</span>' + (L.taxM > 0 ? '<span><b class="ls-sw ls-t"></b>Tax</span>' : '');
    setNote('lsBarNote', 'You lease ' + m2(L.cap) + ' and the car is worth ' + m2(L.residual) + ' at the end. The money factor ' + mfs(L.mf) + ' is an APR of ' + grp(L.apr, 2) + '%.' + (i.msrp === undefined && st.rs === 'pct' ? ' The price is used as the sticker price for the residual.' : ''));
    /* due at signing */
    var due = [['First monthly payment', m2(L.pay)]];
    if (i.down > 0) due.push(['Cash down payment', m2(i.down)]);
    if (L.feesAt > 0) due.push(['Fees paid at signing', m2(L.feesAt)]);
    if (L.upTax > 0) due.push(['Tax paid at signing', m2(L.upTax)]);
    if (i.deposit > 0) due.push(['Security deposit, given back later', m2(i.deposit)]);
    due.push(['Total due at signing', m2(L.atSign)]);
    tbl('lsSignT', ['Due at signing', 'Amount'], due, due.map(function (x, k) { return k === due.length - 1 ? 'ls-sum' : ''; }));
    /* what the lease costs */
    var cost = [['Car losing value', m2(L.dep * L.T)], ['Rent charge', m2(L.rent * L.T)]];
    if (L.taxM * L.T + L.upTax > 0) cost.push(['Tax', m2(L.taxM * L.T + L.upTax)]);
    if (L.feesAt > 0) cost.push(['Fees paid at signing', m2(L.feesAt)]);
    cost.push(['Total cost of the lease', m2(L.outlay)]);
    cost.push(['Cost of each month of driving', m2(L.outlay / L.T)]);
    cost.push(['If you buy it at the end, add', m2(L.buyout)]);
    cost.push(['Lease plus buying it', m2(L.ownAfter)]);
    tbl('lsCostT', ['If you keep it to the end', 'Amount'], cost, cost.map(function (x) { return x[0] === 'Total cost of the lease' ? 'ls-sum' : ''; }));
    var eqTxt = L.tradeEq > 0 ? ' It counts your trade-in equity of ' + m2(L.tradeEq) + '.' : '';
    setNote('lsCostNote', 'The total is all the cash you pay plus the cash down' + (L.feesAt > 0 ? ', fees' : '') + ' and tax, not the deposit, which you get back.' + eqTxt + ' Buying at the end costs the value at the end plus ' + grp((i.tax || 0) * 100, 3) + '% tax on it.');
    /* mileage */
    var hasMi = r.AM.v !== undefined;
    show('lsMiWrap', hasMi);
    if (hasMi) {
      var allowed = r.AM.v * L.T / 12, exp = r.EM.v === undefined ? null : r.EM.v * L.T / 12, over = exp === null ? null : Math.max(0, exp - allowed), fee = r.OF.v === undefined ? null : r.OF.v;
      var mrows = [['Miles allowed over the lease', grp(allowed, 0)]];
      if (exp !== null) { mrows.push(['Miles you expect to drive', grp(exp, 0)]); mrows.push(['Miles over the limit', grp(over, 0)]); }
      if (over !== null && fee !== null) { mrows.push(['Extra mileage bill', m2(over * fee)]); mrows.push(['Total cost with that bill', m2(L.outlay + over * fee)]); }
      tbl('lsMiT', ['Mileage', 'Amount'], mrows, mrows.map(function (x) { return x[0] === 'Total cost with that bill' ? 'ls-sum' : ''; }));
      var mt;
      if (exp === null) mt = 'Type the miles you expect to drive a year to see if you go over.';
      else if (over === 0) mt = 'You stay within the limit, so there is no mileage bill.';
      else if (fee === null) mt = 'You would drive ' + grp(over, 0) + ' miles over. Type the fee per extra mile to see the bill.';
      else mt = 'You would pay ' + m2(over * fee) + ' for ' + grp(over, 0) + ' extra miles. Buying the car at the end for ' + m2(L.buyout) + ' means no bill, but then you own a car with those miles.';
      setNote('lsMiNote', mt);
    }
    /* buy instead */
    var apr = r.BR.v !== undefined ? r.BR.v / 100 : L.apr / 100, Bq = E.buy(i, apr), hasRV = r.RV.v !== undefined;
    var brow = [['Paid at signing', m2(L.atSign - (i.deposit || 0)), m2(Bq.atSign + Bq.pay)], ['A month', m2(L.pay), m2(Bq.pay)], ['Months', grp(L.T, 0), grp(L.T, 0)], ['Loan interest', '—', m2(Bq.interest)], ['Total cash paid', m2(L.outlay), m2(Bq.total)]];
    if (hasRV) { brow.push(['Car worth at the end', m2(0), m2(r.RV.v)]); brow.push(['Cost after the car’s worth', m2(L.outlay), m2(Bq.total - r.RV.v)]); }
    tbl('lsBuyT', ['', 'Lease', 'Buy'], brow, brow.map(function (x) { return x[0].indexOf('Cost after') === 0 || (!hasRV && x[0] === 'Total cash paid') ? 'ls-sum' : ''; }));
    var S = E.series(i, L, Bq, hasRV ? r.RV.v : undefined);
    var bn;
    if (!hasRV) bn = 'Buying costs more cash, but you own the car at the end. Type what the car would be worth then, under Go advanced, to see the cost after resale.';
    else if (S.cross === null) bn = 'Leasing costs less than buying through the whole term, counting what the car would be worth.';
    else if (S.cross === 0) bn = 'Buying costs less than leasing from the start, counting what the car would be worth.';
    else bn = 'Leasing costs less until month ' + S.cross + '; after that buying costs less, counting what the car would be worth (' + m2(r.RV.v) + ').';
    setNote('lsBuyNote', bn + (r.BR.v === undefined ? ' The loan uses the lease’s rate of ' + grp(L.apr, 2) + '%; type your own loan rate under Go advanced.' : ''));
    chart(S, L.T, hasRV ? S.cross : null, hasRV, price);
    /* what moves the payment */
    var unit = Math.pow(10, Math.max(1, Math.floor(Math.log10(price) + 1e-12) - 1)), lad = [];
    function tryI(change, fn) { var q = {}, k; for (k in i) q[k] = i[k]; fn(q); var z = E.lease(q); if (z.dep > 0 && isFinite(z.pay)) lad.push([change, m2(z.pay), (z.pay - L.pay < -0.005 ? '−' : z.pay - L.pay > 0.005 ? '+' : '') + m2(Math.abs(z.pay - L.pay))]); }
    tryI('Price ' + m2(unit * 2) + ' lower', function (q) { q.price = Math.max(1, i.price - unit * 2); });
    tryI('Price ' + m2(unit) + ' lower', function (q) { q.price = Math.max(1, i.price - unit); });
    tryI('Price ' + m2(unit) + ' higher', function (q) { q.price = i.price + unit; });
    if (L.mf >= 0.0005) tryI('Money factor 0.0005 lower', function (q) { q.chg = undefined; q.mf = L.mf - 0.0005; });
    tryI('Money factor 0.0005 higher', function (q) { q.chg = undefined; q.mf = L.mf + 0.0005; });
    if ((i.down || 0) + unit <= i.price) tryI('Down payment ' + m2(unit) + ' higher', function (q) { q.down = (i.down || 0) + unit; });
    tbl('lsLadT', ['If this changes', 'Payment', 'Change'], lad);
    setNote('lsLadNote', 'Each line changes only that one number. A lower money factor or price is worth asking for.');
    var how = [
      'Amount you lease: price ' + m2(i.price) + (L.gross > i.price ? ' plus ' + m2(L.gross - i.price) + ' of fees and unpaid trade-in' : '') + (L.red > 0 ? ' minus ' + m2(L.red) + ' of cash down, trade-in equity and rebates' : '') + ' = ' + m2(L.cap) + '.',
      'The car loses value: (' + m2(L.cap) + ' − ' + m2(L.residual) + ') ÷ ' + L.T + ' months = ' + m2(L.dep) + ' a month.',
      'Rent charge: (' + m2(L.cap) + ' + ' + m2(L.residual) + ') × ' + mfs(L.mf) + ' = ' + m2(L.rent) + ' a month. The money factor ' + mfs(L.mf) + ' × 2400 is an APR of ' + grp(L.apr, 2) + '%.',
      'Payment before tax: ' + m2(L.dep) + ' + ' + m2(L.rent) + ' = ' + m2(L.base) + '.' + (i.tax > 0 ? (st.tx === 'all' ? ' Tax of ' + m2(L.upTax) + ' is paid once at signing.' : ' Tax: ' + grp(i.tax * 100, 3) + '% × ' + m2(L.base) + ' = ' + m2(L.taxM) + '.') : ''),
      'Monthly payment: ' + m2(L.pay) + '. Over ' + L.T + ' months that is ' + m2(L.paid) + '.'
    ];
    $('lsHow').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('lsCopyTxt').textContent = 'Car lease: ' + m2(L.pay) + ' a month for ' + pl(L.T, 'month') + ' on ' + m2(i.price) + ', money factor ' + mfs(L.mf) + ' (APR ' + grp(L.apr, 2) + '%), ends at ' + m2(L.residual) + '. Due at signing ' + m2(L.atSign) + '. Total cost ' + m2(L.outlay) + '. Estimate from calcthis.co/car-lease-calculator/';
    fitTables();
  }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  [['lsMode', 'mode'], ['lsRT', 'rt'], ['lsS', 'rs'], ['lsTX', 'tx'], ['lsFee', 'fee']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); });
  });
  var ADV = ['lsAq', 'lsRg', 'lsTr', 'lsOw', 'lsRb', 'lsDp', 'lsAM', 'lsEM', 'lsOF', 'lsBR', 'lsRV'];
  function setAdv(on) { st.adv = on; $('lsAdvBtn').classList.toggle('open', on); $('lsAdvBtnLab').textContent = on ? 'Go simple' : 'Go advanced'; show('lsAdvIn', on); }
  function resetAdv() { ADV.forEach(function (id) { $(id).value = ''; }); segSet('lsTX', 'tx', 'pay'); segSet('lsFee', 'fee', 'in'); if ($('lsAdvIn').contains(H)) parkHint(); }
  function clearAll() {
    parkHint(); ['lsP', 'lsTP', 'lsT', 'lsR', 'lsRes', 'lsM', 'lsD', 'lsX'].forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('lsMode', 'mode', 'pay'); segSet('lsRT', 'rt', 'mf'); segSet('lsS', 'rs', 'pct');
  }
  $('lsMain').closest('.card').addEventListener('input', function () { render(); });
  $('lsEx').addEventListener('click', function () {
    clearAll();
    var d = { lsP: '36000', lsM: '38000', lsT: '36', lsR: '0.0025', lsRes: '60', lsD: '2000', lsX: '6', lsAq: '795', lsRg: '400', lsAM: '12000', lsEM: '13500', lsOF: '0.25', lsBR: '6.5', lsRV: '21000' };
    Object.keys(d).forEach(function (k) { $(k).value = d[k]; });
    setAdv(true); render();
  });
  $('lsPrint').addEventListener('click', function () { window.print(); });
  $('lsClear').addEventListener('click', function () { clearAll(); setAdv(st.adv); render(); });
  $('lsAdvBtn').addEventListener('click', function () { var on = !st.adv; if (!on) resetAdv(); setAdv(on); render(); });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('lsCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('lsCur'));
    $('lsCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('lsCur').addEventListener('change', function () { st.cur = $('lsCur').value || 'USD'; st.dec = decOf(st.cur); $('lsCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* LEASE:END */
