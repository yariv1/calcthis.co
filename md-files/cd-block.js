/* CDEP:BEGIN */
/* =========================================================
   CD calculator (/cd-calculator/). Competitors opened live (2026-12-27): calculator.net (deposit, rate, 5 compounding options, term years + months, marginal tax, balance + interest, yearly chart, annual + monthly schedule),
   NerdWallet (deposit, APY, term months/years; interest + balance + line), Omnicalculator (deposit, rate, term weeks..years, 6 compounding options, balance + interest). Bankrate blocked by a human check (unread).
   Sources read: FDIC "Understanding Deposit Insurance" ($250,000 per depositor, per insured bank, per ownership category; CDs are covered), CFPB (closing before interest is credited can forfeit it).
   Model: APY a is the effective yearly rate. Balance after m months = D (1 + a)^(m/12). A stated rate r compounded n times a year is APY (1 + r/n)^n - 1 (continuous: e^r - 1).
   Interest paid out every month uses the monthly rate that compounds to the APY: (1 + a)^(1/12) - 1; the balance stays D. Early withdrawal penalty = p months of that monthly interest on the deposit.
   Tax is taken once from the total interest; inflation divides the end value by (1 + i)^(T/12).
   ========================================================= */
/* CDEP-ENGINE:START */
CalcThis.cxEngine = (function () {
  var COMP = { annual: 1, semi: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365, cont: 0 };
  function apyFrom(r, c) { var n = COMP[c]; return n === 0 ? Math.exp(r) - 1 : Math.pow(1 + r / n, n) - 1; }
  function statedFrom(a, c) { var n = COMP[c]; return n === 0 ? Math.log(1 + a) : n * (Math.pow(1 + a, 1 / n) - 1); }
  function mrate(a) { return Math.pow(1 + a, 1 / 12) - 1; }
  function bal(D, a, m) { return D * Math.pow(1 + a, m / 12); }
  function val(D, a, m, pay) { return pay === 'out' ? D + D * mrate(a) * m : bal(D, a, m); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function parseDate(s) {
    s = String(s || '').trim().replace(/\s+/g, ' '); var m, y, mo, d, i;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
    else if ((m = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/.exec(s))) { mo = MON.map(function (x) { return x.toLowerCase(); }).indexOf(m[1].toLowerCase()) + 1; d = +m[2]; y = +m[3]; if (!mo) return null; }
    else if ((m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]*\.?,? (\d{4})$/.exec(s))) { mo = MON.map(function (x) { return x.toLowerCase(); }).indexOf(m[2].toLowerCase()) + 1; d = +m[1]; y = +m[3]; if (!mo) return null; }
    else return null;
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1) return null;
    var dim = new Date(Date.UTC(y, mo, 0)).getUTCDate(); if (d > dim) return null;
    return { y: y, m: mo, d: d };
  }
  function addTerm(dt, months) {
    var whole = Math.floor(months + 1e-9), frac = months - whole, t = dt.y * 12 + (dt.m - 1) + whole, y = Math.floor(t / 12), mo = t % 12;
    var dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), d = Math.min(dt.d, dim), ms = Date.UTC(y, mo, d) + Math.round(frac * 30.4375) * 86400000, o = new Date(ms);
    return { y: o.getUTCFullYear(), m: o.getUTCMonth() + 1, d: o.getUTCDate() };
  }
  function fmtDate(o) { return MON[o.m - 1] + ' ' + o.d + ', ' + o.y; }
  function early(D, a, T, m, pen, pay, a2) {
    var Bm = val(D, a, m, pay), penalty = pen * D * mrate(a), cash = Math.max(0, Bm - penalty), stay = val(D, a, T, pay), out = { Bm: Bm, penalty: penalty, cash: cash, stay: stay, lost: stay - cash };
    if (a2 !== null && a2 !== undefined) {
      out.moved = cash * Math.pow(1 + a2, (T - m) / 12); out.diff = out.moved - stay;
      out.k = null;
      if (pay !== 'out') { if (cash >= Bm) out.k = (a2 > a ? 0 : null); else if (a2 > a && cash > 0) out.k = 12 * Math.log(Bm / cash) / Math.log((1 + a2) / (1 + a)); }
    }
    return out;
  }
  function compare(D, items, roll) {
    var H = 0, i; for (i = 0; i < items.length; i++) H = Math.max(H, items[i].term);
    return { H: H, rows: items.map(function (it) { var b = bal(D, it.apy, it.term), rr = roll === null ? it.apy : roll, e = bal(b, rr, H - it.term); return { apy: it.apy, term: it.term, end: e, interest: e - D }; }) };
  }
  function ladder(total, N, rates) {
    var rows = [], k, amt = total / N, sum = 0, sumEnd = 0;
    for (k = 1; k <= N; k++) { var e = bal(amt, rates[k - 1], 12 * k); rows.push({ k: k, apy: rates[k - 1], amt: amt, end: e }); sum += rates[k - 1]; sumEnd += e; }
    return { rows: rows, avg: sum / N, sumEnd: sumEnd };
  }
  function needDeposit(G, a, T) { return G / Math.pow(1 + a, T / 12); }
  function needApy(G, D, T) { return Math.pow(G / D, 12 / T) - 1; }
  return { COMP: COMP, apyFrom: apyFrom, statedFrom: statedFrom, mrate: mrate, bal: bal, val: val, parseDate: parseDate, addTerm: addTerm, fmtDate: fmtDate, early: early, compare: compare, ladder: ladder, needDeposit: needDeposit, needApy: needApy };
})();
/* CDEP-ENGINE:END */

