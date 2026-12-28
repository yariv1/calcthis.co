/* DIVIDEND:BEGIN */
/* =========================================================
   Dividend calculator (/dividend-calculator/). Competitors opened live (2026-12-28): Omnicalculator (share price, dividend per share, money invested, years, compounding, yield, final balance, profit),
   MarketBeat (frequency, DRIP, starting principal, yearly contribution, tax rate, tax-free allowance, yield, dividend growth, price growth, years, year table with yield on cost),
   DripCalc (price, dividend, frequency, growth, price growth, extra investment with its own frequency, year table with shares, chart end balance vs no DRIP vs invested),
   DividendData (income goal per month, amount to invest for a monthly income). Ticker lookup, saved results and share link are dropped (his Approve all, 2026-12-28).
   Model: shares = amount / price; the price steps up once a year (price x (1 + price growth)^year); the dividend per share steps up once a year (x (1 + dividend growth)^year);
   each payment = shares x dividend per share / payments a year; tax = rate x the part of this year's dividends above the tax-free amount; with reinvesting the net payment buys shares at that year's price,
   otherwise it is kept as cash (no interest). A contribution is added at the END of each contribution period, after any dividend paid at the same moment, and buys shares at that year's price.
   In yield mode the price is 1 and the dividend per share is the yield, so shares = money. Payments and contributions are placed on a grid of lcm(payments, contributions) steps a year.
   ========================================================= */
