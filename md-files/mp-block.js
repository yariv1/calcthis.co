/* MPAY:BEGIN */
/* MPAY-ENGINE:START */
/* Mortgage payoff calculator, built on CalcThis.lpEngine (month by month balance, extras, 26 and 52 payments a year).
   Interest compounds monthly (US) or twice a year (Canada); every payment frequency earns the same effective yearly rate.
   PMI: request cancellation when the balance reaches 80% of the original value, automatic end at 78% on the scheduled balance or at the midpoint of the term (CFPB, reviewed 2026-08-28). */
CalcThis.mpEngine = (function () {
  var L = CalcThis.lpEngine;
  function cp(a, b) { var x = {}, k; for (k in a) x[k] = a[k]; for (k in (b || {})) x[k] = b[k]; return x; }
  /* "25", "25 years", "24y 4m", "292 months": months, or null */
  function parseSpan(raw, def) {
    var s = String(raw || '').trim().toLowerCase(), re = /^(\d+(?:\.\d+)?|\.\d+)\s*([a-z]*)\s*,?\s*/, tot = 0, n = 0, m;
    if (!s) return null;
    while (s) {
      m = re.exec(s); if (!m) return null;
      var u = m[2] || (n === 0 ? def : 'm'), v = parseFloat(m[1]);
      if (/^(y|yr|yrs|year|years)$/.test(u)) tot += v * 12; else if (/^(m|mo|mos|month|months)$/.test(u)) tot += v; else return null;
      s = s.slice(m[0].length); n++;
      if (n > 2) return null;
    }
    return Math.round(tot);
  }
  /* a number followed by the start of a unit word still being typed */
  function partialSpan(raw) {
    var s = String(raw || '').trim().toLowerCase(), m = /^(.*?)([a-z]+)$/.exec(s), W = ['year', 'years', 'yrs', 'months', 'month', 'mos', 'mo'];
    if (!m || !/\d/.test(m[1])) return false;
    return W.some(function (w) { return w.indexOf(m[2]) === 0; }) && (parseSpan(m[1] + 'y', 'y') !== null || parseSpan(m[1], 'y') !== null);
  }
  function pmt(B, annual, n, comp) { var r = L.prate(annual, 12, comp); return r === 0 ? B / n : B * r / (1 - Math.pow(1 + r, -n)); }
  function baseCfg(o) { return { B: o.bal, annual: o.annual, ppy: 12, comp: o.comp, type: 'level', pay: o.pay, start: o.start }; }
  /* the monthly extra: from the first payment per payment, or (when it starts later) as an amount in every month from that month */
  function addExtra(c, X, from, f) {
    var ones = cp(c.ones || {}, {}), q;
    if (from > 1 && X > 0) { for (q = from; q < from + 1200; q++) ones[q] = (ones[q] || 0) + X; c.extra = 0; } else c.extra = X * f;
    c.ones = ones; return c;
  }
  function planCfg(o) {
    var ppy = o.freq === 'two' ? 26 : o.freq === 'week' ? 52 : 12, c = baseCfg(o), f = ppy === 12 ? 1 : o.accel ? (ppy === 26 ? 0.5 : 0.25) : 12 / ppy;
    c.ppy = ppy; c.pay = o.pay * f; c.yAmt = o.yAmt || 0; c.yCal = o.yCal || 0; c.ones = o.ones || {};
    return addExtra(c, o.extra || 0, o.exFrom || 1, f);
  }
  function sim(c) { var s = L.run(c); s.ppy = c.ppy; return s; }
  /* first payment month at which the balance is at or below thr; 0 when it already is */
  function firstBelow(s, bal0, thr) { var i; if (bal0 <= thr) return 0; for (i = 0; i < s.rows.length; i++) if (s.rows[i].bal <= thr) return s.rows[i].m; return null; }
  /* o: bal, V (original value), made, termM (original term in months, or 0 when unknown) */
  function pmiDates(o, base, plan) {
    var t80 = 0.8 * o.V, t78 = 0.78 * o.V, b80 = firstBelow(base, o.bal, t80), p80 = firstBelow(plan, o.bal, t80), b78 = firstBelow(base, o.bal, t78), mid = o.termM > 0 ? Math.max(0, Math.floor(o.termM / 2) - o.made) : null, auto = b78;
    if (mid !== null && (auto === null || mid < auto)) auto = mid;
    return { b80: b80, p80: p80, b78: b78, mid: mid, auto: auto, ltv: o.bal / o.V };
  }
  function recast(o, lump) {
    var b = L.run(baseCfg(o)); if (!b.done) return null;
    var B2 = o.bal - lump; if (B2 < 0.005) return { paidOff: true };
    var keep = L.run(cp(baseCfg(o), { B: B2 })), np = pmt(B2, o.annual, b.n, o.comp), rc = L.run(cp(baseCfg(o), { B: B2, pay: np }));
    return { base: b, keep: keep, newPay: np, rc: rc, B2: B2 };
  }
  /* the monthly extra on the mortgage (then the freed payment invested) against investing the extra for the years left */
  function invest(o, extra, ret) {
    var b = L.run(baseCfg(o)); if (!b.done) return null;
    var a = L.run(addExtra(baseCfg(o), extra, o.exFrom || 1, 1)); if (!a.done) return null;
    var T = b.n, bud = o.pay + extra, j = ret / 12, WA = 0, WB = 0, m;
    for (m = 1; m <= T; m++) { WA = WA * (1 + j) + (bud - (m <= a.n ? a.rows[m - 1].pay : 0)); WB = WB * (1 + j) + (bud - b.rows[m - 1].pay); }
    return { A: WA, B: WB, diff: WA - WB, T: T, an: a.n, bn: b.n };
  }
  function breakEven(o, extra) {
    var lo = 0, hi = 1, i, d0 = invest(o, extra, 0), d1 = invest(o, extra, 1);
    if (!d0 || !d1 || d0.diff <= 0 || d1.diff > 0) return null;
    for (i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (invest(o, extra, mid).diff > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function refi(o, rate, termM) {
    var p = pmt(o.bal, rate, termM, o.comp), s = L.run({ B: o.bal, annual: rate, ppy: 12, comp: o.comp, type: 'level', pay: p, start: o.start });
    return { pay: p, n: s.n, months: s.months, interest: s.interest, paid: s.paid, done: s.done };
  }
  /* how many months from the next payment until a month-year, or years / months typed */
  function parseBy(raw, first) {
    var s = String(raw || '').trim(), v, pm;
    if (!s) return { e: true };
    if (/^\d{4}$/.test(s) && +s >= 1900 && +s <= 2200) return { bad: 'To give a year, type a month too, like Jun ' + s + ', or type the number of years from now.' };
    if (/^\d+(\.\d+)?$/.test(s)) { v = Math.round(parseFloat(s) * 12); return v >= 1 ? { N: v } : { bad: 'Type at least 1 month.' }; }
    v = parseSpan(s, 'y'); if (v !== null) return v >= 1 ? { N: v } : { bad: 'Type at least 1 month.' };
    pm = L.parseMonth(s); if (pm === null) return { bad: 'Type a month like Jun 2040, or a number of years like 15.' };
    return { N: pm - first + 1 };
  }
  return { addExtra: addExtra, parseSpan: parseSpan, partialSpan: partialSpan, pmt: pmt, baseCfg: baseCfg, planCfg: planCfg, sim: sim, firstBelow: firstBelow, pmiDates: pmiDates, recast: recast, invest: invest, breakEven: breakEven, refi: refi, parseBy: parseBy, cp: cp };
})();
/* MPAY-ENGINE:END */

CalcThis.initMortgagePayoffCalc = function () {
  var L = CalcThis.lpEngine, E = CalcThis.mpEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('mpKnow')) return;
  var SLUG = 'mortgage-payoff-calculator', TITLE = 'Mortgage payoff calculator';
  var st = { know: 'bal', goal: 'when', freq: 'month', accel: 'yes', view: 'pay', adv: false, cur: 'USD', dec: 2, all: false };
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
  function m0(x) { if (!isFinite(x) || Math.abs(x) < 0.5) x = 0; return (x < 0 ? '−' : '') + cf(x, 0); }
  function shortM(x) { var a = Math.abs(x); if (a >= 1e12) return cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return cpk(Math.round(a / 100) / 10 + 'K'); return cpk(String(Math.round(a))); }
  function grp(x, d) { return x.toLocaleString('en-US', { maximumFractionDigits: d }); }
  function pl(n, w) { return grp(n, 2) + ' ' + w + (n === 1 ? '' : 's'); }
  function span(m) {
    if (m === null) return 'Over 100 years';
    var y = Math.floor(m / 12), r = m % 12, o = [];
    if (y) o.push(pl(y, 'year')); if (r || !y) o.push(pl(r, 'month'));
    return o.join(' ');
  }
  function tspan(m) { if (m === null) return 'Over 100 years'; if (m < 12) return m + 'm'; return Math.floor(m / 12) + 'y' + (m % 12 ? ' ' + m % 12 + 'm' : ''); }
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var NOW = new Date(), NEXT = NOW.getFullYear() * 12 + NOW.getMonth() + 1;
  function when(first, m) { if (m === null) return '—'; var t = first + m - 1; return MN[t % 12] + ' ' + Math.floor(t / 12); }
  function whenS(first, m) { if (m === null) return '—'; var t = first + m - 1; return MN[t % 12].slice(0, 3) + ' ' + Math.floor(t / 12); }
  var H = $('mpHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function parkHint() { $('mpMain').appendChild(H); }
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
    var v = Number(t), max = o.max === undefined ? 1e10 : o.max;
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (v > max) return { msg: o.name + ' must be no more than ' + grp(max, 0) + '.' };
    if (o.int && v !== Math.floor(v)) return { msg: o.name + ' must be a whole number.' };
    return { v: v };
  }
  /* a time typed as years (default) or years and months: value in months */
  function readSpan(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var v = E.parseSpan(s, 'y');
    if (v === null) return E.partialSpan(s) ? { e: true, partial: true } : { msg: o.name + ' needs a time like ' + o.ex + '.' };
    if (v > o.max) return { msg: o.name + ' must be no more than ' + grp(o.max / 12, 0) + ' years.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (k && String(c).indexOf(' ') < 0 ? ' class="mp-n"' : '') + (k && head && head[k] ? ' data-h="' + esc(head[k]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fitTables() {
    [].forEach.call(document.querySelectorAll('#mpBody table'), function (t) {
      t.classList.remove('mp-tight', 'mp-stack');
      var wd = t.parentNode.clientWidth; if (!wd) return;
      function wide() { return t.getBoundingClientRect().width > wd + 0.5; }
      if (wide()) { t.classList.add('mp-tight'); if (wide()) t.classList.add('mp-stack'); }
    });
  }
  var FQ = { month: 'a month', two: 'every 2 weeks', week: 'a week' };

  /* ---------- read every box ---------- */
  function readAll() {
    var o = { empty: null, req: null, soft: null };
    function need(msg, text, at) { if (!o.empty) { o.empty = msg; if (text) o.req = { msg: text, at: at }; } }
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg, at: at }; }
    function req(r, id, what, extraCheck) {
      if (r.msg) need('Fix the ' + what + '.', r.msg, id);
      else if (r.partial) need('Finish typing the ' + what + '.', 'Finish the number.', id);
      else if (r.e) need('Type the ' + what + '.');
      else if (extraCheck) extraCheck(r.v);
    }
    function opt(id, cfg, tail) { var r = read(id, cfg); if (r.msg) soft(r.msg + ' ' + tail, id); return r; }
    var orig = st.know === 'orig', comp = $('mpComp').value || 'month';
    o.comp = comp; o.orig = orig; o.freq = st.freq; o.accel = st.accel === 'yes';
    var R = read('mpRate', { name: 'The interest rate', ex: '6.5', pc: true, max: 100 });
    var B = read('mpBal', { name: 'The balance', ex: '250000' }), P = read('mpPay', { name: 'The payment', ex: '1800' });
    var A = read('mpAmt', { name: 'The amount borrowed', ex: '300000' });
    var T = readSpan('mpTerm', { name: 'The loan term', ex: '30', max: 600 }), Lf = readSpan('mpLeft', { name: 'The time left', ex: '25 or 24y 4m', max: 600 });
    o.R = R; o.B = B; o.P = P; o.A = A; o.T = T; o.Lf = Lf;
    var sm = $('mpStart').value.trim(), s0 = sm ? L.parseMonth(sm) : null;
    if (sm && s0 === null) soft('Type the month like Jan 2027. The coming month is used for now.', 'mpStart');
    o.first = s0 === null ? NEXT : s0;
    var X = opt('mpExtra', { name: 'The extra amount', ex: '200' }, 'It is left out for now.');
    var YA = opt('mpYA', { name: 'The yearly extra', ex: '2000' }, 'It is left out for now.');
    var ON = opt('mpOne', { name: 'The one-time extra', ex: '10000' }, 'It is left out for now.');
    var OM = opt('mpOneM', { name: 'The month of the one-time extra', ex: '1', max: 1200, int: true }, 'Month 1 is used for now.');
    var V = opt('mpVal', { name: 'The home value', ex: '450000' }, 'It is left out for now.');
    var PM = opt('mpPmi', { name: 'The PMI', ex: '150' }, 'It is left out for now.');
    var ES = opt('mpEsc', { name: 'The taxes and insurance', ex: '600' }, 'It is left out for now.');
    var IV = opt('mpInv', { name: 'The investment return', ex: '7', pc: true, max: 100 }, 'It is left out for now.');
    var RR = opt('mpRfRate', { name: 'The new rate', ex: '5', pc: true, max: 100 }, 'The refinance comparison is left out for now.');
    var RT = readSpan('mpRfTerm', { name: 'The new term', ex: '30', max: 600 });
    if (RT.msg) soft(RT.msg + ' 30 years are used for now.', 'mpRfTerm');
    var RC = opt('mpRfCost', { name: 'The closing costs', ex: '4000' }, 'They are left out for now.');
    o.X = X; o.YA = YA; o.ON = ON; o.OM = OM; o.V = V.v > 0 ? V.v : 0; o.PM = PM.v > 0 ? PM.v : 0; o.ES = ES.v > 0 ? ES.v : 0; o.IV = IV; o.RR = RR; o.RT = RT; o.RC = RC;
    o.extra = X.v || 0; o.yAmt = YA.v || 0; o.yCal = +($('mpYM').value || 0);
    var EF = $('mpExFrom').value.trim(), efp = EF ? L.parseMonth(EF) : null;
    if (EF && efp === null) soft('Type the month like Mar 2028. The extra starts with your next payment for now.', 'mpExFrom');
    o.EF = EF; o.exFrom = efp !== null ? Math.max(1, efp - o.first + 1) : 1; o.efPast = efp !== null && efp < o.first;
    var ones = {}; if (ON.v > 0) { var om = OM.v >= 1 ? OM.v : 1; ones[om] = ON.v; }
    o.ones = ones; o.oneM = OM.v >= 1 ? OM.v : 1;
    if (orig) {
      req(A, 'mpAmt', 'amount you borrowed', function (v) { if (!(v > 0)) need('The amount borrowed must be above zero.', 'The amount borrowed must be above zero.', 'mpAmt'); });
      req(R, 'mpRate', 'interest rate');
      req(T, 'mpTerm', 'loan term in years', function (v) { if (v < 1) need('The term must be at least 1 month.', 'The term must be at least 1 month.', 'mpTerm'); });
      var fm = $('mpFirst').value.trim(), fi = fm ? L.parseMonth(fm) : null;
      if (Lf.e && !Lf.partial) {
        if (!fm) need('Type the time left, or the month of your first payment.');
        else if (fi === null) need('Fix the month of your first payment.', 'Type the month like Jan 2020.', 'mpFirst');
      } else req(Lf, 'mpLeft', 'time left', function (v) {
        if (v < 1) need('At least 1 month must be left.', 'At least 1 month must be left.', 'mpLeft');
        else if (T.v >= 1 && v > T.v) need('The time left cannot be more than the term.', 'The time left cannot be more than the ' + span(T.v) + ' term.', 'mpLeft');
      });
      if (o.empty) return o;
      var left = Lf.v;
      if (left === undefined) { var made0 = Math.max(0, o.first - fi); left = T.v - made0; if (left < 1) { need('Nothing is left to pay on these dates.', 'The first payment month is so long ago that the loan would be finished. Check the month or the term.', 'mpFirst'); return o; } }
      var g = L.orig(A.v, R.v / 100, T.v, left, comp, 'level');
      o.g = g; o.bal = g.bal; o.pay = g.pay; o.made = g.made; o.termM = T.v;
    } else {
      req(B, 'mpBal', 'balance you owe', function (v) { if (!(v > 0)) need('The balance must be above zero.', 'The balance must be above zero.', 'mpBal'); });
      req(R, 'mpRate', 'interest rate');
      if (st.goal === 'when') req(P, 'mpPay', 'monthly payment', function (v) { if (!(v > 0)) need('The payment must be above zero.', 'The payment must be above zero.', 'mpPay'); });
      else if (P.msg) soft(P.msg + ' It is left out for now.', 'mpPay');
      if (o.empty) return o;
      o.bal = B.v; o.pay = P.v > 0 ? P.v : null; o.made = 0; o.termM = 0;
    }
    o.annual = R.v / 100; o.start = o.first % 12;
    return o;
  }

  /* ---------- notes under the boxes ---------- */
  function notes(o) {
    var orig = st.know === 'orig', R = o.R, rate = R.v !== undefined ? R.v / 100 : null;
    setNote('mpBalNote', o.B.v > 0 ? 'Owed today: ' + m2(o.B.v) + (rate !== null ? '; about ' + m2(o.B.v * rate / 12) + ' of it is interest each month.' : '.') : 'The principal still owed, from your latest mortgage statement.');
    setNote('mpRateNote', rate !== null ? 'About ' + grp(R.v / 12, 3) + '% a month.' : 'The yearly rate on your mortgage statement.');
    setNote('mpPayNote', o.P.v !== undefined ? m2(o.P.v) + ' a month for principal and interest' + (o.PM > 0 || o.ES > 0 ? ' (taxes, insurance and PMI are typed apart).' : '.') : 'Principal and interest only, without taxes, insurance or PMI.');
    setNote('mpAmtNote', o.A.v > 0 ? 'Borrowed at the start: ' + m2(o.A.v) + '.' : 'The loan amount on your closing papers.');
    setNote('mpTermNote', o.T.v >= 1 ? span(o.T.v) + ' in all.' : 'Years, such as 30 or 15. 24y 6m also works.');
    setNote('mpLeftNote', o.g ? m2(o.g.bal) + ' is still owed after ' + pl(o.g.made, 'payment') + ' of ' + m2(o.g.pay) + ' (principal and interest).' : o.Lf.v !== undefined ? span(o.Lf.v) + ' to go. Type the amount, rate and term too.' : 'Years left, such as 25, or 24y 4m. Empty: use the month of your first payment.');
    var fm = $('mpFirst').value.trim(), fi = fm ? L.parseMonth(fm) : null;
    setNote('mpFirstNote', fm && fi === null ? 'Type the month like Jan 2020.' : fi !== null ? (o.Lf.v !== undefined ? 'Not used while you type the time left.' : 'Your first payment was ' + when(fi, 1) + '; about ' + pl(Math.max(0, o.first - fi), 'payment') + ' made so far.') : 'Optional: used when you leave the time left empty.');
    var X = o.X, YA = o.YA, ON = o.ON;
    setNote('mpExtraNote', st.goal !== 'when' ? (X.v > 0 ? 'Not used here: ' + (st.goal === 'date' ? 'the extra needed for your date is worked out for you.' : 'you are paying everything now.') : 'Not needed for this question.') : X.v > 0 ? m2(X.v) + ' more each month, all of it off the balance' + (st.freq !== 'month' ? ' (split over your payments).' : '.') : 'Paid on top of your normal payment every month.');
    setNote('mpYANote', YA.v > 0 ? m2(YA.v) + ' extra once a year, every ' + MN[o.yCal] + '.' : 'Such as a tax refund or bonus, paid every year.');
    setNote('mpOneNote', ON.v > 0 ? m2(ON.v) + ' extra once, in ' + when(o.first, o.oneM) + '.' : 'A lump sum from a gift, bonus or sale, paid once.');
    setNote('mpFreqNote', st.freq === 'month' ? 'One payment a month.' : st.freq === 'two' ? (st.accel === 'yes' ? 'Half the monthly payment every 2 weeks: 26 half payments, the same as 13 monthly payments a year.' : 'The same money a year as monthly, split over 26 payments.') : (st.accel === 'yes' ? 'A quarter of the monthly payment every week: 13 monthly payments a year.' : 'The same money a year as monthly, split over 52 payments.'));
    setNote('mpAccelNote', st.accel === 'yes' ? 'You pay 13 months of payments a year, so the loan ends sooner.' : 'You pay 12 months of payments a year, spread over more dates.');
    setNote('mpExFromNote', st.goal !== 'when' ? (o.EF ? 'Not used for this question.' : 'Optional: the month your monthly extra begins.') : o.EF && L.parseMonth(o.EF) === null ? 'Type the month like Mar 2028.' : o.EF ? (o.X.v > 0 ? (o.efPast ? 'That month has passed: the extra starts with your next payment.' : m2(o.X.v) + ' a month starts in ' + when(o.first, o.exFrom) + ', after ' + pl(o.exFrom - 1, 'payment') + ' without it.') : 'Used once you type an extra for each month.') : 'Optional: the month your monthly extra begins. Empty means your next payment.');
    setNote('mpYMNote', YA.v > 0 ? 'The yearly extra goes in every ' + MN[o.yCal] + '.' : 'Used once you type a yearly extra.');
    setNote('mpOneMNote', ON.v > 0 ? 'The one-time extra goes in ' + when(o.first, o.oneM) + ' (month ' + o.oneM + ').' : o.OM.v >= 1 ? 'Month ' + o.OM.v + ' is ' + when(o.first, o.OM.v) + '. Used once you type a one-time extra.' : 'Month 1 is your next payment. Used once you type a one-time extra.');
    var bal = o.bal, V = o.V;
    setNote('mpValNote', V > 0 ? (bal > 0 ? 'Your balance is ' + grp(bal / V * 100, 1) + '% of this value. PMI can be cancelled at 80% (CFPB).' : 'Type your balance to see how much of the value you owe.') : 'What the home cost or was valued at when you bought, whichever was lower. Used for PMI.');
    setNote('mpPmiNote', o.PM > 0 ? (V > 0 ? m2(o.PM) + ' a month until PMI is cancelled.' : 'Type the home’s original value to see when PMI can end.') : 'Your monthly mortgage insurance. Empty if you have none.');
    setNote('mpEscNote', o.ES > 0 ? m2(o.ES) + ' a month for taxes, insurance and HOA is shown apart: it does not change the payoff date.' : 'Property tax, home insurance and HOA a month, kept out of the payoff maths.');
    setNote('mpCompNote', (o.comp === 'six') ? 'Interest is added twice a year, as Canadian mortgages do.' : 'Interest is added every month, as US mortgages do.');
    setNote('mpStartNote', $('mpStart').value.trim() && L.parseMonth($('mpStart').value) !== null ? 'Next payment in ' + when(o.first, 1) + '.' : 'Empty means ' + when(NEXT, 1) + '.');
    var by = $('mpBy').value.trim(), pb = E.parseBy(by, o.first);
    setNote('mpByNote', pb.N ? 'Done ' + span(pb.N) + ' from now, in ' + when(o.first, Math.max(1, Math.min(1200, pb.N))) + '.' : pb.bad ? '' : 'A month such as Jun 2040, or the years from now such as 15.');
    var IV = o.IV, RR = o.RR;
    setNote('mpInvNote', IV.v !== undefined ? (o.extra > 0 ? 'Compared at ' + grp(IV.v, 2) + '% a year, before tax.' : 'Type your extra amount to compare it with investing.') : 'A yearly return, to compare paying extra with investing the same money.');
    setNote('mpRfRateNote', RR.v !== undefined ? 'Compares a new loan at ' + grp(RR.v, 3) + '% with the balance you owe.' : 'The rate of a new loan, to compare with your extra payments.');
    setNote('mpRfTermNote', o.RT.v >= 1 ? 'A new loan of ' + span(o.RT.v) + '.' : RR.v !== undefined ? 'Empty means 30 years.' : 'Used with the new rate. Empty means 30 years.');
    setNote('mpRfCostNote', o.RC.v > 0 ? m2(o.RC.v) + ' of closing costs, paid in cash.' : 'Used with the new rate. Empty means none.');
  }

  /* ---------- pictures ---------- */
  function houseBar(o, plan, pmiPaid) {
    var parts = [['mp-p', 'Principal you still owe', o.bal], ['mp-i', 'Interest on your plan', plan.interest]];
    if (pmiPaid > 0) parts.push(['mp-m', 'PMI until it is cancelled', pmiPaid]);
    if (o.ES > 0) parts.push(['mp-t', 'Taxes and insurance until payoff (paid anyway)', o.ES * plan.months]);
    var tot = parts.reduce(function (s, q) { return s + q[2]; }, 0) || 1;
    $('mpBar').innerHTML = parts.map(function (q) { return '<i class="' + q[0] + '" style="width:' + (q[2] / tot * 100).toFixed(3) + '%"></i>'; }).join('');
    $('mpBarKey').innerHTML = parts.map(function (q) { return '<span><b class="mp-sw ' + q[0] + '"></b>' + esc(q[1]) + ': ' + m0(q[2]) + '</span>'; }).join('');
    setNote('mpBarNote', 'Of the ' + m0(o.bal + plan.interest) + ' you still pay the lender, ' + grp(plan.interest / (o.bal + plan.interest) * 100, 1) + '% is interest.' + (pmiPaid > 0 || o.ES > 0 ? ' PMI and taxes are added on top and shown apart.' : ''));
  }
  function chart(base, plan, o, pm) {
    var T = Math.max(base.rows[base.rows.length - 1].m, plan.rows[plan.rows.length - 1].m, 1), top = o.bal, k;
    base.rows.concat(plan.rows).forEach(function (r) { top = Math.max(top, r.bal); });
    var W = 340, Ht = 250, Lf = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 12, Tp = 14, Bt = 32, pw = W - Lf - Rr, ph = Ht - Tp - Bt;
    function X(m) { return Lf + m / T * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    function pts(s) { var rows = s.rows, step = Math.max(1, Math.floor(rows.length / 150)), p = [[0, o.bal]]; rows.forEach(function (r, i) { if ((i + 1) % step === 0 || i === rows.length - 1) p.push([Math.min(T, (i + 1) * 12 / s.ppy), r.bal]); }); return p; }
    function str(p) { return p.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '); }
    var pb = pts(base), pp = pts(plan);
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Balance owed month by month, with the dates PMI can end and the payoff date" class="mp-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + Lf + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (Lf - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    if (o.differs) {
      s += '<polygon class="mp-gap" fill="#F3E2BF" opacity="0.8" points="' + str(pb) + ' ' + str(pp.slice().reverse()) + '"/>';
      s += '<polyline class="mp-l-base" fill="none" stroke="#6B5F52" stroke-width="2" stroke-dasharray="6 4" points="' + str(pb) + '"/>';
    }
    if (pm && 0.8 * o.V < top && 0.8 * o.V > 0) s += '<line class="mp-l80" x1="' + Lf + '" x2="' + (W - Rr) + '" y1="' + Y(0.8 * o.V).toFixed(1) + '" y2="' + Y(0.8 * o.V).toFixed(1) + '" stroke="#8F5C13" stroke-width="1.5" stroke-dasharray="2 4"/><text x="' + (W - Rr) + '" y="' + (Y(0.8 * o.V) - 5).toFixed(1) + '" text-anchor="end" font-size="13" fill="#8F5C13">80% of home value</text>';
    s += '<polyline class="mp-l-plan" fill="none" stroke="#B5761F" stroke-width="3" stroke-linejoin="round" points="' + str(pp) + '"/>';
    var ev = [];
    if (pm && pm.p80 !== null && pm.p80 > 0 && o.PM >= 0) ev.push({ m: pm.p80, t: 'You can ask to cancel PMI' });
    if (pm && pm.auto !== null && pm.auto > 0) ev.push({ m: pm.auto, t: 'PMI ends by itself' });
    ev.push({ m: plan.months, t: 'Mortgage paid off' });
    ev.sort(function (a, b) { return a.m - b.m; });
    ev.forEach(function (e, i) {
      var x = X(Math.min(e.m, T)), y = Tp + 12 + i * 20;
      s += '<line class="mp-ev" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + Tp + '" y2="' + (Tp + ph) + '" stroke="#37503F" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="9" fill="#37503F"/><text x="' + x.toFixed(1) + '" y="' + (y + 4.5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">' + (i + 1) + '</text>';
    });
    s += '<text x="' + Lf + '" y="' + (Ht - 9) + '" font-size="14" fill="#6B5F52">Now</text><text x="' + (W - Rr) + '" y="' + (Ht - 9) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + esc(T < 24 ? pl(T, 'month') : T % 12 ? Math.floor(T / 12) + 'y ' + T % 12 + 'm' : pl(T / 12, 'year')) + '</text></svg>';
    s += '<div class="mp-key">' + (o.differs ? '<span><b class="mp-sw" style="background:#B5761F"></b>Your plan</span><span><b class="mp-sw" style="background:#6B5F52"></b>As now</span>' : '<span><b class="mp-sw" style="background:#B5761F"></b>What you owe</span>') + '</div>';
    s += '<ol class="mp-evs">' + ev.map(function (e) { return '<li>' + esc(e.t) + ': ' + esc(when(o.first, e.m)) + '</li>'; }).join('') + '</ol>';
    $('mpChart').innerHTML = s;
  }

  /* ---------- result ---------- */
  var last = null;
  var SECTIONS = ['mpBar', 'mpBarKey', 'mpBarNote', 'mpDatesWrap', 'mpChartWrap', 'mpCmpWrap', 'mpPayWrap', 'mpNowWrap', 'mpRecWrap', 'mpInvWrap', 'mpRfWrap', 'mpMoreWrap', 'mpSchWrap', 'mpTools', 'mpHowH', 'mpHow'];
  var LABS = { when: ['Paid off in', 'Paid off in'], date: ['Extra to pay each month', 'Extra'], now: ['To pay it all today', 'Pay now'] };
  function blankResult(msg) {
    $('mpLab').textContent = LABS[st.goal][0]; $('mpBig').textContent = '—'; $('mpBig').parentNode.classList.remove('cc-long'); $('mpSub').textContent = msg; $('mpBody').style.display = 'none';
    $('mpMLab').textContent = LABS[st.goal][1]; $('mpMVal').textContent = '—'; last = null;
  }
  function head(big, sub, tip, mval) {
    $('mpLab').textContent = LABS[st.goal][0]; $('mpBig').textContent = big; $('mpBig').parentNode.classList.toggle('cc-long', big.length > 16); $('mpSub').textContent = sub; $('mpTip').textContent = tip; show('mpTip', !!tip);
    $('mpMLab').textContent = LABS[st.goal][1]; $('mpMVal').textContent = mval; $('mpBody').style.display = '';
  }
  function shortMoney(x) { return m2(x).length > 12 ? shortM(x) : m2(x); }

  function render() {
    show('mpBalF', st.know === 'bal'); show('mpPayF', st.know === 'bal'); show('mpOrigF', st.know === 'orig'); show('mpByF', st.goal === 'date'); show('mpAccelF', st.freq !== 'month');
    var o = readAll();
    notes(o);
    if (o.empty) { blankResult(o.empty); var hh = o.req || o.soft; setHint(hh ? hh.msg : '', hh ? hh.at : null); return; }
    SECTIONS.forEach(function (id) { show(id, false); });
    if (o.bal <= 0) { head(m2(0), 'Nothing is left to pay on these numbers.', '', m2(0)); setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null); last = null; return; }
    var baseC = E.baseCfg(o), base = o.pay ? E.sim(baseC) : null, plan = null, planC = null, needPay = null, N = null;
    if (st.goal === 'date') {
      var pb = E.parseBy($('mpBy').value, o.first), bad = pb.bad || '';
      if (!bad && pb.N !== undefined && pb.N < 1) bad = 'That month is before your next payment.';
      if (!bad && pb.N > 1200) bad = 'Allow 100 years at most.';
      if (bad || pb.e) { blankResult(pb.e ? 'Type the month you want to be done, or the years from now.' : 'Fix the payoff date.'); setHint(bad || (o.soft ? o.soft.msg : ''), bad ? 'mpBy' : o.soft ? o.soft.at : null); return; }
      N = pb.N;
      planC = E.cp(baseC, { pay: 0, extra: 0, balloon: 0 });
      needPay = L.need(planC, N);
      if (needPay === null) { blankResult('That time is too short to work out.'); setHint('Allow more time.', 'mpBy'); return; }
      planC.pay = needPay; plan = E.sim(planC);
    } else if (st.goal === 'when') { planC = E.planCfg(o); plan = E.sim(planC); }
    if (st.goal === 'now') { payNow(o, base); return; }
    if (!plan.done) {
      var clear = L.need(E.cp(baseC, { pay: 0 }), 360);
      head('Over 100 years', 'At this payment the mortgage is not paid off within 100 years.', 'The first interest charge is ' + m2(plan.first) + '.' + (clear !== null ? ' To be done in 30 years, pay ' + m2(clear) + ' a month.' : ''), '100+ years');
      setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null); last = null; return;
    }
    var differs = !!(base && (!base.done || Math.abs(base.paid - plan.paid) > 0.005 || base.rows.length !== plan.rows.length));
    o.differs = differs;
    var saved = base && base.done ? base.interest - plan.interest : null, sooner = base && base.done ? base.months - plan.months : null;
    var origLine = o.orig ? 'Owed now: ' + m2(o.bal) + '. ' : '';
    var pm = o.V > 0 && base && base.done ? E.pmiDates({ bal: o.bal, V: o.V, made: o.made, termM: o.termM }, base, plan) : null;
    var tip, mEq = (planC.ppy / 12) * (planC.pay + (planC.extra || 0));
    if (st.goal === 'when') {
      if (!base || !base.done) tip = 'Your current payment alone would not clear this within 100 years.';
      else if (differs && saved > 0.005) tip = 'With these changes you finish ' + (sooner > 0 ? span(sooner) + ' sooner' : 'in the same month') + ' and save ' + m0(saved) + ' of interest.';
      else if (differs && saved < -0.005) tip = 'These changes cost ' + m0(-saved) + ' more interest' + (sooner < 0 ? ' and take ' + span(-sooner) + ' longer.' : '.');
      else tip = 'Type an extra amount to see how much sooner you could finish.';
      head(span(plan.months), origLine + 'Last payment ' + when(o.first, plan.months) + '. Interest left ' + m0(plan.interest) + ', total left to pay ' + m0(plan.paid) + '.', tip, tspan(plan.months));
    } else {
      var diff = o.pay ? needPay - o.pay : null;
      tip = diff === null ? 'Type your monthly payment to see how much extra that is.' : diff > 0.005 ? 'That is ' + m2(diff) + ' more than the ' + m2(o.pay) + ' you pay now.' : 'Your payment of ' + m2(o.pay) + ' already gets you there.';
      if (saved !== null && saved > 0.005) tip += ' It saves ' + m0(saved) + ' of interest.';
      head(m2(diff === null ? needPay : Math.max(0, diff)), origLine + 'Pay ' + m2(needPay) + ' a month in all to finish by ' + when(o.first, N) + '. Last payment ' + when(o.first, plan.months) + ', interest ' + m0(plan.interest) + '.', tip, shortMoney(diff === null ? needPay : Math.max(0, diff)));
    }
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    var pmiPaid = pm && o.PM > 0 && pm.p80 !== null ? o.PM * pm.p80 : 0;
    show('mpBar', true); show('mpBarKey', true); houseBar(o, plan, pmiPaid);
    /* key dates */
    var rows = [['Mortgage paid off', base && base.done ? whenS(o.first, base.months) : 'Never', whenS(o.first, plan.months)]];
    if (pm) {
      rows.push(['You can ask to cancel PMI (balance at 80%)', pm.b80 === 0 ? 'Already' : whenS(o.first, pm.b80), pm.p80 === 0 ? 'Already' : whenS(o.first, pm.p80)]);
      rows.push(['PMI ends by itself (78%' + (pm.mid !== null ? ' or halfway' : '') + ')', pm.auto === 0 ? 'Already' : whenS(o.first, pm.auto), pm.auto === 0 ? 'Already' : whenS(o.first, pm.auto)]);
      if (o.PM > 0 && pm.b80 !== null && pm.p80 !== null) rows.push(['PMI paid until you cancel', m0(o.PM * pm.b80), m0(o.PM * pm.p80)]);
    }
    show('mpDatesWrap', true);
    tbl('mpDatesT', ['', 'As now', 'Your plan'], rows, rows.map(function (r, i) { return i === rows.length - 1 && pm && o.PM > 0 ? 'mp-sum' : ''; }));
    setNote('mpDatesNote', pm ? (o.PM > 0 && pm.b80 !== null && pm.p80 !== null && pm.b80 > pm.p80 ? 'Your plan lets you ask to cancel PMI ' + span(pm.b80 - pm.p80) + ' sooner and saves ' + m0(o.PM * (pm.b80 - pm.p80)) + ' of PMI. ' : '') + 'The automatic end follows the scheduled balance, so extra payments do not move it. To cancel early you must ask in writing, be current on payments, have no second mortgage, and show the home has not lost value. FHA and VA loans follow other rules.' : (o.PM > 0 && !(o.V > 0) ? 'Type the home’s original value (Go advanced) to see when PMI can end.' : 'Type the home’s original value under Go advanced to add the dates PMI can end.'));
    show('mpChartWrap', true); chart(base && base.done ? base : plan, plan, o, pm);
    /* original against new */
    show('mpCmpWrap', true);
    function col(s, pay) { return [pay, s.done ? grp(s.n, 0) : 'Over 100 years', s.done ? whenS(o.first, s.months) : 'Never', s.done ? m0(s.interest) : '—', s.done ? m0(s.paid) : '—']; }
    var labels = ['A payment (principal and interest)', 'Payments left', 'Last payment', 'Interest left', 'Total left to pay'];
    var pc = col(plan, m2(plan.rows[0].pay) + (plan.ppy === 12 ? '' : ' ' + FQ[st.freq]));
    var whole = o.orig ? o.g.pay * o.made : 0, intr0 = o.orig ? whole - (o.A.v - o.bal) : 0;
    function ext(sm) { return o.orig ? [sm.done ? m0(intr0 + sm.interest) : '—', sm.done ? m0(whole + sm.paid) : '—'] : []; }
    if (o.orig) labels = labels.concat(['Interest over the whole loan', 'All payments over the whole loan']);
    pc = pc.concat(ext(plan));
    if (differs) { var bc = col(base, m2(base.rows[0].pay)).concat(ext(base)); tbl('mpCmpT', ['', 'As now', 'Your plan'], labels.map(function (l, i) { return [l, bc[i], pc[i]]; })); }
    else tbl('mpCmpT', ['', st.goal === 'date' ? 'This plan' : 'As now'], labels.map(function (l, i) { return [l, pc[i]]; }));
    /* full monthly payment */
    if (o.PM > 0 || o.ES > 0) {
      show('mpPayWrap', true);
      var pmiOn = pm && o.PM > 0 && pm.p80 !== null ? pm.p80 : (o.PM > 0 ? plan.months : 0);
      var cols = [['Today', mEq, o.PM, o.ES], ['After PMI is cancelled', mEq, 0, o.ES], ['After the mortgage is paid', 0, 0, o.ES]];
      var drop = o.PM > 0 && pm && pm.p80 !== null ? 'After PMI is cancelled' : 'After PMI is cancelled';
      tbl('mpPayT', ['A month'].concat(cols.map(function (c) { return c[0]; })), [['Principal and interest' + (mEq > o.pay + 0.005 ? ', with your extra' : ''), m2(cols[0][1]), m2(cols[1][1]), m2(0)], ['PMI', m2(cols[0][2]), m2(0), m2(0)], ['Taxes, insurance, HOA', m2(cols[0][3]), m2(cols[1][3]), m2(cols[2][3])], ['In all', m2(cols[0][1] + cols[0][2] + cols[0][3]), m2(cols[1][1] + cols[1][3]), m2(cols[2][3])]], ['', '', '', 'mp-sum']);
      setNote('mpPayTNote', (o.PM > 0 && pm ? 'PMI is cancelled in ' + when(o.first, Math.max(1, pmiOn)) + ' on your plan' + (pmiOn === 0 ? ' (you may be able to ask now)' : '') + '. ' : '') + 'Taxes and insurance often go through an escrow account and keep changing: they are kept out of the payoff date. Ask your servicer to apply every extra payment to principal, and check your loan allows it (CFPB).');
    }
    /* pay more */
    show('mpMoreWrap', true);
    var ref = planC.pay + (planC.extra || 0), unit = Math.pow(10, Math.max(1, String(Math.round(mEq)).length - 2));
    var adds = mEq < 2000 ? [50, 100, 250, 500] : [unit * 2.5, unit * 5, unit * 10, unit * 20];
    if (ref > 0) tbl('mpMoreT', ['Extra a month', 'Paid off in', 'Interest saved'], adds.map(function (a) { var x = st.goal === 'when' ? E.planCfg(E.cp(o, { extra: o.extra + a })) : E.cp(planC, { extra: (planC.extra || 0) + a }), s = L.run(x); return [m0(a), s.done ? tspan(s.months) : 'Over 100 years', s.done ? m0(Math.max(0, plan.interest - s.interest)) : '—']; }));
    extras(o, base, plan, planC);
    schedule(o, plan);
    show('mpTools', true); show('mpHowH', true); show('mpHow', true);
    how(o, plan, base);
    $('mpCopyTxt').textContent = TITLE + ': ' + m0(o.bal) + ' owed at ' + grp(o.annual * 100, 3) + '%. ' + (st.goal === 'date' ? 'Pay ' + m2(needPay) + ' a month.' : 'Paid off in ' + span(plan.months) + ', last payment ' + when(o.first, plan.months) + '.') + ' Interest left ' + m0(plan.interest) + '.' + (saved > 0.005 && differs ? ' Saves ' + m0(saved) + '.' : '') + ' Estimate from calcthis.co/' + SLUG + '/';
    last = { o: o, sim: plan };
    fitTables();
  }

  /* pay the whole balance now */
  function payNow(o, base) {
    var avoid = base && base.done ? base.interest : null;
    head(m2(o.bal), 'The balance you owe today. A payoff quote from your servicer adds interest up to the payment day.' , avoid !== null ? 'Paying it all now skips ' + m0(avoid) + ' of interest.' : 'Type your monthly payment to see the interest you would skip.', shortMoney(o.bal));
    setHint(o.soft ? o.soft.msg : '', o.soft ? o.soft.at : null);
    show('mpNowWrap', true);
    if (base && base.done) tbl('mpNowT', ['', 'Keep paying', 'Pay it all now'], [['Paid off', whenS(o.first, base.months), 'Today'], ['Interest from here', m0(base.interest), m0(0)], ['Total from here', m0(base.paid), m0(o.bal)], ['You skip', '', m0(base.interest)]], ['', '', '', 'mp-sum']);
    else tbl('mpNowT', null, [['Balance you owe', m2(o.bal)]]);
    setNote('mpNowNote', 'Ask your servicer for a payoff quote: by law it must answer in writing, and the figure includes interest to the day you pay (CFPB).');
    show('mpTools', true); show('mpHowH', true); show('mpHow', true);
    $('mpHow').innerHTML = ['You owe ' + m2(o.bal) + ' today.', base && base.done ? 'Left on your current payment: ' + span(base.months) + ' and ' + m0(base.interest) + ' of interest.' : 'Type your payment to count the interest you would skip.', 'Paying the balance in full ends the loan and the interest.'].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('mpCopyTxt').textContent = TITLE + ': pay it all now ' + m2(o.bal) + (avoid !== null ? ', skipping ' + m0(avoid) + ' of interest' : '') + '. Estimate from calcthis.co/' + SLUG + '/';
    last = null;
    fitTables();
  }

  /* recast, invest, refinance */
  function extras(o, base, plan, planC) {
    var okBase = base && base.done;
    if (okBase && o.ON.v > 0 && st.goal === 'when') {
      var rc = E.recast(o, Math.min(o.ON.v, o.bal));
      if (rc && !rc.paidOff) {
        show('mpRecWrap', true);
        tbl('mpRecT', ['', 'Keep your payment', 'Recast: lower payment'], [['Payment', m2(o.pay), m2(rc.newPay)], ['Paid off in', tspan(rc.keep.months), tspan(rc.rc.months)], ['Last payment', whenS(o.first, rc.keep.months), whenS(o.first, rc.rc.months)], ['Interest left', m0(rc.keep.interest), m0(rc.rc.interest)], ['Interest saved', m0(base.interest - rc.keep.interest), m0(base.interest - rc.rc.interest)]]);
        setNote('mpRecNote', 'With your one-time ' + m0(o.ON.v) + ' paid now. A recast lowers the payment by ' + m2(o.pay - rc.newPay) + ' and keeps the rate and the time left; keeping the payment ends the loan ' + span(base.months - rc.keep.months) + ' sooner and saves ' + m0(rc.rc.interest - rc.keep.interest) + ' more interest. Your servicer decides whether to allow a recast, the smallest sum and the fee (Fannie Mae describes it as a lower payment from re-amortizing the new balance over the remaining term).');
      }
    }
    if (okBase && o.IV.v !== undefined && o.extra > 0 && st.goal === 'when') {
      var iv = E.invest(o, o.extra, o.IV.v / 100), be = E.breakEven(o, o.extra);
      if (iv) {
        show('mpInvWrap', true);
        tbl('mpInvT', ['', 'Extra on the mortgage', 'Extra invested'], [['Mortgage paid off', tspan(iv.an), tspan(iv.bn)], ['Investments after ' + span(iv.T), m0(iv.A), m0(iv.B)], [iv.diff >= 0 ? 'Paying extra is ahead by' : 'Investing is ahead by', m0(Math.abs(iv.diff)), '']], ['', '', 'mp-sum']);
        setNote('mpInvNote2', 'Your monthly extra of ' + m2(o.extra) + ' either goes on the mortgage (and the freed payment is invested once it ends) or is invested each month at ' + grp(o.IV.v, 2) + '% a year, compared when the loan would have ended anyway. ' + (be !== null ? 'Investing wins only above about ' + grp(be * 100, 2) + '% a year.' : 'Paying extra wins at any return up to 100%.') + ' Returns are not guaranteed and are not taxed here; mortgage interest may be deductible for you.');
      }
    }
    if (o.RR.v !== undefined) {
      var termM = o.RT.v >= 1 ? o.RT.v : 360, rf = E.refi(o, o.RR.v / 100, termM), cost = o.RC.v > 0 ? o.RC.v : 0;
      show('mpRfWrap', true);
      var rowsR = [['Payment', base ? m2(o.pay) : '—', m2(plan.rows[0].pay) + (plan.ppy === 12 ? '' : ' ' + FQ[st.freq]), m2(rf.pay)], ['Paid off in', base && base.done ? tspan(base.months) : '—', tspan(plan.months), rf.done ? tspan(rf.months) : 'Over 100 years'], ['Interest from here', base && base.done ? m0(base.interest) : '—', m0(plan.interest), m0(rf.interest)], ['Closing costs', m0(0), m0(0), m0(cost)], ['Interest and costs', base && base.done ? m0(base.interest) : '—', m0(plan.interest), m0(rf.interest + cost)]];
      tbl('mpRfT', ['', 'Keep paying', 'Your plan', 'Refinance'], rowsR, ['', '', '', '', 'mp-sum']);
      var rem = base && base.done ? o.pay - rf.pay : null;
      setNote('mpRfNote', 'A new loan of ' + m0(o.bal) + ' at ' + grp(o.RR.v, 3) + '% over ' + span(termM) + '.' + (rem !== null && rem > 0.005 && cost > 0 ? ' The lower payment recovers the closing costs in about ' + span(Math.ceil(cost / rem)) + '.' : '') + ' PMI, taxes and insurance are left out.');
    }
  }
  function schedule(o, plan) {
    show('mpSchWrap', true);
    var rows = plan.rows, out;
    if (st.view === 'year') {
      var by = {}, order = [];
      rows.forEach(function (r) { var y = Math.floor((o.first + r.m - 1) / 12); if (!by[y]) { by[y] = { paid: 0, intr: 0, bal: 0 }; order.push(y); } by[y].paid += r.pay; by[y].intr += r.intr; by[y].bal = r.bal; });
      out = order.map(function (y) { return [String(y), m2(by[y].paid), m2(by[y].intr), m2(by[y].paid - by[y].intr), m2(by[y].bal)]; });
    } else out = rows.map(function (r) { return [r.k + '. ' + whenS(o.first, r.m), m2(r.pay), m2(r.intr), m2(r.pay - r.intr), m2(r.bal)]; });
    var lim = st.all ? out.length : Math.min(24, out.length);
    tbl('mpSchT', [st.view === 'year' ? 'Year' : 'Payment', 'Paid', 'Interest', 'Principal', 'Still owed'], out.slice(0, lim));
    show('mpAll', out.length > 24);
    $('mpAll').textContent = st.all ? 'Show the first 24 rows' : 'Show all ' + grp(out.length, 0) + ' rows';
  }
  function how(o, plan, base) {
    var list = [
      (o.orig ? 'From the original loan: payment ' + m2(o.g.pay) + ', and ' + m2(o.bal) + ' still owed after ' + pl(o.g.made, 'payment') + '.' : 'You start from the ' + m2(o.bal) + ' you still owe.'),
      'Interest for the first payment: ' + m2(o.bal) + ' × ' + grp(plan.r * 100, 4) + '% = ' + m2(plan.first) + '.',
      'Each payment covers the interest first; the rest, and any extra, lowers the balance.',
      'This repeats until the balance is zero: ' + pl(plan.n, 'payment') + '.'
    ];
    if (o.V > 0) list.push('PMI can be cancelled when the balance reaches 80% of ' + m0(o.V) + ' = ' + m0(0.8 * o.V) + ', and ends by itself at 78% = ' + m0(0.78 * o.V) + ' or at the halfway point of the loan.');
    $('mpHow').innerHTML = list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  }
  function csvText() {
    if (!last) return '';
    var lines = ['"Payment","Month","Paid","Interest","Principal","Still owed"'];
    last.sim.rows.forEach(function (r) { lines.push([r.k, '"' + when(last.o.first, r.m) + '"', r.pay.toFixed(2), r.intr.toFixed(2), (r.pay - r.intr).toFixed(2), r.bal.toFixed(2)].join(',')); });
    return lines.join('\r\n') + '\r\n';
  }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  [['mpKnow', 'know'], ['mpGoal', 'goal'], ['mpFreq', 'freq'], ['mpAccel', 'accel'], ['mpView', 'view']].forEach(function (q) { [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); if (q[1] === 'view') st.all = false; render(); }); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  function setAdv(on) { st.adv = on; $('mpAdvBtn').classList.toggle('open', on); $('mpAdvBtnLab').textContent = on ? 'Go simple' : 'Go advanced'; show('mpAdvIn', on); }
  var ADV = ['mpExFrom', 'mpVal', 'mpPmi', 'mpEsc', 'mpOneM', 'mpStart', 'mpInv', 'mpRfRate', 'mpRfTerm', 'mpRfCost'];
  function resetAdv() {
    if ($('mpAdvIn').contains(H)) parkHint();
    ADV.forEach(function (id) { $(id).value = ''; });
    segSet('mpAccel', 'accel', 'yes'); pickFirst('mpYM', '0'); pickFirst('mpComp', 'month');
  }
  function clearAll() {
    parkHint(); st.all = false;
    ['mpBal', 'mpPay', 'mpAmt', 'mpTerm', 'mpLeft', 'mpFirst', 'mpRate', 'mpExtra', 'mpYA', 'mpOne', 'mpBy'].forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('mpKnow', 'know', 'bal'); segSet('mpGoal', 'goal', 'when'); segSet('mpFreq', 'freq', 'month'); segSet('mpView', 'view', 'pay');
  }
  ['mpYM', 'mpComp'].forEach(function (id) { CalcThis.initCsel($(id)); $(id).addEventListener('change', function () { render(); }); });
  $('mpMain').closest('.card').addEventListener('input', function () { render(); });
  [].forEach.call($('mpChips').querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () { var c = read('mpExtra', { name: 'x', ex: '1' }).v || 0; $('mpExtra').value = String(Math.round((c + +b.getAttribute('data-v')) * 100) / 100); render(); });
  });
  $('mpEx').addEventListener('click', function () {
    clearAll(); segSet('mpKnow', 'know', 'orig');
    $('mpAmt').value = '400000'; $('mpRate').value = '6'; $('mpTerm').value = '30'; $('mpLeft').value = '25'; $('mpExtra').value = '500';
    render();
  });
  $('mpClear').addEventListener('click', function () { clearAll(); render(); });
  $('mpAdvBtn').addEventListener('click', function () { var on = !st.adv; if (!on) resetAdv(); setAdv(on); render(); });
  $('mpAll').addEventListener('click', function () { st.all = !st.all; render(); });
  $('mpPrint').addEventListener('click', function () { window.print(); });
  $('mpCsv').addEventListener('click', function () {
    var t = csvText(); if (!t) return;
    window.__mpCsv = t;
    try { var url = URL.createObjectURL(new Blob([t], { type: 'text/csv' })), a = document.createElement('a'); a.href = url; a.download = SLUG + '-schedule.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); } catch (e) {}
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('mpCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('mpCur'));
    $('mpCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('mpCur').addEventListener('change', function () { st.cur = $('mpCur').value || 'USD'; st.dec = decOf(st.cur); $('mpCur').querySelector('.csel-val').textContent = st.cur; render(); });
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
/* MPAY:END */
