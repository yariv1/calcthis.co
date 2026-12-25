/* RAISE:BEGIN */
/* RAISE-ENGINE:START */
CalcThis.rzEngine = (function () {
  var PERS = [['hour', 'Hour'], ['day', 'Day'], ['week', 'Week'], ['biweek', '2 weeks'], ['semimonth', 'Half month'], ['month', 'Month'], ['year', 'Year']];
  /* how many of this period are in a year */
  function factor(per, hpw, dpw, wpy) { return per === 'hour' ? hpw * wpy : per === 'day' ? dpw * wpy : per === 'week' ? wpy : per === 'biweek' ? wpy / 2 : per === 'semimonth' ? 24 : per === 'month' ? 12 : 1; }
  /* yearly pay in each year: year 1 is the new pay, later years take the list in order, the last one repeating */
  function project(first, later, n) { var out = [first], i; for (i = 1; i < n; i++) out.push(out[i - 1] * (1 + later[Math.min(i - 1, later.length - 1)] / 100)); return out; }
  /* yearly pay needed so that net(gross) reaches the target */
  function grossFor(net, target) {
    var lo = 0, hi = 1000, i;
    while (net(hi) < target && hi < 1e10) hi *= 4;
    if (net(hi) < target) return null;
    for (i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (net(mid) < target) lo = mid; else hi = mid; }
    return hi;
  }
  return { PERS: PERS, factor: factor, project: project, grossFor: grossFor };
})();
/* RAISE-ENGINE:END */

