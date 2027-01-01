/* STUDENT:BEGIN */
/* =========================================================
   STUDENT LOAN PAYOFF calculator (/student-loan-payoff-calculator/). Competitors opened live and notes: md-files/calcthis-studentloan-research.md.
   Model: each month interest = balance x rate / 12, then the payment is taken. Every loan keeps its typed payment (or the equal payment that clears it in the time left);
   the rest of the monthly total goes to one loan at a time (highest rate, smallest balance or the user's own order). Money of a loan that is gone moves on (or not, by choice).
   Before the first payment (school + grace) interest is simple and is added to the balance at the first payment, or paid as it comes.
   Federal plans from studentaid.gov (read 2027-01-01, page updated Oct 30 2026): Tiered Standard Plan and Repayment Assistance Plan (RAP).
   ========================================================= */
/* STUDENT-ENGINE:START */
CalcThis.slnEngine = (function () {
  var MAX = 1200;
  function rateAt(d, m) { return d.promoM >= m ? d.promoApr : d.apr; }
  function prep(loans) {
    return loans.map(function (d) {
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
  function priority(loans, bal, order, m) {
    var ix = loans.map(function (d, i) { return i; });
    if (order === 'mine') return ix;
    return ix.sort(function (a, b) {
      if (order === 'small') return (bal[a] - bal[b]) || (rateAt(loans[b], m) - rateAt(loans[a], m)) || (a - b);
      return (rateAt(loans[b], m) - rateAt(loans[a], m)) || (bal[a] - bal[b]) || (a - b);
    });
  }
  /* o: {mode:'budget'|'min', budget, order, roll (default true), extras:{month:amount}, yearly, max} */
  function simulate(loans0, o) {
    var loans = prep(loans0), n = loans.length, bal = loans.map(function (d) { return d.bal; });
    var per = loans.map(function () { return { interest: 0, paid: 0, month: null }; });
    var rows = [], interest = 0, paid = 0, short = false, max = o.max || MAX, extras = o.extras || {}, roll = o.roll !== false, m, i, k;
    for (m = 1; m <= max; m++) {
      var I = [], owed = [], mins = [], pay = [], sumMin = 0, closed = 0;
      for (i = 0; i < n; i++) {
        I[i] = bal[i] * rateAt(loans[i], m) / 12;
        owed[i] = bal[i] + I[i];
        mins[i] = owed[i] > 0 ? minimum(loans[i], owed[i]) : 0;
        sumMin += mins[i]; pay[i] = 0;
        if (m > 1 && bal[i] === 0) closed += loans[i].min0;
      }
      var add = (extras[m] || 0) + (o.yearly && m % 12 === 0 ? o.yearly : 0) + (o.quarterly && m % 3 === 0 ? o.quarterly : 0);
      var avail = o.mode === 'min' ? sumMin + add : (roll ? o.budget : o.budget - closed) + add;
      if (o.mode !== 'min' && sumMin > avail + 0.005) short = true;
      var pr = priority(loans, bal, o.order || 'high', m);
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
  function firstMonth(loans0) {
    var min = 0, int = 0, bal = 0;
    prep(loans0).forEach(function (d) { min += d.min0; int += d.bal * rateAt(d, 1) / 12; bal += d.bal; });
    return { min: min, interest: int, bal: bal };
  }
  function neededFor(loans, N, order, o) {
    o = o || {};
    var f = firstMonth(loans), lo = 0, hi = f.bal * 1.2 + f.min + 100, i;
    function ok(b) { var s = simulate(loans, { mode: 'budget', budget: b, order: order, roll: o.roll, extras: o.extras, yearly: o.yearly, quarterly: o.quarterly, max: N }); return s.done && !s.short; }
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
  /* before the first payment: school months s, grace months g. Interest is simple (balance x rate / 12 per month) and is added to the balance at the first payment, or paid as it comes (o.pay).
     loans {bal, apr, accrue:false for none}; o.borrow = amount borrowed at the start of every school year at o.borrowApr. */
  function before(loans, o) {
    var P = o.school + o.grace, out = [], paid = 0, accr = 0, nb = null;
    loans.forEach(function (d) {
      var i = d.accrue === false ? 0 : d.bal * d.apr / 12 * P;
      out.push({ bal: d.bal + (o.pay ? 0 : i), add: i });
      if (o.pay) paid += i; else accr += i;
    });
    if (o.borrow > 0 && o.school > 0) {
      var k = Math.ceil(o.school / 12), tot = 0, ai = 0, j;
      for (j = 0; j < k; j++) { tot += o.borrow; ai += o.borrow * o.borrowApr / 12 * (P - 12 * j); }
      nb = { bal: tot + (o.pay ? 0 : ai), borrowed: tot, add: ai, years: k };
      if (o.pay) paid += ai; else accr += ai;
    }
    return { loans: out, nb: nb, paid: paid, accrued: accr, months: P };
  }
  /* Tiered Standard Plan (studentaid.gov): repayment period by the principal owed when entering: under 25,000 10 years, under 50,000 15, under 100,000 20, else 25; payments at least 50 a month */
  function tierTerm(p) { return p < 25000 ? 120 : p < 50000 ? 180 : p < 100000 ? 240 : 300; }
  function tiered(loans) {
    var P = 0, T, pay = 0, ps;
    loans.forEach(function (d) { P += d.bal; });
    T = tierTerm(P);
    ps = loans.map(function (d) { var i = d.apr / 12; return i > 0 ? d.bal * i / (1 - Math.pow(1 + i, -T)) : d.bal / T; });
    ps.forEach(function (p) { pay += p; });
    if (pay < 50) ps = ps.map(function (p) { return p * 50 / pay; });
    var ls = loans.map(function (d, i) { return { bal: d.bal, apr: d.apr, min: ps[i], kind: 'loan', promoApr: 0, promoM: 0 }; });
    var s = simulate(ls, { mode: 'min' });
    return { term: T, pay: Math.max(pay, 50), sim: s };
  }
  /* Repayment Assistance Plan: base payment = share of AGI (0: 120 a year up to 10,000; then 1% per 10,000 band to 9%; 10% above 100,000) / 12, minus 50 per dependent, at least 10;
     unpaid interest is not added; a payment that cuts principal by less than 50 is matched up to 50 (or the payment if smaller); what is left after 360 payments is discharged. */
  function rapPay(agi, dep) {
    var base = agi <= 10000 ? 120 : agi * Math.min(10, Math.ceil(agi / 10000) - 1) / 100;
    return Math.max(10, base / 12 - 50 * dep);
  }
  function rap(loans, o) {
    var bal = loans.map(function (d) { return d.bal; }), n = loans.length, ord = loans.map(function (d, i) { return i; }).sort(function (a, b) { return (loans[b].apr - loans[a].apr) || (a - b); });
    var paid = 0, sub = 0, match = 0, first = 0, last = 0, m, i, k, tot;
    for (m = 1; m <= 360; m++) {
      var agi = o.agi * Math.pow(1 + (o.growth || 0), Math.floor((m - 1) / 12)), pay = rapPay(agi, o.dep || 0), I = 0, B = 0;
      for (i = 0; i < n; i++) { I += bal[i] * loans[i].apr / 12; B += bal[i]; }
      var owed = B + I; if (pay > owed) pay = owed;
      if (m === 1) first = pay; last = pay;
      var red = Math.max(0, pay - I), tg = Math.min(50, pay);
      if (pay >= owed - 1e-9) red = B; else if (red < tg) { match += tg - red; red = tg; }
      if (pay < I) sub += I - pay;
      paid += pay;
      for (k = 0; k < n && red > 0; k++) { i = ord[k]; var d = Math.min(bal[i], red); bal[i] -= d; red -= d; }
      tot = 0; for (i = 0; i < n; i++) { if (bal[i] < 0.005) bal[i] = 0; tot += bal[i]; }
      if (tot === 0) return { done: true, months: m, paid: paid, subsidy: sub, match: match, discharged: 0, first: first, last: last };
    }
    return { done: false, months: 360, paid: paid, subsidy: sub, match: match, discharged: tot, first: first, last: last };
  }
  return { MAX: MAX, rateAt: rateAt, minimum: minimum, priority: priority, simulate: simulate, firstMonth: firstMonth, neededFor: neededFor, consolidate: consolidate, before: before, tierTerm: tierTerm, tiered: tiered, rapPay: rapPay, rap: rap };
})();
/* STUDENT-ENGINE:END */

CalcThis.initStudentCalc = function () {
  var E = CalcThis.slnEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('slnLoans')) return;
  var MAXC = 20, MAXE = 10;
  var st = { mode: 'extra', order: 'high', roll: 'yes', lk: 'term', ip: 'add', adv: false, cur: 'USD', dec: 2, n: 0, e: 0, all: false, off: 0 };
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
  function when(m) { if (m === null) return '—'; var t = NOW.getFullYear() * 12 + NOW.getMonth() + m + st.off; return MN[t % 12] + ' ' + Math.floor(t / 12); }
  function whenS(m) { if (m === null) return '—'; var t = NOW.getFullYear() * 12 + NOW.getMonth() + m + st.off; return MN[t % 12].slice(0, 3) + ' ' + Math.floor(t / 12); }
  var chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function lvl(b, apr, months) { var i = apr / 12, x = i > 0 ? b * i / (1 - Math.pow(1 + i, -months)) : b / months; return Math.max(0.01, Math.ceil(x * 100 - 1e-7) / 100); }
  function segHtml(id, label, opts, def) { return '<div class="fld"><span class="lab">' + label + '</span><div class="seg cc-seg" id="' + id + '" role="group" aria-label="' + label + '" data-v="' + def + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '"' + (o[0] === def ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }
  function segWire(root, cb) { [].forEach.call(root.children, function (b) { b.addEventListener('click', function () { [].forEach.call(root.children, function (x) { x.classList.toggle('on', x === b); }); root.setAttribute('data-v', b.getAttribute('data-v')); cb(); }); }); }
  function segPut(id, v) { var r = $(id); r.setAttribute('data-v', v); [].forEach.call(r.children, function (x) { x.classList.toggle('on', x.getAttribute('data-v') === v); }); }
  var ONAME = { high: 'Highest rate first', small: 'Smallest balance first', mine: 'My order' };
  var H = $('slnHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.sln-pair') || el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
    else if (!m) parkHint();
  }
  function parkHint() { $('slnMain').appendChild(H); }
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
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (k && String(c).indexOf(' ') < 0 ? ' class="sln-n"' : '') + (k && head && head[k] ? ' data-h="' + esc(head[k]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fitTables() {
    [].forEach.call(document.querySelectorAll('#slnBody table'), function (t) {
      t.classList.remove('sln-tight', 'sln-stack');
      var wd = t.parentNode.clientWidth; if (!wd) return;
      function wide() { return t.getBoundingClientRect().width > wd + 0.5; }
      if (wide()) { t.classList.add('sln-tight'); if (wide()) t.classList.add('sln-stack'); }
    });
  }

  /* ---------- loan rows ---------- */
  function fld(id, label, unit, ph, mode) { return '<div class="fld"><label class="lab" for="' + id + '">' + label + (unit ? ' <span class="unit">' + unit + '</span>' : '') + '</label><div class="inp"><input id="' + id + '" type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" placeholder="' + ph + '"></div></div>'; }
  function nt(id) { return '<p class="av-note" id="' + id + '" style="display:none"></p>'; }
  function loanRows() { return [].slice.call($('slnLoans').children); }
  function nums() { return loanRows().map(function (r) { return +r.getAttribute('data-n'); }); }
  function renumber() {
    var rows = loanRows();
    rows.forEach(function (row, i) {
      row.querySelector('.sln-h span').textContent = 'Loan ' + (i + 1);
      row.querySelector('.sln-rm').style.display = rows.length > 1 ? '' : 'none';
      row.querySelector('.sln-up').style.display = (st.order === 'mine' && st.adv && i > 0) ? '' : 'none';
    });
    show('slnAddLoan', rows.length < MAXC);
  }
  function addLoan() {
    if (loanRows().length >= MAXC) return null;
    var n = ++st.n, div = document.createElement('div');
    div.className = 'sln-card'; div.setAttribute('data-n', n);
    div.innerHTML = '<p class="sln-h"><span></span><span class="sln-btns"><button class="linkbtn sln-up" type="button">Move up</button><button class="linkbtn sln-rm" type="button">Remove</button></span></p>' +
      fld('slnN' + n, 'Name (optional)', '', 'e.g. Direct unsubsidized', 'text') + nt('slnNN' + n) +
      fld('slnB' + n, 'Balance you owe', '$', 'e.g. 28,000') + nt('slnBN' + n) +
      fld('slnR' + n, 'Interest rate (APR)', '%', 'e.g. 6.5') + nt('slnRN' + n) +
      segHtml('slnS' + n, 'I know my', [['pay', 'Payment'], ['term', 'Time left']], 'pay') + nt('slnSN' + n) +
      '<div id="slnMF' + n + '">' + fld('slnM' + n, 'Monthly payment', '$', 'e.g. 300') + nt('slnMN' + n) + '</div>' +
      '<div id="slnTF' + n + '" style="display:none">' + fld('slnT' + n, 'Time left, in years', '', 'e.g. 10') + nt('slnTN' + n) + '</div>' +
      '<div class="sln-advc" style="display:none">' +
      segHtml('slnF' + n, 'Lender', [['fed', 'Federal'], ['prv', 'Private']], 'fed') + nt('slnFN' + n) +
      segHtml('slnU' + n, 'Interest before the first payment', [['add', 'Adds up'], ['none', 'None']], 'add') + nt('slnUN' + n) +
      '</div>';
    $('slnLoans').appendChild(div);
    segWire($('slnS' + n), function () { show('slnMF' + n, $('slnS' + n).getAttribute('data-v') === 'pay'); show('slnTF' + n, $('slnS' + n).getAttribute('data-v') === 'term'); render(); });
    segWire($('slnF' + n), render); segWire($('slnU' + n), render);
    div.querySelector('.sln-rm').addEventListener('click', function () { if (div.contains(H)) parkHint(); div.remove(); renumber(); render(); });
    div.querySelector('.sln-up').addEventListener('click', function () { var p = div.previousElementSibling; if (p) { $('slnLoans').insertBefore(div, p); renumber(); render(); } });
    div.querySelector('.sln-advc').style.display = st.adv ? '' : 'none';
    renumber();
    if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
    return n;
  }
  function extraRows() { return [].slice.call($('slnExtras').children); }
  function addExtra() {
    if (extraRows().length >= MAXE) return null;
    var n = ++st.e, div = document.createElement('div');
    div.className = 'sln-ex1'; div.setAttribute('data-n', n);
    div.innerHTML = '<p class="sln-h"><span>One-off payment</span><span class="sln-btns"><button class="linkbtn sln-rm" type="button">Remove</button></span></p>' + fld('slnXA' + n, 'Extra amount', '$', 'e.g. 1,000') + fld('slnXM' + n, 'In which month (1 = next payment)', '', 'e.g. 6', 'numeric') + nt('slnXN' + n);
    $('slnExtras').appendChild(div);
    div.querySelector('.sln-rm').addEventListener('click', function () { if (div.contains(H)) parkHint(); div.remove(); show('slnAddExtra', extraRows().length < MAXE); render(); });
    show('slnAddExtra', extraRows().length < MAXE);
    if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
    return n;
  }

  /* ---------- read every box ---------- */
  function readLoan(n, idx, o) {
    var label = 'Loan ' + (idx + 1);
    var name = $('slnN' + n).value.trim().slice(0, 30);
    var B = read('slnB' + n, { name: 'The balance', ex: '28000' });
    var R = read('slnR' + n, { name: 'The interest rate', ex: '6.5', pc: true, max: 100 });
    var sv = $('slnS' + n).getAttribute('data-v') || 'pay', fed = $('slnF' + n).getAttribute('data-v') !== 'prv', acc = $('slnU' + n).getAttribute('data-v') !== 'none';
    var Mp = read('slnM' + n, { name: 'The monthly payment', ex: '300' }), Tt = read('slnT' + n, { name: 'The time left', ex: '10', max: 50 });
    var M = sv === 'pay' ? Mp : Tt;
    var blank = !name && B.e && !B.partial && R.e && !R.partial && Mp.e && !Mp.partial && Tt.e && !Tt.partial && acc && fed;
    var c = { n: n, name: name || label, bal: B.v, apr: R.v === undefined ? undefined : R.v / 100, min: sv === 'pay' ? Mp.v : undefined, years: sv === 'term' ? Tt.v : undefined, sv: sv, fed: fed, accrue: acc, kind: 'loan', promoApr: 0, promoM: 0, blank: blank };
    var rate = R.v === undefined ? null : R.v;
    setNote('slnNN' + n, name ? 'Shown as “' + name + '” in the results.' : 'Helps you tell your loans apart.');
    setNote('slnBN' + n, B.v !== undefined ? (B.v > 0 ? 'Owed today: ' + m2(B.v) + '.' : 'A balance of zero needs no payoff.') : 'What is left to pay on this loan today, interest added so far included.');
    setNote('slnRN' + n, rate !== null ? 'About ' + grp(rate / 12, 3) + '% a month' + (B.v > 0 ? ': ' + m2(B.v * rate / 1200) + ' of interest this month, about ' + m2(B.v * rate / 36500) + ' a day.' : '.') : 'The yearly rate on your statement. Type 0 if there is no interest.');
    setNote('slnSN' + n, sv === 'pay' ? 'The payment your servicer bills each month once repayment starts.' : 'Works out the equal monthly payment that clears the loan in that time.');
    setNote('slnMN' + n, Mp.v !== undefined ? (Mp.v > 0 ? m2(Mp.v) + ' a month goes to this loan.' + (B.v > 0 && rate !== null && Mp.v < B.v * rate / 1200 - 0.005 ? ' That is below this month’s interest of ' + m2(B.v * rate / 1200) + ', so the balance would grow.' : '') : 'Type the monthly payment above zero.') : 'The payment on your statement. Type the time left instead if you do not know it.');
    var tm = Tt.v > 0 ? Math.max(1, Math.round(Tt.v * 12)) : 0;
    setNote('slnTN' + n, Tt.v !== undefined ? (Tt.v > 0 ? pl(tm, 'month') + ' of equal payments' + (B.v > 0 && rate !== null ? ': about ' + m2(lvl(B.v, rate / 100, tm)) + ' a month on what you owe today.' : '.') : 'Type a time above zero.') : 'Years until the loan ends, such as 9.5.');
    setNote('slnFN' + n, fed ? 'Federal loans are the ones the plan comparison below covers.' : 'A private loan is left out of the federal plan comparison.');
    setNote('slnUN' + n, acc ? 'Interest adds up on this loan before your first payment (see “Still in school?”).' : 'No interest is added to this loan before your first payment.');
    c.B = B; c.R = R; c.M = M; c.Mp = Mp; c.Tt = Tt;
    return c;
  }
  function readAll() {
    var o = { loans: [], soft: null, empty: null, req: null, extras: {}, extraTotal: 0 };
    function need(msg, text, at) { if (!o.empty) { o.empty = msg; if (text) o.req = { msg: text, at: at }; } }
    var ids = nums();
    var list = ids.map(function (n, i) { return readLoan(n, i, o); });
    list.forEach(function (c, i) {
      if (c.blank && list.length > 1) { setNote('slnBN' + c.n, 'This loan is empty, so it is not counted.'); return; }
      var B = c.B, R = c.R, M = c.M, who = list.length > 1 ? ' for loan ' + (i + 1) : '';
      if (B.msg) need('Fix the balance' + who + '.', B.msg, 'slnB' + c.n);
      else if (B.partial) need('Finish typing the balance' + who + '.', 'Finish the number.', 'slnB' + c.n);
      else if (B.e) need('Type the balance' + who + '.');
      else if (R.msg) need('Fix the interest rate' + who + '.', R.msg, 'slnR' + c.n);
      else if (R.partial) need('Finish typing the interest rate' + who + '.', 'Finish the number.', 'slnR' + c.n);
      else if (R.e) need('Type the interest rate' + who + '.');
      else if (c.sv === 'pay' && M.msg) need('Fix the monthly payment' + who + '.', M.msg, 'slnM' + c.n);
      else if (c.sv === 'pay' && M.partial) need('Finish typing the monthly payment' + who + '.', 'Finish the number.', 'slnM' + c.n);
      else if (c.sv === 'pay' && M.e) need('Type the monthly payment' + who + '.');
      else if (c.sv === 'pay' && !(M.v > 0)) need('The monthly payment must be above zero' + who + '.', 'The monthly payment must be above zero.', 'slnM' + c.n);
      else if (c.sv === 'term' && M.msg) need('Fix the time left' + who + '.', M.msg, 'slnT' + c.n);
      else if (c.sv === 'term' && M.partial) need('Finish typing the time left' + who + '.', 'Finish the number.', 'slnT' + c.n);
      else if (c.sv === 'term' && M.e) need('Type the time left' + who + '.');
      else if (c.sv === 'term' && !(M.v >= 1 / 12)) need('The time left must be at least 1 month' + who + '.', 'The time left must be at least 1 month (0.1 years).', 'slnT' + c.n);
      else if (B.v > 0) o.loans.push(c);
    });
    if (!o.empty && !o.loans.length) need('Type a balance above zero.', 'The balance must be above zero.', ids.length ? 'slnB' + ids[0] : null);
    extraRows().forEach(function (row) {
      var n = row.getAttribute('data-n'), A = read('slnXA' + n, { name: 'The extra amount', ex: '1000' }), M = read('slnXM' + n, { name: 'The month', ex: '6', max: 1200, int: true }), t;
      if (A.msg) o.soft = o.soft || { msg: A.msg + ' This payment is left out.', at: 'slnXA' + n };
      if (M.msg) o.soft = o.soft || { msg: M.msg + ' This payment is left out.', at: 'slnXM' + n };
      if (A.v > 0 && M.v >= 1) t = m2(A.v) + ' extra in month ' + M.v + ' (' + when(M.v) + ').';
      else if (A.v > 0) t = M.v === 0 ? 'The first payment is month 1.' : 'Type the month too.';
      else t = M.v >= 1 ? 'Type the amount too.' : 'Type the amount and the month.';
      if (A.v > 0 && M.v >= 1) { o.extras[M.v] = (o.extras[M.v] || 0) + A.v; o.extraTotal += A.v; }
      setNote('slnXN' + n, t);
    });
    var Y1 = read('slnYr', { name: 'The yearly extra', ex: '500' });
    if (Y1.msg) o.soft = o.soft || { msg: Y1.msg + ' It is left out for now.', at: 'slnYr' };
    o.yearly = Y1.v > 0 ? Y1.v : 0;
    var Q1 = read('slnQr', { name: 'The quarterly extra', ex: '300' });
    if (Q1.msg) o.soft = o.soft || { msg: Q1.msg + ' It is left out for now.', at: 'slnQr' };
    o.quarterly = Q1.v > 0 ? Q1.v : 0;
    setNote('slnQrNote', Q1.v > 0 ? m2(Q1.v) + ' extra every 3rd month (months 3, 6, 9 and on).' : 'Empty means none.');
    setNote('slnYrNote', Y1.v > 0 ? m2(Y1.v) + ' extra every 12th month (months 12, 24, 36 and on).' : 'A bonus or tax refund, for example. Empty means none.');
    var Bud = read('slnBud', { name: 'The monthly payment', ex: '800' }), Ex = read('slnExtra', { name: 'The extra payment', ex: '150' });
    var Y = read('slnYears', { name: 'The years', ex: '3', max: 100, int: true }), Mo = read('slnMonths', { name: 'The months', ex: '6', max: 1200, int: true });
    o.Bud = Bud; o.Ex = Ex; o.Y = Y; o.Mo = Mo;
    if (o.empty) { st.off = 0; setPhaseNotes(null); planNotes(1, read('slnAGI', { name: 'Your yearly income', ex: '55000' }), read('slnDep', { name: 'The number of dependents', ex: '1', max: 20, int: true }), read('slnGr', { name: 'The yearly rise', ex: '3', pc: true, max: 50 })); return o; }
    applyPhase(o);
    o.first = E.firstMonth(o.loans);
    if (st.mode === 'budget') {
      if (Bud.msg) need('Fix the monthly payment.', Bud.msg, 'slnBud');
      else if (Bud.partial) need('Finish typing the monthly payment.', 'Finish the number.', 'slnBud');
      else if (Bud.e) need('Type how much you can pay a month.');
      else if (!(Bud.v > 0)) need('The monthly payment must be above zero.', 'The monthly payment must be above zero.', 'slnBud');
      else if (Bud.v + 0.005 < o.first.min) need('The payment is below your payments.', 'Your monthly payments add up to ' + m2(Math.ceil(o.first.min * 100 - 1e-6) / 100) + ' a month, more than your payment. Type at least that.', 'slnBud');
      else o.budget = Bud.v;
    } else if (st.mode === 'extra') {
      if (Ex.msg) o.soft = o.soft || { msg: Ex.msg + ' The extra is left out for now.', at: 'slnExtra' };
      else if (Ex.partial) o.soft = o.soft || { msg: 'Finish the number. The extra is left out for now.', at: 'slnExtra' };
      o.budget = o.first.min + (Ex.v || 0);
    } else {
      if (Y.msg) need('Fix the years.', Y.msg, 'slnYears');
      else if (Mo.msg) need('Fix the months.', Mo.msg, 'slnMonths');
      else if (Y.partial || Mo.partial) need('Finish typing the time.', 'Finish the number.', 'slnYears');
      else if (Y.e && Mo.e) need('Type how soon you want to be paid off.');
      else {
        o.N = (Y.v || 0) * 12 + (Mo.v || 0);
        if (o.N < 1) need('The time must be at least 1 month.', 'The time must be at least 1 month.', 'slnMonths');
        else if (o.N > 1200) need('The time must be 100 years or less.', 'The time must be 100 years or less.', 'slnMonths');
      }
    }
    return o;
  }
  /* Still in school?  Reads the fields, adds the interest that builds up before the first payment, turns a time left into a payment and adds the loans borrowed each year. */
  function readPhase(o) {
    var SY = read('slnSY', { name: 'The years in school', ex: '2', max: 10 }), GM = read('slnGM', { name: 'The grace period', ex: '6', max: 60, int: true });
    var NB = read('slnNB', { name: 'The yearly borrowing', ex: '8000' }), NR = read('slnNR', { name: 'The rate of the new loans', ex: '6.5', pc: true, max: 100 }), NT = read('slnNT', { name: 'The repayment time', ex: '10', max: 50 });
    function bad(r, id, tail) { if (r.msg) o.soft = o.soft || { msg: r.msg + ' ' + tail, at: id }; return !!r.msg; }
    var ok = true;
    ok = !bad(SY, 'slnSY', 'Time in school is left out for now.') && ok; ok = !bad(GM, 'slnGM', 'The grace period is left out for now.') && ok;
    var p = { school: SY.v > 0 ? Math.round(SY.v * 12) : 0, grace: GM.v > 0 ? GM.v : 0, pay: st.ip === 'pay', borrow: 0, borrowApr: 0, term: 0 };
    if (SY.partial || GM.partial) o.soft = o.soft || { msg: 'Finish the number. Time before the first payment is left out for now.', at: SY.partial ? 'slnSY' : 'slnGM' };
    if (SY.msg) p.school = 0; if (GM.msg) p.grace = 0; if (SY.partial) p.school = 0; if (GM.partial) p.grace = 0;
    if (NB.v > 0 || !NR.e || !NT.e) {
      var miss = NB.e ? 'Type the amount you borrow each year.' : NR.e ? 'Type the rate of the new loans.' : NT.e ? 'Type how many years you will take to repay them.' : '';
      if (NB.msg) o.soft = o.soft || { msg: NB.msg + ' The new loans are left out.', at: 'slnNB' };
      else if (NR.msg) o.soft = o.soft || { msg: NR.msg + ' The new loans are left out.', at: 'slnNR' };
      else if (NT.msg) o.soft = o.soft || { msg: NT.msg + ' The new loans are left out.', at: 'slnNT' };
      else if (NB.partial || NR.partial || NT.partial) o.soft = o.soft || { msg: 'Finish the number. The new loans are left out for now.', at: NB.partial ? 'slnNB' : NR.partial ? 'slnNR' : 'slnNT' };
      else if (NB.v > 0 && miss) o.soft = o.soft || { msg: miss + ' The new loans are left out for now.', at: NB.e ? 'slnNB' : NR.e ? 'slnNR' : 'slnNT' };
      else if (NB.v > 0 && NT.v > 0 && NR.v !== undefined) { p.borrow = NB.v; p.borrowApr = NR.v / 100; p.term = Math.max(1, Math.round(NT.v * 12)); }
      else if (NB.v > 0 && !(NT.v > 0)) o.soft = o.soft || { msg: 'The repayment time must be above zero. The new loans are left out.', at: 'slnNT' };
    }
    p.SY = SY; p.GM = GM; p.NB = NB; p.NR = NR; p.NT = NT;
    return p;
  }
  function applyPhase(o) {
    var p = readPhase(o), P = p.school + p.grace;
    if (p.borrow > 0 && p.school === 0) { o.soft = o.soft || { msg: 'Type the years you are still in school to add yearly borrowing. The new loans are left out for now.', at: 'slnSY' }; p.borrow = 0; }
    var b = E.before(o.loans, p);
    o.loans.forEach(function (c, i) { c.bal0 = c.bal; c.bal = b.loans[i].bal; c.add = b.loans[i].add; });
    if (b.nb) {
      var nm = p.term, nl = { n: 0, name: 'New loans', bal: b.nb.bal, bal0: 0, add: b.nb.add, apr: p.borrowApr, min: lvl(b.nb.bal, p.borrowApr, nm), sv: 'pay', fed: true, accrue: true, kind: 'loan', promoApr: 0, promoM: 0, isNew: true };
      o.loans.push(nl);
    }
    o.loans.forEach(function (c) { if (c.sv === 'term') c.min = lvl(c.bal, c.apr, Math.max(1, Math.round(c.years * 12))); });
    o.phase = { p: p, P: P, b: b };
    st.off = P;
    setPhaseNotes(o);
  }
  function setPhaseNotes(o) {
    var p = o && o.phase ? o.phase.p : null, P = o && o.phase ? o.phase.P : 0;
    var SY = o && p ? p.SY : read('slnSY', { name: 'The years in school', ex: '2', max: 10 }), GM = o && p ? p.GM : read('slnGM', { name: 'The grace period', ex: '6', max: 60, int: true });
    setNote('slnSYNote', SY.v > 0 ? pl(Math.round(SY.v * 12), 'month') + ' of school left.' + (P > 0 ? ' Your first payment is in ' + when(1) + '.' : '') : 'Empty or 0 means you are already in repayment.');
    setNote('slnGMNote', GM.v > 0 ? pl(GM.v, 'month') + ' of grace after school.' + (SY.v > 0 || !GM.e ? '' : '') : 'The months between leaving school and your first payment. Empty means none.');
    setNote('slnIPNote', st.ip === 'pay' ? 'You pay the interest as it comes, so balances do not grow before the first payment.' : 'The interest builds up and is added to each balance at your first payment.');
    var NB = o && p ? p.NB : read('slnNB', { name: 'The yearly borrowing', ex: '8000' }), NR = o && p ? p.NR : read('slnNR', { name: 'The rate of the new loans', ex: '6.5', pc: true, max: 100 }), NT = o && p ? p.NT : read('slnNT', { name: 'The repayment time', ex: '10', max: 50 });
    setNote('slnNBNote', NB.v > 0 ? m2(NB.v) + ' borrowed at the start of each school year' + (SY.v > 0 ? ', for ' + pl(Math.ceil(SY.v), 'year') + ' (' + m2(NB.v * Math.ceil(SY.v)) + ').' : '. Type the years in school too.') : 'Loans you will still take. Empty means none.');
    setNote('slnNRNote', NR.v !== undefined ? grp(NR.v, 2) + '% a year on the new loans.' : 'The yearly rate of the loans you will still take.');
    setNote('slnNTNote', NT.v > 0 ? pl(Math.max(1, Math.round(NT.v * 12)), 'month') + ' of equal payments for the new loans.' : 'Years you will take to repay the new loans.');
  }
  function modeNotes(o) {
    var f = o.first;
    setNote('slnBudNote', o.Bud.v > 0 && f && o.Bud.v + 0.005 >= f.min ? 'That is ' + m2(o.Bud.v - f.min) + ' above the ' + m2(f.min) + ' of payments next month.' : f ? 'Your payments are ' + m2(f.min) + ' next month; interest is ' + m2(f.interest) + '.' : 'Everything you can put towards all your loans, payments included.');
    setNote('slnExtraNote', o.Ex.v > 0 && f ? m2(o.Ex.v) + ' on top of the ' + m2(f.min) + ' of payments: ' + m2(f.min + o.Ex.v) + ' a month in all.' : f ? 'Empty means no extra: only the ' + m2(f.min) + ' of payments is paid, and the money of a finished loan moves on.' : 'What you can add to your payments each month. Empty means none.');
    var N = (o.Y.v || 0) * 12 + (o.Mo.v || 0);
    setNote('slnTimeNote', N > 0 ? pl(N, 'month') + ': paid off by ' + when(Math.min(N, 1200)) + '.' : 'Years, months, or both.');
    setNote('slnModeNote', st.mode === 'budget' ? 'Every payment comes first; the rest goes to one loan at a time.' : st.mode === 'extra' ? 'The extra is added to the sum of your payments.' : 'Finds the monthly payment that gets you there.');
    var multi = loanRows().length > 1;
    setNote('slnOrderNote', !multi ? 'Add a second loan to see the order matter.' : st.order === 'high' ? 'Spare money goes to the highest rate (the avalanche). This costs the least interest in most cases.' : st.order === 'small' ? 'Spare money goes to the smallest balance (the snowball), so a loan is closed sooner.' : 'Spare money goes to loan 1 first, then loan 2. Use “Move up” on a loan.');
    setNote('slnRollNote', st.roll === 'yes' ? 'When a loan is paid off, its payment goes to the next one, so the total stays the same.' : 'When a loan is paid off, its payment is no longer made, so the total shrinks.');
  }

  /* ---------- pictures ---------- */
  var COL = ['#37503F', '#B5761F', '#6B5F52', '#B5503F', '#7C9A86', '#8F5C13', '#D4AC6C', '#3E5C76'];
  function chart(loans, sim, minSim, startBal) {
    var T = Math.max(1, sim.rows.length), top = startBal;
    var W = 340, Ht = 230, L = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, B = 32, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(m) { return L + m / T * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    var n = loans.length, step = Math.max(1, Math.floor(T / 150)), ms = [0], k, i;
    sim.rows.forEach(function (r, ix) { if ((ix + 1) % step === 0 || ix === sim.rows.length - 1) ms.push(r.m); });
    function eachAt(m) { return m === 0 ? loans.map(function (d) { return d.bal; }) : sim.rows[m - 1].each; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="What you owe on each loan, month by month" class="sln-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    for (k = n - 1; k >= 0; k--) {
      var up = [], lo = [];
      ms.forEach(function (m) { var e = eachAt(m), a = 0, b = 0; for (i = 0; i <= k; i++) a += e[i]; for (i = 0; i < k; i++) b += e[i]; up.push([m, a]); lo.push([m, b]); });
      var pts = up.concat(lo.reverse()).map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
      s += '<polygon class="sln-band" fill="' + COL[k % COL.length] + '" fill-opacity="0.85" stroke="#fff" stroke-width="0.6" points="' + pts + '"/>';
    }
    if (minSim) {
      var mp = [[0, startBal]];
      minSim.rows.forEach(function (r) { if (r.m <= T && (r.m % step === 0 || r.m === T)) mp.push([r.m, r.bal]); });
      if (mp.length > 1) s += '<polyline class="sln-l-min" fill="none" stroke="#1F1B16" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round" points="' + mp.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(Math.min(p[1], top)).toFixed(1); }).join(' ') + '"/>';
    }
    s += '<text x="' + L + '" y="' + (Ht - 9) + '" font-size="14" fill="#6B5F52">Now</text><text x="' + (W - Rr) + '" y="' + (Ht - 9) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + esc(pl(Math.round(T / 12 * 10) / 10, 'year')) + '</text></svg>';
    s += '<div class="sln-key">' + loans.map(function (d, j) { return '<span><b class="sln-sw" style="background:' + COL[j % COL.length] + '"></b>' + esc(d.name) + ': ' + (sim.per[j].month ? 'gone ' + esc(whenS(sim.per[j].month)) : 'not paid off') + '</span>'; }).join('') + (minSim ? '<span><b class="sln-sw sln-sw-dash"></b>Left if you pay only your payments</span>' : '') + '</div>';
    $('slnChart').innerHTML = s;
  }

  function preChart(o) {
    var ph = o.phase, P = ph ? ph.P : 0;
    if (!(P > 0)) { show('slnPreWrap', false); return; }
    var p = ph.p, old = o.loans.filter(function (c) { return !c.isNew; }), nb = ph.b.nb;
    function at(t) {
      var v = 0, j;
      old.forEach(function (c) { v += c.bal0 + (!p.pay && c.accrue ? c.bal0 * c.apr / 12 * t : 0); });
      if (nb) for (j = 0; j < nb.years; j++) { if (t >= 12 * j) v += p.borrow + (!p.pay ? p.borrow * p.borrowApr / 12 * (t - 12 * j) : 0); }
      return v;
    }
    var top = 0, t, series = [];
    for (t = 0; t <= P; t++) { var v = at(t); series.push(v); if (v > top) top = v; }
    if (!(top > 0)) { show('slnPreWrap', false); return; }
    var W = 340, Ht = 210, L = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, B = 34, pw = W - L - Rr, ph2 = Ht - Tp - B;
    function X(m) { return L + m / P * pw; }
    function Y(v) { return Tp + ph2 - v / top * ph2; }
    var s2 = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="What you owe before your first payment" class="sln-svg">';
    [0, top / 2, top].forEach(function (g) { s2 += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(g).toFixed(1) + '" y2="' + Y(g).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(g) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(g) + '</text>'; });
    var pts = series.map(function (q, i) { return X(i).toFixed(1) + ',' + Y(q).toFixed(1); });
    s2 += '<polygon fill="#B5761F" fill-opacity="0.25" points="' + X(0).toFixed(1) + ',' + Y(0).toFixed(1) + ' ' + pts.join(' ') + ' ' + X(P).toFixed(1) + ',' + Y(0).toFixed(1) + '"/>';
    s2 += '<polyline class="sln-l-pre" fill="none" stroke="#8F5C13" stroke-width="2.4" stroke-linejoin="round" points="' + pts.join(' ') + '"/>';
    if (p.school > 0 && p.grace > 0) s2 += '<line x1="' + X(p.school).toFixed(1) + '" x2="' + X(p.school).toFixed(1) + '" y1="' + Tp + '" y2="' + (Ht - B) + '" stroke="#6B5F52" stroke-width="1.4" stroke-dasharray="4 3"/>';
    s2 += '<text x="' + L + '" y="' + (Ht - 10) + '" font-size="14" fill="#6B5F52">Now</text>';
    if (p.school > 0 && p.grace > 0) s2 += '<text x="' + X(p.school).toFixed(1) + '" y="' + (Ht - 10) + '" text-anchor="middle" font-size="14" fill="#6B5F52">Grace</text>';
    s2 += '<text x="' + (W - Rr) + '" y="' + (Ht - 10) + '" text-anchor="end" font-size="14" fill="#6B5F52">First payment</text></svg>';
    $('slnPre').innerHTML = s2;
    var rows = [['Owed today', m2(old.reduce(function (a, c) { return a + c.bal0; }, 0))]];
    if (nb) rows.push(['Borrowed while in school', m2(nb.borrowed)]);
    rows.push([p.pay ? 'Interest you pay on the way' : 'Interest added to the balance', m2(p.pay ? ph.b.paid : ph.b.accrued)]);
    rows.push(['Owed at your first payment', m2(ph.b.loans.reduce(function (a, c) { return a + c.bal; }, 0) + (nb ? nb.bal : 0))]);
    tbl('slnPreT', null, rows, ['', '', '', 'sln-sum'].slice(0, rows.length - 1).concat(['sln-sum']));
    setNote('slnPreNote', pl(P, 'month') + ' before the first payment: ' + (p.school ? pl(p.school, 'month') + ' in school' : 'no school time') + (p.grace ? ' and ' + pl(p.grace, 'month') + ' of grace' : '') + '. Interest is simple (balance × rate ÷ 12 a month) and ' + (p.pay ? 'paid as it comes.' : 'added to the balance at the first payment.'));
    show('slnPreWrap', true);
  }
  function planNotes(nfed, AG, DP, GR) {
    setNote('slnAGINote', !nfed ? 'Every loan is marked private, so there is nothing to compare. Mark one as federal.' : AG.v !== undefined ? 'Income of ' + m2(AG.v) + ' a year' + (AG.v <= 10000 ? ': the base payment is 120 a year, so 10 a month.' : ': the base payment is ' + (Math.min(10, Math.ceil(AG.v / 10000) - 1)) + '% of it, ' + m2(E.rapPay(AG.v, 0)) + ' a month before dependents.') : 'Your adjusted gross income. Empty leaves RAP out.');
    setNote('slnDepNote', DP.v > 0 ? m2(50 * DP.v) + ' a month comes off the RAP payment, never below 10.' : 'Each dependent on your tax return lowers the RAP payment by 50 a month. Empty means none.');
    setNote('slnGrNote', GR.v > 0 ? 'Income is raised ' + grp(GR.v, 2) + '% every 12 months.' : 'Empty keeps your income the same every year.');
  }
  function plans(o) {
    if (!st.adv) { show('slnPlWrap', false); return; }
    var fed = o.loans.filter(function (c) { return c.fed; });
    var AG = read('slnAGI', { name: 'Your yearly income', ex: '55000' }), DP = read('slnDep', { name: 'The number of dependents', ex: '1', max: 20, int: true }), GR = read('slnGr', { name: 'The yearly rise', ex: '3', pc: true, max: 50 });
    var soft = [[AG, 'slnAGI', 'RAP is left out for now.'], [DP, 'slnDep', 'RAP is left out for now.'], [GR, 'slnGr', 'The rise is left out for now.']].filter(function (x) { return x[0].msg; })[0];
    if (soft && !o.soft) setHint(soft[0].msg + ' ' + soft[2], soft[1]);
    planNotes(fed.length, AG, DP, GR);
    if (!fed.length) { show('slnPlWrap', false); return; }
    var typed = E.simulate(fed, { mode: 'min', order: st.order }), tr = E.tiered(fed), rows = [], cls = [];
    var f1 = typed.rows.length ? typed.rows[0].paid : 0;
    rows.push(['Your payments', m2(f1), typed.done ? span(typed.months) : 'Over 100 years', m2(typed.paid), '—']); cls.push('');
    rows.push(['Tiered Standard', m2(tr.pay), span(tr.term), m2(tr.sim.paid), '—']); cls.push('');
    var rp = null;
    if (AG.v !== undefined && !AG.msg && !DP.msg) {
      rp = E.rap(fed, { agi: AG.v, dep: DP.v || 0, growth: GR.v > 0 ? GR.v / 100 : 0 });
      rows.push(['RAP', m2(rp.first) + (Math.abs(rp.last - rp.first) > 0.005 ? ' first' : ''), rp.done ? span(rp.months) : '30 years', m2(rp.paid), rp.done ? '—' : m2(rp.discharged)]); cls.push('');
    }
    tbl('slnPlT', ['', 'A month', 'Time', 'You pay', 'Left at the end'], rows, cls);
    var P = fed.reduce(function (a, c) { return a + c.bal; }, 0);
    var t = 'Federal loans only (' + m2(P) + '). Tiered Standard: ' + pl(tr.term / 12, 'year') + ' for this balance (under 25,000: 10 years; under 50,000: 15; under 100,000: 20; above: 25), payments of at least 50 a month.';
    if (rp) t += ' RAP: ' + (rp.subsidy > 0.5 ? 'the interest that your payment does not cover, ' + m2(rp.subsidy) + ' in all here, is not added to the balance; ' : '') + (rp.match > 0.5 ? 'matching principal payments of ' + m2(rp.match) + ' here; ' : '') + (rp.done ? 'paid off in ' + span(rp.months) + '.' : 'what is left after 360 payments, ' + m2(rp.discharged) + ', is discharged and may be taxed.');
    else t += ' Type your yearly income to add RAP.';
    t += ' These plans cover Direct Loans; Perkins and FFEL loans are not repaid under them. Income stays the same unless you type a yearly rise.';
    setNote('slnPlNote', t);
    show('slnPlWrap', true);
  }

  /* ---------- result ---------- */
  function blankResult(lab, mlab, msg) {
    $('slnLab').textContent = lab; $('slnBig').textContent = '—'; $('slnBig').parentNode.classList.remove('cc-long'); $('slnSub').textContent = msg; $('slnBody').style.display = 'none';
    $('slnMLab').textContent = mlab; $('slnMVal').textContent = '—'; last = null; show('slnPreWrap', false); show('slnPlWrap', false);
  }
  var last = null;
  function render() {
    show('slnBudF', st.mode === 'budget'); show('slnExtraF', st.mode === 'extra'); show('slnTimeF', st.mode === 'time'); show('slnOrderF', true);
    renumber();
    var LAB = st.mode === 'time' ? 'Monthly payment needed' : 'Paid off in', MLAB = st.mode === 'time' ? 'Pay a month' : 'Paid off in';
    var o = readAll();
    modeNotes(o);
    if (o.empty) {
      blankResult(LAB, MLAB, o.empty);
      var hh = o.req || o.soft; setHint(hh ? hh.msg : '', hh ? hh.at : null); refiNotes(o, null); return;
    }
    var loans = o.loans, order = st.order, roll = st.roll === 'yes', budget = o.budget, f = o.first;
    var opt = { roll: roll, extras: o.extras, yearly: o.yearly, quarterly: o.quarterly };
    function run(b, ord, x) { return E.simulate(loans, { mode: 'budget', budget: b, order: ord, roll: roll, extras: o.extras, yearly: o.yearly, quarterly: o.quarterly, max: x }); }
    var sim;
    if (st.mode === 'time') {
      budget = E.neededFor(loans, o.N, order, opt);
      if (budget === null) { blankResult(LAB, MLAB, 'That time is too short to work out.'); setHint('Allow more months.', 'slnMonths'); return; }
    }
    sim = run(budget, order);
    var minSim = E.simulate(loans, { mode: 'min', order: order, extras: o.extras, yearly: o.yearly, quarterly: o.quarterly });
    var startBal = f.bal;
    var SECTIONS = ['slnBar', 'slnBarKey', 'slnBarNote', 'slnChartWrap', 'slnMotWrap', 'slnLoanWrap', 'slnStepWrap', 'slnLnWrap', 'slnTrapWrap', 'slnMoreWrap', 'slnSchWrap', 'slnTools', 'slnHowH', 'slnHow'];
    SECTIONS.forEach(function (id) { show(id, true); });
    if (!sim.done) {
      var N3 = E.neededFor(loans, 36, order, opt);
      $('slnLab').textContent = LAB; $('slnBig').textContent = 'Over 100 years'; $('slnBig').parentNode.classList.add('cc-long'); $('slnMLab').textContent = MLAB; $('slnMVal').textContent = '100+ years';
      $('slnSub').textContent = 'At this payment the loan is not paid off within 100 years.'; $('slnBody').style.display = '';
      $('slnTip').textContent = 'Next month’s interest is ' + m2(f.interest) + ' on ' + m2(startBal) + '.' + (N3 !== null ? ' To be paid off in 3 years, pay ' + m2(Math.ceil(N3 * 100 - 1e-6) / 100) + ' a month.' : '');
      SECTIONS.forEach(function (id) { show(id, false); }); show('slnPreWrap', false); show('slnPlWrap', false);
      var nr = [['Your plan', m2(budget), 'Over 100 years', '—']];
      if (N3 !== null) { var s3 = run(N3, order); nr.push(['Paid off in 3 years', m2(N3), span(s3.months), m2(s3.interest)]); }
      tbl('slnTrapT', ['', 'A month', 'Time', 'Interest'], nr); show('slnTrapWrap', true);
      setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null); refiNotes(o, null); last = null; fitTables(); return;
    }
    var big = st.mode === 'time' ? m2(budget) : span(sim.months);
    var sub = st.mode === 'time' ? 'Paid off in ' + span(sim.months) + ' (' + when(sim.months) + '). Interest ' + m2(sim.interest) + ', total paid ' + m2(sim.paid) + '.' : 'Paid off in ' + when(sim.months) + ' paying ' + m2(budget) + ' a month. Interest ' + m2(sim.interest) + ', total paid ' + m2(sim.paid) + '.';
    $('slnLab').textContent = LAB; $('slnBig').textContent = big; $('slnBig').parentNode.classList.toggle('cc-long', big.length > 14); $('slnSub').textContent = sub; $('slnBody').style.display = '';
    $('slnMLab').textContent = MLAB; $('slnMVal').textContent = st.mode === 'time' ? (big.length > 13 ? shortM(budget) : big) : (sim.months >= 24 ? grp(Math.round(sim.months / 1.2) / 10, 1) + ' years' : pl(sim.months, 'month'));
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    if (o.phase && o.phase.P > 0) $('slnSub').textContent += ' Your first payment is in ' + when(1) + ', after ' + pl(o.phase.P, 'month') + ' of school and grace.';
    var tip;
    if (minSim.done && minSim.months > sim.months) tip = 'Compared with paying only your typed payments you finish ' + span(minSim.months - sim.months) + ' sooner and save ' + m2(minSim.interest - sim.interest) + ' of interest.';
    else if (!minSim.done) tip = 'Paying only your payments would not clear this within 100 years.';
    else tip = 'This is about the same as paying only your payments.';
    $('slnTip').textContent = tip;
    var sh = sim.paid > 0 ? sim.interest / sim.paid * 100 : 0;
    var wavg = 0; loans.forEach(function (c) { wavg += c.bal * E.rateAt(c, 1); }); wavg = startBal > 0 ? wavg / startBal : 0;
    $('slnBar').innerHTML = '<i class="sln-p" style="width:' + (100 - sh).toFixed(3) + '%"></i><i class="sln-i" style="width:' + sh.toFixed(3) + '%"></i>';
    setNote('slnBarNote', 'Of every ' + m2(100) + ' you pay, ' + m2(sh) + ' is interest. You owe ' + m2(startBal) + ' today, at an average rate of ' + grp(wavg * 100, 2) + '% weighted by balance.');
    chart(loans, sim, minSim.done || minSim.rows.length ? minSim : null, startBal);
    preChart(o); plans(o);
    var multi = loans.length > 1;
    /* cost of motivation: the orders side by side */
    show('slnMotWrap', multi);
    if (multi) {
      var ords = ['high', 'small']; if (order === 'mine') ords.push('mine');
      var res = ords.map(function (k) { return { k: k, s: k === order ? sim : run(budget, k) }; });
      function firstWin(s) { var fm = 1e9; s.per.forEach(function (p) { if (p.month && p.month < fm) fm = p.month; }); return fm; }
      tbl('slnMotT', ['Order', 'Paid off', 'Interest', 'First loan gone'], res.map(function (r) { var fm = firstWin(r.s); return [ONAME[r.k].replace(' first', ''), r.s.done ? whenS(r.s.months).replace(' ', '\u00a0') : 'Never', r.s.done ? m2(r.s.interest) : '—', fm < 1e9 ? 'Month\u00a0' + fm : '—']; }), res.map(function (r) { return r.k === order ? 'sln-sum' : ''; }));
      var hi = res[0].s, sm = res[1].s, d = sm.interest - hi.interest, fh = firstWin(hi), fs = firstWin(sm), txt = '';
      if (hi.done && sm.done) {
        if (Math.abs(d) < 0.5 && sm.months === hi.months) txt = 'Both orders cost the same here, so pick the one that keeps you going.';
        else if (d > 0) txt = 'The snowball costs ' + m2(d) + ' more interest' + (sm.months > hi.months ? ' and ends ' + span(sm.months - hi.months) + ' later' : '') + (fs < fh ? ', but it closes the first loan in month ' + fs + ' instead of month ' + fh + '.' : (fs === fh ? '. Both close the first loan in month ' + fs + '.' : '. Its first loan is gone in month ' + fs + ' against month ' + fh + '.'));
        else txt = 'Here the snowball costs ' + m2(-d) + ' less than the avalanche, because of the rates or payments you entered.';
      }
      setNote('slnMotNote', txt);
    }
    var seq = loans.map(function (c, i) { return { c: c, p: sim.per[i] }; }).sort(function (a, b) { return (a.p.month || 1e9) - (b.p.month || 1e9); });
    tbl('slnLoanT', ['Loan', 'Paid off in', 'Interest', 'Total paid'], seq.map(function (q, i) { return [(multi ? (i + 1) + '.\u00a0' : '') + q.c.name, q.p.month ? q.p.month + (q.p.month === 1 ? '\u00a0month' : '\u00a0months') : 'Never', m2(q.p.interest), m2(q.p.paid)]; }));
    $('slnLoanH').textContent = multi ? 'Payoff order, loan by loan' : 'Your loan';
    show('slnStepWrap', multi);
    if (multi) {
      $('slnSteps').innerHTML = loans.map(function (c, i) {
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
    var three = E.neededFor(loans, 36, order, opt);
    var sim3 = three !== null ? run(three, order) : null;
    var trows = [['Payments only', m2(minSim.rows[0].paid) + ', then less', minSim.done ? span(minSim.months) : 'Over 100 years', minSim.done ? m2(minSim.interest) : '—']];
    if (sim3) trows.push(['Paid off in 3 years', m2(three), span(sim3.months), m2(sim3.interest)]);
    trows.push(['Your plan', m2(budget), span(sim.months), m2(sim.interest)]);
    tbl('slnTrapT', ['', 'A month', 'Time', 'Interest'], trows, trows.map(function (r) { return r[0] === 'Your plan' ? 'sln-sum' : ''; }));
    var unit = Math.pow(10, Math.max(1, String(Math.round(budget)).length - 2));
    var adds = budget < 1000 ? [25, 50, 100, 200] : [unit * 2.5, unit * 5, unit * 10, unit * 20];
    tbl('slnMoreT', ['Pay a month', 'Time', 'Interest', 'You save'], adds.map(function (a) { var s = run(budget + a, order); return [m2(budget + a), span(s.months), m2(s.interest), m2(Math.max(0, sim.interest - s.interest))]; }));
    setNote('slnMoreNote', 'Adding ' + m2(adds[0]) + ' to ' + m2(adds[3]) + ' a month on top of your ' + m2(budget) + '.');
    refiNotes(o, { sim: sim, budget: budget, order: order });
    var rows = sim.rows, lim = st.all ? rows.length : Math.min(24, rows.length);
    tbl('slnSchT', ['Month', 'You pay', 'Interest', 'Still owed'], rows.slice(0, lim).map(function (r) { return [r.m + '. ' + whenS(r.m), m2(r.paid), m2(r.interest), m2(r.bal)]; }));
    show('slnAll', rows.length > 24);
    $('slnAll').textContent = st.all ? 'Show the first 24 months' : 'Show all ' + grp(rows.length, 0) + ' months';
    var c1 = loans[0], how = [
      'Each month, interest is added to every loan: balance × yearly rate ÷ 12. For ' + c1.name + ' next month: ' + m2(c1.bal) + ' × ' + grp(E.rateAt(c1, 1) * 100, 2) + '% ÷ 12 = ' + m2(c1.bal * E.rateAt(c1, 1) / 12) + '.',
      'Every loan gets its payment, then the rest of your ' + m2(budget) + ' goes to one loan at a time (' + ONAME[order].toLowerCase() + ').',
      roll ? 'When a loan reaches zero, the money it used moves to the next loan.' : 'When a loan reaches zero, its payment stops and the total you pay shrinks.',
      'This repeats until every balance is zero: ' + pl(sim.months, 'month') + ', about ' + grp(Math.round(sim.months * 365 / 12), 0) + ' days.'
    ];
    $('slnHow').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('slnCopyTxt').textContent = 'Loan payoff: ' + loans.length + (loans.length === 1 ? ' loan, ' : ' loans, ') + m2(startBal) + ' owed. ' + (st.mode === 'time' ? 'Pay ' + m2(budget) + ' a month for ' + span(sim.months) : 'Paying ' + m2(budget) + ' a month: ' + span(sim.months)) + ', ' + ONAME[order].toLowerCase() + '. Paid off ' + when(sim.months) + '. Interest ' + m2(sim.interest) + '. Estimate from calcthis.co/loan-payoff-calculator/';
    last = { loans: loans, sim: sim };
    fitTables();
  }

  function refiNotes(o, plan) {
    var R = read('slnLR', { name: 'The loan rate', ex: '11', pc: true, max: 100 }), T = read('slnLT', { name: 'The loan term', ex: '36', max: 600, int: true }), P = read('slnLP', { name: 'The loan payment', ex: '250' }), F = read('slnLF', { name: 'The upfront fee', ex: '200' });
    var term = st.lk !== 'pay', K = term ? T : P, kid = term ? 'slnLT' : 'slnLP', what = term ? 'term in months' : 'monthly payment';
    show('slnLTF', term); show('slnLPF', !term);
    var bad = [[R, 'slnLR'], [K, kid], [F, 'slnLF']].filter(function (x) { return x[0].msg; })[0], err = bad ? { msg: bad[0].msg, at: bad[1] } : null;
    if (!err && K.v !== undefined && !(K.v > 0)) err = { msg: term ? 'The loan term must be at least 1 month.' : 'The loan payment must be above zero.', at: kid };
    var ready = R.v !== undefined && K.v > 0 && !err;
    var more = ready ? '' : ' Type the loan rate and the ' + what + ' to use it.';
    setNote('slnLRNote', R.v !== undefined ? 'The loan charges ' + grp(R.v, 2) + '% a year.' + (K.v === undefined ? ' Type the ' + what + ' too.' : '') : 'The yearly rate the lender quotes for one loan that pays off all your loans.');
    setNote('slnLTNote', T.v !== undefined ? pl(T.v, 'month') + ' of equal payments.' + (R.v === undefined ? ' Type the loan rate too.' : '') : 'How long the loan runs.');
    setNote('slnLPNote', P.v !== undefined ? m2(P.v) + ' a month goes to the loan.' + (R.v === undefined ? ' Type the loan rate too.' : '') : 'What you would pay the lender each month.');
    setNote('slnLFNote', F.v !== undefined ? m2(F.v) + ' is paid when the loan starts and is counted in its APR.' + more : 'Empty means no fee.');
    var on = false;
    if (ready && plan) {
      var P0 = o.first.bal, fee = F.v || 0;
      if (fee >= P0) err = { msg: 'The fee must be less than the ' + m2(P0) + ' borrowed.', at: 'slnLF' };
      else {
        var L = E.consolidate(P0, term ? { rate: R.v / 100, months: T.v, fee: fee } : { rate: R.v / 100, pay: P.v, fee: fee });
        if (!L.done) err = { msg: 'That payment would not clear the loan within 100 years; its first month of interest is ' + m2(P0 * R.v / 1200) + '.', at: kid };
        else { refiTable(o, plan, L); on = true; }
      }
    }
    show('slnLnWrap', on);
    if (err && !o.soft && !o.req && H.style.display !== 'block') setHint(err.msg + ' The loan check is left out for now.', err.at);
  }
  function refiTable(o, plan, L) {
    var base = plan.sim, avg = 0, sum = 0; o.loans.forEach(function (c) { avg += c.bal * E.rateAt(c, 1); sum += c.bal; }); avg = avg / sum;
    var month = plan.budget, cost = L.interest + L.fee, dm = L.months - base.months, dc = cost - base.interest, dt = L.total - base.paid;
    var left = o.extraTotal > 0 || o.yearly > 0;
    function sg(v, fm) { return Math.abs(v) < 0.005 ? fm(0) : (v > 0 ? '+' : '−') + fm(Math.abs(v)); }
    tbl('slnLnT', ['', 'Your plan', 'New loan', 'Change'], [
      ['Rate a year', grp(avg * 100, 2) + '%', grp(L.apr * 100, 2) + '%', sg((L.apr - avg) * 100, function (v) { return grp(v, 2); })],
      ['A month', m2(month), m2(L.pay), sg(L.pay - month, m2)],
      ['Months', grp(base.months, 0), grp(L.months, 0), sg(dm, function (v) { return grp(v, 0); })],
      ['Interest and fee', m2(base.interest), m2(cost), sg(dc, m2)],
      ['Total paid', m2(base.paid), m2(L.total), sg(dt, m2)]
    ], ['', '', '', 'sln-sum', '']);
    setNote('slnLnNote', (dc < -0.5 ? 'The loan saves ' + m2(-dc) + ' of interest and fee.' : dc > 0.5 ? 'The loan costs ' + m2(dc) + ' more in interest and fee.' : 'The loan makes no real difference.') + ' Your rate is the average weighted by balance; the loan’s includes its fee.' + (left ? ' One-off and yearly extra payments are in your plan but not in the loan.' : ''));
  }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  [['slnMode', 'mode'], ['slnOrder', 'order'], ['slnRoll', 'roll'], ['slnLK', 'lk'], ['slnIP', 'ip']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); });
  });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  function setAdv(on) {
    st.adv = on; $('slnAdvBtn').classList.toggle('open', on); $('slnAdvBtnLab').textContent = on ? 'Go simple' : 'Go advanced';
    show('slnAdvIn', on); show('slnMineBtn', on);
    loanRows().forEach(function (r) { r.querySelector('.sln-advc').style.display = on ? '' : 'none'; });
  }
  function resetAdv() {
    loanRows().forEach(function (r) { var n = r.getAttribute('data-n'); segPut('slnF' + n, 'fed'); segPut('slnU' + n, 'add'); });
    if ($('slnExtras').contains(H) || $('slnAdvIn').contains(H)) parkHint();
    $('slnExtras').innerHTML = ''; st.e = 0; show('slnAddExtra', true);
    ['slnYr', 'slnQr', 'slnLR', 'slnLT', 'slnLP', 'slnLF', 'slnSY', 'slnGM', 'slnNB', 'slnNR', 'slnNT', 'slnAGI', 'slnDep', 'slnGr'].forEach(function (id) { $(id).value = ''; });
    segPut('slnIP', 'add'); st.ip = 'add';
    segSet('slnLK', 'lk', 'term'); segSet('slnRoll', 'roll', 'yes');
    if (st.order === 'mine') segSet('slnOrder', 'order', 'high');
  }
  function clearAll() {
    parkHint(); $('slnLoans').innerHTML = ''; st.n = 0; st.all = false;
    ['slnBud', 'slnExtra', 'slnYears', 'slnMonths'].forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('slnMode', 'mode', 'extra'); segSet('slnOrder', 'order', 'high'); addLoan();
  }
  $('slnMain').closest('.card').addEventListener('input', function () { render(); });
  $('slnAddLoan').addEventListener('click', function () { addLoan(); render(); });
  $('slnAddExtra').addEventListener('click', function () { addExtra(); render(); });
  $('slnEx').addEventListener('click', function () {
    clearAll(); var a = loanRows()[0].getAttribute('data-n');
    var data = [['Direct subsidized', '9500', '4.99', '105'], ['Direct unsubsidized', '14000', '6.54', '165'], ['Private loan', '7500', '8.2', '120']];
    data.forEach(function (d, i) { var n = i ? addLoan() : a; $('slnN' + n).value = d[0]; $('slnB' + n).value = d[1]; $('slnR' + n).value = d[2]; $('slnM' + n).value = d[3]; });
    $('slnExtra').value = '100'; render();
  });
  $('slnClear').addEventListener('click', function () { clearAll(); setAdv(st.adv); render(); });
  $('slnAdvBtn').addEventListener('click', function () { var on = !st.adv; if (!on) resetAdv(); setAdv(on); render(); });
  $('slnAll').addEventListener('click', function () { st.all = !st.all; render(); });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('slnCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('slnCur'));
    $('slnCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('slnCur').addEventListener('change', function () { st.cur = $('slnCur').value || 'USD'; st.dec = decOf(st.cur); $('slnCur').querySelector('.csel-val').textContent = st.cur; render(); });
  addLoan();
  render();
};
/* STUDENT:END */
