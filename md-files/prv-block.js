/* PRESENTVAL:BEGIN */
/* =========================================================
   PRESENT VALUE calculator (/present-value-calculator/). Competitors opened live (2026-12-26): calculator.net (FV, N, I/Y -> PV; PMT per period start/end -> PV, schedule, pie),
   Omnicalculator (FV, periods, rate, currency). Notes: md-files/calcthis-presentvalue-research.md.
   Model: the discount rate is a nominal yearly rate compounded comp times a year -> effective yearly rate re = (1 + r/m)^m - 1 (continuous: e^r - 1). A lump sum FV arrives at the end of the time
   (years T): FV / (1 + re)^T. Payments come P times a year (weekly 52, every two weeks 26, monthly 12, quarterly 4, yearly 1), n = floor(T x P) of them, at the end of each period (or the start);
   payment k is worth PMT x (1 + g)^(year of k) / (1 + re)^t with t = k / P (start: (k - 1) / P); g = yearly rise of the payment. Forever = a perpetuity (closed form per year block).
   Any one of present value, future amount, payment, rate or time can be solved from the others.
   ========================================================= */
/* PRV-ENGINE:START */
CalcThis.prvEngine = (function () {
  var PER = { none: 0, weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, annual: 1 };
  var CP = { annual: 1, semi: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365 };
  function eff(rate, comp) { if (comp === 'cont') return Math.exp(rate) - 1; var m = CP[comp] || 1; return Math.pow(1 + rate / m, m) - 1; }
  /* o: fv, pmt, freq, begin, grow (decimal a year), rate (decimal a year), comp, years, forever */
  function pv(o) {
    var re = eff(o.rate || 0, o.comp || 'annual'), P = PER[o.freq || 'none'], T = o.years || 0, g = o.grow || 0, v = 0, pm = o.pmt || 0, k, n, yr, t;
    if (!o.forever) v += (o.fv || 0) / Math.pow(1 + re, T);
    if (P > 0 && pm > 0) {
      if (o.forever) {
        var A = 0, j; for (j = 1; j <= P; j++) A += pm / Math.pow(1 + re, (j - (o.begin ? 1 : 0)) / P);
        var q = (1 + g) / (1 + re); if (q >= 1) return Infinity;
        return A / (1 - q);
      }
      n = Math.floor(T * P + 1e-9);
      for (k = 1; k <= n; k++) { yr = Math.floor((k - 1) / P); t = (k - (o.begin ? 1 : 0)) / P; v += pm * Math.pow(1 + g, yr) / Math.pow(1 + re, t); }
    }
    return v;
  }
  /* yearly buckets for the chart and table; the lump sum sits in the year it arrives */
  function detail(o) {
    var re = eff(o.rate || 0, o.comp || 'annual'), P = PER[o.freq || 'none'], T = o.years || 0, g = o.grow || 0, pm = o.pmt || 0, yrs = [], nom = 0, tot = 0, k, n, yr, t, a, d, cnt = 0;
    function bucket(y) { while (yrs.length <= y) yrs.push({ y: yrs.length + 1, nom: 0, pv: 0 }); return yrs[y]; }
    if (P > 0 && pm > 0) {
      n = o.forever ? Math.min(40 * P, 40 * 52) : Math.floor(T * P + 1e-9);
      for (k = 1; k <= n; k++) { yr = Math.floor((k - 1) / P); t = (k - (o.begin ? 1 : 0)) / P; a = pm * Math.pow(1 + g, yr); d = a / Math.pow(1 + re, t); bucket(yr).nom += a; bucket(yr).pv += d; nom += a; tot += d; cnt++; }
    }
    var lump = 0;
    if (!o.forever && (o.fv || 0) > 0) { lump = o.fv / Math.pow(1 + re, T); var by = Math.max(0, Math.ceil(T - 1e-9) - 1); bucket(by).nom += o.fv; bucket(by).pv += lump; nom += o.fv; tot += lump; }
    var run = 0; yrs.forEach(function (q) { run += q.pv; q.run = run; });
    return { re: re, P: P, n: cnt, yrs: yrs, nom: nom, pv: o.forever ? pv(o) : tot, lump: lump };
  }
  function solvePmt(o, target) { var a = pv(Object.assign({}, o, { pmt: 0 })), b = pv(Object.assign({}, o, { pmt: 1 })) - a; if (!(b > 0)) return null; return (target - a) / b; }
  function solveFV(o, target) { var a = pv(Object.assign({}, o, { fv: 0 })), b = 1 / Math.pow(1 + eff(o.rate || 0, o.comp || 'annual'), o.years || 0); return (target - a) / b; }
  function solveRate(o, target) {
    var lo = 0, hi = 1, i;
    if (pv(Object.assign({}, o, { rate: 0 })) < target) return { low: true };
    if (pv(Object.assign({}, o, { rate: hi })) > target) return { high: true };
    for (i = 0; i < 100; i++) { var mid = (lo + hi) / 2; if (pv(Object.assign({}, o, { rate: mid })) > target) lo = mid; else hi = mid; }
    return { rate: (lo + hi) / 2 };
  }
  /* time: no payments -> real years from the logarithm; with payments -> the first whole payment count where the value crosses the target */
  function solveYears(o, target) {
    var P = PER[o.freq || 'none'], pm = o.pmt || 0, re = eff(o.rate || 0, o.comp || 'annual');
    if (P === 0 || !(pm > 0)) { if (!(o.fv > target) || !(re > 0)) return null; return Math.log(o.fv / target) / Math.log(1 + re); }
    var s0 = Math.sign(pv(Object.assign({}, o, { years: 0 })) - target), n;
    if (s0 === 0) return 0;
    for (n = 1; n <= 100 * P; n++) { var f = pv(Object.assign({}, o, { years: n / P })) - target; if (f === 0 || Math.sign(f) !== s0) return n / P; }
    return null;
  }
  return { PER: PER, CP: CP, eff: eff, pv: pv, detail: detail, solvePmt: solvePmt, solveFV: solveFV, solveRate: solveRate, solveYears: solveYears };
})();
/* PRV-ENGINE:END */

