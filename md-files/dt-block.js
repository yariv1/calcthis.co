/* DTI:BEGIN */
/* =========================================================
   Debt-to-income ratio calculator (/debt-to-income-calculator/). Competitors opened live (2026-12-30): calculator.net (income by source + 9 debts, month or year, back-end and front-end DTI, bar, income pie, house price estimate),
   NerdWallet (home value, down payment, term, rate, mortgage payment, total debts, income; article on which debts count), Omnicalculator (income, recurring debt, DTI, monthly debt limit and extra debt allowed, 22 currencies),
   Wells Fargo (annual income, total monthly debt, itemise, nontaxable income grossed up).
   Sources read: CFPB (DTI = monthly debt payments / gross monthly income, limits differ by loan and lender), Fannie Mae Selling Guide B3-6-02 (36% manual, up to 45%, 50% automated).
   NOT read: FHA 31 / 43 and VA 41 (competitor pages only), the 25% nontaxable gross-up (typed by the user, empty adds nothing), PMI rate (typed, 0.5% a year assumed for the home).
   Model: G = gross monthly income (income boxes per month or year, nontaxable x (1 + gross-up %)), housing H = rent or mortgage + tax + HOA + insurance, other O = cards + student + car + other loans (+ the new payment),
   back-end = (H + O) / G, front-end = H / G. A home you plan to buy: payment = loan payment + tax + insurance + HOA + PMI (below 20% down), it replaces H or is added to it.
   Room at a limit = limit x G - (H + O) (FHA also limited by 31% x G - H). Income needed for a target t = (H + O) x 12 / t.
   ========================================================= */
/* DTI-ENGINE:START */
CalcThis.dtEngine = (function () {
  var LIMITS = [
    { k: 'c36', f: null, b: 36, txt: 'Conventional, standard: 36%' },
    { k: 'c45', f: null, b: 45, txt: 'Conventional, strong credit and savings: 45%' },
    { k: 'du50', f: null, b: 50, txt: 'Conventional, automated approval: 50%' },
    { k: 'fha', f: 31, b: 43, txt: 'FHA: 43% total, 31% housing' },
    { k: 'va', f: null, b: 41, txt: 'VA: 41%' }
  ];
  function pmt(L, r, n) { if (L <= 0) return 0; return r === 0 ? L / n : L * r / (1 - Math.pow(1 + r, -n)); }
  function homePay(h) {
    var D = Math.min(h.price * h.down / 100, h.price), base = h.price - D, n = Math.round(h.years * 12), pi = pmt(base, h.rate / 1200, n);
    var pmiOn = base > 0.8 * h.price + 1e-9, mi = pmiOn ? h.pmi / 100 * base / 12 : 0, tax = h.price * h.tax / 100 / 12, ins = h.ins / 12;
    return { D: D, base: base, pi: pi, pmiOn: pmiOn, mi: mi, tax: tax, ins: ins, hoa: h.hoa, total: pi + mi + tax + ins + h.hoa };
  }
  function maxPrice(H, h) {
    function tot(P) { return homePay({ price: P, down: h.down, rate: h.rate, years: h.years, tax: h.tax, ins: h.ins, hoa: h.hoa, pmi: h.pmi }).total; }
    if (!(H > 0) || tot(0) > H) return null;
    var lo = 0, hi = 1000, k;
    while (tot(hi) <= H) { lo = hi; hi *= 2; if (hi > 1e13) return 1e13; }
    for (k = 0; k < 200; k++) { var mid = (lo + hi) / 2; if (tot(mid) <= H) lo = mid; else hi = mid; }
    var c = Math.floor(lo); while (tot(c + 1) <= H + 1e-9) c++;
    return c < 1 ? null : c;
  }
  function check(L, G, H, T) {
    var back = T / G * 100, front = H / G * 100, okB = back <= L.b + 1e-9, okF = L.f === null || front <= L.f + 1e-9;
    var room = L.b / 100 * G - T; if (L.f !== null) room = Math.min(room, L.f / 100 * G - H);
    return { ok: okB && okF, backOk: okB, frontOk: okF, room: room };
  }
  function need(T, t) { return T <= 0 ? null : T * 12 / (t / 100); }
  function ladder(items, G, T0) {
    var arr = items.filter(function (x) { return x.v > 0; }).map(function (x, i) { return { n: x.n, v: x.v, i: i }; });
    arr.sort(function (a, b) { return b.v - a.v || a.i - b.i; });
    var left = T0;
    return arr.map(function (x) { left -= x.v; return { n: x.n, v: x.v, alone: (T0 - x.v) / G * 100, cum: left / G * 100 }; });
  }
  return { LIMITS: LIMITS, pmt: pmt, homePay: homePay, maxPrice: maxPrice, check: check, need: need, ladder: ladder };
})();
/* DTI-ENGINE:END */

