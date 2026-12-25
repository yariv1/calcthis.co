/* R72:BEGIN */
/* R72-ENGINE:START */
CalcThis.r72Engine = (function () {
  var PER = { year: 1, month: 12, day: 365 };
  /* effective growth per period from the quoted rate (percent) and how often it is compounded */
  function eff(r, comp) { var x = r / 100; if (comp === 'cont') return Math.exp(x) - 1; var n = PER[comp] || 1; return Math.pow(1 + x / n, n) - 1; }
  function nominal(e, comp) { if (comp === 'cont') return Math.log(1 + e) * 100; var n = PER[comp] || 1; return n * (Math.pow(1 + e, 1 / n) - 1) * 100; }
  function exactTime(r, m, comp) { var e = eff(r, comp); return e > 0 ? Math.log(m) / Math.log(1 + e) : NaN; }
  function ruleTime(k, r, m) { return k * (Math.log(m) / Math.LN2) / r; }
  function exactRate(t, m, comp) { return nominal(Math.pow(m, 1 / t) - 1, comp); }
  function ruleRate(k, t, m) { return k * (Math.log(m) / Math.LN2) / t; }
  /* the rule number that would be exact for this rate */
  function bestK(r, comp) { return r * exactTime(r, 2, comp); }
  function real(e, fee, infl) { return (1 + e - fee / 100) / (1 + infl / 100) - 1; }
  return { eff: eff, nominal: nominal, exactTime: exactTime, ruleTime: ruleTime, exactRate: exactRate, ruleRate: ruleRate, bestK: bestK, real: real };
})();
/* R72-ENGINE:END */

