/* NETPV:BEGIN */
/* =========================================================
   NET PRESENT VALUE calculator (/net-present-value-calculator/). Competitors opened live (2026-12-26): Omnicalculator NPV (discount rate, initial costs, Year 1-5 + more, currency),
   Inch Calculator (initial investment, rate, Year 1-5; NPV, net cash flow, ROI, IRR), Gigacalculator (initial investment, rate, up to 25 years; NPV, IRR, gross return, net cash flow).
   Sources read: Wikipedia "Net present value" (NPV = sum of R_t / (1 + i)^t, R_0 is minus the investment, profitability index, mid-period discounting) and
   "Internal rate of return" (IRR = the rate that makes NPV zero, multiple IRRs when the sign changes more than once, example -10, 21, -11 has IRRs 0% and 10%, MIRR).
   Model: yearly discount rate r is an effective yearly rate; the rate per period is x = (1 + r)^(1/ppy) - 1 (ppy = 1 year, 4 quarter, 12 month). Cash flow c[0] is at time 0,
   c[k] at time k (end of period), k - 0.5 (middle) or k - 1 (start). NPV = sum c[k] / (1 + x)^t[k]. IRR = every rate in range where NPV changes sign. MIRR uses a finance rate for the
   money out and a reinvestment rate for the money in. Profitability index = PV of the money in / PV of the money out.
   ========================================================= */
