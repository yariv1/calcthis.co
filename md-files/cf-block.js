/* COAST:BEGIN */
/* =========================================================
   Coast FIRE calculator (/coast-fire-calculator/). Competitors opened live (2027-01-02): NerdWallet (spending, retirement age, age, invested, return; 25x = 4% rule),
   MiniWebtool (monthly saving, pension or Social Security, real return, coast-sooner amounts, crossing chart), Clark Howard (life expectancy, Social Security start age,
   other income, lump sum, returns before and after, inflation, final balance target, saving after coast, yearly rise, year-by-year table). choosefi and ustax.tools blocked by a bot check.
   The 4% rule (25 times spending) is a competitor convention, shown as a typed assumption. Compound growth maths is standard.
   Model (all in today's money): real return rr = (1 + return) / (1 + inflation) - 1.
   Target at retirement T: withdrawal-rate mode T = (spending - other income - benefit) / rate + benefit x a(gap years) - part-time x a(part-time years), a(n) = present value of 1 a year for n years at the real return after retirement g;
   plan-to-age mode: T = FV of the yearly withdrawals to that age / ((1+g)^N - share left). Coast number today = T / (1+rr)^years.
   Saving: each year end balance = balance x (1+rr) + monthly x s12 x (1+rise)^k, s12 = ((1+rr) - 1) / ((1+rr)^(1/12) - 1) (twelve month-end deposits), a lump sum arrives at the end of the year you turn its age.
   ========================================================= */
