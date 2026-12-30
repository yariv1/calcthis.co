/* AFFORD:BEGIN */
/* =========================================================
   Home affordability calculator (/home-affordability-calculator/). Competitors opened live (2026-12-30): calculator.net (income and fixed-budget tools, 28/36, FHA 31/43, VA 41, custom DTI, tax, HOA, insurance),
   NerdWallet (income, debts, recurring expenses, down payment, rate, term, bands), Omnicalculator (maximum payment, term, rate -> loan), Zillow (income, debts, down payment, advanced tax / insurance / HOA, price by salary table).
   Sources read: Fannie Mae Selling Guide B3-6-02 (manual underwriting 36% up to 45%, automated 50%), CFPB (DTI = monthly debts / gross monthly income; PMI on a conventional loan under 20% down),
   VA home loan page (a VA guaranty usually allows no down payment). NOT read: FHA 31 / 43 and VA 41 (competitor pages only), PMI rates (typed, 0.5% a year assumed).
   Model: housing payment cap H = min(front ratio x income / 12, back ratio x income / 12 - debts) or the typed budget. Monthly(P) = P&I on (P - down) + PMI or FHA premium + P x tax% / 12 + insurance / 12 + HOA.
   Price = the largest whole price with Monthly(P) <= H, found by bisection; a cash limit can lower it. PMI (conventional, loan above 80% of the price) = yearly rate x loan / 12.
   ========================================================= */
/* AFFORD-ENGINE:START */
CalcThis.afEngine = (function () {
  var CLL = 832750;
  var RULES = {
    conv45: { f: null, b: 45, type: 'conv', txt: '45% of income' },
    du50: { f: null, b: 50, type: 'conv', txt: '50% of income' },
    fha: { f: 31, b: 43, type: 'fha', txt: '31% housing, 43% total' },
    va: { f: null, b: 41, type: 'va', txt: '41% of income' },
    own: { f: null, b: null, type: 'conv', txt: 'your ratios' }
  };
  function pmt(L, r, n) { if (L <= 0) return 0; return r === 0 ? L / n : L * r / (1 - Math.pow(1 + r, -n)); }
  function dOf(P, dn) { var D = dn.t === 'usd' ? dn.v : P * dn.v / 100; return Math.min(D, P); }
  function monthly(P, o) {
    var D = dOf(P, o.down), base = P - D, n = Math.round(o.years * 12), pi = pmt(base, o.rate / 1200, n);
    var pmiOn = o.type === 'conv' && base > 0.8 * P + 1e-9;
    var mi = pmiOn ? o.pmi / 100 * base / 12 : (o.type === 'fha' && o.mip > 0 ? o.mip / 100 * base / 12 : 0);
    var tax = P * o.tax / 100 / 12, hom = o.ins / 12;
    return { P: P, D: D, base: base, pi: pi, pmiOn: pmiOn, mi: mi, tax: tax, hom: hom, hoa: o.hoa, total: pi + mi + tax + hom + o.hoa };
  }
  function maxPrice(H, o) {
    if (!(H > 0)) return null;
    if (monthly(0, o).total > H) return null;
    var lo = 0, hi = 1000, k;
    while (monthly(hi, o).total <= H) { lo = hi; hi *= 2; if (hi > 1e13) return 1e13; }
    for (k = 0; k < 200; k++) { var mid = (lo + hi) / 2; if (monthly(mid, o).total <= H) lo = mid; else hi = mid; }
    var c = Math.floor(lo); while (monthly(c + 1, o).total <= H + 1e-9) c++;
    return c < 1 ? null : c;
  }
  function cashCap(cash, o, closePct) {
    var c = closePct / 100;
    if (o.down.t === 'usd') { if (cash < o.down.v) return { err: true }; return { P: c > 0 ? Math.floor((cash - o.down.v) / c) : Infinity }; }
    var d = o.down.v / 100 + c; return { P: d > 0 ? Math.floor(cash / d) : Infinity };
  }
  function caps(G, debts, f, b) {
    var Hf = f === null ? Infinity : f / 100 * G, Hb = b === null ? Infinity : b / 100 * G - debts;
    var H = Math.min(Hf, Hb);
    return { H: H, Hf: Hf, Hb: Hb, bind: H === Infinity ? null : (Hf <= Hb ? 'front' : 'back') };
  }
  function scen(H, o, closePct, cashP) {
    var P = maxPrice(H, o), bind = null, zero = false;
    if (P === null) { P = 0; zero = true; bind = 'none'; }
    else if (cashP !== undefined && cashP < P) { P = cashP; bind = 'cash'; if (P < 1) { P = 0; zero = true; } }
    var m = monthly(P, o);
    return { H: H, P: P, m: m, cash: m.D + P * closePct / 100, bind: bind, zero: zero };
  }
  return { CLL: CLL, RULES: RULES, pmt: pmt, monthly: monthly, maxPrice: maxPrice, cashCap: cashCap, caps: caps, scen: scen };
})();
/* AFFORD-ENGINE:END */

