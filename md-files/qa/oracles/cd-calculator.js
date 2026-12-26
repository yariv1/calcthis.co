/* ORACLE for cd-calculator: an INDEPENDENT re-implementation (never CalcThis.cdEngine). Typed from the definitions: balance = deposit x (1 + APY)^(months/12); a stated rate r compounded n times a year
   has APY (1 + r/n)^n - 1 (continuous: e^r - 1); interest paid out each month is the monthly rate that compounds to the APY; early penalty = p months of that interest on the deposit.
   Anchors typed by hand (calculator.net): 10,000 at 5% for 3 years = 11,576.25 (interest 1,576.25); 5% compounded monthly for 36 months = 11,614.72. */
module.exports = async function (ctx) {
  let seed = 20261228; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const grp = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, w) => grp(n, 0) + ' ' + w + (n === 1 ? '' : 's');
  const termText = (m) => { const r = Math.round(m * 100) / 100; if (r !== Math.floor(r)) return grp(r, 2) + ' months'; const y = Math.floor(r / 12), mm = r - 12 * y; if (y === 0) return plural(mm, 'month'); return plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : ''); };
  const N = { annual: 1, semi: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365, cont: 0 };
  const apyOf = (r, c) => (N[c] === 0 ? Math.exp(r) - 1 : Math.pow(1 + r / N[c], N[c]) - 1);
  const mr = (a) => Math.pow(1 + a, 1 / 12) - 1;
  const bal = (D, a, m) => D * Math.pow(1 + a, m / 12);
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const matures = (y, m, d, T) => { const whole = Math.floor(T + 1e-9), frac = T - whole, tot = y * 12 + (m - 1) + whole, yy = Math.floor(tot / 12), mo = tot % 12, dim = new Date(Date.UTC(yy, mo + 1, 0)).getUTCDate(), dd = Math.min(d, dim), o = new Date(Date.UTC(yy, mo, dd) + Math.round(frac * 30.4375) * 86400000); return MN[o.getUTCMonth()] + ' ' + o.getUTCDate() + ', ' + o.getUTCFullYear(); };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'var pl=function(sel){var e=document.querySelector(sel);return e?e.getAttribute("points").split(" ").length:0};' +
    'return {lab:g("cxLab"),big:g("cxBig"),sub:g("cxSub"),tip:g("cxTip"),hint:g("cxHint"),mlab:g("cxMLab"),mval:g("cxMVal"),body:document.getElementById("cxBody").style.display!=="none",' +
    'num:rows("cxNumT"),ew:rows("cxEwT"),cmp:rows("cxCmpT"),lad:rows("cxLadT"),sch:rows("cxSchT"),ewV:vis("cxEwWrap"),cmpV:vis("cxCmpWrap"),ladV:vis("cxLadWrap"),everyV:vis("cxEveryW"),everyT:g("cxEvery"),' +
    'curve:pl("#cxChart .cx-curve"),cash:pl("#cxChart .cx-cash"),gap:document.querySelectorAll("#cxChart .cx-gap").length,ewDot:document.querySelectorAll("#cxChart .cx-dot-ew").length,bars:document.querySelectorAll("#cxChart2 rect").length,best:document.querySelectorAll("#cxChart2 .cx-bar-best").length,' +
    'notes:{rate:g("cxRateNote"),dep:g("cxDepNote"),term:g("cxTermNote"),start:g("cxStartNote"),tax:g("cxTaxNote"),inf:g("cxInfNote"),goal:g("cxGoalNote"),ew:g("cxEwNote"),pen:g("cxPenNote"),nw:g("cxNewNote"),ren:g("cxRenNote"),renT:g("cxRenTNote"),b:g("cxBNote"),c:g("cxCNote"),roll:g("cxRollNote"),lad:g("cxLadNote"),ladR:g("cxLadRNote"),key:g("cxChartKey"),ewKey:g("cxEwKey"),cmpKey:g("cxCmpKey"),ladKey:g("cxLadKey"),goalKey:g("cxGoalKey")},' +
    'termLab:g("cxTermLab"),compV:vis("cxCompW")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("cxAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const cell = (rows, label, col) => { const r = row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  const apply = async (i) => {
    await ctx.click('cxClear');
    const a = [sseg('cxKind', i.kind), sseg('cxTU', i.tu), sset('cxPay', i.pay || 'comp'), sset('cxComp', i.comp || 'monthly'), sset('cxRate', i.rate), sset('cxDep', i.dep), sset('cxTerm', i.term)];
    ['cxStart', 'cxTax', 'cxInf', 'cxGoal', 'cxEw', 'cxPen', 'cxNew', 'cxRen', 'cxRenT', 'cxB', 'cxBT', 'cxC', 'cxCT', 'cxRoll', 'cxLadTot', 'cxLadR'].forEach((k) => { if (i[k] !== undefined) a.push(sset(k, i[k])); });
    if (i.ladN) a.push(sset('cxLadN', i.ladN));
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const tf = i.tu === 'years' ? 12 : 1, T = Number(i.term) * tf, D = Number(i.dep), pay = i.pay || 'comp', comp = i.comp || 'monthly';
    const apy = i.kind === 'apr' ? apyOf(Number(i.rate) / 100, comp) : Number(i.rate) / 100, m = mr(apy);
    const val = (t) => (pay === 'out' ? D + D * m * t : bal(D, apy, t));
    const endV = val(T), interest = endV - D;
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    eq(o.lab, pay === 'out' ? 'Total you get back' : 'Balance at maturity', tag + ' label');
    near(money(o.big), endV, tag + ' headline');
    near(money(cell(o.num, 'Deposit')), D, tag + ' deposit row');
    near(money(cell(o.num, pay === 'out' ? 'Interest paid out to you' : 'Interest earned')), interest, tag + ' interest row');
    near(money(cell(o.num, pay === 'out' ? 'Total you get back' : 'Balance at maturity')), endV, tag + ' balance row');
    near(pct(cell(o.num, 'APY')), Math.round(apy * 10000) / 100, tag + ' APY row', 0.0051 + apy * 100 * 1e-9);
    eq(cell(o.num, 'Term'), termText(T), tag + ' term row');
    near(pct(cell(o.num, 'Interest as a share')), Math.round(interest / endV * 10000) / 100, tag + ' interest share', 0.0051 + 1e-7);
    const stated = i.kind === 'apr' ? Number(i.rate) : 12 * mr(apy) * 0 + 12 * (Math.pow(1 + apy, 1 / 12) - 1) * 100;
    const srow = o.num.find((r) => /^Stated rate compounded/.test(r.t[0])); cmp++; if (!srow) bad(tag + ' no stated rate row'); else near(pct(srow.t[1]), Math.round(stated * 100) / 100, tag + ' stated rate', 0.0051 + stated * 1e-9);
    if (i.kind === 'apr') eq(srow.t[0], 'Stated rate compounded ' + { annual: 'annually', semi: 'twice a year', quarterly: 'quarterly', monthly: 'monthly', weekly: 'weekly', daily: 'daily', cont: 'continuously' }[comp], tag + ' stated label');
    if (i.cxStart) { const mm = /^(\d{4})-(\d+)-(\d+)$/.exec(i.cxStart); eq(cell(o.num, 'Matures on'), matures(+mm[1], +mm[2], +mm[3], T), tag + ' matures'); }
    else { cmp++; if (row(o.num, 'Matures on')) bad(tag + ' matures row without date'); }
    if (pay === 'out') near(money(cell(o.num, 'Interest paid out each month')), D * m, tag + ' monthly payout');
    const tax = i.cxTax === undefined ? null : Number(i.cxTax) / 100, infl = i.cxInf === undefined ? null : Number(i.cxInf) / 100;
    if (tax !== null) { near(money(cell(o.num, 'Tax on the interest')), interest * tax, tag + ' tax'); near(money(cell(o.num, pay === 'out' ? 'Total you keep after tax' : 'Balance after tax')), D + interest * (1 - tax), tag + ' after tax'); } else { cmp++; if (row(o.num, 'Tax on the interest')) bad(tag + ' tax row without tax'); }
    if (infl !== null) near(money(cell(o.num, 'Value in today’s money')), (tax !== null ? D + interest * (1 - tax) : endV) / Math.pow(1 + infl, T / 12), tag + ' real value'); else { cmp++; if (row(o.num, 'Value in today’s money')) bad(tag + ' real row without inflation'); }
    if (i.cxRen !== undefined) { const rt = i.cxRenT === undefined ? T : Number(i.cxRenT) * tf; near(money(cell(o.num, 'Balance after renewal')), bal(endV, Number(i.cxRen) / 100, rt), tag + ' renewal'); eq(row(o.num, 'Balance after renewal').t[0], 'Balance after renewal for ' + termText(rt), tag + ' renewal label'); } else { cmp++; if (row(o.num, 'Balance after renewal')) bad(tag + ' renewal row without rate'); }
    if (i.cxGoal !== undefined) { const G = Number(i.cxGoal); near(money(cell(o.num, 'Deposit needed')), G / Math.pow(1 + apy, T / 12), tag + ' deposit needed'); const at = cell(o.num, 'APY needed'); if (G <= D) eq(at, 'Your deposit already reaches it', tag + ' apy needed already'); else near(pct(at), Math.round((Math.pow(G / D, 12 / T) - 1) * 10000) / 100, tag + ' apy needed', 0.0051 + 1e-7); } else { cmp++; if (row(o.num, 'Deposit needed')) bad(tag + ' goal row without goal'); }
    const fd = cell(o.num, 'FDIC'); cmp++; if (D > 250000 ? !/^Over by/.test(fd) : fd !== 'Within the limit') bad(tag + ' FDIC row ' + fd); if (D > 250000) near(money(fd), D - 250000, tag + ' FDIC over');
    /* early withdrawal */
    const ewM = i.cxEw === undefined ? null : Number(i.cxEw), ewOk = ewM !== null && ewM < T;
    eq(o.ewV, ewOk, tag + ' early wrapper shown');
    cmp++; if (ewOk ? (o.gap !== 1 || o.ewDot !== 1 || o.cash < 2) : (o.gap !== 0 || o.ewDot !== 0 || o.cash !== 0)) bad(tag + ' chart marks gap ' + o.gap + ' dot ' + o.ewDot + ' cash ' + o.cash);
    cmp++; if (o.curve !== 49) bad(tag + ' curve points ' + o.curve);
    if (ewOk) {
      const pen = (i.cxPen === undefined ? 0 : Number(i.cxPen)) * D * m, Bm = val(ewM), cash = Math.max(0, Bm - pen), a2 = i.cxNew === undefined ? null : Number(i.cxNew) / 100;
      near(money(o.ew[0].t[1]), Bm, tag + ' ew balance'); near(money(cell(o.ew, 'Early withdrawal penalty')), pen, tag + ' penalty'); near(money(cell(o.ew, 'You receive')), cash, tag + ' you receive');
      near(money(cell(o.ew, pay === 'out' ? 'Total if you hold' : 'Balance if you hold')), endV, tag + ' hold'); near(money(cell(o.ew, 'Lost by cashing out')), endV - cash, tag + ' lost');
      if (a2 !== null) {
        const mv = cash * Math.pow(1 + a2, (T - ewM) / 12); near(money(cell(o.ew, 'Moved to a new CD')), mv, tag + ' moved'); near(money(cell(o.ew, 'Difference from staying')), mv - endV, tag + ' difference');
        const be = cell(o.ew, 'Months to break even');
        if (pay === 'out') eq(be, 'Not worked out while interest is paid out', tag + ' breakeven payout');
        else if (cash >= Bm) eq(be, a2 > apy ? 'Immediately' : 'Never: the new APY is not higher', tag + ' breakeven free');
        else if (!(a2 > apy) || cash <= 0) eq(be, 'Never: the new APY is not higher', tag + ' breakeven never');
        else { const k = 12 * Math.log(Bm / cash) / Math.log((1 + a2) / (1 + apy)); eq(be, (Math.round(k * 10) / 10) + ' months' + (k > T - ewM ? ', after the old CD would have matured' : ''), tag + ' breakeven'); }
      } else { cmp++; if (row(o.ew, 'Months to break even')) bad(tag + ' breakeven without new rate'); }
    }
    /* compare */
    const bOn = i.cxB !== undefined && i.cxBT !== undefined, cOn = i.cxC !== undefined && i.cxCT !== undefined;
    eq(o.cmpV, bOn || cOn, tag + ' compare wrapper');
    if (bOn || cOn) {
      const items = [{ n: 'CD A', a: apy, t: T }]; if (bOn) items.push({ n: 'CD B', a: Number(i.cxB) / 100, t: Number(i.cxBT) * tf }); if (cOn) items.push({ n: 'CD C', a: Number(i.cxC) / 100, t: Number(i.cxCT) * tf });
      const H = Math.max.apply(null, items.map((x) => x.t)), roll = i.cxRoll === undefined ? null : Number(i.cxRoll) / 100; let bi = 0;
      items.forEach((x, j) => { x.end = bal(bal(D, x.a, x.t), roll === null ? x.a : roll, H - x.t); x.int = x.end - D; if (j > 0 && x.int > items[bi].int + 1e-9) bi = j; });
      eq(o.cmp.length, items.length, tag + ' compare rows'); items.forEach((x, j) => { const r = o.cmp[j]; if (!r) return; eq(r.t[0], x.n, tag + ' cmp name'); near(pct(r.t[1]), Math.round(x.a * 10000) / 100, tag + ' cmp apy', 0.0051 + 1e-7); eq(r.t[2], termText(x.t), tag + ' cmp term'); near(money(r.t[3]), x.int, tag + ' cmp interest'); near(money(r.t[4]), x.end, tag + ' cmp balance'); eq(/prv-sum/.test(r.c), j === bi, tag + ' cmp best mark ' + j); });
      eq(o.bars, items.length, tag + ' bars'); eq(o.best, 1, tag + ' best bar');
    }
    /* ladder */
    const ladOn = i.cxLadTot !== undefined; eq(o.ladV, ladOn, tag + ' ladder wrapper');
    if (ladOn) {
      const n = Number(i.ladN || 5), tot = Number(i.cxLadTot); let rts = []; const given = i.cxLadR !== undefined && i.cxLadR.split(/[,;\s]+/).filter(Boolean).length === n && i.cxLadR.split(/[,;\s]+/).filter(Boolean).every((x) => /^[\d.]+$/.test(x) && Number(x) <= 100);
      if (given) rts = i.cxLadR.split(/[,;\s]+/).filter(Boolean).map((x) => Number(x) / 100); else for (let k = 0; k < n; k++) rts.push(apy);
      eq(o.lad.length, n + 1, tag + ' ladder rows'); let sumEnd = 0, sumA = 0;
      for (let k = 1; k <= n; k++) { const e = bal(tot / n, rts[k - 1], 12 * k); sumEnd += e; sumA += rts[k - 1]; const r = o.lad[k - 1]; if (!r) continue; eq(r.t[0], 'CD ' + k, tag + ' lad name'); near(pct(r.t[1]), Math.round(rts[k - 1] * 10000) / 100, tag + ' lad apy', 0.0051 + 1e-7); near(money(r.t[2]), tot / n, tag + ' lad amount'); eq(r.t[3], plural(k, 'year'), tag + ' lad matures'); near(money(r.t[4]), e, tag + ' lad balance'); }
      const w = o.lad[n]; if (w) { eq(w.t[0], 'Whole ladder', tag + ' lad total name'); near(money(w.t[2]), tot, tag + ' lad total'); near(money(w.t[4]), sumEnd, tag + ' lad sum'); near(pct(w.t[1]), Math.round(sumA / n * 10000) / 100, tag + ' lad avg', 0.0051 + 1e-7); }
    }
    /* schedule (by year) */
    const yrs = Math.ceil(T / 12 - 1e-9); eq(o.sch.length, yrs, tag + ' schedule rows');
    for (let j = 1; j <= yrs; j++) { const r = o.sch[j - 1]; if (!r) continue; const t0 = 12 * (j - 1), t1 = Math.min(12 * j, T); let lab = 'Year ' + j; if (t1 - t0 < 12 - 1e-9) lab += ' (' + termText(t1 - t0) + ')'; eq(r.t[0], lab, tag + ' sch label ' + j); near(money(r.t[1]), pay === 'out' ? D * m * (t1 - t0) : bal(D, apy, t1) - bal(D, apy, t0), tag + ' sch interest ' + j); near(money(r.t[2]), pay === 'out' ? D : bal(D, apy, t1), tag + ' sch balance ' + j); }
    eq(o.everyV, Math.ceil(T - 1e-9) > 1, tag + ' every toggle shown');
    if (endV < 1e5) eq(o.mval, o.big, tag + ' sticky');
  };

  const dep = () => pick([rnd(100, 9000, 2), rnd(1000, 90000, 0), 10000, 250000, 250001, rnd(100000, 900000, 2), 1]);
  const CASES = 220;
  await ctx.fill(); await openA();
  for (let t = 0; t < CASES; t++) {
    const tu = pick(['months', 'months', 'years']), kind = pick(['apy', 'apy', 'apr']);
    const term = tu === 'years' ? String(pick([1, 2, 3, 5, 1.5, 10, 0.5, 20])) : String(pick([1, 3, 6, 7.5, 9, 12, 18, 24, 36, 60, 120, 13]));
    const i = { kind, tu, rate: String(pick([0, 0.5, rnd(1, 7, 2), 4.25, 5, 12, 45])), dep: String(dep()), term, pay: pick(['comp', 'comp', 'out']), comp: pick(['annual', 'semi', 'quarterly', 'monthly', 'weekly', 'daily', 'cont']) };
    const T = Number(term) * (tu === 'years' ? 12 : 1), tfm = tu === 'years' ? 12 : 1;
    if (R() < 0.25) i.cxStart = pick(['2027-01-15', '2026-12-31', '2027-02-28', '2028-02-29']);
    if (R() < 0.3) i.cxTax = String(pick([0, 10, 24, 37]));
    if (R() < 0.3) i.cxInf = String(pick([0, 2.5, 3, 8]));
    if (R() < 0.25) i.cxGoal = String(pick([Number(i.dep) * 0.5, Number(i.dep) * 1.5, Number(i.dep) * 3, 15000]));
    if (R() < 0.35) { i.cxEw = String(pick([1, Math.max(1, Math.floor(T / 2)), Math.max(1, Math.floor(T) - 1), T, T + 5])); if (R() < 0.7) i.cxPen = String(pick([0, 1, 3, 6, 12])); if (R() < 0.6) i.cxNew = String(pick([1, 3, 5, 6, 8])); }
    if (R() < 0.25) { i.cxRen = String(pick([0, 2, 3.5, 6])); if (R() < 0.5) i.cxRenT = String(tu === 'years' ? pick([1, 2]) : pick([6, 12, 24])); }
    if (R() < 0.35) { i.cxB = String(pick([3, 4.5, 5.2])); i.cxBT = String(tu === 'years' ? pick([1, 2, 5]) : pick([6, 12, 24, 60])); if (R() < 0.5) { i.cxC = String(pick([2, 4.1, 6])); i.cxCT = String(tu === 'years' ? pick([1, 3]) : pick([3, 18, 36])); } if (R() < 0.5) i.cxRoll = String(pick([0, 3, 7])); }
    if (R() < 0.3) { i.cxLadTot = String(pick([1000, 50000, rnd(5000, 90000, 2), 1500000])); i.ladN = String(pick([2, 3, 4, 5])); if (R() < 0.5) i.cxLadR = Array.from({ length: Number(i.ladN) }, () => String(pick([3.5, 4, 4.25, 5]))).join(', '); }
    void tfm;
    await checkOne(i, 'rnd' + t);
  }
  /* anchors typed by hand */
  { curI = null; await ctx.fill(); await js([sseg('cxKind', 'apy'), sseg('cxTU', 'years'), sset('cxRate', '5'), sset('cxDep', '10000'), sset('cxTerm', '3')]); const o = await read(); runs++; eq(o.big, '$11,576.25', 'anchor calculator.net balance'); eq(cell(o.num, 'Interest earned'), '$1,576.25', 'anchor interest'); eq(o.sub, '$1,576.25 of interest earned in 3 years at 5.00% APY', 'anchor sub'); }
  { await ctx.fill(); await js([sseg('cxKind', 'apr'), sset('cxComp', 'monthly'), sset('cxRate', '5'), sset('cxDep', '10000'), sset('cxTerm', '36')]); const o = await read(); runs++; eq(o.big, '$11,614.72', 'anchor 5% monthly'); eq(cell(o.num, 'APY'), '5.12%', 'anchor APY of 5% monthly'); eq(o.compV, true, 'compounding shown for stated rate'); }
  { await ctx.fill(); const o = await read(); runs++; eq(o.compV, false, 'compounding hidden for APY'); }
  /* every month toggle */
  { await ctx.fill(); await js([sset('cxTerm', '18')]); await ctx.click('cxEvery'); const o = await read(); runs++; eq(o.sch.length, 18, 'monthly rows'); eq(o.everyT, 'Show by year', 'toggle text'); near(money(o.sch[17].t[2]), bal(10000, 0.05, 18), 'monthly last balance'); near(money(o.sch[0].t[1]), bal(10000, 0.05, 1) - 10000, 'monthly first interest'); await js([sset('cxTerm', '600')]); const p = await read(); runs++; eq(p.sch.length, 360, 'monthly cap'); await ctx.click('cxEvery'); const q = await read(); runs++; eq(q.sch.length, 50, 'yearly after toggle back'); }
  /* hostile, prerequisites and hints */
  await ctx.fill(); await openA();
  { const hint = async (a, re, tag) => { await js(a); const o = await read(); runs++; cmp++; if (!re.test(o.hint + ' ' + o.sub + ' ' + Object.values(o.notes).join(' '))) bad(tag + ': ' + JSON.stringify([o.hint, o.sub])); return o; };
    let o = await hint([sset('cxRate', '101')], /no more than 100%/, 'rate 101'); cmp++; if (o.body) bad('rate 101 kept the result');
    o = await hint([sset('cxRate', '5'), sset('cxDep', '0')], /must be more than 0/, 'deposit 0'); cmp++; if (o.body) bad('deposit 0 kept the result');
    o = await hint([sset('cxDep', 'abc')], /plain number/, 'deposit junk');
    o = await hint([sset('cxDep', '10000'), sset('cxTerm', '601')], /no more than 600 months/, 'term 601');
    await js([sseg('cxTU', 'years'), sset('cxTerm', '51')]); o = await read(); runs++; cmp++; if (!/no more than 50 years/.test(o.hint)) bad('term 51 years ' + o.hint);
    await js([sset('cxTerm', '-1')]); o = await read(); runs++; cmp++; if (!/cannot be negative/.test(o.hint)) bad('negative term ' + o.hint);
    await js([sseg('cxTU', 'months'), sset('cxTerm', '36')]); o = await read(); runs++; cmp++; if (!o.body) bad('did not recover after junk');
    o = await hint([sset('cxTax', 'zz')], /plain number/, 'junk tax'); cmp++; if (!o.body) bad('junk optional tax hid the result'); await js([sset('cxTax', '')]);
    o = await hint([sset('cxStart', 'next week')], /opening date needs a form/, 'junk date'); cmp++; if (!o.body) bad('junk date hid the result'); await js([sset('cxStart', '2027-02-30')]); o = await read(); runs++; cmp++; if (!/opening date needs a form/.test(o.hint)) bad('impossible date ' + o.hint); await js([sset('cxStart', '')]);
    o = await hint([sset('cxPen', '3')], /Type the month you cash out first/, 'penalty without month'); eq(o.notes.pen, 'Type the month you cash out first.', 'pen note'); await js([sset('cxPen', '')]);
    o = await hint([sset('cxNew', '6')], /Type the month you cash out first/, 'new rate without month'); eq(o.notes.nw, 'Type the month you cash out first.', 'new note'); await js([sset('cxNew', '')]);
    await js([sset('cxEw', '36')]); o = await read(); runs++; cmp++; if (o.ewV || !/not before maturity/.test(o.notes.ew)) bad('ew at maturity ' + o.notes.ew); await js([sset('cxPen', '3')]); o = await read(); runs++; eq(o.notes.pen, 'Type a month before maturity first.', 'pen note when ew too late'); await js([sset('cxEw', ''), sset('cxPen', '')]);
    await js([sset('cxRenT', '12')]); o = await read(); runs++; eq(o.notes.renT, 'Type the renewal APY first.', 'renT without ren'); await js([sset('cxRenT', '')]);
    await js([sset('cxBT', '24')]); o = await read(); runs++; eq(o.notes.b, 'Type the APY for CD B too.', 'BT without B'); await js([sset('cxBT', ''), sset('cxB', '4')]); o = await read(); runs++; eq(o.notes.b, 'Type the term for CD B too.', 'B without BT'); eq(o.cmpV, false, 'incomplete compare hidden'); await js([sset('cxB', '')]);
    await js([sset('cxRoll', '3')]); o = await read(); runs++; eq(o.notes.roll, 'Add CD B or CD C to compare first.', 'roll without compare'); await js([sset('cxRoll', '')]);
    await js([sset('cxLadR', '4, 4, 4, 4, 4')]); o = await read(); runs++; eq(o.notes.ladR, 'Type the amount to split first.', 'ladder rates without total'); await js([sset('cxLadTot', '50000'), sset('cxLadR', '4, 4')]); o = await read(); runs++; cmp++; if (!/Type 5 rates for the 5 rungs/.test(o.hint)) bad('ladder rate count hint ' + o.hint); eq(o.lad.length, 6, 'ladder uses the APY when rates are wrong'); await js([sset('cxLadR', '4,x,4,4,4')]); o = await read(); runs++; cmp++; if (!/plain numbers up to 100/.test(o.hint)) bad('ladder junk hint ' + o.hint); await js([sset('cxLadTot', ''), sset('cxLadR', '')]);
    await js([sset('cxRate', ''), sset('cxTax', '24'), sset('cxGoal', '15000'), sset('cxInf', '3')]); o = await read(); runs++; eq(o.notes.tax, 'Shown once the rate, the deposit and the term are typed.', 'tax note without main'); eq(o.notes.inf, 'Shown once the rate, the deposit and the term are typed.', 'inf note without main'); eq(o.notes.goal, 'Shown once the rate, the deposit and the term are typed.', 'goal note without main'); eq(o.sub, 'Type the APY.', 'prompt when the rate is missing'); await js([sset('cxTax', ''), sset('cxGoal', ''), sset('cxInf', ''), sset('cxRate', '5')]);
    await js([sset('cxRate', '4.25')]); o = await read(); runs++; eq(o.notes.rate, '4.25% APY = ' + (Math.round(12 * (Math.pow(1.0425, 1 / 12) - 1) * 10000) / 100).toFixed(2) + '% stated rate compounded monthly.', 'rate note');
    await js([sset('cxRate', '9999')]); o = await read(); runs++; await js([sset('cxRate', '5')]);
    await js([sset('cxDep', '999999999999'), sseg('cxTU', 'years'), sset('cxTerm', '50'), sset('cxRate', '100')]); o = await read(); runs++; cmp++; if (!/above \$1,000 trillion|\$/.test(o.sub + o.big)) bad('huge result ' + o.sub + o.big); await js([sseg('cxTU', 'months'), sset('cxTerm', '36'), sset('cxDep', '10000'), sset('cxRate', '5')]);
  }
  /* currency: no stray dollar sign, no FDIC row outside USD */
  { await ctx.fill(); await js([sset('cxDep', '300000'), sset('cxCur', 'EUR')]); const o = await read(); runs++; cmp++; if (/\$/.test(o.big + o.sub + o.tip + o.mval + JSON.stringify(o.num))) bad('dollar sign in euro mode ' + o.big); cmp++; if (row(o.num, 'FDIC')) bad('FDIC row in euro mode'); await js([sset('cxCur', 'USD')]); }
  await ctx.fill();
  return { runs, fails, cmp };
};