/* COAST-ENGINE:START */
CalcThis.cfEngine = (function () {
  function real(r, i) { return (1 + r) / (1 + i) - 1; }
  function ann(n, g) { if (n <= 0) return 0; if (Math.abs(g) < 1e-12) return n; return (1 - Math.pow(1 + g, -n)) / g; }
  function s12(rr) { return Math.abs(rr) < 1e-12 ? 12 : rr / (Math.pow(1 + rr, 1 / 12) - 1); }
  /* p: { wr, life, leave, g, oth, ss, ssAge (null = at retirement), part, partAge (null = none) } */
  function wt(p, R, S, age) { var w = S - p.oth - (age >= (p.ssAge === null ? R : p.ssAge) ? p.ss : 0) - (p.partAge !== null && age < p.partAge ? p.part : 0); return Math.max(0, w); }
  function target(p, R, S) {
    var g = p.g, t, N, fv, den;
    if (p.life > 0) {
      N = p.life - R; if (N < 1) return null;
      fv = 0; for (t = 1; t <= N; t++) fv += wt(p, R, S, R + t - 1) * Math.pow(1 + g, N - t);
      den = Math.pow(1 + g, N) - p.leave; if (den <= 1e-9) return null;
      return fv / den;
    }
    var ssA = p.ssAge === null ? R : p.ssAge, gap = Math.max(0, ssA - R), m = p.partAge === null ? 0 : Math.max(0, p.partAge - R);
    var T = (S - p.oth - p.ss) / p.wr + p.ss * ann(gap, g) - p.part * ann(m, g);
    return Math.max(0, T);
  }
  function need(T, rr, n, k) { return T / Math.pow(1 + rr, n - k); }
  /* q: { inv, month, rise, after, lump, lumpAge, age } ; returns { B:[..], C:[..], need:[..], coastK } */
  function project(T, rr, n, q) {
    var B = [q.inv], C = [], Nd = [], coastK = null, k, sf = s12(rr), c, nb;
    for (k = 0; k <= n; k++) {
      Nd.push(need(T, rr, n, k));
      if (coastK === null && B[k] >= Nd[k] * (1 - 1e-12)) coastK = k;
      if (k === n) break;
      c = q.month * sf * Math.pow(1 + q.rise, k) * (coastK !== null && k >= coastK ? q.after : 1);
      C.push(c);
      nb = B[k] * (1 + rr) + c;
      if (q.lumpAge !== null && q.age + k + 1 === q.lumpAge) nb += q.lump;
      B.push(nb);
    }
    return { B: B, C: C, need: Nd, coastK: coastK };
  }
  /* monthly saving (flat, no lump sum) to reach the coast number y years from now */
  function monthlyFor(T, rr, n, y, inv) {
    var nd = need(T, rr, n, y), gy = Math.pow(1 + rr, y), fva = Math.abs(rr) < 1e-12 ? y : (gy - 1) / rr, C = (nd - inv * gy) / fva;
    return C <= 0 ? 0 : C / s12(rr);
  }
  function earliest(p, age, rr, inv, S, from) {
    var R, T;
    for (R = (from || age + 1); R <= 100; R++) { T = target(p, R, S); if (T === null) continue; if (inv >= need(T, rr, R - age, 0) * (1 - 1e-12)) return R; }
    return null;
  }
  function maxSpend(p, R, age, rr, inv) {
    var n = R - age, lo = 0, hi = 1, it, mid, T;
    function ok(S) { var t = target(p, R, S); return t !== null && inv >= need(t, rr, n, 0) * (1 - 1e-12); }
    if (!ok(0)) return 0;
    while (ok(hi) && hi < 1e10) hi *= 2;
    if (hi >= 1e10) return hi;
    for (it = 0; it < 80; it++) { mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
    void T;
    return lo;
  }
  /* after retirement in plan-to-age mode: rows of [age, withdrawal, growth, balance] in today's money */
  function drawdown(p, R, S, bal0) {
    var rows = [], bal = bal0, t, N = p.life - R, age, gr, w, run = null;
    for (t = 1; t <= N; t++) {
      age = R + t - 1; gr = bal * p.g; w = wt(p, R, S, age);
      var nb = bal + gr - w; if (nb < 0) { if (run === null) run = age; nb = 0; }
      rows.push({ age: age + 1, w: w, gr: gr, bal: nb }); bal = nb;
    }
    return { rows: rows, runOut: run };
  }
  return { real: real, ann: ann, s12: s12, target: target, need: need, project: project, monthlyFor: monthlyFor, earliest: earliest, maxSpend: maxSpend, drawdown: drawdown, wt: wt };
})();
/* COAST-ENGINE:END */

CalcThis.initCoastCalc = function () {
  var E = CalcThis.cfEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cfAge')) return;
  var st = { adv: false, cur: 'USD', fut: false };
  var SE = CalcThis.salaryEngine, NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  function cf(x) {
    var k = st.cur;
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    return CalcThis.fmtMoney(NF[k], st.cur, Math.abs(x));
  }
  function cpk(numStr) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: numStr }]; }, format: function () { return numStr; } }, st.cur, 0); }
  function m0(x) { if (!isFinite(x)) x = 0; var neg = x < -0.5; return (neg ? '\u2212' : '') + cf(neg ? -x : (Math.abs(x) < 0.5 ? 0 : x)); }
  var H = $('cfHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function grp(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function pf(x) { if (x === null || x === undefined || !isFinite(x)) return '—'; var neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; }
  function pw(x) { return (Math.round(x * 100) / 100) + '%'; }
  function shortM(x) { var a = Math.abs(x), s = x < 0 ? '\u2212' : ''; if (a >= 1e12) return s + cpk(Math.round(a / 1e11) / 10 + 'T'); if (a >= 1e9) return s + cpk(Math.round(a / 1e8) / 10 + 'B'); if (a >= 1e6) return s + cpk(Math.round(a / 1e5) / 10 + 'M'); if (a >= 1e4) return s + cpk(Math.round(a / 1e3) + 'K'); if (a >= 1e3) return s + cpk(Math.round(a / 100) / 10 + 'K'); return s + cpk(String(Math.round(a))); }
  function read(id, o) {
    o = o || {};
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$€£¥₹,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (o.int) {
      if (!/^-?\d+$/.test(t)) return { msg: (o.name || 'This box') + ' needs a whole number, such as ' + (o.ex || '30') + '.' };
      var iv = Number(t); if (iv < o.min || iv > o.max) return { msg: (o.name || 'This box') + ' must be ' + o.range + '.' };
      return { v: iv };
    }
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: (o.name || 'This box') + ' needs a plain number, such as ' + (o.ex || '1000') + '.' };
    var v = Number(t), max = o.max === undefined ? 1e12 : o.max;
    if (v < 0) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (o.pos && v <= 0) return { msg: (o.name || 'This box') + ' must be more than 0.' };
    if (o.min !== undefined && v < o.min) return { msg: (o.name || 'This box') + ' must be ' + (o.minText || 'at least ' + o.min) + '.' };
    if (v > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000,000') + '.' };
    return { v: v };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c, ci) { return '<td' + (head && head.length > 2 && ci > 0 ? ' data-h="' + esc(head[ci]) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }

  /* ---------- pictures ---------- */
  function drawCross(age, pj) {
    var n = pj.B.length - 1, hi = 0, k;
    for (k = 0; k <= n; k++) hi = Math.max(hi, pj.B[k], pj.need[k]);
    if (!(hi > 0)) hi = 1;
    var W = 340, Ht = 250, L = Math.max(62, shortM(hi).length * 8.5 + 8), Rr = 14, Tp = 14, Bm = 52, pwd = W - L - Rr, ph = Ht - Tp - Bm;
    function X(i) { return L + (n <= 0 ? 0 : i / n) * pwd; }
    function Y(v) { return Tp + (hi - v) / hi * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Your savings against the coast number at each age" class="cf-svg">';
    [0, hi].forEach(function (b) { s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '" stroke="' + (b === 0 ? '#9C8F7C' : '#E5DCCB') + '" stroke-width="1.3"/><text x="' + (L - 5) + '" y="' + (Y(b) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + (b === 0 ? cpk('0') : shortM(b)) + '</text>'; });
    var nd = [], bl = []; for (k = 0; k <= n; k++) { nd.push(X(k).toFixed(1) + ',' + Y(pj.need[k]).toFixed(1)); bl.push(X(k).toFixed(1) + ',' + Y(pj.B[k]).toFixed(1)); }
    s += '<polyline class="cf-need" fill="none" stroke="#B5761F" stroke-width="2.5" stroke-dasharray="6 4" points="' + nd.join(' ') + '"/>';
    s += '<polyline class="cf-bal" fill="none" stroke="#37503F" stroke-width="2.5" points="' + bl.join(' ') + '"/>';
    if (pj.coastK !== null) s += '<circle class="cf-flag" cx="' + X(pj.coastK).toFixed(1) + '" cy="' + Y(pj.B[pj.coastK]).toFixed(1) + '" r="6" fill="#B3472F" stroke="#fff" stroke-width="1.5"/>';
    var idx = [0, Math.round(n / 2), n].filter(function (v, q, arr) { return arr.indexOf(v) === q; });
    idx.forEach(function (i, j) { s += '<text x="' + X(i).toFixed(1) + '" y="' + (Ht - 30) + '" text-anchor="' + (j === 0 ? 'start' : (j === idx.length - 1 && idx.length > 1 ? 'end' : 'middle')) + '" font-size="13" fill="#6B5F52">' + (age + i) + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 8) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Your age</text></svg>';
    $('cfChart').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>Your savings</b></span><span><b class="prv-sw" style="background:#B5761F"></b>Coast number at that age</span>' + (pj.coastK !== null ? '<span><b class="prv-sw" style="background:#B3472F"></b>Age you reach Coast FIRE</span>' : '') + '</div>';
  }
  function drawLadder(bars, inv, userR) {
    var hi = inv, k;
    bars.forEach(function (b) { if (b.c !== null) hi = Math.max(hi, b.c); });
    if (!(hi > 0)) hi = 1;
    var W = 340, Ht = 240, Rr = 10, Tp = 16, Bm = 44, L = Math.max(62, shortM(hi).length * 8.5 + 8), pwd = W - L - Rr, ph = Ht - Tp - Bm, N = bars.length, bw = Math.max(3, Math.min(20, pwd / N * 0.72));
    function Xc(j) { return L + (j + 0.5) / N * pwd; }
    function Y(v) { return Tp + (hi - v) / hi * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Coast number for each retirement age" class="cf-svg">';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9C8F7C" stroke-width="1.5"/><text x="' + (L - 5) + '" y="' + (Y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + cpk('0') + '</text>';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(hi).toFixed(1) + '" y2="' + Y(hi).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(hi) + 4).toFixed(1) + '" text-anchor="end" font-size="13" fill="#6B5F52">' + shortM(hi) + '</text>';
    bars.forEach(function (b, j) {
      if (b.c === null) return;
      var good = b.c <= inv * (1 + 1e-12) && inv > 0;
      s += '<rect class="cf-bar' + (good ? ' cf-ok' : '') + (b.R === userR ? ' cf-me' : '') + '" x="' + (Xc(j) - bw / 2).toFixed(1) + '" y="' + Y(b.c).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, Y(0) - Y(b.c)).toFixed(1) + '" fill="' + (good ? '#37503F' : '#C9B98F') + '"' + (b.R === userR ? ' stroke="#B5761F" stroke-width="2.5"' : '') + '/>';
    });
    if (inv > 0) s += '<line class="cf-inv" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(inv).toFixed(1) + '" y2="' + Y(inv).toFixed(1) + '" stroke="#B3472F" stroke-width="2" stroke-dasharray="5 3"/>';
    var ids = [0, Math.round((N - 1) / 2), N - 1].filter(function (v, q, arr) { return arr.indexOf(v) === q; });
    ids.forEach(function (j, q) { s += '<text x="' + Xc(j).toFixed(1) + '" y="' + (Ht - 24) + '" text-anchor="' + (q === 0 ? 'start' : (q === ids.length - 1 && ids.length > 1 ? 'end' : 'middle')) + '" font-size="13" fill="#6B5F52">Age ' + bars[j].R + '</text>'; });
    s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (Ht - 6) + '" text-anchor="middle" font-size="13" fill="#6B5F52">Age you retire</text></svg>';
    void k;
    $('cfLadder').innerHTML = s + '<div class="prv-bar-k"><span><b class="prv-sw prv-today"></b>You already coast to it</span><span><b class="prv-sw" style="background:#C9B98F"></b>Not yet</span>' + (inv > 0 ? '<span><b class="prv-sw" style="background:#B3472F"></b>What you have today</span>' : '') + '</div>';
  }

  function render() {
    show('cfAdv', st.adv);
    var soft = null, softOpt = null, partial = null, g = {};
    var spec = {
      cfAge: { name: 'Your age', ex: '30', int: true, min: 16, max: 100, range: 'between 16 and 100' },
      cfRetAge: { name: 'The retirement age', ex: '65', int: true, min: 17, max: 100, range: 'between 17 and 100' },
      cfSpend: { name: 'The yearly spending', ex: '60000', pos: true },
      cfInv: { name: 'The amount invested', ex: '50000' },
      cfRate: { name: 'The yearly return', ex: '7', pc: true, max: 30, maxText: 'no more than 30%' },
      cfMonth: { name: 'The monthly saving', ex: '500', max: 10000000, maxText: 'no more than 10,000,000' },
      cfInfl: { name: 'The inflation rate', ex: '3', pc: true, max: 30, maxText: 'no more than 30%' },
      cfWr: { name: 'The withdrawal rate', ex: '4', pc: true, min: 0.5, max: 25, minText: 'at least 0.5%', maxText: 'no more than 25%' },
      cfLife: { name: 'The age to plan to', ex: '90', int: true, min: 18, max: 120, range: 'between 18 and 120' },
      cfPost: { name: 'The return after you retire', ex: '5', pc: true, max: 30, maxText: 'no more than 30%' },
      cfLeave: { name: 'The share left at the end', ex: '0', pc: true, max: 95, maxText: 'no more than 95%' },
      cfSs: { name: 'The benefit', ex: '24000' },
      cfSsAge: { name: 'The age it starts', ex: '67', int: true, min: 17, max: 100, range: 'between 17 and 100' },
      cfOth: { name: 'The other income', ex: '10000' },
      cfPart: { name: 'The part-time income', ex: '20000' },
      cfPartAge: { name: 'The age it stops', ex: '62', int: true, min: 17, max: 100, range: 'between 17 and 100' },
      cfRise: { name: 'The yearly rise', ex: '2', pc: true, max: 100, maxText: 'no more than 100%' },
      cfAfter: { name: 'The share you keep saving', ex: '0', pc: true, max: 100, maxText: 'no more than 100%' },
      cfLump: { name: 'The lump sum', ex: '50000', pos: true },
      cfLumpAge: { name: 'The age you receive it', ex: '45', int: true, min: 17, max: 100, range: 'between 17 and 100' }
    };
    var REQ = { cfAge: 1, cfRetAge: 1, cfSpend: 1 }, ids = Object.keys(spec);
    ids.forEach(function (id) {
      var opt = !REQ[id], r = read(id, spec[id]);
      if (r.msg) { if (opt) { if (!softOpt) softOpt = { msg: r.msg + ' It is left out for now.', at: id }; } else if (!soft) soft = { msg: r.msg, at: id }; }
      if (r.partial && !opt && !partial) partial = id;
      if (r.v !== undefined) g[id] = r.v;
    });
    var age = g.cfAge === undefined ? null : g.cfAge, R = g.cfRetAge === undefined ? null : g.cfRetAge, S = g.cfSpend === undefined ? null : g.cfSpend;
    var hasInv = g.cfInv !== undefined, inv = hasInv ? g.cfInv : 0, month = g.cfMonth === undefined ? 0 : g.cfMonth;
    var rN = (g.cfRate === undefined ? 7 : g.cfRate) / 100, iN = (g.cfInfl === undefined ? 3 : g.cfInfl) / 100, rr = E.real(rN, iN);
    var ready = age !== null && R !== null;
    /* notes that need no result */
    setNote('cfAgeNote', age !== null ? (R !== null && R > age ? 'You are ' + age + ' and plan to retire at ' + R + ', so there are ' + (R - age) + ' years to grow.' : 'Your age today. The years from now to your retirement age are the years your money can grow.') : 'Your age today. The years from now to your retirement age are the years your money can grow.');
    setNote('cfRetNote', R !== null ? (age !== null && R <= age ? 'The retirement age has to be after your age now.' : 'The age you plan to stop working and start living off your investments.') : 'The age you plan to stop working and start living off your investments.');
    setNote('cfInvNote', hasInv ? 'What your investments and retirement accounts are worth today, not cash you plan to spend.' : 'Optional. Type what you have invested to see how close you are to Coast FIRE. Empty means 0.');
    setNote('cfSpendNote', S !== null ? 'Counted in today’s money: the yearly spending is raised with inflation for you.' : 'What you expect to spend each year in retirement, in today’s money. About 70% to 90% of your income is a common start.');
    setNote('cfRateNote', g.cfRate !== undefined ? 'Your investments are taken to grow ' + pw(g.cfRate) + ' a year before inflation.' : 'Optional. The yearly growth before inflation. Empty means 7%.');
    setNote('cfMonthNote', g.cfMonth !== undefined ? (ready ? 'You save ' + m0(month) + ' a month now, in today’s money.' : 'Shown once the ages are typed.') : 'Optional. What you add each month. Empty means you add nothing, so growth does all the work.');
    var lifeOn = g.cfLife !== undefined && R !== null && g.cfLife > R;
    setNote('cfInflNote', g.cfInfl !== undefined ? 'Inflation of ' + pw(g.cfInfl) + ' a year is taken off the return, so every figure is in today’s money.' : 'Optional. Yearly price rises. Empty means 3%.');
    setNote('cfWrNote', g.cfWr !== undefined ? (lifeOn ? 'Not used while you plan to an age: the age below sets the target instead.' : 'The target is your yearly spending from savings divided by ' + pw(g.cfWr) + '.') : 'Optional. The share of your savings you take out each year. Empty means 4%, the 25-times rule.');
    setNote('cfLifeNote', g.cfLife !== undefined ? (R !== null && g.cfLife <= R ? 'The age to plan to has to be after your retirement age.' : 'The savings have to pay your spending from ' + (R === null ? 'retirement' : 'age ' + R) + ' to age ' + g.cfLife + '.') : 'Optional. Plan the money to last to this age instead of using a withdrawal rate.');
    setNote('cfPostNote', g.cfPost !== undefined ? (lifeOn ? 'After you retire your money is taken to grow ' + pw(g.cfPost) + ' a year before inflation.' : 'Used for the years before benefits start or part-time work stops. Empty means the same return as before.') : 'Optional. The yearly return once you have retired. Empty means the same as before.');
    setNote('cfLeaveNote', g.cfLeave !== undefined ? (lifeOn ? 'You leave ' + pw(g.cfLeave) + ' of the money at retirement untouched at age ' + g.cfLife + '.' : 'Type the age to plan to first; the share left only counts then.') : 'Optional. The share of the money to still have at the last age. Empty means 0%: spend it all.');
    setNote('cfSsNote', g.cfSs !== undefined ? 'Counted in today’s money and taken off what your savings must pay' + (g.cfSsAge !== undefined ? ' from age ' + g.cfSsAge + '.' : ' from the day you retire.') : 'Optional. Yearly Social Security or a pension, in today’s money.');
    setNote('cfSsAgeNote', g.cfSsAge !== undefined ? (g.cfSs !== undefined ? 'Until age ' + g.cfSsAge + ' your savings also pay that amount.' : 'Type the yearly benefit first.') : 'Optional. Empty means it starts the day you retire.');
    setNote('cfOthNote', g.cfOth !== undefined ? 'Income from the day you retire that lowers what savings must pay, in today’s money.' : 'Optional. Other yearly income in retirement, such as rent from a property.');
    setNote('cfPartNote', g.cfPart !== undefined ? (g.cfPartAge !== undefined ? 'You earn ' + m0(g.cfPart) + ' a year from retirement until age ' + g.cfPartAge + '.' : 'Type the age the part-time work stops.') : 'Optional. Part-time income in the first years of retirement, in today’s money.');
    setNote('cfPartAgeNote', g.cfPartAge !== undefined ? (g.cfPart !== undefined ? 'Part-time work stops at age ' + g.cfPartAge + '.' : 'Type the yearly part-time income first.') : 'Optional. The age the part-time work stops.');
    setNote('cfRiseNote', g.cfRise !== undefined ? (g.cfMonth !== undefined ? 'Your saving grows ' + pw(g.cfRise) + ' a year faster than inflation.' : 'Type what you save each month first.') : 'Optional. How much faster than inflation your saving grows each year. Empty means it only keeps up.');
    setNote('cfAfterNote', g.cfAfter !== undefined ? (g.cfMonth !== undefined ? 'After you reach Coast FIRE you keep ' + pw(g.cfAfter) + ' of your saving.' : 'Type what you save each month first.') : 'Optional. The share of your saving you keep once you coast. Empty means 0%: stop.');
    setNote('cfLumpNote', g.cfLump !== undefined ? (g.cfLumpAge !== undefined ? 'You receive ' + m0(g.cfLump) + ' at age ' + g.cfLumpAge + ', in today’s money.' : 'Type the age you receive it.') : 'Optional. An inheritance or sale you expect, in today’s money.');
    setNote('cfLumpAgeNote', g.cfLumpAge !== undefined ? (g.cfLump !== undefined ? 'It counts once you reach age ' + g.cfLumpAge + '.' : 'Type the lump sum first.') : 'Optional. The age you receive the lump sum.');
    var LABEL = 'Your Coast FIRE number';
    function none(msg, at) {
      $('cfLab').textContent = LABEL; $('cfBig').textContent = '—'; $('cfBig').parentNode.classList.remove('cc-long'); $('cfSub').textContent = msg; $('cfBody').style.display = 'none';
      $('cfMLab').textContent = LABEL; $('cfMVal').textContent = '—';
      setHint(soft ? soft.msg : (partial ? 'Finish the number.' : (at ? msg : (softOpt ? softOpt.msg : ''))), soft ? soft.at : (partial || at || (softOpt ? softOpt.at : null)));
    }
    if (soft || partial) { none(soft ? soft.msg : 'Finish typing the number.', null); return; }
    var miss = []; if (age === null) miss.push('your age'); if (R === null) miss.push('the age you want to retire'); if (S === null) miss.push('your yearly spending in retirement');
    if (miss.length) { none('Type ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.', null); return; }
    if (R <= age) { none('The retirement age has to be after your age now.', 'cfRetAge'); return; }
    /* optional cross-checks */
    var hintOpt = softOpt;
    var life = 0; if (g.cfLife !== undefined) { if (g.cfLife > R) life = g.cfLife; else if (!hintOpt) hintOpt = { msg: 'The age to plan to has to be after your retirement age. It is left out for now.', at: 'cfLife' }; }
    var lumpAge = null, lump = 0; if (g.cfLump !== undefined && g.cfLumpAge !== undefined) { if (g.cfLumpAge > age && g.cfLumpAge <= R) { lumpAge = g.cfLumpAge; lump = g.cfLump; } else if (!hintOpt) hintOpt = { msg: 'The lump sum has to arrive after today and by your retirement age. It is left out for now.', at: 'cfLumpAge' }; }
    var n = R - age, leave = life && g.cfLeave !== undefined ? g.cfLeave / 100 : 0;
    var post = g.cfPost === undefined ? rN : g.cfPost / 100, gp = E.real(post, iN);
    var P = { wr: (g.cfWr === undefined ? 4 : g.cfWr) / 100, life: life, leave: leave, g: gp, oth: g.cfOth === undefined ? 0 : g.cfOth, ss: g.cfSs === undefined ? 0 : g.cfSs, ssAge: g.cfSsAge === undefined ? null : g.cfSsAge, part: (g.cfPart !== undefined && g.cfPartAge !== undefined) ? g.cfPart : 0, partAge: (g.cfPart !== undefined && g.cfPartAge !== undefined) ? g.cfPartAge : null };
    var T = E.target(P, R, S);
    if (T === null) { none('Those assumptions cannot work: the share left at the end is too large for that return.', 'cfLeave'); return; }
    var coastNow = E.need(T, rr, n, 0);
    if (!isFinite(T) || T >= 1e15) { none('The target is above ' + cpk('1,000') + ' trillion. Lower the spending.', null); return; }
    setHint(hintOpt ? hintOpt.msg : '', hintOpt ? hintOpt.at : null);
    var rise = g.cfRise === undefined ? 0 : g.cfRise / 100, after = g.cfAfter === undefined ? 0 : g.cfAfter / 100;
    var pj = E.project(T, rr, n, { inv: inv, month: month, rise: rise, after: after, lump: lump, lumpAge: lumpAge, age: age });
    var prog = coastNow > 0 ? inv / coastNow * 100 : 100, coastK = pj.coastK, B_n = pj.B[n], surplus = B_n - T;
    var coasting = inv >= coastNow * (1 - 1e-12);
    var earliest = hasInv ? E.earliest(P, age, rr, inv, S, age + 1) : null;
    var maxS = hasInv ? E.maxSpend(P, R, age, rr, inv) : null;
    var big = coastNow <= 0 ? cf(0) : m0(coastNow); $('cfBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('cfLab').textContent = LABEL; $('cfBig').textContent = big;
    $('cfSub').textContent = (hasInv ? 'You have ' + m0(inv) + ': ' + pw(Math.min(prog, 1e9)) + ' of the way. ' : '') + 'To retire at ' + R + ' you need ' + m0(T) + ' in today’s money, ' + n + (n === 1 ? ' year' : ' years') + ' from now.';
    var tip;
    if (!hasInv) tip = 'Your target at age ' + R + ' is ' + m0(T) + '. You need ' + m0(coastNow) + ' invested today for growth alone to get there. Type what you have invested to see how close you are.';
    else if (coasting) tip = 'You can stop saving today: your ' + m0(inv) + ' is more than the ' + m0(coastNow) + ' you need, and growth alone takes it to ' + m0(inv * Math.pow(1 + rr, n)) + ' by age ' + R + '.';
    else if (coastK !== null) tip = 'Saving ' + m0(month) + ' a month you reach Coast FIRE at age ' + (age + coastK) + ', in ' + coastK + (coastK === 1 ? ' year' : ' years') + '. After that growth does the rest.';
    else if (month > 0) tip = 'At ' + m0(month) + ' a month you do not reach Coast FIRE before age ' + R + ': you finish ' + m0(T - B_n) + ' short of the ' + m0(T) + ' target.';
    else tip = 'You are ' + m0(coastNow - inv) + ' short of coasting. Type what you can save each month to see the age you get there.';
    $('cfTip').textContent = tip; $('cfBody').style.display = '';
    $('cfMLab').textContent = LABEL; $('cfMVal').textContent = coastNow >= 1e6 ? shortM(coastNow) : big;
    /* key numbers */
    var kr = [['Retirement target at age ' + R, m0(T)], ['Years to retirement', String(n)], ['Coast FIRE number today', m0(coastNow)]], kc = ['', '', 'prv-sum'];
    if (hasInv || month > 0) { kr.push(['Your savings at age ' + R, m0(B_n)]); kc.push(''); kr.push([surplus >= 0 ? 'Above the target by' : 'Short of the target by', m0(Math.abs(surplus))]); kc.push(''); }
    if (hasInv) {
      kr.push(['You have invested', m0(inv)]); kc.push('');
      kr.push(['Progress toward Coast FIRE', pf(Math.min(prog, 1e9))]); kc.push('');
      kr.push([coasting ? 'Above your coast number by' : 'Short of your coast number by', m0(Math.abs(inv - coastNow))]); kc.push('');
      kr.push(['Coast FIRE age', coastK === null ? 'Not before ' + R : (coastK === 0 ? 'Now, at ' + age : String(age + coastK))]); kc.push('');
      kr.push(['Yearly spending your savings support at ' + R, m0(maxS)]); kc.push('');
      kr.push(['Earliest retirement age you already coast to', earliest === null ? 'None yet' : String(earliest)]); kc.push('prv-sum');
    }
    tbl('cfKeyT', ['Item', 'Amount'], kr, kc);
    setNote('cfKeyKey', 'Everything is in today’s money: ' + pw(rr * 100) + ' a year after inflation' + (g.cfRate === undefined ? ' (7% return, ' + pw(iN * 100) + ' inflation)' : '') + '. ' + (life ? 'The target pays your spending to age ' + life + (leave > 0 ? ' and leaves ' + pw(leave * 100) + ' of it' : '') + '. ' : 'The target is your yearly spending from savings divided by ' + pw(P.wr * 100) + '. ') + (hasInv ? '“Spending your savings support” is the most you could spend each year at age ' + R + ' with no more saving.' : ''));
    /* chart 1 */
    drawCross(age, pj);
    setNote('cfChartKey', (month > 0 ? 'The green line adds ' + m0(month) + ' a month' + (rise ? ' rising ' + pw(rise * 100) + ' a year above inflation' : '') + '. ' : 'With no monthly saving the green line is just your money growing. ') + 'The dashed line is what you would need at each age for growth alone to reach ' + m0(T) + ' at ' + R + '.' + (coastK !== null && coastK > 0 ? ' They meet at age ' + (age + coastK) + '.' : (coastK === 0 ? ' You are already above it.' : '')));
    /* ladder chart + table */
    var bars = [], Rlist = [], rr0;
    for (rr0 = Math.max(age + 1, 40); rr0 <= Math.min(75, 100); rr0++) Rlist.push(rr0);
    if (Rlist.indexOf(R) < 0) { Rlist.push(R); Rlist.sort(function (a, b) { return a - b; }); }
    Rlist.forEach(function (Rx) { var Tx = E.target(P, Rx, S); bars.push({ R: Rx, c: Tx === null ? null : E.need(Tx, rr, Rx - age, 0) }); });
    bars = bars.filter(function (b) { return b.c !== null; });
    show('cfLadderWrap', bars.length > 1); if (bars.length > 1) { drawLadder(bars, inv, R); setNote('cfLadderKey', hasInv && inv > 0 ? (earliest === null ? 'Your ' + m0(inv) + ' does not yet cover the coast number for any retirement age.' : 'Your ' + m0(inv) + ' already covers the coast number for retiring at ' + earliest + ' or later. The outlined bar is your retirement age, ' + R + '.') : 'Each bar is the amount you would need invested today to retire at that age. Type what you have invested to see which ages you already reach.'); }
    var ages = [50, 55, 60, 65, 70].filter(function (a2) { return a2 > age; }); if (ages.indexOf(R) < 0) ages.push(R); ages.sort(function (a2, b2) { return a2 - b2; });
    tbl('cfAgesT', ['Retire at', 'Coast number', 'You have', 'Progress'], ages.map(function (Rx) { var Tx = E.target(P, Rx, S), c2 = Tx === null ? null : E.need(Tx, rr, Rx - age, 0); return ['Age ' + Rx + (Rx === R ? ' (yours)' : ''), c2 === null ? '—' : m0(c2), hasInv ? m0(inv) : '—', hasInv && c2 !== null ? (c2 > 0 ? pf(Math.min(inv / c2 * 100, 1e9)) : '100.00%') : '—']; }), ages.map(function (Rx) { return Rx === R ? 'prv-sum' : ''; }));
    /* returns */
    var rets = [4, 5, 6, 7, 8]; var yr = g.cfRate === undefined ? 7 : g.cfRate; if (rets.indexOf(yr) < 0) rets.push(yr); rets.sort(function (a2, b2) { return a2 - b2; });
    tbl('cfRetT', ['Yearly return', 'Coast number', 'Progress'], rets.map(function (rx) { var rrx = E.real(rx / 100, iN), gx = g.cfPost === undefined ? E.real(rx / 100, iN) : gp, Px = JSON.parse(JSON.stringify(P)); Px.g = gx; var Tx = E.target(Px, R, S), cx = Tx === null ? null : E.need(Tx, rrx, n, 0); return [pw(rx) + (rx === yr ? ' (yours)' : ''), cx === null ? '—' : m0(cx), hasInv && cx !== null ? (cx > 0 ? pf(Math.min(inv / cx * 100, 1e9)) : '100.00%') : '—']; }), rets.map(function (rx) { return rx === yr ? 'prv-sum' : ''; }));
    setNote('cfRetKey', 'Same spending, same inflation, a different yearly return. A lower return means you need more invested today.');
    /* coast sooner */
    var ys = [3, 5, 10].filter(function (y) { return y < n; }), cs = [];
    show('cfSoonWrap', ys.length > 0 && !coasting);
    if (ys.length && !coasting) {
      tbl('cfSoonT', ['Reach Coast FIRE in', 'Save a month', 'At age'], ys.map(function (y) { return [y + ' years', m0(E.monthlyFor(T, rr, n, y, inv)), String(age + y)]; }), null);
      setNote('cfSoonKey', 'The monthly amount is held flat in today’s money, with no lump sum and no yearly rise, and stops once you reach the coast number.');
    }
    void cs;
    /* year by year */
    var fut = st.fut, yrs = function (k) { return fut ? Math.pow(1 + iN, k) : 1; };
    var head = ['Age', 'Saved', 'Growth', 'Coast number', 'Balance'], rows = [];
    for (var k = 0; k <= n; k++) {
      var fk = yrs(k);
      if (k === 0) rows.push([String(age), '—', '—', m0(pj.need[0] * fk), m0(pj.B[0] * fk)]);
      else { var grw = pj.B[k - 1] * rr, sv = pj.B[k] - pj.B[k - 1] - grw; rows.push([String(age + k), m0(sv * fk), m0(grw * fk), m0(pj.need[k] * fk), m0(pj.B[k] * fk)]); }
    }
    var dd = null, hasDd = life > 0;
    if (hasDd) {
      dd = E.drawdown(P, R, S, B_n);
      rows.push(['After you retire', '', '', '', '']);
      dd.rows.forEach(function (r, j) { var fk2 = yrs(n + j + 1); rows.push([String(r.age), m0(-r.w * fk2), m0(r.gr * fk2), '—', m0(r.bal * fk2)]); });
    }
    tbl('cfSchT', head, rows, rows.map(function (r, j) { return (coastK !== null && j === coastK) ? 'prv-sum' : ''; }));
    $('cfFut').textContent = fut ? 'Show in today’s money' : 'Show in future money';
    setNote('cfSchKey', (fut ? 'Every figure is in future money, raised ' + pw(iN * 100) + ' a year. ' : 'Every figure is in today’s money. ') + (coastK !== null && coastK > 0 ? 'The shaded row is the age you reach Coast FIRE. ' : '') + (hasDd ? (dd.runOut === null ? 'After you retire the money lasts to age ' + life + '.' : 'After you retire the money runs out at age ' + dd.runOut + '.') : ''));
    /* copy + steps */
    $('cfCopyTxt').textContent = 'Coast FIRE number: ' + m0(coastNow) + ' invested today to retire at ' + R + ' on ' + m0(S) + ' a year (today’s money). ' + (hasInv ? 'You have ' + m0(inv) + ' (' + pw(prog) + '). ' : '') + 'Estimate from calcthis.co/coast-fire-calculator/';
    var how = [];
    how.push(life ? 'Spending from savings: ' + m0(S) + ' a year' + (P.oth ? ' less ' + m0(P.oth) + ' of other income' : '') + ' from age ' + R + ' to age ' + life + '. The money needed at ' + R + ' to pay that is ' + m0(T) + '.' : 'Retirement target = yearly spending from savings ÷ withdrawal rate = ' + m0(Math.max(0, S - P.oth - P.ss)) + ' ÷ ' + pw(P.wr * 100) + (P.ss > 0 ? ', plus what savings must pay before benefits start' : '') + (P.part > 0 ? ', less the part-time income' : '') + ' = ' + m0(T) + '.');
    how.push('Return after inflation = (1 + ' + pw(rN * 100) + ') ÷ (1 + ' + pw(iN * 100) + ') − 1 = ' + pf(rr * 100) + '.');
    how.push('Coast FIRE number = ' + m0(T) + ' ÷ (1 + ' + pf(rr * 100) + ')^' + n + ' = ' + m0(coastNow) + '.');
    if (hasInv) how.push('You have ' + m0(inv) + ', which is ' + pf(prog) + ' of ' + m0(coastNow) + '.');
    $('cfHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    fitTables();
  }
  function fitTables() { [].forEach.call(document.querySelectorAll('#cfBody table'), function (t) { t.classList.remove('prv-tight', 'prv-stack'); var wd = t.parentNode.clientWidth; if (!wd) return; function wide() { return t.getBoundingClientRect().width > wd + 0.5; } if (wide()) { t.classList.add('prv-tight'); if (wide()) t.classList.add('prv-stack'); } }); }

  $('cfAge').closest('.card').addEventListener('input', render);
  var FIELDS = ['cfAge', 'cfRetAge', 'cfInv', 'cfSpend', 'cfRate', 'cfMonth', 'cfInfl', 'cfWr', 'cfLife', 'cfPost', 'cfLeave', 'cfSs', 'cfSsAge', 'cfOth', 'cfPart', 'cfPartAge', 'cfRise', 'cfAfter', 'cfLump', 'cfLumpAge'];
  var ADVF = FIELDS.slice(6);
  $('cfFut').addEventListener('click', function () { st.fut = !st.fut; render(); });
  $('cfEx').addEventListener('click', function () {
    FIELDS.forEach(function (id) { $(id).value = ''; });
    $('cfAge').value = '30'; $('cfRetAge').value = '65'; $('cfInv').value = '50,000'; $('cfSpend').value = '60,000'; $('cfRate').value = '7'; $('cfMonth').value = '500'; render();
  });
  $('cfClear').addEventListener('click', function () { FIELDS.forEach(function (id) { $(id).value = ''; }); st.fut = false; render(); });
  $('cfAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('cfAdvBtn').classList.toggle('open', st.adv); $('cfAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced';
    if (!st.adv) ADVF.forEach(function (id) { $(id).value = ''; });
    render();
  });
  window.addEventListener('resize', fitTables);
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('cfCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('cfCur'));
    $('cfCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('cfCur').addEventListener('change', function () { st.cur = $('cfCur').value || 'USD'; $('cfCur').querySelector('.csel-val').textContent = st.cur; render(); });
  render();
};
/* COAST:END */
