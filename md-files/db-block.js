/* DEBT:BEGIN */
/* =========================================================
   DEBT PAYOFF calculator (/debt-payoff-calculator/). Competitors opened live and notes: md-files/calcthis-debtpayoff-research.md.
   Model: each month interest = balance x rate / 12, then the payment is taken. Every debt gets its minimum first; the rest of the monthly total goes
   to one debt at a time (highest rate, smallest balance or the user's own order). Money of a debt that is gone moves on (or not, by choice).
   A loan keeps its typed payment; a card's minimum falls with its balance (same share of the balance as in month 1, at least 25 or the typed amount if lower).
   ========================================================= */
/* DEBT-ENGINE:START */
CalcThis.dbEngine = (function () {
  var MAX = 1200;
  function rateAt(d, m) { return d.promoM >= m ? d.promoApr : d.apr; }
  function prep(debts) {
    return debts.map(function (d) {
      var x = {}; for (var k in d) x[k] = d[k];
      var o1 = d.bal + d.bal * rateAt(d, 1) / 12;
      x.owed1 = o1; x.pct = o1 > 0 ? d.min / o1 : 0; x.min0 = Math.min(o1, d.min);
      return x;
    });
  }
  function minimum(d, owed) {
    var v = d.kind === 'card' ? Math.max(Math.min(d.min, 25), d.pct * owed) : d.min;
    return Math.min(owed, v);
  }
  function priority(debts, bal, order, m) {
    var ix = debts.map(function (d, i) { return i; });
    if (order === 'mine') return ix;
    return ix.sort(function (a, b) {
      if (order === 'small') return (bal[a] - bal[b]) || (rateAt(debts[b], m) - rateAt(debts[a], m)) || (a - b);
      return (rateAt(debts[b], m) - rateAt(debts[a], m)) || (bal[a] - bal[b]) || (a - b);
    });
  }
  /* o: {mode:'budget'|'min', budget, order, roll (default true), extras:{month:amount}, yearly, max} */
  function simulate(debts0, o) {
    var debts = prep(debts0), n = debts.length, bal = debts.map(function (d) { return d.bal; });
    var per = debts.map(function () { return { interest: 0, paid: 0, month: null }; });
    var rows = [], interest = 0, paid = 0, short = false, max = o.max || MAX, extras = o.extras || {}, roll = o.roll !== false, m, i, k;
    for (m = 1; m <= max; m++) {
      var I = [], owed = [], mins = [], pay = [], sumMin = 0, closed = 0;
      for (i = 0; i < n; i++) {
        I[i] = bal[i] * rateAt(debts[i], m) / 12;
        owed[i] = bal[i] + I[i];
        mins[i] = owed[i] > 0 ? minimum(debts[i], owed[i]) : 0;
        sumMin += mins[i]; pay[i] = 0;
        if (m > 1 && bal[i] === 0) closed += debts[i].min0;
      }
      var add = (extras[m] || 0) + (o.yearly && m % 12 === 0 ? o.yearly : 0);
      var avail = o.mode === 'min' ? sumMin + add : (roll ? o.budget : o.budget - closed) + add;
      if (o.mode !== 'min' && sumMin > avail + 0.005) short = true;
      var pr = priority(debts, bal, o.order || 'high', m);
      for (k = 0; k < n; k++) { i = pr[k]; pay[i] = Math.min(mins[i], Math.max(0, avail)); avail -= pay[i]; }
      for (k = 0; k < n; k++) {
        i = pr[k];
        var more = Math.min(owed[i] - pay[i], Math.max(0, avail));
        if (more > 0) { pay[i] += more; avail -= more; }
      }
      var tp = 0, ti = 0, tb = 0;
      for (i = 0; i < n; i++) {
        var left = owed[i] - pay[i]; if (left < 0.005) left = 0;
        bal[i] = left;
        per[i].interest += I[i]; per[i].paid += pay[i];
        if (left === 0 && per[i].month === null) per[i].month = m;
        if (left > 0) per[i].month = null;
        tp += pay[i]; ti += I[i]; tb += left;
      }
      interest += ti; paid += tp;
      rows.push({ m: m, pay: pay, interest: ti, paid: tp, bal: tb, each: bal.slice() });
      if (tb === 0) return { done: true, months: m, interest: interest, paid: paid, per: per, rows: rows, short: short };
      if (!(tb < 1e13)) break;
    }
    return { done: false, months: null, interest: interest, paid: paid, per: per, rows: rows, short: short };
  }
  function firstMonth(debts0) {
    var min = 0, int = 0, bal = 0;
    prep(debts0).forEach(function (d) { min += d.min0; int += d.bal * rateAt(d, 1) / 12; bal += d.bal; });
    return { min: min, interest: int, bal: bal };
  }
  function neededFor(debts, N, order, o) {
    o = o || {};
    var f = firstMonth(debts), lo = 0, hi = f.bal * 1.2 + f.min + 100, i;
    function ok(b) { var s = simulate(debts, { mode: 'budget', budget: b, order: order, roll: o.roll, extras: o.extras, yearly: o.yearly, max: N }); return s.done && !s.short; }
    for (i = 0; i < 40 && !ok(hi); i++) hi *= 2;
    if (!ok(hi)) return null;
    for (i = 0; i < 70; i++) { var mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  /* one new loan of P: {rate (fraction a year), months or pay, fee paid upfront}; apr counts the fee */
  function consolidate(P, t) {
    var i = t.rate / 12, pay = t.pay;
    if (pay === undefined) pay = i > 0 ? P * i / (1 - Math.pow(1 + i, -t.months)) : P / t.months;
    var s = simulate([{ bal: P, apr: t.rate, min: pay, kind: 'loan', promoApr: 0, promoM: 0 }], { mode: 'budget', budget: pay, order: 'high' });
    if (!s.done) return { done: false, pay: pay };
    var apr = t.rate;
    if (t.fee > 0) {
      var net = P - t.fee, lo = 0, hi = 1, k, mid;
      var pv = function (j) { var v = 0, d = 1, m; for (m = 0; m < s.rows.length; m++) { d *= 1 + j; v += s.rows[m].paid / d; } return v; };
      for (k = 0; k < 40 && pv(hi) > net; k++) hi *= 2;
      for (k = 0; k < 90; k++) { mid = (lo + hi) / 2; if (pv(mid) > net) lo = mid; else hi = mid; }
      apr = hi * 12;
    }
    return { done: true, pay: pay, months: s.months, interest: s.interest, fee: t.fee, total: s.paid + t.fee, apr: apr };
  }
  return { MAX: MAX, rateAt: rateAt, minimum: minimum, priority: priority, simulate: simulate, firstMonth: firstMonth, neededFor: neededFor, consolidate: consolidate };
})();
/* DEBT-ENGINE:END */

CalcThis.initDebtCalc = function () {
  var E = CalcThis.dbEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('dbDebts')) return;
  var MAXC = 20, MAXE = 10;
  var st = { mode: 'budget', order: 'high', roll: 'yes', lk: 'term', adv: false, cur: 'USD', dec: 2, n: 0, e: 0, all: false };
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
  function span(m) {
    if (m === null) return 'Over 100 years';
    var y = Math.floor(m / 12), r = m % 12, o = [];
    if (y) o.push(pl(y, 'year')); if (r || !y) o.push(pl(r, 'month'));
    return o.join(' ');
  }
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var NOW = new Date();
  function when(m) { if (m === null) return '—'; var t = NOW.getFullYear() * 12 + NOW.getMonth() + m; return MN[t % 12] + ' ' + Math.floor(t / 12); }
  function whenS(m) { if (m === null) return '—'; var t = NOW.getFullYear() * 12 + NOW.getMonth() + m; return MN[t % 12].slice(0, 3) + ' ' + Math.floor(t / 12); }
  var chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var KINDS = [['loan', 'Loan: the payment stays the same'], ['card', 'Card: the minimum falls with the balance']];
  var ONAME = { high: 'Highest rate first', small: 'Smallest balance first', mine: 'My order' };
  var H = $('dbHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.db-pair') || el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
    else if (!m) parkHint();
  }
  function parkHint() { $('dbMain').appendChild(H); }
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
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (k && String(c).indexOf(' ') < 0 ? ' class="db-n"' : '') + (k && head && head[k] ? ' data-h="' + esc(head[k]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fitTables() {
    [].forEach.call(document.querySelectorAll('#dbBody table'), function (t) {
      t.classList.remove('db-tight', 'db-stack');
      var wd = t.parentNode.clientWidth; if (!wd) return;
      function wide() { return t.getBoundingClientRect().width > wd + 0.5; }
      if (wide()) { t.classList.add('db-tight'); if (wide()) t.classList.add('db-stack'); }
    });
  }

  /* ---------- debt rows ---------- */
  function fld(id, label, unit, ph, mode) { return '<div class="fld"><label class="lab" for="' + id + '">' + label + (unit ? ' <span class="unit">' + unit + '</span>' : '') + '</label><div class="inp"><input id="' + id + '" type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" placeholder="' + ph + '"></div></div>'; }
  function nt(id) { return '<p class="av-note" id="' + id + '" style="display:none"></p>'; }
  function debtRows() { return [].slice.call($('dbDebts').children); }
  function nums() { return debtRows().map(function (r) { return +r.getAttribute('data-n'); }); }
  function renumber() {
    var rows = debtRows();
    rows.forEach(function (row, i) {
      row.querySelector('.db-h span').textContent = 'Debt ' + (i + 1);
      row.querySelector('.db-rm').style.display = rows.length > 1 ? '' : 'none';
      row.querySelector('.db-up').style.display = (st.order === 'mine' && st.adv && i > 0) ? '' : 'none';
    });
    show('dbAddDebt', rows.length < MAXC);
  }
  function addDebt() {
    if (debtRows().length >= MAXC) return null;
    var n = ++st.n, div = document.createElement('div');
    div.className = 'db-card'; div.setAttribute('data-n', n);
    div.innerHTML = '<p class="db-h"><span></span><span class="db-btns"><button class="linkbtn db-up" type="button">Move up</button><button class="linkbtn db-rm" type="button">Remove</button></span></p>' +
      fld('dbN' + n, 'Name (optional)', '', 'e.g. Car loan', 'text') + nt('dbNN' + n) +
      fld('dbB' + n, 'Balance you owe', '$', 'e.g. 8,000') + nt('dbBN' + n) +
      fld('dbR' + n, 'Interest rate (APR)', '%', 'e.g. 18') + nt('dbRN' + n) +
      fld('dbM' + n, 'Minimum payment a month', '$', 'e.g. 200') + nt('dbMN' + n) +
      '<div class="db-advc" style="display:none">' +
      '<div class="fld"><span class="lab">Kind of debt</span><div class="csel" id="dbK' + n + '" data-value="loan"><button type="button" class="csel-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Kind of debt"><span class="csel-val">' + KINDS[0][1] + '</span>' + chev + '</button><div class="csel-panel" role="listbox">' + KINDS.map(function (o, i) { return '<button type="button" class="csel-opt' + (i ? '' : ' on') + '" role="option" aria-selected="' + (i ? 'false' : 'true') + '" data-value="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div></div>' + nt('dbKN' + n) +
      fld('dbPR' + n, 'Promo rate now (optional)', '%', 'e.g. 0') + nt('dbPRN' + n) +
      fld('dbPM' + n, 'Months left on the promo', '', 'e.g. 12', 'numeric') + nt('dbPMN' + n) +
      '</div>';
    $('dbDebts').appendChild(div);
    CalcThis.initCsel($('dbK' + n));
    $('dbK' + n).addEventListener('change', render);
    div.querySelector('.db-rm').addEventListener('click', function () { if (div.contains(H)) parkHint(); div.remove(); renumber(); render(); });
    div.querySelector('.db-up').addEventListener('click', function () { var p = div.previousElementSibling; if (p) { $('dbDebts').insertBefore(div, p); renumber(); render(); } });
    div.querySelector('.db-advc').style.display = st.adv ? '' : 'none';
    renumber();
    if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
    return n;
  }
  function extraRows() { return [].slice.call($('dbExtras').children); }
  function addExtra() {
    if (extraRows().length >= MAXE) return null;
    var n = ++st.e, div = document.createElement('div');
    div.className = 'db-ex1'; div.setAttribute('data-n', n);
    div.innerHTML = '<p class="db-h"><span>One-off payment</span><span class="db-btns"><button class="linkbtn db-rm" type="button">Remove</button></span></p>' + fld('dbXA' + n, 'Extra amount', '$', 'e.g. 1,000') + fld('dbXM' + n, 'In which month (1 = next payment)', '', 'e.g. 6', 'numeric') + nt('dbXN' + n);
    $('dbExtras').appendChild(div);
    div.querySelector('.db-rm').addEventListener('click', function () { if (div.contains(H)) parkHint(); div.remove(); show('dbAddExtra', extraRows().length < MAXE); render(); });
    show('dbAddExtra', extraRows().length < MAXE);
    if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
    return n;
  }

  /* ---------- read every box ---------- */
  function readDebt(n, idx, o) {
    var label = 'Debt ' + (idx + 1);
    var name = $('dbN' + n).value.trim().slice(0, 30);
    var B = read('dbB' + n, { name: 'The balance', ex: '8000' });
    var R = read('dbR' + n, { name: 'The interest rate', ex: '18', pc: true, max: 100 });
    var M = read('dbM' + n, { name: 'The minimum payment', ex: '200' });
    var kind = $('dbK' + n).value || 'loan';
    var PR = read('dbPR' + n, { name: 'The promo rate', ex: '0', pc: true, max: 100 });
    var PM = read('dbPM' + n, { name: 'The promo months', ex: '12', max: 120, int: true });
    var blank = !name && B.e && !B.partial && R.e && !R.partial && M.e && !M.partial && kind === 'loan' && PR.e && PM.e;
    var c = { n: n, name: name || label, bal: B.v, apr: R.v === undefined ? undefined : R.v / 100, min: M.v, kind: kind, promoApr: 0, promoM: 0, blank: blank };
    function soft(r, id, tail) { if (r.msg) o.soft = o.soft || { msg: r.msg + ' ' + tail, at: id }; }
    soft(PR, 'dbPR' + n, 'The promo is left out for now.'); soft(PM, 'dbPM' + n, 'The promo is left out for now.');
    if (PR.v !== undefined && PM.v > 0) { c.promoApr = PR.v / 100; c.promoM = PM.v; }
    setNote('dbNN' + n, name ? 'Shown as “' + name + '” in the results.' : 'Helps you tell your debts apart.');
    setNote('dbBN' + n, B.v !== undefined ? (B.v > 0 ? 'Owed today: ' + m2(B.v) + '.' : 'A balance of zero needs no payoff.') : 'What is left to pay on this debt today.');
    setNote('dbRN' + n, R.v !== undefined ? 'About ' + grp(R.v / 12, 3) + '% a month' + (B.v > 0 ? ': ' + m2(B.v * R.v / 1200) + ' of interest this month at this rate.' : '.') : 'The yearly rate on your statement. Type 0 if there is no interest.');
    setNote('dbMN' + n, M.v !== undefined ? (M.v > 0 ? m2(M.v) + ' a month is the least this debt is paid.' + (B.v > 0 && R.v !== undefined && M.v < B.v * R.v / 1200 - 0.005 ? ' That is below this month’s interest of ' + m2(B.v * R.v / 1200) + ', so the balance would grow.' : '') : 'Type the minimum above zero.') : 'The smallest payment your statement asks for each month.');
    setNote('dbKN' + n, kind === 'card' ? 'The minimum shrinks as the balance shrinks, in the same share as now, but at least ' + m2(Math.min(M.v === undefined ? 25 : M.v, 25)) + '.' : 'The minimum stays ' + (M.v !== undefined ? m2(M.v) : 'the same') + ' until the debt is gone. Choose card if yours falls.');
    setNote('dbPRN' + n, PR.v !== undefined ? (PM.v > 0 ? grp(PR.v, 2) + '% for ' + pl(PM.v, 'month') + ', then the rate above.' : 'Type the months left on the promo too.') : 'A 0% or low rate that ends later.');
    setNote('dbPMN' + n, PM.v !== undefined ? (PR.v === undefined ? 'Type the promo rate too.' : PM.v > 0 ? 'From month ' + (PM.v + 1) + ' the rate above applies.' : 'No promo months, so the rate above applies now.') : 'How many more payments get the promo rate.');
    c.B = B; c.R = R; c.M = M;
    return c;
  }
  function readAll() {
    var o = { debts: [], soft: null, empty: null, req: null, extras: {}, extraTotal: 0 };
    function need(msg, text, at) { if (!o.empty) { o.empty = msg; if (text) o.req = { msg: text, at: at }; } }
    var ids = nums();
    var list = ids.map(function (n, i) { return readDebt(n, i, o); });
    list.forEach(function (c, i) {
      if (c.blank && list.length > 1) { setNote('dbBN' + c.n, 'This debt is empty, so it is not counted.'); return; }
      var B = c.B, R = c.R, M = c.M, who = list.length > 1 ? ' for debt ' + (i + 1) : '';
      if (B.msg) need('Fix the balance' + who + '.', B.msg, 'dbB' + c.n);
      else if (B.partial) need('Finish typing the balance' + who + '.', 'Finish the number.', 'dbB' + c.n);
      else if (B.e) need('Type the balance' + who + '.');
      else if (R.msg) need('Fix the interest rate' + who + '.', R.msg, 'dbR' + c.n);
      else if (R.partial) need('Finish typing the interest rate' + who + '.', 'Finish the number.', 'dbR' + c.n);
      else if (R.e) need('Type the interest rate' + who + '.');
      else if (M.msg) need('Fix the minimum payment' + who + '.', M.msg, 'dbM' + c.n);
      else if (M.partial) need('Finish typing the minimum payment' + who + '.', 'Finish the number.', 'dbM' + c.n);
      else if (M.e) need('Type the minimum payment' + who + '.');
      else if (!(M.v > 0)) need('The minimum payment must be above zero' + who + '.', 'The minimum payment must be above zero.', 'dbM' + c.n);
      else if (B.v > 0) o.debts.push(c);
    });
    if (!o.empty && !o.debts.length) need('Type a balance above zero.', 'The balance must be above zero.', ids.length ? 'dbB' + ids[0] : null);
    extraRows().forEach(function (row) {
      var n = row.getAttribute('data-n'), A = read('dbXA' + n, { name: 'The extra amount', ex: '1000' }), M = read('dbXM' + n, { name: 'The month', ex: '6', max: 1200, int: true }), t;
      if (A.msg) o.soft = o.soft || { msg: A.msg + ' This payment is left out.', at: 'dbXA' + n };
      if (M.msg) o.soft = o.soft || { msg: M.msg + ' This payment is left out.', at: 'dbXM' + n };
      if (A.v > 0 && M.v >= 1) t = m2(A.v) + ' extra in month ' + M.v + ' (' + when(M.v) + ').';
      else if (A.v > 0) t = M.v === 0 ? 'The first payment is month 1.' : 'Type the month too.';
      else t = M.v >= 1 ? 'Type the amount too.' : 'Type the amount and the month.';
      if (A.v > 0 && M.v >= 1) { o.extras[M.v] = (o.extras[M.v] || 0) + A.v; o.extraTotal += A.v; }
      setNote('dbXN' + n, t);
    });
    var Y1 = read('dbYr', { name: 'The yearly extra', ex: '500' });
    if (Y1.msg) o.soft = o.soft || { msg: Y1.msg + ' It is left out for now.', at: 'dbYr' };
    o.yearly = Y1.v > 0 ? Y1.v : 0;
    setNote('dbYrNote', Y1.v > 0 ? m2(Y1.v) + ' extra every 12th month (months 12, 24, 36 and on).' : 'A bonus or tax refund, for example. Empty means none.');
    var Bud = read('dbBud', { name: 'The monthly payment', ex: '800' }), Ex = read('dbExtra', { name: 'The extra payment', ex: '150' });
    var Y = read('dbYears', { name: 'The years', ex: '3', max: 100, int: true }), Mo = read('dbMonths', { name: 'The months', ex: '6', max: 1200, int: true });
    o.Bud = Bud; o.Ex = Ex; o.Y = Y; o.Mo = Mo;
    if (o.empty) return o;
    o.first = E.firstMonth(o.debts);
    if (st.mode === 'budget') {
      if (Bud.msg) need('Fix the monthly payment.', Bud.msg, 'dbBud');
      else if (Bud.partial) need('Finish typing the monthly payment.', 'Finish the number.', 'dbBud');
      else if (Bud.e) need('Type how much you can pay a month.');
      else if (!(Bud.v > 0)) need('The monthly payment must be above zero.', 'The monthly payment must be above zero.', 'dbBud');
      else if (Bud.v + 0.005 < o.first.min) need('The payment is below your minimums.', 'Your minimum payments add up to ' + m2(Math.ceil(o.first.min * 100 - 1e-6) / 100) + ' a month, more than your payment. Type at least that.', 'dbBud');
      else o.budget = Bud.v;
    } else if (st.mode === 'extra') {
      if (Ex.msg) o.soft = o.soft || { msg: Ex.msg + ' The extra is left out for now.', at: 'dbExtra' };
      else if (Ex.partial) o.soft = o.soft || { msg: 'Finish the number. The extra is left out for now.', at: 'dbExtra' };
      o.budget = o.first.min + (Ex.v || 0);
    } else {
      if (Y.msg) need('Fix the years.', Y.msg, 'dbYears');
      else if (Mo.msg) need('Fix the months.', Mo.msg, 'dbMonths');
      else if (Y.partial || Mo.partial) need('Finish typing the time.', 'Finish the number.', 'dbYears');
      else if (Y.e && Mo.e) need('Type how soon you want to be debt-free.');
      else {
        o.N = (Y.v || 0) * 12 + (Mo.v || 0);
        if (o.N < 1) need('The time must be at least 1 month.', 'The time must be at least 1 month.', 'dbMonths');
        else if (o.N > 1200) need('The time must be 100 years or less.', 'The time must be 100 years or less.', 'dbMonths');
      }
    }
    return o;
  }
  function modeNotes(o) {
    var f = o.first;
    setNote('dbBudNote', o.Bud.v > 0 && f && o.Bud.v + 0.005 >= f.min ? 'That is ' + m2(o.Bud.v - f.min) + ' above the ' + m2(f.min) + ' of minimums next month.' : f ? 'Your minimums are ' + m2(f.min) + ' next month; interest is ' + m2(f.interest) + '.' : 'Everything you can put towards all your debts, minimums included.');
    setNote('dbExtraNote', o.Ex.v > 0 && f ? m2(o.Ex.v) + ' on top of the ' + m2(f.min) + ' of minimums: ' + m2(f.min + o.Ex.v) + ' a month in all.' : f ? 'Empty means no extra: only the ' + m2(f.min) + ' of minimums is paid, and the money of a finished debt moves on.' : 'What you can add to the minimums each month. Empty means none.');
    var N = (o.Y.v || 0) * 12 + (o.Mo.v || 0);
    setNote('dbTimeNote', N > 0 ? pl(N, 'month') + ': debt-free by ' + when(Math.min(N, 1200)) + '.' : 'Years, months, or both.');
    setNote('dbModeNote', st.mode === 'budget' ? 'Minimums are paid first; the rest goes to one debt at a time.' : st.mode === 'extra' ? 'The extra is added to the sum of your minimums.' : 'Finds the monthly payment that gets you there.');
    var multi = debtRows().length > 1;
    setNote('dbOrderNote', !multi ? 'Add a second debt to see the order matter.' : st.order === 'high' ? 'Spare money goes to the highest rate (the avalanche). This costs the least interest in most cases.' : st.order === 'small' ? 'Spare money goes to the smallest balance (the snowball), so a debt is closed sooner.' : 'Spare money goes to debt 1 first, then debt 2. Use “Move up” on a debt.');
    setNote('dbRollNote', st.roll === 'yes' ? 'When a debt is paid off, its payment goes to the next one, so the total stays the same.' : 'When a debt is paid off, its payment is no longer made, so the total shrinks.');
  }

  /* ---------- pictures ---------- */
  var COL = ['#37503F', '#B5761F', '#6B5F52', '#B5503F', '#7C9A86', '#8F5C13', '#D4AC6C', '#3E5C76'];
  function chart(debts, sim, minSim, startBal) {
    var T = Math.max(1, sim.rows.length), top = startBal;
    var W = 340, Ht = 230, L = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, B = 32, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(m) { return L + m / T * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    var n = debts.length, step = Math.max(1, Math.floor(T / 150)), ms = [0], k, i;
    sim.rows.forEach(function (r, ix) { if ((ix + 1) % step === 0 || ix === sim.rows.length - 1) ms.push(r.m); });
    function eachAt(m) { return m === 0 ? debts.map(function (d) { return d.bal; }) : sim.rows[m - 1].each; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="What you owe on each debt, month by month" class="db-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    for (k = n - 1; k >= 0; k--) {
      var up = [], lo = [];
      ms.forEach(function (m) { var e = eachAt(m), a = 0, b = 0; for (i = 0; i <= k; i++) a += e[i]; for (i = 0; i < k; i++) b += e[i]; up.push([m, a]); lo.push([m, b]); });
      var pts = up.concat(lo.reverse()).map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
      s += '<polygon class="db-band" fill="' + COL[k % COL.length] + '" fill-opacity="0.85" stroke="#fff" stroke-width="0.6" points="' + pts + '"/>';
    }
    if (minSim) {
      var mp = [[0, startBal]];
      minSim.rows.forEach(function (r) { if (r.m <= T && (r.m % step === 0 || r.m === T)) mp.push([r.m, r.bal]); });
      if (mp.length > 1) s += '<polyline class="db-l-min" fill="none" stroke="#1F1B16" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round" points="' + mp.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(Math.min(p[1], top)).toFixed(1); }).join(' ') + '"/>';
    }
    s += '<text x="' + L + '" y="' + (Ht - 9) + '" font-size="14" fill="#6B5F52">Now</text><text x="' + (W - Rr) + '" y="' + (Ht - 9) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + esc(pl(Math.round(T / 12 * 10) / 10, 'year')) + '</text></svg>';
    s += '<div class="db-key">' + debts.map(function (d, j) { return '<span><b class="db-sw" style="background:' + COL[j % COL.length] + '"></b>' + esc(d.name) + ': ' + (sim.per[j].month ? 'gone ' + esc(whenS(sim.per[j].month)) : 'not paid off') + '</span>'; }).join('') + (minSim ? '<span><b class="db-sw db-sw-dash"></b>Left if you pay only the minimums</span>' : '') + '</div>';
    $('dbChart').innerHTML = s;
  }

  /* ---------- result ---------- */
  function blankResult(lab, mlab, msg) {
    $('dbLab').textContent = lab; $('dbBig').textContent = '—'; $('dbBig').parentNode.classList.remove('cc-long'); $('dbSub').textContent = msg; $('dbBody').style.display = 'none';
    $('dbMLab').textContent = mlab; $('dbMVal').textContent = '—'; last = null;
  }
  var last = null;
  function render() {
    show('dbBudF', st.mode === 'budget'); show('dbExtraF', st.mode === 'extra'); show('dbTimeF', st.mode === 'time'); show('dbOrderF', true);
    renumber();
    var LAB = st.mode === 'time' ? 'Monthly payment needed' : 'Debt-free in', MLAB = st.mode === 'time' ? 'Pay a month' : 'Debt-free in';
    var o = readAll();
    modeNotes(o);
    if (o.empty) {
      blankResult(LAB, MLAB, o.empty);
      var hh = o.req || o.soft; setHint(hh ? hh.msg : '', hh ? hh.at : null); loanNotes(o, null); return;
    }
    var debts = o.debts, order = st.order, roll = st.roll === 'yes', budget = o.budget, f = o.first;
    var opt = { roll: roll, extras: o.extras, yearly: o.yearly };
    function run(b, ord, x) { return E.simulate(debts, { mode: 'budget', budget: b, order: ord, roll: roll, extras: o.extras, yearly: o.yearly, max: x }); }
    var sim;
    if (st.mode === 'time') {
      budget = E.neededFor(debts, o.N, order, opt);
      if (budget === null) { blankResult(LAB, MLAB, 'That time is too short to work out.'); setHint('Allow more months.', 'dbMonths'); return; }
    }
    sim = run(budget, order);
    var minSim = E.simulate(debts, { mode: 'min', order: order, extras: o.extras, yearly: o.yearly });
    var startBal = f.bal;
    var SECTIONS = ['dbBar', 'dbBarKey', 'dbBarNote', 'dbChartWrap', 'dbMotWrap', 'dbDebtWrap', 'dbStepWrap', 'dbLnWrap', 'dbTrapWrap', 'dbMoreWrap', 'dbSchWrap', 'dbTools', 'dbHowH', 'dbHow'];
    SECTIONS.forEach(function (id) { show(id, true); });
    if (!sim.done) {
      var N3 = E.neededFor(debts, 36, order, opt);
      $('dbLab').textContent = LAB; $('dbBig').textContent = 'Over 100 years'; $('dbBig').parentNode.classList.add('cc-long'); $('dbMLab').textContent = MLAB; $('dbMVal').textContent = '100+ years';
      $('dbSub').textContent = 'At this payment the debt is not paid off within 100 years.'; $('dbBody').style.display = '';
      $('dbTip').textContent = 'Next month’s interest is ' + m2(f.interest) + ' on ' + m2(startBal) + '.' + (N3 !== null ? ' To be debt-free in 3 years, pay ' + m2(Math.ceil(N3 * 100 - 1e-6) / 100) + ' a month.' : '');
      SECTIONS.forEach(function (id) { show(id, false); });
      var nr = [['Your plan', m2(budget), 'Over 100 years', '—']];
      if (N3 !== null) { var s3 = run(N3, order); nr.push(['Paid off in 3 years', m2(N3), span(s3.months), m2(s3.interest)]); }
      tbl('dbTrapT', ['', 'A month', 'Time', 'Interest'], nr); show('dbTrapWrap', true);
      setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null); loanNotes(o, null); last = null; fitTables(); return;
    }
    var big = st.mode === 'time' ? m2(budget) : span(sim.months);
    var sub = st.mode === 'time' ? 'Debt-free in ' + span(sim.months) + ' (' + when(sim.months) + '). Interest ' + m2(sim.interest) + ', total paid ' + m2(sim.paid) + '.' : 'Debt-free in ' + when(sim.months) + ' paying ' + m2(budget) + ' a month. Interest ' + m2(sim.interest) + ', total paid ' + m2(sim.paid) + '.';
    $('dbLab').textContent = LAB; $('dbBig').textContent = big; $('dbBig').parentNode.classList.toggle('cc-long', big.length > 14); $('dbSub').textContent = sub; $('dbBody').style.display = '';
    $('dbMLab').textContent = MLAB; $('dbMVal').textContent = st.mode === 'time' ? (big.length > 13 ? shortM(budget) : big) : (sim.months >= 24 ? grp(Math.round(sim.months / 1.2) / 10, 1) + ' years' : pl(sim.months, 'month'));
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    var tip;
    if (minSim.done && minSim.months > sim.months) tip = 'Compared with paying only the minimums you finish ' + span(minSim.months - sim.months) + ' sooner and save ' + m2(minSim.interest - sim.interest) + ' of interest.';
    else if (!minSim.done) tip = 'Paying only the minimums would not clear this within 100 years.';
    else tip = 'This is about the same as paying only the minimums.';
    $('dbTip').textContent = tip;
    var sh = sim.paid > 0 ? sim.interest / sim.paid * 100 : 0;
    var wavg = 0; debts.forEach(function (c) { wavg += c.bal * E.rateAt(c, 1); }); wavg = startBal > 0 ? wavg / startBal : 0;
    $('dbBar').innerHTML = '<i class="db-p" style="width:' + (100 - sh).toFixed(3) + '%"></i><i class="db-i" style="width:' + sh.toFixed(3) + '%"></i>';
    setNote('dbBarNote', 'Of every ' + m2(100) + ' you pay, ' + m2(sh) + ' is interest. You owe ' + m2(startBal) + ' today, at an average rate of ' + grp(wavg * 100, 2) + '% weighted by balance.');
    chart(debts, sim, minSim.done || minSim.rows.length ? minSim : null, startBal);
    var multi = debts.length > 1;
    /* cost of motivation: the orders side by side */
    show('dbMotWrap', multi);
    if (multi) {
      var ords = ['high', 'small']; if (order === 'mine') ords.push('mine');
      var res = ords.map(function (k) { return { k: k, s: k === order ? sim : run(budget, k) }; });
      function firstWin(s) { var fm = 1e9; s.per.forEach(function (p) { if (p.month && p.month < fm) fm = p.month; }); return fm; }
      tbl('dbMotT', ['Order', 'Debt-free', 'Interest', 'First debt gone'], res.map(function (r) { var fm = firstWin(r.s); return [ONAME[r.k].replace(' first', ''), r.s.done ? whenS(r.s.months).replace(' ', '\u00a0') : 'Never', r.s.done ? m2(r.s.interest) : '—', fm < 1e9 ? 'Month\u00a0' + fm : '—']; }), res.map(function (r) { return r.k === order ? 'db-sum' : ''; }));
      var hi = res[0].s, sm = res[1].s, d = sm.interest - hi.interest, fh = firstWin(hi), fs = firstWin(sm), txt = '';
      if (hi.done && sm.done) {
        if (Math.abs(d) < 0.5 && sm.months === hi.months) txt = 'Both orders cost the same here, so pick the one that keeps you going.';
        else if (d > 0) txt = 'The snowball costs ' + m2(d) + ' more interest' + (sm.months > hi.months ? ' and ends ' + span(sm.months - hi.months) + ' later' : '') + (fs < fh ? ', but it closes the first debt in month ' + fs + ' instead of month ' + fh + '.' : '. Its first debt is gone in month ' + fs + ' against month ' + fh + '.');
        else txt = 'Here the snowball costs ' + m2(-d) + ' less than the avalanche, because of the promo rates or minimums you entered.';
      }
      setNote('dbMotNote', txt);
    }
    var seq = debts.map(function (c, i) { return { c: c, p: sim.per[i] }; }).sort(function (a, b) { return (a.p.month || 1e9) - (b.p.month || 1e9); });
    tbl('dbDebtT', ['Debt', 'Paid off in', 'Interest', 'Total paid'], seq.map(function (q, i) { return [(multi ? (i + 1) + '.\u00a0' : '') + q.c.name, q.p.month ? q.p.month + (q.p.month === 1 ? '\u00a0month' : '\u00a0months') : 'Never', m2(q.p.interest), m2(q.p.paid)]; }));
    $('dbDebtH').textContent = multi ? 'Payoff order, debt by debt' : 'Your debt';
    show('dbStepWrap', multi);
    if (multi) {
      $('dbSteps').innerHTML = debts.map(function (c, i) {
        var steps = [], k;
        for (k = 0; k < sim.rows.length; k++) {
          var v = Math.round(sim.rows[k].pay[i] * 100) / 100, Lx = steps[steps.length - 1];
          if (Lx && Lx.v === v) Lx.to = k + 1; else steps.push({ v: v, from: k + 1, to: k + 1 });
        }
        steps = steps.filter(function (s) { return s.v > 0; });
        var t = steps.length > 6 ? 'The amount changes often: first ' + m2(steps[0].v) + ', last ' + m2(steps[steps.length - 1].v) + '. See the month by month table.' : steps.map(function (s) { return (s.from === s.to ? 'month ' + s.from : 'months ' + s.from + '–' + s.to) + ': ' + m2(s.v); }).join('; ');
        return '<li><b>' + esc(c.name) + '</b> ' + esc(t) + '</li>';
      }).join('');
    }
    var three = E.neededFor(debts, 36, order, opt);
    var sim3 = three !== null ? run(three, order) : null;
    var trows = [['Minimums only', m2(minSim.rows[0].paid) + ', then less', minSim.done ? span(minSim.months) : 'Over 100 years', minSim.done ? m2(minSim.interest) : '—']];
    if (sim3) trows.push(['Paid off in 3 years', m2(three), span(sim3.months), m2(sim3.interest)]);
    trows.push(['Your plan', m2(budget), span(sim.months), m2(sim.interest)]);
    tbl('dbTrapT', ['', 'A month', 'Time', 'Interest'], trows, trows.map(function (r) { return r[0] === 'Your plan' ? 'db-sum' : ''; }));
    var unit = Math.pow(10, Math.max(1, String(Math.round(budget)).length - 2));
    var adds = budget < 1000 ? [25, 50, 100, 200] : [unit * 2.5, unit * 5, unit * 10, unit * 20];
    tbl('dbMoreT', ['Pay a month', 'Time', 'Interest', 'You save'], adds.map(function (a) { var s = run(budget + a, order); return [m2(budget + a), span(s.months), m2(s.interest), m2(Math.max(0, sim.interest - s.interest))]; }));
    setNote('dbMoreNote', 'Adding ' + m2(adds[0]) + ' to ' + m2(adds[3]) + ' a month on top of your ' + m2(budget) + '.');
    loanNotes(o, { sim: sim, budget: budget, order: order });
    var rows = sim.rows, lim = st.all ? rows.length : Math.min(24, rows.length);
    tbl('dbSchT', ['Month', 'You pay', 'Interest', 'Still owed'], rows.slice(0, lim).map(function (r) { return [r.m + '. ' + whenS(r.m), m2(r.paid), m2(r.interest), m2(r.bal)]; }));
    show('dbAll', rows.length > 24);
    $('dbAll').textContent = st.all ? 'Show the first 24 months' : 'Show all ' + grp(rows.length, 0) + ' months';
    var c1 = debts[0], how = [
      'Each month, interest is added to every debt: balance × yearly rate ÷ 12. For ' + c1.name + ' next month: ' + m2(c1.bal) + ' × ' + grp(E.rateAt(c1, 1) * 100, 2) + '% ÷ 12 = ' + m2(c1.bal * E.rateAt(c1, 1) / 12) + '.',
      'Every debt gets its minimum, then the rest of your ' + m2(budget) + ' goes to one debt at a time (' + ONAME[order].toLowerCase() + ').',
      roll ? 'When a debt reaches zero, the money it used moves to the next debt.' : 'When a debt reaches zero, its payment stops and the total you pay shrinks.',
      'This repeats until every balance is zero: ' + pl(sim.months, 'month') + ', about ' + grp(Math.round(sim.months * 365 / 12), 0) + ' days.'
    ];
    $('dbHow').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('dbCopyTxt').textContent = 'Debt payoff: ' + debts.length + (debts.length === 1 ? ' debt, ' : ' debts, ') + m2(startBal) + ' owed. ' + (st.mode === 'time' ? 'Pay ' + m2(budget) + ' a month for ' + span(sim.months) : 'Paying ' + m2(budget) + ' a month: ' + span(sim.months)) + ', ' + ONAME[order].toLowerCase() + '. Debt-free ' + when(sim.months) + '. Interest ' + m2(sim.interest) + '. Estimate from calcthis.co/debt-payoff-calculator/';
    last = { debts: debts, sim: sim };
    fitTables();
  }

  function loanNotes(o, plan) {
    var R = read('dbLR', { name: 'The loan rate', ex: '11', pc: true, max: 100 }), T = read('dbLT', { name: 'The loan term', ex: '36', max: 600, int: true }), P = read('dbLP', { name: 'The loan payment', ex: '250' }), F = read('dbLF', { name: 'The upfront fee', ex: '200' });
    var term = st.lk !== 'pay', K = term ? T : P, kid = term ? 'dbLT' : 'dbLP', what = term ? 'term in months' : 'monthly payment';
    show('dbLTF', term); show('dbLPF', !term);
    var bad = [[R, 'dbLR'], [K, kid], [F, 'dbLF']].filter(function (x) { return x[0].msg; })[0], err = bad ? { msg: bad[0].msg, at: bad[1] } : null;
    if (!err && K.v !== undefined && !(K.v > 0)) err = { msg: term ? 'The loan term must be at least 1 month.' : 'The loan payment must be above zero.', at: kid };
    var ready = R.v !== undefined && K.v > 0 && !err;
    var more = ready ? '' : ' Type the loan rate and the ' + what + ' to use it.';
    setNote('dbLRNote', R.v !== undefined ? 'The loan charges ' + grp(R.v, 2) + '% a year.' + (K.v === undefined ? ' Type the ' + what + ' too.' : '') : 'The yearly rate the lender quotes for one loan that pays off all your debts.');
    setNote('dbLTNote', T.v !== undefined ? pl(T.v, 'month') + ' of equal payments.' + (R.v === undefined ? ' Type the loan rate too.' : '') : 'How long the loan runs.');
    setNote('dbLPNote', P.v !== undefined ? m2(P.v) + ' a month goes to the loan.' + (R.v === undefined ? ' Type the loan rate too.' : '') : 'What you would pay the lender each month.');
    setNote('dbLFNote', F.v !== undefined ? m2(F.v) + ' is paid when the loan starts and is counted in its APR.' + more : 'Empty means no fee.');
    var on = false;
    if (ready && plan) {
      var P0 = o.first.bal, fee = F.v || 0;
      if (fee >= P0) err = { msg: 'The fee must be less than the ' + m2(P0) + ' borrowed.', at: 'dbLF' };
      else {
        var L = E.consolidate(P0, term ? { rate: R.v / 100, months: T.v, fee: fee } : { rate: R.v / 100, pay: P.v, fee: fee });
        if (!L.done) err = { msg: 'That payment would not clear the loan within 100 years; its first month of interest is ' + m2(P0 * R.v / 1200) + '.', at: kid };
        else { loanTable(o, plan, L); on = true; }
      }
    }
    show('dbLnWrap', on);
    if (err && !o.soft && !o.req && H.style.display !== 'block') setHint(err.msg + ' The loan check is left out for now.', err.at);
  }
  function loanTable(o, plan, L) {
    var base = plan.sim, avg = 0, sum = 0; o.debts.forEach(function (c) { avg += c.bal * E.rateAt(c, 1); sum += c.bal; }); avg = avg / sum;
    var month = plan.budget, cost = L.interest + L.fee, dm = L.months - base.months, dc = cost - base.interest, dt = L.total - base.paid;
    var left = o.extraTotal > 0 || o.yearly > 0;
    function sg(v, fm) { return Math.abs(v) < 0.005 ? fm(0) : (v > 0 ? '+' : '−') + fm(Math.abs(v)); }
    tbl('dbLnT', ['', 'Your plan', 'New loan', 'Change'], [
      ['Rate a year', grp(avg * 100, 2) + '%', grp(L.apr * 100, 2) + '%', sg((L.apr - avg) * 100, function (v) { return grp(v, 2); })],
      ['A month', m2(month), m2(L.pay), sg(L.pay - month, m2)],
      ['Months', grp(base.months, 0), grp(L.months, 0), sg(dm, function (v) { return grp(v, 0); })],
      ['Interest and fee', m2(base.interest), m2(cost), sg(dc, m2)],
      ['Total paid', m2(base.paid), m2(L.total), sg(dt, m2)]
    ], ['', '', '', 'db-sum', '']);
    setNote('dbLnNote', (dc < -0.5 ? 'The loan saves ' + m2(-dc) + ' of interest and fee.' : dc > 0.5 ? 'The loan costs ' + m2(dc) + ' more in interest and fee.' : 'The loan makes no real difference.') + ' Your rate is the average weighted by balance; the loan’s includes its fee.' + (left ? ' One-off and yearly extra payments are in your plan but not in the loan.' : ''));
  }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  [['dbMode', 'mode'], ['dbOrder', 'order'], ['dbRoll', 'roll'], ['dbLK', 'lk']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); });
  });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  function setAdv(on) {
    st.adv = on; $('dbAdvBtn').classList.toggle('open', on); $('dbAdvBtnLab').textContent = on ? 'Go simple' : 'Go advanced';
    show('dbAdvIn', on); show('dbMineBtn', on);
    debtRows().forEach(function (r) { r.querySelector('.db-advc').style.display = on ? '' : 'none'; });
  }
  function resetAdv() {
    debtRows().forEach(function (r) { var n = r.getAttribute('data-n'); ['PR', 'PM'].forEach(function (k) { $('db' + k + n).value = ''; }); pickFirst('dbK' + n, 'loan'); });
    if ($('dbExtras').contains(H) || $('dbAdvIn').contains(H)) parkHint();
    $('dbExtras').innerHTML = ''; st.e = 0; show('dbAddExtra', true);
    ['dbYr', 'dbLR', 'dbLT', 'dbLP', 'dbLF'].forEach(function (id) { $(id).value = ''; });
    segSet('dbLK', 'lk', 'term'); segSet('dbRoll', 'roll', 'yes');
    if (st.order === 'mine') segSet('dbOrder', 'order', 'high');
  }
  function clearAll() {
    parkHint(); $('dbDebts').innerHTML = ''; st.n = 0; st.all = false;
    ['dbBud', 'dbExtra', 'dbYears', 'dbMonths'].forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('dbMode', 'mode', 'budget'); segSet('dbOrder', 'order', 'high'); addDebt();
  }
  $('dbMain').closest('.card').addEventListener('input', function () { render(); });
  $('dbAddDebt').addEventListener('click', function () { addDebt(); render(); });
  $('dbAddExtra').addEventListener('click', function () { addExtra(); render(); });
  $('dbEx').addEventListener('click', function () {
    clearAll(); var a = debtRows()[0].getAttribute('data-n');
    var data = [['Credit card', '6000', '24.99', '150', 'card'], ['Car loan', '9500', '6.5', '280', 'loan'], ['Student loan', '14000', '5.5', '160', 'loan'], ['Medical bill', '1200', '0', '50', 'loan']];
    data.forEach(function (d, i) { var n = i ? addDebt() : a; $('dbN' + n).value = d[0]; $('dbB' + n).value = d[1]; $('dbR' + n).value = d[2]; $('dbM' + n).value = d[3]; pickFirst('dbK' + n, d[4]); });
    $('dbBud').value = '800'; render();
  });
  $('dbClear').addEventListener('click', function () { clearAll(); setAdv(st.adv); render(); });
  $('dbAdvBtn').addEventListener('click', function () { var on = !st.adv; if (!on) resetAdv(); setAdv(on); render(); });
  $('dbAll').addEventListener('click', function () { st.all = !st.all; render(); });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('dbCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('dbCur'));
    $('dbCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('dbCur').addEventListener('change', function () { st.cur = $('dbCur').value || 'USD'; st.dec = decOf(st.cur); $('dbCur').querySelector('.csel-val').textContent = st.cur; render(); });
  addDebt();
  render();
};
/* DEBT:END */
