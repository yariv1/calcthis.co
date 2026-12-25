/* BREAKEVEN:BEGIN */
/* BREAKEVEN-ENGINE:START */
CalcThis.beEngine = (function () {
  /* round up to whole units, ignoring floating-point dust */
  function ceilU(x) { return Math.ceil(x - Math.max(1e-9, Math.abs(x) * 1e-12)); }
  /* several products as one average unit: price and cost weighted by units in the mix */
  function mix(list) {
    var w = 0, p = 0, v = 0;
    list.forEach(function (q) { w += q.w; p += q.p * q.w; v += q.v * q.w; });
    return { p: p / w, v: v / w, share: list.map(function (q) { return q.w / w; }) };
  }
  /* one of price, unit cost or fixed cost from the other two, the sales and the profit wanted */
  function solve(find, F, p, v, U, T) {
    if (find === 'price') return { F: F, p: v + (F + T) / U, v: v };
    if (find === 'var') return { F: F, p: p, v: p - (F + T) / U };
    if (find === 'fixed') return { F: (p - v) * U - T, p: p, v: v };
    return { F: F, p: p, v: v };
  }
  return { ceilU: ceilU, mix: mix, solve: solve };
})();
/* BREAKEVEN-ENGINE:END */

CalcThis.initBreakEvenCalc = function () {
  var E = CalcThis.beEngine, SE = CalcThis.salaryEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('beFixed')) return;
  var st = { how: 'price', adv: false, cur: 'USD', dec: 2, slid: null };
  var H = $('beHint'), MODEL = null;
  var ADVIDS = ['beTarget', 'beTax', 'beStart', 'beWord'];
  var PER = { month: ['a month', 'month', 'months'], week: ['a week', 'week', 'weeks'], year: ['a year', 'year', 'years'] };
  var NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function decOf(c) { try { return Math.min(2, new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits); } catch (e) { return 2; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  /* compact figure with the currency symbol on the same side and spacing as every other amount */
  function withSym(s) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: s }]; }, format: function () { return s; } }, st.cur, 0); }
  function money(x) {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return (x < 0 ? '−' : '') + 'more than ' + money(999999999999999);
    if (Math.abs(x) < 0.005) x = 0;
    /* yen, won and the like have no decimals for totals, but a 1.80 unit cost must not read as 2 */
    var d = Math.abs(x) >= 1e5 || Math.abs(x - Math.round(x)) < 0.005 ? 0 : st.dec || (Math.abs(x) < 1000 ? 2 : 0), k = st.cur + d;
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
    return (x < 0 ? '−' : '') + CalcThis.fmtMoney(NF[k], st.cur, Math.abs(x));
  }
  function diff(x) { return (x > 0.004 ? '+' : '') + money(x); }
  function n2(x) {
    if (!isFinite(x)) return '—';
    if (Math.abs(x) >= 1e15) return 'more than 999,999,999,999,999';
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
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/\s/g, '').replace(/^−/, '-').replace(/^\+/, '').replace(/^[$€£¥₹]/, '');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) t = t.replace(/,/g, '');
    if (/^-?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + n2(o.max) + '.' };
    return { v: v };
  }
  var SPEC = {
    beFixed: { name: 'Fixed costs', ex: '10,000', max: 1e12 },
    bePrice: { name: 'The price', ex: '25', max: 1e12 },
    beMargin: { name: 'The margin', ex: '40', pc: true, max: 99.99 },
    beMarkup: { name: 'The markup', ex: '60', pc: true, max: 100000 },
    beVar: { name: 'The cost of one unit', ex: '15', max: 1e12 },
    beUnits: { name: 'Expected sales', ex: '1,500', max: 1e12 },
    beTarget: { name: 'The profit you want', ex: '5,000', max: 1e12 },
    beTax: { name: 'The tax rate', ex: '21', pc: true, max: 99 },
    beStart: { name: 'Startup costs', ex: '20,000', max: 1e12 }
  };

  /* ---------- added rows ---------- */
  function rows(box) { return [].slice.call($(box).children); }
  function inp(id, label, unit, ph) { return '<div class="fld"><label class="lab" for="' + id + '">' + label + (unit ? ' <span class="unit">' + unit + '</span>' : '') + '</label><div class="inp"><input id="' + id + '" type="text" inputmode="' + (ph.indexOf('e.g. A') === 0 ? 'text' : 'decimal') + '" autocomplete="off"' + (ph.indexOf('e.g. A') === 0 ? ' maxlength="30"' : '') + ' placeholder="' + ph + '"></div></div>'; }
  function addRow(kind) {
    var box = kind === 'fx' ? 'beFixRows' : kind === 'vr' ? 'beVarRows' : 'beProdRows';
    if (rows(box).length >= 8) return;
    var n = 1; while ($('be' + kind + n)) n++;
    var id = 'be' + kind + n, d = document.createElement('div');
    d.className = 'be-row'; d.id = id;
    var rm = '<p class="be-rm"><button class="linkbtn" type="button" data-rm="' + id + '">Remove</button></p>';
    if (kind === 'pr') d.innerHTML = inp(id + 'n', 'Product name', '', 'e.g. A large size') + '<div class="two"><div>' + inp(id + 'p', 'Price per unit', '$', 'e.g. 40') + '</div><div>' + inp(id + 'v', 'Cost of one unit', '$', 'e.g. 22') + '</div></div>' + inp(id + 'w', 'Units of it in the mix', '', 'e.g. 1') + '<p class="av-note" id="' + id + 'note"></p>' + rm;
    else d.innerHTML = '<div class="two"><div>' + inp(id + 'n', 'What it is', '', kind === 'fx' ? 'e.g. A rent' : 'e.g. A box') + '</div><div>' + inp(id + 'a', kind === 'fx' ? 'Amount' : 'Amount per unit', '$', kind === 'fx' ? 'e.g. 1,200' : 'e.g. 0.50') + '</div></div><p class="av-note" id="' + id + 'note"></p>' + rm;
    $(box).appendChild(d);
    d.querySelector('[data-rm]').addEventListener('click', function () { if (d.contains(H)) d.parentNode.parentNode.appendChild(H); d.remove(); render(); });
    if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
    render();
  }
  function lineSum(box, soft) {
    var sum = 0, used = 0;
    rows(box).forEach(function (d) {
      var q = read(d.id + 'a', { name: 'This amount', ex: '1,200', max: 1e12 });
      if (q.msg) soft(q.msg, d.id + 'a');
      if (q.v > 0) { sum += q.v; used++; }
    });
    return { sum: sum, used: used };
  }

  /* ---------- read every box and work out the model ---------- */
  function readAll() {
    var o = { find: $('beFind').value || 'units', how: st.how, r: {}, empty: null, req: null, soft: null, per: $('bePer').value || 'month' };
    var r = o.r;
    Object.keys(SPEC).forEach(function (id) { r[id] = read(id, SPEC[id]); });
    if (o.find === 'var') o.how = 'price';
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg + ' It is left out for now.', at: at }; }
    ['beTarget', 'beTax', 'beStart'].forEach(function (id) { if (r[id].msg) soft(r[id].msg, id); });
    if (o.find === 'units' && r.beUnits.msg) soft(r.beUnits.msg, 'beUnits');
    var w = $('beWord').value.trim();
    o.word = 'unit';
    if (w) { if (/^[^0-9<>&"]{1,20}$/.test(w) && /\S/.test(w)) o.word = w.toLowerCase(); else soft('The unit name needs letters only, up to 20, such as cup.', 'beWord'); }
    o.units = o.word.slice(-1) === 's' ? o.word : o.word + 's';
    var fx = lineSum('beFixRows', soft), vr = lineSum('beVarRows', soft);
    o.fx = fx; o.vr = vr;
    o.tax = r.beTax.v || 0;
    o.T = (r.beTarget.v || 0) / (1 - o.tax / 100);
    o.start = r.beStart.v > 0 ? r.beStart.v : null;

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
    var F = 0, p = 0, v = 0, U = r.beUnits.v > 0 ? r.beUnits.v : null;
    var find = o.find, priceId = o.how === 'margin' ? 'beMargin' : o.how === 'markup' ? 'beMarkup' : 'bePrice';
    if (find !== 'fixed') {
      if (r.beFixed.e && !r.beFixed.partial && fx.sum > 0) F = fx.sum;
      else if (need('beFixed', 'your fixed costs', find !== 'units')) F = r.beFixed.v + fx.sum;
    }
    if (find !== 'var' && !o.empty) { if (need('beVar', 'the cost of one unit', false)) v = r.beVar.v + vr.sum; }
    if (find !== 'price' && !o.empty) {
      if (need(priceId, o.how === 'margin' ? 'your margin' : o.how === 'markup' ? 'your markup' : 'the price per unit', true)) {
        if (o.how === 'price') p = r.bePrice.v;
        else if (!(v > 0)) bad('A ' + o.how + ' needs a unit cost above zero.', 'beVar');
        else p = o.how === 'margin' ? v / (1 - r.beMargin.v / 100) : v * (1 + r.beMarkup.v / 100);
      }
    }
    if (find !== 'units' && !o.empty) { if (need('beUnits', 'the units you expect to sell', true)) U = r.beUnits.v; }
    if (o.empty) return o;

    /* several products, only when finding break-even sales */
    var list = [{ name: 'Main product', p: p, v: v, w: 1 }], extra = [];
    if (find === 'units') {
      rows('beProdRows').forEach(function (d) {
        var a = read(d.id + 'p', { name: 'This price', ex: '40', max: 1e12 }), b = read(d.id + 'v', { name: 'This cost', ex: '22', max: 1e12 }), c = read(d.id + 'w', { name: 'The units in the mix', ex: '1', max: 1e9 });
        [[a, 'p'], [b, 'v'], [c, 'w']].forEach(function (z) { if (z[0].msg) soft(z[0].msg, d.id + z[1]); });
        if (a.v > 0 && b.v !== undefined && !c.msg && !(c.v === 0)) extra.push({ id: d.id, name: $(d.id + 'n').value.trim().slice(0, 30) || 'Product ' + (extra.length + 2), p: a.v, v: b.v, w: c.v !== undefined ? c.v : 1 });
      });
      if (extra.length) {
        var mw = read('beMix', { name: 'The units in the mix', ex: '1', max: 1e9 });
        if (mw.msg) soft(mw.msg, 'beMix');
        if (mw.v > 0) list[0].w = mw.v;
      }
    }
    if (find === 'units') {
      var all = list.concat(extra), m = E.mix(all);
      /* added unit cost lines that would turn the sales into a loss are left out before anything else is */
      if (!(m.p > m.v) && vr.sum > 0) {
        var bv = r.beVar.v, bp = o.how === 'price' ? p : o.how === 'margin' ? bv / (1 - r.beMargin.v / 100) : bv * (1 + r.beMarkup.v / 100);
        var bare = [{ name: 'Main product', p: bp, v: bv, w: list[0].w }].concat(extra), bm = E.mix(bare);
        if (bm.p > bm.v) { soft('With the added unit costs each sale loses money.', rows('beVarRows')[0].id + 'a'); all = bare; m = bm; list = [bare[0]]; p = bp; v = bv; o.vr = { sum: 0, used: 0 }; }
      }
      if (extra.length && !(m.p > m.v)) { soft('On average this mix sells at or below cost, so there is no break-even with it.', extra[0].id + 'p'); all = list; extra = []; m = E.mix(all); }
      if (!(m.p > m.v)) { bad('The price is not above the cost of one unit, so no amount of sales breaks even.', o.how === 'price' ? 'bePrice' : priceId); return o; }
      p = m.p; v = m.v; o.mix = extra.length ? all : null; o.share = m.share;
    } else {
      if (find === 'fixed' && !(p > v)) { bad('The price is not above the cost of one unit, so there is no room for any fixed costs.', priceId); return o; }
      var s = E.solve(find, F, p, v, U, o.T);
      var broken = (find === 'var' && s.v < 0) || (find === 'fixed' && s.F < 0);
      if (broken && o.T > 0) { var s0 = E.solve(find, F, p, v, U, 0); if (!((find === 'var' && s0.v < 0) || (find === 'fixed' && s0.F < 0))) { soft('That profit is out of reach at these sales.', 'beTarget'); s = s0; o.T = 0; broken = false; } }
      if (broken) { bad('Even with a unit cost of zero, these sales do not cover the fixed costs. Raise the price or the sales.', 'beUnits'); return o; }
      F = s.F; p = s.p; v = s.v;
    }
    var cm = p - v, be = cm > 0 ? F / cm : 0;
    if (!(cm > 0) || be > 1e12 || p > 1e13) { bad('That needs more than a trillion units. Check the price and the unit cost.', find === 'units' ? priceId : find === 'price' ? 'beVar' : 'bePrice'); return o; }
    o.F = F; o.p = p; o.v = v; o.cm = cm; o.ratio = cm / p; o.be = be; o.U = U;
    if (o.mix) { o.per_units = o.share.map(function (sh) { return E.ceilU(be * sh); }); o.beUnits = o.per_units.reduce(function (a2, b2) { return a2 + b2; }, 0); }
    else o.beUnits = E.ceilU(be);
    o.beRev = be * p;
    /* amounts past 100 trillion cannot be shown digit by digit, so they are refused or left out with a reason */
    var LIM = 1e14;
    if (o.beRev > LIM) { bad('Break-even sales would pass 100 trillion. Check the price and the unit cost.', find === 'units' ? priceId : find === 'price' ? 'beVar' : 'bePrice'); return o; }
    if (U !== null && p * U > LIM) {
      if (find !== 'units') { bad('Sales that large would pass 100 trillion. Check the units you expect to sell.', 'beUnits'); return o; }
      soft('Sales that large would pass 100 trillion.', 'beUnits'); U = null; o.U = null; o.tooBig = true;
    }
    if (o.T > 0 && (F + o.T) / cm * p > LIM) { soft('That profit would need more than 100 trillion in sales.', 'beTarget'); o.T = 0; o.bigT = true; }
    o.profit = U !== null ? cm * U - F : null;
    return o;
  }

  function tbl(id, head, body, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + body.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fit() {
    [].forEach.call(document.querySelectorAll('#beBody table.dtable'), function (t) {
      t.classList.remove('be-tight', 'be-stack');
      var w = t.parentNode.clientWidth; if (!w) return;
      if (t.offsetWidth > w + 1) t.classList.add('be-tight');
      if (t.offsetWidth > w + 1) {
        var hd = [].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent; });
        [].forEach.call(t.querySelectorAll('tbody tr'), function (r) { [].forEach.call(r.children, function (c, i) { if (hd[i]) c.setAttribute('data-l', hd[i]); }); });
        t.classList.add('be-stack');
      }
    });
  }
  /* a round number at or above x, so the axis reads 6,000 and 3,000, not 5,203 and 2,602 */
  function nice(x) { var k = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), m = x / k; return ([1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].filter(function (s) { return s >= m - 1e-9; })[0] || 10) * k; }
  function cnt(x) { var a = Math.abs(x); if (a >= 1e15) return x.toExponential(1).replace('e+', 'e'); if (a >= 1e12) return n2(Math.round(x / 1e10) / 100) + 'T'; if (a >= 1e9) return n2(Math.round(x / 1e7) / 100) + 'B'; if (a >= 1e6) return n2(Math.round(x / 1e4) / 100) + 'M'; if (a >= 1e4) return n2(Math.round(x / 100) / 10) + 'K'; return n2(Math.round(x)); }
  function short(x) { return (x < 0 ? '−' : '') + withSym(cnt(Math.abs(x))); }
  function txt(x, y, s, anchor) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="14" fill="#6B5F52">' + s + '</text>'; }

  /* ---------- chart: sales and total cost lines, loss and profit areas ---------- */
  var W = 340, Ht = 250, L = 66, Rr = 14, Tp = 12, Bt = 46;
  function draw(o) {
    var xmax = nice(Math.max(o.be * 2, (o.U || 0) * 1.25, 10)), ymax = nice(Math.max(o.p * xmax, o.F + o.v * xmax));
    var L = Math.max(66, Math.max(short(ymax).length, short(ymax / 2).length) * 9 + 8), pw = W - L - Rr, ph = Ht - Tp - Bt; /* room grows with the longest axis label */
    var X = function (u) { return L + u / xmax * pw; }, Y = function (m) { return Tp + (ymax - m) / ymax * ph; };
    var pt = function (u, m) { return X(u).toFixed(1) + ',' + Y(m).toFixed(1); };
    var s = '<svg class="be-svg" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Sales and total cost by units sold">';
    [0, ymax / 2, ymax].forEach(function (m) { s += '<line x1="' + L + '" y1="' + Y(m).toFixed(1) + '" x2="' + (W - Rr) + '" y2="' + Y(m).toFixed(1) + '" stroke="#E5DCCB"/>' + txt(L - 6, Y(m) + 5, short(m), 'end'); });
    s += '<polygon class="be-loss" fill="#F4D9CF" points="' + pt(0, 0) + ' ' + pt(o.be, o.p * o.be) + ' ' + pt(0, o.F) + '"/>';
    s += '<polygon class="be-gain" fill="#DCE9DF" points="' + pt(o.be, o.p * o.be) + ' ' + pt(xmax, o.p * xmax) + ' ' + pt(xmax, o.F + o.v * xmax) + '"/>';
    s += '<polyline class="be-l be-fix" fill="none" stroke="#6B5F52" stroke-width="2" stroke-dasharray="2 4" points="' + pt(0, o.F) + ' ' + pt(xmax, o.F) + '"/>';
    s += '<polyline class="be-l be-cost" fill="none" stroke="#B5761F" stroke-width="3" points="' + pt(0, o.F) + ' ' + pt(xmax, o.F + o.v * xmax) + '"/>';
    s += '<polyline class="be-l be-sales" fill="none" stroke="#37503F" stroke-width="3" points="' + pt(0, 0) + ' ' + pt(xmax, o.p * xmax) + '"/>';
    if (o.U) {
      s += '<line class="be-exp" x1="' + X(o.U).toFixed(1) + '" y1="' + Tp + '" x2="' + X(o.U).toFixed(1) + '" y2="' + (Tp + ph) + '" stroke="#8F5C13" stroke-width="2" stroke-dasharray="7 4"/>';
      s += '<line class="be-safe" x1="' + X(o.be).toFixed(1) + '" y1="' + (Tp + ph - 3) + '" x2="' + X(o.U).toFixed(1) + '" y2="' + (Tp + ph - 3) + '" stroke="' + (o.U >= o.be ? '#37503F' : '#A8452B') + '" stroke-width="6"/>';
    }
    s += '<circle class="be-dot" cx="' + X(o.be).toFixed(1) + '" cy="' + Y(o.p * o.be).toFixed(1) + '" r="5" fill="#fff" stroke="#2A2118" stroke-width="2.5"/>';
    s += '<line id="beMark" x1="0" y1="' + Tp + '" x2="0" y2="' + (Tp + ph) + '" stroke="#2A2118" stroke-width="1"/>';
    s += txt(L, Ht - 26, '0', 'middle') + txt(L + pw / 2, Ht - 26, cnt(xmax / 2), 'middle') + txt(W - Rr, Ht - 26, cnt(xmax), 'end') + txt(L + pw / 2, Ht - 6, esc(o.units.charAt(0).toUpperCase() + o.units.slice(1)) + ' sold ' + PER[o.per][0], 'middle') + '</svg>';
    s += '<div class="be-key"><span><b class="be-sw be-sales"></b>Sales</span><span><b class="be-sw be-cost"></b>Total cost</span><span><b class="be-sw be-fix"></b>Fixed cost</span><span><b class="be-sw be-loss"></b>Loss</span><span><b class="be-sw be-gain"></b>Profit</span>' + (o.U ? '<span><b class="be-sw be-exp"></b>Your sales</span><span><b class="be-sw be-safe"></b>' + (o.U >= o.be ? 'Safety margin' : 'Shortfall') + '</span>' : '') + '</div>';
    $('beChart').innerHTML = s;
    MODEL = { o: o, xmax: xmax, X: X };
    var u = st.slid !== null ? st.slid : (o.U ? o.U / xmax : Math.min(0.75, o.be * 1.5 / xmax || 0.5));
    $('beSlide').value = Math.round(Math.min(1, Math.max(0, u)) * 1000);
    slide();
  }
  function slide() {
    if (!MODEL) return;
    var o = MODEL.o, u = Math.round(MODEL.xmax * $('beSlide').value / 1000), line = $('beMark');
    if (o.U && st.slid === null && o.U <= MODEL.xmax) u = o.U;
    if (line) { line.setAttribute('x1', MODEL.X(u).toFixed(1)); line.setAttribute('x2', MODEL.X(u).toFixed(1)); }
    var pr = o.cm * u - o.F;
    $('beSlideOut').textContent = 'At ' + n2(u) + ' ' + (u === 1 ? o.word : o.units) + ': sales ' + money(o.p * u) + ', costs ' + money(o.F + o.v * u) + ', ' + (Math.abs(pr) < 0.005 ? 'exactly break-even.' : (pr > 0 ? 'profit ' : 'loss ') + money(Math.abs(pr)) + '.');
  }

  /* ---------- notes under every field ---------- */
  function notes(o) {
    var r = o.r, ok = !o.empty, P = PER[o.per][0], find = o.find, wait = 'Fill the main fields above to use this.';
    setNote('beFindNote', find === 'units' ? 'How much you must sell to cover all costs.' : find === 'price' ? 'The price that covers all costs at the sales you expect.' : find === 'var' ? 'The highest unit cost your price and sales can carry.' : 'The highest fixed costs your price and sales can carry.');
    setNote('bePerNote', 'Fixed costs and sales are both counted ' + P + '.');
    setNote('beFixedNote', r.beFixed.v !== undefined ? (o.fx.sum > 0 ? 'With the added lines: ' + money(r.beFixed.v + o.fx.sum) + ' ' + P + '.' : money(r.beFixed.v) + ' ' + P + ', however much you sell.') : 'Rent, salaries, insurance: costs that do not change with sales.');
    var pn = 'What you charge for one ' + o.word + '.';
    setNote('bePriceNote', r.bePrice.v !== undefined ? money(r.bePrice.v) + ' for each ' + o.word + '.' : pn);
    setNote('beMarginNote', r.beMargin.v !== undefined && ok ? 'A price of ' + money(o.mix ? o.mix[0].p : o.p) + '.' : 'Profit on one ' + o.word + ' as a share of its price.');
    setNote('beMarkupNote', r.beMarkup.v !== undefined && ok ? 'A price of ' + money(o.mix ? o.mix[0].p : o.p) + '.' : 'Profit on one ' + o.word + ' as a share of its cost.');
    setNote('beVarNote', r.beVar.v !== undefined ? (o.vr.sum > 0 ? 'With the added lines: ' + money(r.beVar.v + o.vr.sum) + ' for each ' + o.word + '.' : money(r.beVar.v) + ' more for each ' + o.word + ' you sell.') : 'Materials, packaging, fees: what one more ' + o.word + ' costs you.');
    setNote('beUnitsNote', o.tooBig ? '' : r.beUnits.v !== undefined ? (r.beUnits.v > 0 ? n2(r.beUnits.v) + ' ' + o.units + ' ' + P + '.' : 'Type more than zero to use it.') : find === 'units' ? 'Optional. Shows your profit and safety margin.' : 'Needed to work backwards.');
    function opt(id, filled, empty) { setNote(id + 'Note', $(id).value.trim() ? (r[id] && r[id].v === undefined ? '' : !ok ? wait : filled) : empty); }
    opt('beTarget', o.bigT ? '' : r.beTarget.v > 0 ? (find === 'units' ? 'See “' + o.units.charAt(0).toUpperCase() + o.units.slice(1) + ' for your profit” in the numbers.' : 'The answer now includes this profit.') : 'Zero means plain break-even.', 'Optional. Profit ' + P + ' on top of breaking even.');
    opt('beTax', r.beTarget.v > 0 || (ok && o.profit > 0) ? 'Used: the profit you want is after this tax.' : 'Applies once there is a profit: type your sales or a profit you want.', 'Optional. With it, the profit you want is after tax.');
    opt('beStart', !ok ? wait : o.U ? 'See the time to earn it back in the numbers.' : 'Type your expected sales to see how long it takes.', 'Optional. A one-time cost to earn back from profit.');
    setNote('beWordNote', $('beWord').value.trim() ? (o.word !== 'unit' ? 'Results now count ' + o.units + '.' : '') : 'Optional. Such as cup, hour or seat.');
    ['beFixRows', 'beVarRows'].forEach(function (box) {
      rows(box).forEach(function (d) { var q = read(d.id + 'a', { name: 'This amount', ex: '1,200', max: 1e12 }); var inside = find === (box === 'beFixRows' ? 'fixed' : 'var'), each = money(q.v || 0) + (box === 'beFixRows' ? ' ' + P : ' for each ' + o.word); setNote(d.id + 'note', q.v > 0 ? (inside ? 'Counted inside the answer: ' + each + '.' : 'Added: ' + each + '.') : q.msg ? '' : $(d.id + 'n').value.trim() ? 'Type an amount to add it.' : find === (box === 'beFixRows' ? 'fixed' : 'var') ? 'Counted inside the answer.' : 'Added to the total above.'); });
    });
    rows('beProdRows').forEach(function (d) {
      var k = -1; if (o.mix) o.mix.forEach(function (q, i) { if (q.id === d.id) k = i; });
      setNote(d.id + 'note', k >= 0 ? 'In the result: ' + n2(o.mix[k].w) + ' in the mix.' : find !== 'units' ? 'Several products work when you are finding break-even sales.' : !ok ? wait : 'Type its price and cost to include it.');
    });
    var has = rows('beProdRows').length > 0;
    show('beMixF', has && find === 'units');
    setNote('beMixNote', has && find === 'units' ? ($('beMix').value.trim() ? (o.mix ? 'Mix of ' + o.mix.map(function (q) { return n2(q.w); }).join(' : ') + '.' : 'Used once another product has a price and cost.') : 'Empty means 1.') : '');
    setNote('beProdNote', find !== 'units' ? 'Several products work when you are finding break-even sales.' : '');
    if (ok && o.mix) { setNote('bePriceNote', 'The main product. Average of the mix: ' + money(o.p) + '.'); }
  }

  /* ---------- result ---------- */
  function render() {
    var find = $('beFind').value || 'units';
    show('beFixedF', find !== 'fixed'); show('beVarF', find !== 'var'); show('beHowF', find === 'units' || find === 'fixed');
    var how = find === 'var' || find === 'price' ? 'price' : st.how;
    show('bePriceF', find !== 'price' && how === 'price'); show('beMarginF', find !== 'price' && how === 'margin'); show('beMarkupF', find !== 'price' && how === 'markup');
    show('beProdBlock', find === 'units');
    var o = readAll(), P = PER[o.per][0];
    $('beFixedLab').textContent = 'Fixed costs ' + P; $('beUnitsLab').textContent = 'Units you expect to sell ' + P; $('beTargetLab').textContent = 'Profit you want ' + P;
    var lab = find === 'units' ? 'Break-even ' + o.units + ' ' + P : find === 'price' ? 'Price you need to charge' : find === 'var' ? 'Most one ' + o.word + ' can cost you' : 'Most your fixed costs can be ' + P;
    if (o.empty) {
      $('beLab').textContent = lab; $('beBig').textContent = '—'; $('beBig').parentNode.classList.remove('cc-long'); $('beSub').textContent = o.empty; $('beBody').style.display = 'none';
      $('beMLab').textContent = lab; $('beMVal').textContent = '—';
      var hh = o.req || o.soft; if (hh) setHint(hh.msg, hh.at); else setHint('');
      MODEL = null; notes(o); return;
    }
    var big = find === 'units' ? n2(o.beUnits) : money(find === 'price' ? o.p : find === 'var' ? o.v : o.F);
    $('beLab').textContent = lab; $('beBig').textContent = big; $('beBig').parentNode.classList.toggle('cc-long', big.length > 13);
    $('beSub').textContent = find === 'units' ? money(o.beRev) + ' in sales ' + P : (o.T > 0 ? 'to make ' + money(o.r.beTarget.v) + ' profit ' : 'to break even ') + 'at ' + n2(o.U) + ' ' + (o.U === 1 ? o.word : o.units) + ' ' + P;
    $('beBody').style.display = ''; $('beMLab').textContent = lab; $('beMVal').textContent = big;
    if (o.soft) setHint(o.soft.msg, o.soft.at); else setHint('');

    var tip;
    if (find === 'units') {
      if (o.F === 0) tip = 'With no fixed costs, every ' + o.word + ' sold above its cost is profit.';
      else tip = 'Each ' + o.word + ' leaves ' + money(o.cm) + ' after its own cost. Sell ' + n2(o.beUnits) + ' ' + (o.beUnits === 1 ? o.word : o.units) + ' ' + P + ' to cover ' + money(o.F) + ' of fixed costs.';
    } else if (find === 'price') tip = 'Charge ' + money(o.p) + ' and ' + n2(o.U) + ' sales cover ' + money(o.F) + ' of fixed costs' + (o.T > 0 ? ' and your profit' : '') + '.';
    else if (find === 'var') tip = 'At ' + money(o.p) + ' each, one ' + o.word + ' may cost up to ' + money(o.v) + '.';
    else tip = 'At ' + money(o.p) + ' each, ' + n2(o.U) + ' sales can carry ' + money(o.F) + ' of fixed costs.';
    if (o.U && find === 'units') tip += o.profit >= 0 ? ' At your sales you make ' + money(o.profit) + ' profit.' : ' At your sales you lose ' + money(-o.profit) + '.';
    $('beTip').textContent = tip;

    /* the numbers */
    var num = [['Left from each ' + o.word + (o.mix ? ' (average)' : '') + ' after its cost', money(o.cm)], ['Contribution margin ratio', pct(o.ratio * 100)]];
    if (o.v > 0) num.push(['Markup on the unit cost', pct(o.cm / o.v * 100)]);
    if (find === 'var' && o.vr.sum > 0) num.push(['Left for other unit costs after your lines', money(o.v - o.vr.sum)]);
    if (find === 'fixed' && o.fx.sum > 0) num.push(['Left for other fixed costs after your lines', money(o.F - o.fx.sum)]);
    num.push(['Break-even ' + o.units + ', exact', n2(o.be)], ['Break-even sales', money(o.beRev)]);
    if (o.T > 0 && find === 'units') num.push([o.units.charAt(0).toUpperCase() + o.units.slice(1) + ' for your profit', n2(E.ceilU((o.F + o.T) / o.cm))], ['Sales for your profit', money((o.F + o.T) / o.ratio)]);
    if (o.U) {
      var saf = o.U - o.be;
      num.push([o.profit >= 0 ? 'Profit at your sales' : 'Loss at your sales', money(Math.abs(o.profit))]);
      if (o.tax > 0 && o.profit > 0) num.push(['Profit after tax', money(o.profit * (1 - o.tax / 100))]);
      num.push([saf >= 0 ? 'Safety margin, ' + o.units : 'Short of break-even, ' + o.units, n2(Math.abs(saf))], [saf >= 0 ? 'Safety margin, share of sales' : 'Short, share of sales', pct(Math.abs(saf) / o.U * 100)]);
      if (o.profit > 0.004) num.push(['Operating leverage', n2(o.cm * o.U / o.profit)]);
      if (o.F > 0) num.push(['Time at your pace to cover fixed costs', n2(o.be / o.U) + ' ' + PER[o.per][o.be / o.U === 1 ? 1 : 2]]);
    }
    if (o.start && o.U) { var net = o.profit * (o.profit > 0 ? 1 - o.tax / 100 : 1); num.push([PER[o.per][2].charAt(0).toUpperCase() + PER[o.per][2].slice(1) + ' to earn back ' + money(o.start), net > 0.004 ? n2(o.start / net) : 'Never at these sales']); }
    tbl('beNumT', null, num);

    draw(o);

    /* at break-even and at your sales */
    var lines = [['Sales', function (u) { return o.p * u; }], ['Unit costs', function (u) { return o.v * u; }], ['Left after unit costs', function (u) { return o.cm * u; }], ['Fixed costs', function () { return o.F; }], ['Profit', function (u) { return o.cm * u - o.F; }]];
    var cell = function (f, u) { var s = o.p * u; return money(f(u)) + (s > 0 ? ' (' + pct(f(u) / s * 100) + ')' : ''); };
    show('beStmtWrap', o.be > 0 || !!o.U);
    tbl('beStmtT', ['Line', 'At break-even'].concat(o.U ? ['At your sales'] : []), lines.map(function (l) { return [l[0], cell(l[1], o.be)].concat(o.U ? [cell(l[1], o.U)] : []); }));
    setNote('beStmtKey', 'In brackets: share of sales.');

    /* products */
    show('beMixWrap', !!o.mix);
    if (o.mix) tbl('beMixT', ['Product', 'Price', 'Unit cost', 'Sell'], o.mix.map(function (q, i) { return [esc(q.name), money(q.p), money(q.v), n2(o.per_units[i])]; }).concat([['All', money(o.p), money(o.v), n2(o.beUnits)]]));

    /* what if */
    var wi = [['Price 10% lower', 0.9, 1, 1], ['Price 10% higher', 1.1, 1, 1], ['Unit cost 10% lower', 1, 0.9, 1], ['Unit cost 10% higher', 1, 1.1, 1], ['Fixed costs 10% lower', 1, 1, 0.9], ['Fixed costs 10% higher', 1, 1, 1.1]];
    tbl('beWhatT', ['If', 'Break-even ' + o.units].concat(o.U ? ['Profit at your sales'] : []), wi.map(function (w) {
      var p = o.p * w[1], v = o.v * w[2], F = o.F * w[3], c = p - v;
      return [w[0], c > 0 ? n2(E.ceilU(F / c)) : 'Never'].concat(o.U ? [money(c * o.U - F)] : []);
    }));

    /* sales levels */
    var lv = o.be > 0;
    show('beVolWrap', lv);
    if (lv) tbl('beVolT', [o.units.charAt(0).toUpperCase() + o.units.slice(1), 'Sales', 'Total cost', 'Profit'], [25, 50, 75, 100, 125, 150, 200].map(function (k) { var u = o.be * k / 100; u = k === 100 ? u : Math.round(u); return [n2(u), money(o.p * u), money(o.F + o.v * u), money(o.cm * u - o.F)]; }), [null, null, null, 'be-on', null, null, null]);

    $('beCopyTxt').textContent = lab + ': ' + big + '. ' + tip + ' calcthis.co/break-even-calculator/';
    var how2 = [];
    if (o.how === 'margin' && !o.mix) how2.push('Price = unit cost ' + money(o.v) + ' ÷ (1 − ' + pct(o.r.beMargin.v) + ') = ' + money(o.p) + '.');
    if (o.how === 'markup' && !o.mix) how2.push('Price = unit cost ' + money(o.v) + ' × (1 + ' + pct(o.r.beMarkup.v) + ') = ' + money(o.p) + '.');
    if (o.mix) how2.push('Average unit: price ' + money(o.p) + ', cost ' + money(o.v) + ', weighted by the units in the mix.');
    var tt = o.T > 0 ? ' + ' + money(o.T) : '';
    if (find === 'price') how2.push('Price = unit cost ' + money(o.v) + ' + (' + money(o.F) + tt + ') ÷ ' + n2(o.U) + ' = ' + money(o.p) + '.');
    else if (find === 'var') how2.push('Unit cost = price ' + money(o.p) + ' − (' + money(o.F) + tt + ') ÷ ' + n2(o.U) + ' = ' + money(o.v) + '.');
    else if (find === 'fixed') how2.push('Fixed costs = (' + money(o.p) + ' − ' + money(o.v) + ') × ' + n2(o.U) + (o.T > 0 ? ' − ' + money(o.T) : '') + ' = ' + money(o.F) + '.');
    if (o.tax > 0 && o.T > 0) how2.push('Profit before tax = ' + money(o.r.beTarget.v) + ' ÷ (1 − ' + pct(o.tax) + ') = ' + money(o.T) + '.');
    how2.push('Contribution margin = ' + money(o.p) + ' − ' + money(o.v) + ' = ' + money(o.cm) + '.');
    how2.push('Break-even ' + o.units + ' = ' + money(o.F) + ' ÷ ' + money(o.cm) + ' = ' + n2(o.be) + (o.beUnits !== o.be ? (o.mix ? ', and each product rounded up to whole ' + o.units + ' gives ' + n2(o.beUnits) : ', rounded up to whole ' + o.units) : '') + '.');
    $('beSteps').innerHTML = how2.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    notes(o);
    fit();
  }

  /* ---------- controls ---------- */
  function segSet(v) { st.how = v; [].forEach.call($('beHow').children, function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  [].forEach.call($('beHow').children, function (b) { b.addEventListener('click', function () { segSet(b.getAttribute('data-v')); render(); }); });
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('beCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('beCur'));
    $('beCur').querySelector('.csel-val').textContent = 'USD';
  })();
  ['beFind', 'bePer'].forEach(function (id) { CalcThis.initCsel($(id)); $(id).addEventListener('change', function () { st.slid = null; render(); }); });
  $('beCur').addEventListener('change', function () { st.cur = $('beCur').value || 'USD'; st.dec = decOf(st.cur); $('beCur').querySelector('.csel-val').textContent = st.cur; render(); });
  $('beFixed').closest('.card').addEventListener('input', function (ev) { if (!ev.target.closest('.csel')) { st.slid = null; render(); } });
  $('beSlide').addEventListener('input', function () { st.slid = $('beSlide').value / 1000; slide(); });
  function setSel(id, v) { var b = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (b && $(id).value !== v) b.click(); }
  function resetAdv() { ADVIDS.concat(['beMix']).forEach(function (id) { $(id).value = ''; }); ['beFixRows', 'beVarRows', 'beProdRows'].forEach(function (b) { if ($(b).contains(H)) $(b).parentNode.appendChild(H); $(b).innerHTML = ''; }); }
  function clearMain() { ['beFixed', 'bePrice', 'beMargin', 'beMarkup', 'beVar', 'beUnits'].forEach(function (id) { $(id).value = ''; }); segSet('price'); setSel('beFind', 'units'); setSel('bePer', 'month'); st.slid = null; }
  [].forEach.call(document.querySelectorAll('.be-ex [data-ex]'), function (bt) {
    bt.addEventListener('click', function () {
      var p = bt.getAttribute('data-ex').split(':');
      clearMain(); resetAdv();
      $('beFixed').value = p[0]; $('bePrice').value = p[1]; $('beVar').value = p[2]; $('beUnits').value = p[3]; render();
    });
  });
  $('beAddFix').addEventListener('click', function () { addRow('fx'); });
  $('beAddVar').addEventListener('click', function () { addRow('vr'); });
  $('beAddProd').addEventListener('click', function () { addRow('pr'); });
  $('beClear').addEventListener('click', function () { clearMain(); resetAdv(); render(); });
  $('beAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('beAdvBtn').classList.toggle('open', st.adv); $('beAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('beAdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  window.addEventListener('resize', fit);
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
/* BREAKEVEN:END */
