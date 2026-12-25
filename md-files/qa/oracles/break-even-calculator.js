/* ORACLE for break-even-calculator: an INDEPENDENT re-implementation (never CalcThis.beEngine), typed from the OpenStax definitions.
   Unit counts are worked in BigInt on thousandths so rounding up never depends on the page's floating point; back-solved answers are
   checked by putting them back into the profit equation. Compared with what the page DISPLAYS over many random runs. */
module.exports = async function (ctx) {
  let seed = 20261227; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { cmp++; if (!c) bad(m); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { cmp++; const t = tol !== undefined ? tol : (Math.abs(exp) >= 1e5 || (cur && cur.cur === 'JPY') ? 0.51 : 0.0051) + Math.abs(exp) * 1e-9; if (!(Math.abs(got - exp) <= t)) bad(tag + ' got ' + got + ' expected ' + exp); };
  const th = (x) => BigInt(Math.round(x * 1e9));
  const cdiv = (a, b) => Number((a + b - 1n) / b);                       /* both in billionths */
  const IDS = ['beFixed', 'bePrice', 'beMargin', 'beMarkup', 'beVar', 'beUnits', 'beTarget', 'beTax', 'beStart', 'beWord'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("beLab"),big:g("beBig"),sub:g("beSub"),tip:g("beTip"),hint:g("beHint"),body:vis("beBody"),mval:g("beMVal"),num:rows("beNumT"),stmt:rows("beStmtT"),mix:rows("beMixT"),what:rows("beWhatT"),vol:rows("beVolT"),mixVis:vis("beMixWrap"),volVis:vis("beVolWrap"),slide:g("beSlideOut"),lines:document.querySelectorAll("#beChart polyline").length,exp:document.querySelectorAll("#beChart svg .be-exp").length,steps:g("beSteps"),copy:g("beCopyTxt"),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const apply = async (i) => {
    const a = ['__qa.click("beClear")', '(function(){var b=document.getElementById("beAdvBtn");if(!/Go simple/.test(b.textContent))b.click()})()'];
    a.push(set('beFind', i.find || 'units'), set('bePer', i.per || 'month'), set('beCur', i.cur || 'USD'), '__qa.seg("beHow","' + (i.how || 'price') + '")');
    IDS.forEach((id) => { const k = id.slice(2); if (i[k] !== undefined) a.push(set(id, i[k])); });
    (i.fx || []).forEach((v, n) => a.push('__qa.click("beAddFix")', set('befx' + (n + 1) + 'a', v)));
    (i.vr || []).forEach((v, n) => a.push('__qa.click("beAddVar")', set('bevr' + (n + 1) + 'a', v)));
    (i.pr || []).forEach((q, n) => a.push('__qa.click("beAddProd")', set('bepr' + (n + 1) + 'p', q.p), set('bepr' + (n + 1) + 'v', q.v), set('bepr' + (n + 1) + 'w', q.w)));
    if (i.mw !== undefined) a.push(set('beMix', i.mw));
    await ctx.eval(a.join(';') + ';1');
  };
  const sum = (a) => (a || []).reduce((s, x) => s + x, 0);

  const expect = (i) => {
    const find = i.find || 'units', how = find === 'var' || find === 'price' ? 'price' : i.how || 'price';
    let F, v, p, U = i.Units > 0 ? i.Units : null;
    const tax = i.Tax || 0, T0 = (i.Target || 0) / (1 - tax / 100); let T = T0;
    if (find !== 'fixed') { if (i.Fixed === undefined) { if (sum(i.fx) > 0) F = sum(i.fx); else return { err: 1 }; } else { if (find !== 'units' && !(i.Fixed > 0)) return { err: 1 }; F = i.Fixed + sum(i.fx); } }
    if (find !== 'var') { if (i.Var === undefined) return { err: 1 }; v = i.Var + sum(i.vr); }
    if (find !== 'price') {
      if (how === 'price') { if (!(i.Price > 0)) return { err: 1 }; p = i.Price; }
      else { const q = how === 'margin' ? i.Margin : i.Markup; if (!(q > 0) || !(v > 0)) return { err: 1 }; p = how === 'margin' ? v / (1 - q / 100) : v * (1 + q / 100); }
    }
    if (find !== 'units' && !U) return { err: 1 };
    let mix = null, units = null;
    if (find === 'units') {
      const extra = i.pr || [], w0 = extra.length && i.mw > 0 ? i.mw : 1;
      const avg = (all) => { const W = sum(all.map((q) => q.w)); return [sum(all.map((q) => q.p * q.w)) / W, sum(all.map((q) => q.v * q.w)) / W]; };
      let all = [{ p, v, w: w0 }].concat(extra), m = avg(all);
      /* added unit cost lines that would make the sales a loss are left out first, with a note; then products that would */
      if (!(m[0] > m[1] + 1e-9) && sum(i.vr) > 0) {
        const bp = how === 'price' ? p : how === 'margin' ? i.Var / (1 - i.Margin / 100) : i.Var * (1 + i.Markup / 100);
        const bare = [{ p: bp, v: i.Var, w: w0 }].concat(extra), bm = avg(bare);
        if (bm[0] > bm[1] + 1e-9) { all = bare; m = bm; p = bp; v = i.Var; }
      }
      if (extra.length && m[0] > m[1] + 1e-9) { mix = all; p = m[0]; v = m[1]; }
      else if (extra.length) { p = all[0].p; v = all[0].v; }
      if (!(p > v + 1e-9)) return { err: 1 };
      if (mix) { const Cm = mix.reduce((s, q) => s + th(q.p - q.v) * BigInt(q.w), 0n); units = mix.map((q) => cdiv(th(F) * BigInt(q.w), Cm)); }
    } else if (find === 'price') p = v + (F + T) / U;
    else if (find === 'var') { v = p - (F + T) / U; if (v < -1e-9) { v = p - F / U; T = 0; if (v < -1e-9) return { err: 1 }; } v = Math.max(0, v); }
    else { if (!(p > v + 1e-9)) return { err: 1 }; F = (p - v) * U - T; if (F < -1e-9) { F = (p - v) * U; T = 0; } F = Math.max(0, F); }
    const cm = p - v; if (!(cm > 1e-12)) return { err: 1 };
    const be = F / cm; if (be > 1e12) return { err: 1 };
    /* nothing past 100 trillion is shown: refused, or the optional box is left out */
    if (be * p > 1e14) return { err: 1 };
    if (U && p * U > 1e14) { if (find !== 'units') return { err: 1 }; U = null; }
    if (T > 0 && (F + T) / cm * p > 1e14) T = 0;
    let beUnits;
    if (mix) beUnits = sum(units);
    else if (how === 'price' && (find === 'units' || find === 'fixed')) beUnits = cdiv(th(F), th(p) - th(v));
    else beUnits = Math.ceil(be - 1e-6);
    return { find, how, F, p, v, cm, be, beUnits, U, T, tax, mix, units, profit: U ? cm * U - F : null };
  };

  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++; const x = expect(i);
    if (x.err) { ok(!o.body && o.big === '—', tag + ' result shown for a bad case ' + o.big); ok(o.sub.length > 5, tag + ' no explanation'); return; }
    if (!o.body) { ok(false, tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const big = x.find === 'units' ? x.beUnits : x.find === 'price' ? x.p : x.find === 'var' ? x.v : x.F;
    near(num(o.big), big, tag + ' big', x.find === 'units' ? 0.001 : undefined);
    ok(o.mval === o.big, tag + ' sticky bar');
    if (x.find === 'units') near(num(o.sub), x.be * x.p, tag + ' break-even sales under the headline');
    const N = {}; o.num.forEach((r) => { N[r[0]] = r[1]; });
    const get = (re) => { const k = Object.keys(N).find((q) => re.test(q)); return k === undefined ? undefined : num(N[k]); };
    near(get(/^Left from each/), x.cm, tag + ' contribution margin');
    near(get(/^Contribution margin ratio/), x.cm / x.p * 100, tag + ' margin ratio');
    if (x.v > 1e-9) near(get(/^Markup/), x.cm / x.v * 100, tag + ' markup', 0.0051 + x.cm / x.v * 1e-7);
    near(get(/, exact$/), x.be, tag + ' exact units');
    near(get(/^Break-even sales/), x.be * x.p, tag + ' sales');
    if (x.T > 0 && x.find === 'units') { near(get(/^(Units|Cups|Hours|Seats) for your profit/), Math.ceil((x.F + x.T) / x.cm - 1e-6), tag + ' target units', 0.001); near(get(/^Sales for your profit/), (x.F + x.T) * x.p / x.cm, tag + ' target sales'); }
    if (x.U) {
      near(get(/^(Profit|Loss) at your sales/), Math.abs(x.profit), tag + ' profit');
      near(get(/^(Safety margin|Short of break-even),(?! share)/), Math.abs(x.U - x.be), tag + ' safety units');
      near(get(/share of sales$/), Math.abs(x.U - x.be) / x.U * 100, tag + ' safety share');
      if (x.tax > 0 && x.profit > 0.01) near(get(/^Profit after tax/), x.profit * (1 - x.tax / 100), tag + ' after tax');
      if (x.profit > 1) near(get(/^Operating leverage/), x.cm * x.U / x.profit, tag + ' leverage', 0.02);
      if (x.F > 0) near(get(/^Time at your pace/), x.be / x.U, tag + ' time');
      if (i.Start > 0) { const net = x.profit * (x.profit > 0 ? 1 - x.tax / 100 : 1), k = Object.keys(N).find((q) => /to earn back/.test(q)); ok(k !== undefined, tag + ' payback row'); if (net > 0.01) near(num(N[k]), i.Start / net, tag + ' payback'); else ok(/Never/.test(N[k]), tag + ' payback never'); }
    }
    /* where the sales money goes */
    if (x.be > 0 || x.U) {
      const cols = [x.be].concat(x.U ? [x.U] : []);
      cols.forEach((u, c) => { const s = x.p * u; [s, x.v * u, x.cm * u, x.F, x.cm * u - x.F].forEach((val, r) => near(num(o.stmt[r][c + 1]), val, tag + ' statement ' + r + ' ' + c, (Math.abs(val) >= 1e5 || i.cur === 'JPY' ? 0.51 : 0.011) + Math.abs(s) * 1e-9)); });
    }
    /* several products */
    ok(o.mixVis === !!x.mix, tag + ' product table');
    if (x.mix) { x.units.forEach((u, n) => near(num(o.mix[n][3]), u, tag + ' product ' + n + ' units', 0.001)); near(num(o.mix[x.mix.length][3]), x.beUnits, tag + ' all units', 0.001); }
    /* what moves it */
    const wi = [[0.9, 1, 1], [1.1, 1, 1], [1, 0.9, 1], [1, 1.1, 1], [1, 1, 0.9], [1, 1, 1.1]];
    ok(o.what.length === 6, tag + ' what-if rows');
    wi.forEach((w, n) => { const p = x.p * w[0], v = x.v * w[1], F = x.F * w[2], c = p - v; if (c > 1e-9) { const e = F / c, got = num(o.what[n][1]); ok(got >= e - 0.001 - e * 1e-9 && got < e + 1.001 + e * 1e-9, tag + ' what-if units ' + n + ' got ' + got + ' exact ' + e); } else ok(/Never/.test(o.what[n][1]), tag + ' what-if never ' + n); if (x.U) near(num(o.what[n][2]), c * x.U - F, tag + ' what-if profit ' + n, (Math.abs(c * x.U - F) >= 1e5 || i.cur === 'JPY' ? 0.51 : 0.011) + Math.abs(p * x.U) * 1e-9); });
    /* other volumes */
    ok(o.volVis === x.be > 0, tag + ' volume table');
    if (x.be > 0) { ok(o.vol.length === 7, tag + ' volume rows'); o.vol.forEach((r, n) => { const u = num(r[0]); near(num(r[3]), x.cm * u - x.F, tag + ' volume profit ' + n, (i.cur === 'JPY' ? 0.51 : 0.011) + Math.max(0.51 * (Math.abs(u) >= 1e5 ? 1 : 0), 0) + x.cm * 0.006 + Math.abs(x.p * u) * 1e-9 + (Math.abs(x.cm * u - x.F) >= 1e5 ? 0.51 : 0)); }); }
    ok(o.lines === 3, tag + ' chart lines ' + o.lines); ok(o.exp === (x.U ? 1 : 0), tag + ' expected sales mark');
    ok(/^At /.test(o.slide), tag + ' slider text ' + o.slide);
    ok(o.copy.indexOf('calcthis.co/break-even-calculator/') >= 0, tag + ' copy text');
    /* every typed field says something */
    const shown = { Fixed: x.find !== 'fixed', Price: x.find !== 'price' && x.how === 'price', Margin: x.find !== 'price' && x.how === 'margin', Markup: x.find !== 'price' && x.how === 'markup', Var: x.find !== 'var', Units: true, Target: true, Tax: true, Start: true, Word: true };
    Object.keys(shown).forEach((k) => { if (i[k] !== undefined && shown[k]) ok((o.notes['be' + k + 'Note'] || '').length > 0, tag + ' be' + k + ' silent'); });
  };

  await ctx.fill();
  /* cost lines while working backwards are part of the answer */
  await check({ find: 'var', Fixed: 8000, Price: 5, Units: 3500, vr: [0.5] }, 'lines in var'); { const o = await read(); ok(/Counted inside/.test(o.notes.bevr1note), 'var line note ' + o.notes.bevr1note); ok(o.num.some((q) => /^Left for other unit costs/.test(q[0]) && Math.abs(num(q[1]) - (5 - 8000 / 3500 - 0.5)) < 0.006), 'left after lines'); }
  await check({ find: 'fixed', Var: 1.8, Price: 5, Units: 3500, fx: [1200] }, 'lines in fixed'); { const o = await read(); ok(/Counted inside/.test(o.notes.befx1note), 'fixed line note'); ok(o.num.some((q) => /^Left for other fixed costs/.test(q[0]) && num(q[1]) === 3.2 * 3500 - 1200), 'left fixed'); }
  /* anchors typed by hand. OpenStax 3.2: $18,000 fixed at a 0.80 ratio = $22,500 of sales; CM $80 and $16,000 wanted: (18,000+16,000)/80 = 425 units */
  await check({ Fixed: 18000, Price: 100, Var: 20 }, 'openstax ratio'); { const o = await read(); ok(/22,500/.test(o.sub) && o.big === '225', 'anchor 22,500: ' + o.big + ' ' + o.sub); }
  await check({ Fixed: 18000, Price: 100, Var: 20, Target: 16000 }, 'openstax target'); { const o = await read(); const r = o.num.find((q) => /^(Units|Cups|Hours|Seats) for your profit/.test(q[0])); ok(r && r[1] === '425', 'anchor 425: ' + JSON.stringify(r)); }
  /* OpenStax 3.5: break-even 1,700 units = $153,000, sold 2,500 units, margin of safety 32% */
  await check({ Fixed: 85000, Price: 90, Var: 40, Units: 2500 }, 'manteo'); { const o = await read(); ok(o.big === '1,700' && /153,000/.test(o.sub), 'manteo ' + o.big); ok(o.num.some((q) => /share of sales/.test(q[0]) && q[1] === '32%'), 'manteo 32%'); }
  /* GigaCalculator's own example on screen: price 14, margin 28.57, markup 40 (cost 10) */
  await check({ how: 'markup', Fixed: 1000, Var: 10, Markup: 40 }, 'giga markup'); { const o = await read(); ok(o.big === '250', 'markup anchor ' + o.big); }

  const opt = (p, v) => R() < p ? pick(v) : undefined;
  for (let k = 0; k < 240; k++) {
    const find = pick(['units', 'units', 'units', 'units', 'price', 'var', 'fixed']), how = find === 'units' || find === 'fixed' ? pick(['price', 'price', 'price', 'margin', 'markup']) : 'price';
    const i = { find, how, per: pick(['month', 'week', 'year']), cur: R() < 0.12 ? pick(['EUR', 'GBP', 'INR', 'JPY']) : 'USD' };
    if (find !== 'fixed') i.Fixed = pick([0, 500, 3000, 8000, 12345.67, 85000, 1000000]);
    if (find !== 'var') i.Var = pick([0, 0.35, 1.8, 10, 22.5, 40]);
    if (find !== 'price') { if (how === 'price') i.Price = pick([2, 5, 14, 40, 99.99, 250]); else if (how === 'margin') i.Margin = pick([10, 28.57, 64, 90]); else i.Markup = pick([15, 40, 150, 400]); }
    if (find !== 'units' || R() < 0.55) i.Units = pick([1, 100, 450, 2000, 3500, 100000]);
    i.Target = opt(0.3, [500, 4000, 50000]); i.Tax = opt(0.2, [10, 21, 35]); i.Start = opt(0.2, [2000, 12000, 500000]); i.Word = opt(0.15, ['cup', 'hour', 'seats']);
    if (R() < 0.15) i.fx = [pick([100, 1200])].concat(R() < 0.5 ? [pick([350.5, 999])] : []);
    if (R() < 0.15 && find !== 'var') i.vr = [pick([0.25, 1])];
    if (find === 'units' && R() < 0.2) { i.pr = [{ p: pick([4, 12, 60]), v: pick([1, 3, 20]), w: pick([1, 2, 5]) }]; if (R() < 0.5) i.pr.push({ p: pick([8, 100]), v: pick([2, 30]), w: pick([1, 3]) }); if (R() < 0.5) i.mw = pick([1, 3, 10]); }
    Object.keys(i).forEach((q) => { if (i[q] === undefined) delete i[q]; });
    await check(i, 'run#' + k);
  }
  for (const i of [{}, { Fixed: 100 }, { Fixed: 100, Price: 5 }, { Fixed: 100, Price: 5, Var: 5 }, { Fixed: 100, Price: 4, Var: 9 }, { Fixed: 'abc', Price: 5, Var: 1 }, { how: 'margin', Fixed: 100, Var: 0, Margin: 40 }, { find: 'price', Fixed: 100, Var: 1 }, { find: 'var', Fixed: 100000, Price: 2, Units: 10 }, { find: 'fixed', Price: 1, Var: 2, Units: 10 }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '—', 'hostile result shown'); ok(/Type|Fix|Finish|zero|above|needs|cover|more than/i.test(o.sub + ' ' + o.hint), 'hostile no explanation: ' + o.sub);
  }
  const silent = async (i, id, re) => { cur = i; await apply(i); const o = await read(); runs++; ok(re.test(o.notes[id] || ''), id + ': ' + o.notes[id]); };
  await silent({ Target: 500 }, 'beTargetNote', /main fields above/);
  await silent({ Start: 500 }, 'beStartNote', /main fields above/);
  await silent({ Fixed: 100, Price: 5, Var: 1, Start: 500 }, 'beStartNote', /expected sales/);
  await silent({ Fixed: 100, Price: 5, Var: 1, Tax: 20 }, 'beTaxNote', /Applies once/);
  await silent({ mw: 3 }, 'beMixNote', /^$/);
  await silent({ pr: [{ p: '', v: '', w: '' }], mw: 3, Fixed: 100, Price: 5, Var: 1 }, 'beMixNote', /price and cost/);
  await silent({ pr: [{ p: 9, v: '', w: '' }], Fixed: 100, Price: 5, Var: 1 }, 'bepr1note', /price and cost/);
  /* expected sales is optional when finding break-even sales: typed key by key it never takes the result away */
  for (const word of ['3,500', "5'10", '0.', '99999999999999', '-5', 'abc']) {
    cur = { typing: word }; await apply({ Fixed: 8000, Price: 5, Var: 1.8 });
    for (let k = 1; k <= word.length; k++) { await ctx.eval(set('beUnits', word.slice(0, k)) + ';1'); const o = await read(); ok(o.body && o.big === '2,500', 'optional units hid the result at ' + word.slice(0, k)); }
    runs++;
  }
  cur = null; await ctx.fill();
  return { runs, fails };
};
