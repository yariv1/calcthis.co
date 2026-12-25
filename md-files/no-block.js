/* NOOT:BEGIN */
/* ==== No Tax on Overtime Calculator (/no-tax-on-overtime-calculator/) ====
   Engine: CalcThis.ooEngine (built on CalcThis.itEngine: federal 2025 + 2026, Schedule 1-A qualified overtime deduction, $12,500 / $25,000 cap, $100 per $1,000 phase-out).
   Sources: IRS FS-2026-13 (August 2026) and Notice 2025-69 (both read 2026-12-25). Notes: md-files/calcthis-overtimerefund-research.md.
   Page: CalcThis.initNoOtCalc (ids no*). Edit md-files/no-block.js and run md-files/no-splice.js. */
/* NOOT-ENGINE:START */
CalcThis.ooEngine = (function () {
  var IT = CalcThis.itEngine;
  var STEP = 100, PER = [['Weekly', 52], ['Every two weeks', 26], ['Twice a month', 24], ['Monthly', 12]];
  function n(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function p(x) { return Math.max(0, n(x)); }
  function has(x) { return x !== undefined && x !== null && x !== '' && isFinite(Number(x)); }
  function capOf(status) { return status === 'mfj' ? 25000 : 12500; }
  function thrOf(status) { return status === 'mfj' ? 300000 : 150000; }
  /* the deduction left at a given income: the limit first, then $100 off for every full $1,000 over the threshold */
  function dedAt(qual, status, agi) { return Math.max(0, Math.min(qual, capOf(status)) - STEP * Math.floor(Math.max(0, agi - thrOf(status)) / 1000)); }

  /* the user's own overtime for the year: the deductible half ("own") and the whole overtime pay ("pay") */
  function overtime(inp) {
    var mode = inp.mode === 'stub' || inp.mode === 'w2' ? inp.mode : 'hours';
    var o = { mode: mode, own: 0, pay: 0, ready: false, factor: 1, assumed: false, weeks: 52 };
    if (mode === 'hours') {
      var weeks = has(inp.weeks) ? p(inp.weeks) : 52, mult = +inp.mult === 2 ? 2 : 1.5;
      o.weeks = weeks; o.mult = mult;
      o.ready = p(inp.rate) > 0 && p(inp.hours) > 0;
      o.own = p(inp.rate) * 0.5 * p(inp.hours) * weeks;
      o.pay = p(inp.rate) * mult * p(inp.hours) * weeks;
    } else if (mode === 'stub') {
      var month = Math.min(12, Math.max(1, Math.round(n(inp.month) || 12)));
      o.factor = 12 / month; o.month = month; o.kind = inp.stubKind === 'half' ? 'half' : 'total';
      if (o.kind === 'half') { o.ready = p(inp.stHalf) > 0; o.own = p(inp.stHalf) * o.factor; o.pay = o.own * 3; o.assumed = true; }
      else { o.ready = p(inp.st15) > 0 || p(inp.st2) > 0; o.own = (p(inp.st15) / 3 + p(inp.st2) / 4) * o.factor; o.pay = (p(inp.st15) + p(inp.st2)) * o.factor; }
    } else {
      o.ready = p(inp.tt) > 0; o.own = p(inp.tt); o.pay = o.own * 3; o.assumed = true;
      if (p(inp.ttStub) > 0) o.check = p(inp.ttStub) / 3;
    }
    return o;
  }

  /* level 0 = only the deduction and the saving (used by the tables) */
  function run(inp, level) {
    var year = +inp.year === 2025 ? 2025 : 2026, st = /^(single|mfj|mfs|hoh)$/.test(inp.status) ? inp.status : 'single', joint = st === 'mfj';
    var ot = overtime(inp);
    var out = { year: year, status: st, joint: joint, ot: ot, cap: capOf(st), thr: thrOf(st) };
    if (!ot.ready) { out.need = 'ot'; return out; }
    var spouse = joint ? p(inp.spouse) : 0, total = ot.own + spouse;
    var income = has(inp.income) ? p(inp.income) : null, estimated = false;
    if (income === null && ot.mode === 'hours') { income = p(inp.rate) * 40 * 52 + ot.pay; estimated = true; }
    out.spouse = spouse; out.total = total; out.estimated = estimated;
    var steps = [], qual = total;
    function cut(k, why) { if (qual > 0.004) { steps.push({ k: k, amt: qual, why: why }); qual = 0; } }
    if (inp.exempt === 'yes') cut('exempt', 'You are exempt from federal overtime rules, so your overtime does not qualify.');
    if (inp.ssn === 'no') cut('ssn', 'A Social Security number on the return is required.');
    if (st === 'mfs') cut('mfs', 'Married people must file jointly to claim this deduction.');
    out.qual = qual;
    if (income === null) { out.need = 'income'; out.steps = steps; return out; }
    out.income = income;
    var wages = Math.max(0, income - p(inp.pretax)), kids = Math.floor(p(inp.kids));
    function itp(ded) { return { year: year, status: st, age: 35, kids: kids, wages: wages, overtime: ded }; }
    var base = IT.all(itp(0)), withD = qual > 0 ? IT.all(itp(qual)) : base;
    var ded = qual > 0 ? withD.f.overtime : 0, afterCap = Math.min(qual, capOf(st));
    if (qual - afterCap > 0.004) steps.push({ k: 'cap', amt: qual - afterCap, why: 'The deduction is limited to $' + capOf(st).toLocaleString('en-US') + '.' });
    if (afterCap - ded > 0.004) steps.push({ k: 'phase', amt: afterCap - ded, why: 'The deduction shrinks by $100 for every $1,000 of income over $' + thrOf(st).toLocaleString('en-US') + '.' });
    var fedSaved = base.f.fedNet - withD.f.fedNet, rate = p(inp.stRate), stateSaved = ded * rate / 100;
    out.steps = steps; out.ded = ded; out.base = base; out.withD = withD; out.agi = base.f.agi; out.fedSaved = fedSaved; out.rate = rate; out.stateSaved = stateSaved; out.totalSaved = fedSaved + stateSaved;
    out.withheld = has(inp.withheld) ? p(inp.withheld) : null;
    out.taxDue = withD.f.fedNet - withD.f.addlHeld; out.taxDueBefore = base.f.fedNet - base.f.addlHeld;
    out.refund = out.withheld === null ? null : out.withheld - out.taxDue;
    out.refundBefore = out.withheld === null ? null : out.withheld - out.taxDueBefore;
    if (level === 0) return out;
    var mine = Math.min(ot.pay, income);
    out.fica = IT.all({ year: year, status: st, age: 35, wages: income }).fica - IT.all({ year: year, status: st, age: 35, wages: income - mine }).fica;
    out.perPay = PER.map(function (q) { return { name: q[0], n: q[1], amt: fedSaved / q[1] }; });
    return out;
  }
  /* the saving at other amounts of the deductible half, everything else unchanged */
  function atPremium(inp, x) {
    var i = {}, k; for (k in inp) i[k] = inp[k];
    var r0 = run(inp, 0);
    i.mode = 'w2'; i.tt = x; i.ttStub = ''; i.spouse = ''; i.income = r0.income;
    return run(i, 0);
  }
  return { PER: PER, STEP: STEP, capOf: capOf, thrOf: thrOf, dedAt: dedAt, overtime: overtime, run: run, atPremium: atPremium };
})();
/* NOOT-ENGINE:END */

CalcThis.initNoOtCalc = function () {
  var E = CalcThis.ooEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('noRate')) return;
  var st = { year: 2026, mode: 'hours', mult: 1.5, kind: 'total', exempt: 'no', ssn: 'yes', adv: false };
  var H = $('noHint');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function usd(x) { if (Math.abs(x) < 0.005) x = 0; return (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function cell(x) { return Math.abs(x) >= 100000 ? mon0(x) : usd(x); }
  function mon0(x) { x = Math.round(x) || 0; return (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US'); }
  function num(x) { return (Math.round(x * 100) / 100).toLocaleString('en-US'); }
  function read(id, o) {
    o = o || {};
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t), max = o.max === undefined ? 1e9 : o.max;
    if (v < 0) return { msg: o.name + ' cannot be negative.' };
    if (v > max) return { msg: o.name + ' must be ' + (o.maxText || 'no more than 1,000,000,000') + '.' };
    if (o.int && v % 1 !== 0) return { msg: o.name + ' must be a whole number.' };
    return { v: v };
  }
  var SPEC = {
    noRate: { key: 'rate', name: 'Hourly rate', ex: '25', max: 100000, maxText: 'no more than 100,000' },
    noHours: { key: 'hours', name: 'Overtime hours a week', ex: '8', max: 128, maxText: 'no more than 128' },
    noWeeks: { key: 'weeks', name: 'Weeks with overtime', ex: '50', max: 53, maxText: 'no more than 53' },
    noSt15: { key: 'st15', name: 'Time-and-a-half total', ex: '9000' },
    noSt2: { key: 'st2', name: 'Double-time total', ex: '1200' },
    noStHalf: { key: 'stHalf', name: 'Overtime premium', ex: '3000' },
    noTT: { key: 'tt', name: 'The code TT amount', ex: '5000' },
    noTTStub: { key: 'ttStub', name: 'Overtime total on your stub', ex: '15000' },
    noSpouse: { key: 'spouse', name: 'Spouse’s overtime premium', ex: '4000' },
    noIncome: { key: 'income', name: 'Total pay', ex: '65000' },
    noWith: { key: 'withheld', name: 'Tax withheld', ex: '6000' },
    noPretax: { key: 'pretax', name: 'Pre-tax savings', ex: '3000' },
    noKids: { key: 'kids', name: 'Children under 17', ex: '2', int: true, max: 20, maxText: 'a whole number up to 20' },
    noStRate: { key: 'stRate', name: 'State tax rate', ex: '4.5', pc: true, max: 20, maxText: 'no more than 20%' }
  };
  var BY_MODE = { hours: ['noRate', 'noHours', 'noWeeks'], stubtotal: ['noSt15', 'noSt2'], stubhalf: ['noStHalf'], w2: ['noTT', 'noTTStub'] };
  var COMMON = ['noIncome', 'noWith', 'noPretax', 'noKids', 'noStRate'];
  function modeKey() { return st.mode === 'stub' ? 'stub' + st.kind : st.mode; }
  function status() { var v = $('noStatus').value; return v && v !== 'unsure' ? v : 'single'; }
  function readAll() {
    var inp = { year: st.year, status: status(), mode: st.mode, stubKind: st.kind, mult: st.mult, month: +($('noMonth').value || 12), exempt: st.exempt, ssn: st.ssn }, soft = null, bad = {};
    var ids = BY_MODE[modeKey()].concat(status() === 'mfj' ? ['noSpouse'] : [], COMMON);
    ids.forEach(function (id) {
      var r = read(id, SPEC[id]);
      if (r.msg) { bad[id] = r.msg; if (!soft) soft = { msg: r.msg + ' It is left out for now.', at: id }; }
      if (r.partial) bad[id] = bad[id] || 'partial';
      if (r.v !== undefined) inp[SPEC[id].key] = r.v;
    });
    return { inp: inp, soft: soft, bad: bad };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  var LAB = { exempt: 'Exempt from federal overtime', ssn: 'No Social Security number', mfs: 'Married filing separately', cap: 'Over the yearly limit', phase: 'Lost to the income limit' };

  /* ---------- pictures ---------- */
  function drawSplit(r, inp) {
    var pay = Math.max(r.ot.pay, 0.01), own = r.ot.own, base = own * 2, extra = Math.max(0, pay - base - own);
    var parts = [['no-base', 'Your normal rate for those hours: taxed', base], ['no-ded', 'The extra half: can be deducted', own]];
    if (extra > 0.004) parts.push(['no-extra', 'Pay above time-and-a-half: taxed', extra]);
    $('noSplit').innerHTML = '<div class="no-bar">' + parts.map(function (q) { return '<i class="' + q[0] + '" style="width:' + (q[2] / pay * 100).toFixed(4) + '%" data-v="' + q[2].toFixed(2) + '"></i>'; }).join('') + '</div>' +
      parts.map(function (q) { return '<div class="no-leg"><span class="no-dot ' + q[0] + '"></span><span class="no-k">' + esc(q[1]) + '</span><span class="no-v">' + mon0(q[2]) + '</span></div>'; }).join('');
    setNote('noSplitKey', (r.ot.assumed ? 'Whole overtime pay worked back from the premium at time-and-a-half. ' : '') + 'Social Security and Medicare of ' + usd(r.fica) + ' are still taken from your overtime pay of ' + mon0(r.ot.pay) + '.');
  }
  function drawCurve(r) {
    var cap = r.cap, thr = r.thr, room = Math.min(r.qual, cap);
    if (!(room > 0)) { $('noCurve').innerHTML = ''; setNote('noCurveKey', 'Nothing qualifies with these answers, so there is no line to draw.'); return; }
    var end = thr + Math.ceil(room / E.STEP) * 1000, xmax = Math.ceil(Math.max(end * 1.08, Math.min(r.agi * 1.08, end * 2)) / 50000) * 50000;
    var W = 340, Ht = 230, L = 54, R = 14, T = 26, B = 46, pw = W - L - R, ph = Ht - T - B;
    var ymax = Math.ceil(room * 1.1 / 1000) * 1000 || 1000;
    function X(x) { return L + Math.min(x, xmax) / xmax * pw; }
    function Y(y) { return T + ph - y / ymax * ph; }
    var pts = [[0, room], [thr, room]], k, steps = Math.ceil(room / E.STEP), every = Math.max(1, Math.round(steps / 60));
    for (k = every; k < steps; k += every) pts.push([thr + k * 1000, room - k * E.STEP]);
    pts.push([thr + steps * 1000, 0], [xmax, 0]);
    function short(x) { return x >= 1e6 ? '$' + num(x / 1e6) + 'M' : x >= 1000 ? '$' + Math.round(x / 1000) + 'k' : '$' + Math.round(x); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Overtime deduction by total income" class="no-svg">';
    [0, 0.5, 1].forEach(function (f) { var y = ymax * f; s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(y) + 4).toFixed(1) + '" text-anchor="end" font-size="14" fill="#6B5F52">' + short(y) + '</text>'; });
    [0, 0.5, 1].forEach(function (f) { var x = xmax * f; s += '<text x="' + X(x).toFixed(1) + '" y="' + (Ht - 26) + '" text-anchor="' + (f === 0 ? 'start' : f === 1 ? 'end' : 'middle') + '" font-size="14" fill="#6B5F52">' + short(x) + '</text>'; });
    s += '<text x="' + (L + pw / 2) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="14" fill="#6B5F52">Total income</text>';
    s += '<polyline fill="none" stroke="#B5761F" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ') + '"/>';
    var cx = X(r.agi), cy = Y(r.ded), anchor = cx > W - 80 ? 'end' : cx < L + 40 ? 'start' : 'middle';
    s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="2"/><text x="' + cx.toFixed(1) + '" y="' + (cy - 10).toFixed(1) + '" text-anchor="' + anchor + '" font-size="14" font-weight="700" fill="#37503F">' + (r.agi > xmax ? 'You →' : 'You') + '</text></svg>';
    $('noCurve').innerHTML = s;
    setNote('noCurveKey', 'Your deduction at each total income. It is flat up to ' + mon0(thr) + ', then loses $100 for every $1,000 more. At ' + mon0(r.agi) + ' you keep ' + mon0(r.ded) + '.');
  }

  function notes(r, A) {
    var v = A.inp, s = status(), joint = s === 'mfj', yr = st.year;
    function raw(id) { return $(id).value.trim() && !A.bad[id]; }
    var ot = E.overtime(v), need = 'Type your overtime to see the result.';
    setNote('noYearNote', yr === 2026 ? '2026: your return can only use the amount your employer prints in W-2 box 12 with code TT. Until you have it, hours and pay stubs give an estimate.' : '2025: if your W-2 does not show the amount, the IRS lets you work it out from your pay stubs (Notice 2025-69).');
    setNote('noStatusNote', $('noStatus').value === 'unsure' ? 'Worked out as single for now. Married couples need to file jointly to deduct overtime.' : s === 'mfs' ? 'Married filing separately cannot claim this deduction.' : 'Limit ' + mon0(E.capOf(s)) + '; it starts to shrink above ' + mon0(E.thrOf(s)) + ' of income.');
    setNote('noModeNote', st.mode === 'hours' ? 'Works out the extra half from your pay rate and hours.' : st.mode === 'stub' ? 'Use the year-to-date overtime figures on your latest pay stub.' : yr === 2026 ? 'Box 12, code TT, on your W-2 from 2026.' : 'The overtime premium your employer showed for 2025.');
    setNote('noRateNote', raw('noRate') ? (v.hours > 0 ? (v.mult === 2 ? 'Double time pays ' + usd(v.rate * 2) : 'Time-and-a-half pays ' + usd(v.rate * 1.5)) + ' an hour; ' + usd(v.rate * 0.5) + ' of it can be deducted.' : 'Now type your overtime hours.') : '');
    setNote('noHoursNote', raw('noHours') ? (v.rate > 0 ? num(v.hours) + ' hours a week × ' + num(ot.weeks) + ' weeks = ' + num(v.hours * ot.weeks) + ' overtime hours.' : 'Now type your hourly rate.') : 'Hours over 40 in a week.');
    setNote('noWeeksNote', raw('noWeeks') ? (ot.ready ? 'Overtime counted in ' + num(v.weeks) + ' weeks.' : 'Type your rate and hours first.') : 'Empty: counted as all 52 weeks.');
    setNote('noMultNote', st.mult === 2 ? 'Double time: only the first extra half can be deducted.' : 'Time-and-a-half: the extra half can be deducted.');
    setNote('noKindNote', st.kind === 'half' ? 'The figure that is only the premium, not the whole overtime pay.' : 'The whole overtime pay, normal rate included.');
    setNote('noSt15Note', raw('noSt15') ? 'The extra half is one third of this: ' + mon0(v.st15 / 3) + '.' : '');
    setNote('noSt2Note', raw('noSt2') ? 'The deductible half is one quarter of this: ' + mon0(v.st2 / 4) + '.' : '');
    setNote('noHalfNote', raw('noStHalf') ? 'Used as the deductible half as it is.' : '');
    var m = v.month, f = 12 / m;
    setNote('noMonthNote', m === 12 ? 'A full year: nothing is projected.' : ot.ready ? 'Projected to a full year at the same pace (× ' + num(f) + '): ' + mon0(ot.own) + ' of deductible overtime.' : 'Your figures will be projected to a full year.');
    var ttLab = $('noTT').closest('.fld').querySelector('.lab'); if (ttLab && ttLab.firstChild) ttLab.firstChild.nodeValue = yr === 2026 ? 'W-2 box 12, code TT ' : 'Overtime premium on your 2025 W-2 (often box 14) ';
    setNote('noTTNote', raw('noTT') ? (yr === 2026 ? 'This is the amount your return starts from.' : 'Used as your qualified overtime for 2025. No amount on the W-2? Use your pay stub.') : '');
    var chk = '';
    if (raw('noTTStub')) {
      if (!(v.tt > 0)) chk = 'Type the code TT amount first.';
      else { var exp = v.ttStub / 3, gap = exp - v.tt; chk = Math.abs(gap) <= Math.max(5, exp * 0.01) ? 'Matches: your stub gives ' + mon0(exp) + ' and code TT says ' + mon0(v.tt) + '.' : gap > 0 ? 'Check this: your stub gives ' + mon0(exp) + ' but code TT says ' + mon0(v.tt) + '. ' + (yr === 2026 ? 'Only code TT counts, so ask your employer for a corrected W-2 (W-2c).' : 'Ask your employer which is right.') : 'Code TT is ' + mon0(-gap) + ' higher than your stub gives. You may only deduct overtime actually paid.'; }
    } else if (st.mode === 'w2') chk = 'Optional: your year-end time-and-a-half total, to check the W-2.';
    setNote('noTTStubNote', chk);
    setNote('noSpouseNote', raw('noSpouse') ? (ot.ready ? 'Together: ' + mon0(ot.own + v.spouse) + ', against one shared limit of $25,000.' : need) : 'The extra half only. Empty if your spouse has none.');
    var inc = '';
    if (raw('noIncome')) inc = ot.ready && v.income < ot.pay ? 'This is less than your overtime pay of ' + mon0(ot.pay) + '. Include the overtime.' : ot.ready ? 'Used for your tax bracket and the income limit.' : need;
    else inc = st.mode === 'hours' ? (ot.ready ? 'Empty: estimated as ' + mon0(v.rate * 40 * 52 + ot.pay) + ' (40 hours a week all year plus your overtime).' : 'Empty: estimated from your rate and hours.') : 'Needed for your tax bracket.';
    setNote('noIncomeNote', inc);
    setNote('noWithNote', raw('noWith') ? (r && r.refund !== null && r.refund !== undefined ? 'Compared with your tax for the year.' : 'Type your overtime and pay to see the refund.') : 'Optional: W-2 box 2, to see your refund or bill.');
    setNote('noPretaxNote', raw('noPretax') ? (r && r.ded !== undefined ? 'Taken off your pay before tax: ' + mon0(r.agi) + ' of income.' : need) : '');
    setNote('noKidsNote', raw('noKids') ? (r && r.ded !== undefined ? 'Counted in the tax before and after the deduction.' : need) : '');
    setNote('noStRateNote', raw('noStRate') ? (r && r.ded !== undefined ? mon0(r.ded) + ' × ' + num(v.stRate) + '% = ' + usd(r.stateSaved) + ' of state tax saved.' : need) : 'Leave empty unless your state also exempts overtime.');
    setNote('noExemptNote', st.exempt === 'yes' ? 'Exempt workers have no qualified overtime.' : 'Most hourly workers are not exempt.');
    setNote('noSsnNote', st.ssn === 'no' ? 'The deduction is not allowed without one.' : 'A Social Security number is required on the return.');
  }

  var EMPTY = { hours: 'Type your hourly rate and overtime hours to see your saving.', stubtotal: 'Type the overtime total from your pay stub to see your saving.', stubhalf: 'Type the overtime premium from your pay stub to see your saving.', w2: 'Type your W-2 code TT amount to see your saving.' };
  var FIRST = { hours: 'noRate', stubtotal: 'noSt15', stubhalf: 'noStHalf', w2: 'noTT' };

  function render() {
    var A = readAll(), inp = A.inp, soft = A.soft, r = E.run(inp, 1);
    var yr = String(st.year), lab = 'Tax you save on ' + yr + ' overtime';
    function fail(text, hint) {
      $('noLab').textContent = lab; $('noBig').textContent = '—'; $('noBig').parentNode.classList.remove('cc-long'); $('noSub').textContent = text; $('noBody').style.display = 'none';
      $('noMLab').textContent = 'Tax saved'; $('noMVal').textContent = '—';
      if (hint) setHint(hint.msg, hint.at); else setHint('');
      notes(r, A);
    }
    var need = BY_MODE[modeKey()].filter(function (id) { return id !== 'noTTStub' && id !== 'noWeeks'; });
    var badNeed = need.filter(function (id) { return A.bad[id]; })[0];
    if (r.need === 'ot') {
      if (badNeed) return fail(A.bad[badNeed] === 'partial' ? 'Finish typing your number.' : 'Fix the number to see your result.', A.bad[badNeed] === 'partial' ? { msg: 'Finish the number: digits only, such as ' + SPEC[badNeed].ex + '.', at: badNeed } : { msg: A.bad[badNeed], at: badNeed });
      var zero = need.filter(function (id) { return inp[SPEC[id].key] === 0; })[0];
      return fail(EMPTY[modeKey()], soft || (zero ? { msg: SPEC[zero].name + ' must be above 0.', at: zero } : null));
    }
    if (r.need === 'income') return fail('Type your total pay for the year to see the tax saved. ' + mon0(r.qual) + ' of overtime qualifies before the limits.', soft || { msg: 'Your total pay is needed for your tax bracket.', at: 'noIncome' });
    var big = usd(r.totalSaved);
    $('noLab').textContent = lab; $('noBig').textContent = big; $('noBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('noSub').textContent = 'Deduction ' + mon0(r.ded) + ' of ' + mon0(r.total) + ' extra-half overtime' + (r.rate > 0 ? ' · federal ' + usd(r.fedSaved) + ' · state ' + usd(r.stateSaved) : ' · federal income tax only');
    $('noBody').style.display = ''; $('noMLab').textContent = 'Tax saved'; $('noMVal').textContent = mon0(r.totalSaved);
    var tip;
    if (r.ded > 0) tip = 'Your overtime deduction lowers your taxable income by ' + mon0(r.ded) + ' and your federal tax by ' + usd(r.fedSaved) + '. It is claimed when you file: a bigger refund or a smaller bill.';
    else tip = 'No deduction: ' + (r.steps.length ? r.steps[r.steps.length - 1].why.replace(/\.$/, '') : 'check your entries') + '. Social Security and Medicare are still due on your overtime.';
    if (r.ded > 0 && r.total - r.ded > 0.5) tip += ' ' + mon0(r.total - r.ded) + ' did not count: see the checks below.';
    $('noTip').textContent = tip;
    if (soft) setHint(soft.msg, soft.at); else setHint('');

    /* refund */
    if (r.refund !== null) {
      show('noRefundWrap', true);
      tbl('noRef', ['', 'Without the deduction', 'With it'], [
        ['Tax withheld', mon0(r.withheld), mon0(r.withheld)], ['Tax after credits', cell(r.taxDueBefore), cell(r.taxDue)],
        [r.refund >= 0 ? 'Refund' : 'You still owe', r.refundBefore >= 0 ? cell(r.refundBefore) + (r.refund >= 0 ? '' : ' refund') : cell(-r.refundBefore) + (r.refund >= 0 ? ' owed' : ''), cell(Math.abs(r.refund))]
      ], ['', '', 'no-sum']);
      setNote('noRefKey', (r.refund >= 0 ? 'Estimated federal refund: ' + usd(r.refund) + '.' : 'Estimated amount still to pay: ' + usd(-r.refund) + '.') + (r.taxDue < 0 || r.taxDueBefore < 0 ? ' A tax below zero means refundable credits are paid to you.' : '') + (r.income > 200000 ? ' The extra 0.9% Medicare tax above $200,000 is treated as withheld by one employer.' : ''));
    } else show('noRefundWrap', false);

    drawSplit(r, inp); drawCurve(r);

    var by = {}; r.steps.forEach(function (s) { by[s.k] = s; });
    var rows = [['Not exempt from federal overtime', by.exempt ? 'Removed ' + mon0(by.exempt.amt) : (st.exempt === 'yes' ? 'No' : 'Yes')], ['Social Security number on the return', by.ssn ? 'Removed ' + mon0(by.ssn.amt) : (st.ssn === 'no' ? 'No' : 'Yes')], ['Filing status allowed', by.mfs ? 'Removed ' + mon0(by.mfs.amt) : (r.status === 'mfs' ? 'No' : 'Yes')],
      ['Under the ' + mon0(r.cap) + ' limit', by.cap ? 'Over by ' + mon0(by.cap.amt) : 'Yes: room left ' + mon0(Math.max(0, r.cap - r.qual))], ['Income under ' + mon0(r.thr), by.phase ? 'Shrinks by ' + mon0(by.phase.amt) : r.agi > r.thr ? 'Over: ' + mon0(r.agi) : 'Yes: ' + mon0(r.agi)]];
    tbl('noChk', ['Check', 'Result'], rows, rows.map(function (q) { return /^(Removed|Over by|Shrinks|No$)/.test(q[1]) ? 'cc-flag' : ''; }));

    var b = r.base.f, w = r.withD.f;
    tbl('noRet', ['', 'Without the deduction', 'With it'], [['Income (AGI)', mon0(b.agi), mon0(w.agi)], ['Taxable income', mon0(b.taxable), mon0(w.taxable)], ['Federal income tax', cell(b.fedNet), cell(w.fedNet)], ['You save', '', cell(r.fedSaved)]], ['', '', '', 'no-sum']);
    setNote('noRetKey', 'Federal income tax after credits, with the standard deduction, the child tax credit and the earned income credit (which assumes you are 25 to 64). The overtime deduction goes on Schedule 1-A.');

    tbl('noPay', ['Paid', 'Extra per paycheck'], r.perPay.map(function (q) { return [q.name, usd(q.amt)]; }));
    setNote('noPayKey', r.ded > 0 ? 'To get it in your pay instead of at filing, give your employer a new Form W-4 that counts ' + mon0(r.ded) + ' in the Step 4(b) deductions worksheet. The amounts are for a full year of paychecks.' : 'With no deduction there is nothing to change on your W-4.');

    var xs = [2000, 4000, 6000, 8000, 10000, 12500, 25000];
    tbl('noTab', ['Extra-half overtime', 'Deduction', 'Federal tax saved'], xs.map(function (x) { var q = E.atPremium(inp, x); return [mon0(x), mon0(q.ded), usd(q.fedSaved)]; }));
    setNote('noTabKey', 'Your filing status and total pay (' + mon0(r.income) + ') kept the same, different amounts of deductible overtime.');

    $('noCopyTxt').textContent = 'No tax on overtime, ' + yr + ': ' + mon0(r.total) + ' of extra-half overtime, deduction ' + mon0(r.ded) + ', federal tax saved ' + usd(r.fedSaved) + (r.rate > 0 ? ', state tax saved ' + usd(r.stateSaved) : '') + (r.refund === null ? '' : r.refund >= 0 ? ', estimated refund ' + usd(r.refund) : ', estimated amount owed ' + usd(-r.refund)) + '. Estimate from calcthis.co/no-tax-on-overtime-calculator/.';
    var ot = r.ot, how = [];
    if (ot.mode === 'hours') how.push('Extra half: ' + usd(inp.rate) + ' × 0.5 × ' + num(inp.hours) + ' hours × ' + num(ot.weeks) + ' weeks = ' + mon0(ot.own) + '.');
    else if (ot.mode === 'stub') how.push((ot.kind === 'half' ? 'Premium from your stub' : 'One third of the time-and-a-half total and one quarter of the double-time total') + (ot.factor === 1 ? '' : ', projected from ' + MONTHS[ot.month - 1] + ' to a full year') + ' = ' + mon0(ot.own) + '.');
    else how.push('Qualified overtime from W-2 box 12, code TT: ' + mon0(ot.own) + '.');
    if (r.spouse > 0) how.push('Add your spouse’s ' + mon0(r.spouse) + ' = ' + mon0(r.total) + '.');
    how.push('Limit ' + mon0(r.cap) + ', minus $100 for every $1,000 of income over ' + mon0(r.thr) + ' (yours is ' + mon0(r.agi) + '): deduction ' + mon0(r.ded) + '.');
    how.push('Taxable income falls from ' + mon0(b.taxable) + ' to ' + mon0(w.taxable) + ', and the ' + yr + ' federal tax from ' + usd(b.fedNet) + ' to ' + usd(w.fedNet) + ': ' + usd(r.fedSaved) + ' saved.');
    $('noHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    notes(r, A);
    fit();
  }
  function fit() { [].forEach.call(document.querySelectorAll('#noBody table'), function (t) { t.classList.remove('no-tight'); var wd = t.parentNode.clientWidth; if (wd && t.getBoundingClientRect().width > wd + 0.5) t.classList.add('no-tight'); }); }

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === String(v)); }); }
  function modeUI() {
    show('noHoursW', st.mode === 'hours'); show('noStubW', st.mode === 'stub'); show('noW2W', st.mode === 'w2');
    show('noTotalW', st.kind === 'total'); show('noHalfW', st.kind === 'half');
    show('noSpouseW', status() === 'mfj');
  }
  [['noYear', 'year', true], ['noMode', 'mode'], ['noMult', 'mult', true], ['noKind', 'kind'], ['noExempt', 'exempt'], ['noSsn', 'ssn']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-v'); segSet(q[0], q[1], q[2] ? +v : v); modeUI(); render(); }); });
  });
  $('noRate').closest('.card').addEventListener('input', function () { render(); });
  $('noStatus').addEventListener('change', function () { modeUI(); render(); });
  $('noMonth').addEventListener('change', render);
  function pickFirst(id, v) { var o = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (o && $(id).value !== v) o.click(); }
  var ADV = ['noPretax', 'noKids', 'noStRate'];
  function resetAdv() { ADV.forEach(function (id) { $(id).value = ''; }); segSet('noExempt', 'exempt', 'no'); segSet('noSsn', 'ssn', 'yes'); }
  $('noClear').addEventListener('click', function () {
    Object.keys(SPEC).forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('noYear', 'year', 2026); segSet('noMode', 'mode', 'hours'); segSet('noMult', 'mult', 1.5); segSet('noKind', 'kind', 'total');
    pickFirst('noStatus', 'single'); pickFirst('noMonth', '12'); modeUI(); render();
  });
  $('noAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('noAdvBtn').classList.toggle('open', st.adv); $('noAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('noAdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  window.addEventListener('resize', fit);
  modeUI(); render();
};
/* NOOT:END */
