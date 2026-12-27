/* COLLEGE:BEGIN */
/* COLLEGE-ENGINE:START */
CalcThis.colEngine = (function () {
  /* College Board, Trends in College Pricing and Student Aid 2026: average budgets 2026-27 (Figure CP-1) and tuition + fees + housing and food 2025-26 -> 2026-27 (Table CP-1) */
  var TYPES = {
    inst: { name: 'Public four-year, in-state', cost: 32030, a: 25840, b: 26720, yrs: 4 },
    outst: { name: 'Public four-year, out-of-state', cost: 52470, a: 45520, b: 47160, yrs: 4 },
    priv: { name: 'Private nonprofit four-year', cost: 67610, a: 60630, b: 62920, yrs: 4 },
    two: { name: 'Public two-year, in-district', cost: 22000, a: 14960, b: 15470, yrs: 2 },
    own: { name: 'Your own yearly cost', cost: null, yrs: 4 }
  };
  var OWN_G = 3.6; /* mean of the four College Board one-year rates, used only for "my own" */
  var DEF_R = 6;
  var GIFT = 19000, GIFT5 = 95000, ROTH_CAP = 35000;
  function gDefault(k) { if (k === 'own') return OWN_G; var T = TYPES[k]; return Math.round((T.b / T.a - 1) * 1000) / 10; }
  /* ch: { age, startAge, cost (yearly, today's prices), yrs, sav, mon }  o: { g (fraction), r (fraction a year, after tax), grants (today's money a year), keep (bool) } */
  function sim(ch, o, contrib) {
    var t = ch.startAge - ch.age, n = ch.yrs, i = Math.pow(1 + o.r, 1 / 12) - 1, bal = ch.sav, months = 12 * (t + n), ser = [bal], yrs = [], m, k, f;
    for (m = 0; m < months; m++) {
      if (m >= 12 * t && (m - 12 * t) % 12 === 0) {
        k = (m - 12 * t) / 12; f = Math.pow(1 + o.g, t + k);
        var bill = ch.cost * f, gr = Math.min(bill, o.grants * f), need = bill - gr, pay = Math.min(bal, need);
        bal -= pay; yrs.push({ k: k, age: ch.startAge + k, bill: bill, grant: gr, need: need, pay: pay, gap: need - pay, bal: bal, m: m, today: ch.cost });
      }
      bal = bal * (1 + i);
      if (m < 12 * t || o.keep) bal += contrib;
      ser.push(bal);
    }
    return { t: t, n: n, months: months, ser: ser, yrs: yrs, atStart: ser[12 * t], left: bal };
  }
  function plan(ch, o, contrib) {
    var s = sim(ch, o, contrib), need = 0, pay = 0, gap = 0, bill = 0, grant = 0, first = -1;
    s.yrs.forEach(function (y, j) { need += y.need; pay += y.pay; gap += y.gap; bill += y.bill; grant += y.grant; if (first < 0 && y.gap > 1e-9) first = j; });
    s.need = need; s.paid = pay; s.gap = gap; s.bill = bill; s.grant = grant; s.first = first;
    s.pct = need > 0 ? pay / need * 100 : 100; s.todayTotal = ch.cost * ch.yrs;
    s.put = contrib * ((s.t * 12) + (o.keep ? s.n * 12 : 0));
    return s;
  }
  /* smallest whole-dollar monthly amount that covers p percent of the bill; 0 = nothing needed; null = cannot be reached */
  function solve(ch, o, p) {
    var base = plan(ch, o, 0);
    if (base.need <= 0 || base.pct >= p - 1e-9) return 0;
    if (ch.startAge - ch.age === 0 && !o.keep) return null;
    var lo = 0, hi = 1, j;
    function ok(c) { return plan(ch, o, c).pct >= p - 1e-9; }
    while (!ok(hi)) { hi *= 2; if (hi > 1e9) return null; }
    for (j = 0; j < 70; j++) { var mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    var c = Math.ceil(hi - 1e-9); while (!ok(c)) c += 1;
    return c;
  }
  function loanPay(P, rate, yrs) { var i = rate / 1200, N = yrs * 12; return i === 0 ? P / N : P * i / (1 - Math.pow(1 + i, -N)); }
  return { TYPES: TYPES, OWN_G: OWN_G, DEF_R: DEF_R, GIFT: GIFT, GIFT5: GIFT5, ROTH_CAP: ROTH_CAP, gDefault: gDefault, sim: sim, plan: plan, solve: solve, loanPay: loanPay };
})();
/* COLLEGE-ENGINE:END */

CalcThis.initCollegeCalc = function () {
  var E = CalcThis.colEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('colAge')) return;
  var st = { adv: false, kids: 1 }, H = $('colHint');
  var SUF = ['', '2', '3'];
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
  function pw(x) { return Math.round(x).toLocaleString('en-US') + '%'; }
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

  function chart(F) {
    var W = 320, Hh = 236, pl = 46, pr = 8, pt = 14, pb = 56, pw_ = W - pl - pr, ph = Hh - pt - pb, i;
    var maxY = 1; F.bal.forEach(function (v) { if (v > maxY) maxY = v; }); F.bills.forEach(function (b) { if (b.amt > maxY) maxY = b.amt; }); maxY *= 1.08;
    function X(m) { return pl + pw_ * m / F.len; } function Y(v) { return pt + ph * (1 - v / maxY); }
    var s = '<svg class="col-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Money in the college account from now until the last college year, with each year\u2019s bill">';
    [0, 0.5, 1].forEach(function (q) { var v = maxY / 1.08 * q; s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v).toFixed(2) + '" y2="' + Y(v).toFixed(2) + '" stroke="#EDE3CE" stroke-width="1"/><text x="' + (pl - 5) + '" y="' + (Y(v) + 4).toFixed(2) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + (q === 0 ? '$0' : short(v)) + '</text>'; });
    F.bills.forEach(function (b) { var bw = Math.max(2, pw_ * 12 / F.len * 0.78), h = ph * b.amt / maxY; s += '<rect class="col-bill" x="' + X(b.m + 0.6).toFixed(2) + '" y="' + (pt + ph - h).toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="2" fill="#D4AC6C" fill-opacity="0.75"/>'; });
    var line = '', area = 'M' + X(0).toFixed(2) + ' ' + Y(0).toFixed(2);
    F.bal.forEach(function (v, m) { var p = X(m).toFixed(2) + ' ' + Y(v).toFixed(2); line += (m ? ' L' : 'M') + p; area += ' L' + p; });
    area += ' L' + X(F.len).toFixed(2) + ' ' + Y(0).toFixed(2) + ' Z';
    s += '<path class="col-area" d="' + area + '" fill="#37503F" fill-opacity="0.16"/><path class="col-line" d="' + line + '" fill="none" stroke="#37503F" stroke-width="2.4" stroke-linejoin="round"/>';
    s += '<line class="col-start" x1="' + X(F.startM).toFixed(2) + '" x2="' + X(F.startM).toFixed(2) + '" y1="' + pt + '" y2="' + (pt + ph) + '" stroke="#8F5C13" stroke-width="1.5" stroke-dasharray="4 3"/>';
    if (F.shortM >= 0) s += '<g class="col-short"><circle cx="' + X(F.shortM).toFixed(2) + '" cy="' + Y(F.shortV).toFixed(2) + '" r="5" fill="#B4442F" stroke="#fff" stroke-width="1.5"/></g>';
    var by = pt + ph + 16;
    s += '<text x="' + pl + '" y="' + by + '" font-size="13" fill="#6B5F52">Now</text>';
    s += '<text x="' + X(F.startM).toFixed(2) + '" y="' + by + '" text-anchor="' + (F.startM / F.len > 0.7 ? 'end' : F.startM / F.len < 0.12 ? 'start' : 'middle') + '" font-size="13" font-weight="700" fill="#8F5C13">College starts</text>';
    s += '<text x="' + (W - pr) + '" y="' + by + '" text-anchor="end" font-size="13" fill="#6B5F52">' + (F.endLab) + '</text>';
    s += '<text x="' + (W / 2) + '" y="' + (by + 22) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + (F.shortM >= 0 ? '#B4442F' : '#37503F') + '">' + esc(F.foot) + '</text>';
    s += '</svg>';
    $('colChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Money in the account</span><span><b class="prv-sw prv-later"></b>Each year\u2019s bill</span>' + (F.shortM >= 0 ? '<span><b class="prv-sw" style="background:#B4442F"></b>First year it falls short</span>' : '') + '</div>';
  }

  function render() {
    var acct = segVal('colAcct') || 'p529', keepK = (segVal('colKeep') || 'no') === 'yes';
    show('colAdv', st.adv);
    show('colKid2', st.kids >= 2); show('colKid3', st.kids >= 3); show('colAddKid', st.adv && st.kids < 3);
    /* shared fields */
    var Rt = read('colRet', { name: 'The yearly return', ex: '6', max: 30 }), Ow = read('colOwn', { name: 'Your own yearly cost', ex: '30000', max: 1e7 }), Yr = read('colYrs', { name: 'Years of college', ex: '4', int: true, min: 1, max: 8 }),
      Sa = read('colStartAge', { name: 'The age college starts', ex: '18', int: true, min: 3, max: 40 }), Gr = read('colGrow', { name: 'The yearly price growth', ex: '3.5', max: 30 }), Gt = read('colGrant', { name: 'Grants and scholarships', ex: '8000', max: 1e7 }),
      Tx = read('colTax', { name: 'The tax rate', ex: '22', max: 60 }), Ln = read('colLoan', { name: 'The loan rate', ex: '7', max: 40 }), Ly = read('colLoanY', { name: 'The loan length', ex: '10', int: true, min: 1, max: 40 }), Gl = read('colGoal', { name: 'The share to cover', ex: '60', min: 1, max: 100 });
    var soft = null;
    [[Rt, 'colRet'], [Ow, 'colOwn'], [Yr, 'colYrs'], [Sa, 'colStartAge'], [Gr, 'colGrow'], [Gt, 'colGrant'], [Tx, 'colTax'], [Ln, 'colLoan'], [Ly, 'colLoanY'], [Gl, 'colGoal']].forEach(function (q) { if (!soft && q[0].msg) soft = { msg: q[0].msg + ' It is left out for now.', at: q[1] }; });
    var startAge = Sa.v !== undefined ? Sa.v : 18, ageIn = read('colAge', { name: 'x', ex: '5', int: true, max: 40 });
    if (!soft && Sa.v !== undefined) { var anyOver = false; SUF.forEach(function (sf, ix) { if (ix >= st.kids) return; var a = read('colAge' + sf, { name: 'x', ex: '5', int: true, max: 40 }); if (a.v !== undefined && a.v > Sa.v) anyOver = true; }); if (anyOver) { startAge = 18; soft = { msg: 'The age college starts (' + Sa.v + ') is below a child\u2019s age, so 18 is used for now.', at: 'colStartAge' }; } }
    var rate = Rt.v !== undefined ? Rt.v : E.DEF_R, taxv = Tx.v !== undefined ? Tx.v : 0, taxed = acct === 'taxable' && taxv > 0;
    var oBase = { r: rate / 100, grants: Gt.v !== undefined ? Gt.v : 0, keep: keepK };
    /* children */
    var kids = [], kidMsg = null;
    SUF.forEach(function (sf, ix) {
      if (ix >= st.kids) return;
      var A = read('colAge' + sf, { name: ix ? 'Child ' + (ix + 1) + '\u2019s age' : 'The child\u2019s age', ex: '5', int: true, max: 40 }), Sv = read('colSav' + sf, { name: 'Current savings', ex: '10000', max: 1e9 }), Mo = read('colMon' + sf, { name: 'The monthly saving', ex: '250', max: 1e7 });
      var type = $('colType' + sf).value || 'inst', T = E.TYPES[type];
      var kid = { ix: ix, sf: sf, A: A, Sv: Sv, Mo: Mo, type: type, T: T };
      var bad = null;
      if (A.msg) bad = A.msg; else if (!A.e && A.v > startAge) bad = (ix ? 'Child ' + (ix + 1) + '\u2019s age' : 'The child\u2019s age') + ' is above the age college starts (' + startAge + '). Change either one.';
      kid.bad = bad;
      kids.push(kid);
    });
    var lead = kids[0];
    /* field notes, child by child */
    kids.forEach(function (k) {
      var sf = k.sf, A = k.A, t = A.v !== undefined ? startAge - A.v : null;
      setNote('colAgeNote' + sf, A.e ? '' : k.bad ? '' : (t === 0 ? 'College starts now: only the money already saved can help.' : 'College starts in ' + t + ' year' + (t === 1 ? '' : 's') + ', at age ' + startAge + '.'));
      var T = k.T, g = Gr.v !== undefined ? Gr.v : E.gDefault(k.type), cost = k.type === 'own' ? Ow.v : T.cost;
      k.g = g; k.cost = cost;
      setNote('colTypeNote' + sf, k.type === 'own' ? (Ow.v !== undefined ? d0(Ow.v) + ' a year of your own cost, ' + pf(g) + ' price growth a year' + (Gr.v === undefined ? ' (the average of the four College Board rates)' : '') + '.' : 'Type your own yearly cost under Go advanced.') : T.name + ': ' + d0(T.cost) + ' a year in 2026-27 (tuition, housing and food, books, travel and other costs), prices rising ' + pf(g) + ' a year' + (Gr.v !== undefined ? ' (your rate)' : '') + '.');
      var sv = k.Sv.v !== undefined ? k.Sv.v : 0, mo = k.Mo.v !== undefined ? k.Mo.v : 0, tt = A.v !== undefined && !k.bad ? startAge - A.v : null;
      setNote('colSavNote' + sf, k.Sv.e ? 'Nothing saved yet is counted as $0.' : d0(sv) + ' is already in the account.');
      var mn = '';
      if (k.Mo.e) mn = 'No monthly saving is counted as $0.';
      else if (tt !== null && tt > 0) { mn = d0(mo) + ' a month = ' + d0(mo * 12) + ' a year, ' + d0(mo * 12 * tt) + ' put in over ' + tt + ' year' + (tt === 1 ? '' : 's') + '.'; if (mo * 12 > E.GIFT) mn += ' A yearly gift above ' + d0(E.GIFT) + ' (2026, per person giving) needs a gift-tax return; a five-year election allows up to ' + d0(E.GIFT5) + ' at once.'; }
      else if (tt === 0) mn = keepK ? d0(mo) + ' a month is added while college is paid.' : 'College starts now, so a monthly saving before college has no time to count. Turn on \u201cKeep saving during college\u201d under Go advanced.'; else mn = d0(mo) + ' a month.';
      setNote('colMonNote' + sf, mn);
      k.sv = sv; k.mo = mo;
    });
    setNote('colRetNote', Rt.v !== undefined ? pf(rate) + ' a year' + (acct === 'taxable' && taxv > 0 ? ', ' + pf(rate * (1 - taxv / 100)) + ' after your ' + pf(taxv) + ' tax' : '') + '. An assumption, not a forecast.' : 'Empty counts as ' + E.DEF_R + '% a year, an assumption (The College Investor uses 7%).');
    setNote('colOwnNote', Ow.e ? (kids.some(function (k) { return k.type === 'own'; }) ? 'Type the yearly cost: \u201cMy own yearly cost\u201d is picked above.' : 'Not used: a school type is picked above.') : (kids.some(function (k) { return k.type === 'own'; }) ? d0(Ow.v) + ' a year, in today\u2019s prices.' : 'Not used: a school type is picked above.'));
    setNote('colYrsNote', Yr.v !== undefined ? n0(Yr.v) + ' year' + (Yr.v === 1 ? '' : 's') + ' of college for every child.' : 'Empty counts as 4 years (2 for a two-year college).');
    setNote('colStartNote', Sa.v !== undefined ? 'College starts at age ' + n0(Sa.v) + '.' : 'Empty counts as 18.');
    setNote('colGrowNote', Gr.v !== undefined ? pf(Gr.v) + ' price growth a year for every child.' : 'Empty uses the College Board one-year increase for each school type (3.4% to 3.8%); 5% is common elsewhere.');
    setNote('colGrantNote', Gt.v !== undefined ? d0(Gt.v) + ' a year in today\u2019s money is taken off each year\u2019s bill, growing with prices.' : 'Empty counts as no grants or scholarships.');
    setNote('colAcctNote', acct === 'p529' ? 'A 529 plan grows tax-free when the money pays for college.' : Tx.v !== undefined && Tx.v > 0 ? 'Gains are taxed at ' + pf(taxv) + ' each year.' : 'Type your tax rate on gains below, or the account is treated as tax-free.');
    setNote('colTaxNote', Tx.v !== undefined ? pf(taxv) + (Tx.v > 0 ? ' tax on gains: the page compares a 529 with a taxable account.' : ' means no tax.') : 'Type your tax rate on gains to compare a 529 with a taxable account.');
    setNote('colKeepNote', keepK ? 'Monthly saving continues through the college years.' : 'Monthly saving stops when college starts.');
    setNote('colLoanNote', Ln.v !== undefined ? pf(Ln.v) + ' a year on what the savings do not cover.' : 'Type a student loan rate to see the monthly payment on the gap.');
    setNote('colLoanYNote', Ly.v !== undefined ? 'Paid back over ' + n0(Ly.v) + ' years.' : (Ln.v !== undefined ? 'Empty counts as 10 years.' : 'Not used: type a loan rate first.'));
    setNote('colGoalNote', Gl.v !== undefined ? 'A row for ' + n0(Gl.v) + '% is added to the monthly saving table.' : 'Type a share of the bill to add your own row to the monthly saving table.');
    var big = $('colBig'), sub = $('colSub'), lab = $('colLab');
    function none(msg, hintMsg, at) { big.textContent = '\u2014'; sub.textContent = msg; $('colBody').style.display = 'none'; $('colMLab').textContent = 'Savings cover'; $('colMVal').textContent = '\u2014'; setHint(hintMsg || '', at); }
    if (lead.A.e) return none(lead.A.partial ? 'Finish typing the age.' : 'Type the child\u2019s age to see what college will cost and what to save.', lead.A.partial ? 'Finish the number.' : '', lead.A.partial ? 'colAge' : '');
    if (lead.bad) return none('Fix the age to see the result.', lead.bad, 'colAge');
    if (lead.type === 'own' && Ow.v === undefined) return none('Type your own yearly cost under Go advanced.', Ow.msg || 'Type your own yearly cost under Go advanced, or pick a school type.', 'colOwn');
    if (lead.type === 'own' && Ow.v <= 0) return none('The yearly cost must be above $0.', 'Your own yearly cost must be above $0.', 'colOwn');
    /* build the plan for each child that is complete */
    var plans = [], ignored = [];
    function ign(k, m) { ignored.push({ msg: m, at: 'colAge' + k.sf }); }
    kids.forEach(function (k) {
      if (k.ix > 0) { if (k.A.e) { ign(k, 'Child ' + (k.ix + 1) + ' is ignored until you type the age.'); return; } if (k.bad) { ign(k, k.bad + ' Child ' + (k.ix + 1) + ' is ignored for now.'); return; } if (k.type === 'own' && (Ow.v === undefined || Ow.v <= 0)) { ign(k, 'Child ' + (k.ix + 1) + ' uses your own yearly cost, which is not typed, so it is ignored for now.'); return; } }
      var ch = { age: k.A.v, startAge: startAge, cost: k.cost, yrs: Yr.v !== undefined ? Yr.v : k.T.yrs, sav: k.sv, mon: k.mo };
      var oo = { g: k.g / 100, r: (taxed ? rate * (1 - taxv / 100) : rate) / 100, grants: oBase.grants, keep: keepK };
      var p = E.plan(ch, oo, k.mo);
      plans.push({ k: k, ch: ch, o: oo, p: p, name: 'Child ' + (k.ix + 1) });
    });
    var multi = plans.length > 1;
    if (!soft && ignored.length) soft = ignored[0];
    setHint(soft ? soft.msg : '', soft ? soft.at : '');
    var fam = { need: 0, paid: 0, gap: 0, bill: 0, grant: 0, today: 0, left: 0, atStart: 0, put: 0 };
    plans.forEach(function (q) { fam.need += q.p.need; fam.paid += q.p.paid; fam.gap += q.p.gap; fam.bill += q.p.bill; fam.grant += q.p.grant; fam.today += q.p.todayTotal; fam.left += q.p.left; fam.atStart += q.p.atStart; fam.put += q.p.put; });
    var pct = fam.need > 0 ? fam.paid / fam.need * 100 : 100;
    lab.textContent = multi ? 'Your savings cover, all children' : 'Your savings cover';
    big.textContent = pw(pct) + ' of the bill';
    sub.textContent = fam.need <= 0 ? 'Grants and scholarships cover the whole bill.' : 'Bill ' + d0(fam.need) + (fam.grant > 0 ? ' after grants' : '') + ' \u00b7 savings pay ' + d0(fam.paid) + ' \u00b7 gap ' + d0(fam.gap);
    $('colBody').style.display = ''; $('colMLab').textContent = 'Savings cover'; $('colMVal').textContent = pw(pct) + ' of the bill';
    /* the main sentence */
    var worst = null; plans.forEach(function (q) { if (q.p.first >= 0 && (!worst || q.p.yrs[q.p.first].m < worst.p.yrs[worst.p.first].m)) worst = q; });
    var tip;
    if (fam.need <= 0) tip = 'Your grants and scholarships are as large as the bills, so nothing has to be saved.';
    else if (!worst) tip = 'The account pays every bill' + (multi ? ' for every child' : '') + ' and still holds ' + d0(fam.left) + ' at the end of college.';
    else { var y0 = worst.p.yrs[worst.p.first]; tip = (multi ? worst.name + '\u2019s money' : 'The money') + ' runs out in year ' + (y0.k + 1) + ' of ' + worst.p.n + ', at age ' + y0.age + ': the bill is ' + d0(y0.need) + ' and the account holds ' + d0(y0.need - y0.gap) + '. ' + d0(fam.gap) + ' in all has to come from somewhere else.'; }
    $('colTip').textContent = tip;
    /* chart */
    var len = 0; plans.forEach(function (q) { if (q.p.months > len) len = q.p.months; });
    var bal = [], bills = [], mm, startM = Infinity, shortM = -1, shortV = 0;
    for (mm = 0; mm <= len; mm++) { var sum = 0; plans.forEach(function (q) { sum += q.p.ser[Math.min(mm, q.p.months)]; }); bal.push(sum); }
    plans.forEach(function (q) { if (q.p.t * 12 < startM) startM = q.p.t * 12; q.p.yrs.forEach(function (y) { var f = bills.filter(function (b) { return b.m === y.m; })[0]; if (f) f.amt += y.need; else bills.push({ m: y.m, amt: y.need }); }); });
    if (worst) { var yy = worst.p.yrs[worst.p.first]; shortM = yy.m; shortV = bal[Math.min(yy.m, len)]; }
    var endLab = plans.length === 1 ? 'Age ' + (plans[0].ch.startAge + plans[0].p.n) : 'Last year';
    var foot = fam.need <= 0 ? 'Grants cover the whole bill' : worst ? 'Money runs out at age ' + worst.p.yrs[worst.p.first].age + (multi ? ' (' + worst.name + ')' : '') : 'Money left at the end: ' + d0(fam.left);
    chart({ len: len, bal: bal, bills: bills, startM: startM === Infinity ? 0 : startM, shortM: shortM, shortV: shortV, endLab: endLab, foot: foot });
    /* year by year, one table per child as one table with a child column when several */
    var yrows = [], ycls = [];
    plans.forEach(function (q) { q.p.yrs.forEach(function (y) { var r = []; if (multi) r.push(q.name); r.push('Age ' + y.age + ' (year ' + (y.k + 1) + ')', d0(y.bill), d0(y.grant), d0(y.pay), d0(y.gap), d0(y.bal)); yrows.push(r); ycls.push(y.gap > 1e-9 ? 'col-short' : ''); }); });
    tbl('colYearT', (multi ? ['Child'] : []).concat(['College year', 'The bill', 'Grants', 'Paid from savings', 'Still to find', 'Left in the account']), yrows, ycls);
    setNote('colYearKey', 'Bills grow ' + (plans.every(function (q) { return q.k.g === plans[0].k.g; }) ? pf(plans[0].k.g) : 'with the rate of each school type') + ' a year from today\u2019s prices; the account keeps earning between payments. Red rows are years the account cannot pay in full.');
    /* the whole bill in numbers */
    var nrows = [['The bill in today\u2019s prices', d0(fam.today)], ['The bill when it is paid', d0(fam.bill)], ['Price growth adds', d0(fam.bill - fam.today)]];
    if (fam.grant > 0) nrows.push(['Grants and scholarships', '\u2212' + d0(fam.grant)], ['To pay from savings and income', d0(fam.need)]);
    nrows.push(['Money in the account when college starts', d0(fam.atStart)], ['Paid from the account', d0(fam.paid)], ['Still to find', d0(fam.gap)], ['Left in the account at the end', d0(fam.left)]);
    if (fam.put > 0 || plans.some(function (q) { return q.k.sv > 0; })) nrows.push(['You put in from today', d0(fam.put + plans.reduce(function (a, q) { return a + q.k.sv; }, 0)) + ' (' + d0(fam.put) + ' monthly + ' + d0(plans.reduce(function (a, q) { return a + q.k.sv; }, 0)) + ' now)']);
    tbl('colNumT', null, nrows, nrows.map(function (q) { return q[0] === 'Still to find' ? 'prv-sum' : ''; }));
    /* monthly saving needed */
    var targets = [25, 50, 75, 100]; if (Gl.v !== undefined && targets.indexOf(Gl.v) < 0) targets.push(Gl.v); targets.sort(function (a, b) { return a - b; });
    var mrows = [], mcls = [];
    targets.forEach(function (tg) {
      var row = ['Cover ' + n0(tg) + '% of the bill'], tot = 0, bad = false, any = false;
      plans.forEach(function (q) { var c = E.solve(q.ch, q.o, tg); if (c === null) { bad = true; row.push('Not possible'); } else { tot += c; any = true; row.push(c === 0 ? 'Already covered' : d0(c)); } });
      if (multi) row.push(bad ? '\u2014' : d0(tot));
      mrows.push(row); mcls.push(Gl.v === tg && [25, 50, 75, 100].indexOf(tg) < 0 ? 'prv-sum' : '');
    });
    tbl('colMonT', ['To cover'].concat(plans.map(function (q) { return multi ? q.name + ' a month' : 'Save a month'; })).concat(multi ? ['Together a month'] : []), mrows, mcls);
    var allNot = plans.every(function (q) { return q.p.t === 0 && !keepK; });
    setNote('colMonKey', allNot ? 'College starts now, so there is no time left to save before the first bill. Turn on \u201cKeep saving during college\u201d under Go advanced.' : 'The smallest whole-dollar monthly amount, with your current savings and return, for which the account pays at least that share of the bill. ' + (keepK ? 'Saving continues through college.' : 'Saving stops when college starts.'));
    /* 529 against a taxable account */
    show('colAcctW', Tx.v !== undefined && Tx.v > 0);
    if (Tx.v !== undefined && Tx.v > 0) {
      var rows2 = [], cl2 = [];
      [['529 plan, no tax on gains', false], ['Taxable account, ' + pf(taxv) + ' tax on gains', true]].forEach(function (z) {
        var s2 = { start: 0, paid: 0, need: 0, gap: 0 };
        plans.forEach(function (q) { var oo = { g: q.o.g, r: (z[1] ? rate * (1 - taxv / 100) : rate) / 100, grants: q.o.grants, keep: q.o.keep }, pp = E.plan(q.ch, oo, q.k.mo); s2.start += pp.atStart; s2.paid += pp.paid; s2.need += pp.need; s2.gap += pp.gap; });
        rows2.push([z[0], d0(s2.start), s2.need > 0 ? pw(s2.paid / s2.need * 100) : '100%', d0(s2.gap)]); cl2.push((z[1] ? acct === 'taxable' : acct === 'p529') ? 'prv-sum' : '');
      });
      tbl('colAcctT', ['Account', 'Money when college starts', 'Covers', 'Still to find'], rows2, cl2);
      var s529 = 0, stax = 0;
      plans.forEach(function (q) { s529 += E.plan(q.ch, { g: q.o.g, r: rate / 100, grants: q.o.grants, keep: q.o.keep }, q.k.mo).atStart; stax += E.plan(q.ch, { g: q.o.g, r: rate * (1 - taxv / 100) / 100, grants: q.o.grants, keep: q.o.keep }, q.k.mo).atStart; });
      setNote('colAcctKey', 'At college start the taxable account holds ' + d0(s529 - stax) + ' less than a 529 with the same savings: that is what a ' + pf(taxv) + ' yearly tax on gains costs. The taxable row subtracts the tax from the return each year (the return times one minus the rate), a simplification.');
    }
    /* the gap as a loan */
    show('colLoanW', fam.gap > 0.5 && Ln.v !== undefined);
    if (fam.gap > 0.5 && Ln.v !== undefined) {
      var ly = Ly.v !== undefined ? Ly.v : 10, pay = E.loanPay(fam.gap, Ln.v, ly), tp = pay * ly * 12;
      tbl('colLoanT', null, [['Borrowed to cover the gap', d0(fam.gap)], ['Loan rate and length', pf(Ln.v) + ' for ' + n0(ly) + ' years'], ['Monthly payment', d0(pay)], ['Interest over the loan', d0(tp - fam.gap)], ['Paid back in total', d0(tp)]], ['', '', 'prv-sum', '', '']);
      setNote('colLoanKey', 'A simple loan that is borrowed at once and repaid in equal monthly payments. Real student loans draw each year and may start interest earlier; use the loan calculator for a schedule.');
    }
    /* gift tax and what is left over */
    var notes = [];
    var yearly = plans.map(function (q) { return q.k.mo * 12; }), maxY = Math.max.apply(null, yearly);
    if (maxY > 0) notes.push(maxY > E.GIFT ? 'A yearly gift of ' + d0(maxY) + ' to one child is above the ' + d0(E.GIFT) + ' federal gift-tax exclusion for 2026 (per person giving, ' + d0(2 * E.GIFT) + ' for a married couple together). A 529 plan lets you count a gift over five years: up to ' + d0(E.GIFT5) + ' at once per person (IRS).' : 'Saving ' + d0(maxY) + ' a year per child is inside the ' + d0(E.GIFT) + ' yearly federal gift-tax exclusion for 2026 (IRS).');
    if (fam.left > 1) notes.push('About ' + d0(fam.left) + ' would be left at the end. Unused 529 money can move to a new beneficiary in the family. Money not spent on education: the earnings are taxed plus a 10% additional tax. A 529 open more than 15 years can move up to ' + d0(E.ROTH_CAP) + ' in total to the child\u2019s Roth IRA, within each year\u2019s Roth limit (IRS, 26 U.S.C. 529).');
    $('colNotes').innerHTML = notes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''); show('colNotesW', notes.length > 0);
    /* copy and steps */
    $('colCopyTxt').textContent = 'College savings plan: ' + (multi ? plans.length + ' children' : 'age ' + plans[0].ch.age) + ', ' + d0(fam.bill) + ' total bill, savings cover ' + pw(pct) + ', gap ' + d0(fam.gap) + '. Estimate from calcthis.co/college-savings-calculator/';
    var how = []; var q0 = plans[0];
    how.push((multi ? 'Child 1: ' : '') + q0.k.T.name + ' costs ' + d0(q0.ch.cost) + ' a year today; at ' + pf(q0.k.g) + ' growth the first year costs ' + d0(q0.p.yrs[0].bill) + ' in ' + q0.p.t + ' year' + (q0.p.t === 1 ? '' : 's') + '.');
    how.push('Each month the account earns ' + pf(q0.o.r * 100) + ' a year (compounded monthly) and ' + d0(q0.k.mo) + ' is added' + (keepK ? '' : ' until college starts') + '.');
    how.push('At the start of each college year the bill' + (oBase.grants > 0 ? ', less grants,' : '') + ' is paid from the account; whatever the account cannot pay is the gap.');
    how.push('Covered = ' + d0(fam.paid) + ' \u00f7 ' + d0(fam.need) + ' = ' + pw(pct) + '.');
    $('colHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#colBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }
  $('colAge').closest('.card').addEventListener('input', render);
  $('colAge').closest('.card').addEventListener('change', render);
  ['colAcct', 'colKeep'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['colAge', 'colSav', 'colMon', 'colAge2', 'colSav2', 'colMon2', 'colAge3', 'colSav3', 'colMon3', 'colRet', 'colOwn', 'colYrs', 'colStartAge', 'colGrow', 'colGrant', 'colTax', 'colLoan', 'colLoanY', 'colGoal'];
  function resetKids() { st.kids = 1; ['2', '3'].forEach(function (sf) { ['colAge', 'colSav', 'colMon'].forEach(function (b) { $(b + sf).value = ''; }); $('colType' + sf).value = 'inst'; }); }
  function clear() { FIELDS.forEach(function (id) { $(id).value = ''; }); resetKids(); $('colType').value = 'inst'; setSeg('colAcct', 'p529'); setSeg('colKeep', 'no'); render(); }
  $('colClear').addEventListener('click', clear);
  $('colEx').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var p = b.getAttribute('data-ex').split(':');
    clear(); $('colAge').value = p[0]; $('colType').value = p[1]; $('colSav').value = p[2]; $('colMon').value = p[3]; render();
  });
  $('colAddKid').addEventListener('click', function () { if (st.kids < 3) { st.kids++; render(); } });
  [2, 3].forEach(function (n) { $('colRmKid' + n).addEventListener('click', function () { var sf = String(n); ['colAge', 'colSav', 'colMon'].forEach(function (b) { $(b + sf).value = ''; }); $('colType' + sf).value = 'inst'; if (n === 2 && st.kids === 3) { ['colAge', 'colSav', 'colMon'].forEach(function (b) { $(b + '2').value = $(b + '3').value; $(b + '3').value = ''; }); $('colType2').value = $('colType3').value; $('colType3').value = 'inst'; } st.kids = Math.max(1, st.kids - 1); render(); }); });
  $('colAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('colAdvBtn').classList.toggle('open', st.adv); $('colAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['colOwn', 'colYrs', 'colStartAge', 'colGrow', 'colGrant', 'colTax', 'colLoan', 'colLoanY', 'colGoal'].forEach(function (id) { $(id).value = ''; }); setSeg('colAcct', 'p529'); setSeg('colKeep', 'no'); resetKids(); }
    render();
  });
  window.addEventListener('resize', fitTables);
  render();
};
/* COLLEGE:END */
