/* FERS:BEGIN */
/* =========================================================
   FERS retirement calculator (/fers-retirement-calculator/). Sources READ on opm.gov 2026-12-27: Computation (1% / 1.1% at 62+ with 20+ years, special provision 1.7% first 20 years + 1%, survivor 10% / 5%,
   MRA+10 cut 5/12 of 1% per full month under 62, none with 30 years or 20 years and start at 60+, postponing the start shrinks it), Eligibility (MRA by birth year, immediate 62/5, 60/20, MRA/30, MRA/10, deferred needs 5 years),
   Types of retirement > Annuity Supplement (unreduced immediate annuity before 62, = Social Security at 62 x FERS years / 40, until 62, earnings test $1 per $2), COLA page (FERS COLA from 62, CPI above 3% = CPI - 1).
   NOT read on opm.gov: 2,087 hours = 1 year of sick leave (competitors), the 2% band of the COLA rule for CPI 2-3% (statute / competitors), the yearly Social Security earnings limit (the user types it), TSP rules.
   Model: service in whole months (a fraction of a month is dropped); sick leave counts for the amount, not for eligibility or the 20-year test; age and service are taken on the last day of service.
   ========================================================= */
/* FERS-ENGINE:START */
CalcThis.frsEngine = (function () {
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function parseDate(s) {
    s = String(s || '').trim().replace(/\s+/g, ' '); var m, y, mo, d;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
    else if ((m = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/.exec(s))) { mo = MON.map(function (x) { return x.toLowerCase(); }).indexOf(m[1].toLowerCase()) + 1; d = +m[2]; y = +m[3]; if (!mo) return null; }
    else return null;
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
    return { y: y, m: mo, d: d };
  }
  function days(d) { return Math.round(Date.UTC(d.y, d.m - 1, d.d) / 86400000); }
  function fromDays(n) { var o = new Date(n * 86400000); return { y: o.getUTCFullYear(), m: o.getUTCMonth() + 1, d: o.getUTCDate() }; }
  function addDays(d, n) { return fromDays(days(d) + n); }
  function addMonths(d, n) { var t = d.y * 12 + (d.m - 1) + n, y = Math.floor(t / 12), m = t - y * 12 + 1; return { y: y, m: m, d: Math.min(d.d, dim(y, m)) }; }
  function mdiff(a, b) { var n = (b.y - a.y) * 12 + (b.m - a.m); if (b.d < a.d) n--; return n; }
  function sgn(a, b) { return days(a) <= days(b) ? mdiff(a, b) : -mdiff(b, a); }
  function fmtDate(o) { return MON[o.m - 1] + ' ' + o.d + ', ' + o.y; }
  function later(a, b) { return days(a) >= days(b) ? a : b; }
  function mra(y) { if (y < 1948) return 660; if (y <= 1952) return 660 + 2 * (y - 1947); if (y <= 1964) return 672; if (y <= 1969) return 672 + 2 * (y - 1964); return 684; }
  function ageText(m) { var y = Math.floor(m / 12), r = m - 12 * y; return y + ' year' + (y === 1 ? '' : 's') + (r ? ' ' + r + ' month' + (r === 1 ? '' : 's') : ''); }
  function svcOf(P, ret) { var endD = addDays(ret, 1); return P.start ? Math.max(0, mdiff(P.start, endD)) : Math.max(0, Math.floor(P.years * 12 + 1e-9) + sgn(P.ret0, ret)); }
  /* P: birth, start | years + ret0, h3, sickH, surv n|q|h, ssa, milM, special, postM */
  function evalAt(P, ret) {
    var actual = svcOf(P, ret), mil = P.milM || 0, se = actual + mil, sick = Math.floor((P.sickH || 0) / 2087 * 12 + 1e-9), comp = se + sick;
    var age = mdiff(P.birth, ret), mr = mra(P.birth.y), type, sM, mult = null, redM = 0, o = { age: age, mra: mr, actual: actual, mil: mil, se: se, sick: sick, comp: comp };
    var reg = (age >= 744 && se >= 60) || (age >= 720 && se >= 240) || (age >= mr && se >= 360), imm = reg || (P.special && ((age >= 600 && se >= 240) || se >= 300));
    var rule = null;
    if (imm) { rule = reg ? (age >= 744 && se >= 60 ? '62' : (age >= 720 && se >= 240 ? '60' : 'mra30')) : 'special'; }
    if (imm) type = 'imm'; else if (age >= mr && se >= 120) type = 'mra10'; else if (se >= 60) type = 'def'; else type = 'none';
    o.type = type; o.rule = rule;
    if (type === 'none') return o;
    sM = type === 'def' ? 744 : (type === 'mra10' && P.postM !== null && P.postM !== undefined && P.postM > age ? P.postM : age);
    o.sM = sM;
    var yrs = comp / 12, base;
    if (P.special) base = P.h3 * (0.017 * Math.min(yrs, 20) + 0.01 * Math.max(0, yrs - 20));
    else { mult = (sM >= 744 && se >= 240) ? 0.011 : 0.01; base = P.h3 * mult * yrs; }
    if (type === 'mra10') redM = (se >= 240 && sM >= 720) ? 0 : Math.max(0, 744 - sM);
    var pct = redM * (5 / 12) / 100, ann = base * (1 - pct);
    var cost = P.surv === 'h' ? 0.10 : P.surv === 'q' ? 0.05 : 0, share = P.surv === 'h' ? 0.5 : P.surv === 'q' ? 0.25 : 0;
    o.mult = mult; o.base = base; o.redM = redM; o.pct = pct; o.ann = ann; o.cost = cost; o.net = ann * (1 - cost); o.monthly = o.net / 12; o.spouse = ann * share / 12; o.rate = o.net / P.h3;
    o.supp = null;
    if (type === 'imm' && !P.special && sM < 744 && P.ssa !== null && P.ssa !== undefined) o.supp = { monthly: P.ssa * Math.min(1, actual / 12 / 40), months: 744 - sM };
    o.suppEligible = type === 'imm' && !P.special && sM < 744;
    return o;
  }
  function milestones(P, ret) {
    var endAnchor = addDays(ret, 1), startEff = P.start ? addMonths(P.start, -(P.milM || 0)) : addMonths(endAnchor, -(Math.floor(P.years * 12 + 1e-9) + (P.milM || 0))), mr = mra(P.birth.y);
    function d(ageM, svcM) { return later(addMonths(P.birth, ageM), addDays(addMonths(startEff, svcM), -1)); }
    return [{ key: 'mra30', name: 'MRA and 30 years', short: 'MRA+30', date: d(mr, 360) }, { key: '60', name: 'Age 60 and 20 years', short: '60+20', date: d(720, 240) }, { key: '62', name: 'Age 62 and 5 years', short: '62+5', date: d(744, 60) }, { key: 'mra10', name: 'MRA and 10 years (reduced)', short: 'MRA+10', date: d(mr, 120) }].sort(function (a, b) { return days(a.date) - days(b.date); });
  }
  function colaPct(inf) { return inf <= 2 ? inf : (inf <= 3 ? 2 : inf - 1); }
  function annAt(o, special, inf, ageY) {
    var startY = o.sM / 12, from = special ? startY : Math.max(62, startY), n = Math.max(0, ageY - from);
    return o.net * Math.pow(1 + colaPct(inf) / 100, n);
  }
  return { parseDate: parseDate, days: days, addDays: addDays, addMonths: addMonths, mdiff: mdiff, sgn: sgn, fmtDate: fmtDate, mra: mra, ageText: ageText, evalAt: evalAt, milestones: milestones, colaPct: colaPct, annAt: annAt };
})();
/* FERS-ENGINE:END */

