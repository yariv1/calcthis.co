/* HELOC:BEGIN */
/* =========================================================
   HELOC calculator (/heloc-calculator/). Competitors opened live (2026-12-27): calculator.net (loan amount, rate, draw + repayment years, closing costs and fees, draw and repayment payment, total interest, schedule, maximum line from value / mortgage / LTV chips),
   Omnicalculator (balance, currency, draw + repayment terms, rate, up-front fee % or amount, annual fee, rate adjustments with first adjustment, period and cap, payment range, APR, paid interest, additional costs, chart).
   Bankrate (human check), NerdWallet and Citizens (404 at guessed addresses) unread.
   Model, month by month: draw period = interest only on the balance at that month's rate (plus an optional extra principal each month and extra draws at the start of a month);
   repayment period = the payment that clears the balance over the months left at the current rate (recomputed when the rate changes). Annual fee is charged in the first month of every year of the draw period.
   Rate path: after the first adjustment the rate moves by the typed amount every adjustment period, never above the cap and never below 0. APR with fees = the yearly rate (12 x monthly) that makes the cash flows
   (balance - up-front fees at day 0, extra draws as money in, payments and annual fees as money out) add up to zero.
   ========================================================= */
/* HELOC-ENGINE:START */
CalcThis.hcEngine = (function () {
  function amort(B, i, n) { if (n <= 0) return B; return i === 0 ? B / n : B * i / (1 - Math.pow(1 + i, -n)); }
  /* plan: {r, adj, F, E, cap}: the rate in month m (1-based) */
  function rateAt(p, m) {
    var k = 0, x;
    if (p.adj && m > p.F) k = Math.floor((m - p.F - 1) / p.E) + 1;
    x = p.r + k * p.adj;
    if (p.cap !== null) x = Math.min(x, Math.max(p.cap, p.r));
    return Math.max(0, x);
  }
  function worstAt(p, m) { return (p.cap !== null && p.cap > p.r + 1e-12 && m > p.F) ? p.cap : p.r; }
  function apr(cf) {
    var lo = 0, hi = 1, k, t, f;
    function F(x) { var s = 0, d = 1, q = 1 + x; for (t = 0; t < cf.length; t++) { s += cf[t] / d; d *= q; } return s; }
    if (!(cf[0] > 0)) return null;
    if (Math.abs(F(0)) < 1e-9) return 0;
    if (F(hi) <= 0) return null;
    for (k = 0; k < 200; k++) { f = F((lo + hi) / 2); if (f < 0) lo = (lo + hi) / 2; else hi = (lo + hi) / 2; }
    return 12 * (lo + hi) / 2;
  }
  /* o: {B, nD, nR, extra, draws:{month:amount}, U, A, rate:function(m)} */
  function sim(o) {
    var N = o.nD + o.nR, bal = o.B, pay = [0], inte = [0], prin = [0], bl = [o.B], cf = [o.B - o.U], pm = 0, drawn = o.B, annN = 0, totI = 0, totP = 0, m, r, i, p, pp, fee, ex;
    for (m = 1; m <= N; m++) {
      r = o.rate(m); fee = 0; cf[m] = 0;
      if (m <= o.nD) {
        if (o.draws && o.draws[m]) { bal += o.draws[m]; drawn += o.draws[m]; cf[m - 1] += o.draws[m]; }
        if ((m - 1) % 12 === 0) { fee = o.A; annN++; }
        i = bal * r / 12; ex = Math.min(o.extra || 0, bal); p = ex; pp = i + ex; bal -= ex;
      } else {
        if (m === o.nD + 1 || r !== o.rate(m - 1)) pm = amort(bal, r / 12, N - m + 1);
        i = bal * r / 12;
        if (m === N) { p = bal; pp = bal + i; } else { pp = pm; p = pp - i; }
        bal -= p; if (m === N) bal = 0;
      }
      pay.push(pp); inte.push(i); prin.push(p); bl.push(bal); cf[m] -= pp + fee; totI += i; totP += pp;
    }
    return { N: N, pay: pay, inte: inte, prin: prin, bal: bl, totI: totI, totP: totP, drawn: drawn, annN: annN, fees: o.U + o.A * annN, apr: apr(cf) };
  }
  function maxLine(V, M, L) { return Math.max(0, V * L - M); }
  return { amort: amort, rateAt: rateAt, worstAt: worstAt, sim: sim, apr: apr, maxLine: maxLine };
})();
/* HELOC-ENGINE:END */