/* NPV-ENGINE:START */
CalcThis.npvEngine = (function () {
  var PPY = { years: 1, quarters: 4, months: 12 };
  var SHIFT = { end: 0, mid: -0.5, start: -1 };
  function rp(r, ppy) { return Math.pow(1 + r, 1 / ppy) - 1; }
  function tOf(k, shift) { return k === 0 ? 0 : k + shift; }
  function npv(c, x, shift) { var v = 0, k; for (k = 0; k < c.length; k++) v += c[k] / Math.pow(1 + x, tOf(k, shift)); return v; }
  /* every periodic rate x in (-0.99, 99) where NPV changes sign, found on a fine grid of v = 1 / (1 + x) and refined by bisection */
  function irrs(c, shift) {
    var pos = false, neg = false, k; for (k = 0; k < c.length; k++) { if (c[k] > 0) pos = true; if (c[k] < 0) neg = true; }
    if (!pos || !neg) return [];
    function f(lv) { var v = Math.exp(lv), s = 0, i; for (i = 0; i < c.length; i++) s += c[i] * Math.pow(v, tOf(i, shift)); return s; }
    var a = Math.log(0.01), b = Math.log(101), N = 6000, out = [], i, lo, hi, flo, fhi, m, fm, it;
    var prev = f(a);
    for (i = 1; i <= N; i++) {
      lo = a + (b - a) * (i - 1) / N; hi = a + (b - a) * i / N; flo = prev; fhi = f(hi); prev = fhi;
      if (flo === 0) { out.push(1 / Math.exp(lo) - 1); continue; }
      if ((flo < 0 && fhi > 0) || (flo > 0 && fhi < 0)) {
        for (it = 0; it < 90; it++) { m = (lo + hi) / 2; fm = f(m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else { hi = m; fhi = fm; } }
        out.push(1 / Math.exp((lo + hi) / 2) - 1);
      }
    }
    out.sort(function (p, q) { return p - q; });
    return out.filter(function (x, j) { return j === 0 || Math.abs(x - out[j - 1]) > 1e-9; });
  }
  function mirr(c, shift, fr, rr) {
    var T = c.length - 1 + shift, k, fvp = 0, pvn = 0; if (!(T > 0)) return null;
    for (k = 0; k < c.length; k++) { var t = tOf(k, shift); if (c[k] > 0) fvp += c[k] * Math.pow(1 + rr, T - t); else if (c[k] < 0) pvn += -c[k] / Math.pow(1 + fr, t); }
    if (!(fvp > 0 && pvn > 0)) return null;
    return Math.pow(fvp / pvn, 1 / T) - 1;
  }
  /* time (in periods) when the running total first reaches zero, linear between flows; disc = discount each flow at x first */
  function payback(c, shift, x, disc) {
    var cum = 0, k, prev, tp = 0, v;
    for (k = 0; k < c.length; k++) {
      v = disc ? c[k] / Math.pow(1 + x, tOf(k, shift)) : c[k]; prev = cum; cum += v;
      if (k === 0 && cum >= 0) return 0;
      if (k > 0 && prev < 0 && cum >= 0) { var t1 = tOf(k, shift); return tp + (-prev) / v * (t1 - tp); }
      tp = tOf(k, shift);
    }
    return null;
  }
  function pi(c, shift, x) { var pp = 0, pn = 0, k, t, v; for (k = 0; k < c.length; k++) { t = tOf(k, shift); v = c[k] / Math.pow(1 + x, t); if (v > 0) pp += v; else pn -= v; } return pn > 0 ? pp / pn : null; }
  return { PPY: PPY, SHIFT: SHIFT, rp: rp, tOf: tOf, npv: npv, irrs: irrs, mirr: mirr, payback: payback, pi: pi };
})();
/* NPV-ENGINE:END */

CalcThis.initNetPvCalc = function () {
  var E = CalcThis.npvEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('npvRate')) return;
  var st = { adv: false, cur: 'USD', dec: 2, n: 5 }, MAXN = 60;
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
  function cpk(numStr) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: numStr }]; }, format: function () { return numStr; } }, st.cur, 0); }
  function money(x, d, tol) { if (!isFinite(x)) x = 0; var neg = x < -tol; return (neg ? '\u2212' : '') + cf(neg ? -x : (Math.abs(x) < tol ? 0 : x), d); }
  var PUW = { years: 'year', quarters: 'quarter', months: 'month' }, PUC = { years: 'Year', quarters: 'Quarter', months: 'Month' };
  var H = $('npvHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function m2(x) { return money(x, st.dec, Math.pow(10, -st.dec) / 2); }
  function pf(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; var neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function shortM(x) { var a = Math.abs(x), s = x < 0 ? '\u2212' : ''; if (a >= 1e12) return s + cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return s + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return s + cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return s + cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return s + cpk(Math.round(a / 100) / 10 + 'K'); return s + cpk(String(Math.round(a))); }
  function read(id, o) {
    o = o || {};
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$€£¥₹,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: (o.name || 'This box') + ' needs a plain number, such as ' + (o.ex || '1000') + '.' };
    var v = Number(t), max = o.max === undefined ? 1e12 : o.max;
    if (v < 0 && !o.neg) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (Math.abs(v) > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  function cId(k) { return 'npvC' + k; }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }

  /* ---------- rows ---------- */
  function rowHtml(k) {
    return '<div class="fld" id="npvCw' + k + '"><label class="lab" for="' + cId(k) + '"><span class="npv-rl">' + PUC[$('npvPU').value || 'years'] + ' ' + k + ' cash flow</span> <span class="unit">$</span></label><div class="inp"><input id="' + cId(k) + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + (k === 1 ? 'e.g. 1,300' : 'e.g. 1,300') + '"></div></div>';
  }
  function relabel() {
    var pu = $('npvPU').value || 'years', k;
    for (k = 1; k <= st.n; k++) { var l = document.querySelector('#npvCw' + k + ' .npv-rl'); if (l) l.textContent = PUC[pu] + ' ' + k + ' cash flow'; }
    $('npvAdd').textContent = 'Add a ' + PUW[pu]; $('npvDel').textContent = 'Remove last ' + PUW[pu];
    show('npvDel', st.n > 2); show('npvAdd', st.n < MAXN);
  }
  function addRow() { if (st.n >= MAXN) return; st.n++; $('npvRows').insertAdjacentHTML('beforeend', rowHtml(st.n)); relabel(); }
  function delRow() { if (st.n <= 2) return; var w = $('npvCw' + st.n); if (w) w.parentNode.removeChild(w); st.n--; relabel(); }
  function setRows(n) { while (st.n < n && st.n < MAXN) addRow(); while (st.n > n && st.n > 2) delRow(); }

  /* ---------- pictures ---------- */
  function drawCurve(c, shift, ppy, rate, roots) {
    var topR = Math.max(0.2, rate * 1.5), rr = roots.filter(function (x) { return x >= 0; }).map(function (x) { return Math.pow(1 + x, ppy) - 1; });
    rr.forEach(function (a) { if (a <= 1) topR = Math.max(topR, a * 1.35); }); topR = Math.min(1, topR);
    var N = 48, pts = [], i, lo = 0, hi = 0, r, v;
    for (i = 0; i <= N; i++) { r = topR * i / N; v = E.npv(c, E.rp(r, ppy), shift); pts.push([r, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    var cur = E.npv(c, E.rp(rate, ppy), shift); lo = Math.min(lo, cur); hi = Math.max(hi, cur); if (hi === lo) { hi += 1; lo -= 1; }
    var W = 340, Ht = 250, L = Math.max(62, Math.max(shortM(hi).length, shortM(lo).length) * 8.5 + 8), Rr = 12, Tp = 14, B = 52, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(a) { return L + a / topR * pw; }
    function Y(b) { return Tp + (hi - b) / (hi - lo) * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Net present value at different discount rates" class="npv-svg">';
    [lo, hi].forEach(function (b) { if (b === 0 || Math.abs(Y(0) - Y(b)) < 16) return; s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="' + '#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(b) + '</text>'; });
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    s += '<polyline class="npv-curve" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
    [0, topR / 2, topR].forEach(function (a, j) { s += '<text x="' + X(a).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : j === 2 ? 'end' : 'middle') + '" font-size="13" fill="#6B5F52">' + (Math.round(a * 1000) / 10) + '%</text>'; });
    rr.forEach(function (a) { if (a >= 0 && a <= topR) s += '<circle class="npv-dot-irr" cx="' + X(a).toFixed(1) + '" cy="' + Y(0).toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="1.5"/>'; });
    s += '<circle class="npv-dot-you" cx="' + X(rate).toFixed(1) + '" cy="' + Y(cur).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Discount rate a year</text></svg>';
    var key = '<div class="prv-bar-k"><span><b class="prv-sw" style="background:#B5761F"></b>Your rate</span><span><b class="prv-sw prv-today"></b>' + (rr.length ? 'Rate where NPV is zero (IRR)' : 'Net present value') + '</span></div>';
    $('npvChart').innerHTML = s + key;
  }
  function drawCum(c, shift, x, dpb) {
    var cum = [], run = 0, k, top = 0, bot = 0;
    for (k = 0; k < c.length; k++) { run += c[k] / Math.pow(1 + x, E.tOf(k, shift)); cum.push(run); top = Math.max(top, run); bot = Math.min(bot, run); }
    if (top === bot) { top += 1; bot -= 1; }
    var W = 340, Ht = 240, L = Math.max(62, Math.max(shortM(top).length, shortM(bot).length) * 8.5 + 8), Rr = 10, Tp = 12, B = 34, pw = W - L - Rr, ph = Ht - Tp - B, bw = Math.max(2, pw / cum.length * 0.7);
    function Xc(j) { return L + (j + 0.5) / cum.length * pw; }
    function Y(v) { return Tp + (top - v) / (top - bot) * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Running total of the cash flows worth today" class="npv-svg">';
    [bot, top].forEach(function (v) { if (v !== 0) s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(v) + '</text>'; });
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    cum.forEach(function (v, j) { var y0 = Y(Math.max(v, 0)), hgt = Math.abs(Y(v) - Y(0)); s += '<rect class="' + (v >= 0 ? 'npv-bar-pos' : 'npv-bar-neg') + '" x="' + (Xc(j) - bw / 2).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hgt.toFixed(1) + '" fill="' + (v >= 0 ? '#37503F' : '#B3472F') + '"/>'; });
    if (dpb !== null && dpb > 0) { var tx = L + (dpb - shift + 0.5) / cum.length * pw; if (isFinite(tx)) s += '<line class="npv-pb" x1="' + tx.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y1="' + Tp + '" y2="' + (Tp + ph) + '" stroke="#B5761F" stroke-width="1.5" stroke-dasharray="4 3"/>'; }
    s += '<text x="' + L + '" y="' + (Ht - 10) + '" text-anchor="start" font-size="13" fill="#6B5F52">Today</text><text x="' + (W - Rr) + '" y="' + (Ht - 10) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + (cum.length - 1) + '</text></svg>';
    $('npvChart2').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Total so far is positive</span><span><b class="prv-sw" style="background:#B3472F"></b>Not paid back yet</span></div>';
  }

  /* ---------- paste ---------- */
  function parsePaste(txt) {
    var toks = [], bad = [];
    String(txt || '').split(/[\r\n\t;]+/).forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      if (/^[-+−]?[$€£¥₹]?[-+−]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(ln.replace(/\s/g, ''))) { toks.push(ln); return; }
      ln.split(/[,\s]+/).forEach(function (t) { if (t) toks.push(t); });
    });
    var nums = [];
    toks.forEach(function (t) { var u = t.replace(/[$€£¥₹,]/g, '').replace(/^−/, '-'); if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(u) && Math.abs(Number(u)) <= 1e12) nums.push(Number(u)); else bad.push(t); });
    return { nums: nums, bad: bad };
  }
  function applyPaste() {
    var p = parsePaste($('npvPaste').value);
    if (!p.nums.length) { setNote('npvPasteNote', p.bad.length ? 'No numbers found. “' + p.bad[0] + '” is not a number.' : 'Optional. Paste a column of cash flows from a spreadsheet: the first is today, then one for each period.'); return; }
    var used = p.nums.slice(0, MAXN + 1);
    $('npvC0').value = String(-used[0] === 0 ? 0 : -used[0]);
    setRows(Math.max(2, used.length - 1));
    var k; for (k = 1; k <= st.n; k++) $(cId(k)).value = k < used.length ? String(used[k]) : '';
    setNote('npvPasteNote', 'Filled ' + plural(used.length, 'cash flow') + ' from the pasted column: the first is today.' + (p.nums.length > used.length ? ' Only the first ' + (MAXN + 1) + ' are used.' : '') + (p.bad.length ? ' Ignored: ' + p.bad.slice(0, 3).join(', ') + '.' : ''));
  }

  function render() {
    var pu = $('npvPU').value || 'years', tim = $('npvTim').value || 'end', ppy = E.PPY[pu], shift = E.SHIFT[tim];
    show('npvAdv', st.adv); relabel();
    var soft = null, softOpt = null, partial = null, g = {}, k, ids = ['npvRate', 'npvC0', 'npvFin', 'npvRein'];
    for (k = 1; k <= st.n; k++) ids.push(cId(k));
    ids.forEach(function (id) {
      var isRow = /^npvC\d+$/.test(id) && id !== 'npvC0', opt = id === 'npvFin' || id === 'npvRein' || (isRow && id !== 'npvC1');
      var spec = id === 'npvRate' ? { name: 'The discount rate', ex: '10', pc: true, max: 100, maxText: 'no more than 100%' } : (id === 'npvFin' || id === 'npvRein') ? { name: id === 'npvFin' ? 'The borrowing rate' : 'The reinvestment rate', ex: '8', pc: true, max: 100, maxText: 'no more than 100%' } : id === 'npvC0' ? { name: 'The cost today', ex: '5000', neg: true } : { name: 'This cash flow', ex: '1300', neg: true };
      if (isRow) spec.name = PUC[pu] + ' ' + id.slice(4) + ' cash flow';
      var r = read(id, spec);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg + ' It is left out for now.', at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var rate = g.npvRate === undefined ? null : g.npvRate / 100;
    var x = rate === null ? null : E.rp(rate, ppy);
    /* notes */
    setNote('npvRateNote', rate !== null ? pf(g.npvRate) + ' a year' + (ppy > 1 ? ' = ' + pf(x * 100) + ' for each ' + PUW[pu] : '') + '.' : 'The return you could earn elsewhere, or the return you ask for. Type 0 for none.');
    setNote('npvC0Note', g.npvC0 !== undefined ? (g.npvC0 > 0 ? 'You pay ' + m2(g.npvC0) + ' today.' : g.npvC0 < 0 ? 'You receive ' + m2(-g.npvC0) + ' today.' : 'Nothing to pay today.') : 'What you pay today to start. Type 0 if there is no up-front cost.');
    var filled = 0, tot = 0; for (k = 1; k <= st.n; k++) if (g[cId(k)] !== undefined) { filled++; tot += g[cId(k)]; }
    setNote('npvRowsNote', filled ? plural(filled, 'cash flow') + ' typed, adding up to ' + m2(tot) + '. Money you receive is positive; money you pay out is negative, such as −500.' : 'Money you receive is positive; money you pay out is negative, such as −500.');
    var LAB = 'Net present value', MLAB = 'Net present value';
    function none(msg, at) {
      $('npvLab').textContent = LAB; $('npvBig').textContent = '—'; $('npvBig').parentNode.classList.remove('cc-long'); $('npvSub').textContent = msg; $('npvBody').style.display = 'none';
      $('npvMLab').textContent = MLAB; $('npvMVal').textContent = '—';
      setNote('npvFinNote', 'Optional. The rate on money you borrow to cover what you pay out, for the modified rate of return. Empty uses the discount rate.');
      setNote('npvReinNote', 'Optional. The rate you earn on money you receive, for the modified rate of return. Empty uses the discount rate.');
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = [];
    if (rate === null) miss.push('the discount rate');
    if (g.npvC0 === undefined) miss.push('the cost today (0 if none)');
    if (g.npvC1 === undefined) miss.push('the cash flow for ' + PUW[pu] + ' 1');
    if (miss.length) { none('Type ' + miss.join(', ') + '.', null); return; }
    /* flows: stop at the last typed row */
    var last = 1; for (k = 1; k <= st.n; k++) if (g[cId(k)] !== undefined) last = k;
    var c = [-g.npvC0]; for (k = 1; k <= last; k++) c.push(g[cId(k)] === undefined ? 0 : g[cId(k)]);
    if (!c.some(function (v) { return v !== 0; })) { none('All the cash flows are zero. Type at least one amount.', 'npvC1'); return; }
    var V = E.npv(c, x, shift);
    if (!isFinite(V) || Math.abs(V) >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amounts or the number of periods.', null); return; }
    var roots = E.irrs(c, shift), ann = function (xx) { return Math.pow(1 + xx, ppy) - 1; };
    var finA = g.npvFin === undefined ? rate : g.npvFin / 100, reiA = g.npvRein === undefined ? rate : g.npvRein / 100;
    var mx = E.mirr(c, shift, E.rp(finA, ppy), E.rp(reiA, ppy));
    var pb = E.payback(c, shift, 0, false), dpb = E.payback(c, shift, x, true), pidx = E.pi(c, shift, x);
    var pvIn = 0, pvOut = 0, nomIn = 0, nomOut = 0; c.forEach(function (v, j) { var d = v / Math.pow(1 + x, E.tOf(j, shift)); if (v > 0) { pvIn += d; nomIn += v; } else if (v < 0) { pvOut -= d; nomOut -= v; } });
    var big = m2(V), verdict = V > 0.005 ? 'positive' : (V < -0.005 ? 'negative' : 'zero');
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    $('npvLab').textContent = LAB; $('npvBig').textContent = big; $('npvBig').parentNode.classList.toggle('cc-long', big.length > 14);
    var rootsA = roots.map(ann), rootTxt = rootsA.length ? pf(rootsA[0] * 100) : null;
    $('npvSub').textContent = verdict === 'positive' ? 'Worth doing at ' + pf(g.npvRate) + ' a year: the cash flows are worth more today than they cost' : (verdict === 'negative' ? 'Not worth doing at ' + pf(g.npvRate) + ' a year: the cash flows are worth less today than they cost' : 'Break-even at ' + pf(g.npvRate) + ' a year: the cash flows are worth exactly what they cost');
    $('npvBody').style.display = ''; $('npvMLab').textContent = MLAB;
    var av = Math.abs(V); $('npvMVal').textContent = av >= 1e9 ? (V < 0 ? '\u2212' : '') + cpk(av >= 1e12 ? Math.round(av / 1e11) / 10 + 'T' : Math.round(av / 1e8) / 10 + 'B') : (av >= 1e6 ? (V < 0 ? '\u2212' : '') + cpk(Math.round(av / 1e5) / 10 + 'M') : (av >= 1e5 ? (V < 0 ? '\u2212' : '') + cpk(grp(Math.round(av), 0)) : big));
    $('npvTip').textContent = 'The money coming in is worth ' + m2(pvIn) + ' today and the money going out is worth ' + m2(pvOut) + ': ' + (verdict === 'zero' ? 'they cancel out.' : 'a net ' + (V > 0 ? 'gain' : 'loss') + ' of ' + m2(Math.abs(V)) + ' in today’s money.');
    /* charts */
    drawCurve(c, shift, ppy, rate, roots);
    var multi = rootsA.length > 1;
    setNote('npvChartKey', (rootsA.length ? 'NPV is zero at ' + rootsA.map(function (a) { return pf(a * 100); }).join(' and ') + ' a year.' : 'No discount rate in the range makes NPV zero.') + (multi ? ' More than one rate makes NPV zero because the cash flows change sign more than once, so the IRR alone can mislead: trust the NPV.' : ' Where the line is above zero the project is worth doing.'));
    drawCum(c, shift, x, dpb);
    setNote('npvChart2Key', 'Each bar is the running total of every cash flow worth today, starting with the cost.' + (dpb !== null && dpb > 0 ? ' The dashed line marks when it first turns positive, after ' + (Math.round(dpb * 100) / 100) + ' ' + PUW[pu] + 's.' : (dpb === null ? ' It never turns positive.' : '')));
    /* numbers */
    var rows = [], cls = [];
    function row(a, b, c2) { rows.push([a, b]); cls.push(c2 || ''); }
    row('Net present value', m2(V), 'prv-sum');
    row('Money in, worth today', m2(pvIn)); row('Money out, worth today', m2(pvOut));
    row('Total money in', m2(nomIn)); row('Total money out', m2(nomOut)); row('Net cash flow', m2(nomIn - nomOut));
    row('Return on investment (net cash flow ÷ cost)', c[0] < 0 ? pf((nomIn - nomOut) / (-c[0]) * 100) : 'None: there is no cost today');
    row('Internal rate of return (IRR)', roots.length ? (multi ? rootsA.map(function (a) { return pf(a * 100); }).join(', ') + ' a year' : pf(rootsA[0] * 100) + ' a year') : (nomIn > 0 && nomOut > 0 ? 'None found' : 'None: the cash flows never change sign'));
    row('Modified rate of return (MIRR)', mx === null ? 'None' : pf(ann(mx) * 100) + ' a year');
    row('Profitability index', pidx === null ? 'None' : grp(Math.round(pidx * 1000) / 1000, 3));
    row('Payback time', pb === null ? 'Not paid back' : (pb === 0 ? 'Immediately' : (Math.round(pb * 100) / 100) + ' ' + PUW[pu] + 's'));
    row('Discounted payback time', dpb === null ? 'Not paid back' : (dpb === 0 ? 'Immediately' : (Math.round(dpb * 100) / 100) + ' ' + PUW[pu] + 's'));
    row('Most you could pay today and break even', m2(V - c[0]));
    row('Discount rate', pf(g.npvRate) + ' a year' + (ppy > 1 ? ', ' + pf(x * 100) + ' per ' + PUW[pu] : ''));
    tbl('npvNumT', ['Item', 'Amount'], rows, cls);
    /* sensitivity */
    var steps = [-4, -2, 0, 2, 4], srows = [], scls = [], seen = {};
    steps.forEach(function (d) { var rr = g.npvRate + d; if (rr < 0 || rr > 100) return; var key = Math.round(rr * 1e6); if (seen[key]) return; seen[key] = 1; var vv = E.npv(c, E.rp(rr / 100, ppy), shift); srows.push([pf(rr), m2(vv), vv > 0.005 ? 'Worth doing' : (vv < -0.005 ? 'Not worth doing' : 'Break-even')]); scls.push(d === 0 ? 'prv-sum' : ''); });
    tbl('npvSensT', ['Discount rate', 'Net present value', 'Verdict'], srows, scls);
    /* period table */
    var prow = [], run = 0; c.forEach(function (v, j) { var t = E.tOf(j, shift), df = 1 / Math.pow(1 + x, t), pvj = v * df; run += pvj; prow.push([j === 0 ? 'Today' : PUC[pu] + ' ' + j, m2(v), (Math.round(df * 10000) / 10000).toFixed(4), m2(pvj), m2(run)]); });
    tbl('npvFlowT', [PUC[pu], 'Cash flow', 'Discount factor', 'Worth today', 'Running total'], prow, null);
    setNote('npvFlowKey', 'The discount factor is 1 ÷ (1 + the rate for one ' + PUW[pu] + ')^(time). The running total after the last row is the net present value.');
    /* advanced notes */
    setNote('npvFinNote', mx === null ? 'Used only when there is money out and money in over more than one period.' : 'Money out is financed at ' + pf(finA * 100) + ' a year. Empty uses the discount rate.');
    setNote('npvReinNote', mx === null ? 'Used only when there is money out and money in over more than one period.' : 'Money in is reinvested at ' + pf(reiA * 100) + ' a year. Empty uses the discount rate.');
    $('npvCopyTxt').textContent = 'Net present value: ' + big + ' at ' + pf(g.npvRate) + ' a year' + (roots.length ? ', IRR ' + rootsA.map(function (a) { return pf(a * 100); }).join(' and ') : '') + '. Money in worth ' + m2(pvIn) + ', money out worth ' + m2(pvOut) + '. Estimate from calcthis.co/net-present-value-calculator/';
    var how = ['Rate: ' + pf(g.npvRate) + ' a year' + (ppy > 1 ? ' = ' + pf(x * 100) + ' for each ' + PUW[pu] : '') + '.', 'Cost today: ' + m2(c[0] < 0 ? -c[0] : 0) + (c[0] > 0 ? ' (money received today: ' + m2(c[0]) + ')' : '') + '.'];
    how.push('Each cash flow is divided by (1 + ' + pf(x * 100) + ') for every ' + PUW[pu] + ' it has to wait' + (tim === 'end' ? ', counting from the end of the ' + PUW[pu] + '.' : tim === 'mid' ? ', counting from the middle of the ' + PUW[pu] + '.' : ', counting from the start of the ' + PUW[pu] + '.'));
    how.push('Net present value = ' + m2(pvIn) + ' − ' + m2(pvOut) + ' = ' + m2(V) + '.');
    $('npvHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#npvBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('npvRate').closest('.card').addEventListener('input', function (e) { if (e.target && e.target.id === 'npvPaste') applyPaste(); render(); });
  ['npvPU', 'npvTim'].forEach(function (id) { $(id).addEventListener('change', render); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  function allIds() { var a = ['npvRate', 'npvC0', 'npvFin', 'npvRein', 'npvPaste'], k; for (k = 1; k <= st.n; k++) a.push(cId(k)); return a; }
  $('npvAdd').addEventListener('click', function () { addRow(); render(); });
  $('npvDel').addEventListener('click', function () { delRow(); render(); });
  $('npvEx').addEventListener('click', function () {
    allIds().forEach(function (id) { $(id).value = ''; }); pickFirst('npvPU', 'years'); pickFirst('npvTim', 'end'); setRows(5);
    $('npvRate').value = '10'; $('npvC0').value = '5,000'; [1300, 1300, 1300, 1300, 1300].forEach(function (v, j) { $(cId(j + 1)).value = String(v); }); render();
  });
  $('npvClear').addEventListener('click', function () {
    allIds().forEach(function (id) { $(id).value = ''; }); setRows(5); pickFirst('npvPU', 'years'); pickFirst('npvTim', 'end'); setNote('npvPasteNote', 'Optional. Paste a column of cash flows from a spreadsheet: the first is today, then one for each period.'); render();
  });
  $('npvAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('npvAdvBtn').classList.toggle('open', st.adv); $('npvAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['npvFin', 'npvRein', 'npvPaste'].forEach(function (id) { $(id).value = ''; }); pickFirst('npvTim', 'end'); setNote('npvPasteNote', 'Optional. Paste a column of cash flows from a spreadsheet: the first is today, then one for each period.'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('npvCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('npvCur'));
    $('npvCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('npvCur').addEventListener('change', function () { st.cur = $('npvCur').value || 'USD'; st.dec = decOf(st.cur); $('npvCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* NETPV:END */