CalcThis.initFersCalc = function () {
  var E = CalcThis.frsEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('frsBirth')) return;
  var st = { adv: false };
  var H = $('frsHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function m2(x) { if (!isFinite(x)) x = 0; var neg = x < -0.005; return (neg ? '\u2212' : '') + '$' + grp(Math.abs(x) < 0.005 ? 0 : Math.abs(x), 2); }
  function pf(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; var neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function mText(m) { return E.ageText(m); }
  function shortM(x) { var a = Math.abs(x); if (a >= 1e6) return '$' + Math.round(a / 1e5) / 10 + 'M'; if (a >= 1e4) return '$' + Math.round(a / 1e3) + 'K'; if (a >= 1e3) return '$' + Math.round(a / 100) / 10 + 'K'; return '$' + Math.round(a); }
  function read(id, o) {
    o = o || {};
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: (o.name || 'This box') + ' needs a plain number, such as ' + (o.ex || '1000') + '.' };
    var v = Number(t), max = o.max === undefined ? 1e12 : o.max, min = o.min === undefined ? 0 : o.min;
    if (v < 0 && min >= 0) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (v < min) return { msg: (o.name || 'This box') + ' must be at least ' + (o.minText || min) + '.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than ' + grp(max, 0)) + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + (ci > 0 && !/^[\d$\u2212+\u2014-]/.test(c) ? ' class="txt"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  var TYPE = { imm: 'Immediate, not reduced', mra10: 'Immediate at your MRA with 10 years, reduced', def: 'Deferred', none: 'No annuity' };
  var RULE = { mra30: 'your minimum retirement age (MRA) with 30 years of service', '60': 'age 60 with 20 years of service', '62': 'age 62 with 5 years of service', special: 'the special category rule: age 50 with 20 years, or any age with 25 years' };

  /* ---------- pictures ---------- */
  function drawLife(o, P) {
    var ageY = o.sM / 12, A0 = Math.min(50, Math.floor(ageY) - 1), A1 = Math.max(72, Math.ceil(ageY) + 2), W = 340, Ht = 170, L = 14, R = 14, pw = W - L - R;
    function X(a) { return L + (a - A0) / (A1 - A0) * pw; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Your retirement ages on a timeline" class="frs-svg">', mrY = o.mra / 12;
    [[mrY, 'MRA ' + (Math.round(mrY * 10) / 10), 'frs-mra'], [60, '60', 'frs-60'], [62, '62', 'frs-62']].forEach(function (m) {
      s += '<line class="' + m[2] + '" x1="' + X(m[0]).toFixed(1) + '" x2="' + X(m[0]).toFixed(1) + '" y1="26" y2="116" stroke="#9C8F7C" stroke-width="1.5" stroke-dasharray="4 3"/><text x="' + X(m[0]).toFixed(1) + '" y="18" text-anchor="middle" font-size="13" fill="#6B5F52">' + m[1] + '</text>';
    });
    var y1 = 40, y2 = 66, y3 = 92, h = 18;
    s += '<rect class="frs-ann" x="' + X(ageY).toFixed(1) + '" y="' + y1 + '" width="' + (X(A1) - X(ageY)).toFixed(1) + '" height="' + h + '" rx="3" fill="#37503F"/>';
    if (o.supp) s += '<rect class="frs-sup" x="' + X(ageY).toFixed(1) + '" y="' + y2 + '" width="' + (X(62) - X(ageY)).toFixed(1) + '" height="' + h + '" rx="3" fill="#D4AC6C"/>';
    var cFrom = P.special ? ageY : Math.max(62, ageY);
    if (cFrom < A1) s += '<rect class="frs-cola" x="' + X(cFrom).toFixed(1) + '" y="' + y3 + '" width="' + (X(A1) - X(cFrom)).toFixed(1) + '" height="' + h + '" rx="3" fill="#8FA896"/>';
    s += '<circle class="frs-dot" cx="' + X(ageY).toFixed(1) + '" cy="' + (y1 + h / 2) + '" r="6.5" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    for (var a = Math.ceil(A0 / 5) * 5; a <= A1; a += 5) s += '<text x="' + X(a).toFixed(1) + '" y="140" text-anchor="middle" font-size="13" fill="#6B5F52">' + a + '</text>';
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="122" y2="122" stroke="#E5DCCB" stroke-width="1"/><text x="' + (W / 2) + '" y="160" text-anchor="middle" font-size="13" fill="#6B5F52">Your age</text></svg>';
    $('frsChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Your annuity</span>' + (o.supp ? '<span><b class="prv-sw prv-later"></b>FERS supplement</span>' : '') + '<span><b class="prv-sw" style="background:#8FA896"></b>' + (P.special ? 'Cost-of-living increases' : 'Cost-of-living increases from 62') + '</span><span><b class="prv-sw" style="background:#B5761F"></b>Your first payment</span></div>';
  }
  function drawBars(rows, bestIdx) {
    var W = 340, Ht = 230, Rr = 10, Tp = 24, B = 40, ph = Ht - Tp - B, top = 0;
    rows.forEach(function (r) { top = Math.max(top, r.v); }); if (top <= 0) top = 1;
    var L = Math.max(54, shortM(top).length * 8.5 + 8), pw = W - L - Rr, bw = Math.min(54, pw / rows.length * 0.62);
    function Xc(j) { return L + (j + 0.5) / rows.length * pw; }
    function Y(v) { return Tp + (top - v) / top * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Monthly annuity at each retirement date" class="frs-svg">';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">$0</text>';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(top).toFixed(1) + '" y2="' + Y(top).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(top) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(top) + '</text>';
    rows.forEach(function (r, j) { s += '<rect class="frs-bar' + (r.you ? ' frs-bar-you' : '') + '" x="' + (Xc(j) - bw / 2).toFixed(1) + '" y="' + Y(r.v).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, Y(0) - Y(r.v)).toFixed(1) + '" fill="' + (r.you ? '#37503F' : '#D4AC6C') + '"/><text x="' + Xc(j).toFixed(1) + '" y="' + (Ht - 14) + '" text-anchor="middle" font-size="13" fill="#6B5F52">' + r.name + '</text>'; });
    s += '</svg>';
    $('frsChart2').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Your date</span><span><b class="prv-sw prv-later"></b>Earliest date for each rule</span></div>';
  }

  function render() {
    var sk = segVal('frsSK') || 'date', rk = segVal('frsRK') || 'date', surv = segVal('frsSurv') || 'n', spec = segVal('frsSpec') === 'spec';
    show('frsAdv', st.adv); show('frsStartW', sk === 'date'); show('frsYrsW', sk === 'years'); show('frsRetW', rk === 'date'); show('frsAgeW', rk === 'age');
    var soft = null, softOpt = null, partial = null, g = {};
    var spc = {
      frsH3: { name: 'The high-3 salary', ex: '95000', pos: true, max: 5e6, maxText: 'no more than 5,000,000' },
      frsYrs: { name: 'The years of service', ex: '25.5', pos: true, max: 60, maxText: 'no more than 60' },
      frsRetAge: { name: 'The retirement age', ex: '62', min: 30, minText: '30', max: 90, maxText: 'no more than 90' },
      frsSick: { name: 'The sick leave', ex: '1200', max: 20000, maxText: 'no more than 20,000 hours' },
      frsSSA: { name: 'The Social Security amount', ex: '2400', max: 20000, maxText: 'no more than 20,000 a month' },
      frsMil: { name: 'The military service', ex: '4', max: 40, maxText: 'no more than 40 years' },
      frsPost: { name: 'The age you start the annuity', ex: '60', min: 40, minText: '40', max: 100, maxText: 'no more than 100' },
      frsEarn: { name: 'The earnings', ex: '40000', max: 5e6, maxText: 'no more than 5,000,000' },
      frsExempt: { name: 'The earnings limit', ex: '25560', max: 5e6, maxText: 'no more than 5,000,000' },
      frsInf: { name: 'The inflation rate', ex: '2.5', pc: true, max: 50, maxText: 'no more than 50%' },
      frsTsp: { name: 'The TSP balance', ex: '400000', max: 1e9, maxText: 'no more than 1,000,000,000' },
      frsTspW: { name: 'The withdrawal rate', ex: '4', pc: true, max: 100, maxText: 'no more than 100%' },
      frsY1: { name: 'The salary', ex: '94000', pos: true, max: 5e6, maxText: 'no more than 5,000,000' },
      frsY2: { name: 'The salary', ex: '92000', pos: true, max: 5e6, maxText: 'no more than 5,000,000' },
      frsY3: { name: 'The salary', ex: '90000', pos: true, max: 5e6, maxText: 'no more than 5,000,000' }
    };
    var REQ = { frsH3: 1 };
    Object.keys(spc).forEach(function (id) {
      if (id === 'frsYrs' && sk !== 'years') return; if (id === 'frsRetAge' && rk !== 'age') return;
      var opt = !REQ[id] && id !== 'frsYrs' && id !== 'frsRetAge', r = read(id, spc[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var bTxt = $('frsBirth').value.trim(), birth = bTxt ? E.parseDate(bTxt) : null, sTxt = $('frsStart').value.trim(), start = sTxt ? E.parseDate(sTxt) : null, rTxt = $('frsRet').value.trim(), retD = rTxt ? E.parseDate(rTxt) : null;
    var dateBad = null;
    if (bTxt && !birth) dateBad = { msg: 'The birth date needs a form such as 1965-03-10 or 3/10/1965.', at: 'frsBirth' };
    else if (sk === 'date' && sTxt && !start) dateBad = { msg: 'The start date needs a form such as 1995-06-01 or 6/1/1995.', at: 'frsStart' };
    else if (rk === 'date' && rTxt && !retD) dateBad = { msg: 'The retirement date needs a form such as 2027-03-31 or 3/31/2027.', at: 'frsRet' };
    var h3 = g.frsH3 === undefined ? null : g.frsH3, yrs = g.frsYrs === undefined ? null : g.frsYrs, rAge = g.frsRetAge === undefined ? null : g.frsRetAge;
    if (rk === 'age' && birth && rAge !== null) retD = E.addDays(E.addMonths(birth, Math.round(rAge * 12)), 0);
    var P = null;
    var mrM = birth ? E.mra(birth.y) : null;
    /* notes that need little */
    setNote('frsBirthNote', birth ? 'Born ' + E.fmtDate(birth) + '. Your minimum retirement age (MRA) is ' + mText(mrM) + '.' : 'Your date of birth, such as 1965-03-10 or 3/10/1965. It sets your minimum retirement age (MRA).');
    setNote('frsH3Note', h3 !== null ? 'A high-3 of ' + m2(h3) + ' a year, ' + m2(h3 / 12) + ' a month.' : 'Your highest average basic pay over 3 years in a row, usually the last 3. Locality pay counts, overtime and bonuses do not.');
    var needTxt = 'Shown once the birth date, the service, the retirement date and the high-3 are typed.';
    var orderBad = null;
    if (birth && retD && E.days(retD) <= E.days(E.addMonths(birth, 12 * 16))) orderBad = { msg: 'The retirement date must be at least 16 years after the birth date.', at: rk === 'age' ? 'frsRetAge' : 'frsRet' };
    if (!orderBad && sk === 'date' && start && birth && E.days(start) <= E.days(birth)) orderBad = { msg: 'The start date must be after the birth date.', at: 'frsStart' };
    if (!orderBad && sk === 'date' && start && retD && E.days(retD) < E.days(start)) orderBad = { msg: 'The retirement date must be after the day you started.', at: rk === 'age' ? 'frsRetAge' : 'frsRet' };
    var svcM = null;
    if (sk === 'date' && start && retD && !orderBad) svcM = Math.max(0, E.mdiff(start, E.addDays(retD, 1)));
    if (sk === 'years' && yrs !== null) svcM = Math.floor(yrs * 12 + 1e-9);
    setNote('frsStartNote', sk === 'date' ? (start ? (svcM !== null ? 'You would have ' + mText(svcM) + ' of service on your last day.' : 'Started ' + E.fmtDate(start) + '. Type the retirement date to see the service.') : 'The date you started creditable federal service, such as 1995-06-01. Your service computation date on an SF-50 is best.') : '');
    setNote('frsYrsNote', yrs !== null ? 'Counted as ' + mText(svcM) + ' of service on your last day.' : 'Years of creditable civilian service on your last day, such as 25.5.');
    if (rk === 'date') setNote('frsRetNote', retD ? (birth ? 'You would be ' + mText(Math.max(0, E.mdiff(birth, retD))) + ' old on your last day.' : 'Last day of service ' + E.fmtDate(retD) + '. Type the birth date to see your age.') : 'Your last day of service, such as 2027-03-31.');
    else setNote('frsRetAgeNote', rAge !== null ? (birth ? 'That is ' + E.fmtDate(retD) + '.' : 'Type the birth date to see the date.') : 'The age on your last day of service, such as 62 or 57.5.');
    /* optional notes */
    P = (birth && retD && h3 !== null && svcM !== null && !orderBad && !dateBad && !soft && !partial) ? {
      birth: birth, start: sk === 'date' ? start : null, years: sk === 'years' ? yrs : null, ret0: retD, h3: h3, sickH: g.frsSick || 0, surv: surv, ssa: g.frsSSA === undefined ? null : g.frsSSA, milM: Math.floor((g.frsMil || 0) * 12 + 1e-9), special: spec, postM: g.frsPost === undefined ? null : Math.round(g.frsPost * 12)
    } : null;
    var o = P ? E.evalAt(P, retD) : null;
    var sickM = Math.floor((g.frsSick || 0) / 2087 * 12 + 1e-9);
    setNote('frsSickNote', g.frsSick !== undefined ? (g.frsSick > 0 ? grp(g.frsSick, 0) + ' hours add ' + mText(sickM) + ' to the service used for the amount, not for eligibility.' : 'No sick leave is added.') : 'Optional. Unused sick leave hours at retirement. About 2,087 hours count as a year, for the amount only.');
    var suppNeeds = o ? (o.suppEligible ? 'This retirement is eligible for the FERS supplement: it equals this amount × your FERS years ÷ 40, paid until 62.' : (o.type === 'def' || o.type === 'none' ? 'The supplement is not paid for a deferred annuity. The number is used in the income table.' : (o.type === 'mra10' ? 'The supplement is not paid with a reduced MRA+10 annuity. The number is used in the income table.' : (spec ? 'Not worked out for special categories. The number is used in the income table.' : 'You retire at 62 or later, so there is no supplement. The number is used in the income table.'))) ) : 'Shown once the birth date, the service, the retirement date and the high-3 are typed.';
    setNote('frsSSANote', g.frsSSA !== undefined ? suppNeeds : 'Optional. Your Social Security benefit at 62 in dollars a month, from your SSA statement. It sets the supplement and the income table.');
    setNote('frsMilNote', g.frsMil !== undefined ? (g.frsMil > 0 ? plural(Math.floor(g.frsMil * 12 + 1e-9), 'month') + ' of military service with a paid deposit is added to your service.' : '') : 'Optional. Years of military service you paid the deposit for. It counts for eligibility and the amount.');
    setNote('frsPostNote', g.frsPost !== undefined ? (o ? (o.type === 'mra10' ? (g.frsPost * 12 > o.age ? 'The annuity starts at ' + mText(Math.round(g.frsPost * 12)) + '.' : 'Type an age after your retirement age (' + mText(o.age) + ').') : 'Only applies to a reduced MRA+10 annuity. Yours is ' + (o.type === 'imm' ? 'not reduced.' : o.type === 'def' ? 'deferred.' : 'not available yet.')) : needTxt) : 'Optional. For a reduced MRA+10 annuity: the age you want it to start. Waiting shrinks the cut.');
    var earnTxt = g.frsEarn !== undefined && g.frsExempt === undefined ? 'Type the earnings limit too.' : '';
    setNote('frsEarnNote', g.frsEarn !== undefined ? (earnTxt || (o ? (o.supp ? '' : 'No supplement applies, so earnings do not change anything.') : needTxt)) : 'Optional. What you expect to earn each year while you get the supplement.');
    setNote('frsExemptNote', g.frsExempt !== undefined ? (g.frsEarn === undefined ? 'Type your expected earnings too.' : '') : 'Optional. The yearly Social Security limit for the earnings test, from ssa.gov. We did not read it.');
    setNote('frsInfNote', g.frsInf !== undefined ? (o ? 'FERS increases would be ' + pf(E.colaPct(g.frsInf)) + ' a year at ' + pf(g.frsInf) + ' inflation.' : needTxt) : 'Optional. Yearly inflation, to see the annuity with cost-of-living increases.');
    setNote('frsTspNote', g.frsTsp !== undefined ? (g.frsTspW === undefined ? 'Type a withdrawal rate to see the income.' : (g.frsTsp * g.frsTspW / 100 > 0 ? m2(g.frsTsp * g.frsTspW / 1200) + ' a month at ' + pf(g.frsTspW) + ' a year.' : '')) : 'Optional. Your Thrift Savings Plan balance, to add its income to the table.');
    setNote('frsTspWNote', g.frsTspW !== undefined ? (g.frsTsp === undefined ? 'Type the TSP balance first.' : '') : 'Optional. The share of the balance you take out each year, such as 4.');
    var ys = [g.frsY1, g.frsY2, g.frsY3], yn = ys.filter(function (v) { return v !== undefined; }).length, yavg = yn === 3 ? (ys[0] + ys[1] + ys[2]) / 3 : null;
    setNote('frsY1Note', g.frsY1 !== undefined ? (yn === 3 ? 'Counted in the average.' : 'Counted. Type the other two years to get the average.') : 'Optional. Your basic pay a year, most recent year first.');
    setNote('frsY2Note', g.frsY2 !== undefined ? (yn === 3 ? 'Counted in the average.' : 'Counted. Type the other two years to get the average.') : 'Optional. Your basic pay the year before.');
    setNote('frsY3Note', yavg !== null ? 'The average of the three years is ' + m2(yavg) + '. Press the button to use it as your high-3.' : (g.frsY3 !== undefined ? 'Counted. Type the other two years to get the average.' : 'Optional. Your basic pay the year before that. With all three typed you get the average.'));
    window.frsAvg3 = yavg;
    var LAB = 'FERS annuity a month';
    function none(msg, at) {
      $('frsLab').textContent = LAB; $('frsBig').textContent = '—'; $('frsBig').parentNode.classList.remove('cc-long'); $('frsSub').textContent = msg; $('frsBody').style.display = 'none';
      $('frsMLab').textContent = LAB; $('frsMVal').textContent = '—';
      var h = soft ? soft.msg : (dateBad ? dateBad.msg : (orderBad ? orderBad.msg : (partial ? 'Finish the number.' : (softOpt ? softOpt.msg : ''))));
      var a = soft ? soft.at : (dateBad ? dateBad.at : (orderBad ? orderBad.at : (partial || (softOpt ? softOpt.at : null))));
      setHint(h, a);
    }
    if (soft || partial || dateBad || orderBad) { none(soft ? soft.msg : (dateBad ? dateBad.msg : (orderBad ? orderBad.msg : 'Finish typing the number.'))); return; }
    var miss = []; if (!birth) miss.push('your birth date'); if (svcM === null) miss.push(sk === 'date' ? 'the start date' : 'the years of service'); if (!retD) miss.push(rk === 'date' ? 'the retirement date' : 'the retirement age'); if (h3 === null) miss.push('the high-3 salary');
    if (miss.length) { none('Type ' + miss.join(', ') + '.'); return; }
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    if (o.type === 'none') {
      $('frsLab').textContent = LAB; $('frsBig').textContent = '—'; $('frsSub').textContent = 'With ' + mText(o.se) + ' of service there is no annuity: a FERS annuity needs at least 5 years of creditable civilian service.'; $('frsBody').style.display = 'none'; $('frsMLab').textContent = LAB; $('frsMVal').textContent = '—'; return;
    }
    var label = o.type === 'def' ? 'Deferred annuity a month' : (o.type === 'mra10' ? 'Reduced FERS annuity a month' : LAB);
    $('frsLab').textContent = label; $('frsBig').textContent = m2(o.monthly); $('frsBig').parentNode.classList.toggle('cc-long', m2(o.monthly).length > 14);
    $('frsSub').textContent = m2(o.net) + ' a year, ' + pf(o.rate * 100) + ' of your high-3' + (o.type === 'def' ? ', starting at 62' : '') + ' · ' + mText(o.type === 'def' ? 744 : o.age) + ' old with ' + mText(o.comp) + ' of service counted';
    $('frsBody').style.display = ''; $('frsMLab').textContent = label; $('frsMVal').textContent = m2(o.monthly);
    var tip;
    if (o.type === 'imm') tip = 'You qualify for an immediate annuity that is not reduced for age: ' + RULE[o.rule] + '. It starts the day after your last day of service.';
    else if (o.type === 'mra10') tip = 'You qualify at your MRA with at least 10 years, but the annuity is cut ' + pf(o.pct * 100) + ' for good (5% for each year under 62' + (o.sM > o.age ? ', counted from the age you chose to start' : '') + '). Waiting to start shrinks the cut.';
    else tip = 'You do not qualify for an immediate annuity on this date. You can leave your contributions in and take a deferred annuity from 62: this is the amount at 62 with the service you typed.';
    $('frsTip').textContent = tip;
    drawLife(o, P); show('frsChartWrap', true);
    setNote('frsChartKey', 'Your annuity runs for life. ' + (o.supp ? 'The supplement bridges the years until 62. ' : '') + 'The dashed lines mark your MRA, 60 and 62.');
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c) { nrows.push([a, b]); ncls.push(c || ''); }
    row('High-3 salary', m2(h3));
    row('Service on your last day', mText(o.actual));
    if (o.mil > 0) row('Military service added', mText(o.mil));
    if (o.sick > 0) row('Sick leave added (amount only)', mText(o.sick));
    row('Service used for the amount', mText(o.comp));
    row('Retirement type', TYPE[o.type]);
    row('Your minimum retirement age', mText(o.mra));
    row(spec ? 'Accrual rate' : 'Accrual rate', spec ? '1.7% first 20 years, then 1%' : pf(o.mult * 100));
    row('Annuity before reductions', m2(o.base) + ' a year');
    if (o.pct > 0) row('Age reduction (' + pf(o.pct * 100) + ')', '−' + m2(o.base * o.pct) + ' a year');
    if (o.cost > 0) row('Survivor cost (' + pf(o.cost * 100) + ')', '−' + m2(o.ann * o.cost) + ' a year');
    row('Annuity a year', m2(o.net) + ' a year', 'prv-sum');
    row(label, m2(o.monthly), 'prv-sum');
    row('Share of your high-3', pf(o.rate * 100));
    if (o.spouse > 0) row('Your spouse would receive a month', m2(o.spouse));
    if (o.supp) {
      var sa = o.supp.monthly * 12, earnCut = (g.frsEarn !== undefined && g.frsExempt !== undefined) ? Math.min(sa, Math.max(0, (g.frsEarn - g.frsExempt) / 2)) : null;
      var b62 = E.addMonths(birth, 744), sEnd = E.addDays(E.addMonths({ y: b62.y, m: b62.m, d: 1 }, 1), -1);
      row('FERS supplement a month, until 62', m2(o.supp.monthly)); row('Supplement paid for', mText(o.supp.months)); row('Supplement ends', E.fmtDate(sEnd));
      if (earnCut !== null) { row('Supplement held back a year by the earnings test', m2(earnCut)); row('Supplement a month after the earnings test', m2((sa - earnCut) / 12)); }
    } else if (o.suppEligible) row('FERS supplement', 'Type your Social Security at 62 to see it');
    else row('FERS supplement', 'Not paid for this retirement');
    tbl('frsNumT', ['Item', 'Amount'], nrows, ncls);
    setNote('frsNumKey', spec ? 'Special categories: the accrual is OPM’s special provision formula. Whether you meet the early-retirement rules of your category is not checked here.' : '');
    show('frsNumKey', !!spec);
    /* one more year */
    var orows = [], ocls = [], kk;
    for (kk = 0; kk <= 3; kk++) {
      var rd = E.addMonths(retD, 12 * kk), oo = E.evalAt(P, rd);
      orows.push([kk === 0 ? 'Your date: ' + E.fmtDate(rd) : (kk === 1 ? '1 year later: ' : kk + ' years later: ') + E.fmtDate(rd), mText(oo.age), oo.type === 'none' ? '—' : TYPE[oo.type].replace(', not reduced', '').replace(' at your MRA with 10 years, reduced', ' MRA+10'), oo.type === 'none' ? '—' : m2(oo.monthly), oo.supp ? m2(oo.supp.monthly) : '—']); ocls.push(kk === 0 ? 'prv-sum' : '');
    }
    tbl('frsOneT', ['Last day of service', 'Age', 'Type', 'Annuity a month', 'Supplement'], orows, ocls);
    setNote('frsOneKey', 'The high-3 stays at your typed amount, so each extra year shows only the effect of age and service. ' + (sk === 'years' ? 'Each extra year adds a year of service.' : 'The start date stays the same.'));
    /* earliest */
    show('frsEarlyWrap', !spec);
    if (!spec) {
      var ms = E.milestones(P, retD), erows = [], ecls = [], bars = [], best = -1;
      ms.forEach(function (m) {
        var oo = E.evalAt(P, m.date); erows.push([m.name, E.fmtDate(m.date), oo.type === 'none' ? '—' : m2(oo.monthly), oo.supp ? m2(oo.supp.monthly) : '—']);
        ecls.push(''); bars.push({ name: m.short, v: oo.type === 'none' ? 0 : oo.monthly });
      });
      bars.push({ name: 'Yours', v: o.monthly, you: true });
      tbl('frsEarlyT', ['Rule', 'Last day', 'Annuity a month', 'Supplement'], erows, ecls);
      drawBars(bars, 0);
      setNote('frsEarlyKey', 'Each row uses your high-3 and survivor choice and the service you would have on that date. The earlier dates leave you with fewer years counted, which is the price of leaving early.');
    }
    /* survivor */
    var sv = ['n', 'q', 'h'].map(function (k) { var P2 = {}; for (var kx in P) P2[kx] = P[kx]; P2.surv = k; var x = E.evalAt(P2, retD); return [k === 'n' ? 'None' : (k === 'q' ? '25%' : '50%'), m2(x.monthly), m2(x.spouse), m2((x.ann - x.net) / 12)]; });
    tbl('frsSurvT', ['Survivor benefit', 'You get a month', 'Spouse gets a month', 'Cost a month'], sv, sv.map(function (r, i) { return ['n', 'q', 'h'][i] === surv ? 'prv-sum' : ''; }));
    setNote('frsSurvKey', 'If you are married, no survivor benefit needs your spouse’s written consent. The survivor amount is a share of your annuity before the survivor cost, and is paid for life.');
    /* postpone */
    show('frsPostWrap', o.type === 'mra10');
    if (o.type === 'mra10') {
      var prow = [], pcl = [], a0 = Math.floor(o.sM / 12), ag;
      var ages = [o.age]; for (ag = Math.ceil(o.age / 12 + 1e-9) * 12; ag < 744; ag += 12) ages.push(ag); ages.push(744);
      ages = ages.filter(function (v, i, arr) { return arr.indexOf(v) === i; });
      ages.forEach(function (am) { var P2 = {}; for (var kx in P) P2[kx] = P[kx]; P2.postM = am; var x = E.evalAt(P2, retD); prow.push([mText(am), pf(x.pct * 100), m2(x.monthly)]); pcl.push(am === o.sM ? 'prv-sum' : ''); });
      void a0;
      tbl('frsPostT', ['Start the annuity at', 'Age reduction', 'Annuity a month'], prow, pcl);
      setNote('frsPostKey', 'The reduction is 5% for each year under 62 at the age the annuity starts. Waiting does not raise the amount in any other way.');
    }
    /* cola */
    var infl = g.frsInf === undefined ? null : g.frsInf; show('frsColaWrap', infl !== null);
    if (infl !== null) {
      var startY = o.sM / 12, ageSet = [startY, 62, 65, 70, 75, 80, 85, 90].filter(function (v) { return v >= startY - 1e-9; }), crow = [];
      ageSet = ageSet.filter(function (v, i, arr) { return arr.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      ageSet.forEach(function (ay) { var an = E.annAt(o, spec, infl, ay), mo = an / 12; crow.push([(Math.round(ay * 100) / 100) + (Math.abs(ay - startY) < 1e-9 ? ' (start)' : ''), m2(an), m2(mo), m2(mo / Math.pow(1 + infl / 100, Math.max(0, ay - startY)))]); });
      tbl('frsColaT', ['Age', 'Annuity a year', 'a month', 'a month in today’s money'], crow, null);
      setNote('frsColaKey', 'Increases of ' + pf(E.colaPct(infl)) + ' a year at ' + pf(infl) + ' inflation (FERS: full below 2%, 2% from 2% to 3%, inflation minus 1 point above 3%), ' + (spec ? 'starting right away for special categories' : 'starting at 62') + '. The supplement gets no increase.');
    }
    /* income */
    var hasInc = g.frsSSA !== undefined || (g.frsTsp !== undefined && g.frsTspW !== undefined); show('frsIncWrap', hasInc);
    if (hasInc) {
      var tspM = (g.frsTsp !== undefined && g.frsTspW !== undefined) ? g.frsTsp * g.frsTspW / 1200 : 0, ssaM = g.frsSSA || 0, h3m = h3 / 12, before = o.sM < 744, irows = [];
      var suppM = o.supp ? o.supp.monthly : 0, b = before ? o.monthly + suppM + tspM : null, a = o.monthly + ssaM + tspM;
      irows.push(['FERS annuity', before ? m2(o.monthly) : '—', m2(o.monthly)]);
      irows.push(['FERS supplement', before ? m2(suppM) : '—', m2(0)]);
      irows.push(['Social Security', before ? m2(0) : '—', m2(ssaM)]);
      irows.push(['TSP withdrawals', before ? m2(tspM) : '—', m2(tspM)]);
      irows.push(['Total a month', before ? m2(b) : '—', m2(a)]);
      irows.push(['Share of your high-3 pay', before ? pf(b / h3m * 100) : '—', pf(a / h3m * 100)]);
      tbl('frsIncT', ['Per month', o.type === 'def' ? 'Before the annuity starts' : 'Before 62', 'From 62'], irows, irows.map(function (r, i) { return i >= 4 ? 'prv-sum' : ''; }));
      setNote('frsIncKey', 'Social Security is counted from 62 at the amount you typed (it is larger if you wait). TSP income is the balance times your withdrawal rate, with no growth assumed. Before taxes and health insurance.');
    }
    $('frsCopyTxt').textContent = 'FERS: ' + m2(o.monthly) + ' a month (' + m2(o.net) + ' a year), ' + pf(o.rate * 100) + ' of a ' + m2(h3) + ' high-3, ' + TYPE[o.type].toLowerCase() + ', ' + mText(o.comp) + ' of service counted. Estimate from calcthis.co/fers-retirement-calculator/';
    var how = ['Service counted: ' + mText(o.actual) + (o.mil ? ' + ' + mText(o.mil) + ' military' : '') + (o.sick ? ' + ' + mText(o.sick) + ' sick leave' : '') + ' = ' + mText(o.comp) + ' (a part of a month is dropped).'];
    how.push(spec ? 'Special provision: 1.7% × ' + m2(h3) + ' × the first 20 years plus 1% × the years over 20 = ' + m2(o.base) + ' a year.' : 'Annuity = ' + pf(o.mult * 100) + ' × ' + m2(h3) + ' × ' + (Math.round(o.comp / 12 * 1000) / 1000) + ' years = ' + m2(o.base) + ' a year' + (o.mult === 0.011 ? ' (1.1% because you are 62 or older with 20 or more years).' : '.'));
    if (o.pct > 0) how.push('MRA+10 reduction: ' + o.redM + ' months under 62 × 5/12% = ' + pf(o.pct * 100) + ', so ' + m2(o.ann) + ' a year.');
    if (o.cost > 0) how.push('Survivor benefit costs ' + pf(o.cost * 100) + ': ' + m2(o.net) + ' a year.');
    how.push('Monthly = ' + m2(o.net) + ' ÷ 12 = ' + m2(o.monthly) + '.');
    $('frsHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#frsBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }
  $('frsBirth').closest('.card').addEventListener('input', render);
  ['frsSK', 'frsRK', 'frsSurv', 'frsSpec'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['frsBirth', 'frsStart', 'frsYrs', 'frsRet', 'frsRetAge', 'frsH3', 'frsSick', 'frsSSA', 'frsMil', 'frsPost', 'frsEarn', 'frsExempt', 'frsInf', 'frsTsp', 'frsTspW', 'frsY1', 'frsY2', 'frsY3'];
  function clear() { FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('frsSK', 'date'); setSeg('frsRK', 'date'); setSeg('frsSurv', 'n'); setSeg('frsSpec', 'reg'); render(); }
  $('frsClear').addEventListener('click', clear);
  $('frsEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('frsSK', 'years'); setSeg('frsRK', 'age'); setSeg('frsSurv', 'n'); setSeg('frsSpec', 'reg');
    $('frsBirth').value = '1965-03-10'; $('frsYrs').value = '30'; $('frsRetAge').value = '62'; $('frsH3').value = '95,000'; render();
  });
  $('frsAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('frsAdvBtn').classList.toggle('open', st.adv); $('frsAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['frsMil', 'frsPost', 'frsEarn', 'frsExempt', 'frsInf', 'frsTsp', 'frsTspW', 'frsY1', 'frsY2', 'frsY3'].forEach(function (id) { $(id).value = ''; }); setSeg('frsSpec', 'reg'); }
    render();
  });
  $('frsUse').addEventListener('click', function () { if (window.frsAvg3 !== null && window.frsAvg3 !== undefined) { $('frsH3').value = String(Math.round(window.frsAvg3 * 100) / 100); render(); } });
  $('frsPrint').addEventListener('click', function () { window.print(); });
  window.addEventListener('resize', fitTables);
  render();
};
/* FERS:END */