CalcThis.initR72Calc = function () {
  var E = CalcThis.r72Engine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('r72Rate')) return;
  var st = { find: 'time', unit: 'year', adv: false, cur: 'USD', dec: 2 };
  var H = $('r72Hint');
  var ADVIDS = ['r72Goal', 'r72Infl', 'r72Fee', 'r72Age', 'r72Until', 'r72B', 'r72C'];
  var COMPN = { year: 'once a year', month: 'every month', day: 'every day', cont: 'continuously' };
  var SE = CalcThis.salaryEngine, NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function decOf(c) { try { return Math.min(2, new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits); } catch (e) { return 2; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  /* compact figure with the currency symbol on the same side and spacing as every other amount */
  function withSym(s) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: s }]; }, format: function () { return s; } }, st.cur, 0); }
  function money(x) {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return 'over ' + withSym('999T');
    var d = Math.abs(x) >= 1e6 || Math.abs(x - Math.round(x)) < 0.005 ? 0 : st.dec || (Math.abs(x) < 1000 ? 2 : 0), k = st.cur + d; /* yen and the like: a 1.80 amount must not read as 2 */
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
    return CalcThis.fmtMoney(NF[k], st.cur, x);
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function n2(x) {
    if (!isFinite(x)) return '—';
    if (Math.abs(x) >= 1e15) return 'over 999 trillion';
    var s = x.toLocaleString('en-US', { maximumFractionDigits: Math.abs(x) >= 1e6 ? 0 : (x !== 0 && Math.abs(x) < 0.01 ? 6 : 2) });
    return s.replace('-', '−');
  }
  function pct(x) { return n2(x) + '%'; }
  function cv() { return st.unit; }
  function per(t) { var u = cv(); return n2(t) + ' ' + u + (n2(t) === '1' ? '' : 's'); }
  function long(t) {
    if (!isFinite(t) || t > 1e6) return '';
    if (cv() !== 'year') return cv() === 'month' && t >= 12 ? 'about ' + per2(t / 12, 'year') : '';
    var m = Math.round(t * 12), y = Math.floor(m / 12), mm = m - y * 12;
    if (t < 1 / 12) return 'about ' + per2(Math.round(t * 365), 'day');
    if (!mm && y) return '';
    return 'about ' + (y ? per2(y, 'year') : '') + (y && mm ? ' ' : '') + (mm ? per2(mm, 'month') : '');
  }
  function per2(v, u) { return n2(v) + ' ' + u + (n2(v) === '1' ? '' : 's'); }
  function adj() { return cv() === 'year' ? 'yearly' : cv() === 'month' ? 'monthly' : 'daily'; }
  function comp() { return cv() === 'year' && st.find !== 'halve' ? ($('r72Comp').value || 'year') : 'year'; }
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[,\s]/g, '').replace(/^−/, '-').replace(/^[$€£¥]/, '');
    if (o.pc) t = t.replace(/%$/, '');
    if (o.x) t = t.replace(/[x×]$/i, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0 && !o.neg) return { msg: o.name + ' cannot be negative.' };
    if (o.min !== undefined && !(v > o.min)) return { msg: o.name + ' must be above ' + n2(o.min) + '.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + n2(o.max) + '.' };
    return { v: v };
  }
  var SPEC = {
    r72Rate: { name: 'The rate', ex: '8', pc: true, neg: true, max: 1000 },
    r72Years: { name: 'The time', ex: '10', min: 0, max: 1000 },
    r72Mult: { name: 'The number of times', ex: '2', x: true, min: 1, max: 1000000 },
    r72Amt: { name: 'The starting amount', ex: '10000', max: 1e12 },
    r72Goal: { name: 'The target amount', ex: '50000', max: 1e15 },
    r72Infl: { name: 'Inflation', ex: '3', pc: true, max: 100 },
    r72Fee: { name: 'The fee', ex: '1', pc: true, max: 100 },
    r72Age: { name: 'Your age', ex: '30', max: 120 },
    r72Until: { name: 'The target age', ex: '65', max: 120 },
    r72B: { name: 'Rate B', ex: '6', pc: true, min: 0, max: 1000 },
    r72C: { name: 'Rate C', ex: '10', pc: true, min: 0, max: 1000 }
  };

  /* ---------- read every box ---------- */
  function readAll() {
    var f = st.find, o = { f: f, r: {}, empty: null, req: null, soft: null, comp: comp() };
    Object.keys(SPEC).forEach(function (id) { o.r[id] = read(id, SPEC[id]); });
    var r = o.r;
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg + ' It is left out for now.', at: at }; }
    ['r72Mult', 'r72Amt'].forEach(function (id) { if (r[id].msg) soft(r[id].msg, id); });
    ADVIDS.forEach(function (id) { if (r[id].msg) soft(r[id].msg, id); });
    o.amt = r.r72Amt.v > 0 ? r.r72Amt.v : null;
    var m = r.r72Mult.v !== undefined ? r.r72Mult.v : 2;
    o.fromGoal = false;
    if (r.r72Goal.v !== undefined && f !== 'halve') {
      if (o.amt && r.r72Goal.v > o.amt) {
        if (r.r72Goal.v / o.amt > 1000000) soft('The target amount is more than 1,000,000 times the starting amount.', 'r72Goal');
        else { m = r.r72Goal.v / o.amt; o.fromGoal = true; }
      } else if (o.amt) soft('The target amount must be above the starting amount.', 'r72Goal');
    }
    o.m = m; o.L = Math.log(m) / Math.LN2;
    var main = f === 'rate' ? 'r72Years' : 'r72Rate', q = r[main];
    var what = f === 'rate' ? 'the number of ' + cv() + 's' : f === 'halve' ? 'the inflation rate' : 'the growth rate';
    if (q.msg) { o.empty = 'Fix ' + what + ' to see the result.'; o.req = { msg: q.msg, at: main }; }
    else if (q.partial) { o.empty = 'Finish typing ' + what + '.'; o.req = { msg: 'Finish the number.', at: main }; }
    else if (q.e) o.empty = 'Type ' + what + ' to see the result.';
    else if (f === 'rate') {
      o.t = q.v; o.rate = E.exactRate(o.t, o.m, o.comp); o.ruleAns = E.ruleRate(72, o.t, o.m);
      if (!isFinite(o.rate) || o.rate > 1e9) o.empty = 'That time is too short: the rate needed is too large to show.';
    } else {
      o.rate = q.v;
      if (o.rate === 0) { o.empty = 'At 0% nothing ever ' + (f === 'halve' ? 'loses value.' : 'grows, so it never gets there.'); o.req = { msg: 'Type a rate above zero.', at: main }; }
      else if (o.rate < 0) {
        var h = o.rate > -100 ? Math.log(0.5) / Math.log(1 + E.eff(o.rate, o.comp)) : null;
        o.req = { msg: 'Type a rate above zero.', at: main };
        o.empty = f === 'halve' ? 'With falling prices money gains value. Type an inflation rate above zero.' : h !== null ? 'A negative rate never grows. At ' + pct(o.rate) + ' a ' + cv() + ' the value halves in ' + per(h) + '.' : 'A rate of −100% or less loses everything at once.';
      } else {
        o.t = E.exactTime(o.rate, o.m, o.comp); o.ruleAns = E.ruleTime(72, o.rate, o.m);
        if (!(o.t > 0) || !isFinite(o.t) || o.t > 1e9) o.empty = 'That rate is too small: it would take more than a billion ' + cv() + 's.';
      }
    }
    return o;
  }

  /* ---------- pictures ---------- */
  function txt(x, y, s, anchor, extra) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="14" fill="#6B5F52"' + (extra || '') + '>' + s + '</text>'; }
  function line(a, b, c, d, col, w, extra) { return '<line x1="' + a.toFixed(1) + '" y1="' + b.toFixed(1) + '" x2="' + c.toFixed(1) + '" y2="' + d.toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
  function poly(p, col, w, extra) { return '<polyline fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" points="' + p.map(function (z) { return z[0].toFixed(1) + ',' + z[1].toFixed(1); }).join(' ') + '"' + (extra || '') + '/>'; }
  function key(items) { return '<div class="r72-key">' + items.map(function (i) { return '<span><b class="r72-sw ' + i[0] + '"></b>' + i[1] + '</span>'; }).join('') + '</div>'; }
  function short(x) { var a = Math.abs(x); if (a >= 1e12) return n2(x / 1e12) + 'T'; if (a >= 1e9) return n2(x / 1e9) + 'B'; if (a >= 1e6) return n2(x / 1e6) + 'M'; if (a >= 1e4) return n2(Math.round(x / 1e3)) + 'K'; return n2(x); }

  function stairSteps(o) { return Math.min(6, Math.max(4, Math.ceil(o.L - 1e-9))); }
  function drawStair(o, T2) {
    var halve = o.f === 'halve', n = stairSteps(o), W = 340, Ht = 250, L = 46, R = 14, Tp = 22, B = 34, pw = W - L - R, ph = Ht - Tp - B, i;
    var top = halve ? 1 : Math.pow(2, n);
    function X(k) { return L + k / n * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    var s = '<svg class="r72-svg" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Value after each ' + (halve ? 'halving' : 'doubling') + '">';
    [0, 0.5, 1].forEach(function (fr) { s += line(L, Y(top * fr), W - R, Y(top * fr), '#E5DCCB', 1) + txt(L - 6, Y(top * fr) + 5, halve ? (fr === 0 ? '0' : fr === 1 ? 'All' : 'Half') : (fr === 0 ? '0' : n2(top * fr) + '×'), 'end'); });
    var pts = [];
    for (i = 0; i <= n * 12; i++) { var k = i / 12; pts.push([X(k), Y(Math.pow(halve ? 0.5 : 2, k))]); }
    s += '<polygon fill="#F3E7CC" points="' + pts.concat([[X(n), Y(0)], [X(0), Y(0)]]).map(function (z) { return z[0].toFixed(1) + ',' + z[1].toFixed(1); }).join(' ') + '"/>' + poly(pts, '#B5761F', 3);
    for (i = 1; i <= n; i++) {
      var v = Math.pow(halve ? 0.5 : 2, i);
      s += '<circle class="r72-dot" cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4.5" fill="#37503F" stroke="#fff" stroke-width="1.5"/>';
      if (halve ? i <= 2 : i >= n - 2) s += txt(halve ? X(i) + 6 : X(i) - (i === n ? 0 : 4), Y(v) - 8, halve ? '1/' + Math.pow(2, i) : n2(v) + '×', halve ? 'start' : i === n ? 'end' : 'middle');
    }
    s += txt(L, Ht - 10, 'Now') + txt(X(n / 2), Ht - 10, short(T2 * n / 2), 'middle') + txt(W - R, Ht - 10, short(T2 * n) + ' ' + cv() + 's', 'end');
    var goal = !halve && o.m <= top && o.m > 1 && Math.abs(o.m - 2) > 1e-9;
    if (goal) { var tk = o.L; s += line(X(tk), Y(o.m), X(tk), Y(0), '#8F5C13', 2, ' stroke-dasharray="4 4"') + '<circle class="r72-goal" cx="' + X(tk).toFixed(1) + '" cy="' + Y(o.m).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="2"/>'; }
    s += '</svg>' + key([['r72-curve', halve ? 'What the money still buys' : 'Your money'], ['r72-dk', 'Each ' + (halve ? 'halving' : 'doubling')]].concat(goal ? [['r72-goalk', 'Your goal, ' + n2(o.m) + '×']] : []));
    $('r72Stair').innerHTML = s;
  }

  function room(min, labels) { return Math.max(min, Math.max.apply(null, labels.map(function (s) { return String(s).length; })) * 9 + 8); }
  /* a table whose figures would break in the middle is shown one figure per line instead */
  function fit(t) {
    t.classList.remove('r72-stack');
    var heads = [].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent; });
    var cells = [].slice.call(t.querySelectorAll('tbody td'));
    cells.forEach(function (td) { td.setAttribute('data-h', heads[td.cellIndex] || ''); });
    if (cells.some(function (td) { var rg = document.createRange(); rg.selectNodeContents(td); return rg.getClientRects().length > 1; })) t.classList.add('r72-stack');
  }

  function drawCurve(o) {
    var r0 = o.rate, rmax = Math.max(20, Math.min(1000, Math.ceil(r0 * 1.3 / 5) * 5)), rmin = Math.max(1, rmax / 20);
    var W = 340, Ht = 230, L = 46, R = 14, Tp = 12, B = 46, pw = W - L - R, ph = Ht - Tp - B, i, ex = [], ru = [];
    var yTop = Math.max(E.exactTime(rmin, o.m, o.comp), E.ruleTime(72, rmin, o.m), r0 < rmin ? o.t : 0) * 1.05;
    L = room(L, [0, 0.5, 1].map(function (fr) { return short(Math.round(yTop / 1.05 * fr * 10) / 10); })); pw = W - L - R;
    function X(r) { return L + (r - 0) / rmax * pw; }
    function Y(t) { return Tp + ph - Math.min(t, yTop) / yTop * ph; }
    for (i = 0; i <= 80; i++) { var r = rmin + (rmax - rmin) * i / 80; ex.push([X(r), Y(E.exactTime(r, o.m, o.comp))]); ru.push([X(r), Y(E.ruleTime(72, r, o.m))]); }
    var s = '<svg class="r72-svg" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Time needed at different rates">';
    [0, 0.5, 1].forEach(function (fr) { var v = yTop / 1.05 * fr; s += line(L, Y(v), W - R, Y(v), '#E5DCCB', 1) + txt(L - 6, Y(v) + 5, short(Math.round(v * 10) / 10), 'end'); });
    s += poly(ex, '#B5761F', 3) + poly(ru, '#37503F', 2, ' stroke-dasharray="6 4"');
    var mr = Math.max(0, Math.min(rmax, r0));
    s += line(X(mr), Tp, X(mr), Tp + ph, '#8F5C13', 1.5, ' stroke-dasharray="3 3"') + '<circle class="r72-you" cx="' + X(mr).toFixed(1) + '" cy="' + Y(o.t).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="2"/>';
    [0, rmax / 2, rmax].forEach(function (v, k) { s += txt(X(v), Ht - 26, n2(v) + '%', k === 0 ? 'start' : k === 2 ? 'end' : 'middle'); });
    s += txt(L + pw / 2, Ht - 7, 'Rate a ' + cv(), 'middle') + '</svg>' + key([['r72-curve', 'Exact time'], ['r72-rule', 'Rule of 72']]);
    $('r72Curve').innerHTML = s;
  }

  function drawErr(o) {
    var r0 = o.rate, rmax = Math.max(20, Math.min(1000, Math.ceil(r0 * 1.3 / 5) * 5)), rmin = Math.min(1, r0);
    var W = 340, Ht = 230, L = 52, R = 14, Tp = 12, B = 46, pw = W - L - R, ph = Ht - Tp - B, i;
    function err(k, r) { return (E.ruleTime(k, r, 2) / E.exactTime(r, 2, o.comp) - 1) * 100; }
    var lo = 0, hi = 0, ks = [[72, '#B5761F', ''], [70, '#37503F', ' stroke-dasharray="6 4"'], [69.3, '#6B5F52', ' stroke-dasharray="2 4"']];
    ks.forEach(function (k) { [rmin, rmax, r0].forEach(function (r) { var v = err(k[0], r); lo = Math.min(lo, v); hi = Math.max(hi, v); }); });
    var pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    L = room(L, ['0%', n2(Math.round((hi - pad) * 10) / 10) + '%', n2(Math.round((lo + pad) * 10) / 10) + '%']); pw = W - L - R;
    function X(r) { return L + r / rmax * pw; }
    function Y(v) { return Tp + (hi - v) / (hi - lo) * ph; }
    var s = '<svg class="r72-svg" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="How far off each rule is at different rates">';
    var t1 = Math.round((hi - pad) * 10) / 10, t2 = Math.round((lo + pad) * 10) / 10;
    s += line(L, Y(0), W - R, Y(0), '#8F5C13', 1) + txt(L - 6, Y(0) + 5, '0%', 'end');
    if (Y(0) - Y(t1) > 18) s += line(L, Y(t1), W - R, Y(t1), '#E5DCCB', 1) + txt(L - 6, Y(t1) + 5, n2(t1) + '%', 'end');
    if (Y(t2) - Y(0) > 18) s += line(L, Y(t2), W - R, Y(t2), '#E5DCCB', 1) + txt(L - 6, Y(t2) + 5, n2(t2) + '%', 'end');
    ks.forEach(function (k) { var p = []; for (i = 0; i <= 80; i++) { var r = rmin + (rmax - rmin) * i / 80; p.push([X(r), Y(err(k[0], r))]); } s += poly(p, k[1], 2.5, k[2]); });
    var mr = Math.min(rmax, r0);
    s += line(X(mr), Tp, X(mr), Tp + ph, '#8F5C13', 1.5, ' stroke-dasharray="3 3"') + '<circle class="r72-you" cx="' + X(mr).toFixed(1) + '" cy="' + Y(err(72, r0)).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="2"/>';
    [0, rmax / 2, rmax].forEach(function (v, k) { s += txt(X(v), Ht - 26, n2(v) + '%', k === 0 ? 'start' : k === 2 ? 'end' : 'middle'); });
    s += txt(L + pw / 2, Ht - 7, 'Rate a ' + cv(), 'middle') + '</svg>' + key([['r72-curve', 'Rule of 72'], ['r72-rule', 'Rule of 70'], ['r72-dot3', 'Rule of 69.3']]);
    $('r72Err').innerHTML = s;
  }

  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function bars(id, rows) {
    var mx = 0; rows.forEach(function (r) { mx = Math.max(mx, r.v); });
    $(id).innerHTML = rows.map(function (r) { return '<div class="r72-row' + (r.on ? ' r72-on' : '') + '"><span class="r72-rl">' + esc(r.lab) + '</span><span class="r72-track"><i style="width:' + (mx > 0 ? r.v / mx * 100 : 0).toFixed(2) + '%"></i></span><b>' + esc(r.txt) + '</b></div>'; }).join('');
  }

  /* ---------- notes under every field ---------- */
  function notes(o) {
    var r = o.r, ok = !o.empty, f = o.f, u = cv();
    setNote('r72FindNote', f === 'time' ? 'Type a growth rate to see how long it takes.' : f === 'rate' ? 'Type a time to see the growth rate you need.' : 'Type an inflation rate to see when money buys half.');
    setNote('r72RateNote', r.r72Rate.v !== undefined ? (r.r72Rate.v > 0 ? (f === 'halve' ? 'Prices rise ' + pct(r.r72Rate.v) + ' a ' + u + '.' : pct(r.r72Rate.v) + ' a ' + u + (o.comp === 'year' ? ', added ' + (u === 'year' ? 'once a year.' : 'once a ' + u + '.') : ', compounded ' + COMPN[o.comp] + '.')) : r.r72Rate.v < 0 ? 'A negative rate shrinks the value.' : 'At 0% nothing changes.') : (f === 'halve' ? 'Yearly price rises, such as 3.' : 'The return for each ' + u + ', such as 8.'));
    setNote('r72YearsNote', r.r72Years.v !== undefined ? 'You have ' + per(r.r72Years.v) + ' to get there.' : 'How many ' + u + 's you have, such as 10.');
    setNote('r72MultNote', o.fromGoal ? 'Your target amount sets this to ' + n2(o.m) + ' times, so ' + (r.r72Mult.v !== undefined ? 'your ' + n2(r.r72Mult.v) + ' here is not used.' : 'this box is not used.') : r.r72Mult.v !== undefined ? (f === 'halve' ? 'Prices rise ' + n2(r.r72Mult.v) + ' times, so money buys 1/' + n2(r.r72Mult.v) + ' as much.' : 'The money grows to ' + n2(r.r72Mult.v) + ' times what you start with.') : f === 'halve' ? 'Empty means 2: prices double, so money buys half.' : 'Empty means 2 (doubling). Type 3 to triple, 10 for ten times.');
    setNote('r72AmtNote', r.r72Amt.v !== undefined ? (r.r72Amt.v === 0 ? 'Type an amount above zero to see it in money.' : !ok ? 'Type the rest above to see this amount.' : f === 'halve' ? money(r.r72Amt.v) + ' will buy what ' + money(r.r72Amt.v / o.m) + ' buys today.' : money(r.r72Amt.v) + ' becomes ' + money(r.r72Amt.v * o.m) + '.') : 'Optional. Shows the result in money, such as 10,000.');
    setNote('r72GoalNote', $('r72Goal').value.trim() ? (r.r72Goal.v === undefined ? '' : f === 'halve' ? 'A target is not used for inflation.' : !o.amt ? 'Type the starting amount first.' : o.fromGoal ? 'That is ' + n2(o.m) + ' times your starting amount.' : r.r72Goal.v <= o.amt ? 'Not above your starting amount, so it is not used.' : 'Too far above the starting amount to use.') : 'Optional. An amount to reach from your starting amount.');
    setNote('r72UnitNote', 'The rate, the time and the answer are all counted in ' + u + 's.');
    setNote('r72CompNote', f === 'halve' ? 'Inflation is counted once a period, so this is not used.' : u !== 'year' ? 'With a ' + adj() + ' rate, growth is added once a ' + u + '.' : 'Interest is added ' + COMPN[o.comp] + '.');
    ['r72Infl', 'r72Fee'].forEach(function (id) {
      var name = id === 'r72Infl' ? 'Optional. Inflation each ' + u + ': shows the growth in today’s money.' : 'Optional. A fee each ' + u + ', taken off the growth.';
      setNote(id + 'Note', $(id).value.trim() ? (r[id].v === undefined ? '' : f === 'halve' ? 'Not used here: the rate above is already inflation.' : !ok ? 'Type the rest above to see its effect.' : r[id].v === 0 ? 'Zero changes nothing.' : 'See “After fees and inflation” below.') : name);
    });
    var a = r.r72Age.v, b = r.r72Until.v, both = a !== undefined && b !== undefined && b > a;
    var agen = f === 'halve' ? 'Not used for inflation.' : u !== 'year' ? 'Ages work with a yearly rate. Set “The rate is per” to Year.' : a === undefined ? 'Type your age too.' : b === undefined ? 'Type the target age too.' : b <= a ? 'The target age must be above your age.' : !ok ? 'Type the rest above to see the doublings.' : 'See “Doublings before your target age” below.';
    setNote('r72AgeNote', $('r72Age').value.trim() ? (a === undefined ? '' : agen) : 'Optional. With a target age: how many doublings fit.');
    setNote('r72UntilNote', $('r72Until').value.trim() ? (b === undefined ? '' : agen) : 'Optional. Such as 65.');
    ['B', 'C'].forEach(function (k) {
      var v = r['r72' + k];
      setNote('r72' + k + 'Note', $('r72' + k).value.trim() ? (v.v === undefined ? '' : !ok ? 'Type the rest above to compare.' : 'Ranked under “Compare rates”.') : 'Optional. Another rate to compare, such as ' + (k === 'B' ? '6' : '10') + '.');
    });
  }

  /* ---------- result ---------- */
  function render() {
    var o = readAll(), f = o.f, u = cv();
    show('r72RateF', f !== 'rate'); show('r72YearsF', f === 'rate'); show('r72GoalF', f !== 'halve');
    $('r72RateLab').textContent = f === 'halve' ? 'Inflation each ' + u : 'Growth rate each ' + u;
    $('r72YearsLab').textContent = 'Number of ' + u + 's';
    $('r72MultLab').textContent = f === 'halve' ? 'How many times prices rise' : 'How many times to grow';
    var mw = o.m === 2 ? 'double' : o.m === 3 ? 'triple' : 'grow ' + n2(o.m) + '×';
    var lab = f === 'time' ? 'Time to ' + mw : f === 'rate' ? 'Rate needed to ' + mw : o.m === 2 ? 'Money buys half after' : 'Money buys 1/' + n2(o.m) + ' after';
    if (o.empty) {
      $('r72Lab').textContent = lab; $('r72Big').textContent = '—'; $('r72Big').parentNode.classList.remove('cc-long'); $('r72Sub').textContent = o.empty; $('r72Body').style.display = 'none';
      $('r72MLab').textContent = lab; $('r72MVal').textContent = '—';
      var hh = o.req || o.soft; if (hh) setHint(hh.msg, hh.at); else setHint('');
      notes(o); return;
    }
    var big = f === 'rate' ? pct(o.ruleAns) : per(o.ruleAns);
    var exact = f === 'rate' ? pct(o.rate) + ' a ' + u : per(o.t) + (long(o.t) && cv() === 'year' && o.t < 1000 ? ' (' + long(o.t) + ')' : '');
    $('r72Lab').textContent = lab; $('r72Big').textContent = big; $('r72Big').parentNode.classList.toggle('cc-long', big.length > 13);
    $('r72Sub').textContent = 'Rule of 72' + (o.m === 2 ? '' : ', scaled') + '. Exact: ' + exact;
    $('r72Body').style.display = ''; $('r72MLab').textContent = lab; $('r72MVal').textContent = big;
    if (o.soft) setHint(o.soft.msg, o.soft.at); else setHint('');
    var num = f === 'rate' ? o.t : o.rate;
    var short72 = (o.m === 2 ? '72 ÷ ' + n2(num) : '72 × ' + n2(o.L) + ' doublings ÷ ' + n2(num)) + ' = ' + (f === 'rate' ? pct(o.ruleAns) : per(o.ruleAns));
    var diff = f === 'rate' ? o.ruleAns - o.rate : o.ruleAns - o.t;
    var off = Math.abs(diff / (f === 'rate' ? o.rate : o.t)) * 100;
    var tip = short72 + '. ' + (off < 0.005 ? 'That matches the exact figure.' : 'That is ' + pct(off) + (diff > 0 ? ' above' : ' below') + ' the exact figure.');
    if (o.amt) tip += f === 'halve' ? ' Then ' + money(o.amt) + ' buys what ' + money(o.amt / o.m) + ' buys today.' : ' ' + money(o.amt) + ' becomes ' + money(o.amt * o.m) + '.';
    $('r72Tip').textContent = tip;

    /* the rules side by side */
    var ks = [72, 70, 69.3], rows = [], cls = [], ex = f === 'rate' ? o.rate : o.t;
    function val(k) { return f === 'rate' ? E.ruleRate(k, o.t, o.m) : E.ruleTime(k, o.rate, o.m); }
    function show1(v) { return f === 'rate' ? pct(v) : per(v); }
    function offTxt(v) { var d = (v / ex - 1) * 100; return Math.abs(d) < 0.005 ? '0%' : (d > 0 ? '+' : '−') + pct(Math.abs(d)); }
    var best = 0; ks.forEach(function (k, i) { if (Math.abs(val(k) - ex) < Math.abs(val(ks[best]) - ex)) best = i; });
    ks.forEach(function (k, i) { rows.push(['Rule of ' + k, show1(val(k)), offTxt(val(k))]); cls.push(i === best ? 'r72-best' : ''); });
    if (o.m === 3 && f !== 'halve') { var v115 = f === 'rate' ? 115 / o.t : 115 / o.rate; rows.push(['Rule of 115', show1(v115), offTxt(v115)]); cls.push(''); }
    rows.push(['Exact', show1(ex), '—']); cls.push('r72-exact');
    tbl('r72RulesT', ['Method', 'Answer', 'Off by'], rows, cls);
    var rEx = f === 'rate' ? o.rate : o.rate, k1 = E.bestK(rEx, o.comp);
    setNote('r72RulesKey', 'Closest of the three here: rule of ' + ks[best] + '. The number that would be exact at ' + pct(rEx) + ' is ' + n2(k1) + ': ' + n2(k1) + ' ÷ ' + n2(rEx) + ' = ' + per(E.exactTime(rEx, 2, o.comp)) + ' to double.');

    /* milestones */
    var T2 = E.exactTime(o.rate, 2, o.comp), halve = f === 'halve', n = stairSteps(o), mr = [], i;
    drawStair(o, T2);
    for (i = 1; i <= n; i++) {
      var fac = Math.pow(2, i);
      var row = [halve ? '1/' + fac : fac + '×', per(T2 * i)];
      if (o.amt) row.push(money(halve ? o.amt / fac : o.amt * fac));
      mr.push(row);
    }
    $('r72StairH').textContent = halve ? 'What money still buys, halving by halving' : 'Doubling after doubling';
    tbl('r72MileT', [halve ? 'Buys' : 'Grown to', 'After'].concat(o.amt ? [halve ? 'In today’s money' : 'Amount'] : []), mr);

    /* other rates */
    drawCurve(o); drawErr(o);
    $('r72CurveH').textContent = 'The shortcut against the exact time, in ' + u + 's';
    var list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
    var mine = Math.round(o.rate * 100) / 100;
    if (list.indexOf(mine) < 0) { list.push(mine); list.sort(function (a, b) { return a - b; }); }
    tbl('r72RateT', ['Rate', 'Exact', 'Rule 72', 'Rule 69.3'], list.map(function (r) { var rr = r === mine ? o.rate : r; return [pct(r), n2(E.exactTime(rr, o.m, o.comp)), n2(E.ruleTime(72, rr, o.m)), n2(E.ruleTime(69.3, rr, o.m))]; }), list.map(function (r) { return r === mine ? 'r72-best' : ''; }));
    $('r72RateH').textContent = 'Time to ' + (halve ? (o.m === 2 ? 'halve' : 'fall to 1/' + n2(o.m)) : mw) + ' at other rates, in ' + u + 's';

    /* fees and inflation */
    var fee = o.r.r72Fee.v || 0, infl = o.r.r72Infl.v || 0, hasFI = !halve && (fee > 0 || infl > 0);
    show('r72RealWrap', hasFI);
    if (hasFI) {
      var e0 = E.eff(o.rate, o.comp), re = E.real(e0, fee, infl), rp = re * 100, rr2 = [];
      rr2.push(['Growth a ' + u + ' before', pct(e0 * 100)]);
      if (fee > 0) rr2.push(['Fee a ' + u, '−' + pct(fee)]);
      if (infl > 0) rr2.push(['Inflation a ' + u, pct(infl)]);
      rr2.push([infl > 0 ? 'Real growth a ' + u : 'Growth a ' + u + ' after the fee', pct(rp)]);
      if (re > 0) {
        var tr = Math.log(o.m) / Math.log(1 + re);
        rr2.push(['Exact time to ' + mw, per(tr)]); rr2.push(['Rule of 72 estimate', per(E.ruleTime(72, rp, o.m))]);
        setNote('r72RealKey', (infl > 0 ? 'In buying power it takes ' : 'After the fee it takes ') + per(tr) + ' instead of ' + per(o.t) + '.');
      } else setNote('r72RealKey', 'What is left is ' + pct(rp) + ' a ' + u + ', so it never gets to ' + n2(o.m) + ' times' + (infl > 0 ? ' in buying power.' : '.'));
      tbl('r72RealT', null, rr2);
    }

    /* by age */
    var a = o.r.r72Age.v, b = o.r.r72Until.v, hasAge = !halve && u === 'year' && a !== undefined && b !== undefined && b > a;
    show('r72AgeWrap', hasAge);
    if (hasAge) {
      var yrs = b - a, mult = Math.pow(1 + E.eff(o.rate, o.comp), yrs), ar = [], k = 1;
      while (k <= 12 && T2 * k <= yrs) { ar.push([Math.pow(2, k) + '×', n2(a + T2 * k)].concat(o.amt ? [money(o.amt * Math.pow(2, k))] : [])); k++; }
      var nd = yrs / T2;
      $('r72AgeT1').textContent = 'From age ' + n2(a) + ' to ' + n2(b) + ' is ' + per(yrs) + ': ' + n2(nd) + ' doublings at ' + pct(o.rate) + ', so money grows ' + (isFinite(mult) && mult < 1e12 ? n2(mult) + ' times' : 'more than 1,000,000,000,000 times') + (o.amt ? ', to ' + money(o.amt * mult) : '') + '.';
      show('r72AgeT', ar.length > 0);
      tbl('r72AgeT', ['Grown to', 'At age'].concat(o.amt ? ['Amount'] : []), ar);
      fit($('r72AgeT'));
    }

    /* compare */
    var cmp = [{ v: o.t, lab: 'You: ' + pct(o.rate), txt: per(o.t), on: true }], any = false;
    ['B', 'C'].forEach(function (k) {
      var q = o.r['r72' + k];
      if (q.v > 0) { var t = E.exactTime(q.v, o.m, o.comp); if (isFinite(t)) { cmp.push({ v: t, lab: 'Rate ' + k + ': ' + pct(q.v), txt: per(t) }); any = true; } }
    });
    show('r72CmpWrap', any);
    if (any) { cmp.sort(function (x, y) { return x.v - y.v; }); bars('r72Cmp', cmp); setNote('r72CmpKey', 'Exact times, quickest first. The quickest is ' + cmp[0].lab.replace(/^You: /, 'your ').replace(/^Rate ([BC]): /, 'rate $1, ') + ', at ' + cmp[0].txt + '.'); }

    $('r72CopyTxt').textContent = lab + ': ' + short72 + ' (exact ' + (f === 'rate' ? pct(o.rate) : per(o.t)) + '). calcthis.co/rule-of-72-calculator/';
    var how = [];
    if (f === 'rate') how = ['Rule of 72: ' + short72 + '.', 'Exact: ' + n2(o.m) + ' to the power 1 ÷ ' + n2(o.t) + ', minus 1' + (o.comp === 'year' ? '' : ', converted to a rate compounded ' + COMPN[o.comp]) + ' = ' + pct(o.rate) + ' a ' + u + '.'];
    else how = ['Rule of 72: ' + short72 + '.', 'Exact: ln(' + n2(o.m) + ') ÷ ln(1 + ' + pct(E.eff(o.rate, o.comp) * 100) + ') = ' + per(o.t) + '.'].concat(o.comp === 'year' ? [] : ['Compounded ' + COMPN[o.comp] + ', ' + pct(o.rate) + ' grows ' + pct(E.eff(o.rate, o.comp) * 100) + ' a year.']);
    $('r72How').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    notes(o);
  }

  /* ---------- controls ---------- */
  function segSet(id, key2, v) { st[key2] = v; [].forEach.call($(id).children, function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  [['r72Find', 'find'], ['r72Unit', 'unit']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); });
  });
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('r72Cur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('r72Cur'));
    $('r72Cur').querySelector('.csel-val').textContent = 'USD';
  })();
  CalcThis.initCsel($('r72Comp'));
  $('r72Comp').addEventListener('change', render);
  $('r72Cur').addEventListener('change', function () { st.cur = $('r72Cur').value || 'USD'; st.dec = decOf(st.cur); $('r72Cur').querySelector('.csel-val').textContent = st.cur; render(); });
  $('r72Rate').closest('.card').addEventListener('input', function (ev) { if (!ev.target.closest('.csel')) render(); });
  function setComp(v) { var b = document.querySelector('#r72Comp .csel-opt[data-value="' + v + '"]'); if (b && $('r72Comp').value !== v) b.click(); }
  function resetAdv() { ADVIDS.forEach(function (id) { $(id).value = ''; }); segSet('r72Unit', 'unit', 'year'); setComp('year'); }
  [].forEach.call(document.querySelectorAll('.r72-ex [data-ex]'), function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-ex').split(':');
      segSet('r72Find', 'find', p[0]); segSet('r72Unit', 'unit', 'year'); $('r72Mult').value = ''; $('r72Goal').value = '';
      $(p[0] === 'rate' ? 'r72Years' : 'r72Rate').value = p[1]; render();
    });
  });
  $('r72Clear').addEventListener('click', function () { ['r72Rate', 'r72Years', 'r72Mult', 'r72Amt'].forEach(function (id) { $(id).value = ''; }); segSet('r72Find', 'find', 'time'); resetAdv(); render(); });
  $('r72AdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('r72AdvBtn').classList.toggle('open', st.adv); $('r72AdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('r72AdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
/* R72:END */