CalcThis.initHelocCalc = function () {
  var E = CalcThis.hcEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('hcRate')) return;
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
  var H = $('hcHint');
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
  function termText(m) {
    var y = Math.floor(m / 12), mm = m - 12 * y;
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
    if (v < 0 && !o.neg) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (o.neg && v < -max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + ' either way.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  function parseDraws(txt, nD) {
    var parts = txt.split(/\s*;\s*|,\s+(?=\$?\d)/).filter(function (x) { return x.trim(); }), out = {}, list = [], i, m, amt, mo;
    for (i = 0; i < parts.length; i++) {
      m = /^\s*\$?\s*([\d,]*\.?\d+|[\d,]+\.)\s*(?:at|@|in month|month)\s*(?:month\s*)?(\d+)\s*$/i.exec(parts[i]);
      if (!m) return { msg: 'The extra draws need the form amount at month, such as 10,000 at 12, 5,000 at 24. They are left out for now.' };
      amt = Number(m[1].replace(/,/g, '')); mo = parseInt(m[2], 10);
      if (!(amt > 0)) return { msg: 'Each extra draw must be more than 0. They are left out for now.' };
      if (mo < 2 || mo > nD) return { msg: 'Each extra draw must fall in a month from 2 to ' + nD + ', the last month of your draw period. They are left out for now.' };
      out[mo] = (out[mo] || 0) + amt; list.push({ m: mo, a: amt });
    }
    return { map: out, list: list };
  }

  /* ---------- picture ---------- */
  function draw(S, W2, nD, Bmax) {
    var N = S.N, K = 60, i, t, mi, pb = [], pp = [], pw2 = [];
    var W = 340, Ht = 352, L = 62, Rr = 14, Tp = 26, pw = W - L - Rr, bTop = Tp, bH = 130, pTop = 218, pH = 70;
    var topB = Math.max(1, Bmax), topP = 0;
    for (i = 0; i <= K; i++) { t = N * i / K; mi = Math.round(t); pb.push([t, S.bal[mi]]); pp.push([t, S.pay[Math.max(1, mi)]]); if (W2) pw2.push([t, W2.pay[Math.max(1, mi)]]); topP = Math.max(topP, pp[i][1], W2 ? pw2[i][1] : 0); }
    if (topP <= 0) topP = 1;
    L = Math.max(62, shortM(Math.max(topB, topP)).length * 8.5 + 8); pw = W - L - Rr;
    function X(tt) { return L + tt / N * pw; }
    function YB(v) { return bTop + (topB - v) / topB * bH; }
    function YP(v) { return pTop + (topP - v) / topP * pH; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Balance and monthly payment over the draw and repayment periods" class="hc-svg">';
    s += '<text x="' + L + '" y="' + (bTop - 10) + '" font-size="13" fill="#6B5F52">What you owe</text>';
    [0, topB].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + YB(v).toFixed(1) + '" y2="' + YB(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (YB(v) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(v) + '</text>'; });
    s += '<rect class="hc-drawband" x="' + L + '" y="' + bTop + '" width="' + (X(nD) - L).toFixed(1) + '" height="' + bH + '" fill="rgba(212,172,108,.18)"/>';
    s += '<polyline class="hc-bal" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pb.map(function (p) { return X(p[0]).toFixed(1) + ',' + YB(p[1]).toFixed(1); }).join(' ') + '"/>';
    s += '<text x="' + L + '" y="' + (pTop - 12) + '" font-size="13" fill="#6B5F52">Monthly payment</text>';
    [0, topP].forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + YP(v).toFixed(1) + '" y2="' + YP(v).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (YP(v) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(v) + '</text>'; });
    s += '<rect x="' + L + '" y="' + pTop + '" width="' + (X(nD) - L).toFixed(1) + '" height="' + pH + '" fill="rgba(212,172,108,.18)"/>';
    if (W2) s += '<polyline class="hc-pay-cap" fill="none" stroke="#B3472F" stroke-width="2" stroke-dasharray="5 3" points="' + pw2.map(function (p) { return X(p[0]).toFixed(1) + ',' + YP(p[1]).toFixed(1); }).join(' ') + '"/>';
    s += '<polyline class="hc-pay" fill="none" stroke="#B5761F" stroke-width="2.5" points="' + pp.map(function (p) { return X(p[0]).toFixed(1) + ',' + YP(p[1]).toFixed(1); }).join(' ') + '"/>';
    s += '<path class="hc-split" d="M' + X(nD).toFixed(1) + ' ' + bTop + 'v' + bH + 'M' + X(nD).toFixed(1) + ' ' + pTop + 'v' + pH + '" fill="none" stroke="#9C8F7C" stroke-width="1.5" stroke-dasharray="4 3"/>';
    s += '<circle class="hc-shock" cx="' + X(nD + 1 > N ? N : nD + 1).toFixed(1) + '" cy="' + YP(S.pay[Math.min(N, nD + 1)]).toFixed(1) + '" r="5.5" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    [[0, 'start'], [nD, 'middle'], [N, 'end']].forEach(function (a) { s += '<text x="' + X(a[0]).toFixed(1) + '" y="' + (pTop + pH + 20) + '" text-anchor="' + a[1] + '" font-size="13" fill="#6B5F52">' + (Math.round(a[0] / 12 * 10) / 10) + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Years since you open the line</text></svg>';
    var key = '<div class="prv-bar-k"><span><b class="prv-sw" style="background:#D4AC6C"></b>Draw period</span><span><b class="prv-sw prv-today"></b>What you owe</span><span><b class="prv-sw" style="background:#B5761F"></b>Monthly payment</span>' + (W2 ? '<span><b class="prv-sw" style="background:#B3472F"></b>Payment if the rate reaches the cap</span>' : '') + '</div>';
    $('hcChart').innerHTML = s + key;
  }

  function render() {
    var tu = segVal('hcTU') || 'years', tf = tu === 'years' ? 12 : 1, tuw = tu;
    show('hcAdv', st.adv);
    $('hcDrawLab').textContent = 'Draw period in ' + tuw; $('hcRepLab').textContent = 'Repayment period in ' + tuw; $('hcAdjFLab').textContent = 'First rate change after (' + tuw + ')'; $('hcAdjELab').textContent = 'Rate changes every (' + tuw + ')';
    var maxT = tu === 'years' ? 40 : 480, maxTT = tu === 'years' ? 'no more than 40 years' : 'no more than 480 months (40 years)';
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      hcBal: { name: 'The balance', ex: '50000', pos: true },
      hcRate: { name: 'The interest rate', ex: '8', pc: true, max: 100, maxText: 'no more than 100%' },
      hcDraw: { name: 'The draw period', ex: '5', pos: true, max: maxT, maxText: maxTT },
      hcRep: { name: 'The repayment period', ex: '15', pos: true, max: maxT, maxText: maxTT },
      hcFeeP: { name: 'The up-front fee', ex: '1', pc: true, max: 100, maxText: 'no more than 100%' },
      hcFee: { name: 'The up-front fee', ex: '500' },
      hcAnn: { name: 'The annual fee', ex: '75' },
      hcExtra: { name: 'The extra payment', ex: '200' },
      hcAdj: { name: 'The rate change', ex: '0.5', pc: true, neg: true, max: 20, maxText: 'no more than 20 percentage points' },
      hcAdjF: { name: 'The first rate change', ex: '1', pos: true, max: maxT, maxText: maxTT },
      hcAdjE: { name: 'The time between rate changes', ex: '1', pos: true, max: maxT, maxText: maxTT },
      hcCap: { name: 'The rate cap', ex: '12', pc: true, max: 100, maxText: 'no more than 100%' },
      hcVal: { name: 'The home value', ex: '500000', pos: true },
      hcMort: { name: 'The mortgage balance', ex: '210000' },
      hcInc: { name: 'The monthly income', ex: '8000', pos: true },
      hcDebt: { name: 'The monthly debt payments', ex: '2500' },
      hcHeR: { name: 'The home equity loan rate', ex: '8.5', pc: true, max: 100, maxText: 'no more than 100%' },
      hcHeY: { name: 'The home equity loan term', ex: '15', pos: true, max: 40, maxText: 'no more than 40 years' }
    };
    var REQ = { hcBal: 1, hcRate: 1, hcDraw: 1, hcRep: 1 }, ids = Object.keys(spec);
    ids.forEach(function (id) {
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var B = g.hcBal === undefined ? null : g.hcBal, rate = g.hcRate === undefined ? null : g.hcRate / 100;
    var nD = g.hcDraw === undefined ? null : Math.max(1, Math.round(g.hcDraw * tf)), nR = g.hcRep === undefined ? null : Math.max(1, Math.round(g.hcRep * tf));
    var needMain = (B === null || rate === null || nD === null || nR === null), reqTxt = 'Shown once the balance, the rate and both periods are typed.';
    var drTxt = $('hcDraws').value.trim(), dr = null;
    if (drTxt) { if (nD === null) { /* prerequisite note below */ } else { dr = parseDraws(drTxt, nD); if (dr.msg) { if (!softOpt) softOpt = { msg: dr.msg, at: 'hcDraws' }; dr = null; } } }
    /* notes that do not need the result */
    setNote('hcBalNote', B !== null ? 'You borrow ' + m2(B) + ' when the line opens.' : 'What you owe on the line when the draw period starts.');
    setNote('hcRateNote', rate !== null ? (B !== null ? pf(g.hcRate) + ' a year is ' + m2(B * rate / 12) + ' of interest in the first month.' : pf(g.hcRate) + ' a year on what you owe. Type the balance to see the first month’s interest.') : 'The yearly rate on what you owe (the APR). Type 0 for none.');
    setNote('hcDrawNote', nD !== null ? 'The draw period runs ' + termText(nD) + ': you pay interest only.' : 'The first part of the line, when you pay interest only. Often 5 to 10 years.');
    setNote('hcRepNote', nR !== null ? 'The repayment period runs ' + termText(nR) + ': balance and interest are paid down together.' : 'The second part, when you pay back the balance. Often 10 to 20 years.');
    var feeUp = (g.hcFeeP !== undefined && B !== null ? B * g.hcFeeP / 100 : 0) + (g.hcFee !== undefined ? g.hcFee : 0);
    setNote('hcFeePNote', g.hcFeeP !== undefined ? (B === null ? 'Type the balance first.' : pf(g.hcFeeP) + ' of ' + m2(B) + ' = ' + m2(B * g.hcFeeP / 100) + '.') : 'Optional. Closing costs as a percent of the balance, such as origination fees. Empty means none.');
    setNote('hcFeeNote', g.hcFee !== undefined ? (needMain ? reqTxt : 'Fixed fees of ' + m2(g.hcFee) + ' are added to the cost' + (g.hcFeeP !== undefined ? ' with the percent fee (' + m2(feeUp) + ' together)' : '') + '.') : 'Optional. Closing costs as an amount, such as appraisal and title fees. Empty means none.');
    setNote('hcAnnNote', g.hcAnn !== undefined ? (nD === null ? 'Type the draw period first.' : m2(g.hcAnn) + ' a year for ' + plural(Math.ceil(nD / 12), 'year') + ' of the draw period = ' + m2(g.hcAnn * Math.ceil(nD / 12)) + '.') : 'Optional. A yearly fee to keep the line open during the draw period. Empty means none.');
    setNote('hcExtraNote', g.hcExtra !== undefined ? (needMain ? reqTxt : m2(g.hcExtra) + ' a month goes to the balance during the draw period, on top of the interest.') : 'Optional. Principal you pay on top of the interest each month of the draw period. Empty means interest only.');
    setNote('hcDrawsNote', drTxt ? (nD === null ? 'Type the draw period first.' : (dr ? 'Extra draws: ' + dr.list.map(function (x) { return m2(x.a) + ' in month ' + x.m; }).join(', ') + '.' : '')) : 'Optional. More money you borrow later, as amount at month, such as 10,000 at 12, 5,000 at 24. Months 2 to the end of the draw period.');
    var adjOn = g.hcAdj !== undefined && g.hcAdj !== 0, adjF = g.hcAdjF === undefined ? 12 : Math.max(1, Math.round(g.hcAdjF * tf)), adjE = g.hcAdjE === undefined ? 12 : Math.max(1, Math.round(g.hcAdjE * tf));
    setNote('hcAdjNote', g.hcAdj !== undefined ? (g.hcAdj === 0 ? 'No change: the rate stays flat.' : (rate === null ? 'Type the interest rate first.' : 'The rate moves ' + (g.hcAdj > 0 ? 'up' : 'down') + ' ' + grp(Math.abs(g.hcAdj), Math.abs(g.hcAdj * 100) % 1 ? 2 : 1) + ' percentage points at each change.')) : 'Optional. How far you expect the rate to move at each change, in percentage points. A minus sign means down. Empty means flat.');
    setNote('hcAdjFNote', g.hcAdjF !== undefined ? (g.hcAdj === undefined ? 'Type the expected rate change first.' : 'The first change applies from month ' + (adjF + 1) + '.') : 'Optional. Time before the rate first changes. Empty uses 1 year.');
    setNote('hcAdjENote', g.hcAdjE !== undefined ? (g.hcAdj === undefined ? 'Type the expected rate change first.' : 'The rate then changes every ' + termText(adjE) + '.') : 'Optional. Time between rate changes. Empty uses 1 year.');
    var capOn = g.hcCap !== undefined;
    setNote('hcCapNote', capOn ? (rate === null ? 'Type the interest rate first.' : (g.hcCap / 100 > rate + 1e-12 ? 'The rate never goes above ' + pf(g.hcCap) + '. The page also shows what happens if it gets there.' : 'The cap is not above the current rate, so it changes nothing.')) : 'Optional. The highest rate the line can ever charge, from your agreement. Empty means no cap.');
    var vOn = g.hcVal !== undefined;
    setNote('hcValNote', vOn ? (needMain ? reqTxt : 'Your home is worth ' + m2(g.hcVal) + '.') : 'Optional. What your home is worth, to see the largest line a lender may give you.');
    setNote('hcMortNote', g.hcMort !== undefined ? (vOn ? 'You owe ' + m2(g.hcMort) + ' on the mortgage.' : 'Type the home value first.') : 'Optional. What you still owe on your mortgage. Empty counts as no mortgage.');
    setNote('hcLtvNote', vOn ? 'Lenders usually allow 80% to 85% of the home value, minus the mortgage. This sets the percent used.' : 'Used with the home value above.');
    var iOn = g.hcInc !== undefined;
    setNote('hcIncNote', iOn ? (needMain ? reqTxt : 'Income before tax of ' + m2(g.hcInc) + ' a month.') : 'Optional. Your monthly income before tax, to see your debt-to-income ratio.');
    setNote('hcDebtNote', g.hcDebt !== undefined ? (iOn ? 'Other debts of ' + m2(g.hcDebt) + ' a month.' : 'Type the monthly income first.') : 'Optional. Mortgage, car, card and loan payments you make each month. Empty counts as none.');
    var heOn = g.hcHeR !== undefined && g.hcHeY !== undefined;
    setNote('hcHeRNote', g.hcHeR !== undefined ? (g.hcHeY === undefined ? 'Type the home equity loan term too.' : pf(g.hcHeR) + ' fixed for the whole loan.') : 'Optional. A fixed rate for a home equity loan, to compare it with the line.');
    setNote('hcHeYNote', g.hcHeY !== undefined ? (g.hcHeR === undefined ? 'Type the home equity loan rate too.' : 'Paid back over ' + plural(g.hcHeY, 'year') + '.') : 'Optional. Years to repay the home equity loan.');
    var LAB = 'Monthly payment during the draw period';
    function none(msg, at) {
      $('hcLab').textContent = LAB; $('hcBig').textContent = '—'; $('hcBig').parentNode.classList.remove('cc-long'); $('hcSub').textContent = msg; $('hcBody').style.display = 'none';
      $('hcMLab').textContent = 'Draw period payment'; $('hcMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; if (B === null) miss.push('the balance'); if (rate === null) miss.push('the interest rate'); if (nD === null) miss.push('the draw period'); if (nR === null) miss.push('the repayment period');
    if (miss.length) { none('Type ' + miss.join(', ') + '.', null); return; }
    var plan = { r: rate, adj: adjOn ? g.hcAdj / 100 : 0, F: adjF, E: adjE, cap: capOn ? g.hcCap / 100 : null };
    var extra = g.hcExtra === undefined ? 0 : g.hcExtra, annual = g.hcAnn === undefined ? 0 : g.hcAnn;
    var base = { B: B, nD: nD, nR: nR, extra: extra, draws: dr ? dr.map : null, U: feeUp, A: annual };
    var S = E.sim({ B: B, nD: nD, nR: nR, extra: extra, draws: base.draws, U: feeUp, A: annual, rate: function (m) { return E.rateAt(plan, m); } });
    if (!isFinite(S.totP) || S.totP >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amounts or the rate.', null); return; }
    var wOn = capOn && plan.cap > rate + 1e-12, W2 = null;
    if (wOn) W2 = E.sim({ B: B, nD: nD, nR: nR, extra: extra, draws: base.draws, U: feeUp, A: annual, rate: function (m) { return E.worstAt(plan, m); } });
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    var N = S.N, d1 = S.pay[1], dLast = S.pay[nD], r1 = S.pay[nD + 1], i, dMax = 0, dMin = Infinity, rMax = 0, rMin = Infinity, maxPay = 0;
    for (i = 1; i <= nD; i++) { dMax = Math.max(dMax, S.pay[i]); dMin = Math.min(dMin, S.pay[i]); }
    for (i = nD + 1; i <= N; i++) { rMax = Math.max(rMax, S.pay[i]); rMin = Math.min(rMin, S.pay[i]); }
    maxPay = Math.max(dMax, rMax);
    var big = m2(d1);
    $('hcLab').textContent = LAB; $('hcBig').textContent = big; $('hcBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('hcSub').textContent = 'Then ' + m2(r1) + ' a month for ' + termText(nR) + '. Total interest ' + m2(S.totI) + '.';
    $('hcBody').style.display = ''; $('hcMLab').textContent = 'Draw period payment';
    var av = Math.abs(d1); $('hcMVal').textContent = av >= 1e9 ? cpk(av >= 1e12 ? Math.round(av / 1e11) / 10 + 'T' : Math.round(av / 1e8) / 10 + 'B') : (av >= 1e6 ? cpk(Math.round(av / 1e5) / 10 + 'M') : (av >= 1e5 ? cpk(grp(Math.round(av), 0)) : big));
    var jump = r1 - dLast;
    $('hcTip').textContent = jump > 0.005 ? 'When the draw period ends, your payment goes from ' + m2(dLast) + ' to ' + m2(r1) + ': ' + m2(jump) + ' more a month' + (dLast > 0 ? ' (' + pf(jump / dLast * 100) + ' more)' : '') + '.' : (jump < -0.005 ? 'When the draw period ends, your payment goes from ' + m2(dLast) + ' to ' + m2(r1) + ': ' + m2(-jump) + ' less a month.' : 'Your payment stays at ' + m2(r1) + ' when the draw period ends.');
    draw(S, W2, nD, Math.max(B, S.drawn));
    setNote('hcChartKey', 'The top line is what you owe. The shaded part is the draw period. The lower line is your monthly payment, and the dot marks the first payment of the repayment period.' + (W2 ? ' The dashed red line is the payment if the rate reaches its cap.' : ''));
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c2) { nrows.push([a, b]); ncls.push(c2 || ''); }
    row('Balance you borrow', m2(B));
    if (dr) row('Extra draws', m2(S.drawn - B));
    row('Draw period', termText(nD));
    row('Repayment period', termText(nR));
    row('Payment during the draw period', m2(d1), 'prv-sum');
    if (dMax - d1 > 0.005) row('Highest payment during the draw period', m2(dMax));
    row('Payment in the repayment period', m2(r1), 'prv-sum');
    if (rMax - r1 > 0.005) row('Highest payment in the repayment period', m2(rMax));
    row('Total payments', m2(S.totP));
    row('Total interest', m2(S.totI));
    if (S.fees > 0) {
      if (feeUp > 0) row('Up-front fees', m2(feeUp));
      if (annual > 0) row('Annual fees', m2(annual * S.annN));
      row('Total cost of borrowing', m2(S.totI + S.fees), 'prv-sum');
      row('APR including fees', S.apr === null ? 'Not defined: the fees are as large as the balance' : pf(S.apr * 100));
    }
    tbl('hcNumT', ['Item', 'Amount'], nrows, ncls);
    /* shock */
    var shk = [], shc = [], hdr = W2 ? ['Item', 'Your plan', 'If the rate reaches the cap'] : ['Item', 'Your plan'];
    function srow(label, a, b, c2) { shk.push(W2 ? [label, a, b] : [label, a]); shc.push(c2 || ''); }
    srow('Rate in the first repayment month', pf(E.rateAt(plan, nD + 1) * 100), W2 ? pf(E.worstAt(plan, nD + 1) * 100) : '');
    srow('Last payment of the draw period', m2(dLast), W2 ? m2(W2.pay[nD]) : '');
    srow('First payment of the repayment period', m2(r1), W2 ? m2(W2.pay[nD + 1]) : '', 'prv-sum');
    srow('Jump when repayment starts', m2(r1 - dLast), W2 ? m2(W2.pay[nD + 1] - W2.pay[nD]) : '');
    srow('Jump in percent', dLast > 0 ? pf((r1 - dLast) / dLast * 100) : 'Not defined', W2 ? (W2.pay[nD] > 0 ? pf((W2.pay[nD + 1] - W2.pay[nD]) / W2.pay[nD] * 100) : 'Not defined') : '');
    var wMax = 0; if (W2) for (i = 1; i <= N; i++) wMax = Math.max(wMax, W2.pay[i]);
    srow('Highest payment of the whole loan', m2(maxPay), W2 ? m2(wMax) : '');
    srow('Total interest', m2(S.totI), W2 ? m2(W2.totI) : '');
    tbl('hcShockT', hdr, shk, shc);
    setNote('hcShockKey', 'The draw period is interest only, so the payment rises when you start paying back the balance. ' + (W2 ? 'The right column moves the rate to its cap ' + pf(g.hcCap) + ' from month ' + (adjF + 1) + ' and keeps it there.' : (adjOn ? 'Your rate path changes ' + (g.hcAdj > 0 ? 'up' : 'down') + ' by ' + grp(Math.abs(g.hcAdj), 2) + ' points from month ' + (adjF + 1) + '.' : 'The rate is flat. Type a rate cap or an expected rate change to see a rising rate.')));
    /* max line */
    show('hcLineWrap', vOn);
    if (vOn) {
      var L = parseFloat($('hcLtv').value || '80') / 100, M = g.hcMort === undefined ? 0 : g.hcMort, V = g.hcVal, ML = E.maxLine(V, M, L), tot = M + S.drawn, lrows = [], lc = [];
      lrows.push(['Home value', m2(V)]); lc.push('');
      lrows.push(['Largest total debt at ' + pf(L * 100) + ' of the value', m2(V * L)]); lc.push('');
      lrows.push(['Mortgage balance', m2(M)]); lc.push('');
      lrows.push(['Largest credit line', m2(ML)]); lc.push('prv-sum');
      lrows.push(['Loan-to-value today', pf(M / V * 100)]); lc.push('');
      lrows.push(['Loan-to-value with your balance', pf(tot / V * 100)]); lc.push('');
      lrows.push(['Your balance compared with the largest line', S.drawn <= ML + 0.005 ? 'Within it' : 'Over by ' + m2(S.drawn - ML)]); lc.push('');
      lrows.push(['Payment on the largest line, draw period', m2(ML * rate / 12)]); lc.push('');
      lrows.push(['Payment on the largest line, repayment period', m2(E.amort(ML, rate / 12, nR))]); lc.push('');
      tbl('hcLineT', ['Item', 'Amount'], lrows, lc);
      setNote('hcLineKey', 'The largest line is the home value times the percent, minus the mortgage. Lenders also look at your credit and income, and many cap a line at $1 million. The two payments use the current rate and your repayment period, with no extra payments or rate changes.');
    }
    /* debt-to-income */
    show('hcDtiWrap', iOn);
    if (iOn) {
      var D0 = g.hcDebt === undefined ? 0 : g.hcDebt, Dm = 0;
      var dd = (D0 + dMax) / g.hcInc * 100, dr2 = (D0 + rMax) / g.hcInc * 100, drows = [], dc = [];
      drows.push(['Monthly income before tax', m2(g.hcInc)]); dc.push('');
      drows.push(['Your other monthly debt payments', m2(D0)]); dc.push('');
      drows.push(['Highest HELOC payment, draw period', m2(dMax)]); dc.push('');
      drows.push(['Debt-to-income, draw period', pf(dd)]); dc.push('prv-sum');
      drows.push(['Highest HELOC payment, repayment period', m2(rMax)]); dc.push('');
      drows.push(['Debt-to-income, repayment period', pf(dr2)]); dc.push('prv-sum');
      drows.push(['Rule of thumb: lenders look for 43% or less', dd > 43 && dr2 > 43 ? 'Over 43% in both periods' : (dd > 43 ? 'Over 43% in the draw period' : (dr2 > 43 ? 'Over 43% in the repayment period' : 'Under 43% in both periods'))]); dc.push('');
      tbl('hcDtiT', ['Item', 'Amount'], drows, dc); void Dm;
      setNote('hcDtiKey', 'Debt-to-income is your monthly debt payments, including this HELOC at its highest payment, divided by your monthly income before tax. Lenders set their own limits; 43% is a common rule of thumb, not a rule.');
    }
    /* home equity loan */
    show('hcHeWrap', heOn);
    if (heOn) {
      var P = S.drawn, hr = g.hcHeR / 100, hn = Math.max(1, Math.round(g.hcHeY * 12)), hp = E.amort(P, hr / 12, hn), hint = hp * hn - P, hrows = [], hc = [];
      hrows.push(['Amount borrowed', m2(P), m2(P)]); hc.push('');
      hrows.push(['Interest rate', pf(g.hcRate) + (adjOn || wOn ? ' to start' : ''), pf(g.hcHeR) + ' fixed']); hc.push('');
      hrows.push(['Monthly payment', m2(d1) + ', then ' + m2(r1), m2(hp)]); hc.push('prv-sum');
      hrows.push(['Time to pay off', termText(N), termText(hn)]); hc.push('');
      hrows.push(['Total interest', m2(S.totI), m2(hint)]); hc.push('');
      hrows.push(['Fees', m2(S.fees), m2(feeUp)]); hc.push('');
      hrows.push(['Total cost', m2(S.totI + S.fees), m2(hint + feeUp)]); hc.push('prv-sum');
      tbl('hcHeTbl', ['Item', 'HELOC', 'Home equity loan'], hrows, hc);
      setNote('hcHeKey', 'The home equity loan pays out the whole ' + m2(P) + ' on day one at a fixed rate. The HELOC cost follows your rate path and costs. The fees shown for the home equity loan are the up-front fees you typed, with no annual fee.');
    }
    /* schedule */
    var srows = [], per = st.every ? Math.min(360, N) : Math.ceil(N / 12), j, a, b, pS, iS, prS, phase;
    for (j = 1; j <= per; j++) {
      a = (st.every ? 1 : 12) * (j - 1) + 1; b = Math.min((st.every ? 1 : 12) * j, N); pS = 0; iS = 0; prS = 0;
      for (i = a; i <= b; i++) { pS += S.pay[i]; iS += S.inte[i]; prS += S.prin[i]; }
      phase = b <= nD ? 'draw' : (a > nD ? 'repayment' : 'draw and repayment');
      srows.push([(st.every ? 'Month ' : 'Year ') + j + ' · ' + phase, m2(pS), m2(iS), m2(prS), m2(S.bal[b])]);
    }
    tbl('hcSchT', ['Period', 'Payments', 'Interest', 'Principal', 'Balance'], srows, null);
    $('hcEvery').textContent = st.every ? 'Show by year' : 'Show every month';
    show('hcEveryW', N > 12);
    setNote('hcSchKey', st.every && N > 360 ? 'Showing the first 360 months.' : 'Principal in the draw period is only the extra payments you typed; draws are not counted as principal paid.');
    $('hcCopyTxt').textContent = 'HELOC: ' + m2(B) + ' at ' + pf(g.hcRate) + ' pays ' + m2(d1) + ' a month for ' + termText(nD) + ', then ' + m2(r1) + ' a month for ' + termText(nR) + '. Total interest ' + m2(S.totI) + '. Estimate from calcthis.co/heloc-calculator/';
    var how = ['Draw period: interest only each month = balance × rate ÷ 12 = ' + m2(B) + ' × ' + pf(g.hcRate) + ' ÷ 12 = ' + m2(B * rate / 12) + (extra > 0 ? ', plus ' + m2(extra) + ' of principal' : '') + '.'];
    how.push('Repayment period: the payment that pays off the balance over ' + termText(nR) + ' at the rate then in force = ' + m2(r1) + ' a month' + (adjOn ? ' at the start; it is worked out again each time the rate changes' : '') + '.');
    how.push('Total interest = all payments − what you borrowed = ' + m2(S.totP) + ' − ' + m2(S.drawn) + ' = ' + m2(S.totI) + '.');
    if (S.fees > 0) how.push('Fees: ' + m2(S.fees) + ' in all. The APR with fees is the yearly rate that makes the money you receive after up-front fees equal to all payments and annual fees' + (S.apr === null ? '; it is not defined here.' : ': ' + pf(S.apr * 100) + '.'));
    $('hcHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#hcBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('hcRate').closest('.card').addEventListener('input', render);
  ['hcLtv'].forEach(function (id) { $(id).addEventListener('change', render); });
  ['hcTU'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var FIELDS = ['hcBal', 'hcRate', 'hcDraw', 'hcRep', 'hcFeeP', 'hcFee', 'hcAnn', 'hcExtra', 'hcDraws', 'hcAdj', 'hcAdjF', 'hcAdjE', 'hcCap', 'hcVal', 'hcMort', 'hcInc', 'hcDebt', 'hcHeR', 'hcHeY'];
  $('hcEvery').addEventListener('click', function () { st.every = !st.every; render(); });
  $('hcEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('hcTU', 'years'); pickFirst('hcLtv', '80');
    $('hcBal').value = '50,000'; $('hcRate').value = '8'; $('hcDraw').value = '5'; $('hcRep').value = '15'; render();
  });
  $('hcClear').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('hcTU', 'years'); pickFirst('hcLtv', '80'); st.every = false; render();
  });
  $('hcAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('hcAdvBtn').classList.toggle('open', st.adv); $('hcAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['hcFeeP', 'hcFee', 'hcAnn', 'hcExtra', 'hcDraws', 'hcAdj', 'hcAdjF', 'hcAdjE', 'hcCap', 'hcVal', 'hcMort', 'hcInc', 'hcDebt', 'hcHeR', 'hcHeY'].forEach(function (id) { $(id).value = ''; }); pickFirst('hcLtv', '80'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('hcCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('hcCur'));
    $('hcCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('hcCur').addEventListener('change', function () { st.cur = $('hcCur').value || 'USD'; st.dec = decOf(st.cur); $('hcCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* HELOC:END */