CalcThis.initAfCalc = function () {
  var E = CalcThis.afEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('afRate')) return;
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
  var H = $('afHint');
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
  var RN = { conv45: 'Conventional: up to 45% of income', du50: 'Conventional, automated approval: up to 50%', fha: 'FHA: 31% housing and 43% total', va: 'VA: 41% of income', own: 'My own ratios' };
  var TYPEN = { conv: 'conventional', fha: 'FHA', va: 'VA' };

  /* ---------- pictures ---------- */
  function drawCurve(pts, lines, dots, Pmax, ymax) {
    var W = 340, Ht = 250, L = 46, Rr = 14, Tp = 14, B = 52, pw = W - L - Rr, ph = Ht - Tp - B;
    function X(p) { return L + p / Pmax * pw; }
    function Y(v) { return Tp + (ymax - v) / ymax * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Share of your income that goes to debts at each home price" class="af-svg">';
    [0, ymax].forEach(function (b) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + Math.round(b) + '%</text>'; });
    lines.forEach(function (ln) { s += '<line class="af-ref" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(ln.v).toFixed(1) + '" y2="' + Y(ln.v).toFixed(1) + '" stroke="' + ln.c + '" stroke-width="1.5" stroke-dasharray="4 3"/><text x="' + (W - Rr - 2) + '" y="' + (Y(ln.v) - 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="' + ln.c + '">' + ln.t + '</text>'; });
    s += '<polyline class="af-curve" fill="none" stroke="#37503F" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(Math.min(p[1], ymax)).toFixed(1); }).join(' ') + '"/>';
    dots.forEach(function (d) { s += '<circle class="af-dot" cx="' + X(d[0]).toFixed(1) + '" cy="' + Y(Math.min(d[1], ymax)).toFixed(1) + '" r="6" fill="' + d[2] + '" stroke="#fff" stroke-width="1.5"/>'; });
    [0, 1].forEach(function (j) { s += '<text x="' + (j ? W - Rr : L) + '" y="' + (Ht - 30) + '" text-anchor="' + (j ? 'end' : 'start') + '" font-size="13" fill="#6B5F52">' + shortM(j ? Pmax : 0) + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Home price</text></svg>';
    $('afChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Debts as a share of income, including the home</span>' + dots.map(function (d) { return '<span><b class="prv-sw" style="background:' + d[2] + '"></b>' + d[3] + '</span>'; }).join('') + '</div>';
  }
  function drawBar(seg, lim) {
    var W = 340, Ht = 78, L = 6, Rr = 6, pw = W - L - Rr, y0 = 30, bh = 26;
    function X(p) { return L + Math.min(p, 100) / 100 * pw; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="How your monthly income is split" class="af-svg">', acc = 0;
    seg.forEach(function (g) { var w = Math.max(0, Math.min(g.v, 100 - acc)); if (w <= 0) return; s += '<rect class="af-seg" data-k="' + g.k + '" x="' + X(acc).toFixed(1) + '" y="' + y0 + '" width="' + (w / 100 * pw).toFixed(1) + '" height="' + bh + '" fill="' + g.c + '"/>'; acc += w; });
    lim.forEach(function (l, j) { s += '<line class="af-lim" x1="' + X(l).toFixed(1) + '" x2="' + X(l).toFixed(1) + '" y1="' + (j ? y0 : y0 - 6) + '" y2="' + (y0 + bh + (j ? 6 : 0)) + '" stroke="#2B2420" stroke-width="2"/><text x="' + X(l).toFixed(1) + '" y="' + (j ? y0 + bh + 20 : y0 - 10) + '" text-anchor="middle" font-size="13" fill="#2B2420">' + l + '%</text>'; });
    $('afBar').innerHTML = s + '</svg><div class="prv-bar-k">' + seg.map(function (g) { return '<span><b class="prv-sw" style="background:' + g.c + '"></b>' + esc(g.t) + '</span>'; }).join('') + '</div>';
  }

  function render() {
    var mode = segVal('afMode') || 'inc', DU = segVal('afDU') || 'pct', rule = $('afRule').value || 'conv45', RL = E.RULES[rule];
    show('afOwnW', rule === 'own'); show('afAdv', st.adv);
    $('afDownUnit').textContent = DU === 'pct' ? '%' : '$'; $('afDown').setAttribute('placeholder', DU === 'pct' ? 'e.g. 20' : 'e.g. 60,000');
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      afInc: { name: 'The yearly income', ex: '100000', pos: true },
      afDebt: { name: 'The monthly debts', ex: '500' },
      afBud: { name: 'The monthly payment', ex: '2500', pos: true },
      afDown: DU === 'pct' ? { name: 'The down payment', ex: '20', pc: true, max: 100, maxText: 'no more than 100%' } : { name: 'The down payment', ex: '60000' },
      afRate: { name: 'The interest rate', ex: '6.5', pc: true, max: 100, maxText: 'no more than 100%' },
      afTerm: { name: 'The loan term', ex: '30', pos: true, max: 50, maxText: 'no more than 50 years' },
      afTax: { name: 'The property tax', ex: '1', pc: true, max: 20, maxText: 'no more than 20% of the price' },
      afIns: { name: 'The home insurance', ex: '1500' },
      afHoa: { name: 'The HOA fee', ex: '100' },
      afClose: { name: 'The closing costs', ex: '3', pc: true, max: 50, maxText: 'no more than 50%' },
      afPmi: { name: 'The PMI rate', ex: '0.5', pc: true, max: 10, maxText: 'no more than 10% a year' },
      afMip: { name: 'The FHA premium', ex: '0.55', pc: true, max: 5, maxText: 'no more than 5% a year' },
      afFront: { name: 'The housing ratio', ex: '28', pc: true, pos: true, max: 100, maxText: 'no more than 100%' },
      afBack: { name: 'The total debt ratio', ex: '43', pc: true, pos: true, max: 100, maxText: 'no more than 100%' },
      afOth: { name: 'The other monthly costs', ex: '800' },
      afTake: { name: 'The take-home pay', ex: '6000', pos: true },
      afCash: { name: 'The cash you have', ex: '80000', pos: true }
    };
    var REQ = mode === 'inc' ? { afInc: 1, afDown: 1, afRate: 1, afTerm: 1 } : { afBud: 1, afDown: 1, afRate: 1, afTerm: 1 };
    var REL = { afFront: rule === 'own', afBack: rule === 'own' };
    Object.keys(spec).forEach(function (id) {
      if (REL[id] === false) return;
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var inc = g.afInc, G = inc !== undefined ? inc / 12 : 0, debts = g.afDebt === undefined ? 0 : g.afDebt;
    /* notes that need no result */
    setNote('afModeNote', mode === 'inc' ? 'Type your income and debts: the price comes from what lenders and the 28/36 rule allow.' : 'Type the monthly payment you want to pay: the price comes from that.');
    setNote('afIncNote', inc !== undefined ? 'That is ' + mw(G) + ' a month before tax.' : (mode === 'inc' ? 'Everyone buying, before tax. Add partners and other income that lenders count.' : 'Optional here. Type your income to see the lender limits as well.'));
    setNote('afDebtNote', g.afDebt !== undefined ? (inc !== undefined ? mw(debts) + ' a month is ' + ps(debts / G * 100) + ' of your income before any housing cost.' : mw(debts) + ' a month. It counts once you type your income.') : 'Car loans, student loans, card minimums and other loan payments a month. Empty means none.');
    setNote('afBudNote', g.afBud !== undefined ? 'Housing payment of up to ' + mw(g.afBud) + ' a month, with tax, insurance and HOA inside it.' : (mode === 'bud' ? 'The most you want to pay each month for the home, tax and insurance included. Take maintenance and repairs off this number first.' : 'Optional. A monthly payment you want to stay under: it adds a third answer.'));
    setNote('afDownNote', g.afDown !== undefined ? (DU === 'pct' ? ps(g.afDown) + ' of the price goes to the down payment.' : mw(g.afDown) + ' goes to the down payment, whatever the price.') : 'The part of the price you pay up front. Pick % or $ above.');
    setNote('afRateNote', g.afRate !== undefined ? ps(g.afRate) + ' a year.' : 'The yearly interest rate you expect on the loan.');
    setNote('afTermNote', g.afTerm !== undefined ? 'The loan lasts ' + grp(Math.round(g.afTerm * 12), 0) + ' monthly payments.' : 'The length of the loan in years.');
    setNote('afTaxNote', g.afTax !== undefined ? ps(g.afTax) + ' of the price a year' + (g.afTax > 0 ? ': a ' + mw(100000) + ' home pays ' + mw(100000 * g.afTax / 100) + '.' : '.') : 'Optional. Yearly property tax as a % of the price. Empty means none is added. Use the US median or see the property tax calculator.');
    setNote('afInsNote', g.afIns !== undefined ? mw(g.afIns) + ' a year is ' + m2(g.afIns / 12) + ' a month.' : 'Optional. Yearly home insurance. Empty means none is added.');
    setNote('afHoaNote', g.afHoa !== undefined ? mw(g.afHoa) + ' a month, added to the housing payment.' : 'Optional. HOA or co-op fee a month. Empty means none.');
    setNote('afRuleNote', rule === 'own' ? 'Type the share of income your lender allows: the housing share, the total debt share, or both.' : (RL.f !== null ? 'Lenders allow housing up to ' + ps(RL.f) + ' and all debts up to ' + ps(RL.b) + ' of your income.' : 'Lenders allow all debts, housing included, up to ' + ps(RL.b) + ' of your income.') + (rule === 'fha' ? ' The 31 and 43 come from the competitor calculators we checked, not from HUD.' : (rule === 'va' ? ' The 41 comes from the competitor calculators we checked, not from VA.' : (rule === 'conv45' ? ' Fannie Mae allows 36%, and up to 45% with good credit and savings.' : ' Fannie Mae allows 50% for loans approved by its automated system.'))));
    setNote('afFrontNote', g.afFront !== undefined ? 'Housing costs up to ' + ps(g.afFront) + ' of income.' : 'Optional. The most housing may cost, as a % of income. Empty means no limit on housing alone.');
    setNote('afBackNote', g.afBack !== undefined ? 'All debts up to ' + ps(g.afBack) + ' of income.' : 'Optional. The most all debts together may cost, as a % of income. Empty means no limit on total debts.');
    setNote('afCloseNote', g.afClose !== undefined ? ps(g.afClose) + ' of the price is paid at closing on top of the down payment.' : 'Optional. Fees paid at closing, often 2% to 5% of the price. Empty means none. They count in the cash you need.');
    setNote('afPmiNote', RL.type === 'conv' ? (g.afPmi !== undefined ? ps(g.afPmi) + ' of the loan a year, paid monthly while the loan is above 80% of the price.' : 'Optional. Yearly PMI as a % of the loan. Empty uses 0.5%, an assumption: your quote depends on your credit.') : 'PMI is for conventional loans only. Pick a conventional limit above to use it.');
    setNote('afMipNote', RL.type === 'fha' ? (g.afMip !== undefined ? ps(g.afMip) + ' of the loan a year, paid monthly.' : 'Optional. The FHA yearly premium as a % of the loan. Empty means none.') : 'The FHA premium is for FHA loans only. Pick the FHA limit above to use it.');
    setNote('afOthNote', g.afOth !== undefined ? mw(g.afOth) + ' a month is shown in the picture but is not a debt for the lender.' : 'Optional. Childcare, subscriptions and other costs that are not debts. They appear in the picture, not in the lender ratios.');
    setNote('afTakeNote', g.afTake !== undefined ? 'Your housing payment is compared with ' + mw(g.afTake) + ' a month after tax.' : 'Optional. Your pay after tax a month (see the paycheck calculator) to see housing as a share of it.');
    setNote('afCashNote', g.afCash !== undefined ? 'Down payment and closing costs together may not be more than ' + mw(g.afCash) + '.' : 'Optional. All the cash you can bring. The price stops where the down payment plus closing costs use it up.');
    var LAB = 'Home price you can afford';
    function none(msg, at) {
      $('afLab').textContent = LAB; $('afBig').textContent = '—'; $('afBig').parentNode.classList.remove('cc-long'); $('afSub').textContent = msg; $('afBody').style.display = 'none';
      $('afMLab').textContent = LAB; $('afMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; Object.keys(REQ).forEach(function (id) { if (g[id] === undefined) miss.push({ afInc: 'your income', afBud: 'the monthly payment', afDown: 'the down payment', afRate: 'the interest rate', afTerm: 'the loan term' }[id]); });
    if (miss.length) { none('Type ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.', null); return; }
    var ownMsg = rule === 'own' && g.afFront === undefined && g.afBack === undefined && inc !== undefined ? 'Type a housing ratio or a total debt ratio to see the lender limit: it is left out for now.' : null;
    var close = g.afClose === undefined ? 0 : g.afClose;
    var o = { down: { t: DU, v: g.afDown }, rate: g.afRate, years: g.afTerm, tax: g.afTax === undefined ? 0 : g.afTax, ins: g.afIns === undefined ? 0 : g.afIns, hoa: g.afHoa === undefined ? 0 : g.afHoa, type: RL.type, pmi: g.afPmi === undefined ? 0.5 : g.afPmi, mip: g.afMip === undefined ? 0 : g.afMip };
    var cashP, cashMsg = null;
    if (g.afCash !== undefined) { var cc = E.cashCap(g.afCash, o, close); if (cc.err) cashMsg = 'Your cash is less than the down payment, so it is left out for now.'; else cashP = cc.P; }
    var S = [];
    function add(key, name, H, bindOv, caps) {
      var s = E.scen(H, o, close, cashP);
      s.key = key; s.name = name; s.caps = caps || null; s.bind = s.bind || bindOv;
      s.front = G > 0 ? s.m.total / G * 100 : null; s.back = G > 0 ? (s.m.total + debts) / G * 100 : null;
      S.push(s);
    }
    var cm = null, ld = null;
    if (inc !== undefined) {
      cm = E.caps(G, debts, 28, 36);
      add('comf', 'Comfortable: 28% and 36%', cm.H, cm.bind, cm);
      var lf = rule === 'own' ? (g.afFront === undefined ? null : g.afFront) : RL.f, lb = rule === 'own' ? (g.afBack === undefined ? null : g.afBack) : RL.b;
      if (lf !== null || lb !== null) { ld = E.caps(G, debts, lf, lb); add('lend', 'Lender limit: ' + RL.txt, ld.H, ld.bind, ld); }
    }
    if (g.afBud !== undefined) add('bud', 'Your monthly budget', g.afBud, 'budget', null);
    var head = null;
    S.forEach(function (s) { if (!head && s.key === (mode === 'inc' ? 'comf' : 'bud')) head = s; });
    if (!head) { none('Type the monthly payment you want.', 'afBud'); return; }
    var why = null;
    if (head.zero) { why = head.bind === 'cash' ? 'Your cash does not cover the down payment and the closing costs of even a ' + mw(1) + ' home.' : (mode === 'inc' ? (debts >= 0.36 * G ? 'Your debts of ' + mw(debts) + ' a month already use up ' + ps(debts / G * 100) + ' of your income, so the 28/36 rule leaves nothing for housing.' : 'The 28/36 rule leaves no room for a payment after your debts, insurance and HOA.') : 'HOA and insurance alone use up the whole monthly payment.'); }
    if (!isFinite(head.P) || head.P >= 1e13 || head.P > 1e15) { none('The result is above ' + cpk('1,000') + ' billion. Lower the amounts.', null); return; }
    setHint(cashMsg || (softOpt ? softOpt.msg : '') || ownMsg || '', cashMsg ? 'afCash' : (softOpt ? softOpt.at : (ownMsg ? 'afBack' : null)));
    var big = mw(head.P);
    $('afLab').textContent = LAB; $('afBig').textContent = big; $('afBig').parentNode.classList.toggle('cc-long', big.length > 14);
    var lend = null; S.forEach(function (s) { if (s.key === 'lend') lend = s; });
    var BN = { front: 'the housing ratio', back: 'the total debt ratio', cash: 'your cash', budget: 'your monthly payment', none: 'nothing fits' };
    var sub = why || 'A housing payment of ' + mw(head.H) + ' a month' + (head.key === 'comf' ? ' (the 28/36 rule)' : '') + (head.bind === 'cash' ? ', limited by your cash' : '') + (lend && mode === 'inc' ? '. A lender may allow up to ' + mw(lend.P) : '');
    $('afSub').textContent = sub; $('afBody').style.display = ''; $('afMLab').textContent = LAB; $('afMVal').textContent = head.P >= 1e9 ? shortM(head.P) : big;
    var tip = 'A ' + mw(head.P) + ' home with ' + (DU === 'pct' ? ps(g.afDown) + ' down' : mw(g.afDown) + ' down') + ' costs ' + m2(head.m.total) + ' a month' + (head.bind ? ' and the limit that binds is ' + BN[head.bind] : '') + '. You bring ' + mw(head.cash) + ' in cash' + (close > 0 ? ', closing costs included' : '') + '.';
    if (G > 0) tip += ' Your total debt share is ' + ps(head.back) + ': ' + (head.back <= 36.0001 ? 'at or under the 36% most lenders like to see.' : (head.back <= 45.0001 ? 'above 36%, which lenders allow only with strong credit and savings, up to 45%.' : 'above 45%, which only automated approvals reach, at up to 50%.')) + '';
    if (head.bind === 'cash') tip += ' The payment would allow ' + mw(E.maxPrice(head.H, o)) + ', so cash is what stops you.';
    $('afTip').textContent = why || tip;
    /* three answers table */
    var arows = [], acls = [];
    S.forEach(function (s) { arows.push([s.name, mw(s.P), m2(s.m.total), s.back === null ? '—' : ps(s.back), mw(s.cash)]); acls.push(s === head ? 'prv-sum' : ''); });
    tbl('afAnsT', ['Answer', 'Home price', 'Monthly payment', 'Total debt share', 'Cash needed'], arows, acls);
    var bindTxt = []; S.forEach(function (s) { if (s.bind) bindTxt.push(s.name.split(':')[0] + ': ' + BN[s.bind]); });
    setNote('afAnsKey', 'Each row is the largest price that stays inside that limit. ' + (bindTxt.length ? 'What stops each one: ' + bindTxt.join('; ') + '. ' : '') + (S.length === 1 && mode === 'inc' ? 'Add a monthly payment you want under Go advanced or in the box above to see a third answer. ' : '') + 'The total debt share is your housing payment plus your other debts as a share of income.');
    /* picture: the split of income */
    show('afBarWrap', G > 0);
    if (G > 0) {
      var hs = head.m.total / G * 100, ds = debts / G * 100, os = g.afOth === undefined ? 0 : g.afOth / G * 100, left = Math.max(0, 100 - hs - ds - os);
      drawBar([{ k: 'house', t: 'Housing ' + ps(hs), v: hs, c: '#37503F' }, { k: 'debt', t: 'Other debts ' + ps(ds), v: ds, c: '#B5761F' }].concat(os > 0 ? [{ k: 'oth', t: 'Other costs ' + ps(os), v: os, c: '#D4AC6C' }] : []).concat([{ k: 'left', t: 'Left over ' + ps(left), v: left, c: '#E5DCCB' }]), [28, 36]);
      setNote('afBarKey', 'Your income before tax, month by month, at the ' + mw(head.P) + ' price. The marks show the 28% housing line and the 36% total debt line of the 28/36 rule' + (hs + ds > 100 ? '. Housing and debts use more than all of your income' : '') + '.');
    }
    /* picture: the curve of debts against price */
    show('afChartWrap', G > 0);
    if (G > 0) {
      var top = 0; S.forEach(function (s) { top = Math.max(top, s.P); }); var Pmax = Math.max(top * 1.25, 1000), pts = [], k;
      for (k = 0; k <= 40; k++) { var Pk = Pmax * k / 40; pts.push([Pk, (E.monthly(Pk, o).total + debts) / G * 100]); }
      var ymax = Math.max(60, Math.ceil(pts[40][1] / 10) * 10), lines = [{ v: 36, c: '#8F5C13', t: '36%' }];
      if (ld && ld.Hb !== Infinity) { var lbv = rule === 'own' ? g.afBack : RL.b; if (lbv !== 36) lines.push({ v: lbv, c: '#B3472F', t: lbv + '%' }); }
      var dots = []; S.forEach(function (s) { if (s.key === 'bud' && mode === 'inc') dots.push([s.P, s.back, '#6B5F52', 'Your budget']); else if (s.key === 'comf') dots.push([s.P, s.back, '#B5761F', 'Comfortable']); else if (s.key === 'lend') dots.push([s.P, s.back, '#B3472F', 'Lender limit']); else if (s.key === 'bud') dots.push([s.P, s.back, '#B5761F', 'Your budget']); });
      drawCurve(pts, lines, dots, Pmax, ymax);
      setNote('afChartKey', 'Each point on the line is a home price and the share of your income that all debts, the home included, would take. The dashed lines are the 36% rule of thumb' + (lines.length > 1 ? ' and your lender limit' : '') + '. Prices to the right of a line are too much for it.');
    }
    /* rate table */
    var rrows = [], rcls = [], base0 = head.P;
    [-2, -1, 0, 1, 2].forEach(function (d) {
      var r2 = g.afRate + d; if (r2 < 0) return;
      var o2 = {}; Object.keys(o).forEach(function (kk) { o2[kk] = o[kk]; }); o2.rate = r2;
      var s2 = E.scen(head.H, o2, close, cashP); if (s2.zero) s2 = null;
      rrows.push([ps(r2) + (d === 0 ? ' (yours)' : ''), s2 ? mw(s2.P) : '—', s2 ? (d === 0 ? '—' : (s2.P - base0 >= 0 ? '+' : '\u2212') + mw(Math.abs(s2.P - base0))) : '—', s2 ? m2(s2.m.total) : '—']); rcls.push(d === 0 ? 'prv-sum' : '');
    });
    tbl('afRateT', ['Interest rate', 'Home price', 'Difference', 'Monthly payment'], rrows, rcls);
    setNote('afRateKey', 'The same limit of ' + mw(head.H) + ' a month' + (head.bind === 'cash' ? ' and the same cash' : '') + ' at other interest rates: every point of rate changes the price you can afford.');
    /* income table (income mode with income typed) */
    var showSal = inc !== undefined; show('afSalWrap', showSal);
    if (showSal) {
      var incs = [60000, 80000, 100000, 125000, 150000, 200000, 300000]; if (incs.indexOf(inc) < 0) incs.push(inc); incs.sort(function (a, b) { return a - b; });
      var srows = [], scls = [];
      incs.forEach(function (iv) {
        var G2 = iv / 12, cp = E.caps(G2, debts, 28, 36), s3 = E.scen(cp.H, o, close, cashP); if (s3.zero) s3 = null;
        srows.push([mw(iv) + (iv === inc ? ' (yours)' : ''), s3 ? mw(s3.P) : 'Nothing', s3 ? m2(s3.m.total) : '—']); scls.push(iv === inc ? 'prv-sum' : '');
      });
      tbl('afSalT', ['Yearly income', 'Home price', 'Monthly payment'], srows, scls);
      setNote('afSalKey', 'The comfortable 28/36 price at other incomes, with your debts, down payment, rate and costs unchanged.');
    }
    /* numbers */
    var nrows = [], ncls = [];
    function row(a, b, c2) { nrows.push([a, b]); ncls.push(c2 || ''); }
    var m = head.m;
    row('Home price', mw(head.P)); row('Down payment', mw(m.D) + ' (' + ps(head.P > 0 ? m.D / head.P * 100 : 0) + ')');
    if (close > 0) row('Closing costs', mw(head.P * close / 100) + ' (' + ps(close) + ')');
    row('Cash needed at closing', mw(head.cash), 'prv-sum'); row('Loan amount', mw(m.base));
    row('Principal and interest a month', m2(m.pi));
    if (m.tax > 0) row('Property tax a month', m2(m.tax));
    if (m.hom > 0) row('Home insurance a month', m2(m.hom));
    if (m.hoa > 0) row('HOA a month', m2(m.hoa));
    if (m.mi > 0) row(m.pmiOn ? 'PMI a month' : 'FHA premium a month', m2(m.mi));
    row('Monthly housing payment', m2(m.total), 'prv-sum');
    if (G > 0) { row('Housing share of income', ps(head.front)); if (debts > 0) row('Other debts a month', m2(debts)); row('Total debt share of income', ps(head.back)); if (g.afOth !== undefined) row('Other monthly costs', m2(g.afOth)); row('Left over each month before tax', m2(Math.max(0, G - m.total - debts - (g.afOth || 0)))); }
    if (g.afTake !== undefined) row('Housing share of take-home pay', ps(m.total / g.afTake * 100));
    if (st.cur === 'USD') row('2026 conforming loan limit, most counties', m.base > E.CLL ? 'Your loan is over ' + mw(E.CLL) + ' (likely a jumbo loan)' : 'Your loan is within ' + mw(E.CLL));
    tbl('afNumT', ['Item', 'Amount'], nrows, ncls);
    setNote('afNumKey', 'Closing costs, repairs, utilities and moving are not in the monthly payment. Lenders also look at your credit and savings, so treat this as an estimate.');
    $('afCopyTxt').textContent = 'Home affordability: ' + mw(head.P) + ' home' + (inc !== undefined ? ' on ' + mw(inc) + ' a year' : '') + ', ' + m2(m.total) + ' a month, ' + mw(head.cash) + ' in cash at closing. Estimate from calcthis.co/home-affordability-calculator/';
    var how = [];
    if (head.key === 'comf') { how.push('Income a month = ' + mw(inc) + ' ÷ 12 = ' + mw(G) + '.'); how.push('Housing limit = the smaller of 28% × ' + mw(G) + ' = ' + m2(head.caps.Hf) + ' and 36% × ' + mw(G) + ' − ' + mw(debts) + ' debts = ' + m2(head.caps.Hb) + '. So ' + m2(head.H) + ' a month.'); }
    else if (head.key === 'bud') how.push('Housing payment = the monthly payment you typed = ' + m2(head.H) + '.');
    how.push('Monthly payment at a price P = principal and interest on (P − down payment)' + (m.mi > 0 ? ' + ' + (m.pmiOn ? 'PMI' : 'FHA premium') : '') + (m.tax > 0 ? ' + property tax' : '') + (m.hom > 0 ? ' + insurance' : '') + (m.hoa > 0 ? ' + HOA' : '') + '.');
    how.push('The largest whole-currency price where that is ' + m2(head.H) + ' or less is ' + mw(head.P) + (head.bind === 'cash' ? ', but your cash stops the price at ' + mw(head.P) + '.' : ': ' + m2(m.total) + ' a month.'));
    $('afHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#afBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('afRate').closest('.card').addEventListener('input', render);
  $('afRule').addEventListener('change', render);
  ['afMode', 'afDU'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  function pickFirst(id, v) { var oo = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (oo && $(id).value !== v) oo.click(); }
  var FIELDS = ['afInc', 'afDebt', 'afBud', 'afDown', 'afRate', 'afTerm', 'afTax', 'afIns', 'afHoa', 'afClose', 'afPmi', 'afMip', 'afFront', 'afBack', 'afOth', 'afTake', 'afCash'];
  $('afEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('afMode', 'inc'); setSeg('afDU', 'pct'); pickFirst('afRule', 'conv45');
    $('afInc').value = '100,000'; $('afDebt').value = '500'; $('afDown').value = '20'; $('afRate').value = '6.5'; $('afTerm').value = '30'; $('afTax').value = '1'; $('afIns').value = '1,500'; render();
  });
  $('afUs').addEventListener('click', function () { $('afTax').value = '0.94'; render(); });
  $('afClear').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('afMode', 'inc'); setSeg('afDU', 'pct'); pickFirst('afRule', 'conv45'); render();
  });
  $('afAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('afAdvBtn').classList.toggle('open', st.adv); $('afAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['afClose', 'afPmi', 'afMip', 'afFront', 'afBack', 'afOth', 'afTake', 'afCash'].forEach(function (id) { $(id).value = ''; }); pickFirst('afRule', 'conv45'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('afCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('afCur'));
    $('afCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('afCur').addEventListener('change', function () { st.cur = $('afCur').value || 'USD'; st.dec = decOf(st.cur); $('afCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* AFFORD:END */
