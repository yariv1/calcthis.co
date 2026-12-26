/* CABR:BEGIN */
/* CABR-ENGINE:START */
CalcThis.cabEngine = (function () {
  /* FTB 2026 Tax Rate Schedules (tops of the 1, 2, 4, 6, 8, 9.3, 10.3, 11.3% brackets; 12.3% above) and the 2025 booklet */
  var RATES = [1, 2, 4, 6, 8, 9.3, 10.3, 11.3, 12.3];
  var D = {
    2026: { tops: { single: [11456, 27157, 42861, 59498, 75197, 384109, 460927, 768213], joint: [22912, 54314, 85722, 118996, 150394, 768218, 921854, 1536426], head: [22927, 54316, 70018, 86654, 102356, 522385, 626864, 1044771] }, std: { single: 5900, joint: 11800, head: 11800, sep: 5900 }, pex: 158, dep: 491 },
    2025: { tops: { single: [11079, 26264, 41452, 57542, 72724, 371479, 445771, 742953], joint: [22158, 52528, 82904, 115084, 145448, 742958, 891542, 1485906], head: [22173, 52530, 67716, 83805, 98990, 505208, 606251, 1010417] }, std: { single: 5706, joint: 11412, head: 11412, sep: 5706 }, pex: 153, dep: 475 }
  };
  /* exemption credits shrink above these AGI amounts (2025 booklet; 2026 amounts not yet published, so 2025 is used for both) */
  var PH = { single: 252203, sep: 252203, joint: 504411, head: 378310 };
  function tops(yr, st) { return D[yr].tops[st === 'sep' ? 'single' : st]; }
  function tax(ts, st, yr) {
    var t = tops(yr, st), lo = 0, rows = [], total = 0, marg = 0, i;
    for (i = 0; i < 9; i++) {
      var hi = i < 8 ? t[i] : Infinity, inb = Math.max(0, Math.min(ts, hi) - lo), tx = inb * RATES[i] / 100;
      rows.push({ lo: lo, hi: hi, rate: RATES[i], inb: inb, tax: tx }); total += tx;
      if (ts > lo || (ts === lo && i === 0)) marg = i;
      if (i < 8) lo = hi;
    }
    return { rows: rows, tax: total, idx: marg, rate: RATES[marg] };
  }
  function mh(ts) { return ts > 1000000 ? (ts - 1000000) * 0.01 : 0; }
  function credit(agi, st, yr, deps) {
    var n = 0, ex = agi - PH[st];
    if (ex > 0) n = Math.ceil(ex / (st === 'sep' ? 1250 : 2500));
    var red = 6 * n, p = st === 'joint' ? 2 : 1;
    return p * Math.max(0, D[yr].pex - red) + deps * Math.max(0, D[yr].dep - red);
  }
  /* o: { kind 'gross'|'taxable', amt, st, yr, itemized (number or null), deps, credits (bool) } */
  function calc(o) {
    var gross = null, ded = 0, pre = 0, ts, agi;
    if (o.kind === 'gross') { gross = o.amt; ded = o.itemized !== null && o.itemized !== undefined ? o.itemized : D[o.yr].std[o.st]; pre = o.pre || 0; ts = Math.max(0, gross - pre - ded); agi = Math.max(0, gross - pre); }
    else { ts = o.amt; agi = ts + D[o.yr].std[o.st]; }
    var b = tax(ts, o.st, o.yr), m = mh(ts), cr = o.credits ? Math.min(b.tax, credit(agi, o.st, o.yr, o.deps || 0)) : 0, total = b.tax - cr + m;
    var base = o.kind === 'gross' ? gross : ts;
    return { gross: gross, pre: pre, ded: ded, ts: ts, rows: b.rows, idx: b.idx, bracketTax: b.tax, mh: m, credit: cr, total: total, base: base, eff: base > 0 ? total / base * 100 : 0, marg: b.rate + (ts > 1000000 ? 1 : 0), keep: base - total };
  }
  return { RATES: RATES, D: D, PH: PH, tax: tax, mh: mh, credit: credit, calc: calc };
})();
/* CABR-ENGINE:END */

