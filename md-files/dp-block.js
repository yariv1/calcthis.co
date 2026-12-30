/* DPAY:BEGIN */
/* =========================================================
   Down payment calculator (/down-payment-calculator/). Competitors opened live (2026-12-30): calculator.net (3 solves: cash needed, affordable price, down payment %; closing costs % or $, rate, term),
   Omnicalculator (price, loan, down payment, % solve each other), Zillow (price + % chips, minimums by loan type), SmartAsset (3.5 / 5 / 20% side by side with payment and closing costs), Rocket Mortgage (price, income, credit).
   Sources read: HUD ("down payment can be as low as 3.5%" for FHA), Fannie Mae HomeReady ("as low as 3% down payment", income limits), CFPB (PMI is required on a conventional loan with less than 20% down; it can be dropped later),
   FHFA (2026 baseline conforming loan limit 832,750; ceiling 1,249,125 in costly counties). NOT read: PMI rates (typed, 0.5% a year assumed), FHA premium rates (typed, none assumed), VA / USDA zero-down pages.
   Model: closing costs C = price x c% or a typed amount. Cash needed = down payment D + C. Loan = price - D (FHA: plus the upfront premium). Monthly payment = loan x r / (1 - (1 + r)^-n) with r = rate / 12.
   PMI (conventional, loan above 80% of the price) = yearly rate x loan / 12 until the scheduled balance falls to 80% of the price. FHA yearly premium = rate x loan / 12 for the whole loan.
   ========================================================= */
/* DPAY-ENGINE:START */
CalcThis.dpEngine = (function () {
  var CLL = 832750, CLLTOP = 1249125;
  var MIN = { conv: 3, fha: 3.5, va: 0 };
  function pmt(L, r, n) { if (L <= 0) return 0; return r === 0 ? L / n : L * r / (1 - Math.pow(1 + r, -n)); }
  function closing(P, cl) { return cl.t === 'usd' ? cl.v : P * cl.v / 100; }
  function scenario(o) {
    var P = o.P, D = o.D, C = o.C, base = P - D, uf = o.type === 'fha' && o.uf > 0 ? base * o.uf / 100 : 0, loan = base + uf;
    var out = { P: P, D: D, C: C, cash: D + C, base: base, uf: uf, loan: loan, pctDown: P > 0 ? D / P * 100 : 0, pay: null, ins: 0, total: null, interest: null, pmiOn: false, pmiEnd: null, n: null };
    var pmiOn = o.type === 'conv' && base > 0.8 * P + 1e-9;
    out.pmiOn = pmiOn;
    if (o.rate !== null && o.rate !== undefined && o.years > 0) {
      var r = o.rate / 100 / 12, n = Math.round(o.years * 12); out.n = n;
      out.pay = pmt(loan, r, n);
      if (pmiOn) out.ins = (o.pmi / 100) * base / 12; else if (o.type === 'fha' && o.mip > 0) out.ins = o.mip / 100 * loan / 12;
      out.total = out.pay + out.ins; out.interest = out.pay * n - loan;
      if (pmiOn) { var b = base, k; for (k = 1; k <= n; k++) { b = b * (1 + r) - out.pay; if (b <= 0.8 * P + 1e-9) { out.pmiEnd = k; break; } } }
    }
    return out;
  }
  function afford(K, p, cl) {
    if (cl.t === 'usd') { if (K <= cl.v) return null; return (K - cl.v) / p; }
    return K / (p + cl.v / 100);
  }
  function saveTime(have, save, rm, gm, P, pct, cl, maxM) {
    var bal = have, m, tgt;
    for (m = 0; m <= maxM; m++) {
      var Pm = P * Math.pow(1 + gm, m); tgt = Pm * pct + closing(Pm, cl);
      if (bal >= tgt - 1e-9) return { m: m, target: tgt, bal: bal };
      bal = bal * (1 + rm) + save;
    }
    return { m: null, target: tgt, bal: bal };
  }
  return { CLL: CLL, CLLTOP: CLLTOP, MIN: MIN, pmt: pmt, closing: closing, scenario: scenario, afford: afford, saveTime: saveTime };
})();
/* DPAY-ENGINE:END */