CalcThis.initDtCalc = function () {
  var E = CalcThis.dtEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('dtSal')) return;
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
  var H = $('dtHint');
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

  function drawBar(seg, lim) {
    var W = 340, Ht = 84, L = 6, Rr = 6, pw = W - L - Rr, y0 = 32, bh = 26;
    function X(p) { return L + Math.min(p, 100) / 100 * pw; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="How your monthly income is split" class="af-svg">', acc = 0;
    seg.forEach(function (g) { var w = Math.max(0, Math.min(g.v, 100 - acc)); if (w <= 0) return; s += '<rect class="dt-seg" data-k="' + g.k + '" x="' + X(acc).toFixed(1) + '" y="' + y0 + '" width="' + (w / 100 * pw).toFixed(1) + '" height="' + bh + '" fill="' + g.c + '"/>'; acc += w; });
    lim.forEach(function (l, j) { var up = j % 2 === 0; s += '<line class="dt-lim" x1="' + X(l).toFixed(1) + '" x2="' + X(l).toFixed(1) + '" y1="' + (up ? y0 - 6 : y0) + '" y2="' + (y0 + bh + (up ? 0 : 6)) + '" stroke="#2B2420" stroke-width="2"/><text x="' + X(l).toFixed(1) + '" y="' + (up ? y0 - 10 : y0 + bh + 20) + '" text-anchor="middle" font-size="13" fill="#2B2420">' + l + '%</text>'; });
    $('dtBar').innerHTML = s + '</svg><div class="prv-bar-k">' + seg.map(function (g) { return '<span><b class="prv-sw" style="background:' + g.c + '"></b>' + esc(g.t) + '</span>'; }).join('') + '</div>';
  }

  function render() {
    var IP = segVal('dtIP') || 'year', DP = segVal('dtDP') || 'month', REP = segVal('dtRep') || 'yes';
    show('dtAdv', st.adv);
    var kI = IP === 'year' ? 1 / 12 : 1, kD = DP === 'year' ? 1 / 12 : 1, perI = IP === 'year' ? 'a year' : 'a month', perD = DP === 'year' ? 'a year' : 'a month';
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      dtSal: { name: 'The salary', ex: '72000', pos: true }, dtPen: { name: 'The pension and Social Security', ex: '1200' }, dtInv: { name: 'The investment and rental income', ex: '400' }, dtOi: { name: 'The other income', ex: '300' },
      dtNT: { name: 'The nontaxable income', ex: '500' }, dtGU: { name: 'The gross-up', ex: '25', pc: true, max: 100, maxText: 'no more than 100%' },
      dtRent: { name: 'The rent or mortgage payment', ex: '1500' }, dtCard: { name: 'The card payments', ex: '150' }, dtStu: { name: 'The student loan payments', ex: '300' }, dtAuto: { name: 'The car loan payments', ex: '400' }, dtOth: { name: 'The other loan payments', ex: '200' },
      dtNew: { name: 'The new payment', ex: '350' }, dtTax: { name: 'The property tax', ex: '300' }, dtHoa: { name: 'The HOA fees', ex: '100' }, dtIns: { name: 'The home insurance', ex: '100' },
      dtHP: { name: 'The home price', ex: '350000', pos: true }, dtHD: { name: 'The down payment', ex: '20', pc: true, max: 100, maxText: 'no more than 100%' }, dtHR: { name: 'The interest rate', ex: '6.5', pc: true, max: 100, maxText: 'no more than 100%' }, dtHT: { name: 'The loan term', ex: '30', pos: true, max: 50, maxText: 'no more than 50 years' },
      dtHX: { name: 'The property tax', ex: '1', pc: true, max: 20, maxText: 'no more than 20% of the price' }, dtHI: { name: 'The home insurance', ex: '1500' }, dtHH: { name: 'The HOA fee', ex: '100' }, dtHM: { name: 'The PMI rate', ex: '0.5', pc: true, max: 10, maxText: 'no more than 10% a year' },
      dtTgt: { name: 'The target ratio', ex: '36', pc: true, pos: true, max: 100, maxText: 'no more than 100%' }
    };
    var REQ = { dtSal: 1 };
    Object.keys(spec).forEach(function (id) {
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    function v(id) { return g[id] === undefined ? 0 : g[id]; }
    var nt = v('dtNT'), gu = v('dtGU');
    var Gm = (v('dtSal') + v('dtPen') + v('dtInv') + v('dtOi')) * kI + nt * kI * (1 + gu / 100);
    var housing0 = (v('dtRent') + v('dtTax') + v('dtHoa') + v('dtIns')) * kD;
    var oth0 = (v('dtCard') + v('dtStu') + v('dtAuto') + v('dtOth')) * kD, newP = v('dtNew') * kD;
    var homeOn = g.dtHP !== undefined && g.dtHD !== undefined && g.dtHR !== undefined && g.dtHT !== undefined;
    /* notes that need no result */
    setNote('dtIPNote', IP === 'year' ? 'Every income box is a yearly amount. Lenders count income before tax.' : 'Every income box is a monthly amount. Lenders count income before tax.');
    setNote('dtDPNote', DP === 'year' ? 'Every debt box is a yearly amount. Cards and loans count by their monthly payment, so a yearly amount is divided by 12.' : 'Every debt box is a monthly payment. Cards count by the minimum payment, not the balance.');
    setNote('dtSalNote', g.dtSal !== undefined ? (IP === 'year' ? mw(g.dtSal / 12) + ' a month before tax.' : mw(g.dtSal * 12) + ' a year before tax.') : 'Your pay before tax. Everyone applying counts: add a partner under Go advanced if more than one earns.');
    setNote('dtPenNote', g.dtPen !== undefined ? mw(g.dtPen * kI) + ' a month of pension and Social Security is added to your income.' : 'Optional. Pension and Social Security income. Empty adds nothing.');
    setNote('dtInvNote', g.dtInv !== undefined ? mw(g.dtInv * kI) + ' a month of investment and rental income is added to your income.' : 'Optional. Interest, dividends and rental income. Empty adds nothing.');
    setNote('dtOiNote', g.dtOi !== undefined ? mw(g.dtOi * kI) + ' a month of other income is added.' : 'Optional. Other regular income, such as alimony or child support you receive. Empty adds nothing.');
    setNote('dtNTNote', g.dtNT !== undefined ? mw(nt * kI) + ' a month of nontaxable income' + (gu > 0 ? ', counted as ' + mw(nt * kI * (1 + gu / 100)) + ' with the gross-up.' : ' is added. Type a gross-up below if your lender adds to it.') : 'Optional. Income that is not taxed, such as some disability or VA payments. Empty adds nothing.');
    setNote('dtGUNote', g.dtGU !== undefined ? (g.dtNT !== undefined ? ps(gu) + ' is added on top of the nontaxable income.' : 'Type the nontaxable income first: the gross-up has nothing to apply to.') : 'Optional. A lender may add a share to nontaxable income because it is not taxed. Empty adds nothing. The rate depends on the lender.');
    setNote('dtRentNote', g.dtRent !== undefined ? mw(v('dtRent') * kD) + ' a month for housing.' : 'Your rent, or your mortgage payment of principal and interest. Property tax, insurance and HOA go under Go advanced. Empty means none.');
    setNote('dtCardNote', g.dtCard !== undefined ? mw(v('dtCard') * kD) + ' a month in card payments.' : 'The minimum payment on each card, added together. Empty means none.');
    setNote('dtStuNote', g.dtStu !== undefined ? mw(v('dtStu') * kD) + ' a month in student loan payments.' : 'Monthly payments on student loans. Empty means none.');
    setNote('dtAutoNote', g.dtAuto !== undefined ? mw(v('dtAuto') * kD) + ' a month in car loan payments.' : 'Monthly car loan or lease payments. Empty means none.');
    setNote('dtOthNote', g.dtOth !== undefined ? mw(v('dtOth') * kD) + ' a month in other payments.' : 'Personal loans, child support or alimony you pay and any other monthly obligation. Empty means none.');
    setNote('dtNewNote', g.dtNew !== undefined ? mw(newP) + ' a month is added to your debts to see the new ratio.' : 'Optional. A car loan or other payment you are thinking of taking on: see the ratio with it.');
    setNote('dtTaxNote', g.dtTax !== undefined ? mw(v('dtTax') * kD) + ' a month of property tax is counted as housing.' : 'Optional. Property tax on the home you own now. Empty means none.');
    setNote('dtHoaNote', g.dtHoa !== undefined ? mw(v('dtHoa') * kD) + ' a month of HOA fees is counted as housing.' : 'Optional. HOA or co-op fees. Empty means none.');
    setNote('dtInsNote', g.dtIns !== undefined ? mw(v('dtIns') * kD) + ' a month of home insurance is counted as housing.' : 'Optional. Home insurance. Empty means none.');
    var priceOn = g.dtHP === undefined && g.dtHD !== undefined && g.dtHR !== undefined && g.dtHT !== undefined;
    var needHome = g.dtHP === undefined ? (priceOn ? 'Used for the home price your budget fits, shown on the right.' : 'Type the price of the home first.') : null;
    setNote('dtHPNote', g.dtHP !== undefined ? (homeOn ? 'The home price. The payment is worked out below.' : 'Also type the down payment, interest rate and loan term to see the payment of this home.') : 'Optional. The price of a home you plan to buy: its monthly payment is added to your debts. Leave it empty and type the down payment, rate and term to see the price your budget fits.');
    setNote('dtHDNote', g.dtHD !== undefined ? (g.dtHP !== undefined ? ps(g.dtHD) + ' down is ' + mw(g.dtHP * g.dtHD / 100) + '.' : (priceOn ? needHome : 'Type the price of the home first.')) : 'The share of the price you pay up front. Needed with a home price.');
    setNote('dtHRNote', g.dtHR !== undefined ? (g.dtHP !== undefined ? ps(g.dtHR) + ' a year on the loan.' : (priceOn ? needHome : 'Type the price of the home first.')) : 'The yearly interest rate on the home loan. Needed with a home price.');
    setNote('dtHTNote', g.dtHT !== undefined ? (g.dtHP !== undefined ? grp(Math.round(g.dtHT * 12), 0) + ' monthly payments.' : (priceOn ? needHome : 'Type the price of the home first.')) : 'The length of the home loan in years. Needed with a home price.');
    setNote('dtHXNote', g.dtHX !== undefined ? (g.dtHP !== undefined ? ps(g.dtHX) + ' of the price a year is ' + mw(g.dtHP * g.dtHX / 100) + '.' : needHome) : 'Optional. Yearly property tax of the new home as a % of its price. Empty means none.');
    setNote('dtHINote', g.dtHI !== undefined ? (g.dtHP !== undefined ? mw(g.dtHI) + ' a year is ' + m2(g.dtHI / 12) + ' a month.' : needHome) : 'Optional. Yearly insurance of the new home. Empty means none.');
    setNote('dtHHNote', g.dtHH !== undefined ? (g.dtHP !== undefined ? mw(g.dtHH) + ' a month is added to the home payment.' : needHome) : 'Optional. HOA fee of the new home a month. Empty means none.');
    setNote('dtHMNote', g.dtHM !== undefined ? (g.dtHP !== undefined ? ps(g.dtHM) + ' of the loan a year, paid monthly while the loan is above 80% of the price.' : needHome) : 'Optional. Yearly PMI as a % of the loan, charged below 20% down. Empty uses 0.5%, an assumption: your quote depends on your credit.');
    setNote('dtRepNote', homeOn ? (REP === 'yes' ? 'The new home payment replaces your current rent or mortgage, property tax, HOA and insurance.' : 'The new home payment is added on top of your current housing costs.') : 'Used when you type a home above: does the new home replace your current housing costs, or come on top of them?');
    setNote('dtTgtNote', g.dtTgt !== undefined ? 'A row for ' + ps(g.dtTgt) + ' is added to the tables of lender limits and income needed.' : 'Optional. A ratio you want to reach. It adds a row to the limits table and to the income needed table.');
    var LAB = 'Your debt-to-income ratio';
    function none(msg) {
      $('dtLab').textContent = LAB; $('dtBig').textContent = '—'; $('dtBig').parentNode.classList.remove('cc-long'); $('dtSub').textContent = msg; $('dtBody').style.display = 'none';
      $('dtMLab').textContent = LAB; $('dtMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (softOpt ? softOpt.msg : '')), soft ? soft.at : (partial || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.'); return; }
    if (g.dtSal === undefined) { none('Type your income before tax.'); return; }
    var home = null;
    if (homeOn) home = E.homePay({ price: g.dtHP, down: g.dtHD, rate: g.dtHR, years: g.dtHT, tax: v('dtHX'), ins: v('dtHI'), hoa: v('dtHH'), pmi: g.dtHM === undefined ? 0.5 : g.dtHM });
    var H0 = housing0, O0 = oth0, T0 = H0 + O0;
    var H1 = home ? (REP === 'yes' ? home.total : H0 + home.total) : H0, O1 = O0 + newP, T1 = H1 + O1, plan = !!(home || g.dtNew !== undefined);
    if (!(Gm > 0) || !isFinite(Gm) || Gm > 1e13 || T1 > 1e15) { none('The result is above ' + cpk('1,000') + ' billion. Lower the amounts.'); return; }
    setHint(softOpt ? softOpt.msg : '', softOpt ? softOpt.at : null);
    var back0 = T0 / Gm * 100, front0 = H0 > 0 ? H0 / Gm * 100 : null, back1 = T1 / Gm * 100, front1 = H1 > 0 ? H1 / Gm * 100 : null;
    var back = plan ? back1 : back0, front = plan ? front1 : front0, T = plan ? T1 : T0, Hh = plan ? H1 : H0;
    var big = ps(back);
    $('dtLab').textContent = plan ? 'Your ratio with your plan' : LAB; $('dtBig').textContent = big; $('dtBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('dtMLab').textContent = plan ? 'Ratio with your plan' : LAB; $('dtMVal').textContent = big;
    var verdict = back <= 36 + 1e-9 ? 'At or under 36%, the figure most lenders like to see.' : (back <= 45 + 1e-9 ? 'Above 36%: lenders allow it only with strong credit and savings, up to 45%.' : (back <= 50 + 1e-9 ? 'Above 45%: only automated approvals reach, at up to 50%.' : 'Above 50%: more than half of your income goes to debts.'));
    $('dtSub').textContent = T > 0 ? mw(T) + ' of debts a month on ' + mw(Gm) + ' a month before tax. ' + verdict : 'No debts typed: type your housing payment and loans to see the ratio. ' + verdict;
    var passTxt = [], failTxt = [];
    E.LIMITS.forEach(function (L) { var c = E.check(L, Gm, Hh, T); (c.ok ? passTxt : failTxt).push(L.b + '%' + (L.k === 'fha' ? ' FHA' : (L.k === 'va' ? ' VA' : ''))); });
    var tip = 'Your total debt share is ' + ps(back) + (front !== null ? ' and housing alone is ' + ps(front) : '') + '. ' + (passTxt.length ? 'You are within ' + passTxt.join(', ') : 'You are over every limit shown') + (failTxt.length && passTxt.length ? ' and over ' + failTxt.join(', ') : '') + '.';
    if (T <= 0) tip = 'With no debts typed your ratio is 0%: type the payments you make to see where you stand.';
    $('dtTip').textContent = tip;
    /* limits table */
    var lrows = [], lcls = [], lims = E.LIMITS.slice();
    if (g.dtTgt !== undefined) lims.push({ k: 'tgt', f: null, b: g.dtTgt, txt: 'Your target: ' + ps(g.dtTgt) });
    lims.forEach(function (L) {
      var c = E.check(L, Gm, Hh, T), res = c.ok ? 'Within' : (c.backOk && !c.frontOk ? 'Housing over ' + L.f + '%' : 'Over');
      lrows.push([L.txt, res, c.room >= 0 ? mw(c.room) + ' more' : 'Over by ' + mw(-c.room)]); lcls.push('');
    });
    tbl('dtLimT', ['Limit', 'Result', 'Room a month'], lrows, lcls);
    setNote('dtLimKey', 'Room is how much more you could pay in debts each month before reaching that limit' + (plan ? ', with your plan included' : '') + '. 36%, 45% and 50% are Fannie Mae limits for conventional loans. The FHA 31/43 and VA 41 limits are the ones the competitor calculators we checked use: we did not read them on HUD or VA pages.');
    /* bar */
    var seg = [], pct = function (x) { return x / Gm * 100; };
    function addSeg(k, t, x, c) { if (x > 0) seg.push({ k: k, t: t + ' ' + ps(pct(x)), v: pct(x), c: c }); }
    var hseg = plan ? H1 : H0;
    addSeg('house', 'Housing', hseg, '#37503F'); addSeg('card', 'Cards', v('dtCard') * kD, '#B5761F'); addSeg('stu', 'Student loans', v('dtStu') * kD, '#8F5C13'); addSeg('auto', 'Car loans', v('dtAuto') * kD, '#D4AC6C'); addSeg('oth', 'Other loans', v('dtOth') * kD, '#6B5F52'); addSeg('new', 'New payment', newP, '#B3472F');
    var usedP = pct(T); var leftP = Math.max(0, 100 - usedP); seg.push({ k: 'left', t: 'Left over ' + ps(leftP), v: leftP, c: '#E5DCCB' });
    drawBar(seg, [36, 43, 50]);
    setNote('dtBarKey', 'Your income before tax, month by month' + (plan ? ', with your plan' : '') + '. The marks show 36%, 43% (FHA) and 50%: debts that reach past a mark go over that limit' + (usedP > 100 ? '. Your debts use more than all of your income' : '') + '.');
    /* ladder */
    var items = [{ n: 'Credit cards', v: v('dtCard') * kD }, { n: 'Student loans', v: v('dtStu') * kD }, { n: 'Car loans', v: v('dtAuto') * kD }, { n: 'Other loans', v: v('dtOth') * kD }, { n: 'New payment', v: newP }];
    var lad = E.ladder(items, Gm, T);
    show('dtLadWrap', lad.length > 0);
    if (lad.length) {
      tbl('dtLadT', ['Debt', 'Payment a month', 'Ratio without it', 'Ratio after paying off this and those above'], lad.map(function (x) { return [x.n, m2(x.v), ps(x.alone), ps(x.cum)]; }), []);
      var thr = [36, 43, 50], txt = [];
      thr.forEach(function (tt) {
        if (back <= tt + 1e-9) return;
        var n = -1, i; for (i = 0; i < lad.length; i++) if (lad[i].cum <= tt + 1e-9) { n = i + 1; break; }
        txt.push(n < 0 ? 'Paying off every debt in the table is not enough to reach ' + tt + '%: housing is ' + ps(Hh / Gm * 100) + ' of income.' : 'Paying off the largest ' + (n === 1 ? 'payment' : n + ' payments') + ' takes you to ' + tt + '% or under.');
      });
      setNote('dtLadKey', (txt.length ? txt.join(' ') + ' ' : 'You are already at or under 36%. ') + 'The table starts with the largest payment because it lowers the ratio most. Which debt is best to pay off for your wallet also depends on its interest rate, which this calculator does not know.');
    }
    /* income needed */
    var nrows = [], ncls = [], tg = [36, 43, 50]; if (g.dtTgt !== undefined && tg.indexOf(g.dtTgt) < 0) tg.push(g.dtTgt); tg.sort(function (a, b) { return a - b; });
    var inc12 = Gm * 12;
    tg.forEach(function (t) { var nd = E.need(T, t); nrows.push([ps(t), nd === null ? '—' : mw(nd), nd === null ? 'No debts' : (nd <= inc12 + 1e-9 ? 'You are there' : mw(nd - inc12) + ' more a year')]); ncls.push(''); });
    tbl('dtNeedT', ['Ratio', 'Yearly income needed', 'Compared with now'], nrows, ncls);
    setNote('dtNeedKey', 'The yearly income before tax at which your ' + (plan ? 'debts with your plan' : 'debts') + ' of ' + mw(T) + ' a month would be that share of income. Your income now is ' + mw(inc12) + ' a year.');
    /* plan table */
    show('dtPlanWrap', plan);
    if (plan) {
      tbl('dtPlanT', ['Item', 'Now', 'With your plan'], [
        ['Housing payment a month', m2(H0), m2(H1)], ['Other debts a month', m2(O0), m2(O1)], ['All debts a month', m2(T0), m2(T1)],
        ['Housing share (front-end)', ps(front0), ps(front1)], ['Total debt share (back-end)', ps(back0), ps(back1)], ['Left over each month before tax', m2(Math.max(0, Gm - T0)), m2(Math.max(0, Gm - T1))]
      ], ['', '', '', '', 'prv-sum', '']);
      setNote('dtPlanKey', (home ? 'The new home costs ' + m2(home.total) + ' a month' + (REP === 'yes' ? ' and replaces your current housing costs of ' + m2(H0) : ' on top of your current housing costs') + '. ' : '') + (g.dtNew !== undefined ? 'The new payment adds ' + m2(newP) + ' a month. ' : '') + 'Ratio now ' + ps(back0) + ', with your plan ' + ps(back1) + '.');
    }
    show('dtHomeWrap', !!home);
    if (home) {
      var hr = [['Home price', mw(g.dtHP)], ['Down payment', mw(home.D) + ' (' + ps(g.dtHD) + ')'], ['Loan amount', mw(home.base)], ['Principal and interest', m2(home.pi)]];
      if (home.tax > 0) hr.push(['Property tax', m2(home.tax)]); if (home.ins > 0) hr.push(['Home insurance', m2(home.ins)]); if (home.hoa > 0) hr.push(['HOA', m2(home.hoa)]); if (home.mi > 0) hr.push(['PMI', m2(home.mi)]);
      hr.push(['Monthly payment of the new home', m2(home.total)]);
      tbl('dtHomeT', ['Item', 'Amount'], hr, hr.map(function (r, i) { return i === hr.length - 1 ? 'prv-sum' : ''; }));
      setNote('dtHomeKey', 'Loan payment, property tax, insurance, HOA and PMI together, the way lenders count the housing payment. PMI is added only when the down payment is under 20%.');
    }
    show('dtBudWrap', priceOn);
    if (priceOn) {
      var hcfg = { down: g.dtHD, rate: g.dtHR, years: g.dtHT, tax: v('dtHX'), ins: v('dtHI'), hoa: v('dtHH'), pmi: g.dtHM === undefined ? 0.5 : g.dtHM };
      var oBud = O1, hf = 0.28 * Gm, hb = 0.36 * Gm - oBud, hUse = Math.min(hf, hb), pr = E.maxPrice(hUse, hcfg), pm = pr === null ? null : E.homePay({ price: pr, down: hcfg.down, rate: hcfg.rate, years: hcfg.years, tax: hcfg.tax, ins: hcfg.ins, hoa: hcfg.hoa, pmi: hcfg.pmi });
      tbl('dtBudT', ['Item', 'Amount'], [['Housing budget at 28% of income', m2(hf)], ['Housing budget at 36% of income after other debts', m2(Math.max(0, hb))], ['Housing budget used', m2(Math.max(0, hUse))], ['Home price that fits', pr === null ? 'Nothing fits' : mw(pr)], ['Monthly payment at that price', pm === null ? '—' : m2(pm.total)]], ['', '', '', 'prv-sum', '']);
      setNote('dtBudKey', 'The largest price whose payment (loan, property tax, insurance, HOA and PMI) fits the smaller of 28% of your income and 36% of your income minus your other debts' + (g.dtNew !== undefined ? ', your new payment included' : '') + '. The home affordability calculator adds lender limits, cash and a rate table.');
    }
    /* numbers */
    var rows = [], cl = [];
    function row(a, b, c2) { rows.push([a, b]); cl.push(c2 || ''); }
    row('Income a month before tax', m2(Gm)); row('Income a year before tax', mw(inc12));
    row('Housing payments a month', m2(Hh)); row('Other debts a month', m2(T - Hh)); row('All debts a month', m2(T), 'prv-sum');
    row('Housing share of income (front-end)', ps(front)); row('Total debt share of income (back-end)', ps(back), 'prv-sum'); row('Left over each month before tax', m2(Math.max(0, Gm - T)));
    tbl('dtNumT', ['Item', 'Amount'], rows, cl);
    setNote('dtNumKey', 'Utilities, food, insurance other than home, phone and similar costs are not debts: lenders leave them out of the ratio. Treat this as an estimate: lenders verify income and debts themselves.');
    $('dtCopyTxt').textContent = 'Debt-to-income ratio: ' + big + ' (' + mw(T) + ' of debts a month on ' + mw(Gm) + ' a month before tax)' + (front !== null ? ', housing share ' + ps(front) : '') + '. Estimate from calcthis.co/debt-to-income-calculator/';
    var how = [];
    how.push('Income a month = ' + (IP === 'year' ? mw(Gm * 12) + ' ÷ 12 = ' : '') + m2(Gm) + (nt > 0 && gu > 0 ? ' (nontaxable income counted with the ' + ps(gu) + ' gross-up)' : '') + '.');
    how.push('Debts a month = housing ' + m2(Hh) + ' + other debts ' + m2(T - Hh) + ' = ' + m2(T) + '.');
    how.push('Debt-to-income ratio = ' + m2(T) + ' ÷ ' + m2(Gm) + ' = ' + ps(back) + '.');
    if (front !== null) how.push('Housing share (front-end) = ' + m2(Hh) + ' ÷ ' + m2(Gm) + ' = ' + ps(front) + '.');
    $('dtHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('dtBody').style.display = '';
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#dtBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('dtSal').closest('.card').addEventListener('input', render);
  ['dtIP', 'dtDP', 'dtRep'].forEach(function (id) { $(id).addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; setSeg(id, b.getAttribute('data-v')); render(); }); });
  var FIELDS = ['dtSal', 'dtPen', 'dtInv', 'dtOi', 'dtNT', 'dtGU', 'dtRent', 'dtCard', 'dtStu', 'dtAuto', 'dtOth', 'dtNew', 'dtTax', 'dtHoa', 'dtIns', 'dtHP', 'dtHD', 'dtHR', 'dtHT', 'dtHX', 'dtHI', 'dtHH', 'dtHM', 'dtTgt'];
  $('dtEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dtIP', 'month'); setSeg('dtDP', 'month'); setSeg('dtRep', 'yes');
    $('dtSal').value = '6,000'; $('dtRent').value = '1,500'; $('dtAuto').value = '100'; $('dtOth').value = '400'; render();
  });
  $('dtClear').addEventListener('click', function () { FIELDS.forEach(function (id) { $(id).value = ''; }); setSeg('dtIP', 'year'); setSeg('dtDP', 'month'); setSeg('dtRep', 'yes'); render(); });
  $('dtAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('dtAdvBtn').classList.toggle('open', st.adv); $('dtAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) { ['dtPen', 'dtInv', 'dtOi', 'dtNT', 'dtGU', 'dtTax', 'dtHoa', 'dtIns', 'dtHP', 'dtHD', 'dtHR', 'dtHT', 'dtHX', 'dtHI', 'dtHH', 'dtHM', 'dtTgt'].forEach(function (id) { $(id).value = ''; }); setSeg('dtRep', 'yes'); }
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('dtCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('dtCur'));
    $('dtCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('dtCur').addEventListener('change', function () { st.cur = $('dtCur').value || 'USD'; st.dec = decOf(st.cur); $('dtCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* DTI:END */
