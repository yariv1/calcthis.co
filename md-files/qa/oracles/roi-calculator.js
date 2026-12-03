/* ORACLE for roi-calculator: an INDEPENDENT re-implementation (never CalcThis.roEngine). Typed from the standard definitions (Wikipedia: Return on investment, Compound annual growth rate,
   Capitalization rate): ROI = (final - invested) / invested; annualized = (1 + ROI)^(1/years) - 1 with 365.25-day years; with payments the yearly rate solves sum(c_k (1+r)^(T-t_k)) = final by
   bisection on r (a different solver from the page); rental: NOI = rent x 12 x (1 - vacancy) - expenses x 12, cap = NOI / price, cash-on-cash = (NOI - 12 x loan payment) / cash in;
   marketing: ROI = (revenue x margin - spend) / spend. Compared with what the page DISPLAYS over many random runs of the three modes. Anchors typed by hand: 1,000 -> 2,000 in 4 years = 100% and
   18.92%; calculator.net 18.53% over 4.077 years; 600 -> 800 in 3 years = 33.33% and 10.06%. */
module.exports = async function (ctx) {
  let seed = 20261205; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0;
  let curI = null; const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const rel = (got, exp, tag) => { cmp++; if (got !== exp && !(Math.abs(got - exp) <= Math.max(0.0105, Math.abs(exp) * 1e-9))) bad(tag + ' got ' + got + ' expected ' + exp); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pctT = (t) => { t = String(t); if (/over 1,000,000%/.test(t)) return Infinity; if (/under −1,000,000%/.test(t)) return -Infinity; const m = t.replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const PER = { weekly: 52, biweekly: 26, monthly: 12, semi: 2, annual: 1 };
  const yearsOf = (t, u) => (u === 'months' ? t / 12 : u === 'days' ? t / 365.25 : t);
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const UTC = (s) => { let m; if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5; if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) return Date.UTC(+m[3], +m[1] - 1, +m[2]) / 864e5; return NaN; };

  /* ---- expected values ---- */
  const expInv = (i) => {
    let years = i.t > 0 ? yearsOf(i.t, i.tu) : null; let dayCount = null;
    if (i.d1 !== undefined && i.d2 !== undefined) { const a = UTC(i.d1), b = UTC(i.d2); if (b > a) { dayCount = b - a; years = dayCount / 365.25; } }
    const p = PER[i.freq] || 0, n = (i.add > 0 && p && years) ? Math.floor(years * p + 1e-9) : 0, addTot = (i.add || 0) * n;
    let inv = i.inv === undefined ? undefined : i.inv + addTot, ret = i.ret, gain = i.gain, pct = i.pct;
    if (inv !== undefined && ret !== undefined) { let r = ret + (i.inc || 0) - (i.cost || 0); if ((i.tax || 0) > 0 && r > inv) r -= (r - inv) * i.tax / 100; ret = r < 0 ? 0 : r; }
    let used;
    if (inv !== undefined) {
      if (ret !== undefined) used = ['inv', 'ret']; else if (gain !== undefined) { used = ['inv', 'gain']; ret = inv + gain; } else if (pct !== undefined) { used = ['inv', 'pct']; ret = inv * (1 + pct / 100); } else return { err: 'few' };
    } else if (ret !== undefined && gain !== undefined) { used = ['ret', 'gain']; inv = ret - gain; }
    else if (ret !== undefined && pct !== undefined) { if (pct <= -100) return { err: 'pct' }; used = ['ret', 'pct']; inv = ret / (1 + pct / 100); }
    else if (gain !== undefined && pct !== undefined) { if (pct === 0) return { err: 'zero' }; used = ['gain', 'pct']; inv = gain / (pct / 100); ret = inv + gain; }
    else return { err: 'few' };
    if (!(inv > 0)) return { err: 'inv' };
    if (ret < -1e-9) return { err: 'ret' };
    if (ret < 0) ret = 0;
    const initial = inv - addTot; if (initial <= 0) return { err: 'initial' };
    const g = ret - inv, roi = g / inv * 100; let ann = null;
    if (years) {
      if (n > 0) {
        const flows = [[0, initial]]; for (let k = 1; k <= n; k++) flows.push([k / p, i.add]);
        const f = (r) => flows.reduce((s, q) => s + q[1] * Math.pow(1 + r, years - q[0]), 0) - ret;
        let lo = -0.999999999, hi = 1e6; if (f(lo) >= 0) ann = -100; else { for (let it = 0; it < 300; it++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; } ann = (lo + hi) / 2 * 100; }
      } else ann = (1 + roi / 100) <= 0 ? -100 : (Math.pow(1 + roi / 100, 1 / years) - 1) * 100;
    }
    return { inv, ret, gain: g, pct: roi, used, years, dayCount, n, addTot, initial, ann };
  };
  const expRent = (i) => {
    const gross = i.rent * 12, eff = gross * (1 - (i.vac || 0) / 100), noi = eff - (i.exp || 0) * 12;
    const loanOk = i.down !== undefined && i.down < i.price && i.rate !== undefined && i.term !== undefined && i.down <= i.price;
    const loan = loanOk ? i.price - i.down : 0, r = (i.rate || 0) / 1200, n = (i.term || 0) * 12;
    const pay = loan > 0 ? (r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n))) : 0;
    const cashIn = i.price - loan + (i.cost || 0), flow = noi - pay * 12;
    return { gross, eff, noi, cap: noi / i.price * 100, yld: gross / i.price * 100, loan, pay, cashIn, flow, coc: cashIn > 0 ? flow / cashIn * 100 : null, payback: flow > 0 && cashIn > 0 ? cashIn / flow : null };
  };
  const expMkt = (i) => { const m = (i.margin === undefined ? 100 : i.margin) / 100, profit = i.rev * m - i.spend; return { profit, roi: profit / i.spend * 100, roas: i.rev / i.spend, be: i.spend / m, need: i.target === undefined ? null : i.spend * (1 + i.target / 100) / m, m }; };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("roLab"),big:g("roBig"),sub:g("roSub"),tip:g("roTip"),body:vis("roBody"),hint:g("roHint"),mlab:g("roMLab"),mval:g("roMVal"),num:rows("roNumT"),tgt:rows("roTargetT"),cmp:rows("roCmpT"),rt:rows("rtT"),mk:rows("mkT"),tgtVis:vis("roTargetWrap"),cmpVis:vis("roCmpWrap"),sprVis:vis("roSpreadWrap"),barSegs:document.querySelectorAll("#roBar .ro-seg").length,spark:document.querySelectorAll("#roSpread svg polyline").length,cmpRows:document.querySelectorAll("#roCmpBar .ro-cmp-r").length};' +
    '["roInv","roRet","roGain","roPct","roT","roD1","roD2","roInc","roCost","roTax","roAdd","roTarget","roBI","roBR","roBT","roCI","roCR","roCT","rtPrice","rtRent","rtCost","rtExp","rtVac","rtDown","rtRate","rtTerm","mkSpend","mkRev","mkMargin","mkTarget"].forEach(function(i){o[i+"Note"]=g(i+"Note")});o.barKey=g("roBarKey");o.spreadKey=g("roSpreadKey");o.cmpKey=g("roCmpKey");return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("roAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const ALLIDS = ['roInv', 'roRet', 'roGain', 'roPct', 'roT', 'roD1', 'roD2', 'roInc', 'roCost', 'roTax', 'roAdd', 'roTarget', 'roBI', 'roBR', 'roBT', 'roCI', 'roCR', 'roCT', 'rtPrice', 'rtRent', 'rtCost', 'rtExp', 'rtVac', 'rtDown', 'rtRate', 'rtTerm', 'mkSpend', 'mkRev', 'mkMargin', 'mkTarget'];
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const clearAll = () => ALLIDS.map((id) => sset(id, ''));
  const money2 = (x) => String(Math.round(x * 100) / 100);

  /* ---------- investment mode ---------- */
  const applyInv = async (i) => {
    const a = clearAll(); a.push(sseg('roMode', 'inv'), sseg('roTU', i.tu || 'years'), sset('roAddF', i.freq || 'none'));
    [['inv', 'roInv'], ['ret', 'roRet'], ['gain', 'roGain'], ['pct', 'roPct'], ['t', 'roT'], ['d1', 'roD1'], ['d2', 'roD2'], ['inc', 'roInc'], ['cost', 'roCost'], ['tax', 'roTax'], ['add', 'roAdd'], ['target', 'roTarget']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    await js(a);
  };
  const checkInv = async (i, tag) => {
    curI = i; await applyInv(i); const o = await read(); runs++; const e = expInv(i);
    if (e.err) { cmp++; if (o.body) bad(tag + ' result shown for ' + e.err + ' ' + JSON.stringify(i)); cmp++; if (!/Type|must|cannot|An ROI|The amount|Finish/.test(o.sub)) bad(tag + ' no explanation ' + e.err + ': ' + o.sub); return; }
    cmp++; if (!o.body) { bad(tag + ' result hidden ' + JSON.stringify(i) + ' hint ' + o.hint + ' sub ' + o.sub); return; }
    const bigP = pctT(o.big);
    if (Math.abs(e.pct) >= 1e6) { cmp++; if (!/over 1,000,000%|under/.test(o.big)) bad(tag + ' huge pct ' + o.big); }
    else near(bigP, e.pct, tag + ' ROI', 0.0051 + Math.abs(e.pct) * 1e-12);
    cmp++; if (o.mval !== o.big) bad(tag + ' sticky bar ' + o.mval + ' vs ' + o.big);
    const gl = cell(o.num, e.gain >= 0 ? 'Gain' : 'Loss'); cmp++; if (gl === undefined) bad(tag + ' no gain/loss row'); else near(money(gl), e.gain, tag + ' gain row');
    near(money(cell(o.num, 'Total you put in')), e.inv, tag + ' total in');
    near(pctT(cell(o.num, 'ROI')), e.pct, tag + ' ROI row', 0.0051 + Math.abs(e.pct) * 1e-12);
    const fv = (o.num.find((x) => x[0].indexOf('Final value') === 0 && x[0].indexOf('you typed') < 0) || [])[1]; cmp++; if (fv === undefined) bad(tag + ' no final value row'); else near(money(fv), e.ret, tag + ' final value row');
    cmp++; const mm = cell(o.num, 'Money multiple'); if (mm === undefined || Math.abs(parseFloat(mm) - e.ret / e.inv) > 0.0051 + e.ret / e.inv * 1e-12) bad(tag + ' multiple ' + mm + ' vs ' + (e.ret / e.inv));
    if (e.ann !== null) {
      const av = cell(o.num, e.n > 0 ? 'Yearly rate' : 'Annualized ROI'); cmp++;
      if (av === undefined) bad(tag + ' no annualized row'); else if (Math.abs(e.ann) >= 1e6) { if (!/over|under|%/.test(av)) bad(tag + ' ann huge'); } else near(pctT(av), e.ann, tag + ' annualized', 0.0051 + Math.abs(e.ann) * 1e-9);
      cmp++; if (!o.sprVis && e.pct > -100 && e.ann < 1e6) bad(tag + ' spread picture hidden');
    } else { cmp++; if (cell(o.num, 'Annualized ROI') !== undefined || cell(o.num, 'Yearly rate') !== undefined) bad(tag + ' annualized shown without time'); }
    cmp++; if (o.barSegs !== 2) bad(tag + ' bar segments ' + o.barSegs);
    /* field notes */
    ['roInv', 'roRet', 'roGain', 'roPct'].forEach((id, k) => {
      const key = ['inv', 'ret', 'gain', 'pct'][k], typed = i[key] !== undefined, note = o[id + 'Note'];
      cmp++; if (typed && e.used.indexOf(key) >= 0 && !/^Used:/.test(note)) bad(tag + ' ' + id + ' note ' + note);
      cmp++; if (typed && e.used.indexOf(key) < 0 && !/^Not used/.test(note)) bad(tag + ' ' + id + ' unused note ' + note);
      cmp++; if (!typed && !/^Worked out from the others/.test(note)) bad(tag + ' ' + id + ' empty note ' + note);
    });
    if (i.target !== undefined && e.years) {
      cmp++; const need = e.inv * Math.pow(1 + i.target / 100, e.years); if (!o.tgtVis) bad(tag + ' target hidden'); else near(money(cell(o.tgt, 'You would need to end with')), need, tag + ' target need');
    }
  };
  const rnd2 = (a, b) => Math.round((a + R() * (b - a)) * 100) / 100;
  const genInv = () => {
    const i = {}, inv = pick([rnd2(1, 50000), rnd2(0.5, 5), rnd2(1000, 3e6), pick([100, 1000, 25000])]), mult = pick([0.1, 0.5, 0.9, 1, 1.15, 1.5, 2, 5, 40]);
    const ret = Math.round(inv * mult * 100) / 100, gain = Math.round((ret - inv) * 100) / 100, pct = Math.round((ret / inv - 1) * 10000) / 100;
    const mode = ri(0, 8);
    if (mode <= 3) { i.inv = inv; i.ret = ret; } else if (mode === 4) { i.inv = inv; i.gain = gain; } else if (mode === 5) { i.inv = inv; i.pct = pct; } else if (mode === 6) { i.ret = ret; i.gain = gain; } else if (mode === 7) { i.ret = ret; i.pct = pct; } else { i.gain = gain; i.pct = pct || 10; }
    if (R() < 0.25) { const extra = pick(['ret', 'gain', 'pct']); if (extra === 'ret') i.ret = i.ret === undefined ? ret : i.ret; if (extra === 'gain' && i.gain === undefined) i.gain = gain; if (extra === 'pct' && i.pct === undefined) i.pct = pct; }
    const tm = ri(0, 9);
    if (tm <= 5) { i.tu = pick(['years', 'months', 'days']); i.t = i.tu === 'years' ? pick([0.5, 1, 2, 4, 4.077, 10, 25.5]) : i.tu === 'months' ? pick([1, 6, 18, 30, 120]) : pick([1, 30, 365, 1489, 4000]); }
    else if (tm === 6) { const y = ri(2000, 2020), d = ri(1, 28); i.d1 = y + '-' + ri(1, 12) + '-' + d; i.d2 = (y + ri(1, 5)) + '-' + ri(1, 12) + '-' + d; i.t = pick([undefined, 3]); }
    if (R() < 0.3 && i.inv !== undefined && i.ret !== undefined) { i.inc = pick([0, 50, 200]); i.cost = pick([0, 25, 150]); i.tax = pick([0, 15, 30]); }
    if (R() < 0.25) { i.add = pick([10, 100, 250, 1500]); i.freq = pick(['weekly', 'biweekly', 'monthly', 'semi', 'annual', 'none']); }
    if (R() < 0.15) i.target = pick([5, 10, 25]);
    return i;
  };

  /* anchors */
  await ctx.fill(); await openA();
  await checkInv({ inv: 1000, ret: 2000, t: 4, tu: 'years' }, 'anchor 1');
  { const o = await read(); near(pctT(o.big), 100, 'anchor ROI 100%'); near(pctT(cell(o.num, 'Annualized ROI')), 18.9207, 'anchor annualized 18.92%', 0.0051); }
  await checkInv({ inv: 1000, ret: 2000, t: 4.077, tu: 'years' }, 'anchor calc.net');
  { const o = await read(); near(pctT(cell(o.num, 'Annualized ROI')), 18.53, 'anchor calculator.net 18.53%', 0.0051); }
  await checkInv({ inv: 600, ret: 800, t: 3, tu: 'years' }, 'anchor 600');
  { const o = await read(); near(pctT(o.big), 33.33, 'anchor 33.33%', 0.0051); near(pctT(cell(o.num, 'Annualized ROI')), 10.06, 'anchor 10.06%', 0.0051); }
  /* random investment runs */
  for (let k = 0; k < 160; k++) await checkInv(genInv(), 'inv#' + k);

  /* compare */
  await ctx.fill(); await openA();
  await js(clearAll().concat([sset('roInv', '1000'), sset('roRet', '1150'), sset('roT', '1'), sset('roBI', '600'), sset('roBR', '800'), sset('roBT', '3'), sset('roCI', '2000'), sset('roCR', '2200'), sset('roCT', '0.5')]));
  { const o = await read(); runs++; cmp++; if (!o.cmpVis || o.cmpRows !== 3) bad('compare rows ' + o.cmpRows + ' vis ' + o.cmpVis);
    const A = Math.pow(1.15, 1) - 1, B = Math.pow(800 / 600, 1 / 3) - 1, C = Math.pow(1.1, 2) - 1, want = [['Your investment', A * 100], ['Investment B', B * 100], ['Investment C', C * 100]].sort((x, y) => y[1] - x[1]);
    cmp++; if (o.cmp.length && o.cmp[o.cmp.length - 1][0] === undefined) bad('compare table');
    ['Your investment', 'Investment B', 'Investment C'].forEach((nm, idx) => { const r = o.cmp.find((x) => x[0] === nm), exp = [A, B, C][idx] * 100; cmp++; if (!r) bad('compare row ' + nm); else near(pctT(r[3]), exp, 'compare ' + nm, 0.0051); });
    cmp++; if (!/Ranked by the yearly rate/.test(o.cmpKey)) bad('compare key ' + o.cmpKey);
    cmp++; if (!/Yearly rate/.test(o.roBTNote) || !/Compared below/.test(o.roBINote)) bad('compare notes ' + o.roBTNote + ' | ' + o.roBINote);
    void want; }
  await ctx.set('roCT', ''); { const o = await read(); runs++; cmp++; if (!/Ranked by total ROI/.test(o.cmpKey)) bad('compare key without years ' + o.cmpKey); }
  await ctx.set('roBI', ''); { const o = await read(); runs++; cmp++; if (!/Type its amount invested too/.test(o.roBRNote)) bad('B final without invested ' + o.roBRNote); }
  await ctx.set('roBI', '0'); { const o = await read(); runs++; cmp++; if (!/must be above zero/.test(o.roBINote)) bad('B invested zero ' + o.roBINote); }

  /* ---------- rental mode ---------- */
  const rentRun = async (i, tag) => {
    const a = clearAll(); a.push(sseg('roMode', 'rent'));
    [['price', 'rtPrice'], ['rent', 'rtRent'], ['cost', 'rtCost'], ['exp', 'rtExp'], ['vac', 'rtVac'], ['down', 'rtDown'], ['rate', 'rtRate'], ['term', 'rtTerm']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    await js(a); const o = await read(); runs++;
    const ok = i.price > 0 && i.rent !== undefined;
    if (!ok) { cmp++; if (o.body) bad(tag + ' rental result with no price/rent'); return; }
    cmp++; if (!o.body) { bad(tag + ' rental hidden ' + JSON.stringify(i) + ' ' + o.hint); return; }
    const downEff = i.down !== undefined && i.down > i.price ? undefined : i.down;
    const e = expRent(Object.assign({}, i, { down: downEff }));
    near(money(cell(o.rt, 'Net operating income')), e.noi, tag + ' NOI'); near(pctT(cell(o.rt, 'Cap rate')), e.cap, tag + ' cap', 0.0051 + Math.abs(e.cap) * 1e-12); near(pctT(cell(o.rt, 'Gross yield')), e.yld, tag + ' yield', 0.0051 + Math.abs(e.yld) * 1e-12);
    near(money(cell(o.rt, 'Cash you put in')), e.cashIn, tag + ' cash in');
    near(money(cell(o.rt, e.loan > 0 ? 'Cash flow after the loan' : 'Cash flow (no loan)')), e.flow, tag + ' flow');
    if (e.loan > 0) near(money(cell(o.rt, 'Loan of')), e.pay, tag + ' payment');
    if (e.coc !== null) { near(pctT(cell(o.rt, 'Cash-on-cash ROI')), e.coc, tag + ' coc', 0.0051 + Math.abs(e.coc) * 1e-12); cmp++; if (!/^Cash-on-cash ROI$/.test(o.lab)) bad(tag + ' label ' + o.lab); near(pctT(o.big), e.coc, tag + ' big coc', 0.0051 + Math.abs(e.coc) * 1e-12); }
    else { cmp++; if (!/^Cap rate$/.test(o.lab)) bad(tag + ' label cap ' + o.lab); near(pctT(o.big), e.cap, tag + ' big cap', 0.0051 + Math.abs(e.cap) * 1e-12); }
    cmp++; const pb = cell(o.rt, 'Years to get the cash back'); if (e.payback === null ? pb !== '—' : Math.abs(parseFloat(pb) - e.payback) > 0.0006 + e.payback * 1e-9) bad(tag + ' payback ' + pb + ' vs ' + e.payback);
    cmp++; if (o.mval !== o.big) bad(tag + ' rental sticky ' + o.mval + ' vs ' + o.big);
  };
  for (let k = 0; k < 70; k++) {
    const price = pick([100000, 250000, 480000, 1500000, 75000]), i = { price, rent: pick([800, 1800, 3500, 12000, 0]) };
    if (R() < 0.6) i.cost = pick([0, 3000, 8000]); if (R() < 0.7) i.exp = pick([0, 300, 600, 1500]); if (R() < 0.6) i.vac = pick([0, 5, 12, 100]);
    if (R() < 0.6) { i.down = pick([0, 20000, price * 0.2, price, price * 1.2]); if (R() < 0.8) { i.rate = pick([0, 3, 6.5, 9]); } if (R() < 0.8) i.term = pick([1, 15, 30]); }
    await rentRun(i, 'rent#' + k);
  }
  await rentRun({ price: 250000, rent: 1800, exp: 600, vac: 5, cost: 8000, down: 50000, rate: 6.5, term: 30 }, 'rent anchor');
  { const o = await read(); near(money(cell(o.rt, 'Cap rate') === undefined ? '$0' : '$' + String(pctT(cell(o.rt, 'Cap rate')))), (1800 * 12 * 0.95 - 7200) / 250000 * 100, 'rent anchor cap by hand', 0.0051); }

  /* ---------- marketing mode ---------- */
  const mktRun = async (i, tag) => {
    const a = clearAll(); a.push(sseg('roMode', 'mkt'));
    [['spend', 'mkSpend'], ['rev', 'mkRev'], ['margin', 'mkMargin'], ['target', 'mkTarget']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    await js(a); const o = await read(); runs++;
    if (!(i.spend > 0 && i.rev !== undefined)) { cmp++; if (o.body) bad(tag + ' marketing result without spend/revenue'); return; }
    cmp++; if (!o.body) { bad(tag + ' marketing hidden ' + JSON.stringify(i) + ' ' + o.hint); return; }
    const e = expMkt(i);
    (Math.abs(e.roi) >= 1e6 ? rel(Math.abs(pctT(o.big)), Infinity, tag + ' ROI huge') : near(pctT(o.big), e.roi, tag + ' ROI', 0.0051 + Math.abs(e.roi) * 1e-12)); near(money((o.mk.find((x) => x[0] === (e.profit >= 0 ? 'Profit' : 'Loss')) || [])[1]), e.profit, tag + ' profit'); (Math.abs(e.roi) >= 1e6 ? rel(Math.abs(pctT(cell(o.mk, 'Marketing ROI'))), Infinity, tag + ' ROI row huge') : near(pctT(cell(o.mk, 'Marketing ROI')), e.roi, tag + ' ROI row', 0.0051 + Math.abs(e.roi) * 1e-12));
    cmp++; if (Math.abs(parseFloat(cell(o.mk, 'Revenue per $1 spent')) - e.roas) > 0.0051 + e.roas * 1e-12) bad(tag + ' ROAS ' + cell(o.mk, 'Revenue per $1 spent') + ' vs ' + e.roas);
    near(money(cell(o.mk, 'Break-even revenue')), e.be, tag + ' break-even');
    if (e.need !== null) near(money(cell(o.mk, 'Revenue needed for')), e.need, tag + ' need'); else { cmp++; if (cell(o.mk, 'Revenue needed for') !== undefined) bad(tag + ' need shown'); }
    cmp++; if (o.mval !== o.big) bad(tag + ' mkt sticky');
  };
  for (let k = 0; k < 50; k++) { const i = { spend: pick([100, 5000, 250000, 0.5]), rev: pick([0, 100, 20000, 1000000]) }; if (R() < 0.6) i.margin = pick([0.01, 10, 40, 100]); if (R() < 0.4) i.target = pick([0, 50, 100, 500]); await mktRun(i, 'mkt#' + k); }
  await mktRun({ spend: 5000, rev: 20000, margin: 40 }, 'mkt anchor');
  { const o = await read(); near(pctT(o.big), 60, 'mkt anchor 60%'); near(money((o.mk.find((x) => x[0] === 'Profit') || [])[1]), 3000, 'mkt anchor profit'); }

  /* ---------- every field reacts (QA item 19) ---------- */
  await ctx.fill(); await openA(); await js(clearAll().concat([sseg('roMode', 'inv'), sseg('roTU', 'years'), sset('roAddF', 'none')]));
  const note = async (id, v, re, tag) => { await ctx.set(id, v); const o = await read(); runs++; cmp++; if (!re.test(o[id + 'Note'])) bad(tag + ' ' + id + '=' + v + ' note: ' + o[id + 'Note']); };
  await note('roT', '4', /^4 years = 1,461 days\.$/, 'time'); await ctx.seg('roTU', 'months'); await note('roT', '18', /^18 months = 1\.5 years\.$/, 'time m'); await ctx.seg('roTU', 'days'); await note('roT', '365', /^365 days = 0\.999 years\.$/, 'time d'); await ctx.seg('roTU', 'years');
  await note('roT', '0', /must be above zero/, 'time zero');
  await note('roInv', '1000', /^Got it\. Now type the final value, the gain or the ROI\.$/, 'inv alone');
  await note('roRet', '1500', /^Used: final value \$1,500\.00\.$/, 'ret used');
  { const o = await read(); cmp++; if (!/^Worked out from the others: 50\.00%\.$/.test(o.roPctNote) || !/^Worked out from the others: \$500\.00\.$/.test(o.roGainNote)) bad('worked-out notes ' + o.roPctNote + ' | ' + o.roGainNote); }
  await note('roGain', '500', /^Not used/, 'gain unused'); await note('roPct', '50', /^Not used/, 'pct unused');
  await js(clearAll()); await note('roInc', '200', /Used only with the amount invested and the final value/, 'income alone'); await note('roCost', '150', /Used only with/, 'cost alone'); await note('roTax', '15', /Used only with/, 'tax alone');
  await note('roAdd', '100', /Pick how often/, 'add without freq'); await ctx.set('roAddF', 'monthly'); { const o = await read(); runs++; cmp++; if (!/Type how long you held it first/.test(o.roAddNote)) bad('add without time ' + o.roAddNote); }
  await ctx.set('roT', '5'); { const o = await read(); runs++; cmp++; if (!/^60 payments of \$100\.00 = \$6,000\.00 added\.$/.test(o.roAddNote)) bad('add note ' + o.roAddNote); }
  await note('roTarget', '10', /Type the amount invested, the final value and the time first/, 'target alone');
  await note('roD1', '15 March 2021', /^$|Optional|Type the day you invested/, 'd1 note'); await note('roD2', '15 March 2025', /1,461 days = 4\.0 ?\d* years|Type the start date too|between the two dates/, 'd2 note');
  await ctx.set('roD1', '15 March 2021'); { const o = await read(); runs++; cmp++; if (!/^1,461 days = 4 years between the two dates\. They replace the time above\.$/.test(o.roD2Note)) bad('dates note ' + o.roD2Note); }
  await ctx.set('roD1', ''); await ctx.set('roD2', ''); await ctx.set('roT', ''); await ctx.set('roAdd', ''); await ctx.set('roAddF', 'none'); await ctx.set('roTarget', '');
  await note('roBI', '600', /^Type its final value too\.$/, 'B inv'); await note('roBR', '800', /^ROI 33\.33%\.$/, 'B ret'); await note('roBT', '3', /Type the amount invested and final value too|Yearly rate/, 'B years');
  /* rental notes */
  await js(clearAll().concat([sseg('roMode', 'rent')]));
  await note('rtPrice', '250000', /^The purchase price: \$250,000\.00\.$/, 'price'); await note('rtRent', '1800', /^\$1,800\.00 a month = \$21,600\.00 a year \(8\.64% of the price\)\.$/, 'rent');
  await note('rtCost', '8000', /added to the cash you put in/, 'rt cost'); await note('rtExp', '600', /\$7,200\.00 a year/, 'rt exp'); await note('rtVac', '5', /18\.3 days/, 'rt vac');
  await note('rtDown', '50000', /Type the loan rate and term too/, 'down alone'); await note('rtRate', '6.5', /Type the loan rate and term too|Used only with/, 'rate alone'); await note('rtTerm', '30', /30 years = 360 payments\./, 'term');
  { const o = await read(); runs++; cmp++; if (!/^Loan of \$200,000\.00 \(80\.00% of the price\)\.$/.test(o.rtDownNote)) bad('down note ' + o.rtDownNote); }
  await ctx.set('rtDown', '300000'); { const o = await read(); runs++; cmp++; if (!/cannot be more than the price/.test(o.hint)) bad('down above price hint ' + o.hint); }
  /* marketing notes */
  await js(clearAll().concat([sseg('roMode', 'mkt')]));
  await note('mkRev', '20000', /Type the spend too/, 'rev alone'); await note('mkSpend', '5000', /^The campaign cost: \$5,000\.00\.$/, 'spend'); await note('mkMargin', '40', /Only 40\.00% of each sale is profit/, 'margin'); await note('mkTarget', '100', /^To reach 100\.00% ROI you need \$25,000\.00 of revenue\.$/, 'target');

  /* ---------- hostile values ---------- */
  await ctx.fill(); await openA();
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' | ' + o.sub); await ctx.fill(); await openA(); };
  await hostile('roInv', '-5', /cannot be negative/); await hostile('roInv', 'abc', /plain number/); await hostile('roInv', '0', /must be above zero/); await hostile('roRet', '-1', /cannot be negative/); await hostile('roRet', '1e3', /plain number/);
  await hostile('roT', '-2', /cannot be negative/); await hostile('roT', '200000', /no more than 100,000/);
  { await ctx.set('roGain', 'abc'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('optional gain junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('roPct', '1e'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('optional pct junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('roInv', '1000'); await ctx.set('roRet', ''); await ctx.set('roGain', '-1500'); const o = await read(); runs++; cmp++; if (o.body || !/cannot lose more than you invested/.test(o.sub)) bad('gain below minus invested ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('roInv', ''); await ctx.set('roRet', '500'); await ctx.set('roPct', '-100'); const o = await read(); runs++; cmp++; if (o.body || !/−100% or less/.test(o.sub)) bad('pct -100 ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('roInv', ''); await ctx.set('roRet', ''); await ctx.set('roGain', '500'); await ctx.set('roPct', '0'); const o = await read(); runs++; cmp++; if (o.body) bad('gain with 0% shown: ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('roD1', '2025-03-15'); await ctx.set('roD2', '2021-03-15'); const o = await read(); runs++; cmp++; if (!o.body || !/end date must be after the start date/.test(o.hint)) bad('dates reversed ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('roD1', '2021-02-30'); const o = await read(); runs++; cmp++; if (!o.body || !/start date needs a form like/.test(o.hint)) bad('bad date ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('roTax', '150'); const o = await read(); runs++; cmp++; if (!o.body || !/no more than 100%/.test(o.hint)) bad('tax 150 ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('roInv', '1000000000000'); await ctx.set('roRet', '2000000000000'); const o = await read(); runs++; cmp++; if (!/no more than/.test(o.hint + o.sub) && !/NaN|Infinity/.test(o.big) === false) bad('huge ' + o.big); await ctx.fill(); await openA(); }
  { await ctx.set('roInv', '0.01'); await ctx.set('roRet', '99999999'); await ctx.set('roT', '0.001'); const o = await read(); runs++; cmp++; if (!o.body || /NaN|undefined|Infinity/.test(o.big + o.sub + o.tip)) bad('tiny invested huge ret ' + o.big + ' ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('roRet', '0'); const o = await read(); runs++; cmp++; if (!o.body || !/^−100\.00%$/.test(o.big)) bad('total loss ' + o.big + ' ' + o.sub); }
  { await ctx.fill(); await openA(); await ctx.set('roAdd', '9999999'); await ctx.set('roAddF', 'weekly'); await ctx.set('roT', '10'); const o = await read(); runs++; cmp++; if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.tip)) bad('big adds ' + o.big); cmp++; if (o.body) { /* must be a plain explanation or a number */ } await ctx.fill(); await openA(); }
  /* a time given before any amount, then the amounts: nothing lost */
  await js(clearAll()); await ctx.set('roT', '4'); { const o = await read(); runs++; cmp++; if (o.body) bad('time alone shows a result'); }
  await ctx.fill();
  return { runs, fails, cmp };
};