CalcThis.initPresentValueCalc = function () {
  var E = CalcThis.prvEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('prvFind')) return;
  var st = { when: 'end', forever: false, adv: false, cur: 'USD', dec: 2, every: false };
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
  var TUM = { years: 12, months: 1, days: 12 / 365.25 }, TUW = { years: 'year', months: 'month', days: 'day' };
  var H = $('prvHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function m2(x) { return money(x, st.dec, Math.pow(10, -st.dec) / 2); }
  function mY(x) { var a = Math.abs(x), sg = x < -0.5 ? '\u2212' : ''; if (a >= 1e12) return sg + cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return sg + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e7) return sg + cpk(Math.round(a / 1e5) / 10 + 'M'); return sg + cpk(grp(Math.round(a), 0)); }
  function pf(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; var neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function span(mo) { var y = Math.floor(mo / 12 + 1e-9), m = Math.round(mo - y * 12); if (m === 12) { y++; m = 0; } return (y ? plural(y, 'year') : '') + (y && m ? ' ' : '') + (m || !y ? plural(m, 'month') : ''); }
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
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  var SPEC = {
    prvPV: { name: 'The value today', ex: '8000' }, prvFV: { name: 'The future amount', ex: '10000' }, prvRate: { name: 'The discount rate', ex: '6', pc: true, max: 100, maxText: 'no more than 100%' },
    prvPmt: { name: 'The payment', ex: '500' }, prvGrow: { name: 'The yearly rise', ex: '3', pc: true, max: 100, maxText: 'no more than 100%' },
    prvInfl: { name: 'The inflation rate', ex: '2.5', pc: true, max: 100, maxText: 'no more than 100%' }, prvLump: { name: 'The lump sum', ex: '8000' }
  };
  var FREQ = { none: '', weekly: 'week', biweekly: 'two weeks', monthly: 'month', quarterly: 'quarter', annual: 'year' };
  var COMPN = { annual: 'once a year', semi: 'twice a year', quarterly: 'quarterly', monthly: 'monthly', weekly: 'weekly', daily: 'daily', cont: 'continuously' };
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function shortM(x) { var a = Math.abs(x), s = x < 0 ? '\u2212' : ''; if (a >= 1e9) return s + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return s + cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return s + cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return s + cpk(Math.round(a / 100) / 10 + 'K'); return s + cpk(String(Math.round(a))); }

  /* ---------- picture: what each year's money is worth today ---------- */
  function drawChart(D, forever) {
    var ys = D.yrs, grpN = Math.ceil(ys.length / 40), cols = [], i, k;
    for (i = 0; i < ys.length; i += grpN) { var c = { y0: ys[i].y, y1: ys[i].y, nom: 0, pv: 0 }; for (k = i; k < Math.min(ys.length, i + grpN); k++) { c.nom += ys[k].nom; c.pv += ys[k].pv; c.y1 = ys[k].y; } cols.push(c); }
    var top = 0; cols.forEach(function (q) { top = Math.max(top, q.nom); }); top = top || 1;
    var W = 340, Ht = 240, L = Math.max(58, shortM(top).length * 8.5 + 8), Rr = 10, Tp = 12, B = 34, pw = W - L - Rr, ph = Ht - Tp - B, bw = Math.max(2, pw / cols.length * 0.7);
    function X(j) { return L + (j + 0.5) / cols.length * pw; }
    function Y(v) { return Tp + ph - v / top * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Money received each year and what it is worth today" class="prv-svg">';
    [0, top / 2, top].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + shortM(v) + '</text>'; });
    cols.forEach(function (q, j) {
      var x = X(j) - bw / 2;
      s += '<rect class="prv-nom" x="' + x.toFixed(1) + '" y="' + Y(q.nom).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, q.nom / top * ph).toFixed(1) + '" fill="#D4AC6C"/>';
      s += '<rect class="prv-pvb" x="' + x.toFixed(1) + '" y="' + Y(q.pv).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, q.pv / top * ph).toFixed(1) + '" fill="#37503F"/>';
    });
    var last = cols[cols.length - 1];
    s += '<text x="' + L + '" y="' + (Ht - 10) + '" text-anchor="start" font-size="14" fill="#6B5F52">Year ' + cols[0].y0 + '</text><text x="' + (W - Rr) + '" y="' + (Ht - 10) + '" text-anchor="end" font-size="14" fill="#6B5F52">Year ' + last.y1 + (forever ? '…' : '') + '</text></svg>';
    var key = '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Worth today</span><span><b class="prv-sw prv-later"></b>Amount you receive</span></div>';
    $('prvChart').innerHTML = s + key;
  }

  function render() {
    var f = $('prvFind').value || 'pv';
    var comp = $('prvComp').value || 'annual', freq = $('prvPF').value || 'annual', tu = $('prvTU').value || 'years';
    ['prvPVw', 'prvFVw', 'prvRatew'].forEach(function (id) { show(id, true); });
    if (f === 'pv') show('prvPVw', false);
    if (f === 'fv') show('prvFVw', false);
    if (f === 'rate') show('prvRatew', false);
    show('prvTw', f !== 'n'); show('prvPmtw', f !== 'pmt');
    show('prvAdv', st.adv);
    var soft = null, softOpt = null, partial = null, g = {}, ids = ['prvPV', 'prvRate', 'prvT', 'prvPmt', 'prvFV', 'prvGrow', 'prvInfl', 'prvLump'];
    var maxT = Math.floor(1200 / TUM[tu] + 1e-9);
    ids.forEach(function (id) {
      var r = read(id, id === 'prvT' ? { name: 'The time', ex: '10', max: maxT, maxText: tu === 'years' ? 'no more than 100 years' : 'no more than ' + grp(maxT, 0) + ' ' + TUW[tu] + 's (100 years)' } : SPEC[id]), opt = id === 'prvGrow' || id === 'prvInfl' || id === 'prvLump' || id === 'prvPmt';
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg + ' It is left out for now.', at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var hidden = { pv: 'prvPV', fv: 'prvFV', n: 'prvT', rate: 'prvRate' }[f];
    if (hidden) { delete g[hidden]; if (soft && soft.at === hidden) soft = null; if (partial === hidden) partial = null; }
    if (f === 'pmt') delete g.prvPmt;
    var forever = st.forever, infl = (g.prvInfl || 0) / 100, grow = (g.prvGrow || 0) / 100;
    if (forever && grow > 0 && g.prvRate !== undefined && f !== 'rate' && (1 + grow) / (1 + E.eff(g.prvRate / 100, comp)) >= 1) { if (!softOpt) softOpt = { msg: 'For payments that never end the yearly rise must be below the discount rate. It is left out for now.', at: 'prvGrow' }; grow = 0; }
    var years = g.prvT === undefined ? null : g.prvT * TUM[tu] / 12;
    var P = E.PER[freq], payOn = P > 0 && (g.prvPmt || 0) > 0;
    var o = { fv: g.prvFV || 0, pmt: g.prvPmt || 0, freq: freq, begin: st.when === 'start', grow: grow, rate: (g.prvRate || 0) / 100, comp: comp, years: years || 0, forever: forever };
    /* notes */
    setNote('prvPVNote', g.prvPV !== undefined ? (g.prvPV > 0 ? 'You want it to be worth ' + m2(g.prvPV) + ' today.' : 'The value today must be above zero.') : 'What the future money has to be worth today. Needed to solve for the other boxes.');
    setNote('prvFVNote', g.prvFV !== undefined ? (g.prvFV > 0 ? (forever ? 'Payments never end, so a final amount is not used.' : 'You receive ' + m2(g.prvFV) + ' at the end.') : 'The future amount must be above zero.') : 'The one amount you receive at the end of the time. Optional if you add payments below.');
    var eff = g.prvRate !== undefined ? E.eff(g.prvRate / 100, comp) * 100 : null;
    setNote('prvRateNote', g.prvRate !== undefined ? pf(g.prvRate) + ' a year, added ' + COMPN[comp] + ', is an effective ' + pf(eff) + ' a year.' : 'The yearly return you could earn instead, or the rate you use to value later money. Type 0 for none.');
    setNote('prvTNote', forever ? 'Payments go on forever, so the time is not used.' : (g.prvT !== undefined ? (g.prvT > 0 ? (tu === 'years' ? plural(g.prvT, 'year') + ' = ' + grp(Math.round(g.prvT * 12), 0) + ' months.' : plural(g.prvT, TUW[tu]) + ' = ' + (Math.round(years * 1000) / 1000) + ' years.') : 'The time must be above zero.') : 'How long until the money arrives.'));
    setNote('prvPmtNote', g.prvPmt !== undefined ? (freq === 'none' ? 'Pick how often the payment comes (below).' : (forever ? plural(P, 'payment') + ' of ' + m2(g.prvPmt) + ' a year, for ever.' : (years === null ? 'Type the time first to see how many payments fit.' : (function () { var n = Math.floor(years * P + 1e-9); return n ? plural(n, 'payment') + ' of ' + m2(g.prvPmt) + (grow > 0 ? ' (rising ' + pf(grow * 100) + ' a year)' : ' = ' + m2(n * g.prvPmt)) + ' in all.' : 'Not even one payment fits in that time, so none is counted.'; })()))) : 'Optional. An amount you receive each time. Pick how often below.');
    setNote('prvGrowNote', g.prvGrow !== undefined ? (payOn ? 'Each year the payment rises ' + pf(g.prvGrow) + ': from ' + m2(g.prvPmt) + ' to ' + m2(g.prvPmt * (1 + grow)) + ' in year 2.' : 'Used only with payments. Type a payment and how often first.') : 'Optional. How much the payment goes up each year, such as with a pay rise.');
    setNote('prvInflNote', g.prvInfl !== undefined ? (g.prvInfl > 0 ? 'Shown as extra rows: the same money valued at this inflation rate alone.' : 'No inflation, so today\'s buying power is the same.') : 'Optional. The yearly price rise, to show what the money buys today.');
    setNote('prvLumpNote', g.prvLump !== undefined ? (f === 'pv' ? (g.prvLump > 0 ? 'Compared with the value of the payments below.' : 'The lump sum must be above zero.') : 'The lump sum is compared when you find the present value.') : 'Optional. A lump sum offered today instead, to see which is worth more.');
    var needTxt = { pv: 'Type the discount rate, the time and the amount you will receive (or a payment).', fv: 'Type the value today, the discount rate and the time.', pmt: 'Type the value today, the discount rate and the time.', n: 'Type the value today, the discount rate and the amount you will receive (or a payment).', rate: 'Type the value today, the time and the amount you will receive (or a payment).' }[f];
    var LAB = { pv: 'Present value', fv: 'Future amount needed', pmt: 'Payment needed each period', n: 'Time needed', rate: 'Discount rate' }[f];
    var MLAB = { pv: 'Present value', fv: 'Future amount', pmt: 'Payment needed', n: 'Time needed', rate: 'Rate' }[f];
    function none(msg, at) {
      $('prvLab').textContent = LAB; $('prvBig').textContent = '—'; $('prvBig').parentNode.classList.remove('cc-long'); $('prvSub').textContent = msg || needTxt; $('prvBody').style.display = 'none';
      $('prvMLab').textContent = MLAB; $('prvMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = [];
    if (f !== 'rate' && g.prvRate === undefined) miss.push('the discount rate');
    if (f !== 'n' && !forever && g.prvT === undefined) miss.push('the time');
    if (f !== 'pv' && g.prvPV === undefined) miss.push('the value today');
    if (f === 'pmt' && freq === 'none') { none('Pick how often the payment comes (below) to find the payment.', null); return; }
    if (forever && !payOn && f !== 'pmt') { none('Payments that never end need a payment amount and how often it comes.', 'prvPmt'); return; }
    if ((f === 'pv' || f === 'rate' || f === 'n') && g.prvFV === undefined && !payOn && !(forever && payOn)) miss.push('the amount you will receive or a payment');
    if (miss.length) { none('Type ' + miss.join(', ') + '.', null); return; }
    if (!forever && years !== null && years <= 0 && f !== 'n') { none('The time must be above zero.', 'prvT'); return; }
    if (g.prvPV !== undefined && f !== 'pv' && g.prvPV <= 0) { none('The value today must be above zero.', 'prvPV'); return; }
    if (forever && (f === 'fv' || f === 'n')) { none('A payment that never ends has no final amount and no time. Pick another box to find, or set the payments to last for the time above.', null); return; }
    var big, sub, badMsg = null, res = Object.assign({}, o);
    if (f === 'fv') { var fv = E.solveFV(o, g.prvPV); if (!(fv > 0)) badMsg = 'The payments alone are already worth ' + m2(g.prvPV) + ' or more today, so no final amount is needed.'; else res.fv = fv; }
    if (f === 'pmt') { var pm = E.solvePmt(o, g.prvPV); if (pm === null || !(pm > 0)) badMsg = pm === null ? 'No payment changes the result with these numbers. Check the rate and the time.' : 'The final amount alone is already worth ' + m2(g.prvPV) + ' or more today, so no payment is needed.'; else res.pmt = pm; }
    if (f === 'rate') { var rr = E.solveRate(o, g.prvPV); if (rr.low) badMsg = 'Even at 0% the money is worth less than ' + m2(g.prvPV) + ' today. Lower the value today.'; else if (rr.high) badMsg = 'Even at 100% a year the money is worth more than ' + m2(g.prvPV) + ' today. Raise the value today.'; else res.rate = rr.rate; }
    if (f === 'n') { var yy = E.solveYears(o, g.prvPV); if (yy === null || !(yy > 0)) badMsg = yy === 0 ? 'The money is already worth ' + m2(g.prvPV) + ' today with no waiting.' : 'With these numbers the value never reaches ' + m2(g.prvPV) + ' in 100 years.'; else res.years = yy; }
    if (badMsg) { none(badMsg, null); return; }
    var V = (f === 'pv' || f === 'n') ? E.pv(res) : g.prvPV;
    if (!isFinite(V) && forever) { none('The payments rise at least as fast as the discount rate, so their value today has no limit. Lower the yearly rise or raise the rate.', 'prvGrow'); return; }
    if (!isFinite(V) || V >= 1e15 || (res.fv || 0) >= 1e15 || (res.pmt || 0) >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amount, the rate or the time.', null); return; }
    var D = E.detail(res), T = res.years;
    if (!D.yrs.length) { none('Nothing is received in that time: not even one payment fits and there is no final amount. Type an amount you will receive or a longer time.', 'prvFV'); return; }
    if (f === 'pv') { big = m2(V); sub = 'Worth ' + m2(V) + ' today: ' + (res.fv > 0 && !forever ? m2(res.fv) + ' in ' + span(T * 12) : '') + (res.fv > 0 && !forever && payOn ? ' plus ' : '') + (payOn ? m2(res.pmt) + ' every ' + FREQ[freq] + (forever ? ' for ever' : ' for ' + span(T * 12)) : '') + ' at ' + pf(res.rate * 100) + ' a year'; }
    else if (f === 'fv') { big = m2(res.fv); sub = 'Received in ' + span(T * 12) + ' to be worth ' + m2(g.prvPV) + ' today at ' + pf(res.rate * 100) + ' a year'; }
    else if (f === 'pmt') { big = m2(res.pmt); sub = 'Every ' + FREQ[freq] + (forever ? ' for ever' : ' for ' + span(T * 12)) + ' to be worth ' + m2(g.prvPV) + ' today at ' + pf(res.rate * 100) + ' a year'; }
    else if (f === 'n') { big = span(res.years * 12); sub = Math.abs(V - g.prvPV) < 0.005 ? 'Until the money is worth ' + m2(g.prvPV) + ' today at ' + pf(res.rate * 100) + ' a year' : 'The first point past ' + m2(g.prvPV) + ' today, at ' + m2(V) + ' (payments come in whole steps), at ' + pf(res.rate * 100) + ' a year'; }
    else { big = pf(res.rate * 100); sub = 'A year, added ' + COMPN[comp] + ', for the money to be worth ' + m2(g.prvPV) + ' today'; }
    $('prvLab').textContent = LAB; $('prvBig').textContent = big; $('prvBig').parentNode.classList.toggle('cc-long', big.length > 14); $('prvSub').textContent = sub;
    $('prvBody').style.display = ''; $('prvMLab').textContent = MLAB;
    var mv = f === 'pv' ? V : f === 'fv' ? res.fv : f === 'pmt' ? res.pmt : null; $('prvMVal').textContent = mv !== null && mv >= 1e9 ? cpk(mv >= 1e12 ? Math.round(mv / 1e11) / 10 + 'T' : Math.round(mv / 1e8) / 10 + 'B') : (mv !== null && mv >= 1e6 ? cpk(Math.round(mv / 1e5) / 10 + 'M') : (mv !== null && mv >= 1e5 ? cpk(grp(Math.round(mv), 0)) : big));
    var nom = D.nom, disc = nom - V;
    $('prvTip').textContent = forever ? 'Payments of ' + m2(res.pmt) + ' every ' + FREQ[freq] + ' for ever are worth ' + m2(V) + ' today at ' + pf(res.rate * 100) + ' a year.' : 'Money that adds up to ' + m2(nom) + ' over ' + span(T * 12) + ' is worth ' + m2(V) + ' today at ' + pf(res.rate * 100) + ' a year: ' + m2(disc) + ' is lost to waiting.';
    var realV = null, realTxt = '';
    if (g.prvInfl !== undefined && g.prvInfl > 0 && !forever) { realV = E.pv(Object.assign({}, res, { rate: infl, comp: 'annual' })); realTxt = m2(realV); }
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    drawChart(D, forever);
    setNote('prvChartKey', forever ? 'Each bar is one year of payments (the first 40 years). The dark part is what that money is worth today.' : 'Each bar is the money you receive in a year. The dark part is what it is worth today; the gold above it is lost to waiting.');
    /* lump sum compare */
    var cmpOn = f === 'pv' && g.prvLump !== undefined && g.prvLump > 0;
    show('prvCmpWrap', cmpOn);
    if (cmpOn) {
      var L = g.prvLump, be = E.solveRate(res, L), bt = be.rate !== undefined ? pf(be.rate * 100) + ' a year' : (be.low ? 'None' : 'Above 100% a year');
      tbl('prvCmpT', ['Option', 'Worth today'], [['The payments and amounts above', m2(V)], ['The lump sum today', m2(L)], ['Better to take', V > L + 0.005 ? 'The payments' : (L > V + 0.005 ? 'The lump sum' : 'Either, they are equal')], ['Difference', m2(Math.abs(V - L))], ['Rate where they are equal', bt]], ['', '', 'prv-sum', '', '']);
      setNote('prvCmpNote', be.rate !== undefined ? 'At any discount rate below the equal rate the payments win; above it the lump sum wins.' : (be.low ? 'None means the payments add up to less than the lump sum even at 0%, so the lump sum wins at every rate.' : 'Above 100% means the payments are worth more than the lump sum at any realistic rate.'));
    }
    var rows = [], cls = [];
    function row(a, b, c) { rows.push([a, b]); cls.push(c || ''); }
    if (res.fv > 0 && !forever) row('Amount at the end', m2(res.fv));
    if (payOn || f === 'pmt') row('Payments (' + (forever ? 'for ever' : plural(D.n, 'payment')) + ')', forever ? m2(res.pmt) + ' every ' + FREQ[freq] : m2(res.pmt) + ' every ' + FREQ[freq]);
    if (!forever) row('Total you receive', m2(nom));
    row('Present value', m2(V), 'prv-sum');
    if (!forever) row('Lost to waiting', m2(disc));
    if (!forever && (payOn || f === 'pmt') && P > 0) { var fvS = (V - D.lump) * Math.pow(1 + E.eff(res.rate, comp), T), payNom = nom - (res.fv > 0 ? res.fv : 0); row('Payments saved at this rate grow to', m2(fvS)); row('Interest on those savings', m2(fvS - payNom)); }
    if (realV !== null) { row('Same money valued at inflation alone', realTxt); row('Real discount rate', pf(((1 + E.eff(res.rate, comp)) / (1 + infl) - 1) * 100) + ' a year'); }
    if (!forever) row('Time', span(T * 12));
    row('Discount rate', pf(res.rate * 100) + ' a year'); row('Effective rate', pf(E.eff(res.rate, comp) * 100) + ' a year');
    if (!forever && nom > 0) row('Present value as a share', pf(V / nom * 100) + ' of the total');
    tbl('prvNumT', ['Item', 'Amount'], rows, cls);
    var yr = D.yrs.slice(0, 40), yrows = yr.map(function (q) { return [String(q.y), q.nom > 0 ? mY(q.nom) : '—', q.nom > 0 ? mY(q.pv) : '—', mY(q.run)]; });
    tbl('prvYearT', ['Year', 'You receive', 'Worth today', 'Running total'], yrows, null);
    setNote('prvYearKey', D.yrs.length > 40 ? 'The first 40 years are shown, in whole dollars.' : 'What you receive in that year, what it is worth today and the total so far. Whole dollars.');
    var nPay = (P > 0 && (res.pmt || 0) > 0) ? (forever ? 360 : Math.min(360, D.n)) : 0;
    show('prvEveryW', nPay > 0);
    $('prvEvery').textContent = st.every ? 'Hide every payment' : 'Show every payment';
    var showPay = nPay > 0 && st.every;
    show('prvPayT', showPay); show('prvPayKey', showPay); $('prvPayT').parentNode.style.display = showPay ? '' : 'none';
    show('prvYearT', !showPay); $('prvYearT').parentNode.style.display = showPay ? 'none' : ''; show('prvYearKey', !showPay);
    if (showPay) {
      var prow = [], reP = E.eff(res.rate, comp), runP = 0, kk, amtP, dfP, tP;
      for (kk = 1; kk <= nPay; kk++) { amtP = res.pmt * Math.pow(1 + grow, Math.floor((kk - 1) / P)); tP = (kk - (st.when === 'start' ? 1 : 0)) / P; dfP = amtP / Math.pow(1 + reP, tP); runP += dfP; prow.push([String(kk), m2(amtP), m2(dfP), m2(runP)]); }
      if (!forever && res.fv > 0) { runP += D.lump; prow.push(['At the end', m2(res.fv), m2(D.lump), m2(runP)]); }
      tbl('prvPayT', ['Payment', 'You receive', 'Worth today', 'Running total'], prow, null);
      var more = (forever ? 'Payments never end, so the first 360 are shown.' : (D.n > 360 ? 'The first 360 of ' + grp(D.n, 0) + ' payments are shown.' : 'Every payment, what it is worth today and the total so far.'));
      setNote('prvPayKey', more);
    }
    $('prvCopyTxt').textContent = 'Present value: ' + (f === 'pv' ? m2(V) : big) + ' (' + sub + '). Total received ' + (forever ? 'never ends' : m2(nom)) + ', present value ' + m2(V) + '. Estimate from calcthis.co/present-value-calculator/';
    var re = E.eff(res.rate, comp), how = ['Rate: ' + pf(res.rate * 100) + ' a year, added ' + COMPN[comp] + ' = effective ' + pf(re * 100) + ' a year.'];
    if (res.fv > 0 && !forever) how.push('The amount at the end is worth ' + m2(res.fv) + ' ÷ (1 + ' + pf(re * 100) + ')^' + (Math.round(T * 100) / 100) + ' = ' + m2(D.lump) + ' today.');
    if (payOn || f === 'pmt') how.push((forever ? 'Payments for ever' : plural(D.n, 'payment')) + ' of ' + m2(res.pmt) + ' come at the ' + (st.when === 'start' ? 'start' : 'end') + ' of every ' + FREQ[freq] + '; each is divided by (1 + ' + pf(re * 100) + ') for every year it has to wait' + (grow > 0 ? ' and rises ' + pf(grow * 100) + ' a year' : '') + '. Together they are worth ' + m2(V - D.lump) + ' today.');
    how.push('Present value = ' + m2(V) + '.');
    $('prvHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#prvBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  function segOf(id, setter) { [].forEach.call($(id).children, function (b) { b.addEventListener('click', function () { setter(b.getAttribute('data-v')); render(); }); }); }
  function markSeg(id, v) { [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  segOf('prvWhen', function (v) { st.when = v; markSeg('prvWhen', v); });
  segOf('prvForever', function (v) { st.forever = v === 'forever'; markSeg('prvForever', v); });
  $('prvFind').closest('.card').addEventListener('input', function () { render(); });
  ['prvFind', 'prvPF', 'prvComp', 'prvTU'].forEach(function (id) { $(id).addEventListener('change', render); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var ALL = ['prvPV', 'prvRate', 'prvT', 'prvPmt', 'prvFV', 'prvGrow', 'prvInfl', 'prvLump'];
  $('prvEx').addEventListener('click', function () {
    pickFirst('prvFind', 'pv'); $('prvFV').value = '10,000'; $('prvRate').value = '6'; $('prvT').value = '10'; $('prvPmt').value = '500'; pickFirst('prvPF', 'annual'); pickFirst('prvTU', 'years'); render();
  });
  $('prvEvery').addEventListener('click', function () { st.every = !st.every; render(); });
  $('prvClear').addEventListener('click', function () {
    ALL.forEach(function (id) { $(id).value = ''; }); st.every = false; st.when = 'end'; st.forever = false; markSeg('prvWhen', 'end'); markSeg('prvForever', 'fixed'); pickFirst('prvTU', 'years'); pickFirst('prvFind', 'pv'); pickFirst('prvPF', 'annual'); pickFirst('prvComp', 'annual'); render();
  });
  $('prvAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('prvAdvBtn').classList.toggle('open', st.adv); $('prvAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['prvGrow', 'prvInfl', 'prvLump'].forEach(function (id) { $(id).value = ''; }); st.forever = false; markSeg('prvForever', 'fixed'); pickFirst('prvComp', 'annual'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('prvCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('prvCur'));
    $('prvCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('prvCur').addEventListener('change', function () { st.cur = $('prvCur').value || 'USD'; st.dec = decOf(st.cur); $('prvCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* PRESENTVAL:END */
