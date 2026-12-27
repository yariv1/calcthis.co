/* SOLO401K:BEGIN */
/* SOLO-ENGINE:START */
CalcThis.skEngine = (function () {
  /* IRS Notice 2025-67 (2026), Notice 2026-66 (2027), Pub 560 (2025: 23,500 / 70,000 / 350,000); SSA contribution and benefit base 2025 / 2026 / 2027 (wb) */
  var YEARS = {
    2025: { y: 2025, def: 23500, c50: 7500, c60: 11250, dc: 70000, comp: 350000, wb: 176100, roth: null },
    2026: { y: 2026, def: 24500, c50: 8000, c60: 11250, dc: 72000, comp: 360000, wb: 184500, roth: 150000 },
    2027: { y: 2027, def: 25500, c50: 8500, c60: 11750, dc: 75000, comp: 375000, wb: 192300, roth: 155000 }
  };
  var FACTOR = 0.9235, DEF_RATE = 0.25, GROW_R = 6, FORM5500 = 250000;
  function n(v) { v = +v; return isFinite(v) ? v : 0; }
  function pos(v) { return Math.max(0, n(v)); }
  function catchAmt(Y, age) { age = n(age); if (age >= 60 && age <= 63) return Y.c60; if (age >= 50) return Y.c50; return 0; }
  function seTax(P, job, Y) {
    var a = P > 0 ? P * FACTOR : 0; if (a < 400) a = 0;
    var ssBase = Math.min(a, Math.max(0, Y.wb - pos(job))), ss = 0.124 * ssBase, med = 0.029 * a;
    return { net: a, ss: ss, med: med, se: ss + med, half: (ss + med) / 2 };
  }
  function room(Y, other, age) { var o = pos(other); return { reg: Math.max(0, Y.def - o), cu: Math.max(0, catchAmt(Y, age) - Math.max(0, o - Y.def)) }; }
  /* q: { y, type 'self'|'corp', pay, age, other, job, rate (fraction of pay the plan allows as employer part, default 0.25), roth (0, 0.5 or 1), prior (last year's W-2 pay from the business, corp) } */
  function contrib(q) {
    var Y = YEARS[q.y] || YEARS[2026], P = pos(q.pay), r = q.rate > 0 ? Math.min(q.rate, 0.25) : DEF_RATE, age = q.age;
    var rm = room(Y, q.other, age), o = { Y: Y, type: q.type, pay: P, rate: r, rm: rm, catchMax: catchAmt(Y, age), d: 0, c: 0, cu: 0, total: 0, ne: 0, se: 0, half: 0, by: 'none', sep: 0, after: 0, forced: false, roth: 0, deduct: 0, s: {} };
    if (q.type === 'corp') {
      var comp = Math.min(P, Y.comp), d = Math.min(rm.reg, P), c = Math.max(0, Math.min(r * comp, Y.dc - d, comp - d)), cu = Math.min(rm.cu, Math.max(0, P - d));
      o.ne = P; o.comp = comp; o.d = d; o.c = c; o.cu = cu; o.total = d + c + cu;
      o.sep = Math.min(0.25 * comp, Y.dc);
      o.after = Math.max(0, Math.min(Y.dc, comp) - d - c);
      o.by = P <= 0 ? 'none' : d < rm.reg - 1e-9 ? 'earn' : (c < r * comp - 1e-9 && Y.dc - d <= comp - d + 1e-9) ? 'cap' : c < r * comp - 1e-9 ? 'earn' : comp < P - 1e-9 && c >= r * comp - 1e-9 ? 'paycap' : 'profit';
      var prior = (q.prior === null || q.prior === undefined || q.prior === '') ? P : n(q.prior);
      o.forced = !!(Y.roth && cu > 0 && prior > Y.roth);
    } else {
      var s = seTax(P, q.job, Y), ne = P - s.half;
      o.se = s.se; o.half = s.half; o.ne = Math.max(0, ne);
      if (ne > 0) {
        var red = r / (1 + r), s5 = ne * red, s6 = Y.comp * r, s7 = Math.min(s5, s6), s8 = Y.dc, s9 = Math.min(rm.reg, ne), s10 = s8 - s9, s11 = ne - s9, s12 = s11 / 2;
        var s13 = Math.max(0, Math.min(s7, s10, s12)), s14 = ne - s13, s15 = Math.min(s9, s14), s16 = s14 - s15, s18 = Math.min(s16, rm.cu);
        o.s = { s1: P, s2: s.half, s3: ne, s4: red, s5: s5, s6: s6, s7: s7, s8: s8, s9: s9, s10: s10, s11: s11, s12: s12, s13: s13, s14: s14, s15: s15, s16: s16, s18: s18 };
        o.d = s15; o.c = s13; o.cu = s18; o.total = s13 + s15 + s18;
        o.sep = Math.min(Math.min(0.2 * ne, 0.25 * Y.comp), Y.dc);
        o.after = Math.max(0, Math.min(Y.dc, ne) - s15 - s13);
        o.by = s15 < rm.reg - 1e-9 ? 'earn' : s13 >= s10 - 1e-9 && s7 > s10 + 1e-9 ? 'cap' : s13 >= s12 - 1e-9 && s7 > s12 + 1e-9 ? 'earn' : s7 === s6 && s6 < s5 ? 'paycap' : 'profit';
        if (o.by === 'profit' && s13 >= s10 - 1e-9) o.by = 'cap';
      }
    }
    var sh = q.roth === 1 || q.roth === 0.5 ? q.roth : 0;
    o.roth = sh * o.d + (o.forced ? o.cu : sh * o.cu); o.deduct = o.total - o.roth;
    return o;
  }
  /* the smallest whole-dollar pay whose total (rounded to the dollar) reaches target; null if even a huge pay cannot */
  function solve(q, target) {
    function t(p) { var z = {}, k; for (k in q) z[k] = q[k]; z.pay = p; return contrib(z).total; }
    if (target <= 0.5) return 0;
    var hi = 1e8; if (t(hi) < target - 0.5) return null;
    var lo = 0, mid;
    while (hi - lo > 1) { mid = Math.floor((lo + hi) / 2); if (t(mid) >= target - 0.5) hi = mid; else lo = mid; }
    return hi;
  }
  function maxTotal(q) { var z = {}, k; for (k in q) z[k] = q[k]; z.pay = 1e8; return contrib(z).total; }
  function grow(amount, years, rate) { var i = rate / 100; if (i === 0) return amount * years; return amount * (Math.pow(1 + i, years) - 1) / i; }
  return { YEARS: YEARS, FACTOR: FACTOR, DEF_RATE: DEF_RATE, GROW_R: GROW_R, FORM5500: FORM5500, catchAmt: catchAmt, seTax: seTax, room: room, contrib: contrib, solve: solve, maxTotal: maxTotal, grow: grow };
})();
/* SOLO-ENGINE:END */

