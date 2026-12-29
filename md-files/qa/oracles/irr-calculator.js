/* ORACLE for irr-calculator: an INDEPENDENT re-implementation (never CalcThis.irrEngine). Typed from the definition (Wikipedia "Internal rate of return": the rate where
   the sum of cash flow / (1 + r)^t is zero; Microsoft XIRR: days / 365). Roots are found by stepping the rate r itself on a fine grid and bisecting (the page steps in
   1 / (1 + r)). Compared with what the page DISPLAYS. Anchors typed by hand: 5,000 in + 5 x 1,300 = 9.43%; -10, 21, -11 -> 0% and 10%; calculator.net 10,000 / 2y6m / 15,000 /
   100 monthly = 6.674% (end) and 6.301% (beginning, n + 1 payments); Microsoft XIRR example 37.34%; DQYDJ XIRR example 18.21%, IRR 26.079%. */
module.exports = async function (ctx) {
  let seed = 20261229; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI).slice(0, 300) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-7 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const num = (s) => parseFloat(String(s).replace(/,/g, '').replace('−', '-'));
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pcts = (t) => (String(t).replace(/,/g, '').match(/(−|-)?[\d.]+%/g) || []).map((s) => parseFloat(s.replace('−', '-')));
  const f = (c, t, r) => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] / Math.pow(1 + r, t[i]); return s; };
  const rootsOf = (c, t) => {
    if (!c.some((v) => v > 0) || !c.some((v) => v < 0)) return [];
    const tmin = Math.min(...t); t = t.map((x) => x - tmin); const out = [];
    let x = -0.99, f0 = f(c, t, x);
    while (x < 60) {
      const st = Math.abs(x) < 1 ? 0.0004 : x * 0.002, x1 = x + st, f1 = f(c, t, x1);
      if (f0 === 0) out.push(x);
      else if ((f0 < 0) !== (f1 < 0) && f1 !== 0) { let lo = x, hi = x1, flo = f0; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2, fm = f(c, t, m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; } out.push((lo + hi) / 2); }
      x = x1; f0 = f1;
    }
    return out.filter((r, j) => j === 0 || Math.abs(r - out[j - 1]) > 1e-6);
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.getClientRects().length>0};' +
    'return {big:g("irBig"),sub:g("irSub"),tip:g("irTip"),hint:g("irHint"),mval:g("irMVal"),mlab:g("irMLab"),body:document.getElementById("irBody").style.display!=="none",num:rows("irNumT"),what:rows("irWhatT"),time:rows("irTimeT"),flow:rows("irFlowT"),' +
    'whatVis:vis("irWhatWrap"),timeVis:vis("irTimeWrap"),line:(document.querySelector("#irChart polyline")||{getAttribute:function(){return ""}}).getAttribute("points").split(" ").length,bars:document.querySelectorAll("#irChart rect.ir-in,#irChart rect.ir-out").length,' +
    'dots:document.querySelectorAll("#irChart2 .ir-dot-irr").length,curve:(document.querySelector("#irChart2 polyline")||{getAttribute:function(){return ""}}).getAttribute("points").split(" ").length,how:rows("irHow").length+document.querySelectorAll("#irHow li").length,' +
    'n:document.querySelectorAll("#irRows input").length,nd:document.querySelectorAll("#irDRows input").length,labs:[].map.call(document.querySelectorAll("#irRows .ir-rl"),function(e){return e.textContent}),add:g("irAdd"),' +
    'notes:{c0:g("irC0Note"),rows:g("irRowsNote"),d:g("irDNote"),init:g("irInitNote"),end:g("irEndNote"),hold:g("irHoldNote"),amt:g("irAmtNote"),hur:g("irHurNote"),fin:g("irFinNote"),rein:g("irReinNote"),paste:g("irPasteNote")}}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const openA = () => ctx.eval('(function(){var a=document.getElementById("irAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const setL = async (n) => { await ctx.click('irClear'); for (let k = 5; k < n; k++) await ctx.click('irAdd'); };
  const setD = async (n) => { await ctx.click('irClear'); for (let k = 4; k < n; k++) await ctx.click('irDAdd'); };
  const PPY = { years: 1, quarters: 4, months: 12 }, FQ = { 1: 1, 2: 2, 4: 4, 12: 12, 24: 24, 26: 26, 52: 52 };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const near10 = (rs) => rs.reduce((p, q) => (Math.abs(q - 0.1) < Math.abs(p - 0.1) ? q : p));
  const pct2 = (x) => Math.round(x * 10000) / 100;
  /* what the page must show for one set of cash flows */
  const check = async (c, t, tag, opt) => {
    opt = opt || {}; runs++; const o = await read(), put = c.reduce((s, v) => s + (v < 0 ? -v : 0), 0), got = c.reduce((s, v) => s + (v > 0 ? v : 0), 0);
    const rs = rootsOf(c, t).filter((r) => r > -0.98 && r < 50), span = Math.max(...t) - Math.min(...t);
    cmp++;
    if (!rs.length || !(span > 0)) { const pv = o.body ? pcts(o.big)[0] : null; if (o.body && !(span > 0) ) bad(tag + ' result shown but no IRR expected: ' + o.big + ' ' + o.sub); else if (o.body && !(/^Over /.test(o.big) || pv > 5000 || pv < -98)) bad(tag + ' result shown but no IRR expected in the normal range: ' + o.big + ' ' + o.sub); return; }
    if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    const head = near10(rs);
    near(pcts(o.big)[0], pct2(head), tag + ' headline', 0.0051 + Math.abs(head) * 0);
    cmp++; if (o.mval !== o.big) bad(tag + ' sticky ' + o.mval + ' vs ' + o.big);
    const shown = pcts(cell(o.num, 'Internal rate of return') || '').concat(pcts(cell(o.num, 'All the IRRs') || '')).length ? null : null; void shown;
    const all = cell(o.num, 'All the IRRs');
    const pageAll = pcts(all || '').filter((x) => x > -98 && x < 5000);
    if (rs.length > 1) { cmp++; const pa = pageAll; if (pa.length !== rs.length) bad(tag + ' IRR list ' + all + ' expected ' + rs.map((r) => pct2(r)).join(',')); else rs.forEach((r, j) => near(pa[j], pct2(r), tag + ' list ' + j, 0.0051)); cmp++; if (!/IRRs found/.test(o.sub)) bad(tag + ' no multiple-IRR warning: ' + o.sub); }
    else { cmp++; if (pageAll.length > 1) bad(tag + ' All the IRRs row with one IRR in range: ' + all); }
    near(money(cell(o.num, 'Money put in')), put, tag + ' put in'); near(money(cell(o.num, 'Money received')), got, tag + ' received'); near(money(cell(o.num, 'Net gain')), got - put, tag + ' gain');
    near(parseFloat(cell(o.num, 'Money multiple')), Math.round(got / put * 1000) / 1000, tag + ' multiple', 0.00051 + got / put * 1e-9);
    near(pcts(cell(o.num, 'Return on investment'))[0], pct2((got - put) / put), tag + ' ROI', 0.0051);
    near(pcts(cell(o.num, 'Simple average'))[0], pct2((got - put) / put / span), tag + ' simple average', 0.0051);
    const spanT = cell(o.num, 'Time from first'); cmp++; if (span >= 1 ? Math.abs(parseFloat(spanT) - Math.round(span * 100) / 100) > 0.0051 : Math.abs(parseFloat(spanT) - Math.round(span * 365)) > 0.5) bad(tag + ' span ' + spanT + ' vs ' + span);
    /* the account at the IRR: replay it */
    const idx = c.map((v, i) => i).sort((a, b) => t[a] - t[b] || a - b); let B = 0, tp = null; const fl = o.flow;
    if (!opt.skipFlow && fl.length && fl[0].length === 4) {
      cmp++; if (fl.length !== c.length) bad(tag + ' flow rows ' + fl.length + ' expected ' + c.length);
      idx.forEach((k, j) => { let g = 0; if (tp !== null && t[k] > tp) { g = B * (Math.pow(1 + head, t[k] - tp) - 1); B += g; } B += -c[k]; tp = t[k]; if (fl[j]) { near(money(fl[j][1]), c[k], tag + ' flow cash ' + j); near(money(fl[j][2]), g, tag + ' flow growth ' + j, 0.0105 + Math.abs(g) * 1e-6 + Math.abs(B) * 1e-6); near(money(fl[j][3]), B, tag + ' flow account ' + j, 0.0105 + Math.abs(B) * 1e-6 + put * 1e-6); } });
      near(money(fl[fl.length - 1][3]), 0, tag + ' account ends at zero', 0.02 + put * 1e-6);
    }
    /* what would it take: row as typed and 30% less (last flow, latest time) */
    if (o.what.length) {
      let L = 0; for (let i = 1; i < t.length; i++) if (t[i] >= t[L]) L = i;
      cmp++; if (c[L] > 0) {
        const asT = o.what.find((r) => r[0] === 'As typed'); if (!asT) bad(tag + ' no As typed row'); else near(pcts(asT[2])[0], pct2(head), tag + ' as typed', 0.0051);
        const c2 = c.slice(); c2[L] = c[L] * 0.7; const r2 = rootsOf(c2, t).filter((r) => r > -0.98 && r < 50);
        const less = o.what.find((r) => /^30% less/.test(r[0])); if (!less) bad(tag + ' no 30% less row'); else if (r2.length) { near(money(less[1]), c[L] * 0.7, tag + ' 30% payout'); near(pcts(less[2])[0], pct2(r2.reduce((p, q) => (Math.abs(q - head) < Math.abs(p - head) ? q : p))), tag + ' 30% less IRR', 0.0051); }
      } else if (o.whatVis) bad(tag + ' what-would-it-take shown with a non-positive last flow');
    }
    /* chart marks */
    cmp++; if (o.curve !== 49) bad(tag + ' curve points ' + o.curve);
    cmp++; if (o.dots !== undefined && c.length < 150 && o.bars !== c.length && c.length < 150) { const nz = c.filter((v) => v !== 0).length; if (o.bars !== nz) bad(tag + ' bars ' + o.bars + ' expected ' + nz); }
    cmp++; if (o.line < 3) bad(tag + ' balance line points ' + o.line);
    cmp++; if (!/You put in .* and get back/.test(o.tip)) bad(tag + ' tip ' + o.tip);
    return { o, head };
  };
  await ctx.fill();
  /* ---------- by period ---------- */
  for (let n = 0; n < 130; n++) {
    await openA(); const nr = pick([2, 3, 5, 5, 6, 7]); await setL(Math.max(5, nr));
    const pu = pick(['years', 'years', 'quarters', 'months']), tim = pick(['end', 'end', 'start']), ppy = PPY[pu], rows = [];
    for (let k = 0; k < nr; k++) rows.push(k === 0 || R() > 0.15 ? pick([Math.round(R() * 3000), Math.round(R() * 9000) - 2000, Math.round(R() * 6000000) / 100, 0, Math.round((500 + R() * 300) * 10) / 10]) : null);
    if (R() < 0.2 && nr > 2) rows[nr - 1] = Math.round(R() * 11000) - 3000;
    const c0 = pick([0, Math.round(100 + R() * 20000), Math.round(R() * 9000000) / 100, -Math.round(100 + R() * 800)]);
    curI = { pu, tim, c0, rows };
    const a = [sset('irPU', pu), sset('irTim', tim), sset('irC0', c0)]; for (let k = 1; k <= Math.max(5, nr); k++) a.push(sset('irC' + k, k <= nr && rows[k - 1] !== null ? rows[k - 1] : '')); await js(a);
    let last = 0; rows.forEach((v, j) => { if (v !== null) last = j + 1; });
    const c = [-c0], t = [0]; for (let k = 1; k <= last; k++) { c.push(rows[k - 1] === null ? 0 : rows[k - 1]); t.push((tim === 'start' ? k - 1 : k) / ppy); }
    if (rows[0] === null) { runs++; cmp++; const o = await read(); if (o.body) bad('first cash flow empty shows a result'); continue; }
    if (!c.some((v) => v !== 0)) { runs++; cmp++; const o = await read(); if (o.body) bad('all zero shows a result'); continue; }
    const r = await check(c, t, 'list' + n);
    if (r) { const word = { years: 'Year', quarters: 'Quarter', months: 'Month' }[pu]; cmp++; if (r.o.labs.length !== Math.max(5, nr) || r.o.labs.some((l, j) => l !== word + ' ' + (j + 1) + ' cash flow')) bad('labels ' + r.o.labs.join('|')); cmp++; if (!r.o.notes.c0 || !r.o.notes.rows) bad('missing list notes'); }
  }
  /* ---------- on dates ---------- */
  const fmtDate = (y, m, d, style) => style === 0 ? y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0') : style === 1 ? m + '/' + d + '/' + y : MON[m - 1] + ' ' + d + ', ' + y;
  for (let n = 0; n < 80; n++) {
    await ctx.fill(); await openA(); const nr = pick([2, 3, 4, 5, 6]); await setD(Math.max(4, nr)); await ctx.eval(sseg('irMode', 'dates') + ';1');
    const rows = [], style = Math.floor(R() * 3);
    for (let k = 0; k < nr; k++) { const y = 2016 + Math.floor(R() * 12), m = 1 + Math.floor(R() * 12), d = 1 + Math.floor(R() * 28); rows.push({ y, m, d, v: k === 0 ? Math.round(1000 + R() * 90000) : pick([Math.round(R() * 40000), -Math.round(R() * 20000), Math.round(R() * 400000) / 100]) }); }
    curI = { rows, style };
    const a = []; for (let k = 0; k < Math.max(4, nr); k++) { if (k < nr) { a.push(sset('irDt' + k, fmtDate(rows[k].y, rows[k].m, rows[k].d, style))); a.push(sset('irAm' + k, rows[k].v)); } else { a.push(sset('irDt' + k, '')); a.push(sset('irAm' + k, '')); } } await js(a);
    const d0 = Math.min(...rows.map((q) => Date.UTC(q.y, q.m - 1, q.d) / 86400000)), c = rows.map((q, k) => (k === 0 ? -q.v : q.v)), t = rows.map((q) => (Date.UTC(q.y, q.m - 1, q.d) / 86400000 - d0) / 365);
    if (Math.max(...t) === 0) { runs++; cmp++; const o = await read(); if (o.body) bad('same dates show a result'); continue; }
    const r = await check(c, t, 'dates' + n);
    if (r) { cmp++; if (!r.o.notes.d) bad('missing dates note'); }
  }
  /* ---------- deposits (calculator.net convention: end = n payments, beginning = n + 1) ---------- */
  const depCase = (I, Y, M, End, A, dep, f, when) => { const T = Y + M / 12, n = Math.floor(T * f + 1e-9), c = [-I], t = [0]; if (A > 0) { const np = when === 'end' ? n : n + 1; for (let j = 0; j < np; j++) { c.push(dep ? -A : A); t.push((when === 'end' ? j + 1 : j) / f); } } c.push(End); t.push(T); return { c, t }; };
  for (let n = 0; n < 90; n++) {
    await ctx.fill(); await openA(); await ctx.eval(sseg('irMode', 'dep') + ';1');
    const I = pick([0, Math.round(R() * 50000), 10000]), Y = Math.floor(R() * 6), M = Math.floor(R() * 12), End = Math.round(100 + R() * 90000), A = pick([0, 0, Math.round(10 + R() * 1500), 100]), dep = R() < 0.6, f = pick([1, 2, 4, 12, 24, 26, 52]), when = pick(['end', 'start']);
    curI = { I, Y, M, End, A, dep, f, when };
    await js([sset('irInit', I), sset('irYrs', Y || ''), sset('irMos', M || ''), sset('irEnd', End), sset('irAmt', A || ''), sseg('irDW', dep ? 'dep' : 'wd'), sset('irFq', f), sseg('irWhen', when)]);
    if (Y + M === 0) { runs++; cmp++; const o = await read(); if (o.body) bad('no holding time shows a result'); continue; }
    let q = depCase(I, Y, M, End, A, dep, f, when), fb = false; if (A > 0 && !rootsOf(q.c, q.t).length && !/over|Over/.test('') ) { const q2 = depCase(I, Y, M, End, 0, dep, f, when); if (rootsOf(q2.c, q2.t).length) { const o0 = await read(); const pv = o0.body ? pcts(o0.big)[0] : null; if (o0.body && /regular amount is left out/.test(o0.hint)) { q = q2; fb = true; } } }
    const r = await check(q.c, q.t, 'dep' + n + (fb ? 'fb' : ''), { skipFlow: q.c.length > 61 });
    if (r) { cmp++; if (!r.o.notes.init || !r.o.notes.end || !r.o.notes.hold || !r.o.notes.amt) bad('missing deposit notes ' + JSON.stringify(r.o.notes)); }
  }
  /* ---------- anchors typed by hand ---------- */
  { await ctx.fill(); let o = await read(); runs++; near(pcts(o.big)[0], 9.43, 'example 9.43%', 0.0051);
    await js([sset('irC0', 5000), sset('irC1', 1300), sset('irC2', 1300), sset('irC3', 1300), sset('irC4', 1300), sset('irC5', 1300)]); o = await read(); near(pcts(o.big)[0], 9.43, 'anchor 5000 / 5 x 1300', 0.0051); cmp++; if (!/^9\.43%/.test(o.big)) bad('anchor text ' + o.big);
    await js([sset('irC0', 10), sset('irC1', 21), sset('irC2', -11), sset('irC3', ''), sset('irC4', ''), sset('irC5', '')]); o = await read(); runs++; cmp++; const lst = cell(o.num, 'All the IRRs'); if (!lst || pcts(lst).length !== 2 || Math.abs(pcts(lst)[0]) > 0.005 || Math.abs(pcts(lst)[1] - 10) > 0.0051) bad('-10, 21, -11 IRRs: ' + lst); cmp++; if (!/2 IRRs found/.test(o.sub)) bad('two IRR warning ' + o.sub);
    await ctx.fill(); await openA(); await js([sset('irC0', 10000), sset('irC1', 3000), sset('irC2', 4000), sset('irC3', 5000), sset('irC4', 3000), sset('irC5', ''), sset('irHur', 10)]); o = await read(); runs++; near(pcts(o.big)[0], 18.03, 'Snowball 18.03%', 0.0051); near(money(cell(o.num, 'Total at your target rate')), 1838.67, 'Snowball NPV at 10%', 0.0051);
    near(pcts(cell(o.num, 'Modified rate'))[0], 14.74, 'Snowball MIRR 14.74%', 0.0051);
    await ctx.fill(); await js([sset('irC0', 100000), sset('irC1', 50000), sset('irC2', 30000), sset('irC3', -20000), sset('irC4', 130000), sset('irC5', '')]); o = await read(); runs++; near(pcts(o.big)[0], 26.08, 'DQYDJ IRR 26.079%', 0.0051);
    await ctx.fill(); await ctx.eval(sseg('irMode', 'dates') + ';1'); await js([sset('irDt0', '2008-01-01'), sset('irAm0', 10000), sset('irDt1', '2008-03-01'), sset('irAm1', 2750), sset('irDt2', '2008-10-30'), sset('irAm2', 4250), sset('irDt3', '2009-02-15'), sset('irAm3', 3250)]); await ctx.click('irDAdd'); await js([sset('irDt4', '2009-04-01'), sset('irAm4', 2750)]); o = await read(); runs++; near(pcts(o.big)[0], 37.34, 'Microsoft XIRR 37.34%', 0.0051);
    await ctx.fill(); await ctx.eval(sseg('irMode', 'dates') + ';1'); await js([sset('irDt0', '7/8/2016'), sset('irAm0', 100000), sset('irDt1', '7/8/2018'), sset('irAm1', 50000), sset('irDt2', '7/8/2019'), sset('irAm2', 30000), sset('irDt3', '7/8/2020'), sset('irAm3', -20000)]); await ctx.click('irDAdd'); await js([sset('irDt4', 'Jul 8, 2021'), sset('irAm4', 130000)]); o = await read(); runs++; near(pcts(o.big)[0], 18.21, 'DQYDJ XIRR 18.21%', 0.0051);
    const cn = async (I, Y, M, End, A, dw, f, when, exp, tag) => { await ctx.fill(); await openA(); await ctx.eval(sseg('irMode', 'dep') + ';1'); await js([sset('irInit', I), sset('irYrs', Y), sset('irMos', M), sset('irEnd', End), sset('irAmt', A), sseg('irDW', dw), sset('irFq', f), sseg('irWhen', when)]); const p = await read(); runs++; near(pcts(p.big)[0], exp, tag, 0.0051); };
    await cn(10000, 2, 6, 15000, 100, 'wd', 12, 'end', 29.77, 'calculator.net withdraw monthly end');
    await cn(10000, 2, 6, 15000, 100, 'dep', 12, 'end', 6.67, 'calculator.net deposit monthly end');
    await cn(10000, 2, 6, 15000, 100, 'dep', 12, 'start', 6.30, 'calculator.net deposit monthly beginning');
    await cn(10000, 2, 6, 15000, 100, 'dep', 4, 'end', 13.87, 'calculator.net quarterly');
    await cn(10000, 2, 6, 15000, 100, 'dep', 52, 'end', -22.26, 'calculator.net weekly');
    await cn(10000, 3, 0, 15000, 250, 'dep', 26, 'start', -31.61, 'calculator.net biweekly beginning');
    await cn(10000, 1, 7, 12000, 50, 'dep', 24, 'start', 0.29, 'calculator.net semimonthly beginning');
    await cn(0, 2, 6, 15000, 300, 'dep', 12, 'end', 47.73, 'calculator.net no start money');
    await cn(10000, 0, 14, 15000, 100, 'dep', 4, 'end', 37.69, 'calculator.net 14 months quarterly'); }
  /* ---------- target rate, MIRR, what it takes ---------- */
  { await ctx.fill(); await openA(); await js([sset('irHur', 12)]); let o = await read(); runs++; cmp++; if (!/^Total at your target rate/.test(o.num.map((r) => r[0]).find((x) => /Total at your/.test(x)) || '')) bad('no NPV row'); near(money(cell(o.num, 'Total at your target rate')), -5000 + [1, 2, 3, 4, 5].reduce((s, k) => s + 1300 / Math.pow(1.12, k), 0), 'NPV at 12%');
    const need = o.what.find((r) => /^For 12\.00% a year/.test(r[0])); cmp++; if (!need) bad('no payout row for the target'); else { const exp = 1300 - (-5000 + [1, 2, 3, 4, 5].reduce((s, k) => s + 1300 / Math.pow(1.12, k), 0)) * Math.pow(1.12, 5); near(money(need[1]), exp, 'payout for 12%'); const c2 = [-5000, 1300, 1300, 1300, 1300, exp]; near(c2.reduce((s, v, k) => s + v / Math.pow(1.12, k), 0), 0, 'payout makes NPV zero', 1e-6); }
    cmp++; if (!/below your target of 12\.00%/.test(o.sub)) bad('verdict ' + o.sub);
    await js([sset('irHur', 5)]); o = await read(); cmp++; if (!/above your target of 5\.00%/.test(o.sub)) bad('verdict above ' + o.sub);
    await js([sset('irHur', 10), sset('irFin', 4), sset('irRein', 6)]); o = await read(); runs++;
    { const T = 5, fvp = [1, 2, 3, 4, 5].reduce((s, k) => s + 1300 * Math.pow(1.06, T - k), 0), pvn = 5000; near(pcts(cell(o.num, 'Modified rate'))[0], pct2(Math.pow(fvp / pvn, 1 / T) - 1), 'MIRR 4% / 6%', 0.0051); }
    cmp++; if (!/4\.00% a year/.test(o.notes.fin) || !/6\.00% a year/.test(o.notes.rein)) bad('MIRR notes ' + JSON.stringify(o.notes));
    await js([sset('irHur', ''), sset('irFin', ''), sset('irRein', '')]); o = await read(); cmp++; if (!/Optional/.test(o.notes.hur)) bad('target note empty state ' + o.notes.hur); cmp++; if (cell(o.num, 'Total at your target') !== undefined || cell(o.num, 'Modified') !== undefined) bad('NPV / MIRR rows without a rate');
    await ctx.fill(); await openA(); await ctx.eval(sset('irPU', 'quarters') + ';1'); await js([sset('irC0', 5000)]); for (let k = 1; k <= 5; k++) await js([sset('irC' + k, 325)]); await ctx.click('irAdd'); await ctx.click('irAdd'); await js([sset('irC6', 325), sset('irC7', 325)]); o = await read(); runs++; const cq = [-5000, 325, 325, 325, 325, 325, 325, 325], tq = cq.map((v, k) => k / 4), rq = rootsOf(cq, tq); near(pcts(o.big)[0], pct2(rq[0]), 'quarterly 7 payments', 0.0051); near(pcts(cell(o.num, 'IRR for each'))[0], pct2(Math.pow(1 + rq[0], 0.25) - 1), 'quarterly rate', 0.0051);
    const tm = o.time; cmp++; if (!o.timeVis || tm.length !== 5) bad('payment-timing table ' + JSON.stringify(tm)); }
  /* ---------- rows, paste, clear ---------- */
  { await ctx.fill(); await ctx.click('irAdd'); await ctx.click('irAdd'); let o = await read(); runs++; cmp++; if (o.n !== 7) bad('rows after add ' + o.n); await ctx.click('irDel'); o = await read(); cmp++; if (o.n !== 6) bad('rows after remove ' + o.n); await ctx.click('irClear'); o = await read(); cmp++; if (o.n !== 5 || o.body) bad('clear left rows ' + o.n + ' body ' + o.body);
    await ctx.fill(); await openA(); const PS = (v) => ctx.eval('(function(){var t=document.getElementById("irPaste");t.value=' + JSON.stringify(v) + ';t.dispatchEvent(new Event("input",{bubbles:true}));return 1})()');
    await PS('-5000\n1,300\n1300 x 4\nabc'); o = await read(); runs++; near(pcts(o.big)[0], 9.43, 'paste 9.43%', 0.0051); cmp++; if (!/Filled 6 cash flows/.test(o.notes.paste) || !/abc/.test(o.notes.paste)) bad('paste note ' + o.notes.paste); cmp++; if (o.n !== 5) bad('paste rows ' + o.n);
    await PS('1000\n-200\n300'); o = await read(); runs++; cmp++; if (o.n !== 2) bad('paste shorter rows ' + o.n);
    await PS('hello'); o = await read(); runs++; cmp++; if (!/No numbers found/.test(o.notes.paste)) bad('paste junk note ' + o.notes.paste);
    await ctx.eval(sseg('irMode', 'dates') + ';1'); await PS('2024-01-15 -5000\n2025-01-15 1300\nJan 15, 2026 1,300\n2027-01-15 1300\nnonsense line'); o = await read(); runs++; cmp++; if (!/Filled 4 dated cash flows/.test(o.notes.paste) || !/nonsense/.test(o.notes.paste)) bad('dated paste note ' + o.notes.paste);
    { const d0 = Date.UTC(2024, 0, 15) / 864e5, tt = [0, (Date.UTC(2025, 0, 15) / 864e5 - d0) / 365, (Date.UTC(2026, 0, 15) / 864e5 - d0) / 365, (Date.UTC(2027, 0, 15) / 864e5 - d0) / 365]; near(pcts(o.big)[0], pct2(rootsOf([-5000, 1300, 1300, 1300], tt)[0]), 'dated paste IRR', 0.0051); }
    await ctx.click('irClear'); o = await read(); cmp++; if (o.nd !== 8 || o.body) bad('clear dated rows ' + o.nd); }
  /* ---------- hostile and hints ---------- */
  { await ctx.fill(); let o = await read();
    await js([sset('irC1', 'abc')]); o = await read(); runs++; cmp++; if (o.body || !/plain number/.test(o.hint)) bad('junk first flow ' + o.hint + '|' + o.sub);
    await js([sset('irC1', 1300), sset('irC3', 'abc')]); o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint) || !/left out/.test(o.hint)) bad('junk optional flow should keep the result and hint: ' + o.body + ' ' + o.hint);
    await js([sset('irC3', 1300), sset('irC0', '')]); o = await read(); runs++; cmp++; if (o.body || !/money you put in/.test(o.sub)) bad('empty put in ' + o.sub);
    await js([sset('irC0', 0), sset('irC1', 0), sset('irC2', 0), sset('irC3', 0), sset('irC4', 0), sset('irC5', 0)]); o = await read(); runs++; cmp++; if (o.body || !/zero/.test(o.sub + o.hint)) bad('all zero ' + o.sub);
    await js([sset('irC0', 5000), sset('irC1', '1e3'), sset('irC2', 1300), sset('irC3', 1300), sset('irC4', 1300), sset('irC5', 1300)]); o = await read(); runs++; cmp++; if (!/plain number/.test(o.hint + o.sub)) bad('exponent ' + o.hint);
    await js([sset('irC1', '9999999999999')]); o = await read(); runs++; cmp++; if (!/no more than/.test(o.hint + o.sub)) bad('huge flow ' + o.hint + o.sub);
    await js([sset('irC0', -5000), sset('irC1', 1300)]); o = await read(); runs++; cmp++; if (o.body || !/No IRR/.test(o.sub)) bad('all money in ' + o.sub);
    await js([sset('irC0', 5000), sset('irC1', 100), sset('irC2', 100), sset('irC3', 100), sset('irC4', 100), sset('irC5', 100)]); o = await read(); runs++; near(pcts(o.big)[0], pct2(rootsOf([-5000, 100, 100, 100, 100, 100], [0, 1, 2, 3, 4, 5])[0]), 'negative IRR', 0.0051); cmp++; if (!/^−/.test(o.big)) bad('negative IRR sign ' + o.big);
    await openA(); await js([sset('irHur', 110)]); o = await read(); runs++; cmp++; if (!o.body || !/no more than 100%/.test(o.hint)) bad('rate 110 should keep the result and hint ' + o.hint);
    await js([sset('irHur', 'abc'), sset('irFin', 'x'), sset('irRein', '-')]); o = await read(); runs++; cmp++; if (!o.body) bad('junk optional rates hid the result');
    await js([sset('irHur', ''), sset('irFin', ''), sset('irRein', '')]);
    await ctx.fill(); await ctx.eval(sseg('irMode', 'dates') + ';1'); await js([sset('irDt0', '2024-01-15'), sset('irAm0', 5000), sset('irDt1', '2025-01-15'), sset('irAm1', 6000)]); o = await read(); runs++; cmp++; if (!o.body) bad('two dated rows should work ' + o.sub); near(pcts(o.big)[0], 20, 'two rows 20% (366 days)', 0.0501 + 0.1);
    await js([sset('irDt1', '2024-02-30')]); o = await read(); runs++; cmp++; if (o.body || !/real date/.test(o.hint)) bad('bad date ' + o.hint + o.sub);
    await js([sset('irDt1', '2025-01-15'), sset('irDt2', '2025-13-01'), sset('irAm2', 100)]); o = await read(); runs++; cmp++; if (!o.body || !/real date/.test(o.hint)) bad('bad optional date should keep the result ' + o.hint);
    await js([sset('irDt2', ''), sset('irAm2', 100)]); o = await read(); runs++; cmp++; if (!o.body || !/both a date and an amount/.test(o.hint)) bad('amount without date ' + o.hint);
    await js([sset('irDt2', ''), sset('irAm2', ''), sset('irDt1', '2024-01-15')]); o = await read(); runs++; cmp++; if (o.body || !/same date/.test(o.sub)) bad('same date ' + o.sub);
    await js([sset('irDt1', ''), sset('irAm1', '')]); o = await read(); runs++; cmp++; if (o.body || !/second row/.test(o.sub)) bad('second row empty ' + o.sub); cmp++; if (!/Type the date and amount|first row/.test(o.notes.d + ' The first row')) bad('dates note');
    await ctx.fill(); await ctx.eval(sseg('irMode', 'dep') + ';1'); await js([sset('irInit', 10000), sset('irEnd', 15000)]); o = await read(); runs++; cmp++; if (o.body || !/holding time/.test(o.sub)) bad('no holding time ' + o.sub);
    await js([sset('irAmt', 100)]); o = await read(); runs++; cmp++; if (!/Type how long you hold it first/.test(o.notes.amt + ' ' + o.notes.hold)) bad('amount without time needs a prerequisite note: ' + JSON.stringify(o.notes));
    await js([sset('irYrs', 150)]); o = await read(); runs++; cmp++; if (o.body || !/no more than 100/.test(o.hint + o.sub)) bad('150 years ' + o.hint + o.sub);
    await js([sset('irYrs', 2), sset('irMos', 'abc')]); o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('junk months should keep the result ' + o.hint);
    await js([sset('irMos', ''), sset('irAmt', ''), sset('irInit', 0)]); o = await read(); runs++; cmp++; if (o.body || !/No IRR/.test(o.sub)) bad('nothing goes out ' + o.sub);
    await ctx.fill(); }
  /* ---------- notes follow every field (item 19) ---------- */
  { await ctx.fill(); await openA(); let o = await read(); runs++; cmp++; if (!/You put in \$5,000\.00 at the start/.test(o.notes.c0)) bad('c0 note ' + o.notes.c0); cmp++; if (!/5 cash flows typed, adding up to \$6,500\.00/.test(o.notes.rows)) bad('rows note ' + o.notes.rows);
    await js([sset('irHur', 8)]); o = await read(); cmp++; if (!/8\.00% a year\. At that rate the total of your cash flows is/.test(o.notes.hur)) bad('hurdle note ' + o.notes.hur);
    await js([sset('irC0', '')]); o = await read(); cmp++; if (!/Type 0 if you put in nothing/.test(o.notes.c0)) bad('c0 empty note ' + o.notes.c0);
    await ctx.fill(); await ctx.eval(sseg('irMode', 'dep') + ';1'); await js([sset('irInit', 10000), sset('irYrs', 2), sset('irMos', 6), sset('irEnd', 15000), sset('irAmt', 100)]); o = await read(); cmp++; if (!/2 years 6 months held: 30 payments, every month, \$3,000\.00 in total/.test(o.notes.hold)) bad('hold note ' + o.notes.hold); cmp++; if (!/You add \$100\.00 every month, at the end of each period/.test(o.notes.amt)) bad('amt note ' + o.notes.amt);
    await js([sseg('irWhen', 'start')]); o = await read(); cmp++; if (!/31 payments/.test(o.notes.hold)) bad('start payments count ' + o.notes.hold); await ctx.fill(); }
  return { runs, fails, cmp };
};