CalcThis.initDpCalc = function () {
  var E = CalcThis.dpEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('dpRate')) return;
  var st = { adv: false, cur: 'USD', dec: 2 };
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
  var H = $('dpHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function m2(x) { return money(x, st.dec, Math.pow(10, -st.dec) / 2); }
  function mw(x) { return money(x, 0, 0.5); }
    function ps(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; return (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%'; }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function spanText(m) { var y = Math.floor(m / 12), mm = m - 12 * y; if (y === 0) return plural(mm, 'month'); return plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : ''); }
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
    if (v < 0) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  var TYPEN = { conv: 'conventional', fha: 'FHA', va: 'VA or USDA' };

  /* ---------- pictures ---------- */
  function drawLadder(pts, mark, cliff, pay) {
    var W = 340, Ht = 250, hi = 0, lo = Infinity, i;
    pts.forEach(function (p) { hi = Math.max(hi, p[1]); lo = Math.min(lo, p[1]); });
    if (hi === lo) { hi += 1; lo = Math.max(0, lo - 1); } var pad = (hi - lo) * 0.08; hi += pad; lo = Math.max(0, lo - pad);
    var L = Math.max(62, Math.max(shortM(hi).length, shortM(lo).length) * 8.5 + 8), Rr = 14, Tp = 14, B = 52, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(x) { return L + x / 30 * pw; }
    function Y(v) { return Tp + (hi - v) / (hi - lo) * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="' + (pay ? 'Monthly payment' : 'Cash to close') + ' at each down payment from 0.5% to 30%" class="dp-svg">';
    [lo, hi].forEach(function (b) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(b) + '</text>'; });
    if (cliff) s += '<line class="dp-cliff" x1="' + X(20).toFixed(1) + '" x2="' + X(20).toFixed(1) + '" y1="' + Tp + '" y2="' + (Tp + ph) + '" stroke="#B5761F" stroke-width="1.5" stroke-dasharray="4 3"/><text x="' + (X(20) - 4).toFixed(1) + '" y="' + (Tp + 13) + '" text-anchor="end" font-size="13" fill="#8F5C13">PMI stops at 20%</text>';
    s += '<polyline class="dp-curve" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
    if (mark) s += '<circle class="dp-dot" cx="' + X(mark[0]).toFixed(1) + '" cy="' + Y(mark[1]).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    [0, 10, 20, 30].forEach(function (x, j) { s += '<text x="' + X(x).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : j === 3 ? 'end' : 'middle') + '" font-size="13" fill="#6B5F52">' + x + '%</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Down payment, % of the home price</text></svg>';
    $('dpChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>' + (pay ? 'Monthly payment with insurance' : 'Cash to close') + '</span>' + (mark ? '<span><b class="prv-sw" style="background:#B5761F"></b>Your down payment</span>' : '') + '</div>';
  }
  function drawSave(ser, tgt0, grow, reach) {
    var W = 340, Ht = 250, hi = 0, i, N = ser.length - 1;
    ser.forEach(function (p) { hi = Math.max(hi, p.b, p.t); });
    if (hi <= 0) hi = 1; hi *= 1.06;
    var L = Math.max(62, shortM(hi).length * 8.5 + 8), Rr = 14, Tp = 14, B = 52, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(m) { return L + m / N * pw; }
    function Y(v) { return Tp + (hi - v) / hi * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Your savings and the cash you need, month by month" class="dp-svg">';
    [0, hi].forEach(function (b) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(b) + '</text>'; });
    s += '<polyline class="dp-target" fill="none" stroke="#B3472F" stroke-width="2" stroke-dasharray="5 3" points="' + ser.map(function (p, j) { return X(j).toFixed(1) + ',' + Y(p.t).toFixed(1); }).join(' ') + '"/>';
    s += '<polyline class="dp-sav" fill="none" stroke="#37503F" stroke-width="2.5" points="' + ser.map(function (p, j) { return X(j).toFixed(1) + ',' + Y(p.b).toFixed(1) + ''; }).join(' ') + '"/>';
    if (reach !== null && reach <= N) s += '<circle class="dp-reach" cx="' + X(reach).toFixed(1) + '" cy="' + Y(ser[reach].b).toFixed(1) + '" r="6" fill="#B5761F" stroke="#fff" stroke-width="1.5"/>';
    [0, N / 2, N].forEach(function (m, j) { s += '<text x="' + X(m).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : j === 2 ? 'end' : 'middle') + '" font-size="13" fill="#6B5F52">' + (Math.round(m / 12 * 10) / 10) + ' y</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Years from today</text></svg>';
    $('dpSavChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Your savings</span><span><b class="prv-sw" style="background:#B3472F"></b>' + (grow ? 'Cash needed, rising with the price' : 'Cash needed') + '</span>' + (reach !== null && reach <= N ? '<span><b class="prv-sw" style="background:#B5761F"></b>You get there</span>' : '') + '</div>';
  }

  function render() {
    var mode = segVal('dpMode') || 'need', DU = segVal('dpDU') || 'pct', CU = segVal('dpCU') || 'pct', type = $('dpType').value || 'conv';
    show('dpPriceW', mode !== 'afford'); show('dpDownW', mode !== 'pct'); show('dpDUW', mode === 'need'); show('dpCashW', mode !== 'need'); show('dpAdv', st.adv);
    var downPct = mode === 'afford' || DU === 'pct';
    $('dpDownLab').textContent = 'Down payment'; $('dpDownUnit').textContent = downPct ? '%' : '$';
    $('dpDown').setAttribute('placeholder', downPct ? 'e.g. 10' : 'e.g. 40,000');
    $('dpCloseUnit').textContent = CU === 'pct' ? '%' : '$'; $('dpClose').setAttribute('placeholder', CU === 'pct' ? 'e.g. 3' : 'e.g. 9,000');
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      dpPrice: { name: 'The home price', ex: '400000', pos: true },
      dpDown: downPct ? { name: 'The down payment', ex: '10', pc: true, max: 100, maxText: 'no more than 100%' } : { name: 'The down payment', ex: '40000' },
      dpCash: { name: 'The cash you have', ex: '60000', pos: true },
      dpClose: CU === 'pct' ? { name: 'The closing costs', ex: '3', pc: true, max: 50, maxText: 'no more than 50%' } : { name: 'The closing costs', ex: '9000' },
      dpRate: { name: 'The interest rate', ex: '6.5', pc: true, max: 100, maxText: 'no more than 100%' },
      dpTerm: { name: 'The loan term', ex: '30', pos: true, max: 50, maxText: 'no more than 50 years' },
      dpPmi: { name: 'The PMI rate', ex: '0.5', pc: true, max: 10, maxText: 'no more than 10% a year' },
      dpUf: { name: 'The upfront premium', ex: '1.75', pc: true, max: 10, maxText: 'no more than 10%' },
      dpMip: { name: 'The yearly premium', ex: '0.55', pc: true, max: 5, maxText: 'no more than 5% a year' },
      dpHave: { name: 'The savings you have', ex: '15000' },
      dpSave: { name: 'The monthly saving', ex: '1000' },
      dpRet: { name: 'The yearly return', ex: '4', pc: true, max: 100, maxText: 'no more than 100%' },
      dpGrow: { name: 'The yearly price growth', ex: '3', pc: true, max: 100, maxText: 'no more than 100%' }
    };
    var REQ = mode === 'need' ? { dpPrice: 1, dpDown: 1 } : (mode === 'afford' ? { dpCash: 1, dpDown: 1 } : { dpPrice: 1, dpCash: 1 });
    var REL = { dpPrice: mode !== 'afford', dpDown: mode !== 'pct', dpCash: mode !== 'need' };
    Object.keys(spec).forEach(function (id) {
      if (REL[id] === false) return;
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var rate = g.dpRate === undefined ? null : g.dpRate, years = g.dpTerm === undefined ? null : g.dpTerm;
    var cl = g.dpClose === undefined ? { t: CU, v: 0 } : { t: CU, v: g.dpClose };
    /* notes that need no result */
    setNote('dpPriceNote', g.dpPrice !== undefined ? 'The price you agree with the seller.' : 'The price of the home you want to buy.');
    setNote('dpDownNote', g.dpDown !== undefined ? (mode === 'afford' ? ps(g.dpDown) + ' of the price goes to the down payment.' : (downPct ? (g.dpPrice !== undefined ? ps(g.dpDown) + ' of ' + mw(g.dpPrice) + ' = ' + mw(g.dpPrice * g.dpDown / 100) + '.' : ps(g.dpDown) + ' of the price. Type the home price to see the amount.') : (g.dpPrice !== undefined && g.dpPrice > 0 ? mw(g.dpDown) + ' is ' + ps(g.dpDown / g.dpPrice * 100) + ' of the price.' : mw(g.dpDown) + ' paid up front. Type the home price to see the percentage.'))) : 'The part of the price you pay up front. Pick % or $ above.');
    setNote('dpCashNote', g.dpCash !== undefined ? (mode === 'afford' ? 'Your ' + mw(g.dpCash) + ' covers the down payment and the closing costs.' : 'Your ' + mw(g.dpCash) + ' covers the down payment and the closing costs, so the closing costs come out first.') : (mode === 'afford' ? 'All the cash you can put in: down payment and closing costs together.' : 'The cash you have for the down payment and closing costs together.'));
    setNote('dpCloseNote', g.dpClose !== undefined ? (CU === 'pct' ? ps(g.dpClose) + ' of the price' + (g.dpPrice !== undefined && mode !== 'afford' ? ' = ' + mw(g.dpPrice * g.dpClose / 100) : '') + ' is paid at closing on top of the down payment.' : mw(g.dpClose) + ' is paid at closing on top of the down payment.') : 'Fees paid at closing: lender, title, appraisal, taxes. Often 2% to 5% of the price. Empty means none.');
    setNote('dpRateNote', rate !== null ? ps(rate) + ' a year' + (years === null ? '. Type the loan term to see the monthly payment.' : '.') : 'Optional. The yearly interest rate, to see the monthly payment.');
    setNote('dpTermNote', years !== null ? 'A loan over ' + spanText(Math.round(years * 12)) + (rate === null ? '. Type the interest rate to see the monthly payment.' : '.') : 'Optional. The length of the loan in years, to see the monthly payment.');
    setNote('dpTypeNote', type === 'conv' ? 'Conventional loans need PMI when you put down less than 20%.' : (type === 'fha' ? 'FHA loans can start at 3.5% down (HUD) and add mortgage insurance premiums.' : 'VA and USDA loans can have no down payment for buyers who qualify. Their fees are not added here.'));
    setNote('dpPmiNote', type === 'conv' ? (g.dpPmi !== undefined ? ps(g.dpPmi) + ' of the loan a year, paid monthly until the loan falls to 80% of the price.' : 'Optional. Yearly cost of PMI as a % of the loan. Empty uses 0.5%, an assumption: your quote depends on your credit.') : 'PMI is for conventional loans only. Pick Conventional loan above to use it.');
    setNote('dpUfNote', type === 'fha' ? (g.dpUf !== undefined ? ps(g.dpUf) + ' of the loan is added to the loan at closing.' : 'Optional. The FHA upfront premium as a % of the loan, added to the loan. Empty means none.') : 'The FHA upfront premium is for FHA loans only. Pick FHA loan above to use it.');
    setNote('dpMipNote', type === 'fha' ? (g.dpMip !== undefined ? ps(g.dpMip) + ' of the loan a year, paid monthly.' : 'Optional. The FHA yearly premium as a % of the loan, paid monthly. Empty means none.') : 'The FHA yearly premium is for FHA loans only. Pick FHA loan above to use it.');
    var NEEDM = 'Used when you find the cash needed. Pick Cash needed above.';
    setNote('dpHaveNote', mode !== 'need' ? NEEDM : (g.dpHave !== undefined ? 'You start with ' + mw(g.dpHave) + '.' : 'Optional. The savings you already have for the home.'));
    setNote('dpSaveNote', mode !== 'need' ? NEEDM : (g.dpSave !== undefined ? 'You add ' + mw(g.dpSave) + ' every month.' : 'Optional. What you can put aside each month. Type it to see how long it takes.'));
    setNote('dpRetNote', mode !== 'need' ? NEEDM : (g.dpRet !== undefined ? 'Your savings earn ' + ps(g.dpRet) + ' a year.' : 'Optional. What your savings earn a year. Empty means nothing.'));
    setNote('dpGrowNote', mode !== 'need' ? NEEDM : (g.dpGrow !== undefined ? 'The home price rises ' + ps(g.dpGrow) + ' a year while you save.' : 'Optional. How much the home price rises a year while you save. Empty means it stays the same.'));
    var LAB = mode === 'need' ? 'Cash needed at closing' : (mode === 'afford' ? 'Home price you can afford' : 'Down payment');
    function none(msg, at) {
      $('dpLab').textContent = LAB; $('dpBig').textContent = '—'; $('dpBig').parentNode.classList.remove('cc-long'); $('dpSub').textContent = msg; $('dpBody').style.display = 'none';
      $('dpMLab').textContent = LAB; $('dpMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; Object.keys(REQ).forEach(function (id) { if (g[id] === undefined) miss.push({ dpPrice: 'the home price', dpDown: 'the down payment', dpCash: 'the cash you have' }[id]); });
    if (miss.length) { none('Type ' + miss.join(' and ') + '.', null); return; }
    /* solve */
    var P, D, K = g.dpCash, C, pctD, notes = [];
    if (mode === 'need') { P = g.dpPrice; D = downPct ? P * g.dpDown / 100 : g.dpDown; if (D > P + 1e-9) { none('The down payment is more than the home price.', 'dpDown'); return; } C = E.closing(P, cl); }
    else if (mode === 'afford') {
      var p0 = g.dpDown / 100; if (p0 <= 0) { none('Type a down payment above 0%.', 'dpDown'); return; }
      P = E.afford(K, p0, cl); if (P === null) { none('Your cash does not even cover the closing costs.', 'dpCash'); return; }
      D = P * p0; C = E.closing(P, cl);
    } else {
      P = g.dpPrice; C = E.closing(P, cl); D = K - C;
      if (D < 0) { none('Your cash does not cover the closing costs of ' + mw(C) + '.', 'dpCash'); return; }
      if (D > P) { D = P; notes.push('Your cash covers the whole price and the closing costs, so the down payment is 100%.'); }
    }
    pctD = D / P * 100;
    var pmiRate = g.dpPmi === undefined ? 0.5 : g.dpPmi, uf = g.dpUf === undefined ? 0 : g.dpUf, mip = g.dpMip === undefined ? 0 : g.dpMip;
    var base = { type: type, pmi: pmiRate, uf: uf, mip: mip, rate: rate, years: years };
    function scen(P2, D2, C2) { return E.scenario({ P: P2, D: D2, C: C2, type: type, pmi: pmiRate, uf: uf, mip: mip, rate: rate, years: years }); }
    var S = scen(P, D, C);
    if (!isFinite(S.cash) || !isFinite(P) || P >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amounts.', null); return; }
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    var bigTxt = mode === 'pct' ? ps(pctD) : (mode === 'afford' ? mw(P) : mw(S.cash));
    $('dpLab').textContent = LAB; $('dpBig').textContent = bigTxt; $('dpBig').parentNode.classList.toggle('cc-long', bigTxt.length > 14);
    var sub;
    if (mode === 'need') sub = 'Down payment ' + mw(D) + ' (' + ps(pctD) + ') plus closing costs ' + mw(C) + ' on a ' + mw(P) + ' home';
    else if (mode === 'afford') sub = 'Your ' + mw(K) + ' covers a ' + ps(pctD) + ' down payment of ' + mw(D) + ' and closing costs of ' + mw(C);
    else sub = mw(D) + ' of the ' + mw(P) + ' price, after ' + mw(C) + ' of closing costs';
    $('dpSub').textContent = sub; $('dpBody').style.display = ''; $('dpMLab').textContent = LAB; $('dpMVal').textContent = mode !== 'pct' && (mode === 'afford' ? P : S.cash) >= 1e9 ? shortM(mode === 'afford' ? P : S.cash) : bigTxt;
    var loan0 = S.base;
    var tip = 'A ' + ps(pctD) + ' down payment on a ' + mw(P) + ' home is ' + mw(D) + '; with ' + mw(C) + ' of closing costs you bring ' + mw(S.cash) + ' and borrow ' + mw(loan0) + '.';
    if (S.total !== null) tip += ' The payment is ' + m2(S.total) + ' a month' + (S.ins > 0 ? ', ' + m2(S.ins) + ' of it ' + (S.pmiOn ? 'PMI' : 'mortgage insurance') : '') + '.';
    $('dpTip').textContent = tip + (notes.length ? ' ' + notes.join(' ') : '');
    /* ladder picture + table */
    var pay = rate !== null && years !== null;
    function atPct(x) {
      var P2, D2, C2;
      if (mode === 'afford') { P2 = E.afford(K, x / 100, cl); if (P2 === null) return null; D2 = P2 * x / 100; C2 = E.closing(P2, cl); }
      else { P2 = P; D2 = P * x / 100; C2 = C; if (mode === 'need' || mode === 'pct') C2 = E.closing(P, cl); }
      return scen(P2, D2, C2);
    }
    var pts = [], x;
    for (x = 0.5; x <= 30 + 1e-9; x += 0.5) { var sx = atPct(x); if (sx) pts.push([x, pay ? sx.total : sx.cash]); }
    var mark = pctD >= 0.5 && pctD <= 30 ? [pctD, pay ? S.total : S.cash] : null;
    var cliff = pay && type === 'conv' && pmiRate > 0;
    drawLadder(pts, mark, cliff, pay);
    setNote('dpChartKey', (pay ? 'Each point is the monthly payment (principal, interest and ' + (type === 'conv' ? 'PMI' : (type === 'fha' ? 'the FHA premium' : 'no insurance')) + ') at that down payment' : 'Each point is the cash to close at that down payment. Type the interest rate and the loan term to see the monthly payment instead') + (mode === 'afford' ? ', for the home your cash buys at that percentage.' : '.') + (cliff ? ' The payment drops when you cross 20%, because PMI is no longer needed.' : '') + (mark ? '' : ' Your down payment is outside this range.'));
    var pcs = [3, 3.5, 5, 10, 15, 20]; if (pcs.every(function (v) { return Math.abs(v - pctD) > 1e-9; })) pcs.push(pctD); pcs.sort(function (a, b) { return a - b; });
    var head = pay ? ['Down payment', 'Home price', 'Cash to close', 'Monthly payment', 'PMI can be dropped in', 'Interest over the loan'] : ['Down payment', 'Home price', 'Cash to close'];
    var trows = [], tcls = [];
    pcs.forEach(function (v) {
      var sx = Math.abs(v - pctD) < 1e-9 ? S : atPct(v), isMine = Math.abs(v - pctD) < 1e-9;
      if (!sx) return;
      var rw = [ps(v) + (isMine ? ' (yours)' : ''), mw(sx.P), mw(sx.cash)];
      if (pay) rw.push(m2(sx.total), sx.pmiOn ? (sx.pmiEnd === null ? 'Not within the loan' : spanText(sx.pmiEnd)) : (type === 'conv' ? 'No PMI' : '—'), mw(sx.interest));
      trows.push(rw); tcls.push(isMine ? 'prv-sum' : '');
    });
    tbl('dpTblT', head, trows, tcls);
    setNote('dpTblKey', 'The same ' + (mode === 'afford' ? 'cash' : 'price') + ' at other down payments' + (mode === 'afford' ? ': the home price falls as you put more down.' : ': the cash to close rises, the loan and usually the payment fall.') + (pay ? ' PMI can be dropped when the balance falls to 80% of the price (CFPB); the Interest column is over the whole loan.' : ' Type the rate and the term to add the payment, the PMI date and the interest.'));
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c2) { nrows.push([a, b]); ncls.push(c2 || ''); }
    row('Home price', mw(P)); row('Down payment', mw(D) + ' (' + ps(pctD) + ')'); row('Closing costs', mw(C) + (P > 0 ? ' (' + ps(C / P * 100) + ')' : ''));
    row('Cash needed at closing', mw(S.cash), 'prv-sum');
    row('Loan amount', mw(loan0));
    if (S.uf > 0) row('FHA upfront premium added to the loan', mw(S.uf));
    row('Loan as a share of the price', ps(loan0 / P * 100));
    if (S.pay !== null) {
      row('Principal and interest a month', m2(S.pay));
      if (S.ins > 0) row(S.pmiOn ? 'PMI a month' : 'FHA premium a month', m2(S.ins));
      row('Monthly payment', m2(S.total), 'prv-sum');
      row('Interest over the whole loan', mw(S.interest));
      if (S.pmiOn) row('PMI can be dropped in', S.pmiEnd === null ? 'Not within the loan' : spanText(S.pmiEnd));
      else if (type === 'conv') row('PMI', 'Not needed at 20% or more down');
    }
    row('Lowest down payment for a ' + TYPEN[type] + ' loan', type === 'conv' ? '3% (5% for most buyers)' : (type === 'fha' ? '3.5%' : '0%'));
    var minV = E.MIN[type]; row('Your down payment', pctD + 1e-9 >= minV ? 'At or above the lowest' : 'Below the lowest, by ' + ps(minV - pctD).replace('%', '') + ' percentage points');
    if (st.cur === 'USD') row('2026 conforming loan limit, most counties', loan0 > E.CLL ? 'Your loan is over ' + mw(E.CLL) + ' (likely a jumbo loan)' : 'Your loan is within ' + mw(E.CLL));
    tbl('dpNumT', ['Item', 'Amount'], nrows, ncls);
    setNote('dpNumKey', (S.pay === null ? 'Type the interest rate and the loan term to add the monthly payment, the interest and the PMI date. ' : 'Taxes, home insurance and HOA are not in the payment: use the mortgage calculator for those. ') + 'Home insurance, property tax and the lender’s own fees are not in the closing costs unless you type them.');
    /* saving */
    var sv = mode === 'need' && (g.dpHave !== undefined || g.dpSave !== undefined);
    show('dpSavWrap', sv);
    if (sv) {
      var have = g.dpHave === undefined ? 0 : g.dpHave, save = g.dpSave === undefined ? 0 : g.dpSave, rm = Math.pow(1 + (g.dpRet === undefined ? 0 : g.dpRet) / 100, 1 / 12) - 1, gm = Math.pow(1 + (g.dpGrow === undefined ? 0 : g.dpGrow) / 100, 1 / 12) - 1;
      var pctF = D / P, r0 = E.saveTime(have, save, rm, 0, P, pctF, cl, 600), r1 = E.saveTime(have, save, rm, gm, P, pctF, cl, 600), rows2 = [];
      rows2.push(['Cash needed today', mw(S.cash)]); rows2.push(['Saved so far', mw(have)]);
      function reachTxt(r) { return r.m === null ? 'Not within 50 years' : (r.m === 0 ? 'You already have it' : spanText(r.m)); }
      rows2.push(['Time to save it, price unchanged', reachTxt(r0)]);
      if (g.dpGrow !== undefined) { rows2.push(['Time to save it, price rising ' + ps(g.dpGrow) + ' a year', reachTxt(r1)]); if (r1.m !== null && r1.m > 0) { rows2.push(['Home price by then', mw(P * Math.pow(1 + gm, r1.m))]); rows2.push(['Cash needed by then', mw(r1.target)]); } }
      var main = g.dpGrow !== undefined ? r1 : r0, H2 = main.m === null ? 120 : Math.max(12, Math.ceil(main.m * 1.1)), ser = [], bal = have, mm;
      for (mm = 0; mm <= H2; mm++) { var Pm = P * Math.pow(1 + gm, mm); ser.push({ b: bal, t: Pm * pctF + E.closing(Pm, cl) }); bal = bal * (1 + rm) + save; }
      drawSave(ser, S.cash, g.dpGrow !== undefined && g.dpGrow > 0, main.m);
      tbl('dpSavT', ['Item', 'Result'], rows2, rows2.map(function (r, ix) { return ix === (g.dpGrow !== undefined ? 3 : 2) ? 'prv-sum' : ''; }));
      setNote('dpSavKey', 'Each month your savings grow by what they earn and then your monthly saving is added. The red line is the cash you need: it rises when the price does' + (g.dpGrow === undefined ? ' (type a price growth under Go advanced to see that)' : '') + '. The closing costs follow the price if you typed them as a percentage.');
    }
    $('dpCopyTxt').textContent = 'Down payment: ' + (mode === 'need' ? mw(S.cash) + ' needed at closing for a ' + mw(P) + ' home (' + ps(pctD) + ' down, ' + mw(C) + ' closing costs)' : (mode === 'afford' ? mw(P) + ' home affordable with ' + mw(K) + ' (' + ps(pctD) + ' down)' : ps(pctD) + ' down on a ' + mw(P) + ' home with ' + mw(K))) + '. Estimate from calcthis.co/down-payment-calculator/';
    var how = [];
    if (mode === 'need') { how.push('Down payment = ' + mw(P) + ' × ' + ps(pctD) + ' = ' + mw(D) + '.'); how.push('Closing costs = ' + mw(C) + '.'); how.push('Cash needed = ' + mw(D) + ' + ' + mw(C) + ' = ' + mw(S.cash) + '.'); }
    else if (mode === 'afford') { how.push('Cash = price × (down payment % + closing cost %)' + (cl.t === 'usd' ? ', with the closing costs typed as ' + mw(cl.v) + '.' : ': ' + mw(K) + ' = price × (' + ps(g.dpDown) + ' + ' + ps(cl.v) + ').')); how.push('Price = ' + mw(P) + ', down payment = ' + mw(D) + ', closing costs = ' + mw(C) + '.'); }
    else { how.push('Down payment = cash − closing costs = ' + mw(K) + ' − ' + mw(C) + ' = ' + mw(D) + '.'); how.push('Down payment % = ' + mw(D) + ' ÷ ' + mw(P) + ' = ' + ps(pctD) + '.'); }
    how.push('Loan = price − down payment = ' + mw(P) + ' − ' + mw(D) + ' = ' + mw(loan0) + (S.uf > 0 ? ', plus the FHA premium ' + mw(S.uf) + ' = ' + mw(S.loan) : '') + '.');
    if (S.pay !== null) how.push('Payment = loan × r ÷ (1 − (1 + r)^−n), with r = ' + ps(rate) + ' ÷ 12 and n = ' + S.n + ' months: ' + m2(S.pay) + (S.ins > 0 ? ', plus ' + m2(S.ins) + ' of ' + (S.pmiOn ? 'PMI' : 'premium') + ' = ' + m2(S.total) : '') + '.');
    $('dpHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#dpBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('dpRate').closest('.card').addEventListener('input', render);
  $('dpType').addEventListener('change', render);
  ['dpMode', 'dpDU', 'dpCU'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var FIELDS = ['dpPrice', 'dpDown', 'dpCash', 'dpClose', 'dpRate', 'dpTerm', 'dpPmi', 'dpUf', 'dpMip', 'dpHave', 'dpSave', 'dpRet', 'dpGrow'];
  $('dpEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dpMode', 'need'); setSeg('dpDU', 'pct'); setSeg('dpCU', 'pct'); pickFirst('dpType', 'conv');
    $('dpPrice').value = '400,000'; $('dpDown').value = '10'; $('dpClose').value = '3'; $('dpRate').value = '6.5'; $('dpTerm').value = '30'; render();
  });
  $('dpClear').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dpMode', 'need'); setSeg('dpDU', 'pct'); setSeg('dpCU', 'pct'); pickFirst('dpType', 'conv'); render();
  });
  $('dpAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('dpAdvBtn').classList.toggle('open', st.adv); $('dpAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['dpPmi', 'dpUf', 'dpMip', 'dpHave', 'dpSave', 'dpRet', 'dpGrow'].forEach(function (id) { $(id).value = ''; }); pickFirst('dpType', 'conv'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('dpCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('dpCur'));
    $('dpCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('dpCur').addEventListener('change', function () { st.cur = $('dpCur').value || 'USD'; st.dec = decOf(st.cur); $('dpCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* DPAY:END */