CalcThis.initCabCalc = function () {
  var E = CalcThis.cabEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cabAmt')) return;
  var st = { adv: false }, H = $('cabHint');
  var STAT = { single: 'Single', joint: 'Married filing jointly', sep: 'Married filing separately', head: 'Head of household' };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function n0(x) { return Math.round(Math.abs(x) + 1e-9).toLocaleString('en-US'); }
  function d0(x) { var r = Math.round(x + (x < 0 ? -1e-9 : 1e-9)); return (r < 0 ? '\u2212$' : '$') + Math.abs(r).toLocaleString('en-US'); }
  function d2(x) { var r = Math.round(x * 100 + (x < 0 ? -1e-6 : 1e-6)) / 100; return (r < 0 ? '\u2212$' : '$') + Math.abs(r).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pf(x) { return (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%'; }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); }); }
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[,\s]/g, '').replace(/^\u2212/, '-').replace(/^\$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (o.int && Math.floor(v) !== v) return { msg: o.name + ' must be a whole number, such as ' + o.ex + '.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + v0(o.max) + '.' };
    return { v: v };
  }
  function v0(x) { return x >= 1000 ? '$' + n0(x) : String(x); }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + (ci > 0 && !/^[\d$\u2212+\u2014-]/.test(c) ? ' class="txt"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function short(x) { if (x >= 1e6) return (Math.round(x / 1e5) / 10) + 'M'; if (x >= 1e3) return Math.round(x / 1e3) + 'K'; return String(x); }
  function range(r) { return r.hi === Infinity ? d0(r.lo) + ' and over' : d0(r.lo) + ' \u2013 ' + d0(r.hi); }

  function ladder(c) {
    var W = 300, Hh = 196, base = 140, maxH = 100, x0 = 6, cw = 30, gap = 2, s = '<svg class="cab-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Your income across the nine California brackets">', i;
    for (i = 0; i < 9; i++) {
      var r = c.rows[i], x = x0 + i * (cw + gap), h = r.rate / 12.3 * maxH, fr = r.inb > 0 ? (r.hi === Infinity ? 1 : Math.min(1, r.inb / (r.hi - r.lo))) : 0, cur = i === c.idx;
      s += '<rect x="' + x + '" y="' + (base - h).toFixed(4) + '" width="' + cw + '" height="' + h.toFixed(4) + '" rx="3" fill="#EFE6D3"/>';
      if (fr > 0) s += '<rect class="cab-fill" x="' + x + '" y="' + (base - h).toFixed(4) + '" width="' + (cw * fr).toFixed(4) + '" height="' + h.toFixed(4) + '" rx="3" fill="#37503F"/>';
      if (cur) s += '<rect class="cab-here" x="' + (x - 1) + '" y="' + (base - h - 1).toFixed(1) + '" width="' + (cw + 2) + '" height="' + (h + 2).toFixed(1) + '" rx="4" fill="none" stroke="#B5761F" stroke-width="3"/>';
      s += '<text x="' + (x + cw / 2) + '" y="' + (base - h - 7).toFixed(1) + '" text-anchor="middle" font-size="12" fill="#2B2620"' + (cur ? ' font-weight="700"' : '') + '>' + r.rate + '</text>';
      s += '<text x="' + (x + cw / 2) + '" y="' + (base + 16) + '" text-anchor="middle" font-size="12" fill="#6B5F52">' + (i === 0 ? '$0' : short(r.lo)) + '</text>';
    }
    var cx = x0 + c.idx * (cw + gap) + cw / 2;
    s += '<text x="' + cx.toFixed(1) + '" y="' + (base + 30) + '" text-anchor="middle" font-size="12" fill="#8F5C13">\u25B2</text><text x="' + (W / 2) + '" y="' + (base + 50) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#8F5C13">Your last dollar is taxed at ' + c.rows[c.idx].rate + '%</text>';
    s += '</svg>';
    $('cabLadder').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Income taxed in this bracket</span><span><b class="prv-sw" style="background:#EFE6D3"></b>Room left in it</span></div>';
  }

  function render() {
    var kind = segVal('cabKind') || 'gross', yr = segVal('cabYear') || '2026', ded = segVal('cabDed') || 'std', cr = segVal('cabCr') || 'yes', stt = $('cabStatus').value || 'single';
    show('cabAdv', st.adv); show('cabDedW', kind === 'gross');
    var gk = kind === 'gross';
    $('cabAmtLab').textContent = gk ? 'Income for the year' : 'Taxable income (Form 540, line 19)';
    var A = read('cabAmt', { name: gk ? 'Your income' : 'Taxable income', ex: '85000', max: 1e10 }), It = read('cabItem', { name: 'Itemized deductions', ex: '14000', max: 1e10 }), Dp = read('cabDep', { name: 'Dependents', ex: '2', int: true, max: 20 }), Pr = read('cabPre', { name: 'Pre-tax savings', ex: '6000', max: 1e10 });
    var soft = null;
    if (It.msg) soft = { msg: It.msg + ' It is left out for now.', at: 'cabItem' }; else if (Dp.msg) soft = { msg: Dp.msg + ' It is left out for now.', at: 'cabDep' }; else if (Pr.msg) soft = { msg: Pr.msg + ' It is left out for now.', at: 'cabPre' };
    var stdv = E.D[yr].std[stt], deps = Dp.v !== undefined ? Dp.v : 0, itz = gk && ded === 'item' && It.v !== undefined ? It.v : null;
    /* notes under every field */
    setNote('cabKindNote', gk ? 'Your pay is reduced by the deduction first, then taxed bracket by bracket.' : 'The amount is taxed as typed, with no deduction taken.');
    setNote('cabStatusNote', STAT[stt] + ': ' + (stt === 'joint' ? 'brackets are about twice as wide, standard deduction ' + d0(stdv) + ', two exemption credits.' : stt === 'head' ? 'brackets and standard deduction ' + d0(stdv) + ', one exemption credit.' : stt === 'sep' ? 'same brackets as single, standard deduction ' + d0(stdv) + '.' : 'standard deduction ' + d0(stdv) + ', one exemption credit.'));
    setNote('cabYearNote', yr === '2026' ? '2026 brackets, standard deduction and credits from the Franchise Tax Board.' : '2025 brackets, standard deduction and credits from the 2025 Form 540 booklet.');
    setNote('cabPreNote', !gk ? 'Not used: you typed taxable income.' : Pr.v !== undefined ? d0(Pr.v) + ' of 401(k) or IRA savings is taken off your income before the deduction.' : '');
    setNote('cabDedNote', gk ? (ded === 'item' ? (It.v === undefined ? 'Type your itemized deductions below; until then the standard deduction of ' + d0(stdv) + ' is used.' : 'Your itemized deductions replace the standard deduction.') : 'The standard deduction of ' + d0(stdv) + ' is taken.') : 'Not used: you typed taxable income, which is already after deductions.');
    setNote('cabItemNote', !gk ? 'Not used: you typed taxable income.' : ded !== 'item' ? (It.v !== undefined ? 'Not used while Standard is picked above.' : '') : (It.v !== undefined && It.v < stdv ? 'Your standard deduction of ' + d0(stdv) + ' is higher than this.' : It.v !== undefined ? 'Taken instead of the ' + d0(stdv) + ' standard deduction.' : ''));
    setNote('cabDepNote', cr === 'no' ? 'Not used: exemption credits are left out.' : Dp.v !== undefined ? n0(Dp.v) + ' \u00d7 ' + d0(E.D[yr].dep) + ' dependent exemption credit' + (Dp.v === 1 ? '' : 's') + ' (before the high-income limit).' : '');
    setNote('cabCrNote', cr === 'yes' ? 'Credits of ' + d0(E.D[yr].pex) + ' per person (' + d0(E.D[yr].dep) + ' per dependent) come off the tax.' : 'Tax is shown before any exemption credit.');
    var big = $('cabBig'), sub = $('cabSub'), lab = $('cabLab');
    lab.textContent = 'California income tax, ' + yr;
    function none(msg, hintMsg, at) { big.textContent = '\u2014'; sub.textContent = msg; $('cabBody').style.display = 'none'; $('cabMLab').textContent = 'California tax'; $('cabMVal').textContent = '\u2014'; setHint(hintMsg || '', at); }
    if (A.e) { setNote('cabAmtNote', ''); return none(A.partial ? 'Finish typing the amount.' : 'Type your ' + (gk ? 'income' : 'taxable income') + ' to see the tax by bracket.', A.partial ? 'Finish the number.' : '', A.partial ? 'cabAmt' : ''); }
    if (A.msg) { setNote('cabAmtNote', ''); return none('Fix the amount to see the result.', A.msg, 'cabAmt'); }
    setHint(soft ? soft.msg : '', soft ? soft.at : '');
    var pre = gk && Pr.v !== undefined ? Pr.v : 0, o = { kind: kind, amt: A.v, st: stt, yr: yr, itemized: itz, deps: deps, credits: cr === 'yes', pre: pre }, c = E.calc(o);
    setNote('cabAmtNote', gk ? d0(A.v) + (pre > 0 ? ' \u2212 ' + d0(pre) + ' pre-tax' : '') + ' \u2212 ' + d0(c.ded) + (itz !== null ? ' itemized' : ' standard') + ' deduction = ' + d0(c.ts) + ' taxable' + (A.v < c.ded ? ' (the deduction is larger than your income, so nothing is taxed)' : '') + '.' : 'Taxed as ' + d0(c.ts) + ' of taxable income.');
    big.textContent = d0(c.total); lab.textContent = 'California income tax, ' + yr;
    sub.textContent = 'Effective rate ' + pf(c.eff) + ' of your ' + (gk ? 'income' : 'taxable income') + ' \u00b7 marginal rate ' + pf(c.marg);
    $('cabBody').style.display = ''; $('cabMLab').textContent = 'California tax, ' + yr; $('cabMVal').textContent = d0(c.total);
    var r = c.rows[c.idx], tip;
    if (c.idx === 8) tip = 'You are in the top bracket, ' + pf(c.marg) + (c.mh > 0 ? ' with the 1% mental health tax' : '') + '. Every extra dollar of taxable income is taxed at that rate.';
    else tip = 'Your last dollar of taxable income is taxed at ' + pf(c.marg) + '. ' + d0(r.hi - c.ts) + ' more taxable income takes you to the ' + c.rows[c.idx + 1].rate + '% bracket, which starts at ' + d0(r.hi) + '.';
    $('cabTip').textContent = tip;
    ladder(c);
    var brows = c.rows.map(function (q) { return [range(q), q.rate + '%', d0(q.inb), q.inb > 0 ? d2(q.tax) : '$0.00']; });
    var bcls = c.rows.map(function (q, i) { return ''; });
    if (c.mh > 0) { brows.push(['Over $1,000,000', '1%', d0(c.ts - 1000000), d2(c.mh)]); bcls.push(''); }
    brows.push(['Total from brackets', '', d0(c.ts), d2(c.bracketTax + c.mh)]); bcls.push('prv-sum');
    tbl('cabBrT', ['Bracket', 'Rate', 'Income in it', 'Tax'], brows, bcls);
    var nrows = [];
    if (gk) { nrows.push(['Income', d0(c.gross)]); if (pre > 0) nrows.push(['Pre-tax savings', '\u2212' + d0(pre)]); nrows.push([ded === 'item' && itz !== null ? 'Itemized deductions' : 'Standard deduction', '\u2212' + d0(c.ded)]); }
    nrows.push(['Taxable income', d0(c.ts)]); nrows.push(['Tax from brackets', d0(c.bracketTax)]);
    if (c.mh > 0) nrows.push(['Mental health services tax (1% over $1,000,000)', d0(c.mh)]);
    if (cr === 'yes') nrows.push(['Exemption credits', '\u2212' + d0(c.credit)]);
    nrows.push(['California income tax', d0(c.total)]); nrows.push(['Effective rate', pf(c.eff)]); nrows.push(['Marginal rate', pf(c.marg)]);
    nrows.push([gk ? 'Left after California tax, a year' : 'Taxable income left after tax', d0(c.keep)]);
    if (gk) nrows.push(['Left after California tax, a month', d0(c.keep / 12)]);
    tbl('cabNumT', null, nrows, nrows.map(function (q) { return q[0] === 'California income tax' ? 'prv-sum' : ''; }));
    /* an extra amount */
    var ex = [1000, 5000, 10000, 25000, 50000], mrows = ex.map(function (e) {
      var o2 = { kind: kind, amt: A.v + e, st: stt, yr: yr, itemized: itz, deps: deps, credits: cr === 'yes', pre: pre }, c2 = E.calc(o2), xt = c2.total - c.total;
      return ['+' + d0(e), d0(xt), d0(e - xt), pf(xt / e * 100)];
    });
    tbl('cabMoreT', ['If you earn more', 'Extra tax', 'You keep', 'Tax on the extra'], mrows);
    setNote('cabMoreKey', 'Each row adds the amount to your ' + (gk ? 'income' : 'taxable income') + ' and works the whole tax out again, so a jump into a higher bracket shows up in the rate.');
    /* all four statuses */
    var srows = [], scls = [];
    ['single', 'joint', 'sep', 'head'].forEach(function (k) {
      var c3 = E.calc({ kind: kind, amt: A.v, st: k, yr: yr, itemized: itz, deps: deps, credits: cr === 'yes', pre: pre });
      srows.push([STAT[k] + (k === stt ? ' (yours)' : ''), d0(c3.ts), d0(c3.total), pf(c3.eff), pf(c3.marg)]); scls.push(k === stt ? 'prv-sum' : '');
    });
    tbl('cabStatT', ['Filing status', 'Taxable income', 'Tax', 'Effective', 'Marginal'], srows, scls);
    /* the two years */
    var yrows = [], ycls = [], ct = {};
    ['2026', '2025'].forEach(function (y) {
      var c4 = E.calc({ kind: kind, amt: A.v, st: stt, yr: y, itemized: itz, deps: deps, credits: cr === 'yes', pre: pre }); ct[y] = c4;
      yrows.push([y, d0(c4.ts), d0(c4.total), pf(c4.eff)]); ycls.push(y === yr ? 'prv-sum' : '');
    });
    var dif = ct['2026'].total - ct['2025'].total;
    tbl('cabYearT', ['Year', 'Taxable income', 'Tax', 'Effective'], yrows, ycls);
    setNote('cabYearKey', 'The same ' + (gk ? 'income' : 'taxable income') + ' is taxed ' + d0(Math.abs(dif)) + (dif < 0 ? ' less' : dif > 0 ? ' more' : ' the same') + ' in 2026 than in 2025' + (dif === 0 ? '.' : ' (' + (dif < 0 ? 'wider brackets and a larger standard deduction' : 'a different mix of deduction and credits') + ').'));
    $('cabCopyTxt').textContent = 'California ' + yr + ', ' + STAT[stt].toLowerCase() + ', ' + (gk ? d0(c.gross) + ' income' : d0(c.ts) + ' taxable income') + ': tax ' + d0(c.total) + ', effective ' + pf(c.eff) + ', marginal ' + pf(c.marg) + '. Estimate from calcthis.co/california-tax-bracket-calculator/';
    var how = [];
    if (gk) how.push(d0(c.gross) + (pre > 0 ? ' \u2212 ' + d0(pre) + ' pre-tax savings' : '') + ' \u2212 ' + d0(c.ded) + ' ' + (itz !== null ? 'itemized' : 'standard') + ' deduction = ' + d0(c.ts) + ' taxable income.');
    c.rows.forEach(function (q) { if (q.inb > 0) how.push(d0(q.inb) + ' at ' + q.rate + '% = ' + d2(q.tax) + '.'); });
    if (c.mh > 0) how.push(d0(c.ts - 1000000) + ' above $1,000,000 at 1% = ' + d2(c.mh) + '.');
    if (cr === 'yes') how.push('Exemption credits ' + d0(c.credit) + ' are taken off the bracket tax.');
    how.push('Total ' + d2(c.total) + ' \u00f7 ' + d0(c.base) + ' = ' + pf(c.eff) + ' effective rate.');
    $('cabHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#cabBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }
  $('cabAmt').closest('.card').addEventListener('input', render);
  $('cabAmt').closest('.card').addEventListener('change', render);
  ['cabKind', 'cabYear', 'cabDed', 'cabCr'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['cabAmt', 'cabItem', 'cabDep', 'cabPre'];
  function clear() { FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('cabKind', 'gross'); setSeg('cabYear', '2026'); setSeg('cabDed', 'std'); setSeg('cabCr', 'yes'); $('cabStatus').value = 'single'; render(); }
  $('cabClear').addEventListener('click', clear);
  $('cabEx').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var p = b.getAttribute('data-ex').split(':');
    clear(); setSeg('cabKind', p[0]); $('cabAmt').value = p[1]; $('cabStatus').value = p[2]; render();
  });
  $('cabAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('cabAdvBtn').classList.toggle('open', st.adv); $('cabAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['cabItem', 'cabDep', 'cabPre'].forEach(function (id) { $(id).value = ''; }); setSeg('cabDed', 'std'); setSeg('cabCr', 'yes'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  render();
};
/* CABR:END */