CalcThis.initCxCalc = function () {
  var E = CalcThis.cxEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cxRate')) return;
  var st = { adv: false, cur: 'USD', dec: 2, every: false };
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
  var H = $('cxHint');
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
  function r2(x) { return Math.round(x * 100) / 100; }
  function termText(m) {
    var r = Math.round(m * 100) / 100; if (r !== Math.floor(r)) return grp(r, 2) + ' months';
    var y = Math.floor(r / 12), mm = r - 12 * y;
    if (y === 0) return plural(mm, 'month');
    return plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : '');
  }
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
    if (v < 0) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  var COMPN = { annual: 'annually', semi: 'twice a year', quarterly: 'quarterly', monthly: 'monthly', weekly: 'weekly', daily: 'daily', cont: 'continuously' };

  /* ---------- pictures ---------- */
  function drawLine(D, a, T, pay, ew) {
    var N = 48, pts = [], i, t, v, lo = D, hi = D, cash = [], cashI = [];
    for (i = 0; i <= N; i++) { t = T * i / N; v = E.val(D, a, t, pay); pts.push([t, v]); hi = Math.max(hi, v); lo = Math.min(lo, v); }
    if (ew) for (i = 0; i <= N; i++) { t = T * i / N; if (t < T - 1e-9) { var cv = Math.max(0, E.val(D, a, t, pay) - ew.pen * D * E.mrate(a)); cash.push([t, cv]); cashI.push(i); lo = Math.min(lo, cv); } }
    if (hi === lo) { hi += 1; lo -= 1; } var pad = (hi - lo) * 0.08; hi += pad; lo -= pad;
    var W = 340, Ht = 250, L = Math.max(62, Math.max(shortM(hi).length, shortM(lo).length) * 8.5 + 8), Rr = 14, Tp = 14, B = 52, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(tt) { return L + tt / T * pw; }
    function Y(b) { return Tp + (hi - b) / (hi - lo) * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Balance of the CD over its term" class="cx-svg">';
    [lo, hi].forEach(function (b) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(b) + '</text>'; });
    s += '<line class="cx-base" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(D).toFixed(1) + '" y2="' + Y(D).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5" stroke-dasharray="4 3"/>';
    if (ew && cash.length > 1) {
      var up = cashI.map(function (ix) { return X(pts[ix][0]).toFixed(1) + ',' + Y(pts[ix][1]).toFixed(1); }), dn = cash.slice().reverse().map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); });
      s += '<polygon class="cx-gap" points="' + up.concat(dn).join(' ') + '" fill="rgba(179,71,47,.16)"/>';
      s += '<polyline class="cx-cash" fill="none" stroke="#B3472F" stroke-width="2" stroke-dasharray="5 3" points="' + cash.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
    }
    s += '<polyline class="cx-curve" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
    s += '<circle class="cx-dot-end" cx="' + X(T).toFixed(1) + '" cy="' + Y(pts[N][1]).toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="1.5"/>';
    if (ew) { var cm = Math.max(0, E.val(D, a, ew.m, pay) - ew.pen * D * E.mrate(a)); s += '<circle class="cx-dot-ew" cx="' + X(ew.m).toFixed(1) + '" cy="' + Y(cm).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>'; }
    [0, T / 2, T].forEach(function (tt, j) { s += '<text x="' + X(tt).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : j === 2 ? 'end' : 'middle') + '" font-size="13" fill="#6B5F52">' + (Math.round(tt * 10) / 10) + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Months since you open the CD</text></svg>';
    var key = '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>' + (pay === 'out' ? 'Deposit plus interest paid so far' : 'Balance') + '</span><span><b class="prv-sw" style="background:#9C8F7C"></b>Your deposit</span>' + (ew ? '<span><b class="prv-sw" style="background:#B3472F"></b>If you cash out that month</span><span><b class="prv-sw" style="background:#B5761F"></b>Your cash-out</span>' : '') + '</div>';
    $('cxChart').innerHTML = s + key;
  }
  function drawBars(rows, best) {
    var W = 340, Ht = 230, L = 62, Rr = 10, Tp = 24, B = 40, pw = W - L - Rr, ph = Ht - Tp - B, top = 0;
    rows.forEach(function (r) { top = Math.max(top, r.interest); }); if (top <= 0) top = 1;
    L = Math.max(62, shortM(top).length * 8.5 + 8); pw = W - L - Rr;
    var bw = Math.min(70, pw / rows.length * 0.6);
    function Xc(j) { return L + (j + 0.5) / rows.length * pw; }
    function Y(v) { return Tp + (top - v) / top * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Interest earned by each CD" class="cx-svg">';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(top).toFixed(1) + '" y2="' + Y(top).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(top) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(top) + '</text>';
    rows.forEach(function (r, j) { s += '<rect class="cx-bar' + (j === best ? ' cx-bar-best' : '') + '" x="' + (Xc(j) - bw / 2).toFixed(1) + '" y="' + Y(r.interest).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, Y(0) - Y(r.interest)).toFixed(1) + '" fill="' + (j === best ? '#37503F' : '#D4AC6C') + '"/><text x="' + Xc(j).toFixed(1) + '" y="' + (Ht - 14) + '" text-anchor="middle" font-size="13" fill="#6B5F52">' + r.name + '</text>'; });
    s += '</svg>';
    $('cxChart2').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Most interest</span><span><b class="prv-sw prv-later"></b>Other CDs</span></div>';
  }

  function render() {
    var kind = segVal('cxKind') || 'apy', comp = $('cxComp').value || 'monthly', tu = segVal('cxTU') || 'months', pay = $('cxPay').value || 'comp', tf = tu === 'years' ? 12 : 1;
    show('cxAdv', st.adv); show('cxCompW', kind === 'apr');
    var tuw = tu === 'years' ? 'years' : 'months'; $('cxTermLab').textContent = 'Term in ' + tuw; $('cxRenTLab').textContent = 'Renewal term in ' + tuw; $('cxBTLab').textContent = 'CD B term in ' + tuw; $('cxCTLab').textContent = 'CD C term in ' + tuw;
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      cxRate: { name: kind === 'apr' ? 'The stated rate' : 'The APY', ex: '4.25', pc: true, max: 100, maxText: 'no more than 100%' },
      cxDep: { name: 'The deposit', ex: '10000', pos: true },
      cxTerm: { name: 'The term', ex: '12', pos: true, max: tu === 'years' ? 50 : 600, maxText: tu === 'years' ? 'no more than 50 years' : 'no more than 600 months (50 years)' },
      cxTax: { name: 'The tax rate', ex: '24', pc: true, max: 100, maxText: 'no more than 100%' },
      cxInf: { name: 'The inflation rate', ex: '3', pc: true, max: 100, maxText: 'no more than 100%' },
      cxGoal: { name: 'The goal', ex: '15000', pos: true },
      cxEw: { name: 'The month you cash out', ex: '6', pos: true, max: 600, maxText: 'no more than 600' },
      cxPen: { name: 'The penalty', ex: '3', max: 60, maxText: 'no more than 60 months of interest' },
      cxNew: { name: 'The new APY', ex: '5', pc: true, max: 100, maxText: 'no more than 100%' },
      cxRen: { name: 'The renewal APY', ex: '3.5', pc: true, max: 100, maxText: 'no more than 100%' },
      cxRenT: { name: 'The renewal term', ex: '12', pos: true, max: tu === 'years' ? 50 : 600, maxText: tu === 'years' ? 'no more than 50 years' : 'no more than 600 months (50 years)' },
      cxB: { name: 'The APY of CD B', ex: '4.5', pc: true, max: 100, maxText: 'no more than 100%' },
      cxBT: { name: 'The term of CD B', ex: '24', pos: true, max: tu === 'years' ? 50 : 600, maxText: tu === 'years' ? 'no more than 50 years' : 'no more than 600 months (50 years)' },
      cxC: { name: 'The APY of CD C', ex: '4.1', pc: true, max: 100, maxText: 'no more than 100%' },
      cxCT: { name: 'The term of CD C', ex: '6', pos: true, max: tu === 'years' ? 50 : 600, maxText: tu === 'years' ? 'no more than 50 years' : 'no more than 600 months (50 years)' },
      cxRoll: { name: 'The renewal APY for the shorter CDs', ex: '3', pc: true, max: 100, maxText: 'no more than 100%' },
      cxLadTot: { name: 'The amount to split', ex: '50000', pos: true }
    };
    var REQ = { cxRate: 1, cxDep: 1, cxTerm: 1 }, ids = Object.keys(spec);
    ids.forEach(function (id) {
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg + ' It is left out for now.', at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var startTxt = $('cxStart').value.trim(), sd = null;
    if (startTxt) { sd = E.parseDate(startTxt); if (!sd && !softOpt) softOpt = { msg: 'The opening date needs a form such as 2027-01-15 or 1/15/2027. It is left out for now.', at: 'cxStart' }; }
    var ladTxt = $('cxLadR').value.trim(), ladRates = null, ladN = parseInt($('cxLadN').value || '5', 10);
    if (ladTxt) {
      var parts = ladTxt.split(/[,;\s]+/).filter(function (x) { return x; }).map(function (x) { return x.replace(/%$/, ''); }), okp = parts.every(function (x) { return /^(\d+\.?\d*|\.\d+)$/.test(x) && Number(x) <= 100; });
      if (!okp) { if (!softOpt) softOpt = { msg: 'The ladder rates need plain numbers up to 100, separated by commas, such as 4.2, 4.0, 3.9. They are left out for now.', at: 'cxLadR' }; }
      else if (parts.length !== ladN) { if (!softOpt) softOpt = { msg: 'Type ' + ladN + ' rates for the ' + ladN + ' rungs, or leave the box empty to use the APY for every rung. They are left out for now.', at: 'cxLadR' }; }
      else ladRates = parts.map(function (x) { return Number(x) / 100; });
    }
    var apy = null, rateVal = g.cxRate === undefined ? null : g.cxRate / 100;
    if (rateVal !== null) apy = kind === 'apr' ? E.apyFrom(rateVal, comp) : rateVal;
    var T = g.cxTerm === undefined ? null : g.cxTerm * tf, D = g.cxDep === undefined ? null : g.cxDep;
    /* notes that do not need the result */
    if (rateVal === null) setNote('cxRateNote', kind === 'apr' ? 'The yearly rate before compounding, as written in the account terms. Type 0 for none.' : 'The APY is the yearly rate including compounding, the number banks advertise. Type 0 for none.');
    else if (kind === 'apr') setNote('cxRateNote', pf(g.cxRate) + ' stated rate compounded ' + COMPN[comp] + ' = ' + pf(apy * 100) + ' APY.');
    else setNote('cxRateNote', pf(g.cxRate) + ' APY = ' + pf(E.statedFrom(apy, 'monthly') * 100) + ' stated rate compounded monthly.');
    setNote('cxDepNote', D !== null ? 'You deposit ' + m2(D) + ' on day one.' : 'The amount you put in the CD.');
    setNote('cxTermNote', T !== null ? 'The CD runs for ' + termText(T) + '.' : 'How long the bank keeps your money before the CD matures.');
    setNote('cxStartNote', sd ? (T !== null ? 'The CD matures on ' + E.fmtDate(E.addTerm(sd, T)) + '.' : 'Opens on ' + E.fmtDate(sd) + '. Type the term to see the maturity date.') : 'Optional. The day you open the CD, such as 2027-01-15 or 1/15/2027, to see the maturity date.');
    function needMain0() { return (rateVal === null || D === null || T === null); }
    var needMain = needMain0();
    var reqTxt = 'Shown once the rate, the deposit and the term are typed.';
    setNote('cxTaxNote', g.cxTax !== undefined ? (needMain ? reqTxt : '') : 'Optional. Your tax rate on interest, to see what you keep. Empty means no tax.');
    setNote('cxInfNote', g.cxInf !== undefined ? (needMain ? reqTxt : '') : 'Optional. Yearly inflation, to see the end balance in today’s money. Empty means none.');
    setNote('cxGoalNote', g.cxGoal !== undefined ? (needMain ? reqTxt : '') : 'Optional. The balance you want at maturity, to see the deposit or the APY it takes.');
    var ewOn = g.cxEw !== undefined;
    setNote('cxEwNote', ewOn ? (T !== null && g.cxEw >= T ? 'That is not before maturity (' + termText(T) + '). Type an earlier month.' : 'You cash out in month ' + grp(g.cxEw, g.cxEw === Math.floor(g.cxEw) ? 0 : 2) + ', counting from the day you open the CD.') : 'Optional. The month you would cash out early, counting from the day you open the CD.');
    var ewBad = ewOn && T !== null && g.cxEw >= T, mrA = apy === null ? null : E.mrate(apy);
    setNote('cxPenNote', g.cxPen !== undefined ? (!ewOn ? 'Type the month you cash out first.' : (needMain0() ? 'Shown once the rate, the deposit and the term are typed.' : (ewBad ? 'Type a month before maturity first.' : plural(g.cxPen, 'month') + ' of interest = ' + m2(g.cxPen * D * mrA) + '.'))) : 'Optional. Months of interest the bank keeps if you cash out early, from the account terms. Empty means no penalty.');
    setNote('cxNewNote', g.cxNew !== undefined ? (!ewOn ? 'Type the month you cash out first.' : (ewBad ? 'Type a month before maturity first.' : 'The money you get back would earn ' + pf(g.cxNew) + ' APY until the old CD would have matured.')) : 'Optional. The APY of a new CD for the money you get back, to see if moving pays.');
    setNote('cxRenNote', g.cxRen !== undefined ? (T !== null ? 'After maturity the balance earns ' + pf(g.cxRen) + ' APY for ' + termText(g.cxRenT !== undefined ? g.cxRenT * tf : T) + '.' : reqTxt) : 'Optional. The APY you expect when you renew, to see the balance after a second term.');
    setNote('cxRenTNote', g.cxRenT !== undefined ? (g.cxRen !== undefined ? '' : 'Type the renewal APY first.') : 'Optional. Empty uses the same term as the first CD.');
    var bOn = g.cxB !== undefined && g.cxBT !== undefined, cOn = g.cxC !== undefined && g.cxCT !== undefined;
    setNote('cxBNote', (g.cxB !== undefined) !== (g.cxBT !== undefined) ? (g.cxB !== undefined ? 'Type the term for CD B too.' : 'Type the APY for CD B too.') : (bOn ? 'CD B: ' + pf(g.cxB) + ' APY for ' + termText(g.cxBT * tf) + '.' : 'Optional. A second CD to compare with the first.'));
    setNote('cxCNote', (g.cxC !== undefined) !== (g.cxCT !== undefined) ? (g.cxC !== undefined ? 'Type the term for CD C too.' : 'Type the APY for CD C too.') : (cOn ? 'CD C: ' + pf(g.cxC) + ' APY for ' + termText(g.cxCT * tf) + '.' : 'Optional. A third CD to compare.'));
    setNote('cxRollNote', g.cxRoll !== undefined ? ((bOn || cOn) ? 'A shorter CD is renewed at ' + pf(g.cxRoll) + ' APY until the longest CD ends.' : 'Add CD B or CD C to compare first.') : 'Optional. The APY a shorter CD is renewed at. Empty renews at its own APY.');
    setNote('cxLadNote', g.cxLadTot !== undefined ? '' : 'Rungs of 1 to ' + ladN + ' years. Type the amount to split to see the ladder.');
    setNote('cxLadRNote', ladRates ? (g.cxLadTot === undefined ? 'Type the amount to split first.' : 'Rates for the 1 to ' + ladN + ' year rungs: ' + ladRates.map(function (x) { return pf(x * 100); }).join(', ') + '.') : (ladTxt ? '' : 'Optional. One APY for each rung, shortest first. Empty uses the APY above for every rung.'));
    var LAB = pay === 'out' ? 'Total you get back' : 'Balance at maturity', MLAB = LAB;
    function none(msg, at) {
      $('cxLab').textContent = LAB; $('cxBig').textContent = '—'; $('cxBig').parentNode.classList.remove('cc-long'); $('cxSub').textContent = msg; $('cxBody').style.display = 'none';
      $('cxMLab').textContent = MLAB; $('cxMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; if (rateVal === null) miss.push(kind === 'apr' ? 'the stated rate' : 'the APY'); if (D === null) miss.push('the deposit'); if (T === null) miss.push('the term');
    if (miss.length) { none('Type ' + miss.join(', ') + '.', null); return; }
    var mr = E.mrate(apy), endV = E.val(D, apy, T, pay), interest = endV - D;
    if (!isFinite(endV) || endV >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amounts or the term.', null); return; }
    var tax = g.cxTax === undefined ? null : g.cxTax / 100, infl = g.cxInf === undefined ? null : g.cxInf / 100;
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    var big = m2(endV);
    $('cxLab').textContent = LAB; $('cxBig').textContent = big; $('cxBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('cxSub').textContent = (pay === 'out' ? 'Your ' + m2(D) + ' comes back with ' + m2(interest) + ' of interest paid out over ' + termText(T) : m2(interest) + ' of interest earned in ' + termText(T) + ' at ' + pf(apy * 100) + ' APY');
    $('cxBody').style.display = ''; $('cxMLab').textContent = MLAB;
    var av = Math.abs(endV); $('cxMVal').textContent = av >= 1e9 ? cpk(av >= 1e12 ? Math.round(av / 1e11) / 10 + 'T' : Math.round(av / 1e8) / 10 + 'B') : (av >= 1e6 ? cpk(Math.round(av / 1e5) / 10 + 'M') : (av >= 1e5 ? cpk(grp(Math.round(av), 0)) : big));
    $('cxTip').textContent = pay === 'out' ? 'Your ' + m2(D) + ' earns ' + m2(D * mr) + ' a month for ' + termText(T) + ' and comes back in full: ' + m2(interest) + ' of interest, ' + m2(endV) + ' in all.' : 'Your ' + m2(D) + ' grows to ' + m2(endV) + ' in ' + termText(T) + ': ' + m2(interest) + ' of interest, ' + pf(interest / D * 100) + ' on top of the deposit.';
    /* early withdrawal */
    var ew = null, ewOk = ewOn && g.cxEw < T;
    if (ewOk) ew = { m: g.cxEw, pen: g.cxPen === undefined ? 0 : g.cxPen };
    drawLine(D, apy, T, pay, ew);
    setNote('cxChartKey', ew ? 'The dashed red line is what you would receive if you cashed out in that month, after the penalty. The shaded gap is what leaving early costs.' : 'The line is your balance. The dashed line is the deposit, so the gap above it is interest.');
    show('cxEwWrap', ewOk);
    if (ewOk) {
      var a2 = g.cxNew === undefined ? null : g.cxNew / 100, e = E.early(D, apy, T, ew.m, ew.pen, pay, a2), rows = [];
      rows.push([(pay === 'out' ? 'Deposit plus interest paid by month ' : 'Balance in month ') + grp(ew.m, ew.m === Math.floor(ew.m) ? 0 : 2), m2(e.Bm)]);
      rows.push(['Early withdrawal penalty (' + plural(ew.pen, 'month') + ' of interest)', m2(e.penalty)]);
      rows.push(['You receive', m2(e.cash)]);
      rows.push([pay === 'out' ? 'Total if you hold to maturity' : 'Balance if you hold to maturity', m2(e.stay)]);
      rows.push(['Lost by cashing out', m2(e.lost)]);
      if (a2 !== null) {
        rows.push(['Moved to a new CD at ' + pf(g.cxNew) + ' APY until maturity', m2(e.moved)]);
        rows.push(['Difference from staying', m2(e.diff)]);
        rows.push(['Months to break even', pay === 'out' ? 'Not worked out while interest is paid out' : (e.k === null ? 'Never: the new APY is not higher' : (e.k === 0 ? 'Immediately' : (Math.round(e.k * 10) / 10) + ' months' + (e.k > T - ew.m ? ', after the old CD would have matured' : '')))]);
      }
      tbl('cxEwT', ['Item', 'Amount'], rows, rows.map(function (r) { return r[0] === 'You receive' ? 'prv-sum' : ''; }));
      setNote('cxEwKey', 'Banks write their penalties differently. This uses ' + plural(ew.pen, 'month') + ' of interest on the deposit at this CD’s rate: check your account terms. Closing before interest is credited can also forfeit it.');
    }
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c2) { nrows.push([a, b]); ncls.push(c2 || ''); }
    row('Deposit', m2(D));
    row(pay === 'out' ? 'Interest paid out to you' : 'Interest earned', m2(interest));
    row(LAB, m2(endV), 'prv-sum');
    row('APY', pf(apy * 100));
    row('Interest as a share of the balance', pf(interest / endV * 100));
    row(kind === 'apr' ? 'Stated rate compounded ' + COMPN[comp] : 'Stated rate compounded monthly', pf((kind === 'apr' ? rateVal : E.statedFrom(apy, 'monthly')) * 100));
    row('Term', termText(T));
    if (sd) row('Matures on', E.fmtDate(E.addTerm(sd, T)));
    if (pay === 'out') row('Interest paid out each month', m2(D * mr));
    if (tax !== null) { row('Tax on the interest', m2(interest * tax)); row(pay === 'out' ? 'Total you keep after tax' : 'Balance after tax', m2(D + interest * (1 - tax))); }
    if (infl !== null) { var base = tax !== null ? D + interest * (1 - tax) : endV; row('Value in today’s money', m2(base / Math.pow(1 + infl, T / 12))); }
    if (g.cxRen !== undefined) { var rt = g.cxRenT === undefined ? T : g.cxRenT * tf; row('Balance after renewal for ' + termText(rt), m2(E.bal(endV, g.cxRen / 100, rt))); }
    if (g.cxGoal !== undefined) { row('Deposit needed for your goal', m2(E.needDeposit(g.cxGoal, apy, T))); row('APY needed for your goal', g.cxGoal <= D ? 'Your deposit already reaches it' : pf(E.needApy(g.cxGoal, D, T) * 100)); }
    if (st.cur === 'USD') row('FDIC insurance limit ($250,000 per bank)', D > 250000 ? 'Over by ' + m2(D - 250000) : 'Within the limit');
    tbl('cxNumT', ['Item', 'Amount'], nrows, ncls);
    setNote('cxGoalKey', g.cxGoal !== undefined ? (pay === 'out' ? 'The goal rows assume the interest stays in the CD and ignore tax.' : 'The goal rows ignore tax.') : '');
    show('cxGoalKey', g.cxGoal !== undefined);
    /* compare */
    var items = [{ name: 'CD A', apy: apy, term: T }];
    if (bOn) items.push({ name: 'CD B', apy: g.cxB / 100, term: g.cxBT * tf });
    if (cOn) items.push({ name: 'CD C', apy: g.cxC / 100, term: g.cxCT * tf });
    show('cxCmpWrap', items.length > 1);
    if (items.length > 1) {
      var cmp = E.compare(D, items, g.cxRoll === undefined ? null : g.cxRoll / 100), bi = 0, j;
      for (j = 1; j < cmp.rows.length; j++) if (cmp.rows[j].interest > cmp.rows[bi].interest + 1e-9) bi = j;
      cmp.rows.forEach(function (r, jj) { r.name = items[jj].name; });
      drawBars(cmp.rows, bi);
      tbl('cxCmpT', ['CD', 'APY', 'Term', 'Interest', 'Balance'], cmp.rows.map(function (r) { return [r.name, pf(r.apy * 100), termText(r.term), m2(r.interest), m2(r.end)]; }), cmp.rows.map(function (r, jj) { return jj === bi ? 'prv-sum' : ''; }));
      var gap = cmp.rows[bi].interest - cmp.rows.reduce(function (mn, r, jj) { return jj === bi ? mn : Math.max(mn, r.interest); }, -Infinity);
      setNote('cxCmpKey', 'All CDs are compared at the end of ' + termText(cmp.H) + ' with ' + m2(D) + ' each. A shorter CD is renewed at ' + (g.cxRoll === undefined ? 'its own APY' : pf(g.cxRoll) + ' APY') + '. ' + items[bi].name + ' earns the most, ' + m2(gap) + ' more than the next best.' + (pay === 'out' ? ' The comparison assumes interest stays in each CD.' : ''));
    }
    /* ladder */
    var ladOn = g.cxLadTot !== undefined; show('cxLadWrap', ladOn);
    if (ladOn) {
      var rts = ladRates || []; if (!ladRates) { rts = []; for (j = 0; j < ladN; j++) rts.push(apy); }
      var ld = E.ladder(g.cxLadTot, ladN, rts);
      var lrows = ld.rows.map(function (r) { return ['CD ' + r.k, pf(r.apy * 100), m2(r.amt), plural(r.k, 'year'), m2(r.end)]; });
      lrows.push(['Whole ladder', pf(ld.avg * 100), m2(g.cxLadTot), '', m2(ld.sumEnd)]);
      tbl('cxLadT', ['Rung', 'APY', 'Amount', 'Matures in', 'Balance then'], lrows, lrows.map(function (r, jj) { return jj === lrows.length - 1 ? 'prv-sum' : ''; }));
      setNote('cxLadKey', 'The money is split equally into CDs of 1 to ' + ladN + ' years' + (ladRates ? '' : ' at ' + pf(apy * 100) + ' APY') + '. One CD comes due every year, so you can reach part of the money each year. The average APY is the plain average of the rungs.' + (st.cur === 'USD' && g.cxLadTot > 250000 * ladN ? ' Even split, each CD is over the FDIC limit if held at one bank.' : ''));
    }
    /* schedule */
    var srows = [], j2, tPrev, tEnd, per = st.every ? Math.min(360, Math.ceil(T - 1e-9)) : Math.ceil(T / 12 - 1e-9);
    for (j2 = 1; j2 <= per; j2++) {
      tPrev = (st.every ? 1 : 12) * (j2 - 1); tEnd = Math.min((st.every ? 1 : 12) * j2, T);
      var iv = pay === 'out' ? D * mr * (tEnd - tPrev) : E.bal(D, apy, tEnd) - E.bal(D, apy, tPrev), bv = pay === 'out' ? D : E.bal(D, apy, tEnd), lab = (st.every ? 'Month ' : 'Year ') + j2;
      if (!st.every && tEnd - tPrev < 12 - 1e-9) lab += ' (' + termText(tEnd - tPrev) + ')';
      srows.push([lab, m2(iv), m2(bv)]);
    }
    tbl('cxSchT', ['Period', pay === 'out' ? 'Interest paid to you' : 'Interest', 'Balance'], srows, null);
    $('cxEvery').textContent = st.every ? 'Show by year' : 'Show every month';
    show('cxEveryW', Math.ceil(T - 1e-9) > 1);
    setNote('cxSchKey', st.every && Math.ceil(T - 1e-9) > 360 ? 'Showing the first 360 months.' : '');
    $('cxCopyTxt').textContent = 'CD: ' + m2(D) + ' at ' + pf(apy * 100) + ' APY for ' + termText(T) + ' ' + (pay === 'out' ? 'pays ' + m2(D * mr) + ' a month and returns ' + m2(endV) + ' in all' : 'grows to ' + m2(endV) + ', ' + m2(interest) + ' of interest') + '. Estimate from calcthis.co/cd-calculator/';
    var how = ['The rate is ' + pf(apy * 100) + ' APY' + (kind === 'apr' ? ' (' + pf(g.cxRate) + ' compounded ' + COMPN[comp] + ')' : '') + '.'];
    how.push(pay === 'out' ? 'Each month the CD pays ' + pf(mr * 100) + ' of the deposit, the monthly rate that compounds to the APY: ' + m2(D * mr) + ' a month for ' + termText(T) + '.' : 'Balance = deposit × (1 + APY)^(months ÷ 12) = ' + m2(D) + ' × (1 + ' + pf(apy * 100) + ')^(' + (Math.round(T * 100) / 100) + ' ÷ 12) = ' + m2(endV) + '.');
    how.push('Interest = ' + m2(endV) + ' − ' + m2(D) + ' = ' + m2(interest) + '.');
    $('cxHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#cxBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('cxRate').closest('.card').addEventListener('input', render);
  ['cxComp', 'cxPay', 'cxLadN'].forEach(function (id) { $(id).addEventListener('change', render); });
  ['cxKind', 'cxTU'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var FIELDS = ['cxRate', 'cxDep', 'cxTerm', 'cxStart', 'cxTax', 'cxInf', 'cxGoal', 'cxEw', 'cxPen', 'cxNew', 'cxRen', 'cxRenT', 'cxB', 'cxBT', 'cxC', 'cxCT', 'cxRoll', 'cxLadTot', 'cxLadR'];
  $('cxEvery').addEventListener('click', function () { st.every = !st.every; render(); });
  $('cxEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('cxKind', 'apy'); setSeg('cxTU', 'years'); pickFirst('cxPay', 'comp'); pickFirst('cxLadN', '5');
    $('cxRate').value = '5'; $('cxDep').value = '10,000'; $('cxTerm').value = '3'; render();
  });
  $('cxClear').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('cxKind', 'apy'); setSeg('cxTU', 'months'); pickFirst('cxPay', 'comp'); pickFirst('cxComp', 'monthly'); pickFirst('cxLadN', '5'); st.every = false; render();
  });
  $('cxAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('cxAdvBtn').classList.toggle('open', st.adv); $('cxAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['cxStart', 'cxTax', 'cxInf', 'cxGoal', 'cxEw', 'cxPen', 'cxNew', 'cxRen', 'cxRenT', 'cxB', 'cxBT', 'cxC', 'cxCT', 'cxRoll', 'cxLadTot', 'cxLadR'].forEach(function (id) { $(id).value = ''; }); pickFirst('cxPay', 'comp'); pickFirst('cxLadN', '5'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('cxCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('cxCur'));
    $('cxCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('cxCur').addEventListener('change', function () { st.cur = $('cxCur').value || 'USD'; st.dec = decOf(st.cur); $('cxCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* CDEP:END */