CalcThis.initRaiseCalc = function () {
  var E = CalcThis.rzEngine, SE = CalcThis.salaryEngine, PE = CalcThis.payEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('rzPay')) return;
  var st = { find: 'new', type: 'pct', status: 'single', adv: false, cur: 'USD', dec: 2 };
  var H = $('rzHint');
  var ADVIDS = ['rzDpw', 'rzInfl', 'rzYears', 'rzLater', 'rzB', 'rzBLater', 'rzBonus', 'rzTarget'];
  var PNAME = { hour: 'an hour', day: 'a day', week: 'a week', biweek: 'every 2 weeks', semimonth: 'every half month', month: 'a month', year: 'a year' };
  var NPAY = { week: 52, biweek: 26, semimonth: 24, month: 12 };
  var ST = [{ v: '', label: 'Federal taxes only', s: 'federal taxes only no state' }];
  Object.keys(PE.STATES).filter(function (k) { var s = PE.STATES[k]; return s.method && s.method !== 'pending'; }).sort(function (a, b) { return PE.STATES[a].name < PE.STATES[b].name ? -1 : 1; })
    .forEach(function (k) { ST.push({ v: k, label: PE.STATES[k].name, s: (PE.STATES[k].name + ' ' + k).toLowerCase() }); });
  var NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function decOf(c) { try { return Math.min(2, new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits); } catch (e) { return 2; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  /* compact figure with the currency symbol on the same side and spacing as every other amount */
  function withSym(s) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: s }]; }, format: function () { return s; } }, st.cur, 0); }
  function money(x) {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return 'over ' + withSym('999T');
    if (Math.abs(x) < 0.005) x = 0;
    var d = Math.abs(x) >= 1e5 || Math.abs(x - Math.round(x)) < 0.005 ? 0 : st.dec || (Math.abs(x) < 1000 ? 2 : 0), k = st.cur + d; /* yen and the like: a 1.80 amount must not read as 2 */
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
    return (x < 0 ? '−' : '') + CalcThis.fmtMoney(NF[k], st.cur, Math.abs(x));
  }
  function diff(x) { return (x > 0.004 ? '+' : '') + money(x); }
  function n2(x) {
    if (!isFinite(x)) return '—';
    if (Math.abs(x) >= 1e15) return 'over 999 trillion';
    if (Math.abs(x) < 0.005) x = 0;
    return x.toLocaleString('en-US', { maximumFractionDigits: 2 }).replace('-', '−');
  }
  function pct(x) { return n2(x) + '%'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) {
      var el = $(at), f = el ? (el.closest('.fld') || el) : null;
      if (f && f.parentNode && f.parentNode.classList.contains('two')) f = f.parentNode;
      if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling);
    }
  }

  function typeahead(hidId, inId, listId, opts, label, onPick, none) {
    var el = $(hidId), input = $(inId), box = $(listId), val = '', hits = [], act = -1;
    Object.defineProperty(el, 'value', { configurable: true, get: function () { return val; }, set: function (v) { val = v || ''; input.value = label(val); } });
    function rank(o, q) { if (o.label.toLowerCase().indexOf(q) === 0) return 0; if ((' ' + o.s).indexOf(' ' + q) >= 0) return 1; return o.s.indexOf(q) >= 0 ? 2 : -1; }
    function close() { box.style.display = 'none'; input.setAttribute('aria-expanded', 'false'); act = -1; }
    function open(full) {
      var q = full ? '' : input.value.trim().toLowerCase(), found = [];
      opts().forEach(function (o, i) { var rk = q ? rank(o, q) : 0; if (rk >= 0) found.push({ o: o, r: rk, i: i }); });
      found.sort(function (x, y) { return x.r - y.r || x.i - y.i; });
      hits = found.map(function (h) { return h.o; });
      act = q && hits.length ? 0 : -1;
      box.innerHTML = hits.length ? hits.map(function (o, i) { return '<button type="button" class="st-ta-opt' + (!q && o.v === val ? ' on' : '') + (q && i === act ? ' kb' : '') + '" role="option" data-i="' + i + '"><span>' + o.label + '</span></button>'; }).join('') : '<div class="st-ta-none">' + none + ' “' + esc(input.value) + '”.</div>';
      box.style.display = 'block'; input.setAttribute('aria-expanded', 'true');
      var cur = box.querySelector('.st-ta-opt.on'); box.scrollTop = cur && !q ? Math.max(0, cur.offsetTop - 60) : 0;
    }
    function pick(o) { if (!o) return; var changed = o.v !== val; close(); el.value = o.v; input.blur(); if (changed) onPick(); }
    input.addEventListener('focus', function () { input.select(); open(true); });
    input.addEventListener('input', function (e) { e.stopPropagation(); if (!input.value.trim() && val) { val = ''; onPick(); } open(!input.value.trim()); });
    input.addEventListener('blur', function () { setTimeout(function () { close(); input.value = label(val); }, 150); });
    input.addEventListener('keydown', function (e) {
      var os = box.querySelectorAll('.st-ta-opt');
      if (e.key === 'Escape') { close(); input.value = label(val); return; }
      if (!os.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = e.key === 'ArrowDown' ? Math.min(os.length - 1, act + 1) : Math.max(0, act - 1); [].forEach.call(os, function (o, i) { o.classList.toggle('kb', i === act); }); os[act].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(hits[act >= 0 ? act : 0]); }
    });
    box.addEventListener('mousedown', function (e) { e.preventDefault(); var bt = e.target.closest('.st-ta-opt'); if (bt) pick(hits[+bt.getAttribute('data-i')]); });
  }

  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/\s/g, '').replace(/^−/, '-').replace(/^\+/, '').replace(/^[$€£¥₹]/, '');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) t = t.replace(/,/g, '');
    if (/^-?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0 && !o.neg) return { msg: o.name + ' cannot be negative.' };
    if (o.min !== undefined && !(v >= o.min)) return { msg: o.name + ' must be at least ' + n2(o.min) + '.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + n2(o.max) + '.' };
    return { v: v };
  }
  function readList(id, name) {
    var s = $(id).value.trim();
    if (!s) return { e: true };
    var a = s.replace(/%/g, '').replace(/−/g, '-').split(/[,;\s]+/).filter(function (x) { return x !== ''; });
    var v = a.map(Number);
    if (!a.length) return { e: true };
    if (a.length > 40 || !a.every(function (x) { return /^\+?-?(\d+\.?\d*|\.\d+)$/.test(x); }) || !v.every(function (x) { return x >= -99 && x <= 100; })) return { msg: name + ' needs percents from −99 to 100, such as 3 or 4, 3, 2.' };
    return { v: v };
  }
  var SPEC = {
    rzPay: { name: 'Your pay', ex: '54,000', max: 1e9 },
    rzNew: { name: 'The new pay', ex: '56,700', max: 1e9 },
    rzRaise: { name: 'The raise', ex: '5', pc: true, neg: true, min: -1e9, max: 1e9 },
    rzHpw: { name: 'Hours per week', ex: '40', min: 1, max: 168 },
    rzWpy: { name: 'Weeks per year', ex: '52', min: 1, max: 52 },
    rzDpw: { name: 'Days per week', ex: '5', min: 0.5, max: 7 },
    rzInfl: { name: 'Inflation', ex: '3', pc: true, max: 100 },
    rzYears: { name: 'The number of years', ex: '5', min: 1, max: 40 },
    rzB: { name: 'Offer B', ex: '8', pc: true, neg: true, min: -99, max: 1000 },
    rzBonus: { name: 'The bonus', ex: '2,000', max: 1e9 },
    rzTarget: { name: 'The take-home you want', ex: '2,000', max: 1e9 }
  };

  /* ---------- read every box ---------- */
  function readAll() {
    var o = { find: st.find, type: st.find === 'pct' ? null : st.type, r: {}, empty: null, req: null, soft: null };
    var r = o.r;
    Object.keys(SPEC).forEach(function (id) { r[id] = read(id, SPEC[id]); });
    r.rzLater = readList('rzLater', 'Raise in later years');
    r.rzBLater = readList('rzBLater', 'Offer B in later years');
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg + ' It is left out for now.', at: at }; }
    ['rzHpw', 'rzWpy', 'rzDpw', 'rzInfl', 'rzYears', 'rzLater', 'rzB', 'rzBLater', 'rzBonus', 'rzTarget'].forEach(function (id) { if (r[id].msg) soft(r[id].msg, id); });
    o.per = $('rzPer').value || 'year';
    o.hpw = r.rzHpw.v !== undefined ? r.rzHpw.v : 40;
    o.wpy = r.rzWpy.v !== undefined ? r.rzWpy.v : 52;
    o.dpw = r.rzDpw.v !== undefined ? r.rzDpw.v : 5;
    o.fac = E.factor(o.per, o.hpw, o.dpw, o.wpy);
    var ap = $('rzAmtPer').value || 'same';
    o.amtPer = ap === 'same' ? o.per : ap;
    o.amtFac = E.factor(o.amtPer, o.hpw, o.dpw, o.wpy);

    function need(id, what, positive) {
      var q = r[id];
      if (o.empty) return false;
      if (q.msg) { o.empty = 'Fix ' + what + ' to see the result.'; o.req = { msg: q.msg, at: id }; return false; }
      if (q.partial) { o.empty = 'Finish typing ' + what + '.'; o.req = { msg: 'Finish the number.', at: id }; return false; }
      if (q.e) { o.empty = 'Type ' + what + ' to see the result.'; return false; }
      if (positive && !(q.v > 0)) { o.empty = 'Type ' + what + ' above zero.'; o.req = { msg: SPEC[id].name + ' must be above zero.', at: id }; return false; }
      return true;
    }
    function bad(msg, at) { o.empty = msg; o.req = { msg: msg, at: at }; }
    var raiseWhat = o.type === 'amt' ? 'the raise amount' : 'the raise percent';
    if (o.find === 'old') { if (need('rzNew', 'your new pay', true) && need('rzRaise', raiseWhat)) { o.after = r.rzNew.v * o.fac; if (o.type === 'pct') { if (r.rzRaise.v <= -100) bad('A raise of −100% or less has no pay before it.', 'rzRaise'); else if (r.rzRaise.v > 1000 || r.rzRaise.v < -99) bad('The raise must be from −99% to 1,000%.', 'rzRaise'); else o.before = o.after / (1 + r.rzRaise.v / 100); } else { o.before = o.after - r.rzRaise.v * o.amtFac; if (!(o.before > 0)) bad('The raise is as big as the new pay or bigger.', 'rzRaise'); } } }
    else if (need('rzPay', 'your current pay', true)) {
      o.before = r.rzPay.v * o.fac;
      if (o.find === 'pct') { if (need('rzNew', 'your new pay', true)) o.after = r.rzNew.v * o.fac; }
      else if (need('rzRaise', raiseWhat)) {
        if (o.type === 'pct') { if (r.rzRaise.v > 1000 || r.rzRaise.v < -99) bad('The raise must be from −99% to 1,000%.', 'rzRaise'); else o.after = o.before * (1 + r.rzRaise.v / 100); }
        else { o.after = o.before + r.rzRaise.v * o.amtFac; if (!(o.after > 0)) bad('The pay cut is as big as your pay or bigger.', 'rzRaise'); }
      }
    }
    if (!o.empty && (o.before > 1e10 || o.after > 1e10)) { o.empty = 'That adds up to more than 10,000,000,000 a year. Check the pay and the period.'; o.req = { msg: 'Check the pay and the period.', at: o.find === 'old' ? 'rzNew' : 'rzPay' }; }
    if (!o.empty) { o.extra = o.after - o.before; o.p = o.extra / o.before * 100; }
    return o;
  }

  /* ---------- tax (US dollars only) ---------- */
  function th(gross) { return SE.takeHome(PE, gross, st.status, $('rzState').value || ''); }
  function usd() { return st.cur === 'USD'; }

  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  /* numbers never break mid-figure: smaller type first, wrapping only if they still do not fit */
  function fit() {
    [].forEach.call(document.querySelectorAll('#rzBody table.dtable'), function (t) {
      t.classList.remove('rz-tight', 'rz-stack');
      var w = t.parentNode.clientWidth; if (!w) return;
      if (t.offsetWidth > w + 1) t.classList.add('rz-tight');
      if (t.offsetWidth > w + 1) {
        var hd = [].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent; });
        [].forEach.call(t.querySelectorAll('tbody tr'), function (r) { [].forEach.call(r.children, function (c, i) { if (hd[i]) c.setAttribute('data-l', hd[i]); }); });
        t.classList.add('rz-stack');
      }
    });
  }
  function short(x) { var a = Math.abs(x); if (a >= 1e9) return withSym(n2(Math.round(x / 1e7) / 100) + 'B'); if (a >= 1e6) return withSym(n2(Math.round(x / 1e4) / 100) + 'M'); if (a >= 1e4) return withSym(n2(Math.round(x / 100) / 10) + 'K'); return withSym(n2(Math.round(x))); }
  function txt(x, y, s, anchor) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="14" fill="#6B5F52">' + s + '</text>'; }

  function room(min, labels) { return Math.max(min, Math.max.apply(null, labels.map(function (s) { return String(s).length; })) * 9 + 8); }
  function drawYears(lines) {
    var n = lines[0].v.length, W = 340, Ht = 230, L = 66, R = 12, Tp = 12, B = 46, pw = W - L - R, ph = Ht - Tp - B, lo = Infinity, hi = -Infinity, i;
    lines.forEach(function (l) { l.v.forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); }); });
    var pad = (hi - lo) * 0.08 || hi * 0.05 || 1; lo = Math.max(0, lo - pad); hi += pad;
    L = room(L, [short(lo), short((lo + hi) / 2), short(hi)]); pw = W - L - R;
    function X(i) { return L + i / n * pw; }
    function Y(v) { return Tp + (hi - v) / (hi - lo) * ph; }
    /* each year is a flat step */
    function steps(v) { var p = []; v.forEach(function (y, i) { p.push([X(i), Y(y)], [X(i + 1), Y(y)]); }); return p; }
    function str(p) { return p.map(function (z) { return z[0].toFixed(1) + ',' + z[1].toFixed(1); }).join(' '); }
    var s = '<svg class="rz-svg" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Yearly pay over ' + n + ' years">';
    [lo, (lo + hi) / 2, hi].forEach(function (v) { s += '<line x1="' + L + '" y1="' + Y(v).toFixed(1) + '" x2="' + (W - R) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB"/>' + txt(L - 6, Y(v) + 5, short(v), 'end'); });
    var other = lines.length > 1 ? lines[1].v : null;
    if (other) s += '<polygon class="rz-gap" fill="#F3E7CC" points="' + str(steps(lines[0].v).concat(steps(other).reverse())) + '"/>';
    lines.forEach(function (l) { s += '<polyline class="rz-l ' + l.cls + '" fill="none" stroke="' + l.col + '" stroke-width="' + l.w + '"' + (l.dash ? ' stroke-dasharray="' + l.dash + '"' : '') + ' points="' + str(steps(l.v)) + '"/>'; });
    var every = Math.max(1, Math.ceil(n / 6));
    for (i = 0; i < n; i += every) s += txt(X(i + 0.5), Ht - 26, i + 1, 'middle');
    s += txt(L + pw / 2, Ht - 6, 'Year', 'middle') + '</svg><div class="rz-key">' + lines.map(function (l) { return '<span><b class="rz-sw ' + l.cls + '"></b>' + l.name + '</span>'; }).join('') + '</div>';
    $('rzChart').innerHTML = s;
  }

  /* ---------- notes under every field ---------- */
  function notes(o, N, later, blater) {
    var r = o.r, ok = !o.empty, perw = PNAME[o.per];
    var wait = 'Type the pay and the raise above to use this.';
    setNote('rzFindNote', o.find === 'new' ? 'Type your pay and the raise.' : o.find === 'pct' ? 'Type your pay before and after.' : 'Type your new pay and the raise that led to it.');
    setNote('rzPerNote', o.per === 'hour' ? 'Uses ' + n2(o.hpw) + ' hours a week for ' + n2(o.wpy) + ' weeks.' : o.per === 'day' ? 'Uses ' + n2(o.dpw) + ' days a week for ' + n2(o.wpy) + ' weeks. Change the days under Go advanced.' : o.per === 'week' || o.per === 'biweek' ? 'Uses ' + n2(o.wpy) + ' paid weeks a year.' : o.per === 'year' ? 'The pay is for a whole year.' : 'Uses ' + n2(o.fac) + ' of these a year.');
    function payNote(id, q, label) { setNote(id, q.v !== undefined ? (q.v > 0 ? money(q.v) + (o.per === 'year' ? ' a year, before tax.' : ' ' + perw + ' is ' + money(q.v * o.fac) + ' a year.') : '') : label); }
    payNote('rzPayNote', r.rzPay, 'What you earn now, before tax.');
    payNote('rzNewNote', r.rzNew, 'What you earn after the raise, before tax.');
    var v = r.rzRaise.v;
    setNote('rzRaiseNote', v === undefined ? (o.type === 'amt' ? 'The extra money. Use a minus sign for a pay cut.' : 'Such as 5. Use a minus sign for a pay cut.') : v === 0 ? 'Zero means the pay stays the same.' : o.type === 'amt' ? money(Math.abs(v)) + ' ' + (v > 0 ? 'more ' : 'less ') + PNAME[o.amtPer] + ' is ' + money(Math.abs(v) * o.amtFac) + ' a year.' : pct(Math.abs(v)) + (v > 0 ? ' more' : ' less') + ' than before.');
    setNote('rzAmtPerNote', o.amtPer === o.per ? 'The raise amount is counted ' + perw + ', like your pay.' : 'The raise amount is counted ' + PNAME[o.amtPer] + '.');
    var useH = o.per === 'hour' || (o.type === 'amt' && o.amtPer === 'hour');
    setNote('rzHpwNote', r.rzHpw.v !== undefined ? (useH ? n2(o.hpw) + ' hours are used for the yearly pay.' : 'Used for the hourly figures.') : '');
    setNote('rzWpyNote', r.rzWpy.v !== undefined ? n2(o.wpy) + ' paid weeks a year.' : '');
    setNote('rzDpwNote', r.rzDpw.v !== undefined ? (o.per === 'day' ? n2(o.dpw) + ' days are used for the yearly pay.' : 'Used for the daily figures.') : 'Empty means 5.');
    setNote('rzPpyNote', !usd() ? 'Take-home is shown for US dollars only.' : 'Take-home change is shown per ' + NPAY_TXT() + ' paycheck.');
    setNote('rzStatusNote', !usd() ? 'Take-home is shown for US dollars only.' : !ok ? wait : 'Used for the take-home figures.');
    var code = $('rzState').value;
    setNote('rzStateNote', !usd() ? 'Take-home is shown for US dollars only.' : !code ? 'Pick a state to add its income tax.' : PE.STATES[code].method === 'none' ? PE.STATES[code].name + ' has no state income tax on wages.' : PE.STATES[code].name + ' withholding is included' + (PE.STATES[code].counties ? ', without county tax.' : '.'));
    setNote('rzInflNote', $('rzInfl').value.trim() ? (r.rzInfl.v === undefined ? '' : !ok ? wait : 'See “Against inflation” below.') : 'Optional. Shows what the raise is worth after price rises.');
    setNote('rzYearsNote', $('rzYears').value.trim() ? (r.rzYears.v === undefined ? '' : !ok ? wait : 'The chart and table cover ' + N + ' year' + (N === 1 ? '' : 's') + '.') : 'Empty means 5.');
    setNote('rzLaterNote', $('rzLater').value.trim() ? (!r.rzLater.v ? '' : !ok ? wait : 'Year 2 onwards: ' + r.rzLater.v.map(pct).join(', ') + (r.rzLater.v.length > 1 ? ', then ' + pct(r.rzLater.v[r.rzLater.v.length - 1]) : ' every year') + '.') : (o.p < 0 ? 'Empty takes the pay cut once, then holds the pay.' : 'Empty repeats this raise every year.') + ' One percent, or one for each year: 4, 3, 2.');
    setNote('rzBNote', $('rzB').value.trim() ? (r.rzB.v === undefined ? '' : !ok ? wait : 'Offer B pays ' + money(o.before * (1 + r.rzB.v / 100)) + ' in year 1.') : 'Optional. Another raise percent to compare, such as 8.');
    setNote('rzBLaterNote', $('rzBLater').value.trim() ? (!r.rzBLater.v ? '' : r.rzB.v === undefined ? 'Type the Offer B percent first.' : !ok ? wait : 'Used for offer B from year 2.') : 'Empty repeats the offer B percent (a cut is taken once).');
    setNote('rzBonusNote', $('rzBonus').value.trim() ? (r.rzBonus.v === undefined ? '' : !ok ? wait : r.rzBonus.v > 0 ? 'See “Raise or bonus” below.' : 'Type an amount above zero.') : 'Optional. A one-time bonus to weigh against the raise.');
    setNote('rzTargetNote', $('rzTarget').value.trim() ? (r.rzTarget.v === undefined ? '' : !usd() ? 'Take-home is shown for US dollars only.' : !ok ? wait : r.rzTarget.v > 0 ? 'See “Raise needed for your take-home” below.' : 'Type an amount above zero.') : 'Optional. Take-home per paycheck: shows the raise it needs.');
  }
  function NPAY_TXT() { var p = $('rzPpy').value || 'biweek'; return p === 'week' ? 'weekly' : p === 'biweek' ? '2-week' : p === 'semimonth' ? 'half-month' : 'monthly'; }

  /* ---------- result ---------- */
  function render() {
    var o = readAll(), f = o.find;
    show('rzPayF', f !== 'old'); show('rzNewF', f !== 'new'); show('rzRaiseF', f !== 'pct'); show('rzAmtPerF', f !== 'pct' && st.type === 'amt');
    $('rzRaiseLab').textContent = st.type === 'amt' ? 'Raise amount' : 'Raise percent';
    var lab = f === 'new' ? 'Your new pay' : f === 'pct' ? 'Your raise' : 'Pay before the raise';
    var later = o.r.rzLater.v, blater = o.r.rzBLater.v;
    var N = o.r.rzYears.v !== undefined ? Math.round(o.r.rzYears.v) : later && later.length > 4 ? later.length + 1 : 5;
    show('rzTakeIn', usd());
    if (o.empty) {
      $('rzLab').textContent = lab; $('rzBig').textContent = '—'; $('rzBig').parentNode.classList.remove('cc-long'); $('rzSub').textContent = o.empty; $('rzBody').style.display = 'none';
      $('rzMLab').textContent = lab; $('rzMVal').textContent = '—';
      var hh = o.req || o.soft; if (hh) setHint(hh.msg, hh.at); else setHint('');
      notes(o, N); return;
    }
    var perw = PNAME[o.per], b = o.before / o.fac, a = o.after / o.fac;
    var big = f === 'new' ? money(a) : f === 'pct' ? (o.p > 0 ? '+' : '') + pct(o.p) : money(b);
    $('rzLab').textContent = lab + (f === 'pct' ? '' : ' ' + perw); $('rzBig').textContent = big; $('rzBig').parentNode.classList.toggle('cc-long', big.length > 13);
    var word = o.extra >= 0 ? 'raise' : 'pay cut';
    $('rzSub').textContent = f === 'new' ? (Math.abs(o.extra) < 0.005 ? 'No change in pay.' : diff(a - b) + ' ' + perw + ', a ' + pct(Math.abs(o.p)) + ' ' + word) : f === 'pct' ? money(b) + ' to ' + money(a) + ' ' + perw : money(a) + ' after a ' + pct(Math.abs(o.p)) + ' ' + word;
    $('rzBody').style.display = ''; $('rzMLab').textContent = lab; $('rzMVal').textContent = big;
    if (o.soft) setHint(o.soft.msg, o.soft.at); else setHint('');
    var tip = Math.abs(o.extra) < 0.005 ? 'Your pay stays at ' + money(o.before) + ' a year.' : 'A ' + pct(Math.abs(o.p)) + ' ' + word + ' takes you from ' + money(o.before) + ' to ' + money(o.after) + ' a year: ' + money(Math.abs(o.extra / 12)) + (o.extra > 0 ? ' more' : ' less') + ' a month before tax.';
    $('rzTip').textContent = tip;

    /* every period */
    var prow = E.PERS.map(function (p) { var k = E.factor(p[0], o.hpw, o.dpw, o.wpy); return [p[1], money(o.before / k), money(o.after / k), diff(o.extra / k)]; });
    tbl('rzPerT', ['Per', 'Before', 'After', 'Change'], prow, E.PERS.map(function (p) { return p[0] === o.per ? 'rz-on' : ''; }));

    /* take-home */
    var US = usd(), TB = null, TA = null, n = NPAY[$('rzPpy').value || 'biweek'], code = $('rzState').value || '';
    show('rzTakeWrap', US);
    show('rzNoTax', !US);
    if (US) {
      TB = th(o.before); TA = th(o.after);
      var parts = [['fed', 'Federal income tax', TA.fed - TB.fed], ['fica', 'Social Security and Medicare', TA.ss + TA.med - TB.ss - TB.med], ['state', 'State tax and programs', TA.state + TA.prog - TB.state - TB.prog], ['keep', 'You keep', TA.net - TB.net]];
      var gx = o.after - o.before;
      var barOk = gx > 0.5 && parts.every(function (p) { return p[2] > -0.5; });
      show('rzBar', barOk); show('rzBarKey', barOk);
      $('rzTakeH').textContent = barOk ? 'Where each raise dollar goes' : 'What changes in your take-home';
      if (barOk) {
        $('rzBar').innerHTML = parts.map(function (p) { return '<span class="rz-seg rz-c-' + p[0] + '" style="width:' + (Math.max(0, p[2]) / gx * 100).toFixed(2) + '%"></span>'; }).join('');
        $('rzBarKey').innerHTML = parts.filter(function (p) { return p[2] > 0.004; }).map(function (p) { return '<span><b class="rz-sw rz-c-' + p[0] + '"></b>' + p[1] + ' ' + Math.round(p[2] / gx * 100) + '¢</span>'; }).join('');
      }
      var nm = NPAY_TXT();
      tbl('rzTakeT', [nm.charAt(0).toUpperCase() + nm.slice(1) + ' paycheck', 'Before', 'After', 'Change'], [
        ['Pay', money(TB.gross / n), money(TA.gross / n), diff((TA.gross - TB.gross) / n)],
        ['Take-home', money(TB.net / n), money(TA.net / n), diff((TA.net - TB.net) / n)],
        ['Take-home a year', money(TB.net), money(TA.net), diff(TA.net - TB.net)]]);
      setNote('rzTakeKey', (barOk ? 'You keep ' + money(TA.net - TB.net) + ' of the ' + money(gx) + ' raise a year. ' : '') + 'Estimate from 2026 federal withholding, a standard W-4' + (code ? ', ' + PE.STATES[code].name : ', no state tax (pick a state under Go advanced)') + ' and no other deductions.');
    }

    /* inflation */
    var infl = o.r.rzInfl.v, hasI = infl !== undefined;
    show('rzInflWrap', hasI);
    if (hasI) {
      var real = ((1 + o.p / 100) / (1 + infl / 100) - 1) * 100, keep = o.before * (1 + infl / 100), kf = E.factor(o.per, o.hpw, o.dpw, o.wpy);
      tbl('rzInflT', null, [['Your raise', pct(o.p)], ['Inflation', pct(infl)], ['Real raise, after price rises', pct(real)], ['Pay needed to keep up, ' + perw, money(keep / kf)]].concat(o.per === 'year' ? [] : [['Pay needed to keep up, a year', money(keep)]]));
      setNote('rzInflKey', Math.abs(o.after - keep) < 0.005 ? 'Your raise just keeps up with prices.' : o.after > keep ? 'You are ' + money(o.after - keep) + ' a year ahead of price rises.' : 'You are ' + money(keep - o.after) + ' a year behind price rises.');
    }

    /* years */
    var lat = later || [o.p < 0 ? 0 : o.p], A = E.project(o.after, lat, N), Bv = o.r.rzB.v, B = Bv !== undefined ? E.project(o.before * (1 + Bv / 100), blater || [Bv < 0 ? 0 : Bv], N) : null;
    var flat = [], inf = [], i;
    for (i = 0; i < N; i++) { flat.push(o.before); if (hasI) inf.push(o.before * Math.pow(1 + infl / 100, i + 1)); }
    var lines = [{ v: A, cls: 'rz-a', col: '#B5761F', w: 3, name: B ? 'Offer A' : 'With the raise' }];
    lines.push(B ? { v: B, cls: 'rz-b', col: '#37503F', w: 3, dash: '7 4', name: 'Offer B' } : { v: flat, cls: 'rz-flat', col: '#6B5F52', w: 2, name: 'No raise' });
    if (hasI) lines.push({ v: inf, cls: 'rz-inf', col: '#8F5C13', w: 2, dash: '2 4', name: 'Keeps up with inflation' });
    var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
    if (sum(A) < 1e15 && (!B || sum(B) < 1e15)) {
      show('rzYearsWrap', true);
      $('rzYearsH').textContent = 'Your pay over ' + N + ' year' + (N === 1 ? '' : 's');
      drawYears(lines);
      var run = 0, runB = 0, rows = [];
      for (i = 0; i < N; i++) {
        run += A[i] - o.before; if (B) runB += B[i] - o.before;
        rows.push(B ? [String(i + 1), money(A[i]), money(B[i]), diff(A[i] - B[i])] : [String(i + 1), money(A[i]), diff(A[i] - o.before), diff(run)]);
      }
      tbl('rzYearsT', B ? ['Year', 'Offer A', 'Offer B', 'A minus B'] : ['Year', 'Yearly pay', 'Over today', 'Total extra'], rows);
      var how = later ? 'with your later raises' : o.p < 0 ? 'with the pay cut taken once' : 'with ' + pct(o.p) + ' every year';
      var key = B ? (Math.abs(run - runB) < 0.5 ? 'Both offers pay the same in total over ' + N + ' years.' : 'Over ' + N + ' years offer ' + (run > runB ? 'A' : 'B') + ' pays ' + money(Math.abs(run - runB)) + ' more in total.') : 'Over ' + N + ' years ' + how + ' you earn ' + money(Math.abs(run)) + (run >= 0 ? ' more' : ' less') + ' than at today’s pay.';
      setNote('rzYearsKey', key);
    } else show('rzYearsWrap', false);

    /* bonus */
    var bon = o.r.rzBonus.v, hasB = bon > 0;
    show('rzBonusWrap', hasB);
    if (hasB) {
      var tot = sum(A) - N * o.before;
      var brow = [['The raise, extra in year 1', diff(o.extra)], ['The raise, extra over ' + N + ' years', diff(tot)], ['The bonus, once', money(bon)]];
      if (US) { var TX = th(o.before + bon); brow.push(['Take-home from the raise in year 1', diff(TA.net - TB.net)], ['Take-home from the bonus', money(TX.net - TB.net)]); }
      tbl('rzBonusT', null, brow);
      setNote('rzBonusKey', o.extra > 0.004 ? (bon > o.extra / 12 ? 'The raise passes the bonus after about ' + n2(Math.ceil(bon / (o.extra / 12))) + ' months.' : 'The raise passes the bonus within the first month.') : 'With no raise in pay, the bonus is worth more.');
    }

    /* target take-home */
    var tg = o.r.rzTarget.v, hasT = US && tg > 0;
    show('rzTargetWrap', hasT);
    if (hasT) {
      var g = E.grossFor(function (x) { return th(x).net; }, tg * n);
      if (g === null || g > 1e10) { tbl('rzTargetT', null, []); setNote('rzTargetKey', 'That take-home is too large to work out.'); }
      else {
        var need = (g / o.before - 1) * 100, kg = E.factor(o.per, o.hpw, o.dpw, o.wpy);
        tbl('rzTargetT', null, [['Take-home you want per paycheck', money(tg)], ['Pay needed ' + perw, money(g / kg)]].concat(o.per === 'year' ? [] : [['Pay needed a year', money(g)]], [['Raise needed from today', pct(need)]]));
        setNote('rzTargetKey', tg * n <= TB.net + 0.005 ? 'You already take home that much today.' : tg * n <= TA.net + 0.005 ? 'This raise gets you there.' : 'This raise is not enough: you would be ' + money(tg - TA.net / n) + ' short per paycheck.');
      }
    }

    $('rzCopyTxt').textContent = lab + ': ' + big + (f === 'pct' ? '' : ' ' + perw) + '. ' + tip + ' calcthis.co/raise-calculator/';
    var w = [];
    var kk = n2(o.fac);
    if (o.per !== 'year') w.push('Yearly pay before = ' + money(o.before / o.fac) + ' × ' + kk + ' = ' + money(o.before) + '.');
    if (f === 'old') w.push(o.type === 'pct' ? 'Pay before = ' + money(o.after) + ' ÷ (1 + ' + pct(o.p) + ') = ' + money(o.before) + ' a year.' : 'Pay before = ' + money(o.after) + ' − ' + money(o.extra) + ' = ' + money(o.before) + ' a year.');
    else if (f === 'pct') w.push('Raise percent = (' + money(o.after) + ' − ' + money(o.before) + ') ÷ ' + money(o.before) + ' × 100 = ' + pct(o.p) + '.');
    else w.push(o.type === 'pct' ? 'New pay = ' + money(o.before) + ' × (1 + ' + pct(o.p) + ') = ' + money(o.after) + ' a year.' : 'New pay = ' + money(o.before) + ' + ' + money(o.extra) + ' = ' + money(o.after) + ' a year.');
    if (hasI) w.push('Real raise = (1 + ' + pct(o.p) + ') ÷ (1 + ' + pct(infl) + ') − 1.');
    $('rzHow').innerHTML = w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    notes(o, N);
    fit();
  }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  [['rzFind', 'find'], ['rzType', 'type'], ['rzStatus', 'status']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { segSet(q[0], q[1], b.getAttribute('data-v')); render(); }); });
  });
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('rzCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('rzCur'));
    $('rzCur').querySelector('.csel-val').textContent = 'USD';
  })();
  ['rzPer', 'rzAmtPer', 'rzPpy'].forEach(function (id) { CalcThis.initCsel($(id)); $(id).addEventListener('change', render); });
  typeahead('rzState', 'rzStateIn', 'rzStateList', function () { return ST; }, function (v) { if (!v) return ''; for (var i = 0; i < ST.length; i++) if (ST[i].v === v) return ST[i].label; return ''; }, function () { render(); }, 'No state matches');
  $('rzCur').addEventListener('change', function () { st.cur = $('rzCur').value || 'USD'; st.dec = decOf(st.cur); $('rzCur').querySelector('.csel-val').textContent = st.cur; render(); });
  $('rzPay').closest('.card').addEventListener('input', function (ev) { if (!ev.target.closest('.csel')) render(); });
  function setSel(id, v) { var b = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (b && $(id).value !== v) b.click(); }
  function resetAdv() { ADVIDS.forEach(function (id) { $(id).value = ''; }); $('rzState').value = ''; segSet('rzStatus', 'status', 'single'); setSel('rzPpy', 'biweek'); }
  [].forEach.call(document.querySelectorAll('.rz-ex [data-ex]'), function (bt) {
    bt.addEventListener('click', function () {
      var p = bt.getAttribute('data-ex').split(':');
      segSet('rzFind', 'find', p[0]); segSet('rzType', 'type', 'pct'); setSel('rzPer', p[1]); setSel('rzAmtPer', 'same');
      $('rzPay').value = p[2]; $('rzNew').value = p[0] === 'pct' ? p[3] : ''; $('rzRaise').value = p[0] === 'new' ? p[3] : ''; render();
    });
  });
  $('rzClear').addEventListener('click', function () { ['rzPay', 'rzNew', 'rzRaise', 'rzHpw', 'rzWpy'].forEach(function (id) { $(id).value = ''; }); segSet('rzFind', 'find', 'new'); segSet('rzType', 'type', 'pct'); setSel('rzPer', 'year'); setSel('rzAmtPer', 'same'); resetAdv(); render(); });
  $('rzAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('rzAdvBtn').classList.toggle('open', st.adv); $('rzAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('rzAdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  window.addEventListener('resize', fit);
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
/* RAISE:END */