/* DIVIDEND-ENGINE:START */
CalcThis.dvEngine = (function () {
  function gcd(a, b) { var t; while (b) { t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  /* p: {A, P, D0, f, dg, pg, cA, cf, tax, allow, Y, drip, cutP, cutY} */
  function sim(p) {
    var f = p.f, cf = p.cA > 0 ? p.cf : f, D = lcm(f, cf), sp = D / f, sc = D / cf, shares = p.A / p.P, cash = 0, paid = p.A, cum = 0, totG = 0, totN = 0, totT = 0, yrs = [], y, s, price, d, g, before, after, tx, gy, ny, ty, cumY;
    for (y = 0; y < p.Y; y++) {
      price = p.P * Math.pow(1 + p.pg, y); d = p.D0 * Math.pow(1 + p.dg, y);
      if (p.cutP > 0 && p.cutY > 0 && y >= p.cutY - 1) d *= 1 - p.cutP;
      gy = 0; ny = 0; ty = 0; cumY = 0;
      for (s = 1; s <= D; s++) {
        if (s % sp === 0) {
          g = shares * d / f; before = Math.max(0, cumY - p.allow); after = Math.max(0, cumY + g - p.allow); tx = p.tax * (after - before); cumY += g;
          gy += g; ny += g - tx; ty += tx;
          if (p.drip) shares += (g - tx) / price; else cash += g - tx;
        }
        if (p.cA > 0 && s % sc === 0) { shares += p.cA / price; paid += p.cA; }
      }
      cum += ny; totG += gy; totN += ny; totT += ty;
      yrs.push({ gross: gy, net: ny, tax: ty, paid: paid, shares: shares, price: price, cash: cash, value: shares * price + cash, cum: cum });
    }
    return { yrs: yrs, shares: shares, cash: cash, paid: paid, value: shares * price + cash, totG: totG, totN: totN, totT: totT };
  }
  function firstYear(S, G) { var i; for (i = 0; i < S.yrs.length; i++) if (S.yrs[i].net / 12 >= G - 1e-9) return i + 1; return 0; }
  function extend(p, o) { var k, r = {}; for (k in p) r[k] = p[k]; for (k in o) r[k] = o[k]; return r; }
  function incLast(p) { var S = sim(p); return S.yrs[S.yrs.length - 1].net / 12; }
  /* smallest starting amount whose last-year income a month reaches G (null = out of reach) */
  function needAmount(p, G) {
    var lo = 0, hi, k;
    if (incLast(extend(p, { A: 0 })) >= G - 1e-9) return 0;
    hi = Math.max(1, p.A);
    while (incLast(extend(p, { A: hi })) < G - 1e-9) { hi *= 2; if (hi > 1e13) return null; }
    for (k = 0; k < 64; k++) { var mid = (lo + hi) / 2; if (incLast(extend(p, { A: mid })) < G - 1e-9) lo = mid; else hi = mid; }
    return hi;
  }
  /* smallest monthly saving (instead of the typed one) that reaches G in the last year (null = out of reach) */
  function needSave(p, G) {
    var lo = 0, hi = 1, k, q = function (c) { return extend(p, { cA: c, cf: 12 }); };
    if (incLast(q(0)) >= G - 1e-9) return 0;
    while (incLast(q(hi)) < G - 1e-9) { hi *= 2; if (hi > 1e12) return null; }
    for (k = 0; k < 64; k++) { var mid = (lo + hi) / 2; if (incLast(q(mid)) < G - 1e-9) lo = mid; else hi = mid; }
    return hi;
  }
  return { sim: sim, firstYear: firstYear, needAmount: needAmount, needSave: needSave };
})();
/* DIVIDEND-ENGINE:END */

CalcThis.initDividendCalc = function () {
  var E = CalcThis.dvEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('dvAmt')) return;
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
  var H = $('dvHint');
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
  function shr(x) { return x.toLocaleString('en-US', { maximumFractionDigits: 4 }); }
  function plural(n, w) { return grp(n, 0) + ' ' + w + (n === 1 ? '' : 's'); }
  function shortM(x) { var a = Math.abs(x), s = x < 0 ? '\u2212' : ''; if (a >= 1e12) return s + cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return s + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return s + cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return s + cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return s + cpk(Math.round(a / 100) / 10 + 'K'); return s + cpk(String(Math.round(a))); }
  var FREQ = { 52: 'every week', 13: 'every four weeks', 12: 'every month', 4: 'every quarter', 2: 'every six months', 1: 'every year' };
  var FREQN = { 52: 'Weekly', 13: 'Every four weeks', 12: 'Monthly', 4: 'Quarterly', 2: 'Semi-annually', 1: 'Annually' };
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
    if (o.min !== undefined && v < o.min) return { msg: (o.name || 'This box') + ' must be ' + o.minText + '.' };
    if (o.neg && o.min === undefined && v < -max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + ' either way.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    if (o.int && v !== Math.floor(v)) return { msg: (o.name || 'This box') + ' must be a whole number, such as ' + (o.ex || '10') + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function segVal(id) { var b = document.querySelector('#' + id + ' button.on'); return b ? b.getAttribute('data-v') : ''; }
  function setSeg(id, v) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }

  /* ---------- picture: value split into money in / dividends / price growth, and the dividends each year ---------- */
  function draw(S, C, G, hit, Y, headDrip) {
    var W = 340, Ht = 352, L = 62, Rr = 14, Tp = 26, pw, bTop = Tp, bH = 130, pTop = 218, pH = 70, topB = 1, topP = 1, i, s = '', sw, x0, bw, v, a, b, c, ytop;
    for (i = 0; i < Y; i++) { topB = Math.max(topB, S.yrs[i].value); topP = Math.max(topP, S.yrs[i].net); if (C) topP = Math.max(topP, C.yrs[i].net); }
    if (G > 0) topP = Math.max(topP, G * 12);
    L = Math.max(62, shortM(Math.max(topB, topP)).length * 8.5 + 8); pw = W - L - Rr; sw = pw / Y; bw = Math.max(1.2, sw * 0.72);
    function YB(q) { return bTop + (topB - q) / topB * bH; }
    function YP(q) { return pTop + (topP - q) / topP * pH; }
    function XC(k) { return L + (k + 0.5) * sw; }
    s += '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Value of your shares and the dividends you receive each year" class="dv-svg">';
    s += '<text x="' + L + '" y="' + (bTop - 10) + '" font-size="13" fill="#6B5F52">What you have</text>';
    [0, topB].forEach(function (q) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + YB(q).toFixed(1) + '" y2="' + YB(q).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (YB(q) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(q) + '</text>'; });
    for (i = 0; i < Y; i++) {
      v = S.yrs[i].value; a = Math.min(S.yrs[i].paid, v); b = Math.min(S.yrs[i].cum, Math.max(0, v - a)); c = Math.max(0, v - a - b); x0 = L + i * sw + (sw - bw) / 2; ytop = YB(a);
      s += '<rect class="dv-a" x="' + x0.toFixed(2) + '" y="' + ytop.toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + (YB(0) - ytop).toFixed(2) + '" fill="#37503F"/>';
      s += '<rect class="dv-b" x="' + x0.toFixed(2) + '" y="' + YB(a + b).toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + (YB(a) - YB(a + b)).toFixed(2) + '" fill="#B5761F"/>';
      s += '<rect class="dv-c" x="' + x0.toFixed(2) + '" y="' + YB(a + b + c).toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + (YB(a + b) - YB(a + b + c)).toFixed(2) + '" fill="#D4AC6C"/>';
    }
    s += '<text x="' + L + '" y="' + (pTop - 12) + '" font-size="13" fill="#6B5F52">Dividends a year' + (G > 0 ? ' and your goal' : '') + '</text>';
    [0, topP].forEach(function (q) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + YP(q).toFixed(1) + '" y2="' + YP(q).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (YP(q) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(q) + '</text>'; });
    if (G > 0) s += '<line class="dv-goal" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + YP(G * 12).toFixed(1) + '" y2="' + YP(G * 12).toFixed(1) + '" stroke="#37503F" stroke-width="2" stroke-dasharray="5 3"/>';
    if (C) s += '<polyline class="dv-cut" fill="none" stroke="#B3472F" stroke-width="2" stroke-dasharray="5 3" points="' + C.yrs.map(function (r, k) { return XC(k).toFixed(1) + ',' + YP(r.net).toFixed(1); }).join(' ') + '"/>';
    s += '<polyline class="dv-inc" fill="none" stroke="#B5761F" stroke-width="2.5" points="' + S.yrs.map(function (r, k) { return XC(k).toFixed(1) + ',' + YP(r.net).toFixed(1); }).join(' ') + '"/>';
    if (hit > 0) s += '<circle class="dv-hit" cx="' + XC(hit - 1).toFixed(1) + '" cy="' + YP(S.yrs[hit - 1].net).toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="1.5"/>';
    var ticks = {}; ticks[1] = 1; ticks[Math.ceil(Y / 2)] = 1; ticks[Y] = 1;
    Object.keys(ticks).map(Number).sort(function (p, q) { return p - q; }).forEach(function (k) { s += '<text x="' + XC(k - 1).toFixed(1) + '" y="' + (pTop + pH + 20) + '" text-anchor="' + (k === 1 && Y > 1 ? 'start' : (k === Y ? 'end' : 'middle')) + '" font-size="13" fill="#6B5F52">' + k + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Year</text></svg>';
    var key = '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Money you paid in</span><span><b class="prv-sw" style="background:#B5761F"></b>Dividends you received</span><span><b class="prv-sw" style="background:#D4AC6C"></b>Price growth</span>' + (G > 0 ? '<span><b class="prv-sw" style="background:#37503F"></b>Your goal</span>' : '') + (C ? '<span><b class="prv-sw" style="background:#B3472F"></b>Dividends with the cut</span>' : '') + '</div>';
    $('dvChart').innerHTML = s + key;
  }

  function render() {
    var mode = segVal('dvMode') || 'yield', drip = (segVal('dvDrip') || 'on') === 'on';
    show('dvModeY', mode === 'yield'); show('dvModeS', mode === 'share'); show('dvAdv', st.adv);
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      dvAmt: { name: 'The amount you invest', ex: '10000', pos: true },
      dvYld: { name: 'The dividend yield', ex: '4', pc: true, max: 100, maxText: 'no more than 100%' },
      dvPrice: { name: 'The share price', ex: '50', pos: true },
      dvDiv: { name: 'The yearly dividend per share', ex: '2' },
      dvYears: { name: 'The number of years', ex: '10', pos: true, int: true, max: 60, maxText: 'no more than 60 years' },
      dvDG: { name: 'The dividend growth', ex: '5', pc: true, neg: true, min: -99, minText: 'at least −99%', max: 30, maxText: 'no more than 30%' },
      dvPG: { name: 'The share price growth', ex: '3', pc: true, neg: true, min: -99, minText: 'at least −99%', max: 100, maxText: 'no more than 100%' },
      dvAdd: { name: 'The amount you add', ex: '200' },
      dvTax: { name: 'The tax rate', ex: '15', pc: true, max: 100, maxText: 'no more than 100%' },
      dvAllow: { name: 'The tax-free amount', ex: '1000' },
      dvGoal: { name: 'The monthly income goal', ex: '1000', pos: true },
      dvCutP: { name: 'The dividend cut', ex: '50', pc: true, pos: true, max: 100, maxText: 'no more than 100%' },
      dvCutY: { name: 'The year of the cut', ex: '5', pos: true, int: true, max: 60, maxText: 'no more than 60' },
      dvInfl: { name: 'The inflation rate', ex: '2.5', pc: true, neg: true, min: -50, minText: 'at least −50%', max: 100, maxText: 'no more than 100%' }
    };
    var REQ = { dvAmt: 1, dvYears: 1 }; if (mode === 'yield') REQ.dvYld = 1; else { REQ.dvPrice = 1; REQ.dvDiv = 1; }
    var ids = ['dvAmt', mode === 'yield' ? 'dvYld' : 'dvPrice', 'dvYears', 'dvDG', 'dvPG', 'dvAdd', 'dvTax', 'dvAllow', 'dvGoal', 'dvCutP', 'dvCutY', 'dvInfl']; if (mode === 'share') ids.splice(2, 0, 'dvDiv');
    ids.forEach(function (id) {
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var A = g.dvAmt === undefined ? null : g.dvAmt, Y = g.dvYears === undefined ? null : g.dvYears;
    var f = parseInt($('dvFreq').value, 10) || 4, cfq = parseInt($('dvAddF').value, 10) || 12;
    var P = mode === 'share' ? (g.dvPrice === undefined ? null : g.dvPrice) : 1, D0 = mode === 'share' ? (g.dvDiv === undefined ? null : g.dvDiv) : (g.dvYld === undefined ? null : g.dvYld / 100);
    var needMain = (A === null || Y === null || P === null || D0 === null), reqTxt = 'Shown once the amount, the ' + (mode === 'yield' ? 'yield' : 'price and dividend') + ' and the years are typed.';
    var yld0 = (P !== null && D0 !== null) ? D0 / P : null;
    /* notes that do not need the result */
    setNote('dvAmtNote', A !== null ? 'You start with ' + m2(A) + (mode === 'share' && P !== null ? ', which buys ' + shr(A / P) + ' shares.' : '.') : 'The money you put in on day one.');
    setNote('dvYldNote', g.dvYld !== undefined ? (A !== null ? pf(g.dvYld) + ' of ' + m2(A) + ' is ' + m2(A * g.dvYld / 100) + ' of dividends a year before reinvesting.' : pf(g.dvYld) + ' a year. Type the amount to see the dividends.') : 'The yearly dividend as a percent of the share price. Type 0 for none.');
    setNote('dvPriceNote', g.dvPrice !== undefined ? (A !== null ? 'Your ' + m2(A) + ' buys ' + shr(A / g.dvPrice) + ' shares at ' + m2(g.dvPrice) + '.' : 'Type the amount first.') : 'What one share costs today.');
    setNote('dvDivNote', g.dvDiv !== undefined ? (g.dvPrice !== undefined ? 'That is a yield of ' + pf(g.dvDiv / g.dvPrice * 100) + ' a year.' : 'Type the share price too.') : 'What one share pays in dividends over a whole year, all payments added up.');
    setNote('dvYearsNote', Y !== null ? 'The plan runs ' + plural(Y, 'year') + ', with ' + plural(Y * f, 'dividend payment') + '.' : 'How long you hold the shares, in whole years.');
    setNote('dvFreqNote', 'Dividends are paid ' + f + (f === 1 ? ' time' : ' times') + ' a year.');
    setNote('dvDGNote', g.dvDG !== undefined ? (g.dvDG === 0 ? 'No change: the dividend per share stays the same.' : 'Each year the dividend per share is ' + pf(Math.abs(g.dvDG)) + (g.dvDG > 0 ? ' higher' : ' lower') + ' than the year before.') : 'Optional. How much the dividend per share rises each year. Empty means it stays the same.');
    setNote('dvPGNote', g.dvPG !== undefined ? (g.dvPG === 0 ? 'No change: the share price stays the same.' : 'Each year the share price is ' + pf(Math.abs(g.dvPG)) + (g.dvPG > 0 ? ' higher' : ' lower') + ' than the year before.') : 'Optional. How much the share price rises each year. Empty means it stays the same.');
    var add = g.dvAdd === undefined ? 0 : g.dvAdd;
    setNote('dvAddNote', g.dvAdd !== undefined ? (needMain ? reqTxt : m2(add) + ' ' + FREQ[cfq] + ' adds up to ' + m2(add * cfq * Y) + ' over the plan.') : 'Optional. Money you add on a schedule, such as every month. Empty means you add nothing.');
    setNote('dvAddFNote', g.dvAdd !== undefined ? 'You add ' + m2(add) + ' ' + FREQ[cfq] + '.' : 'Used once you type an amount to add.');
    var tax = g.dvTax === undefined ? 0 : g.dvTax / 100, allow = g.dvAllow === undefined ? 0 : g.dvAllow;
    var goalG = g.dvGoal === undefined ? 0 : g.dvGoal;
    var cutOn = g.dvCutP !== undefined && g.dvCutY !== undefined, cutBad = false;
    if (cutOn && Y !== null && g.dvCutY > Y) { cutBad = true; if (!softOpt) softOpt = { msg: 'The year of the cut must be from 1 to ' + Y + ', the last year of your plan. It is left out for now.', at: 'dvCutY' }; }
    var taxRef = null, srefS = null;
    setNote('dvGoalNote', g.dvGoal !== undefined ? (needMain ? reqTxt : 'A goal of ' + m2(goalG) + ' a month is ' + m2(goalG * 12) + ' a year after tax.') : 'Optional. The monthly dividend income you want, after tax. See when you reach it and what it takes.');
    setNote('dvCutPNote', g.dvCutP !== undefined ? (g.dvCutY === undefined ? 'Type the year of the cut too.' : pf(g.dvCutP) + ' cut in year ' + g.dvCutY + ', then the dividend keeps growing from the lower level.') : 'Optional. Test what happens if the dividend is cut by this percent. Empty means no cut.');
    setNote('dvCutYNote', g.dvCutY !== undefined ? (g.dvCutP === undefined ? 'Type the size of the cut too.' : (cutBad ? 'The year must be within your plan.' : 'The cut starts in year ' + g.dvCutY + ' and stays for every later year.')) : 'Optional. The year the cut starts, from 1 to the last year.');
    var LAB = 'Value after ' + (Y === null ? 'your plan' : plural(Y, 'year'));
    function none(msg, at) {
      $('dvLab').textContent = 'Value after your plan'; $('dvBig').textContent = '—'; $('dvBig').parentNode.classList.remove('cc-long'); $('dvSub').textContent = msg; $('dvBody').style.display = 'none';
      $('dvMLab').textContent = 'Value'; $('dvMVal').textContent = '—'; $('dvTip').textContent = '';
      setNote('dvTaxNote', g.dvTax !== undefined ? reqTxt : 'Optional. The tax rate on your dividends, as a percent. Empty means no tax.');
      setNote('dvAllowNote', g.dvAllow !== undefined ? (g.dvTax === undefined ? 'Type the tax rate too: the tax-free amount only matters when dividends are taxed.' : reqTxt) : 'Optional. Dividends per year that are not taxed. Empty means every dividend is taxed.');
      setNote('dvInflNote', g.dvInfl !== undefined ? reqTxt : 'Optional. How fast prices rise, to see your income in today’s money.');
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; if (A === null) miss.push('the amount'); if (mode === 'yield') { if (D0 === null) miss.push('the dividend yield'); } else { if (P === null) miss.push('the share price'); if (D0 === null) miss.push('the dividend per share'); } if (Y === null) miss.push('the years');
    if (miss.length) { none('Type ' + miss.join(', ') + '.', null); return; }
    var dg = (g.dvDG === undefined ? 0 : g.dvDG) / 100, pg = (g.dvPG === undefined ? 0 : g.dvPG) / 100, infl = g.dvInfl === undefined ? 0 : g.dvInfl / 100;
    var p = { A: A, P: P, D0: D0, f: f, dg: dg, pg: pg, cA: add, cf: cfq, tax: tax, allow: allow, Y: Y, drip: true, cutP: 0, cutY: 0 };
    var S1 = E.sim(p), S0 = E.sim(function (o) { o.drip = false; return o; }(Object.assign({}, p)));
    var S = drip ? S1 : S0;
    if (!isFinite(S1.value) || !isFinite(S0.value) || S1.value >= 1e15 || S0.value >= 1e15 || S1.paid >= 1e15) { none('The result is above ' + cpk('1,000') + ' trillion. Lower the amounts, the growth or the years.', null); return; }
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    var yl = S.yrs[Y - 1], inc = yl.net, y1 = S.yrs[0];
    var big = m2(S.value);
    $('dvLab').textContent = LAB; $('dvBig').textContent = big; $('dvBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('dvSub').textContent = 'You pay in ' + m2(S.paid) + '. Dividends in the last year: ' + m2(inc) + ' (' + m2(inc / 12) + ' a month).' + (drip ? '' : ' Includes ' + m2(S.cash) + ' of dividends taken as cash.');
    $('dvBody').style.display = ''; $('dvMLab').textContent = LAB;
    var av = Math.abs(S.value); $('dvMVal').textContent = av >= 1e9 ? cpk(av >= 1e12 ? Math.round(av / 1e11) / 10 + 'T' : Math.round(av / 1e8) / 10 + 'B') : (av >= 1e6 ? cpk(Math.round(av / 1e5) / 10 + 'M') : (av >= 1e5 ? cpk(grp(Math.round(av), 0)) : big));
    var diff = S1.value - S0.value;
    $('dvTip').textContent = diff > 0.005 ? 'Reinvesting your dividends would add ' + m2(diff) + ' to your total value' + (S0.value > 0 ? ' (' + pf(diff / S0.value * 100) + ' more than taking the cash).' : '.') : (diff < -0.005 ? 'Taking the dividends as cash leaves you ' + m2(-diff) + ' more than reinvesting, because the share price falls.' : 'Reinvesting makes no difference to your total value here.');
    setNote('dvTaxNote', g.dvTax !== undefined ? 'You pay ' + m2(S.totT) + ' in tax on dividends over the plan.' : 'Optional. The tax rate on your dividends, as a percent. Empty means no tax.');
    setNote('dvAllowNote', g.dvAllow !== undefined ? (g.dvTax === undefined ? 'Type the tax rate too: the tax-free amount only matters when dividends are taxed.' : 'The first ' + m2(allow) + ' of dividends each year are not taxed.') : 'Optional. Dividends per year that are not taxed. Empty means every dividend is taxed.');
    setNote('dvInflNote', g.dvInfl !== undefined ? 'At ' + pf(g.dvInfl) + ' a year, the last year’s income of ' + m2(inc / 12) + ' a month is worth ' + m2(inc / 12 / Math.pow(1 + infl, Y)) + ' a month in today’s money.' : 'Optional. How fast prices rise, to see your income in today’s money.');
    void taxRef; void srefS;
    /* goal */
    var hit = goalG > 0 ? E.firstYear(S, goalG) : 0;
    /* cut test */
    var C = null, C1 = null;
    if (cutOn && !cutBad) { var pc2 = Object.assign({}, p, { drip: drip, cutP: g.dvCutP / 100, cutY: g.dvCutY }); C = E.sim(pc2); }
    void C1;
    draw(S, C, goalG, hit, Y, drip);
    setNote('dvChartKey', 'The bars show what you have each year, split into the money you paid in, the dividends you received and price growth. The line below shows the dividends you receive each year' + (goalG > 0 ? ', the dashed line is your goal' + (hit ? ' and the dot is the first year you reach it' : '') : '') + (C ? ', and the red dashed line is the same with the dividend cut' : '') + '.');
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c2) { nrows.push([a, b]); ncls.push(c2 || ''); }
    row('Amount you invest', m2(A));
    if (add > 0) { row('Money you add', m2(S.paid - A)); row('Total paid in', m2(S.paid)); }
    if (mode === 'share') { row('Shares you buy at the start', shr(A / P)); row('Shares after ' + plural(Y, 'year'), shr(S.shares)); }
    row('Dividend yield at the start', pf(yld0 * 100));
    row('Dividends in year 1', m2(y1.net));
    if (Y > 1) row('Dividends in year ' + Y, m2(inc), 'prv-sum');
    row('Dividends a month in year ' + Y, m2(inc / 12));
    if (infl > 0 || g.dvInfl !== undefined) row('Dividends a month in year ' + Y + ', in today’s money', m2(inc / 12 / Math.pow(1 + infl, Y)));
    row('Total dividends received', m2(S.totN));
    if (tax > 0) row('Tax paid on dividends', m2(S.totT));
    row('Value after ' + plural(Y, 'year'), m2(S.value), 'prv-sum');
    row('Gain', m2(S.value - S.paid));
    if (S.paid > 0) row('Growth on the money you paid in', pf((S.value / S.paid - 1) * 100));
    if (S.paid > 0 && add === 0) row('Average yearly growth', pf((Math.pow(S.value / S.paid, 1 / Y) - 1) * 100));
    var yoc = function (r) { return r.paid > 0 ? r.gross / r.paid : 0; };
    row('Yield on cost in year ' + Y, pf(yoc(yl) * 100));
    if (yld0 > 0) { var dbl = 0, k; for (k = 0; k < Y; k++) if (yoc(S.yrs[k]) >= 2 * yld0 * (1 - 1e-9)) { dbl = k + 1; break; } row('Yield on cost first reaches twice the starting yield', dbl ? 'Year ' + dbl : 'Not within ' + plural(Y, 'year')); }
    tbl('dvNumT', ['Item', 'Amount'], nrows, ncls);
    setNote('dvNumKey', 'Dividends are shown after tax when you type a tax rate. Yield on cost is the dividends you received in the year, before tax, divided by the money you have paid in. ' + (drip ? 'Reinvested dividends are not counted as money you paid in.' : 'The value counts the dividends you took as cash, with no interest on them.'));
    /* reinvest vs cash */
    var drows = [], dcls = [];
    function drow(a, b, c2, cl) { drows.push([a, b, c2]); dcls.push(cl || ''); }
    drow('Value of your shares', m2(S1.value - S1.cash), m2(S0.value - S0.cash));
    drow('Cash from dividends', m2(S1.cash), m2(S0.cash));
    drow('Total value', m2(S1.value), m2(S0.value), 'prv-sum');
    drow('Dividends in year ' + Y, m2(S1.yrs[Y - 1].net), m2(S0.yrs[Y - 1].net));
    drow('Total dividends received', m2(S1.totN), m2(S0.totN));
    if (mode === 'share') drow('Shares after ' + plural(Y, 'year'), shr(S1.shares), shr(S0.shares));
    if (tax > 0) drow('Tax paid on dividends', m2(S1.totT), m2(S0.totT));
    drow('What reinvesting adds to the total value', m2(diff), '—');
    tbl('dvDvcT', ['Item', 'Reinvest', 'Take the cash'], drows, dcls);
    setNote('dvDvcKey', 'Reinvesting buys more shares with every payment, so the next payment is larger. Taking the cash keeps the shares you started with and adds up the dividends, with no interest on them.');
    /* goal */
    show('dvGoalWrap', goalG > 0);
    if (goalG > 0) {
      var na = E.needAmount(Object.assign({}, p, { drip: drip }), goalG), ns = E.needSave(Object.assign({}, p, { drip: drip }), goalG), grows = [], gcl = [];
      grows.push(['Your goal a month, after tax', m2(goalG)]); gcl.push('');
      grows.push(['Your goal a year', m2(goalG * 12)]); gcl.push('');
      grows.push(['Your dividends a month in year ' + Y, m2(inc / 12)]); gcl.push('');
      grows.push(['First year your dividends reach the goal', hit ? 'Year ' + hit : 'Not within ' + plural(Y, 'year')]); gcl.push('prv-sum');
      grows.push(['Starting amount that reaches it by year ' + Y, na === null ? 'Out of reach' : (na === 0 ? 'Nothing: your savings alone reach it' : m2(Math.ceil(na - 1e-9)))]); gcl.push('');
      grows.push(['Monthly saving that reaches it instead', ns === null ? 'Out of reach' : (ns === 0 ? 'Nothing: your starting amount alone reaches it' : m2(Math.ceil(ns - 1e-9)))]); gcl.push('');
      tbl('dvGoalT', ['Item', 'Amount'], grows, gcl);
      setNote('dvGoalKey', 'Both amounts are the smallest that reach the goal in year ' + Y + ', keeping your other numbers. The saving is a monthly amount that replaces the one you typed. They are rounded up to a whole ' + (st.dec === 0 ? 'unit' : 'unit of the currency') + '.');
    }
    /* cut test */
    show('dvCutWrap', !!C);
    if (C) {
      var N = g.dvCutY, crows = [], ccl = [], bl = S;
      crows.push(['Dividends in year ' + N + ', the year of the cut', m2(bl.yrs[N - 1].net), m2(C.yrs[N - 1].net)]); ccl.push('');
      crows.push(['Dividends in year ' + Y, m2(bl.yrs[Y - 1].net), m2(C.yrs[Y - 1].net)]); ccl.push('');
      crows.push(['Total dividends received', m2(bl.totN), m2(C.totN)]); ccl.push('');
      crows.push(['Value after ' + plural(Y, 'year'), m2(bl.value), m2(C.value)]); ccl.push('');
      crows.push(['Dividends lost because of the cut', '—', m2(bl.totN - C.totN)]); ccl.push('prv-sum');
      var back = '—';
      if (N === 1) back = 'Not defined for a cut in year 1'; else { var lvl = bl.yrs[N - 2].net, bk = 0, q; for (q = N - 1; q < Y; q++) if (C.yrs[q].net >= lvl - 1e-9) { bk = q + 1; break; } back = bk ? 'Year ' + bk : 'Not within ' + plural(Y, 'year'); }
      crows.push(['First year dividends are back to the year before the cut', '—', back]); ccl.push('');
      tbl('dvCutT', ['Item', 'Without the cut', 'With the cut'], crows, ccl);
      setNote('dvCutKey', 'The dividend per share falls by ' + pf(g.dvCutP) + ' in year ' + N + ' and then keeps growing from the lower level. Dividends are compared with the year before the cut. This is a test, not a forecast.');
    }
    /* year by year */
    var srows = [], k2, r2, head = mode === 'share' ? ['Year', 'Dividends', 'Yield on cost', 'Paid in', 'Shares', 'Value'] : ['Year', 'Dividends', 'Yield on cost', 'Paid in', 'Value'];
    for (k2 = 0; k2 < Y; k2++) { r2 = S.yrs[k2]; srows.push(mode === 'share' ? ['Year ' + (k2 + 1), m2(r2.net), pf(yoc(r2) * 100), m2(r2.paid), shr(r2.shares), m2(r2.value)] : ['Year ' + (k2 + 1), m2(r2.net), pf(yoc(r2) * 100), m2(r2.paid), m2(r2.value)]); }
    tbl('dvSchT', head, srows, null);
    setNote('dvSchKey', 'Each row is the end of that year. The value counts the dividends you took as cash when you do not reinvest.');
    $('dvCopyTxt').textContent = 'Dividends: ' + m2(A) + ' at ' + pf(yld0 * 100) + ' for ' + plural(Y, 'year') + (drip ? ', reinvested' : ', taken as cash') + ' is worth ' + m2(S.value) + '. Dividends in the last year: ' + m2(inc) + ' (' + m2(inc / 12) + ' a month). Estimate from calcthis.co/dividend-calculator/';
    var how = [];
    how.push(mode === 'yield' ? 'Each payment = what you hold × yield ÷ ' + f + ' = ' + m2(A) + ' × ' + pf(D0 * 100) + ' ÷ ' + f + ' = ' + m2(A * D0 / f) + ' at the start.' : 'Each payment = shares × yearly dividend per share ÷ ' + f + ' = ' + shr(A / P) + ' × ' + m2(D0) + ' ÷ ' + f + ' = ' + m2(A / P * D0 / f) + ' at the start.');
    how.push(drip ? 'Each payment' + (tax > 0 ? ', after tax,' : '') + ' buys more shares at that year’s price, so the next payment is larger. Total dividends received: ' + m2(S.totN) + '.' : 'Each payment' + (tax > 0 ? ', after tax,' : '') + ' is kept as cash and the share count stays the same. Total dividends received: ' + m2(S.totN) + '.');
    how.push('Once a year the dividend per share changes by ' + pf((g.dvDG || 0)) + ' and the share price by ' + pf((g.dvPG || 0)) + (add > 0 ? '. You add ' + m2(add) + ' ' + FREQ[cfq] + ', which buys shares at that year’s price' : '') + '.');
    how.push('Value after ' + plural(Y, 'year') + ' = shares × share price' + (drip ? '' : ' + cash') + ' = ' + m2(S.value) + '.');
    $('dvHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#dvBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('dvAmt').closest('.card').addEventListener('input', render);
  ['dvFreq', 'dvAddF'].forEach(function (id) { $(id).addEventListener('change', render); });
  ['dvMode', 'dvDrip'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['dvAmt', 'dvYld', 'dvPrice', 'dvDiv', 'dvYears', 'dvDG', 'dvPG', 'dvAdd', 'dvTax', 'dvAllow', 'dvGoal', 'dvCutP', 'dvCutY', 'dvInfl'];
  $('dvEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dvMode', 'yield'); setSeg('dvDrip', 'on'); pickFirst('dvFreq', '4'); pickFirst('dvAddF', '12');
    $('dvAmt').value = '10,000'; $('dvYld').value = '4'; $('dvYears').value = '20'; $('dvDG').value = '5'; $('dvPG').value = '3'; render();
  });
  $('dvClear').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dvMode', 'yield'); setSeg('dvDrip', 'on'); pickFirst('dvFreq', '4'); pickFirst('dvAddF', '12'); render();
  });
  $('dvAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('dvAdvBtn').classList.toggle('open', st.adv); $('dvAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['dvAdd', 'dvTax', 'dvAllow', 'dvGoal', 'dvCutP', 'dvCutY', 'dvInfl'].forEach(function (id) { $(id).value = ''; }); pickFirst('dvAddF', '12'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('dvCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('dvCur'));
    $('dvCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('dvCur').addEventListener('change', function () { st.cur = $('dvCur').value || 'USD'; st.dec = decOf(st.cur); $('dvCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* DIVIDEND:END */
