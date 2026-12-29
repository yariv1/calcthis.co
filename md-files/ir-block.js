/* IRR:BEGIN */
/* =========================================================
   IRR calculator (/irr-calculator/). Competitors opened live (2026-12-28): calculator.net (fixed deposits + irregular years), Omnicalculator (up to 30 years),
   Inch Calculator, Gigacalculator, DQYDJ (IRR + XIRR), Snowball Analytics (IRR / XIRR / MIRR, repeat, paste, NPV at a rate, multiple-IRR warning).
   Model: every cash flow c[i] sits at a time t[i] in years (list: period k at k / periods-a-year, end of period or start of period; dates: days / 365 as XIRR;
   deposits: k / payments-a-year, ending balance at the holding time). IRR = every effective yearly rate r > -1 with sum c[i] / (1 + r)^t[i] = 0,
   found on a fine grid of v = 1 / (1 + r) and refined by bisection. MIRR finances the money out at a finance rate and reinvests the money in at a reinvestment rate.
   ========================================================= */
/* IRR-ENGINE:START */
CalcThis.irrEngine = (function () {
  var LO = Math.log(1e-30), HI = Math.log(1e30);
  function npvAt(c, t, r) { var s = 0, i; for (i = 0; i < c.length; i++) s += c[i] * Math.pow(1 + r, -t[i]); return s; }
  function span(t) { var a = Infinity, b = -Infinity, i; for (i = 0; i < t.length; i++) { if (t[i] < a) a = t[i]; if (t[i] > b) b = t[i]; } return { min: a, max: b }; }
  /* every effective yearly rate where the cash flows add up to zero, ascending */
  function roots(c, t) {
    var pos = false, neg = false, i, sp = span(t);
    for (i = 0; i < c.length; i++) { if (c[i] > 0) pos = true; if (c[i] < 0) neg = true; }
    if (!pos || !neg || !(sp.max > sp.min)) return [];
    var tt = t.map(function (x) { return x - sp.min; }), tmax = sp.max - sp.min;
    function f(lv) { var s = 0, k; for (k = 0; k < c.length; k++) s += c[k] * Math.exp(lv * (lv > 0 ? tt[k] - tmax : tt[k])); return s; }
    var N = c.length > 300 ? 2000 : 9000, out = [], j, lo, hi, flo, fhi, m, fm, it, prev = f(LO);
    for (j = 1; j <= N; j++) {
      lo = LO + (HI - LO) * (j - 1) / N; hi = LO + (HI - LO) * j / N; flo = prev; fhi = f(hi); prev = fhi;
      if (flo === 0) { out.push(Math.exp(-lo) - 1); continue; }
      if ((flo < 0 && fhi > 0) || (flo > 0 && fhi < 0)) {
        for (it = 0; it < 100; it++) { m = (lo + hi) / 2; fm = f(m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else { hi = m; fhi = fm; } }
        out.push(Math.exp(-(lo + hi) / 2) - 1);
      }
    }
    out.sort(function (p, q) { return p - q; });
    return out.filter(function (x, k) { return k === 0 || Math.abs(x - out[k - 1]) > 1e-9; });
  }
  function mirr(c, t, fr, rr) {
    var sp = span(t), T = sp.max - sp.min, k, fvp = 0, pvn = 0; if (!(T > 0)) return null;
    for (k = 0; k < c.length; k++) { var u = t[k] - sp.min; if (c[k] > 0) fvp += c[k] * Math.pow(1 + rr, T - u); else if (c[k] < 0) pvn += -c[k] / Math.pow(1 + fr, u); }
    if (!(fvp > 0 && pvn > 0)) return null;
    return Math.pow(fvp / pvn, 1 / T) - 1;
  }
  /* the latest flow (the last one listed when several share the time) */
  function lastIdx(t) { var b = 0, i; for (i = 1; i < t.length; i++) if (t[i] >= t[b]) b = i; return b; }
  function needLast(c, t, h) { var L = lastIdx(t); return c[L] - npvAt(c, t, h) * Math.pow(1 + h, t[L]); }
  /* the account if your money earned exactly r: grows between flows, each flow goes in (money put in) or out (money received) */
  function trail(c, t, r) {
    var idx = c.map(function (v, i) { return i; }).sort(function (a, b) { return t[a] - t[b] || a - b; }), out = [], B = 0, tp = null, i, k, g;
    for (i = 0; i < idx.length; i++) {
      k = idx[i]; g = 0; if (tp !== null && t[k] > tp) { g = B * (Math.pow(1 + r, t[k] - tp) - 1); B += g; }
      B += -c[k]; tp = t[k]; out.push({ i: k, t: t[k], c: c[k], grow: g, bal: B });
    }
    return out;
  }
  return { npvAt: npvAt, roots: roots, mirr: mirr, lastIdx: lastIdx, needLast: needLast, trail: trail, span: span };
})();
/* IRR-ENGINE:END */

CalcThis.initIrrCalc = function () {
  var E = CalcThis.irrEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('irMode')) return;
  var st = { adv: false, cur: 'USD', dec: 2, nL: 5, nD: 4 }, MAXL = 60, MAXD = 40;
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
  var PUW = { years: 'year', quarters: 'quarter', months: 'month' }, PUC = { years: 'Year', quarters: 'Quarter', months: 'Month' }, PPY = { years: 1, quarters: 4, months: 12 };
  var FQP = { 1: 'once a year', 2: 'twice a year', 4: 'every quarter', 12: 'every month', 24: 'twice a month', 26: 'every two weeks', 52: 'every week' };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var H = $('irHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.ir-dr') || el.closest('.ir-two') || el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function m2(x) { return money(x, st.dec, Math.pow(10, -st.dec) / 2); }
  function pf(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; if (x >= 1e9) return 'over 1,000,000,000%'; var neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function shortM(x) { var a = Math.abs(x), s = x < 0 ? '\u2212' : ''; if (a >= 1e12) return s + cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return s + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return s + cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return s + cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return s + cpk(Math.round(a / 100) / 10 + 'K'); return s + cpk(String(Math.round(a))); }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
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
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  /* ---------- dates ---------- */
  function dim(y, m) { return [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function parseDate(s) {
    s = String(s || '').trim().replace(/\s+/g, ' '); var m, y, mo, d;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
    else if ((m = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/.exec(s))) { mo = MON.map(function (x) { return x.toLowerCase(); }).indexOf(m[1].toLowerCase()) + 1; d = +m[2]; y = +m[3]; if (!mo) return null; }
    else return null;
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
    return { y: y, m: mo, d: d };
  }
  function dayNo(o) { return Math.round(Date.UTC(o.y, o.m - 1, o.d) / 86400000); }
  function fmtD(o) { return MON[o.m - 1] + ' ' + o.d + ', ' + o.y; }
  function fmtSpan(y) { if (y < 1) return plural(Math.round(y * 365), 'day'); var r = Math.round(y * 100) / 100; return String(r) + ' year' + (r === 1 ? '' : 's'); }

  /* ---------- rows ---------- */
  function lRow(k) { return '<div class="fld" id="irCw' + k + '"><label class="lab" for="irC' + k + '"><span class="ir-rl">' + PUC[$('irPU').value || 'years'] + ' ' + k + ' cash flow</span> <span class="unit">$</span></label><div class="inp"><input id="irC' + k + '" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 1,300"></div></div>'; }
  function dRow(k) { return '<div class="ir-dr" id="irDw' + k + '"><div class="fld"><label class="lab" for="irDt' + k + '">' + (k === 0 ? 'Date in' : 'Date ' + (k + 1)) + '</label><div class="inp"><input id="irDt' + k + '" type="text" inputmode="text" autocomplete="off" placeholder="2024-01-15"></div></div><div class="fld"><label class="lab" for="irAm' + k + '">' + (k === 0 ? 'Money put in' : 'Amount ' + (k + 1)) + ' <span class="unit">$</span></label><div class="inp"><input id="irAm' + k + '" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. ' + (k === 0 ? '5,000' : '1,300') + '"></div></div></div>'; }
  function relabel() {
    var pu = $('irPU').value || 'years', k;
    for (k = 1; k <= st.nL; k++) { var l = document.querySelector('#irCw' + k + ' .ir-rl'); if (l) l.textContent = PUC[pu] + ' ' + k + ' cash flow'; }
    $('irAdd').textContent = 'Add a ' + PUW[pu]; $('irDel').textContent = 'Remove last ' + PUW[pu];
    show('irDel', st.nL > 2); show('irAdd', st.nL < MAXL); show('irDDel', st.nD > 2); show('irDAdd', st.nD < MAXD);
  }
  function addL() { if (st.nL >= MAXL) return; st.nL++; $('irRows').insertAdjacentHTML('beforeend', lRow(st.nL)); relabel(); }
  function delL() { if (st.nL <= 2) return; var w = $('irCw' + st.nL); if (w) w.parentNode.removeChild(w); st.nL--; relabel(); }
  function setL(n) { while (st.nL < n && st.nL < MAXL) addL(); while (st.nL > n && st.nL > 2) delL(); }
  function addD() { if (st.nD >= MAXD) return; $('irDRows').insertAdjacentHTML('beforeend', dRow(st.nD)); st.nD++; relabel(); }
  function delD() { if (st.nD <= 2) return; var w = $('irDw' + (st.nD - 1)); if (w) w.parentNode.removeChild(w); st.nD--; relabel(); }
  function setD(n) { while (st.nD < n && st.nD < MAXD) addD(); while (st.nD > n && st.nD > 2) delD(); }

  /* ---------- pictures ---------- */
  function drawAcct(tr, r, endsL, endsR) {
    var n = tr.length, big = n > 150, Wd = 340, Ht = 338, Tp = 34, bH = 150, bTop = Tp, zTop = 236, zH = 70, B = 30, Rr = 12, i, lo = 0, hi = 0, s = '', pts = [];
    var step = big ? Math.ceil(n / 150) : 1, sh = big ? tr.filter(function (q, j) { return j % step === 0 || j === n - 1; }) : tr;
    for (i = 0; i < n; i++) { hi = Math.max(hi, tr[i].bal); lo = Math.min(lo, tr[i].bal); }
    var tmin = tr[0].t, tmax = tr[n - 1].t, k, a, b, bef;
    if (!big) for (i = 0; i < n - 1; i++) { a = tr[i]; b = tr[i + 1]; bef = a.bal * Math.pow(1 + r, b.t - a.t); hi = Math.max(hi, bef); lo = Math.min(lo, bef); }
    if (hi === lo) { hi += 1; lo -= 1; }
    var L = Math.max(62, Math.max(shortM(hi).length, shortM(lo).length) * 8.5 + 8), pad = 10, pw = Wd - L - Rr - 2 * pad;
    function X(tv) { return L + pad + (tmax > tmin ? (tv - tmin) / (tmax - tmin) : 0) * pw; }
    function Y(v) { return bTop + (hi - v) / (hi - lo) * bH; }
    s += '<svg viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="The account if your money earned exactly the IRR, and the cash flows" class="ir-svg">';
    s += '<text x="' + L + '" y="' + (Tp - 14) + '" font-size="13" fill="#6B5F52">Money still invested</text>';
    [lo, hi].forEach(function (v) { if (v !== 0 && Math.abs(Y(0) - Y(v)) > 16) s += '<line x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(v) + '</text>'; });
    s += '<line x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    pts.push([X(sh[0].t), Y(0)]);
    for (i = 0; i < sh.length; i++) {
      if (i > 0) {
        a = sh[i - 1]; b = sh[i];
        if (!big && b.t > a.t) { for (k = 1; k <= 10; k++) { var tv = a.t + (b.t - a.t) * k / 10; pts.push([X(tv), Y(a.bal * Math.pow(1 + r, tv - a.t))]); } }
      }
      pts.push([X(sh[i].t), Y(sh[i].bal)]);
    }
    s += '<polyline class="ir-line" fill="none" stroke="#37503F" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
    s += '<circle class="ir-end" cx="' + X(tr[n - 1].t).toFixed(1) + '" cy="' + Y(tr[n - 1].bal).toFixed(1) + '" r="5" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    if (!big) {
      var mx = 0; for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(tr[i].c)); if (!(mx > 0)) mx = 1;
      var zy = zTop + zH / 2, bw = Math.max(3, Math.min(18, pw / n * 0.6));
      s += '<text x="' + L + '" y="' + (zTop - 6) + '" font-size="13" fill="#6B5F52">Your cash flows</text><line x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + zy + '" y2="' + zy + '" stroke="#9C8F7C" stroke-width="1.5"/>';
      for (i = 0; i < n; i++) { var q = tr[i], h = Math.abs(q.c) / mx * (zH / 2 - 2); if (q.c === 0) continue; s += '<rect class="' + (q.c > 0 ? 'ir-in' : 'ir-out') + '" x="' + (X(q.t) - bw / 2).toFixed(1) + '" y="' + (q.c > 0 ? zy - h : zy).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, h).toFixed(1) + '" fill="' + (q.c > 0 ? '#37503F' : '#B5761F') + '"/>'; }
    }
    s += '<text x="' + (L + pad) + '" y="' + (Ht - 8) + '" text-anchor="start" font-size="13" fill="#6B5F52">' + esc(endsL) + '</text><text x="' + (Wd - Rr - pad) + '" y="' + (Ht - 8) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + esc(endsR) + '</text></svg>';
    $('irChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Balance at ' + pf(r * 100) + ' a year</span>' + (big ? '' : '<span><b class="prv-sw" style="background:#B5761F"></b>Money put in</span><span><b class="prv-sw prv-today"></b>Money received</span>') + '</div>';
  }
  function drawCurve(c, t, roots, hur) {
    var lowR = 0, topR = Math.max(0.2, hur === null ? 0 : hur * 1.5), i, r, v;
    roots.forEach(function (a) { if (a > 0 && a <= 1) topR = Math.max(topR, a * 1.35); if (a < 0) lowR = Math.min(lowR, Math.max(-0.9, a * 1.35)); }); topR = Math.min(1, topR);
    var N = 48, pts = [], lo = 0, hi = 0;
    for (i = 0; i <= N; i++) { r = lowR + (topR - lowR) * i / N; v = E.npvAt(c, t, r); pts.push([r, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    var cur = hur === null ? null : E.npvAt(c, t, hur); if (cur !== null) { lo = Math.min(lo, cur); hi = Math.max(hi, cur); } if (hi === lo) { hi += 1; lo -= 1; }
    var W = 340, Ht = 250, L = Math.max(62, Math.max(shortM(hi).length, shortM(lo).length) * 8.5 + 8), Rr = 12, Tp = 14, Bt = 52, pw = W - L - Rr, ph = Ht - Tp - Bt;
    function X(a) { return L + (a - lowR) / (topR - lowR) * pw; }
    function Y(b) { return Tp + (hi - b) / (hi - lo) * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Net present value at different rates" class="ir-svg">';
    [lo, hi].forEach(function (b) { if (b === 0 || Math.abs(Y(0) - Y(b)) < 16) return; s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(b) + '</text>'; });
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    s += '<polyline class="ir-curve" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
    [lowR, (lowR + topR) / 2, topR].forEach(function (a, j) { s += '<text x="' + X(a).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : j === 2 ? 'end' : 'middle') + '" font-size="13" fill="#6B5F52">' + (Math.round(a * 1000) / 10) + '%</text>'; });
    roots.forEach(function (a) { if (a >= lowR && a <= topR) s += '<circle class="ir-dot-irr" cx="' + X(a).toFixed(1) + '" cy="' + Y(0).toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="1.5"/>'; });
    if (cur !== null && hur >= lowR && hur <= topR) s += '<circle class="ir-dot-you" cx="' + X(hur).toFixed(1) + '" cy="' + Y(cur).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Rate a year</text></svg>';
    $('irChart2').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>' + (roots.length ? 'Rate where the total is zero (IRR)' : 'Total at each rate') + '</span>' + (cur !== null ? '<span><b class="prv-sw" style="background:#B5761F"></b>Your target rate</span>' : '') + '</div>';
  }

  /* ---------- paste ---------- */
  function tokNum(u) { u = u.replace(/[$€£¥₹,]/g, '').replace(/^−/, '-'); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(u) && Math.abs(Number(u)) <= 1e12 ? Number(u) : null; }
  function parseList(txt) {
    var nums = [], bad = [];
    String(txt || '').split(/[\r\n;]+/).forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      var m = /^(.*?)\s*[x×*]\s*(\d{1,3})$/i.exec(ln), rep = 1;
      if (m) { rep = Math.min(+m[2], 60); ln = m[1]; }
      var tk = /^[-+−]?[$€£¥₹]?[-+−]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(ln.replace(/\s/g, '')) ? [ln] : ln.split(/[\s\t,]+/).filter(Boolean);
      tk.forEach(function (tt) { var v = tokNum(tt), j; if (v === null) bad.push(tt); else for (j = 0; j < rep; j++) nums.push(v); });
    });
    return { nums: nums, bad: bad };
  }
  function parseDated(txt) {
    var rows = [], bad = [];
    String(txt || '').split(/[\r\n]+/).forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      var m = /^(.*?)[\s\t,;]+([-+−]?[$€£¥₹]?[-+−]?[\d,]*\.?\d+)\s*$/.exec(ln), d = m ? parseDate(m[1].replace(/[\s,;\t]+$/, '')) : null, v = m ? tokNum(m[2]) : null;
      if (!m || !d || v === null) bad.push(ln.length > 24 ? ln.slice(0, 24) + '…' : ln); else rows.push({ d: m[1].replace(/[\s,;\t]+$/, ''), v: v });
    });
    return { rows: rows, bad: bad };
  }
  var PASTE0 = 'Optional. Paste a column of cash flows from a spreadsheet: the first is the money you put in, as a negative number. Write “1300 x 5” to repeat a line.';
  var PASTE0D = 'Optional. Paste one line per cash flow, the date then the amount, such as 2024-01-15 -5000. The first line is the money you put in, as a negative number.';
  function applyPaste(mode) {
    var txt = $('irPaste').value;
    if (mode === 'dates') {
      var p = parseDated(txt);
      if (!p.rows.length) { setNote('irPasteNote', p.bad.length ? 'No dated lines found. “' + p.bad[0] + '” is not a date and an amount.' : PASTE0D); return; }
      var used = p.rows.slice(0, MAXD); setD(Math.max(2, used.length));
      var k; for (k = 0; k < st.nD; k++) { var u = used[k]; $('irDt' + k).value = u ? u.d : ''; $('irAm' + k).value = u ? String(k === 0 ? (u.v === 0 ? 0 : -u.v) : u.v) : ''; }
      setNote('irPasteNote', 'Filled ' + plural(used.length, 'dated cash flow') + ' from the pasted lines: the first is the money you put in.' + (p.rows.length > used.length ? ' Only the first ' + MAXD + ' are used.' : '') + (p.bad.length ? ' Ignored: ' + p.bad.slice(0, 3).join(', ') + '.' : ''));
      return;
    }
    var q = parseList(txt);
    if (!q.nums.length) { setNote('irPasteNote', q.bad.length ? 'No numbers found. “' + q.bad[0] + '” is not a number.' : PASTE0); return; }
    var us = q.nums.slice(0, MAXL + 1);
    $('irC0').value = String(-us[0] === 0 ? 0 : -us[0]);
    setL(Math.max(2, us.length - 1));
    var j; for (j = 1; j <= st.nL; j++) $('irC' + j).value = j < us.length ? String(us[j]) : '';
    setNote('irPasteNote', 'Filled ' + plural(us.length, 'cash flow') + ' from the pasted column: the first is the money you put in.' + (q.nums.length > us.length ? ' Only the first ' + (MAXL + 1) + ' are used.' : '') + (q.bad.length ? ' Ignored: ' + q.bad.slice(0, 3).join(', ') + '.' : ''));
  }

  function yearsText(Y, M) { var p = []; if (Y) p.push(plural(Y, 'year')); if (M) p.push(plural(M, 'month')); return p.length ? p.join(' ') : '0 years'; }

  function render() {
    var mode = segVal('irMode') || 'list', pu = $('irPU').value || 'years', tim = $('irTim').value || 'end', ppy = PPY[pu];
    show('irPaneL', mode === 'list'); show('irPaneD', mode === 'dates'); show('irPaneP', mode === 'dep'); show('irAdv', st.adv);
    show('irAdvL', mode === 'list'); show('irAdvPaste', mode !== 'dep'); relabel();
    var soft = null, softOpt = null, partial = null, g = {}, ids, k;
    function rd(id, spec, opt) {
      var r = read(id, spec);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg + ' It is left out for now.', at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
      return r;
    }
    /* the options that every mode shares */
    rd('irHur', { name: 'The target rate', ex: '10', pc: true, max: 100, maxText: 'no more than 100%' }, true);
    rd('irFin', { name: 'The borrowing rate', ex: '8', pc: true, max: 100, maxText: 'no more than 100%' }, true);
    rd('irRein', { name: 'The reinvestment rate', ex: '8', pc: true, max: 100, maxText: 'no more than 100%' }, true);
    var hur = g.irHur === undefined ? null : g.irHur / 100;
    var LAB = 'Internal rate of return', MLAB = 'IRR a year';
    var c = [], t = [], lab = [], endsL = '', endsR = '', put0 = 0, notReady = null, notAt = null, info = {}, d0 = null;
    if (mode === 'list') {
      rd('irC0', { name: 'The money you put in', ex: '5000', neg: true }, false);
      for (k = 1; k <= st.nL; k++) rd('irC' + k, { name: PUC[pu] + ' ' + k + ' cash flow', ex: '1300', neg: true }, k > 1);
      setNote('irC0Note', g.irC0 !== undefined ? (g.irC0 > 0 ? 'You put in ' + m2(g.irC0) + ' at the start.' : g.irC0 < 0 ? 'You receive ' + m2(-g.irC0) + ' at the start.' : 'Nothing goes in at the start.') : 'The money you put in at the start. Type 0 if you put in nothing yet.');
      var filled = 0, tot = 0; for (k = 1; k <= st.nL; k++) if (g['irC' + k] !== undefined) { filled++; tot += g['irC' + k]; }
      setNote('irRowsNote', filled ? plural(filled, 'cash flow') + ' typed, adding up to ' + m2(tot) + '. Money you receive is positive; money you pay out is negative, such as −500.' : 'Money you receive is positive; money you pay out is negative, such as −500.');
      if (!soft && !partial) {
        var miss = []; if (g.irC0 === undefined) miss.push('the money you put in (0 if none)'); if (g.irC1 === undefined) miss.push('the cash flow for ' + PUW[pu] + ' 1');
        if (miss.length) { notReady = 'Type ' + miss.join(' and ') + '.'; }
        else {
          var last = 1; for (k = 1; k <= st.nL; k++) if (g['irC' + k] !== undefined) last = k;
          c.push(-g.irC0); t.push(0); lab.push('Start');
          for (k = 1; k <= last; k++) { c.push(g['irC' + k] === undefined ? 0 : g['irC' + k]); t.push((tim === 'start' ? k - 1 : k) / ppy); lab.push(PUC[pu] + ' ' + k); }
          endsL = 'Start'; endsR = fmtSpan(t[t.length - 1]);
          notAt = 'irC1';
        }
      }
    } else if (mode === 'dates') {
      var rowsD = [], dn = 0;
      for (k = 0; k < st.nD; k++) {
        var tx = $('irDt' + k).value.trim(), ax = $('irAm' + k).value.trim(), opt = k > 1;
        if (opt && !tx && !ax) continue;
        var ra = read('irAm' + k, { name: k === 0 ? 'The money you put in' : 'Amount ' + (k + 1), ex: '1300', neg: true }), dd = tx ? parseDate(tx) : null;
        if (tx && !dd) { var m1 = (k === 0 ? 'The first date' : 'Date ' + (k + 1)) + ' needs a real date, such as 2024-01-15, 1/15/2024 or Jan 15, 2024.'; if (opt) { if (!softOpt) softOpt = { msg: m1 + ' It is left out for now.', at: 'irDt' + k }; } else if (!soft) soft = { msg: m1, at: 'irDt' + k }; continue; }
        if (ra.msg) { if (opt) { if (!softOpt) softOpt = { msg: ra.msg + ' It is left out for now.', at: 'irAm' + k }; } else if (!soft) soft = { msg: ra.msg, at: 'irAm' + k }; continue; }
        if (ra.partial && !opt && !partial) { partial = 'irAm' + k; continue; }
        if (opt && (!dd || ra.v === undefined)) { if (!softOpt) softOpt = { msg: 'Cash flow ' + (k + 1) + ' needs both a date and an amount. It is left out for now.', at: !dd ? 'irDt' + k : 'irAm' + k }; continue; }
        if (!opt && (!dd || ra.v === undefined)) continue;
        rowsD.push({ k: k, d: dd, v: k === 0 ? -ra.v : ra.v }); dn++;
      }
      setNote('irDNote', dn ? plural(dn, 'dated cash flow') + ' typed' + (dn > 1 ? ', from ' + fmtD(rowsD.reduce(function (a, b) { return dayNo(b.d) < dayNo(a.d) ? b : a; }).d) + ' to ' + fmtD(rowsD.reduce(function (a, b) { return dayNo(b.d) > dayNo(a.d) ? b : a; }).d) : '') + '. Money you receive is positive; money you pay out is negative, such as −500.' : 'The first row is the money you put in. After that, type the date and the amount of each cash flow: positive when you receive money, negative when you pay out.');
      if (!soft && !partial) {
        var has0 = rowsD.some(function (q) { return q.k === 0; }), has1 = rowsD.some(function (q) { return q.k === 1; });
        if (!has0 || !has1) { notReady = 'Type the date and amount for ' + (!has0 && !has1 ? 'the first two rows' : !has0 ? 'the first row (the money you put in)' : 'the second row'); notReady += '.'; }
        else {
          rowsD.sort(function (a, b) { return dayNo(a.d) - dayNo(b.d) || a.k - b.k; });
          d0 = dayNo(rowsD[0].d);
          rowsD.forEach(function (q) { c.push(q.v); t.push((dayNo(q.d) - d0) / 365); lab.push(fmtD(q.d)); });
          endsL = fmtD(rowsD[0].d); endsR = fmtD(rowsD[rowsD.length - 1].d); notAt = 'irAm1';
        }
      }
    } else {
      rd('irInit', { name: 'The money you start with', ex: '10000' }, false);
      rd('irEnd', { name: 'The ending balance', ex: '15000' }, false);
      rd('irYrs', { name: 'The years', ex: '2', max: 100, maxText: 'no more than 100' }, false);
      rd('irMos', { name: 'The months', ex: '6', max: 1200, maxText: 'no more than 1,200' }, true);
      rd('irAmt', { name: 'The regular amount', ex: '100' }, true);
      var fq = Number($('irFq').value || 12), dep = (segVal('irDW') || 'dep') === 'dep', at = segVal('irWhen') || 'end';
      var Y = g.irYrs || 0, M = g.irMos || 0, T = Y + M / 12, A = g.irAmt || 0, n = Math.floor(T * fq + 1e-9);
      setNote('irInitNote', g.irInit !== undefined ? (g.irInit > 0 ? 'You start with ' + m2(g.irInit) + '.' : 'You start with nothing.') : 'The money you put in at the start. Type 0 if you start with nothing.');
      setNote('irEndNote', g.irEnd !== undefined ? 'You end up with ' + m2(g.irEnd) + ' at the end.' : 'What the investment is worth, or what you get back, at the end.');
      setNote('irHoldNote', T > 0 ? yearsText(Y, M) + (A > 0 ? ' held: ' + plural(at === 'end' ? n : n + 1, 'payment') + ', ' + FQP[fq] + (n > 0 ? ', ' + m2(A * (at === 'end' ? n : n + 1)) + ' in total.' : '.') : ' held.') : (g.irAmt !== undefined || g.irEnd !== undefined ? 'Type how long you hold it first: years, months or both.' : 'How long the money stays invested.'));
      setNote('irAmtNote', A > 0 ? (T > 0 ? (dep ? 'You add ' : 'You take out ') + m2(A) + ' ' + FQP[fq] + ', ' + (at === 'end' ? 'at the end of each period' : 'at the start of each period') + '.' : 'Type how long you hold it first to see how many payments that is.') : 'Optional. Type an amount to add to or take from the investment on a regular schedule.');
      if (!soft && !partial) {
        var miss2 = []; if (g.irInit === undefined) miss2.push('the money you start with (0 if none)'); if (g.irEnd === undefined) miss2.push('the ending balance'); if (!(T > 0)) miss2.push('the holding time');
        if (T > 100) { soft = { msg: 'The holding time must be no more than 100 years.', at: 'irYrs' }; }
        else if (miss2.length) { notReady = 'Type ' + miss2.join(', ') + '.'; }
        else {
          c.push(-g.irInit); t.push(0); lab.push('Start');
          var j, np = at === 'end' ? n : n + 1; for (j = 0; j < np; j++) { var tj = (at === 'end' ? j + 1 : j) / fq; if (A > 0) { c.push(dep ? -A : A); t.push(tj); lab.push('Payment ' + (j + 1)); } }
          c.push(g.irEnd); t.push(T); lab.push('End'); endsL = 'Start'; endsR = fmtSpan(T); notAt = 'irEnd';
          if (A > 0) info.noPay = { c: [c[0], g.irEnd], t: [0, T], lab: ['Start', 'End'] };
          info.dep = { Y: Y, M: M, T: T, n: n, fq: fq };
        }
      }
    }
    /* notes shared by all modes */
    var advNoteOK = true; void advNoteOK;
    function none(msg, at) {
      $('irLab').textContent = LAB; $('irBig').textContent = '—'; $('irBig').parentNode.classList.remove('cc-long'); $('irSub').textContent = msg; $('irBody').style.display = 'none';
      $('irMLab').textContent = MLAB; $('irMVal').textContent = '—';
      setNote('irHurNote', hur !== null ? pf(g.irHur) + ' a year. It is used to compare with the IRR once the cash flows are complete.' : 'Optional. The return you want or the rate you could earn elsewhere. The page then tells you whether the IRR beats it and what the last payment must be.');
      setNote('irFinNote', 'Optional. The rate on money you borrow to cover what you pay out, for the modified rate of return. Empty uses the target rate.');
      setNote('irReinNote', 'Optional. The rate you earn on money you receive, for the modified rate of return. Empty uses the target rate.');
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    if (notReady) { none(notReady, null); return; }
    if (!c.some(function (v) { return v !== 0; })) { none('All the cash flows are zero. Type at least one amount.', notAt); return; }
    if (info.noPay && !E.roots(c, t).length && E.roots(info.noPay.c, info.noPay.t).length) { c = info.noPay.c; t = info.noPay.t; lab = info.noPay.lab; softOpt = { msg: 'With this regular amount the cash flows have no IRR: the money going out is never paid back. The regular amount is left out for now.', at: 'irAmt' }; }
    var sp = E.span(t);
    if (!(sp.max > sp.min)) { none('All the cash flows are on the same date, so there is no time for a rate to work over. Use different dates.', notAt); return; }
    var put = 0, got = 0; c.forEach(function (v) { if (v < 0) put -= v; else got += v; });
    if (!(put > 0 && got > 0)) { none('No IRR: ' + (got > 0 ? 'no money goes out, so there is nothing to earn a rate on' : 'no money comes back') + '. An IRR needs money going in and money coming back.', notAt); return; }
    if (put >= 1e15 || got >= 1e15) { none('The amounts are above ' + cpk('1,000') + ' trillion. Lower them.', notAt); return; }
    var roots = E.roots(c, t);
    if (!roots.length) { none('No IRR was found. Check the signs: money you put in is negative, money you receive is positive.', notAt); return; }
    var head = roots[0], multi = roots.length > 1;
    if (multi) roots.forEach(function (a) { if (Math.abs(a - 0.1) < Math.abs(head - 0.1)) head = a; });
    var span = sp.max - sp.min, gain = got - put;
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    $('irLab').textContent = LAB; $('irBig').textContent = pf(head * 100).replace(/^o/, 'O'); $('irBig').parentNode.classList.toggle('cc-long', pf(head * 100).length > 12);
    $('irMLab').textContent = MLAB; $('irMVal').textContent = pf(head * 100).replace(/^o/, 'O');
    var vs = hur === null ? null : (head > hur + 1e-12 ? 'above' : (head < hur - 1e-12 ? 'below' : 'equal to'));
    $('irSub').textContent = (multi ? roots.length + ' IRRs found (' + roots.map(function (a) { return pf(a * 100); }).join(', ') + '); the one closest to 10% a year is shown. ' : 'a year, the rate your money earns. ') + (vs ? 'That is ' + vs + ' your target of ' + pf(g.irHur) + ' a year.' : '');
    $('irBody').style.display = '';
    $('irTip').textContent = 'You put in ' + m2(put) + ' and get back ' + m2(got) + ' over ' + fmtSpan(span) + ', ' + (gain >= 0 ? 'a gain of ' : 'a loss of ') + m2(Math.abs(gain)) + '. Because the money comes at different times, that is the same as earning ' + pf(head * 100) + ' a year on the money still invested.';
    /* pictures */
    var tr = E.trail(c, t, head); drawAcct(tr, head, endsL, endsR);
    setNote('irChartKey', 'If your money earned exactly ' + pf(head * 100) + ' a year, the green line is what would be invested at each moment: it grows, each payout comes out and it ends at zero. That is what the IRR means.');
    drawCurve(c, t, roots, hur);
    setNote('irChart2Key', (multi ? 'The total is zero at ' + roots.map(function (a) { return pf(a * 100); }).join(' and ') + ' a year. More than one rate works because the cash flows change sign more than once, so the IRR alone can mislead.' : 'The total of the cash flows, each divided by (1 + rate) for every year it waits, is zero at ' + pf(head * 100) + ' a year.') + (hur !== null ? ' At your target of ' + pf(g.irHur) + ' it is ' + m2(E.npvAt(c, t, hur)) + '.' : ''));
    /* numbers */
    var rows = [], cls = [];
    function row(a, b, c2) { rows.push([a, b]); cls.push(c2 || ''); }
    row('Internal rate of return (IRR)', pf(head * 100) + ' a year', 'prv-sum');
    if (mode === 'list' && ppy > 1) row('IRR for each ' + PUW[pu], pf((Math.pow(1 + head, 1 / ppy) - 1) * 100));
    if (multi) row('All the IRRs', roots.map(function (a) { return pf(a * 100); }).join(', '));
    row('Money put in', m2(put)); row('Money received', m2(got)); row('Net gain', m2(gain));
    row('Money multiple (received ÷ put in)', grp(Math.round(got / put * 1000) / 1000, 3) + '×');
    row('Return on investment (gain ÷ put in)', pf(gain / put * 100));
    row('Simple average a year (gain ÷ put in ÷ years)', pf(gain / put / span * 100));
    row('Time from first to last cash flow', fmtSpan(span));
    var fr = g.irFin === undefined ? hur : g.irFin / 100, rr = g.irRein === undefined ? hur : g.irRein / 100, mx = (fr === null || rr === null) ? null : E.mirr(c, t, fr, rr);
    if (hur !== null) row('Total at your target rate (NPV)', m2(E.npvAt(c, t, hur)));
    if (fr !== null && rr !== null) row('Modified rate of return (MIRR)', mx === null ? 'None' : pf(mx * 100) + ' a year');
    tbl('irNumT', ['Item', 'Amount'], rows, cls);
    /* what would it take */
    var L = E.lastIdx(t), Lv = c[L], wr = [], wc = [], tw = [];
    show('irWhatWrap', Lv > 0); show('irTimeWrap', false);
    if (Lv > 0) {
      [0.7, 0.8, 0.9, 1, 1.1].forEach(function (f) { var c2 = c.slice(); c2[L] = Lv * f; var r2 = E.roots(c2, t), h2 = r2.length ? r2.reduce(function (p, q) { return Math.abs(q - head) < Math.abs(p - head) ? q : p; }) : null; wr.push([f === 1 ? 'As typed' : (f < 1 ? Math.round((1 - f) * 100) + '% less' : Math.round((f - 1) * 100) + '% more'), m2(Lv * f), h2 === null ? '—' : pf(h2 * 100) + ' a year']); wc.push(f === 1 ? 'prv-sum' : ''); });
      if (hur !== null) { var nd = E.needLast(c, t, hur); wr.push(['For ' + pf(g.irHur) + ' a year', nd < 0 ? 'None needed' : m2(nd), pf(g.irHur) + ' a year']); wc.push(''); }
      tbl('irWhatT', ['If the last payment is', 'Amount', 'IRR'], wr, wc);
      var dl = mode === 'dates' ? [-180, -90, 0, 90, 180] : (mode === 'list' ? [-2, -1, 0, 1, 2] : []);
      show('irTimeWrap', dl.length > 0);
      if (dl.length) {
        dl.forEach(function (dv) { var t2 = t.slice(), dy = mode === 'dates' ? dv / 365 : dv / ppy; t2[L] = t[L] + dy; var r2 = t2[L] > sp.min ? E.roots(c, t2) : [], h2 = r2.length ? r2.reduce(function (p, q) { return Math.abs(q - head) < Math.abs(p - head) ? q : p; }) : null; tw.push([dv === 0 ? 'On time' : (mode === 'dates' ? plural(Math.abs(dv), 'day') : plural(Math.abs(dv), PUW[pu])) + (dv < 0 ? ' earlier' : ' later'), h2 === null ? '—' : pf(h2 * 100) + ' a year', h2 === null ? '—' : (dv === 0 ? '—' : (h2 - head >= 0 ? '+' : '−') + grp(Math.abs(Math.round((h2 - head) * 10000) / 100), 2) + ' points')]); });
        tbl('irTimeT', ['If the last payment comes', 'IRR', 'Change'], tw, tw.map(function (r4, j) { return dl[j] === 0 ? 'prv-sum' : ''; }));
      }
      setNote('irWhatKey', 'Each row changes only the last payment (' + m2(Lv) + ', ' + (mode === 'dates' ? fmtD(rowsDatesLast()) : lab[L]) + ') and leaves everything else as typed.' + (hur !== null ? ' The last row is the payment that makes the IRR exactly your target.' : ' Type a target rate under Go advanced to see the payment that reaches it.'));
    }
    function rowsDatesLast() { var o = new Date((d0 + Math.round(t[L] * 365)) * 86400000); return { y: o.getUTCFullYear(), m: o.getUTCMonth() + 1, d: o.getUTCDate() }; }
    /* the account, period by period */
    var fr2 = [], many = tr.length > 61;
    if (!many) { tr.forEach(function (q) { fr2.push([lab[q.i], m2(q.c), m2(q.grow), m2(q.bal)]); }); tbl('irFlowT', ['When', 'Cash flow', 'Growth', 'Account after'], fr2, null); setNote('irFlowKey', 'Growth is what the account earned at ' + pf(head * 100) + ' a year since the row above. A positive cash flow is money you receive, so it comes out of the account. The last row is zero: the IRR is the rate that does this.'); }
    else if (span <= 61 && info.dep) {
      var yrs = Math.ceil(span - 1e-9), bal = function (tt) { var s2 = 0; tr.forEach(function (q) { if (q.t <= tt + 1e-9) s2 += -q.c * Math.pow(1 + head, tt - q.t); }); return s2; };
      fr2.push(['Start', m2(c[0]), m2(bal(0))]); var y2;
      for (y2 = 1; y2 <= yrs; y2++) { var te = Math.min(y2, span), flow = 0; tr.forEach(function (q) { if (q.t > y2 - 1 + 1e-9 && q.t <= te + 1e-9) flow += q.c; }); fr2.push([y2 < yrs || span === yrs ? 'End of year ' + y2 : 'End (' + fmtSpan(span) + ')', m2(flow), m2(bal(te))]); }
      tbl('irFlowT', ['When', 'Cash flow in the year', 'Account after'], fr2, null); setNote('irFlowKey', 'Each row is the account at the end of the year if your money earned ' + pf(head * 100) + ' a year, after that year’s payments. The last row is zero.');
    } else { $('irFlowT').innerHTML = ''; setNote('irFlowKey', 'There are too many payments to list. The chart above shows the account.'); }
    show('irFlowWrap', true);
    /* advanced notes */
    setNote('irHurNote', hur !== null ? pf(g.irHur) + ' a year. At that rate the total of your cash flows is ' + m2(E.npvAt(c, t, hur)) + '.' : 'Optional. The return you want or the rate you could earn elsewhere. The page then tells you whether the IRR beats it and what the last payment must be.');
    setNote('irFinNote', hur === null && g.irFin === undefined ? 'Optional. The rate on money you borrow to cover what you pay out, for the modified rate of return. Type it, or a target rate.' : (mx === null ? 'Used only when there is money out and money in over more than one moment.' : 'Money out is financed at ' + pf(fr * 100) + ' a year. Empty uses the target rate.'));
    setNote('irReinNote', hur === null && g.irRein === undefined ? 'Optional. The rate you earn on money you receive, for the modified rate of return. Type it, or a target rate.' : (mx === null ? 'Used only when there is money out and money in over more than one moment.' : 'Money in is reinvested at ' + pf(rr * 100) + ' a year. Empty uses the target rate.'));
    $('irCopyTxt').textContent = 'IRR: ' + pf(head * 100) + ' a year' + (multi ? ' (' + roots.length + ' IRRs: ' + roots.map(function (a) { return pf(a * 100); }).join(', ') + ')' : '') + '. Put in ' + m2(put) + ', received ' + m2(got) + ' over ' + fmtSpan(span) + '. Estimate from calcthis.co/irr-calculator/';
    var how = ['Cash flows: ' + m2(put) + ' goes out and ' + m2(got) + ' comes back over ' + fmtSpan(span) + (mode === 'dates' ? ', counting days ÷ 365.' : '.'), 'The IRR is the yearly rate r at which every cash flow, divided by (1 + r) for each year it comes after the first, adds up to zero.'];
    { var lo1 = head - 0.01, hi1 = head + 0.01; if (lo1 > -0.99) how.push('Trying rates either side: at ' + pf(lo1 * 100) + ' the total is ' + m2(E.npvAt(c, t, lo1)) + ' and at ' + pf(hi1 * 100) + ' it is ' + m2(E.npvAt(c, t, hi1)) + '. The sign flips, so the IRR sits between them.'); }
    how.push('At ' + pf(head * 100) + ' the total is ' + m2(E.npvAt(c, t, head)) + ': zero, to the cent.');
    if (hur !== null) how.push('Target rate ' + pf(g.irHur) + ' a year: the IRR is ' + vs + ' it' + (vs === 'above' ? ', so the money earns more than you asked for.' : vs === 'below' ? ', so it falls short.' : '.'));
    $('irHow').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#irBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  var FIELDS = ['irC0', 'irInit', 'irYrs', 'irMos', 'irEnd', 'irAmt', 'irHur', 'irFin', 'irRein', 'irPaste'];
  function allIds() { var a = FIELDS.slice(), k; for (k = 1; k <= st.nL; k++) a.push('irC' + k); for (k = 0; k < st.nD; k++) { a.push('irDt' + k); a.push('irAm' + k); } return a; }
  function resetAll() {
    allIds().forEach(function (id) { $(id).value = ''; }); setL(5); setD(4); setSeg('irDW', 'dep'); setSeg('irWhen', 'end'); pickFirst('irFq', '12'); pickFirst('irPU', 'years'); pickFirst('irTim', 'end');
    setNote('irPasteNote', PASTE0);
  }
  $('irMode').closest('.card').addEventListener('input', function (e) { if (e.target && e.target.id === 'irPaste') applyPaste(segVal('irMode')); render(); });
  ['irPU', 'irTim', 'irFq'].forEach(function (id) { $(id).addEventListener('change', render); });
  ['irMode', 'irDW', 'irWhen'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); if (id === 'irMode') setNote('irPasteNote', b.getAttribute('data-v') === 'dates' ? PASTE0D : PASTE0); render(); }); });
  $('irAdd').addEventListener('click', function () { addL(); render(); });
  $('irDel').addEventListener('click', function () { delL(); render(); });
  $('irDAdd').addEventListener('click', function () { addD(); render(); });
  $('irDDel').addEventListener('click', function () { delD(); render(); });
  $('irEx').addEventListener('click', function () {
    resetAll(); var mode = segVal('irMode') || 'list';
    if (mode === 'dates') { var d = ['2024-01-15', '2025-01-15', '2026-01-15', '2027-01-15'], a = ['5,000', '1,300', '1,300', '1,300']; d.forEach(function (v, k) { $('irDt' + k).value = v; $('irAm' + k).value = a[k]; }); }
    else if (mode === 'dep') { $('irInit').value = '10,000'; $('irYrs').value = '2'; $('irMos').value = '6'; $('irEnd').value = '15,000'; $('irAmt').value = '100'; }
    else { $('irC0').value = '5,000'; [1300, 1300, 1300, 1300, 1300].forEach(function (v, j) { $('irC' + (j + 1)).value = String(v); }); }
    render();
  });
  $('irClear').addEventListener('click', function () { resetAll(); render(); });
  $('irAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('irAdvBtn').classList.toggle('open', st.adv); $('irAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['irHur', 'irFin', 'irRein', 'irPaste'].forEach(function (id) { $(id).value = ''; }); pickFirst('irPU', 'years'); pickFirst('irTim', 'end'); setNote('irPasteNote', segVal('irMode') === 'dates' ? PASTE0D : PASTE0); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('irCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('irCur'));
    $('irCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('irCur').addEventListener('change', function () { st.cur = $('irCur').value || 'USD'; st.dec = decOf(st.cur); $('irCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* IRR:END */
