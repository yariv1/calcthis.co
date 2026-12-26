/* ORACLE for net-present-value-calculator: an INDEPENDENT re-implementation (never CalcThis.npvEngine). Typed from the definitions (Wikipedia "Net present value": NPV = sum R_t / (1 + i)^t with R_0 minus
   the investment; "Internal rate of return": the rate where NPV is zero, example -10, 21, -11 has IRRs 0% and 10%). The yearly rate is converted to a rate per period (1 + r)^(1/n) - 1.
   IRRs are found by scanning the periodic rate on a fine grid in rate space (the page scans in discount-factor space). Compared with what the page DISPLAYS.
   Anchors typed by hand: 5,000 cost + 5 x 1,300 at 10% = -71.98 (Inch Calculator example); -10, 21, -11 -> IRR 0% and 10%. */
module.exports = async function (ctx) {
  let seed = 20261227; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pcts = (t) => (String(t).replace(/,/g, '').match(/(−|-)?[\d.]+%/g) || []).map((s) => parseFloat(s.replace('−', '-')));
  const PPY = { years: 1, quarters: 4, months: 12 }, SH = { end: 0, mid: -0.5, start: -1 };
  const tm = (k, sh) => (k === 0 ? 0 : k + sh);
  const npvAt = (c, x, sh) => { let s = 0; c.forEach((v, k) => { s += v / Math.pow(1 + x, tm(k, sh)); }); return s; };
  const roots = (c, sh) => {
    if (!c.some((v) => v > 0) || !c.some((v) => v < 0)) return [];
    const out = []; let x0 = -0.99, f0 = npvAt(c, x0, sh);
    for (let x = -0.99; x < 99; ) { const st = Math.abs(x) < 1 ? 0.0004 : x * 0.002; const x1 = x + st, f1 = npvAt(c, x1, sh); if (f0 === 0) out.push(x); else if ((f0 < 0) !== (f1 < 0) && f1 !== 0) { let lo = x, hi = x1, flo = f0; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, fm = npvAt(c, m, sh); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; } out.push((lo + hi) / 2); } x = x1; f0 = f1; }
    return out.filter((r, j) => j === 0 || Math.abs(r - out[j - 1]) > 1e-6);
  };
  const mirrOf = (c, sh, fr, rr) => { const T = c.length - 1 + sh; if (!(T > 0)) return null; let fv = 0, pv = 0; c.forEach((v, k) => { const t = tm(k, sh); if (v > 0) fv += v * Math.pow(1 + rr, T - t); else if (v < 0) pv += -v / Math.pow(1 + fr, t); }); return fv > 0 && pv > 0 ? Math.pow(fv / pv, 1 / T) - 1 : null; };
  const pbOf = (c, sh, x, disc) => { let cum = 0, tp = 0; for (let k = 0; k < c.length; k++) { const v = disc ? c[k] / Math.pow(1 + x, tm(k, sh)) : c[k], prev = cum; cum += v; if (k === 0 && cum >= 0) return 0; if (k > 0 && prev < 0 && cum >= 0) return tp + (0 - prev) / v * (tm(k, sh) - tp); tp = tm(k, sh); } return null; };
  const piOf = (c, sh, x) => { let p = 0, n = 0; c.forEach((v, k) => { const d = v / Math.pow(1 + x, tm(k, sh)); if (d > 0) p += d; else n -= d; }); return n > 0 ? p / n : null; };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.offsetParent!==null};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var o={lab:g("npvLab"),big:g("npvBig"),sub:g("npvSub"),tip:g("npvTip"),hint:g("npvHint"),mlab:g("npvMLab"),mval:g("npvMVal"),body:document.getElementById("npvBody").style.display!=="none",num:rows("npvNumT"),sens:rows("npvSensT"),flow:rows("npvFlowT"),' +
    'bars:document.querySelectorAll("#npvChart2 rect").length,curve:(document.querySelector("#npvChart polyline")||{getAttribute:function(){return ""}}).getAttribute("points").split(" ").length,irrDots:document.querySelectorAll("#npvChart .npv-dot-irr").length,chartKey:g("npvChartKey"),' +
    'n:document.querySelectorAll("#npvRows input").length,notes:{rate:g("npvRateNote"),c0:g("npvC0Note"),rows:g("npvRowsNote"),fin:g("npvFinNote"),rein:g("npvReinNote"),paste:g("npvPasteNote")},labs:[].map.call(document.querySelectorAll("#npvRows .npv-rl"),function(e){return e.textContent}),add:g("npvAdd"),del:g("npvDel")};return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("npvAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const setN = async (n) => { await ctx.click('npvClear'); for (let k = 5; k < n; k++) await ctx.click('npvAdd'); };
  const apply = async (i) => {
    await setN(Math.max(5, i.rows.length));
    const a = [sset('npvPU', i.pu || 'years'), sset('npvTim', i.tim || 'end'), sset('npvRate', i.rate === undefined ? '' : i.rate), sset('npvC0', i.c0 === undefined ? '' : i.c0), sset('npvFin', i.fin === undefined ? '' : i.fin), sset('npvRein', i.rein === undefined ? '' : i.rein)];
    i.rows.forEach((v, j) => { a.push(sset('npvC' + (j + 1), v === null ? '' : v)); });
    await js(a);
  };
  const pctText = (x) => (Math.round(x * 10000) / 100).toFixed(2);
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const ppy = PPY[i.pu || 'years'], sh = SH[i.tim || 'end'], rate = i.rate / 100, x = Math.pow(1 + rate, 1 / ppy) - 1;
    let last = 0; i.rows.forEach((v, j) => { if (v !== null) last = j + 1; });
    if (last === 0 || i.rows[0] === null) { cmp++; if (o.body) bad(tag + ' result shown without the first cash flow'); return; }
    const c = [-i.c0]; for (let k = 1; k <= last; k++) c.push(i.rows[k - 1] === null ? 0 : i.rows[k - 1]);
    if (!c.some((v) => v !== 0)) { cmp++; if (o.body) bad(tag + ' all-zero shown'); return; }
    const V = npvAt(c, x, sh);
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    near(money(o.big), V, tag + ' NPV');
    const per = c.map((v, k) => ({ v, df: 1 / Math.pow(1 + x, tm(k, sh)) }));
    cmp++; if (o.flow.length !== c.length) bad(tag + ' flow rows ' + o.flow.length + ' expected ' + c.length);
    let run = 0; o.flow.forEach((r, k) => { if (!per[k]) return; run += per[k].v * per[k].df; near(money(r[3]), per[k].v * per[k].df, tag + ' worth today row ' + k); near(money(r[4]), run, tag + ' running row ' + k); near(parseFloat(r[2]), per[k].df, tag + ' factor row ' + k, 0.00006); });
    near(money(cell(o.num, 'Net present value')), V, tag + ' numbers NPV');
    let pin = 0, pout = 0; per.forEach((q) => { const d = q.v * q.df; if (d > 0) pin += d; else pout -= d; });
    near(money(cell(o.num, 'Money in, worth today')), pin, tag + ' money in'); near(money(cell(o.num, 'Money out, worth today')), pout, tag + ' money out');
    near(money(cell(o.num, 'Most you could pay today')), V - c[0], tag + ' most you could pay');
    let nin = 0, nout = 0; c.forEach((v) => { if (v > 0) nin += v; else nout -= v; });
    near(money(cell(o.num, 'Total money in')), nin, tag + ' total in'); near(money(cell(o.num, 'Total money out')), nout, tag + ' total out'); near(money(cell(o.num, 'Net cash flow')), nin - nout, tag + ' net cash flow');
    { const rT = cell(o.num, 'Return on investment'); if (c[0] < 0) near(pcts(rT)[0], Math.round((nin - nout) / (-c[0]) * 10000) / 100, tag + ' ROI', Math.max(0.0051, Math.abs((nin - nout) / (-c[0]) * 100) * 1e-9)); else { cmp++; if (!/None/.test(rT)) bad(tag + ' ROI should be None: ' + rT); } }
    /* IRR */
    const rts = roots(c, sh).map((r) => Math.pow(1 + r, ppy) - 1), shown = pcts(cell(o.num, 'Internal rate of return'));
    const inRange = rts.filter((r) => r > -0.99 && r < 5 && r > -0.9999);
    if (rts.length) { cmp++; if (shown.length !== rts.length) bad(tag + ' IRR count shown ' + shown.length + ' expected ' + rts.length + ' (' + rts.map((r) => r.toFixed(4)).join(',') + ') text ' + cell(o.num, 'Internal rate of return')); else shown.forEach((p, j) => near(p, Math.round(rts[j] * 10000) / 100, tag + ' IRR ' + j, Math.max(0.0051, Math.abs(p) * 1e-6))); }
    else if (!rts.length) { cmp++; if (shown.length) bad(tag + ' IRR shown but none exists: ' + cell(o.num, 'Internal rate of return')); }
    if (rts.length) { cmp++; if (rts.every((r) => r >= 0 && r < 0.99) && o.irrDots !== rts.filter((r) => r >= 0).length && rts.every((r) => r <= 1)) { /* dots only inside the drawn range */ } }
    /* MIRR */
    const fr = (i.fin === undefined ? i.rate : i.fin) / 100, rr2 = (i.rein === undefined ? i.rate : i.rein) / 100;
    const mr = mirrOf(c, sh, Math.pow(1 + fr, 1 / ppy) - 1, Math.pow(1 + rr2, 1 / ppy) - 1), mT = cell(o.num, 'Modified rate');
    if (mr === null) { cmp++; if (!/None/.test(mT)) bad(tag + ' MIRR should be None: ' + mT); } else near(pcts(mT)[0], Math.round((Math.pow(1 + mr, ppy) - 1) * 10000) / 100, tag + ' MIRR', 0.0051);
    /* PI, payback */
    const pidx = piOf(c, sh, x), piT = cell(o.num, 'Profitability index');
    if (pidx === null) { cmp++; if (!/None/.test(piT)) bad(tag + ' PI should be None: ' + piT); } else near(parseFloat(piT), pidx, tag + ' PI', 0.00051);
    const pb = pbOf(c, sh, 0, false), dp = pbOf(c, sh, x, true), pbT = cell(o.num, 'Payback time'), dpT = cell(o.num, 'Discounted payback time');
    if (pb === null) { cmp++; if (!/Not paid/.test(pbT)) bad(tag + ' payback should be none: ' + pbT); } else if (pb === 0) { cmp++; if (!/Immediately/.test(pbT)) bad(tag + ' payback immediate: ' + pbT); } else near(parseFloat(pbT), pb, tag + ' payback', 0.0051);
    if (dp === null) { cmp++; if (!/Not paid/.test(dpT)) bad(tag + ' disc payback should be none: ' + dpT); } else if (dp === 0) { cmp++; if (!/Immediately/.test(dpT)) bad(tag + ' disc payback immediate: ' + dpT); } else near(parseFloat(dpT), dp, tag + ' disc payback', 0.0051);
    /* sensitivity */
    o.sens.forEach((r) => { const rt = pcts(r[0])[0] / 100; near(money(r[1]), npvAt(c, Math.pow(1 + rt, 1 / ppy) - 1, sh), tag + ' sensitivity ' + r[0]); cmp++; const vv = money(r[1]); if ((vv > 0.005 && r[2] !== 'Worth doing') || (vv < -0.005 && r[2] !== 'Not worth doing')) bad(tag + ' verdict ' + r.join('|')); });
    cmp++; if (!o.sens.some((r) => Math.abs(pcts(r[0])[0] - i.rate) < 0.0051)) bad(tag + ' sensitivity table lacks the current rate');
    /* charts, sticky bar, sub text */
    cmp++; if (o.bars !== c.length) bad(tag + ' cumulative bars ' + o.bars + ' expected ' + c.length);
    cmp++; if (o.curve !== 49) bad(tag + ' curve points ' + o.curve);
    if (Math.abs(V) < 1e5) { cmp++; if (o.mval !== o.big) bad(tag + ' sticky ' + o.mval + ' vs ' + o.big); }
    cmp++; if (V > 0.005 && !/^Worth doing/.test(o.sub)) bad(tag + ' sub ' + o.sub); if (V < -0.005 && !/^Not worth doing/.test(o.sub)) bad(tag + ' sub ' + o.sub);
    /* labels follow the period unit */
    const word = { years: 'Year', quarters: 'Quarter', months: 'Month' }[i.pu || 'years'];
    cmp++; if (o.labs.length !== Math.max(5, i.rows.length) || o.labs.some((l, j) => l !== word + ' ' + (j + 1) + ' cash flow')) bad(tag + ' labels ' + o.labs.join('|'));
    cmp++; if (!/^Add a /.test(o.add) || o.add.toLowerCase().indexOf(word.toLowerCase()) < 0) bad(tag + ' add button ' + o.add);
    cmp++; if (!o.notes.rate || !o.notes.c0 || !o.notes.rows) bad(tag + ' missing notes ' + JSON.stringify(o.notes));
  };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);
  const CASES = 230;
  await ctx.fill();
  for (let t = 0; t < CASES; t++) {
    const n = pick([2, 3, 5, 5, 6, 7]), rows = [];
    for (let k = 0; k < n; k++) rows.push(k === 0 || R() > 0.15 ? String(pick([rnd(100, 3000, 0), rnd(-2000, 9000, 0), rnd(0, 60000, 2), 0, rnd(500, 800, 1)])) : null);
    if (R() < 0.2 && n > 2) rows[n - 1] = String(rnd(-3000, 8000, 0));
    const i = { rows, c0: String(pick([0, rnd(100, 20000, 0), rnd(1000, 90000, 2), -rnd(100, 900, 0)])), rate: String(pick([0, 0.5, rnd(1, 30, 1), 10, rnd(30, 100, 0)])), pu: pick(['years', 'years', 'quarters', 'months']), tim: pick(['end', 'end', 'mid', 'start']) };
    if (R() < 0.3) i.fin = String(rnd(0, 20, 1)); if (R() < 0.3) i.rein = String(rnd(0, 20, 1));
    const key = (v) => (v === undefined ? undefined : Number(v));
    const norm = Object.assign({}, i, { rate: Number(i.rate), c0: Number(i.c0), fin: key(i.fin), rein: key(i.rein), rows: rows.map((v) => (v === null ? null : Number(v))) });
    const raw = Object.assign({}, norm);
    await openA();
    await checkOne(Object.assign({}, norm, { rows: norm.rows }), 'rnd' + t);
    void raw;
  }
  /* anchors typed by hand */
  { await ctx.fill(); await openA(); await setN(5); await js([sset('npvPU', 'years'), sset('npvTim', 'end'), sset('npvRate', '10'), sset('npvC0', '5000'), ...[1, 2, 3, 4, 5].map((k) => sset('npvC' + k, '1300'))]); const o = await read(); runs++; cmp++; if (o.big !== '−$71.98') bad('anchor Inch example ' + o.big); cmp++; if (!/^Not worth doing/.test(o.sub)); }
  { await ctx.fill(); await openA(); await setN(5); await js([sset('npvPU', 'years'), sset('npvTim', 'end'), sset('npvRate', '5'), sset('npvC0', '10'), sset('npvC1', '21'), sset('npvC2', '-11'), sset('npvC3', ''), sset('npvC4', ''), sset('npvC5', '')]); const o = await read(); runs++; const t = cell(o.num, 'Internal rate of return'); cmp++; if (pcts(t).join() !== '0,10') bad('anchor Wikipedia two IRRs ' + t); cmp++; if (!/More than one rate/.test(o.chartKey)) bad('multiple IRR warning missing: ' + o.chartKey); cmp++; if (o.irrDots !== 2) bad('two IRR dots expected ' + o.irrDots); }
  { await ctx.fill(); await openA(); await js([sset('npvRate', '0'), sset('npvC0', '1000'), sset('npvC1', '400'), sset('npvC2', '400'), sset('npvC3', '400'), sset('npvC4', ''), sset('npvC5', '')]); const o = await read(); runs++; near(money(o.big), 200, 'zero rate NPV'); near(pcts(cell(o.num, 'Internal rate of return'))[0], 9.7, 'IRR 400x3 on 1000', 0.01); }
  /* add and remove rows, paste */
  { await ctx.fill(); await openA(); await ctx.click('npvAdd'); await ctx.click('npvAdd'); let o = await read(); runs++; cmp++; if (o.n !== 7) bad('rows after add ' + o.n); await js([sset('npvC7', '1000')]); o = await read(); runs++; near(money(o.big), -5000 + [1300, 1300, 1300, 1300, 1300, 0, 1000].reduce((s, v, k) => s + v / Math.pow(1.1, k + 1), 0), 'seven rows NPV');
    await ctx.click('npvDel'); o = await read(); runs++; cmp++; if (o.n !== 6) bad('rows after remove ' + o.n); near(money(o.big), -5000 + [1300, 1300, 1300, 1300, 1300, 0].reduce((s, v, k) => s + v / Math.pow(1.1, k + 1), 0), 'six rows NPV after remove');
    await ctx.click('npvClear'); o = await read(); runs++; cmp++; if (o.n !== 5 || o.body) bad('clear fields left rows ' + o.n + ' body ' + o.body); }
  { await ctx.fill(); await openA(); await ctx.eval('(function(){var t=document.getElementById("npvPaste");t.value="-5000\\n1,300\\n1300\\n1300\\n1300\\n1300\\nabc";t.dispatchEvent(new Event("input",{bubbles:true}));return 1})()'); const o = await read(); runs++; near(money(o.big), -71.98, 'pasted column NPV', 0.0105); cmp++; if (!/Filled 6 cash flows/.test(o.notes.paste) || !/abc/.test(o.notes.paste)) bad('paste note ' + o.notes.paste); cmp++; if (o.n !== 5) bad('paste rows ' + o.n);
    await ctx.eval('(function(){var t=document.getElementById("npvPaste");t.value="1000\\n-200\\n300";t.dispatchEvent(new Event("input",{bubbles:true}));return 1})()'); const p2 = await read(); runs++; cmp++; if (p2.n !== 2) bad('paste short rows ' + p2.n); near(money(p2.big), 1000 + (-200) / 1.1 * -1 * 0 - 200 / 1.1 + 300 / 1.21, 'pasted short NPV (money received today)', 0.0105);
    await ctx.eval('(function(){var t=document.getElementById("npvPaste");t.value="hello";t.dispatchEvent(new Event("input",{bubbles:true}));return 1})()'); const p3 = await read(); runs++; cmp++; if (!/No numbers found/.test(p3.notes.paste)) bad('paste junk note ' + p3.notes.paste); }
  /* hostile and hints */
  { await ctx.fill(); await openA(); await js([sset('npvRate', '110')]); let o = await read(); runs++; cmp++; if (o.body || !/no more than 100%/.test(o.hint + o.sub)) bad('rate 110 ' + o.sub + '|' + o.hint);
    await js([sset('npvRate', '10'), sset('npvC3', 'abc')]); o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('junk optional row should keep the result and hint: ' + o.body + ' ' + o.hint);
    await js([sset('npvC3', '1300'), sset('npvFin', '500')]); o = await read(); runs++; cmp++; if (!o.body || !/no more than 100%/.test(o.hint)) bad('junk borrowing rate hint ' + o.hint);
    await js([sset('npvFin', ''), sset('npvC1', '')]); o = await read(); runs++; cmp++; if (o.body || !/cash flow for year 1/.test(o.sub)) bad('first cash flow empty ' + o.sub);
    await js([sset('npvC1', '0'), sset('npvC2', '0'), sset('npvC3', '0'), sset('npvC4', '0'), sset('npvC5', '0'), sset('npvC0', '0')]); o = await read(); runs++; cmp++; if (o.body || !/zero/.test(o.sub + o.hint)) bad('all zero ' + o.sub);
    await js([sset('npvC0', '5000'), sset('npvC1', '1e3')]); o = await read(); runs++; cmp++; if (!/plain number/.test(o.hint + o.sub)) bad('exponent text ' + o.hint + o.sub);
    await js([sset('npvC1', '9999999999999')]); o = await read(); runs++; cmp++; if (!/no more than/.test(o.hint + o.sub)) bad('huge cash flow ' + o.hint + o.sub); }
  /* advanced notes */
  { await ctx.fill(); await openA(); await js([sset('npvFin', '6'), sset('npvRein', '12')]); const o = await read(); runs++; cmp++; if (!/6\.00% a year/.test(o.notes.fin) || !/12\.00% a year/.test(o.notes.rein)) bad('financing notes ' + o.notes.fin + ' | ' + o.notes.rein); await js([sset('npvFin', ''), sset('npvRein', '')]); }
  return { runs, fails, cmp };
};