CalcThis.initSoloCalc = function () {
  var E = CalcThis.skEngine, SE = CalcThis.seEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('skPay')) return;
  var st = { adv: false }, H = $('skHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function n0(x) { return Math.round(Math.abs(x) + 1e-9).toLocaleString('en-US'); }
  function d0(x) { var r = Math.round(x + (x < 0 ? -1e-9 : 1e-9)); return (r < 0 ? '\u2212$' : '$') + Math.abs(r).toLocaleString('en-US'); }
  function pf(x) { return (Math.round(x * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%'; }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); }); }
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[,\s]/g, '').replace(/^\u2212/, '-').replace(/^\$/, '').replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (o.int && Math.floor(v) !== v) return { msg: o.name + ' must be a whole number, such as ' + o.ex + '.' };
    if (o.min !== undefined && v < o.min) return { msg: o.name + ' must be at least ' + o.min + '.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + n0(o.max) + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + (ci > 0 && !/^[\d$\u2212+\u2014-]/.test(c) ? ' class="txt"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function short(x) { if (x >= 1e6) return '$' + (Math.round(x / 1e5) / 10) + 'M'; if (x >= 1e3) return '$' + Math.round(x / 1e3) + 'K'; return '$' + Math.round(x); }
  /* income tax saved by the deductible part of the contribution, 2026 tax tables (the self-employment tax engine's tables), standard deduction */
  function taxSaved(status, type, pay, job, k1, deduct) {
    var STD = SE.STD[status] !== undefined ? status : 'single', tot, a, b;
    function it(ret) {
      if (type === 'corp') { var inc = Math.max(0, pay + job + k1 - ret); return SE.tax(STD, Math.max(0, inc - SE.STD[STD])); }
      var s = SE.seTax(pay, 0, job), halfBiz = s.base > 0 ? s.half * s.businessBase / s.base : 0;
      var agi = job + pay - s.half - ret, ti = Math.max(0, agi - SE.STD[STD]), qbi = pay > 0 ? Math.max(0, pay - halfBiz - ret) : 0, q = SE.qbiDeduction(STD, qbi, ti, false);
      return SE.tax(STD, Math.max(0, ti - (ti > 0 ? q.ded : 0)));
    }
    a = it(0); b = it(deduct); return Math.max(0, a - b);
  }
  function limitText(o) {
    var Y = o.Y;
    if (o.by === 'cap') return 'The overall limit is the cap: ' + d0(Y.dc) + ' for the employee and employer parts together, before any catch-up.';
    if (o.by === 'paycap') return 'The pay cap is the limit: only the first ' + d0(Y.comp) + ' of pay counts for the employer part.';
    if (o.by === 'earn') return o.type === 'corp' ? 'Your pay is the limit: you cannot put in more than you are paid.' : 'Your earnings are the limit: the employee part cannot be more than your income after the employer part.';
    if (o.rm.reg < Y.def - 1e-9) return 'Your profit sets the employer part, and your other plan already used ' + d0(Y.def - o.rm.reg) + ' of the ' + d0(Y.def) + ' employee limit.';
    return o.type === 'corp' ? 'The employee part is at its ' + d0(Y.def) + ' limit and the employer part is ' + pf(o.rate * 100) + ' of your W-2 pay.' : 'The employee part is at its ' + d0(Y.def) + ' limit and the employer part is ' + pf(o.rate / (1 + o.rate) * 100) + ' of your net earnings: your profit sets the total.';
  }
  function bar(o, afterOn) {
    var Y = o.Y, S = Y.dc + o.catchMax; if (S <= 0) return '';
    var w = function (v) { return (Math.max(0, v) / S * 100).toFixed(2) + '%'; };
    var usedDc = o.d + o.c, room = afterOn ? o.after : 0, spacer = Math.max(0, Y.dc - usedDc - room), cuMax = o.catchMax;
    var h = '<div class="sk-bar" role="img" aria-label="The contribution against the overall limit">';
    if (o.d > 0) h += '<span class="sk-d" style="width:' + w(o.d) + '"></span>';
    if (o.c > 0) h += '<span class="sk-c" style="width:' + w(o.c) + '"></span>';
    if (room > 0) h += '<span class="sk-r" style="width:' + w(room) + '"></span>';
    if (spacer > 0) h += '<span class="sk-g" style="width:' + w(spacer) + '"></span>';
    if (cuMax > 0) { h += '<span class="sk-lim"></span>'; if (o.cu > 0) h += '<span class="sk-u" style="width:' + w(o.cu) + '"></span>'; }
    h += '</div><div class="prv-bar-k">';
    h += '<span><b class="prv-sw sk-d"></b>You, as the employee ' + d0(o.d) + '</span><span><b class="prv-sw sk-c"></b>The business, as the employer ' + d0(o.c) + '</span>';
    if (o.cu > 0) h += '<span><b class="prv-sw sk-u"></b>Catch-up ' + d0(o.cu) + '</span>';
    if (afterOn && o.after > 0) h += '<span><b class="prv-sw sk-r"></b>Room left, only if your plan allows after-tax money ' + d0(o.after) + '</span>';
    h += '</div>';
    return h;
  }
  function chart(q, o, spx) {
    var W = 320, Hh = 230, pl = 50, pr = 10, pt = 14, pb = 44, pw_ = W - pl - pr, ph = Hh - pt - pb, i, Y = o.Y;
    var xmax = Math.max(150000, Math.ceil(o.pay * 1.6 / 50000) * 50000); if (xmax > 5e6) xmax = 5e6;
    var top = Y.dc + o.catchMax, pts = [], sep = [], steps = 48;
    for (i = 0; i <= steps; i++) { var x = xmax * i / steps, z = {}, kk; for (kk in q) z[kk] = q[kk]; z.pay = x; var cc = E.contrib(z); pts.push([x, cc.total]); sep.push([x, cc.sep]); }
    var maxY = top * 1.06;
    function X(v) { return pl + pw_ * v / xmax; } function Y_(v) { return pt + ph * (1 - v / maxY); }
    var s = '<svg class="sk-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="The most you can put in at different profits, solo 401(k) against a SEP IRA">';
    [0, 0.5, 1].forEach(function (f) { var v = top * f; s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y_(v).toFixed(2) + '" y2="' + Y_(v).toFixed(2) + '" stroke="#EDE3CE" stroke-width="1"/><text x="' + (pl - 5) + '" y="' + (Y_(v) + 4).toFixed(2) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + (f === 0 ? '$0' : short(v)) + '</text>'; });
    s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y_(Y.dc).toFixed(2) + '" y2="' + Y_(Y.dc).toFixed(2) + '" stroke="#8F5C13" stroke-width="1.2" stroke-dasharray="4 3"/>';
    var sl = '', ql = ''; pts.forEach(function (p, j) { sl += (j ? ' L' : 'M') + X(p[0]).toFixed(2) + ' ' + Y_(p[1]).toFixed(2); }); sep.forEach(function (p, j) { ql += (j ? ' L' : 'M') + X(p[0]).toFixed(2) + ' ' + Y_(p[1]).toFixed(2); });
    s += '<path class="sk-sep" d="' + ql + '" fill="none" stroke="#B5761F" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"/><path class="sk-solo" d="' + sl + '" fill="none" stroke="#37503F" stroke-width="2.6" stroke-linejoin="round"/>';
    var px = X(Math.min(o.pay, xmax)), py = Y_(Math.min(o.total, maxY));
    s += '<g class="sk-you"><circle cx="' + px.toFixed(2) + '" cy="' + py.toFixed(2) + '" r="5.5" fill="#B4442F" stroke="#fff" stroke-width="1.5"/></g>';
    var by = pt + ph + 17;
    s += '<text x="' + pl + '" y="' + by + '" font-size="13" fill="#6B5F52">$0</text><text x="' + (pl + pw_ / 2) + '" y="' + by + '" text-anchor="middle" font-size="13" fill="#6B5F52">' + short(xmax / 2) + '</text><text x="' + (W - pr) + '" y="' + by + '" text-anchor="end" font-size="13" fill="#6B5F52">' + short(xmax) + '</text>';
    s += '<text x="' + (pl + pw_ / 2) + '" y="' + (by + 18) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#37503F">' + (o.type === 'corp' ? 'W-2 pay' : 'Net profit') + '</text></svg>';
    $('skChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw sk-d"></b>Solo 401(k)</span><span><b class="prv-sw sk-c"></b>SEP IRA</span><span><b class="prv-sw" style="background:#B4442F"></b>You</span><span>Dashed line: the overall limit, ' + d0(Y.dc) + '</span></div>';
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#skBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  function render() {
    var type = segVal('skType') || 'self', corp = type === 'corp', year = +(segVal('skYear') || 2026), Y = E.YEARS[year];
    var roth = +(segVal('skRoth') || 0), spOn = (segVal('skSp') || 'no') === 'yes';
    show('skAdv', st.adv); show('skK1W', st.adv && corp); show('skPriorW', st.adv && corp); show('skSpW', st.adv && spOn);
    $('skPayLab').textContent = corp ? 'W-2 pay from your corporation' : 'Net profit from the business';
    $('skPayUnit').textContent = '$ a year';
    var Pa = read('skPay', { name: corp ? 'Your W-2 pay' : 'Your net profit', ex: '100,000', max: 1e9 }), Ag = read('skAge', { name: 'Your age', ex: '45', int: true, min: 16, max: 110 });
    var Ot = read('skOther', { name: 'Deferrals at your other plan', ex: '10,000', max: 1e7 }), Jb = read('skJob', { name: 'W-2 wages from a job', ex: '60,000', max: 1e9 }), Rt = read('skRate', { name: 'The employer rate', ex: '25', min: 0.1, max: 25 });
    var K1 = read('skK1', { name: 'The profit left after your pay', ex: '50,000', max: 1e9 }), Pr = read('skPrior', { name: 'Last year\u2019s W-2 pay', ex: '160,000', max: 1e9 }), Stt = read('skState', { name: 'The state tax rate', ex: '5', max: 20 });
    var Wt = read('skWant', { name: 'The amount you want to put in', ex: '50,000', max: 1e8 }), Gy = read('skGrowY', { name: 'The number of years', ex: '20', int: true, min: 1, max: 60 }), Gr = read('skGrowR', { name: 'The yearly return', ex: '6', max: 30 }), Bl = read('skBal', { name: 'The plan balance', ex: '300,000', max: 1e10 });
    var Sp = read('skSpPay', { name: 'Your spouse\u2019s pay', ex: '40,000', max: 1e9 }), Sa = read('skSpAge', { name: 'Your spouse\u2019s age', ex: '45', int: true, min: 16, max: 110 });
    var soft = null;
    [[Ag, 'skAge'], [Ot, 'skOther'], [Jb, 'skJob'], [Rt, 'skRate'], [K1, 'skK1'], [Pr, 'skPrior'], [Stt, 'skState'], [Wt, 'skWant'], [Gy, 'skGrowY'], [Gr, 'skGrowR'], [Bl, 'skBal'], [Sp, 'skSpPay'], [Sa, 'skSpAge']].forEach(function (z) { if (!soft && z[0].msg) soft = { msg: z[0].msg + ' It is left out for now.', at: z[1] }; });
    var age = Ag.v !== undefined ? Ag.v : null, other = Ot.v !== undefined ? Ot.v : 0, job = Jb.v !== undefined ? Jb.v : 0, rate = Rt.v !== undefined ? Rt.v / 100 : E.DEF_RATE, k1 = K1.v !== undefined ? K1.v : 0, stRate = Stt.v !== undefined ? Stt.v : 0;
    var status = $('skStat').value || 'single';
    /* notes under each field */
    setNote('skPayNote', Pa.e ? '' : Pa.msg ? '' : corp ? d0(Pa.v) + ' of W-2 pay: the employer part is a share of this, distributions do not count.' : d0(Pa.v) + ' of net profit (Schedule C line 31, or your partnership share).');
    setNote('skAgeNote', Ag.v !== undefined ? (E.catchAmt(Y, Ag.v) > 0 ? 'Age ' + Ag.v + ': a catch-up of ' + d0(E.catchAmt(Y, Ag.v)) + ' is allowed in ' + year + (Ag.v >= 60 && Ag.v <= 63 ? ' (ages 60 to 63).' : ' (age 50 and over).') : 'Under 50: no catch-up.') : 'Empty counts as under 50, with no catch-up. Use your age on December 31, ' + year + '.');
    setNote('skOtherNote', Ot.v !== undefined ? d0(Ot.v) + ' already deferred at another job counts against the ' + d0(Y.def) + ' employee limit, which is per person.' : 'Type what you defer at a job\u2019s 401(k) in ' + year + ': the employee limit is per person, not per plan. Empty counts as $0.');
    setNote('skJobNote', Jb.v !== undefined ? d0(Jb.v) + ' of wages' + (corp ? ' puts your other income in a higher tax bracket.' : ' lowers your Social Security tax on profit above the wage base and sets your tax bracket.') : 'Empty counts as no job.');
    setNote('skRateNote', Rt.v !== undefined ? 'The plan allows ' + pf(Rt.v) + (corp ? ' of pay' : ' of compensation, ' + pf(rate / (1 + rate) * 100) + ' of net earnings') + ' as the employer part.' : 'Empty counts as 25%, the most the law allows (' + (corp ? '25% of W-2 pay' : '20% of net earnings') + ').');
    setNote('skRothNote', roth === 0 ? 'The employee part is pre-tax: it is deducted this year.' : roth === 1 ? 'The employee part is Roth: no deduction now, tax-free later. Your plan must allow Roth deferrals.' : 'Half of the employee part is Roth. Your plan must allow Roth deferrals.');
    setNote('skStatNote', 'The tax saved uses ' + ({ single: 'single', mfj: 'married filing jointly', mfs: 'married filing separately', hoh: 'head of household' }[status]) + ' and the 2026 tax tables.');
    setNote('skStateNote', Stt.v !== undefined ? pf(Stt.v) + ' state income tax on what the deduction saves.' : 'Empty counts as no state income tax.');
    setNote('skK1Note', K1.v !== undefined ? d0(K1.v) + ' of profit after your pay is added to your taxable income.' : 'Type the profit left after your pay (K-1) to place the saving in the right bracket. Empty counts as $0.');
    setNote('skPriorNote', Pr.v !== undefined ? 'The Roth catch-up rule looks at ' + d0(Pr.v) + ', last year\u2019s W-2 pay (the limit is ' + (Y.roth ? d0(Y.roth) : 'not set for ' + year) + ').' : 'Empty uses this year\u2019s pay for the Roth catch-up rule.');
    setNote('skSpNote', spOn ? 'Your spouse takes part as a second person in the plan, as an employee paid W-2 wages by the business.' : 'Turn this on if your spouse is paid W-2 wages by the business.');
    setNote('skSpPayNote', Sp.v !== undefined ? d0(Sp.v) + ' of W-2 pay from the business. Type your own profit after this pay.' : 'Type your spouse\u2019s W-2 pay from the business.');
    setNote('skSpAgeNote', Sa.v !== undefined ? 'Age ' + Sa.v + (E.catchAmt(Y, Sa.v) > 0 ? ': catch-up ' + d0(E.catchAmt(Y, Sa.v)) + '.' : ': no catch-up.') : 'Empty counts as under 50.');
    setNote('skWantNote', Wt.v !== undefined ? 'The page shows the ' + (corp ? 'W-2 pay' : 'profit') + ' that lets you put in ' + d0(Wt.v) + '.' : 'Type an amount to see the ' + (corp ? 'pay' : 'profit') + ' it takes.');
    setNote('skGrowYNote', Gy.v !== undefined ? 'The same amount every year for ' + n0(Gy.v) + ' year' + (Gy.v === 1 ? '' : 's') + ', added at the end of each year.' : 'Type the years until you stop to see what the plan could grow to.');
    setNote('skGrowRNote', Gr.v !== undefined ? pf(Gr.v) + ' a year. An assumption, not a forecast.' : Gy.v !== undefined ? 'Empty counts as ' + E.GROW_R + '% a year, an assumption.' : 'Used with the number of years above.');
    setNote('skBalNote', Bl.v !== undefined ? (Bl.v > E.FORM5500 ? d0(Bl.v) + ' is more than ' + d0(E.FORM5500) + ': the plan must file Form 5500-EZ each year.' : d0(Bl.v) + ' is at or under ' + d0(E.FORM5500) + ': no yearly Form 5500-EZ is needed (a final-year form is).') : 'Type the plan\u2019s balance at the end of the year to check if Form 5500-EZ is due.');
    var big = $('skBig'), sub = $('skSub'), lab = $('skLab');
    function none(msg, hintMsg, at) { big.textContent = '\u2014'; sub.textContent = msg; $('skBody').style.display = 'none'; $('skMLab').textContent = 'You can put in'; $('skMVal').textContent = '\u2014'; setHint(hintMsg || '', at); }
    if (Pa.e) return none(corp ? 'Type your W-2 pay from the corporation to see how much you can put in.' : 'Type your net profit to see how much you can put in.', Pa.partial ? 'Finish the number.' : '', Pa.partial ? 'skPay' : '');
    if (Pa.msg && /cannot be negative/.test(Pa.msg)) return none('A loss leaves nothing to put in: $0 for ' + year + '.', 'A loss counts as $0 here. Type a positive ' + (corp ? 'W-2 pay' : 'net profit') + ' to see the contribution.', 'skPay');
    if (Pa.msg) return none('Fix the number to see the result.', Pa.msg, 'skPay');
    if (Pa.v <= 0) return none('Your ' + (corp ? 'W-2 pay' : 'net profit') + ' must be above $0.', 'Your ' + (corp ? 'W-2 pay' : 'net profit') + ' must be above $0 to put money in.', 'skPay');
    setHint(soft ? soft.msg : '', soft ? soft.at : '');
    var q = { y: year, type: type, pay: Pa.v, age: age, other: other, job: job, rate: rate, roth: roth, prior: Pr.v !== undefined ? Pr.v : null };
    var o = E.contrib(q), Yy = o.Y;
    if (o.total <= 0 && !corp) return none('Your net profit after the self-employment tax is $0, so nothing can go in.', '', '');
    lab.textContent = 'You can put in for ' + year; big.textContent = d0(o.total);
    sub.textContent = d0(o.d) + ' you, as the employee + ' + d0(o.c) + ' the business, as the employer' + (o.cu > 0 ? ' + ' + d0(o.cu) + ' catch-up' : '');
    $('skBody').style.display = ''; $('skMLab').textContent = 'You can put in'; $('skMVal').textContent = d0(o.total);
    $('skTip').textContent = limitText(o) + (o.forced ? ' Your catch-up of ' + d0(o.cu) + ' has to be Roth because last year\u2019s W-2 pay was above ' + d0(Yy.roth) + '.' : '');
    $('skBar').innerHTML = bar(o, true);
    chart(q, o);
    /* numbers */
    var ts = taxSaved(status, type, o.pay, job, k1, o.deduct), stateSaved = o.deduct * stRate / 100;
    var rows = [];
    if (!corp) rows.push(['Net profit', d0(o.pay)], ['Self-employment tax', d0(o.se)], ['Half of it, deducted from your profit', d0(o.half)], ['Net earnings the plan is based on', d0(o.ne)]);
    else rows.push(['W-2 pay', d0(o.pay)], ['Pay counted for the employer part', d0(o.comp)]);
    rows.push(['Employee part (you)', d0(o.d)], ['Catch-up', d0(o.cu)], ['Employer part (the business)', d0(o.c)], ['Total you can put in', d0(o.total)]);
    if (o.roth > 0) rows.push(['Of that, Roth (not deductible)', d0(o.roth)]);
    rows.push(['Deductible this year', d0(o.deduct)], ['Federal income tax saved, about', d0(ts)]);
    if (stRate > 0) rows.push(['State income tax saved, about', d0(stateSaved)]);
    rows.push(['Cost after the tax saved', d0(o.total - ts - stateSaved)]);
    rows.push(['Room left for after-tax money, if your plan allows it', d0(o.after)]);
    tbl('skNumT', null, rows, rows.map(function (r) { return r[0] === 'Total you can put in' ? 'prv-sum' : ''; }));
    setNote('skNumKey', (corp ? 'The employer part is ' + pf(o.rate * 100) + ' of your W-2 pay.' : 'The employer part is ' + pf(o.rate * 100) + ' of compensation, which for a self-employed person works out to ' + pf(o.rate / (1 + o.rate) * 100) + ' of net earnings (Publication 560). ') + ' Amounts are rounded to the dollar. Self-employment tax is not reduced by the contribution. ' + (o.deduct > 0 ? 'The federal tax saved is ' + pf(ts / o.deduct * 100) + ' of the deduction. ' : '') + 'The tax saved is an estimate from the ' + (status === 'single' ? 'single' : status) + ' filing status' + (job > 0 || k1 > 0 ? ', your other income' : '') + (corp ? ' (no qualified business income deduction)' : '') + ', standard deduction and 2026 tax tables' + (year === 2026 ? '.' : ', also for ' + year + '.'));
    /* other incomes + SEP IRA */
    var pays = corp ? [30000, 50000, 75000, 100000, 150000, 200000, 300000] : [20000, 40000, 60000, 80000, 100000, 150000, 200000, 300000, 400000];
    var trows = [['Yours: ' + d0(o.pay), d0(o.d + o.cu), d0(o.c), d0(o.total), d0(o.sep)]], tcls = ['prv-sum'];
    pays.forEach(function (p) { var z = {}, kk; for (kk in q) z[kk] = q[kk]; z.pay = p; var c2 = E.contrib(z); trows.push([d0(p), d0(c2.d + c2.cu), d0(c2.c), d0(c2.total), d0(c2.sep)]); tcls.push(''); });
    tbl('skTblT', [corp ? 'W-2 pay' : 'Net profit', 'You put in', 'Employer part', 'Solo 401(k) total', 'SEP IRA total'], trows, tcls);
    setNote('skTblKey', 'Same age, year and other plans as above. A SEP IRA has only the employer part, so at a modest ' + (corp ? 'W-2 pay' : 'profit') + ' the solo 401(k) allows far more. Your solo total is ' + d0(o.total - o.sep) + ' ' + (o.total >= o.sep ? 'more' : 'less') + ' than a SEP IRA at your own figure.');
    /* reverse */
    show('skRevW', Wt.v !== undefined && !Wt.msg);
    if (Wt.v !== undefined) {
      var need = E.solve(q, Wt.v);
      if (need === null) { var mx = E.maxTotal(q); tbl('skRevT', null, [['You want to put in', d0(Wt.v)], ['The most the plan allows at any ' + (corp ? 'pay' : 'profit'), d0(mx)]], ['', 'prv-sum']); setNote('skRevKey', d0(Wt.v) + ' is more than the plan allows in ' + year + ' for your age and other plans, whatever you earn.'); }
      else { var z2 = {}, kk2; for (kk2 in q) z2[kk2] = q[kk2]; z2.pay = need; var r2 = E.contrib(z2); tbl('skRevT', null, [['You want to put in', d0(Wt.v)], [corp ? 'W-2 pay needed' : 'Net profit needed', d0(need)], ['Employee part and catch-up', d0(r2.d + r2.cu)], ['Employer part', d0(r2.c)], ['Total', d0(r2.total)]], ['', 'prv-sum', '', '', '']); setNote('skRevKey', need === 0 ? 'Nothing is needed.' : 'The smallest whole-dollar ' + (corp ? 'W-2 pay' : 'net profit') + ' for which the plan allows at least ' + d0(Wt.v) + ', with your age, year and other plans.' + (need > 0 && o.pay >= need ? ' You already earn more than that.' : '')); }
    }
    /* spouse */
    show('skSpResW', spOn && Sp.v !== undefined && !Sp.msg);
    if (spOn && Sp.v !== undefined && !Sp.msg) {
      var sq = { y: year, type: 'corp', pay: Sp.v, age: Sa.v !== undefined ? Sa.v : null, other: 0, job: 0, rate: rate, roth: roth, prior: null }, so = E.contrib(sq);
      tbl('skSpT', ['', 'You', 'Your spouse', 'Together'], [['Employee part', d0(o.d), d0(so.d), d0(o.d + so.d)], ['Catch-up', d0(o.cu), d0(so.cu), d0(o.cu + so.cu)], ['Employer part', d0(o.c), d0(so.c), d0(o.c + so.c)], ['Total', d0(o.total), d0(so.total), d0(o.total + so.total)]], ['', '', '', 'prv-sum']);
      setNote('skSpKey', 'Your spouse\u2019s part is ' + pf(rate * 100) + ' of ' + d0(Sp.v) + ' of W-2 pay plus the employee part. Their own limit is separate from yours. Your profit above is taken as typed, so enter it after your spouse\u2019s pay and employer contribution.');
    }
    /* growth */
    show('skGrowW', Gy.v !== undefined && !Gy.msg);
    if (Gy.v !== undefined && !Gy.msg) {
      var gr = Gr.v !== undefined ? Gr.v : E.GROW_R, fv = E.grow(o.total, Gy.v, gr), put = o.total * Gy.v;
      tbl('skGrowT', null, [['Put in every year', d0(o.total)], ['Years', n0(Gy.v)], ['Return a year', pf(gr)], ['Total put in', d0(put)], ['Growth', d0(fv - put)], ['Balance at the end', d0(fv)]], ['', '', '', '', '', 'prv-sum']);
      setNote('skGrowKey', 'The same amount every year, added at the end of the year, with a steady return. Limits rise over time and your income changes, so treat it as a rough picture, not a forecast.');
    }
    /* deadlines */
    tbl('skDueT', ['What', 'When'], [['Employee part: choose it by', 'December 31, ' + year + ' (your plan document decides)'], ['Employer part: deposit by', 'Your tax return due date for ' + year + ', April 15, ' + (year + 1) + ' (October 15, ' + (year + 1) + ' with an extension)'], ['Form 5500-EZ', 'Only if the plan holds more than ' + d0(E.FORM5500) + ' at the end of the plan year, and in the plan\u2019s final year']], ['', '', '']);
    /* notes */
    var notes = [];
    notes.push('A solo 401(k) is for an owner with no common-law employees, or the owner and a spouse. Once an eligible employee is hired, they must be included in the plan.');
    notes.push('The employee limit of ' + d0(Yy.def) + ' is per person across every 401(k), 403(b) and SARSEP you take part in.' + (other > 0 ? ' You typed ' + d0(other) + ' at another plan, so ' + d0(o.rm.reg) + ' is left here.' : ''));
    notes.push('Catch-up money is allowed only if your plan allows it, and it sits on top of the ' + d0(Yy.dc) + ' overall limit.');
    if (year >= 2026) notes.push('From 2026 a catch-up must be Roth if you were paid more than ' + d0(Yy.roth) + ' in W-2 (FICA) wages by the business that sponsors the plan the year before. Net self-employment profit is not W-2 wages.');
    if (corp) notes.push('The employer part is based on your W-2 pay only, not distributions: a higher salary raises the limit and also raises payroll tax.');
    if (Bl.e || Bl.v === undefined) notes.push('A plan with more than ' + d0(E.FORM5500) + ' at year end files Form 5500-EZ.');
    $('skNotes').innerHTML = notes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    /* copy and steps */
    $('skCopyTxt').textContent = 'Solo 401(k) for ' + year + ': ' + (corp ? 'W-2 pay ' : 'net profit ') + d0(o.pay) + ', age ' + (age === null ? 'under 50' : age) + '. You can put in ' + d0(o.total) + ' (' + d0(o.d) + ' employee + ' + d0(o.c) + ' employer' + (o.cu > 0 ? ' + ' + d0(o.cu) + ' catch-up' : '') + '). Estimate from calcthis.co/solo-401k-calculator/';
    var how = [];
    if (!corp) {
      how.push('Self-employment tax: ' + d0(o.pay) + ' \u00d7 92.35% = ' + d0(o.pay * E.FACTOR) + ' of earnings; 12.4% Social Security (up to the ' + d0(Yy.wb) + ' wage base, less your job wages) plus 2.9% Medicare = ' + d0(o.se) + '. Half of it, ' + d0(o.half) + ', is deducted.');
      how.push('Net earnings = ' + d0(o.pay) + ' \u2212 ' + d0(o.half) + ' = ' + d0(o.ne) + '.');
      how.push('Employer part = net earnings \u00d7 ' + (o.rate / (1 + o.rate)).toFixed(6) + ' (the ' + pf(o.rate * 100) + ' plan rate \u00f7 ' + (1 + o.rate).toFixed(2) + ', from the Publication 560 rate worksheet) = ' + d0(o.s.s5) + ', capped by ' + d0(o.s.s6) + ' (' + pf(o.rate * 100) + ' of the ' + d0(Yy.comp) + ' pay cap), the overall limit less the employee part (' + d0(o.s.s10) + ') and half of the net earnings after the employee part (' + d0(o.s.s12) + '): ' + d0(o.c) + '.');
      how.push('Employee part = the smaller of the ' + d0(o.rm.reg) + ' limit left and your earnings = ' + d0(o.d) + (o.cu > 0 ? '; catch-up ' + d0(o.cu) + '.' : '.'));
    } else {
      how.push('The employer part is ' + pf(o.rate * 100) + ' of ' + d0(o.comp) + ' of W-2 pay = ' + d0(o.rate * o.comp) + ', capped by the overall limit less the employee part (' + d0(Yy.dc - o.d) + '): ' + d0(o.c) + '.');
      how.push('The employee part is the smaller of the ' + d0(o.rm.reg) + ' limit left and your pay = ' + d0(o.d) + (o.cu > 0 ? '; catch-up ' + d0(o.cu) + '.' : '.'));
    }
    how.push('Total = ' + d0(o.d) + ' + ' + d0(o.c) + (o.cu > 0 ? ' + ' + d0(o.cu) : '') + ' = ' + d0(o.total) + '.');
    $('skHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  $('skPay').closest('.card').addEventListener('input', render);
  $('skPay').closest('.card').addEventListener('change', render);
  ['skType', 'skYear', 'skRoth', 'skSp'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['skPay', 'skAge', 'skOther', 'skJob', 'skRate', 'skK1', 'skPrior', 'skState', 'skWant', 'skGrowY', 'skGrowR', 'skBal', 'skSpPay', 'skSpAge'];
  function clear() { FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('skType', 'self'); setSeg('skYear', '2026'); setSeg('skRoth', '0'); setSeg('skSp', 'no'); $('skStat').value = 'single'; render(); }
  $('skClear').addEventListener('click', clear);
  $('skEx').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var p = b.getAttribute('data-ex').split(':');
    clear(); setSeg('skType', p[0]); $('skPay').value = p[1]; $('skAge').value = p[2] || ''; render();
  });
  $('skAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('skAdvBtn').classList.toggle('open', st.adv); $('skAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['skOther', 'skJob', 'skRate', 'skK1', 'skPrior', 'skState', 'skWant', 'skGrowY', 'skGrowR', 'skBal', 'skSpPay', 'skSpAge'].forEach(function (id) { $(id).value = ''; }); setSeg('skRoth', '0'); setSeg('skSp', 'no'); $('skStat').value = 'single'; }
    render();
  });
  window.addEventListener('resize', fitTables);
  render();
};
/* SOLO401K:END */
