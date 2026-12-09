CalcThis.initRefiCalc = function (kind) {
  var E = CalcThis.rfEngine, LP = CalcThis.lpEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('rfKnow')) return;
  var CASH = kind === 'cash', TU = CASH ? 12 : 1, TW = CASH ? 'years' : 'months';
  var SLUG = CASH ? 'cash-out-refinance-calculator' : 'auto-loan-refinance-calculator';
  var st = { know: 'bal', roll: CASH ? 'no' : 'yes', adv: false, cur: 'USD', dec: 2 };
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
  function sg(x) { if (!isFinite(x) || Math.abs(x) < Math.pow(10, -st.dec) / 2) return m2(0); return (x < 0 ? '−' : '+') + cf(x, st.dec); }
  function shortM(x) { var a = Math.abs(x); if (a >= 1e12) return cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return cpk(Math.round(a / 100) / 10 + 'K'); return cpk(String(Math.round(a))); }
  function grp(x, d) { return x.toLocaleString('en-US', { maximumFractionDigits: d }); }
  function pl(n, w) { return grp(n, 2) + ' ' + w + (n === 1 ? '' : 's'); }
  function span(m) { var y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(pl(y, 'year')); if (r || !y) o.push(pl(r, 'month')); return o.join(' '); }
  function pc(x) { return grp(x, 3) + '%'; }
  function ptsTxt(x) { return grp(x, 3) + ' point' + (Math.abs(x - 1) < 1e-9 ? '' : 's'); }
  var H = $('rfHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function parkHint() { $('rfMain').appendChild(H); }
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
    if (v > max) return { msg: o.name + ' must be no more than ' + grp(max, 0) + '.' };
    if (o.int && v !== Math.floor(v)) return { msg: o.name + ' must be a whole number.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (k && String(c).indexOf(' ') < 0 ? ' class="rf-n"' : '') + (k && head && head[k] ? ' data-h="' + esc(head[k]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fitTables() {
    [].forEach.call(document.querySelectorAll('#rfBody table'), function (t) {
      t.classList.remove('rf-tight', 'rf-stack');
      var wd = t.parentNode.clientWidth; if (!wd) return;
      function wide() { return t.getBoundingClientRect().width > wd + 0.5; }
      if (wide()) { t.classList.add('rf-tight'); if (wide()) t.classList.add('rf-stack'); }
    });
  }

  /* ---------- read every box ---------- */
  function readAll() {
    var o = { empty: null, req: null, soft: null };
    function need(msg, text, at) { if (!o.empty) { o.empty = msg; if (text) o.req = { msg: text, at: at }; } }
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg, at: at }; }
    function req(r, id, what, extra) {
      if (r.msg) need('Fix the ' + what + '.', r.msg, id);
      else if (r.partial) need('Finish typing the ' + what + '.', 'Finish the number.', id);
      else if (r.e) need('Type the ' + what + '.');
      else if (extra) extra(r.v);
    }
    function opt(id, cfg, tail) { var r = read(id, cfg); if (r.msg) soft(r.msg + ' ' + tail, id); return r; }
    var orig = st.know === 'orig';
    var R = read('rfRate', { name: 'The current rate', ex: '7.5', pc: true, max: 100 });
    var NR = read('rfNRate', { name: 'The new rate', ex: '5.5', pc: true, max: 100 });
    var NT = read('rfNTerm', { name: 'The new term', ex: CASH ? '30' : '60', max: CASH ? 50 : 600, int: !CASH });
    var B = read('rfBal', { name: 'The balance', ex: CASH ? '200000' : '15000' }), P = read('rfPay', { name: 'The payment', ex: CASH ? '1500' : '400' });
    var A = read('rfAmt', { name: 'The amount borrowed', ex: CASH ? '250000' : '25000' }), T = read('rfTerm', { name: 'The loan term', ex: CASH ? '30' : '60', max: CASH ? 50 : 600, int: !CASH }), L = read('rfLeft', { name: CASH ? 'The years left' : 'The months left', ex: CASH ? '24' : '36', max: CASH ? 50 : 600, int: !CASH });
    o.R = R; o.NR = NR; o.NT = NT; o.B = B; o.P = P; o.A = A; o.T = T; o.L = L;
    if (orig) {
      req(A, 'rfAmt', 'amount you borrowed', function (v) { if (!(v > 0)) need('The amount borrowed must be above zero.', 'The amount borrowed must be above zero.', 'rfAmt'); });
      req(T, 'rfTerm', 'original loan term in ' + TW, function (v) { if (!(v > 0)) need('The term must be above zero.', 'The term must be above zero.', 'rfTerm'); });
      req(L, 'rfLeft', TW + ' left', function (v) { if (!(v > 0)) need('Some time must be left.', 'Some time must be left.', 'rfLeft'); else if (T.v > 0 && v > T.v) need('Time left cannot be more than the term.', 'The time left cannot be more than the ' + grp(T.v, 2) + ' ' + TW + ' term.', 'rfLeft'); });
    } else {
      req(B, 'rfBal', CASH ? 'mortgage balance you owe' : 'amount still owed on the car', function (v) { if (!(v > 0)) need('The balance must be above zero.', 'The balance must be above zero.', 'rfBal'); });
      req(P, 'rfPay', 'payment you make now', function (v) { if (!(v > 0)) need('The payment must be above zero.', 'The payment must be above zero.', 'rfPay'); });
    }
    req(R, 'rfRate', 'current interest rate');
    req(NR, 'rfNRate', 'new interest rate');
    req(NT, 'rfNTerm', 'new loan term in ' + TW, function (v) { if (Math.round(v * TU) < 1) need('The new term must be at least 1 month.', 'The new term must be at least 1 month.', 'rfNTerm'); });
    var V = read('rfValue', { name: 'The home value', ex: '400000' });
    o.V = V;
    if (CASH) {
      if (V.msg) soft(V.msg + ' It is left out for now.', 'rfValue');
    }
    if (o.empty) return o;
    var a1 = R.v / 100, a2 = NR.v / 100, bal, pay, g = null;
    if (orig) {
      g = LP.orig(A.v, a1, T.v * TU, Math.round(L.v * TU), 'month', 'level');
      bal = g.bal; pay = g.pay;
      if (!(bal > 0)) { need('Nothing is left to refinance.', 'With that term, nothing is left to pay.', 'rfLeft'); return o; }
    } else { bal = B.v; pay = P.v; if (a1 > 0 && pay <= bal * a1 / 12 + 1e-9) { need('Your payment does not cover the interest.', 'A payment of ' + m2(pay) + ' does not cover the first month of interest, ' + m2(bal * a1 / 12) + ', so the loan would never be paid off.', 'rfPay'); return o; } }
    o.g = g; o.bal = bal; o.pay = pay; o.a1 = a1; o.a2 = a2; o.n2 = Math.max(1, Math.round(NT.v * TU));
    /* fees, cash, down payment */
    var F = opt('rfFees', { name: CASH ? 'The closing costs' : 'The fees', ex: '500' }, 'They are left out for now.'), PT = CASH ? opt('rfPts', { name: 'The points', ex: '1', pc: true, max: 100 }, 'They are left out for now.') : { e: true };
    var C = opt('rfCash', { name: CASH ? 'The cash you want' : 'The extra cash', ex: '10000' }, CASH ? 'The maximum is used for now.' : 'It is left out for now.');
    var D = CASH ? { e: true } : opt('rfDown', { name: 'The cash you put in', ex: '1000' }, 'It is left out for now.');
    o.F = F; o.PT = PT; o.C = C; o.D = D;
    o.rolled = st.roll === 'yes';
    o.closing = F.v || 0; o.pts = PT.v || 0;
    var LT = CASH ? read('rfLtv', { name: 'The loan-to-value limit', ex: '80', pc: true, max: 100 }) : { e: true };
    if (LT.msg) soft(LT.msg + ' 80 is used for now.', 'rfLtv');
    o.ltv = LT.v > 0 ? LT.v : 80; o.ltvTyped = LT.v > 0;
    var cash = 0, maxC = null;
    if (CASH && V.v > 0) { maxC = E.maxCash(V.v, o.ltv, bal, o.closing, o.pts, o.rolled); o.maxC = maxC; }
    if (CASH) {
      if (C.v !== undefined) cash = C.v;
      else if (V.v > 0) cash = Math.max(0, maxC);
      else { need('Type the home value, or the cash you want.', V.msg ? V.msg : V.partial ? 'Finish the number.' : V.v === 0 ? 'The home value must be above zero.' : null, 'rfValue'); o.needValue = true; return o; }
      o.cashAuto = C.v === undefined;
    } else cash = C.v || 0;
    o.cash = cash;
    o.fees = CASH ? o.closing + o.pts / 100 * (bal + cash) : o.closing;
    o.down = D.v || 0;
    if (o.down > 0 && bal - o.down + cash + (o.rolled ? o.fees : 0) <= 0) { soft('The cash you put in is more than the new loan. It is left out for now.', 'rfDown'); o.down = 0; }
    o.in = { B: bal, a1: a1, p1: pay, a2: a2, n2: o.n2, fees: o.fees, rolled: o.rolled, cash: cash, down: o.down };
    return o;
  }
  var last = null;

  /* ---------- notes under the boxes ---------- */
  function notes(o) {
    var orig = st.know === 'orig', R = o.R, B = o.B, P = o.P, A = o.A, T = o.T, L = o.L, NR = o.NR, NT = o.NT;
    var rate = R.v !== undefined ? R.v / 100 : null;
    setNote('rfBalNote', B.v > 0 ? 'Owed today: ' + m2(B.v) + (rate !== null ? '; about ' + m2(B.v * rate / 12) + ' of interest a month.' : '.') : 'The principal still owed, from your latest statement.');
    setNote('rfPayNote', P.v !== undefined ? m2(P.v) + ' a month' + (B.v > 0 && rate !== null ? '; ' + m2(Math.min(P.v, B.v * rate / 12)) + ' of it is interest in the first month.' : '.') : 'Principal and interest only' + (CASH ? ', without tax or insurance.' : '.'));
    setNote('rfRateNote', rate !== null ? 'About ' + grp(R.v / 12, 3) + '% a month.' : 'The yearly rate on your current loan.');
    setNote('rfAmtNote', A.v > 0 ? 'Borrowed at the start: ' + m2(A.v) + '.' : 'What the loan was for on day one.');
    setNote('rfTermNote', T.v > 0 ? (CASH ? pl(T.v, 'year') : span(T.v)) + ' in all.' : 'The full length of the loan you have now.');
    setNote('rfLeftNote', o.g ? m2(o.g.bal) + ' is still owed after ' + pl(Math.round((T.v - L.v) * TU), 'payment') + ' of ' + m2(o.g.pay) + '.' : L.v !== undefined ? (CASH ? pl(L.v, 'year') : pl(L.v, 'month')) + ' to go. Type the amount, rate and term too.' : 'Time still to run on the loan.');
    setNote('rfNRateNote', NR.v !== undefined ? (rate !== null ? (Math.abs(NR.v - R.v) < 1e-9 ? 'The same rate as now.' : ptsTxt(Math.abs(NR.v - R.v)) + (NR.v < R.v ? ' lower' : ' higher') + ' than now.') : pc(NR.v) + ' a year.') : 'The rate you are offered.');
    setNote('rfNTermNote', NT.v !== undefined ? (CASH ? pl(NT.v, 'year') + ', ' + pl(Math.round(NT.v * 12), 'payment') + '.' : span(NT.v) + '.') : (CASH ? 'The length of the new loan in years.' : 'The length of the new loan in months.'));
    var F = read('rfFees', { name: 'x', ex: '1' });
    setNote('rfFeesNote', F.v > 0 ? m2(F.v) + (st.roll === 'yes' ? ', added to the new loan.' : (CASH ? ', taken out of your cash.' : ', paid in cash.')) : (CASH ? 'Lender, title and appraisal fees. Empty means none.' : 'Origination, title and other fees. Empty means none.'));
    var C = read('rfCash', { name: 'x', ex: '1' });
    if (CASH) setNote('rfCashNote', C.v !== undefined ? m2(C.v) + ' of cash' + (o.maxC !== undefined && o.maxC !== null ? (C.v > o.maxC ? ', which is ' + m2(C.v - Math.max(0, o.maxC)) + ' above the most you can take at ' + pc(o.ltv) + '.' : '.') : '. Type the home value to check it against the limit.') : (o.maxC !== undefined && o.maxC !== null ? (o.maxC > 0 ? 'Empty means the most you can take: ' + m2(o.maxC) + '.' : 'At ' + pc(o.ltv) + ' your balance leaves no cash to take out.') : 'Empty means the most you can take. Type the home value first.'));
    else setNote('rfCashNote', C.v > 0 ? m2(C.v) + ' more than your balance, added to the new loan.' : 'Extra money you want on top of paying off the loan.');
    if (!CASH) { var D = read('rfDown', { name: 'x', ex: '1' }); setNote('rfDownNote', D.v > 0 ? m2(D.v) + ' paid now, so the new loan is smaller.' : 'Money you pay toward the balance when you refinance.'); }
    if (CASH) {
      var V = o.V, PT = read('rfPts', { name: 'x', ex: '1', pc: true, max: 100 }), LT = read('rfLtv', { name: 'x', ex: '80', pc: true, max: 100 });
      setNote('rfValueNote', V.v > 0 ? 'The home is worth ' + m2(V.v) + '.' : 'What the home would sell for today.');
      setNote('rfLtvNote', LT.v > 0 ? 'The new loan may be up to ' + pc(LT.v) + ' of the home value' + (V.v > 0 ? ': ' + m2(V.v * LT.v / 100) + '.' : '.') : 'Empty means 80, a common limit. Your lender’s limit may differ.');
      setNote('rfPtsNote', PT.v > 0 ? pc(PT.v) + ' of the new loan' + (o.cash !== undefined && o.bal ? ' is ' + m2(PT.v / 100 * (o.bal + (o.cash || 0))) + '.' : '.') : 'One point is 1% of the loan. Empty means none.');
      var h = read('rfHeloc', { name: 'x', ex: '8', pc: true, max: 100 }), ht = read('rfHTerm', { name: 'x', ex: '15', max: 50 });
      setNote('rfHelocNote', h.v !== undefined ? (o.cash > 0 ? 'A second loan of ' + m2(o.cash) + ' at ' + pc(h.v) + '.' : 'There is no cash to borrow yet, so nothing is compared.') : 'The rate on a home equity loan for the same cash.');
      setNote('rfHTermNote', ht.v !== undefined ? (h.v === undefined ? 'Type the second loan’s rate too.' : pl(ht.v, 'year') + ' for the second loan.') : 'Length of the second loan in years. Empty means 15.');
      ['rfTax:Property tax', 'rfIns:Insurance', 'rfHoa:HOA dues', 'rfPmi:PMI on the new loan'].forEach(function (q) { var id = q.split(':')[0], v = read(id, { name: 'x', ex: '1' }).v; setNote(id + 'Note', v > 0 ? m2(v) + ' a month' + (id === 'rfPmi' ? ', added to the new payment only.' : ', added to both payments.') : q.split(':')[1] + ' a month. Empty means none.'); });
    } else {
      var car = read('rfCar', { name: 'x', ex: '12000' }), days = read('rfDays', { name: 'x', ex: '20', max: 3650, int: true }), want = read('rfWant', { name: 'x', ex: '1000' });
      setNote('rfCarNote', car.v > 0 ? 'Car worth ' + m2(car.v) + (o.in ? ' against a new loan of ' + m2(Math.max(0, o.in.B - o.in.down + o.in.cash + (o.in.rolled ? o.in.fees : 0))) + '.' : '.') : 'What the car would sell for. Shows how much you owe against it.');
      setNote('rfDaysNote', days.v !== undefined ? pl(days.v, 'day') + ' of interest are added to the balance for the payoff amount.' : 'Days since your last payment. Shows the payoff amount.');
      setNote('rfWantNote', want.v > 0 ? 'The rate that saves ' + m2(want.v) + ' is worked out for you below.' : 'Type the saving you want, to see the rate it needs.');
    }
  }

  /* ---------- pictures ---------- */
  function bars(o, r) {
    var oldP = o.bal, oldI = r.cur.I, nP = r.N - (o.rolled ? o.fees : 0), nF = o.fees, nI = r.nw.I, total = Math.max(oldP + oldI, nP + nF + nI, 1);
    function seg(v, c) { return '<i class="' + c + '" style="width:' + (v / total * 100).toFixed(2) + '%"></i>'; }
    $('rfBar').innerHTML = '<p class="rf-bl">Current loan</p><div class="rf-bar" role="img" aria-label="Current loan: ' + esc(m2(oldP) + ' of balance, ' + m2(oldI) + ' of interest') + '">' + seg(oldP, 'rf-p') + seg(oldI, 'rf-i') + '</div><p class="rf-bl">New loan</p><div class="rf-bar" role="img" aria-label="New loan: ' + esc(m2(nP) + ' of balance and cash, ' + m2(nF) + ' of fees, ' + m2(nI) + ' of interest') + '">' + seg(nP, 'rf-p') + seg(nF, 'rf-f') + seg(nI, 'rf-i') + '</div>';
    $('rfBarKey').innerHTML = '<span><b class="rf-sw rf-p"></b>Balance' + (o.cash > 0 ? ' and cash' : '') + '</span><span><b class="rf-sw rf-f"></b>Fees</span><span><b class="rf-sw rf-i"></b>Interest</span>';
    setNote('rfBarNote', 'Current: ' + m2(oldP) + ' + ' + m2(oldI) + ' interest = ' + m2(oldP + oldI) + '. New: ' + m2(nP) + ' + ' + m2(nF) + ' fees + ' + m2(nI) + ' interest = ' + m2(nP + nF + nI) + '.');
  }
  function chart(o, r) {
    var n1 = r.cur.rows.length - 1, n2 = r.nw.rows.length - 1, T = Math.max(n1, n2, 1), top = Math.max(r.cur.rows[0], r.nw.rows[0], 1);
    var W = 340, Ht = 230, Lf = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, Bt = 32, pw = W - Lf - Rr, ph = Ht - Tp - Bt;
    function X(m) { return Lf + m / T * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    function pts(rows) { var step = Math.max(1, Math.floor(rows.length / 150)), p = []; rows.forEach(function (b, i) { if (i % step === 0 || i === rows.length - 1) p.push(X(i).toFixed(1) + ',' + Y(b).toFixed(1)); }); return p.join(' '); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Balance owed month by month, current loan and new loan" class="rf-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + Lf + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (Lf - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    s += '<polyline class="rf-l-cur" fill="none" stroke="#6B5F52" stroke-width="2" stroke-dasharray="6 4" points="' + pts(r.cur.rows) + '"/>';
    s += '<polyline class="rf-l-new" fill="none" stroke="#B5761F" stroke-width="3" stroke-linejoin="round" points="' + pts(r.nw.rows) + '"/>';
    var cross = null, k;
    for (k = 1; k <= Math.min(n1, n2); k++) if (r.nw.rows[k] < r.cur.rows[k] - 0.005 && r.nw.rows[k - 1] >= r.cur.rows[k - 1] - 0.005 && r.nw.rows[0] > r.cur.rows[0]) { cross = k; break; }
    var marks = [];
    if (r.be && r.be > 0 && r.be <= T) { s += '<line class="rf-l-be" x1="' + X(r.be).toFixed(1) + '" x2="' + X(r.be).toFixed(1) + '" y1="' + Tp + '" y2="' + (Tp + ph) + '" stroke="#37503F" stroke-width="2" stroke-dasharray="3 3"/>'; marks.push('<span><b class="rf-sw" style="background:#37503F"></b>Break-even, month ' + r.be + '</span>'); }
    if (cross) { s += '<circle class="rf-l-x" cx="' + X(cross).toFixed(1) + '" cy="' + Y(r.nw.rows[cross]).toFixed(1) + '" r="5" fill="#8F5C13"/>'; marks.push('<span><b class="rf-sw" style="background:#8F5C13"></b>New loan owes less from month ' + cross + '</span>'); }
    s += '<text x="' + Lf + '" y="' + (Ht - 9) + '" font-size="14" fill="#6B5F52">Now</text><text x="' + (W - Rr) + '" y="' + (Ht - 9) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + esc(T < 24 ? pl(T, 'month') : T % 12 ? Math.floor(T / 12) + 'y ' + T % 12 + 'm' : pl(T / 12, 'year')) + '</text></svg>';
    s += '<div class="rf-key"><span><b class="rf-sw" style="background:#6B5F52"></b>Current loan</span><span><b class="rf-sw" style="background:#B5761F"></b>New loan</span>' + marks.join('') + '</div>';
    $('rfChart').innerHTML = s;
  }

  /* ---------- result ---------- */
  var SECTIONS = ['rfCmpWrap', 'rfBarWrap', 'rfChartWrap', 'rfKeepWrap', 'rfLadWrap', 'rfNowWrap', 'rfCarWrap', 'rfWantWrap', 'rfCashWrap', 'rfTrueWrap', 'rfHelWrap', 'rfTools', 'rfHowH', 'rfHow'];
  var LAB = CASH ? 'Cash in hand' : 'New monthly payment';
  function blankResult(msg) {
    $('rfLab').textContent = LAB; $('rfBig').textContent = '—'; $('rfBig').parentNode.classList.remove('cc-long'); $('rfSub').textContent = msg; $('rfBody').style.display = 'none';
    $('rfMLab').textContent = LAB; $('rfMVal').textContent = '—'; last = null;
  }
  function render() {
    show('rfBalF', st.know === 'bal'); show('rfOrigF', st.know === 'orig');
    var o = readAll();
    notes(o);
    if (o.empty) {
      setHint(o.req ? o.req.msg : '', o.req ? o.req.at : null);
      blankResult(o.empty);
      return;
    }
    var r = E.refi(o.in);
    if (r.bad) { setHint('The new loan would be nothing. Lower the cash you put in.', 'rfDown'); blankResult('The new loan would be nothing.'); return; }
    if (!r.cur.done) { setHint('Your current payment would not finish the loan within 100 years.', 'rfPay'); blankResult('The current loan does not finish.'); return; }
    if (!r.nw.done) { setHint('The new loan did not finish. Check the new term.', 'rfNTerm'); blankResult('The new loan does not finish.'); return; }
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    var cur = r.cur, nw = r.nw, N = r.N, p2 = r.p2, p1 = o.pay;
    var extra = CASH ? (read('rfTax', { name: 'x', ex: '1' }).v || 0) + (read('rfIns', { name: 'x', ex: '1' }).v || 0) + (read('rfHoa', { name: 'x', ex: '1' }).v || 0) : 0, pmi = CASH ? (read('rfPmi', { name: 'x', ex: '1' }).v || 0) : 0;
    var cashIn = CASH ? o.cash - (o.rolled ? 0 : o.fees) : o.cash;
    last = { o: o, r: r };
    /* headline */
    var diff = p2 - p1, dTxt = Math.abs(diff) < Math.pow(10, -st.dec) / 2 ? 'the same payment as now' : m2(Math.abs(diff)) + (diff < 0 ? ' less' : ' more') + ' a month than now';
    if (CASH) {
      $('rfBig').textContent = m2(cashIn); $('rfSub').textContent = 'New loan ' + m2(N) + ', payment ' + m2(p2) + ' a month, ' + dTxt + '.';
      $('rfLab').textContent = LAB; $('rfMLab').textContent = LAB; $('rfMVal').textContent = m2(cashIn);
    } else {
      $('rfBig').textContent = m2(p2); $('rfSub').textContent = pl(o.n2, 'payment') + ' at ' + pc(NR_v(o)) + ', ' + dTxt + '.';
      $('rfLab').textContent = LAB; $('rfMLab').textContent = LAB; $('rfMVal').textContent = m2(p2);
    }
    $('rfBig').parentNode.classList.toggle('cc-long', $('rfBig').textContent.length > 18);
    var tip;
    if (r.net > 0.005) tip = 'Over the whole loan you would come out ' + m2(r.net) + ' ahead' + (CASH && o.cash > 0 ? ' after taking ' + m2(o.cash) + ' of cash' : '') + '.';
    else if (r.net < -0.005) tip = 'Over the whole loan this costs ' + m2(-r.net) + ' more' + (CASH && o.cash > 0 ? ' while you take ' + m2(o.cash) + ' of cash out' : '') + '.';
    else tip = 'Over the whole loan the cost is the same.';
    if (o.fees > 0) tip += r.be === null ? ' The fees of ' + m2(o.fees) + ' never pay back from a lower payment, because the payment does not fall.' : r.be === 0 ? '' : ' The fees of ' + m2(o.fees) + ' pay back after ' + pl(r.be, 'month') + ' of lower payments' + (r.be > o.n2 ? ', which is longer than the new loan.' : '.');
    if (CASH && o.maxC !== undefined && o.maxC !== null && o.cash > Math.max(0, o.maxC) + 0.005) tip += ' The cash is above the limit at ' + pc(o.ltv) + '.';
    $('rfTip').textContent = tip; show('rfTip', true);
    $('rfBody').style.display = '';
    /* compare table */
    var rows = [
      ['Loan amount', m2(o.bal), m2(N), sg(N - o.bal)],
      ['Interest rate', pc(o.a1 * 100), pc(o.a2 * 100), (o.a2 - o.a1 >= 0 ? '+' : '−') + ptsTxt(Math.abs(o.a2 - o.a1) * 100)],
      ['Time left', span(cur.n), span(o.n2), (o.n2 - cur.n >= 0 ? '+' : '−') + span(Math.abs(o.n2 - cur.n))],
      ['Monthly payment', m2(p1), m2(p2), sg(diff)]
    ];
    if (extra > 0 || pmi > 0) rows.push(['Payment with extra costs', m2(p1 + extra), m2(p2 + extra + pmi), sg(p2 + pmi - p1)]);
    rows.push(['Total interest', m2(cur.I), m2(nw.I), sg(nw.I - cur.I)]);
    rows.push(['Total of payments', m2(cur.T), m2(nw.T), sg(nw.T - cur.T)]);
    rows.push(['Fees and costs', m2(0), m2(o.fees), sg(o.fees)]);
    rows.push(['Paid up front', m2(0), m2(r.upfront), sg(r.upfront)]);
    if (o.cash > 0) rows.push(['Cash you take out', m2(0), m2(o.cash), sg(o.cash)]);
    rows.push(['Net over the life', '', '', sg(r.net)]);
    tbl('rfCmpT', ['', 'Current loan', 'New loan', 'Difference'], rows, rows.map(function (q, i) { return i === rows.length - 1 ? 'rf-sum' : ''; }));
    setNote('rfCmpKey', 'Net is what the current loan would still cost, minus what the new one costs including fees paid up front' + (o.cash > 0 ? ', plus the cash you take out' : '') + '. A positive number means the new loan is cheaper.');
    bars(o, r); chart(o, r);
    /* shortest term that keeps the payment */
    var kt = E.keepTerm(N, o.a2, p1);
    setNote('rfKeepNote', kt === null ? 'At ' + pc(o.a2 * 100) + ' the new loan cannot be paid off by ' + m2(p1) + ' a month.' : 'Keep paying ' + m2(p1) + ' a month and the new loan is gone in ' + span(kt) + (kt < cur.n ? ', ' + span(cur.n - kt) + ' sooner than now.' : kt > cur.n ? ', ' + span(kt - cur.n) + ' later than now.' : ', the same time as now.'));
    /* ladder */
    var terms = CASH ? [10, 15, 20, 25, 30] : [24, 36, 48, 60, 72, 84], lad = terms.map(function (t) {
      var n = Math.round(t * TU), pp = E.pmt(N, o.a2, n), ii = pp * n - N, x = {}, k; for (k in o.in) x[k] = o.in[k]; x.n2 = n;
      var rr = E.refi(x);
      return [CASH ? t + ' years' : t + ' months', m2(pp), m2(ii), sg(rr.net), t];
    });
    tbl('rfLadT', ['New term', 'Payment', 'Interest', 'Net vs now'], lad.map(function (q) { return q.slice(0, 4); }), lad.map(function (q) { return Math.round(q[4] * TU) === o.n2 ? 'rf-sum' : ''; }));
    [].forEach.call($('rfLadT').querySelectorAll('tbody tr'), function (tr, i) { tr.className += ' rf-click'; tr.addEventListener('click', function () { $('rfNTerm').value = String(lad[i][4]); render(); }); });
    setNote('rfLadKey', 'Click a row to use that term. All rows use the new rate and the same fees' + (o.cash > 0 ? ' and cash' : '') + '.');
    /* payoff, car, rate solver (auto) */
    if (!CASH) {
      var days = read('rfDays', { name: 'x', ex: '20', max: 3650, int: true }), car = read('rfCar', { name: 'x', ex: '12000' }), want = read('rfWant', { name: 'x', ex: '1000' });
      show('rfNowWrap', days.v !== undefined);
      if (days.v !== undefined) { var po = E.payoff(o.bal, o.a1, days.v); tbl('rfNowT', null, [['Balance owed', m2(o.bal)], ['Interest for ' + pl(days.v, 'day'), m2(po - o.bal)], ['Payoff amount', m2(po)]], ['', '', 'rf-sum']); setNote('rfNowKey', 'The payoff amount is the figure the new lender sends to the old one. Ask your lender for the exact amount on the day.'); }
      show('rfCarWrap', car.v > 0);
      if (car.v > 0) { var eq = car.v - N; tbl('rfCarT', null, [['Car value', m2(car.v)], ['Current loan', m2(o.bal)], ['New loan', m2(N)], ['New loan as a share of the value', pc(N / car.v * 100)], [eq < 0 ? 'You would owe more than the car is worth by' : 'Value left after the new loan', m2(Math.abs(eq))]], ['', '', '', '', 'rf-sum']); setNote('rfCarKey', eq < 0 ? 'The new loan is bigger than the car’s value. Lenders often look at this ratio before they approve a refinance.' : 'The car is worth more than the new loan.'); }
      show('rfWantWrap', want.v > 0);
      if (want.v > 0) { var nr = E.rateFor(o.in, want.v), t2; if (nr === null) t2 = 'Even at 0% the new loan would not save ' + m2(want.v) + '.'; else if (nr >= 1) t2 = 'The new loan would save ' + m2(want.v) + ' even at 100%.'; else t2 = 'To save ' + m2(want.v) + ' over the whole loan, the new rate must be ' + pc(Math.round(nr * 100000) / 1000) + ' or lower.'; setNote('rfWantKey', t2); $('rfWantKey').setAttribute('data-r', nr === null ? '' : String(Math.round(nr * 100000) / 1000)); }
    } else {
      /* cash steps, true cost of the cash, second loan */
      var V = o.V, stp = [];
      if (V.v > 0) { stp.push(['Home value', m2(V.v)], ['Loan limit (' + pc(o.ltv) + ')', m2(V.v * o.ltv / 100)], ['Current mortgage balance', m2(o.bal)], ['Most cash you can take', m2(Math.max(0, o.maxC))]); }
      stp.push(['Cash you take', m2(o.cash)], [o.rolled ? 'Costs added to the new loan' : 'Costs taken from the cash', m2(o.fees)], ['Cash in hand', m2(cashIn)]);
      tbl('rfCashT', null, stp, stp.map(function (q, i) { return i === stp.length - 1 ? 'rf-sum' : ''; }));
      setNote('rfCashKey', V.v > 0 ? (o.maxC < 0 ? 'At ' + pc(o.ltv) + ' the limit is below your balance, so no cash can be taken.' : 'The limit leaves ' + m2(Math.max(0, o.maxC)) + ' of cash' + (o.rolled ? ' after the costs added to the loan.' : '.')) : 'Type the home value to see the most cash you can take at the limit.');
      show('rfTrueWrap', o.cash > 0);
      if (o.cash > 0) {
        var N0 = N - o.cash, p0 = E.pmt(N0, o.a2, o.n2), i0 = p0 * o.n2 - N0, p9 = p2, i9 = nw.I;
        tbl('rfTrueT', ['', 'Without the cash', 'With the cash', 'Difference'], [['New loan', m2(N0), m2(N), sg(o.cash)], ['Monthly payment', m2(p0), m2(p9), sg(p9 - p0)], ['Total interest', m2(i0), m2(i9), sg(i9 - i0)]], ['', '', 'rf-sum']);
        setNote('rfTrueKey', 'Taking ' + m2(o.cash) + ' costs ' + m2(i9 - i0) + ' of extra interest, which is ' + m2((i9 - i0) / o.cash * 100) + ' for every ' + m2(100) + ' you take.');
      }
      var h = read('rfHeloc', { name: 'x', ex: '8', pc: true, max: 100 }), ht = read('rfHTerm', { name: 'x', ex: '15', max: 50 });
      show('rfHelWrap', h.v !== undefined && o.cash > 0);
      if (h.v !== undefined && o.cash > 0) {
        var hn = Math.max(1, Math.round((ht.v > 0 ? ht.v : 15) * 12)), hp = E.pmt(o.cash, h.v / 100, hn), hi = hp * hn - o.cash;
        tbl('rfHelT', ['', 'Cash-out refinance', 'Keep your loan, add a second one'], [['Monthly payment', m2(p2), m2(p1 + hp)], ['Total interest', m2(nw.I), m2(cur.I + hi)], ['Fees and costs', m2(o.fees), m2(0)], ['Cash you take out', m2(o.cash), m2(o.cash)]], []);
        setNote('rfHelKey', 'The second loan is ' + m2(o.cash) + ' at ' + pc(h.v) + ' over ' + span(hn) + ', with no fees. Your current loan stays as it is.');
      }
    }
    /* steps */
    var how = ['Current loan: ' + m2(o.bal) + ' at ' + pc(o.a1 * 100) + ' paid at ' + m2(p1) + ' a month takes ' + span(cur.n) + ' and ' + m2(cur.I) + ' of interest.',
      'New loan = ' + m2(o.bal) + (o.down > 0 ? ' − ' + m2(o.down) : '') + (o.cash > 0 ? ' + ' + m2(o.cash) : '') + (o.rolled && o.fees > 0 ? ' + ' + m2(o.fees) : '') + ' = ' + m2(N) + '.',
      'Payment = ' + m2(N) + ' × r ÷ (1 − (1 + r)^−' + o.n2 + ') with r = ' + pc(o.a2 * 100) + ' ÷ 12, which is ' + m2(p2) + ' a month and ' + m2(nw.I) + ' of interest.',
      'Net = ' + m2(cur.T) + ' − (' + m2(nw.T) + ' + ' + m2(r.upfront) + ' paid up front)' + (o.cash > 0 ? ' + ' + m2(o.cash) + ' cash' : '') + ' = ' + sg(r.net) + '.'];
    if (o.fees > 0) how.push(r.be === null ? 'Break-even: the payment does not fall, so the fees do not pay back.' : 'Break-even = ' + m2(o.fees) + ' ÷ ' + m2(r.s) + ' saved a month = ' + pl(r.be, 'month') + '.');
    $('rfHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('rfCopyTxt').textContent = [(CASH ? 'Cash-out refinance' : 'Auto loan refinance'), 'Current: ' + m2(o.bal) + ' at ' + pc(o.a1 * 100) + ', ' + m2(p1) + ' a month, ' + span(cur.n) + ' left, ' + m2(cur.I) + ' interest', 'New: ' + m2(N) + ' at ' + pc(o.a2 * 100) + ' for ' + span(o.n2) + ', ' + m2(p2) + ' a month, ' + m2(nw.I) + ' interest', (CASH ? 'Cash in hand: ' + m2(cashIn) : 'Payment change: ' + sg(diff) + ' a month'), 'Net over the life: ' + sg(r.net) + (r.be ? ', break-even ' + pl(r.be, 'month') : '')].join('\n');
    show('rfCashWrap', CASH); show('rfCmpWrap', true); show('rfBarWrap', true); show('rfChartWrap', true); show('rfKeepWrap', true); show('rfLadWrap', true); show('rfTools', true); show('rfHowH', true); show('rfHow', true);
    fitTables();
  }
  function NR_v(o) { return o.a2 * 100; }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  [['rfKnow', 'know'], ['rfRoll', 'roll']].forEach(function (q) { [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var ADV = CASH ? ['rfHeloc', 'rfHTerm', 'rfTax', 'rfIns', 'rfHoa', 'rfPmi'] : ['rfCar', 'rfDays', 'rfWant'];
  var ALL = ['rfBal', 'rfPay', 'rfAmt', 'rfTerm', 'rfLeft', 'rfRate', 'rfNRate', 'rfNTerm', 'rfFees', 'rfCash'].concat(CASH ? ['rfValue', 'rfLtv', 'rfPts'] : ['rfDown']).concat(ADV);
  function setAdv(on) { st.adv = on; $('rfAdvBtn').classList.toggle('open', on); $('rfAdvBtnLab').textContent = on ? 'Go simple' : 'Go advanced'; show('rfAdvIn', on); }
  function resetAdv() { if ($('rfAdvIn').contains(H)) parkHint(); ADV.forEach(function (id) { $(id).value = ''; }); }
  function clearAll() { parkHint(); ALL.forEach(function (id) { $(id).value = ''; }); segSet('rfKnow', 'know', 'bal'); segSet('rfRoll', 'roll', CASH ? 'no' : 'yes'); }
  $('rfMain').closest('.card').addEventListener('input', function () { render(); });
  [].forEach.call($('rfChips').querySelectorAll('button'), function (b) { b.addEventListener('click', function () { $('rfNTerm').value = b.getAttribute('data-v'); render(); }); });
  $('rfEx').addEventListener('click', function () {
    clearAll(); resetAdv();
    var v = CASH ? { rfValue: '400000', rfBal: '220000', rfPay: '1500', rfRate: '7', rfNRate: '6', rfNTerm: '30', rfFees: '6000' } : { rfBal: '18000', rfPay: '450', rfRate: '12', rfNRate: '5.5', rfNTerm: '48', rfFees: '300' };
    Object.keys(v).forEach(function (k) { $(k).value = v[k]; });
    render();
  });
  $('rfClear').addEventListener('click', function () { clearAll(); render(); });
  $('rfAdvBtn').addEventListener('click', function () { var on = !st.adv; if (!on) resetAdv(); setAdv(on); render(); });
  $('rfPrint').addEventListener('click', function () { window.print(); });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('rfCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('rfCur'));
    $('rfCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('rfCur').addEventListener('change', function () { st.cur = $('rfCur').value || 'USD'; st.dec = decOf(st.cur); $('rfCur').querySelector('.csel-val').textContent = st.cur; render(); });
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
