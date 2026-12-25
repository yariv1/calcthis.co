/* ORACLE for rule-of-72-calculator: an INDEPENDENT re-implementation (never CalcThis.r72Engine). Typed from the definitions (Wikipedia: Rule of 72):
   exact periods = ln(m) / ln(1 + e), e = effective growth per period; rule = k x log2(m) / rate; rate needed = m^(1/t) - 1; compounding n times a period: (1 + r/n)^n - 1; continuous e^r - 1.
   Compared with what the page DISPLAYS over many random runs of the three modes, units, compounding, targets, fees, inflation, ages and compared rates. */
module.exports = async function (ctx) {
  let seed = 20261225; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { cmp++; if (!c) bad(m); };
  const clean = (t) => String(t).replace(/,/g, '').replace(/−/g, '-');
  const num = (t) => { const m = clean(t).match(/-?\d+\.?\d*(e\d+)?/); return m ? parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag) => { cmp++; const tol = Math.abs(exp) >= 1e12 ? Math.abs(exp) * 0.006 : Math.abs(exp) >= 1e6 ? 0.51 : (exp !== 0 && Math.abs(exp) < 0.01) ? 6e-7 : 0.0051 + Math.abs(exp) * 1e-9; if (!(Math.abs(got - exp) <= tol)) bad(tag + ' got ' + got + ' expected ' + exp); };
  const PER = { year: 1, month: 12, day: 365 };
  const eff = (r, c) => c === 'cont' ? Math.expm1(r / 100) : Math.expm1(PER[c] * Math.log1p(r / 100 / PER[c]));
  const nom = (e, c) => c === 'cont' ? Math.log1p(e) * 100 : PER[c] * Math.expm1(Math.log1p(e) / PER[c]) * 100;
  const IDS = ['r72Rate', 'r72Years', 'r72Mult', 'r72Amt', 'r72Goal', 'r72Infl', 'r72Fee', 'r72Age', 'r72Until', 'r72B', 'r72C'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("r72Lab"),big:g("r72Big"),sub:g("r72Sub"),tip:g("r72Tip"),hint:g("r72Hint"),body:vis("r72Body"),mval:g("r72MVal"),rules:rows("r72RulesT"),mile:rows("r72MileT"),rate:rows("r72RateT"),real:rows("r72RealT"),age:rows("r72AgeT"),ageT:g("r72AgeT1"),realVis:vis("r72RealWrap"),ageVis:vis("r72AgeWrap"),cmpVis:vis("r72CmpWrap"),cmp:[].map.call(document.querySelectorAll("#r72Cmp .r72-row"),function(r){return [r.querySelector(".r72-rl").textContent,r.querySelector("b").textContent]}),' +
    'svg:document.querySelectorAll("#r72Body svg").length,how:document.querySelectorAll("#r72How li").length,key:g("r72RulesKey"),copy:g("r72CopyTxt")};' +
    '["r72Find","r72Rate","r72Years","r72Mult","r72Amt","r72Goal","r72Unit","r72Comp","r72Infl","r72Fee","r72Age","r72Until","r72B","r72C"].forEach(function(i){o[i+"Note"]=g(i+"Note")});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("r72AdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const apply = async (i) => {
    const a = IDS.map((id) => set(id, ''));
    a.push(seg('r72Find', i.find), seg('r72Unit', i.unit || 'year'), set('r72Comp', i.comp || 'year'));
    IDS.forEach((id) => { const k = id.slice(3); if (i[k] !== undefined) a.push(set(id, i[k])); });
    await ctx.eval(a.join(';') + ';1');
  };

  const expect = (i) => {
    const u = i.unit || 'year', f = i.find, c = u === 'year' && f !== 'halve' ? (i.comp || 'year') : 'year';
    let m = i.Mult !== undefined ? i.Mult : 2, goal = false;
    if (i.Goal !== undefined && f !== 'halve' && i.Amt > 0 && i.Goal > i.Amt && i.Goal / i.Amt <= 1e6) { m = i.Goal / i.Amt; goal = true; }
    if (!(m > 1)) m = 2;
    const L = Math.log2(m);
    if (f === 'rate') { if (!(i.Years > 0)) return { err: true }; const t = i.Years, rate = nom(Math.expm1(Math.log(m) / t), c), rule = 72 * L / t; if (rate > 1e9) return { err: true }; return { f, u, c, m, goal, t, rate, main: rule, ex: rate }; }
    const r = i.Rate; if (r === undefined || !(r > 0)) return { err: true };
    const e = eff(r, c), t = Math.log(m) / Math.log1p(e); if (!(t > 0) || t > 1e9) return { err: true };
    return { f, u, c, m, goal, t, rate: r, main: 72 * L / r, ex: t };
  };

  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++; const x = expect(i);
    if (x.err) { ok(!o.body, tag + ' result shown for a bad case'); ok(/Type|Fix|Finish|At 0|negative|never|loses|too|falling/i.test(o.sub + ' ' + o.hint), tag + ' no explanation: ' + o.sub); return; }
    if (!o.body) { ok(false, tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const unit = x.u;
    near(num(o.big), x.main, tag + ' big');
    if (x.f === 'rate') ok(/%$/.test(o.big), tag + ' big should be a percent ' + o.big); else ok(new RegExp('^[\\d,.]+ ' + unit + 's?$').test(o.big), tag + ' big unit ' + o.big);
    ok(o.mval === o.big, tag + ' sticky bar ' + o.mval);
    near(num(o.sub.split('Exact:')[1] || ''), x.ex, tag + ' exact in the sub line');
    /* rules table: 72, 70, 69.3 (+115 when tripling), exact last */
    const L = Math.log2(x.m), ks = [72, 70, 69.3];
    ks.forEach((k, n) => { const v = x.f === 'rate' ? k * L / x.t : k * L / x.rate; const row = o.rules[n]; ok(row && row[0] === 'Rule of ' + k, tag + ' rules row ' + k); if (row) { near(num(row[1]), v, tag + ' rule ' + k); near(num(row[2]), Math.abs(v / x.ex - 1) * 100 * (v < x.ex ? -1 : 1), tag + ' rule ' + k + ' off'); } });
    const has115 = x.m === 3 && x.f !== 'halve';
    ok(o.rules.length === (has115 ? 5 : 4), tag + ' rules rows ' + o.rules.length);
    if (has115) near(num(o.rules[3][1]), 115 / (x.f === 'rate' ? x.t : x.rate), tag + ' rule 115');
    near(num(o.rules[o.rules.length - 1][1]), x.ex, tag + ' exact row');
    /* milestones: doubling k at k x the exact doubling time */
    const rate = x.rate, T2 = Math.LN2 / Math.log1p(eff(rate, x.c)), n = Math.min(6, Math.max(4, Math.ceil(L - 1e-9)));
    ok(o.mile.length === n, tag + ' milestone rows ' + o.mile.length + ' want ' + n);
    o.mile.forEach((row, k) => { near(num(row[1]), T2 * (k + 1), tag + ' milestone ' + (k + 1)); if (i.Amt > 0) near(num(row[2]), x.f === 'halve' ? i.Amt / Math.pow(2, k + 1) : i.Amt * Math.pow(2, k + 1), tag + ' milestone money ' + (k + 1)); else ok(row.length === 2, tag + ' money column without an amount'); });
    ok(o.svg === 3, tag + ' three pictures, got ' + o.svg);
    ok(o.how >= 2, tag + ' steps');
    /* rate table: the 8% row */
    const r8 = o.rate.find((q) => q[0] === '8%');
    if (r8 && Math.abs(Math.round(rate * 100) / 100 - 8) > 1e-9) { near(num(r8[1]), Math.log(x.m) / Math.log1p(eff(8, x.c)), tag + ' table 8% exact'); near(num(r8[2]), 72 * L / 8, tag + ' table 8% rule 72'); near(num(r8[3]), 69.3 * L / 8, tag + ' table 8% rule 69.3'); }
    ok(o.rate.length >= 19, tag + ' rate table rows ' + o.rate.length);
    /* money in the tip */
    if (i.Amt > 0) ok(x.f === 'halve' ? /buys what/.test(o.tip) : /becomes/.test(o.tip), tag + ' tip lacks money: ' + o.tip);
    /* fees and inflation */
    const fee = i.Fee || 0, infl = i.Infl || 0, fi = x.f !== 'halve' && (fee > 0 || infl > 0);
    ok(fi === o.realVis, tag + ' fee table visibility ' + o.realVis);
    if (fi) {
      const re = (1 + eff(rate, x.c) - fee / 100) / (1 + infl / 100) - 1;
      const row = o.real.find((q) => /^(Real growth|Growth a \w+ after)/.test(q[0])); ok(!!row, tag + ' no real row'); if (row) near(num(row[1]), re * 100, tag + ' real growth');
      const tr = o.real.find((q) => /^Exact time/.test(q[0]));
      if (re > 0) { ok(!!tr, tag + ' no real time'); if (tr) near(num(tr[1]), Math.log(x.m) / Math.log1p(re), tag + ' real time'); } else ok(!tr, tag + ' real time shown though growth <= 0');
    }
    /* ages */
    const ages = x.f !== 'halve' && unit === 'year' && i.Age !== undefined && i.Until !== undefined && i.Until > i.Age;
    ok(ages === o.ageVis, tag + ' age block visibility ' + o.ageVis);
    if (ages) {
      const yrs = i.Until - i.Age, rows = Math.min(12, Math.floor(yrs / T2 + 1e-9));
      ok(o.age.length === rows, tag + ' age rows ' + o.age.length + ' want ' + rows);
      o.age.forEach((row, k) => near(num(row[1]), i.Age + T2 * (k + 1), tag + ' age ' + (k + 1)));
      const m = clean(o.ageT).match(/: (-?[\d.]+) doublings/); ok(!!m, tag + ' doublings text ' + o.ageT); if (m) near(parseFloat(m[1]), yrs / T2, tag + ' doublings');
    }
    /* compare */
    const others = [i.B, i.C].filter((q) => q > 0);
    ok((others.length > 0) === o.cmpVis, tag + ' compare visibility');
    if (others.length) { const all = [x.t].concat(others.map((q) => Math.log(x.m) / Math.log1p(eff(q, x.c)))).sort((a, b) => a - b); ok(o.cmp.length === all.length, tag + ' compare rows ' + o.cmp.length); o.cmp.forEach((row, k) => near(num(row[1]), all[k], tag + ' compare ' + k)); }
    /* every typed field says something */
    ['Rate', 'Years', 'Mult', 'Amt', 'Goal', 'Infl', 'Fee', 'Age', 'Until', 'B', 'C'].forEach((k) => { const hidden = (k === 'Rate' && x.f === 'rate') || (k === 'Years' && x.f !== 'rate') || (k === 'Goal' && x.f === 'halve'); if (i[k] !== undefined && !hidden) ok(o['r72' + k + 'Note'].length > 0, tag + ' r72' + k + ' silent'); });
  };

  await ctx.fill(); await openA();
  /* anchors typed by hand */
  await check({ find: 'time', Rate: 8 }, 'anchor 8%'); { const o = await read(); ok(o.big === '9 years', 'anchor 8% rule ' + o.big); near(num(o.sub.split('Exact:')[1]), 9.006, 'anchor exact 8%'); }
  await check({ find: 'rate', Years: 10 }, 'anchor 10 years'); { const o = await read(); ok(o.big === '7.2%', 'anchor rate ' + o.big); near(num(o.sub.split('Exact:')[1]), 7.18, 'anchor exact rate'); }
  await check({ find: 'halve', Rate: 3 }, 'anchor halve 3%'); { const o = await read(); ok(o.big === '24 years', 'anchor halve ' + o.big); near(num(o.sub.split('Exact:')[1]), 23.45, 'anchor exact halve'); }
  for (const a of [[1, 69.66], [2, 35], [6, 11.9], [10, 7.27], [25, 3.11], [50, 1.71]]) { await apply({ find: 'time', Rate: a[0] }); const o = await read(); runs++; cur = a; near(num(o.sub.split('Exact:')[1]), a[1], 'Wikipedia table ' + a[0] + '%'); }

  const opt = (p, v) => R() < p ? pick(v) : undefined;
  for (let k = 0; k < 190; k++) {
    const find = pick(['time', 'time', 'time', 'rate', 'halve']);
    const i = { find, unit: pick(['year', 'year', 'year', 'month', 'day']), comp: pick(['year', 'year', 'month', 'day', 'cont']), Mult: opt(0.35, [3, 4, 5, 10, 100, 1.5]), Amt: opt(0.4, [1000, 10000, 2500]), Infl: opt(0.25, [2, 3, 12]), Fee: opt(0.25, [0.5, 1, 30]), Age: opt(0.3, [20, 30, 50]), Until: opt(0.35, [25, 65, 90]), B: opt(0.25, [2, 6.5, 15]), C: opt(0.2, [4, 9]) };
    if (R() < 0.12) { i.Amt = 10000; i.Goal = pick([20000, 30000, 50000, 125000]); }
    if (find === 'rate') i.Years = pick([0.5, 1, 3, 6, 10, 18, 36, 100]); else i.Rate = pick([0.25, 1, 2.5, 4, 6, 7, 8, 9.5, 12, 18, 30, 72, 100, 250]);
    Object.keys(i).forEach((q) => { if (i[q] === undefined) delete i[q]; });
    await check(i, 'run#' + k);
  }
  /* cases that must explain themselves */
  for (const i of [{ find: 'time', Rate: 0 }, { find: 'time', Rate: -4 }, { find: 'halve', Rate: 0 }, { find: 'halve', Rate: -2 }, { find: 'time' }, { find: 'rate' }, { find: 'rate', Years: 0 }, { find: 'time', Rate: 'abc' }, { find: 'time', Rate: 5000 }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '—', 'hostile result shown'); ok(/Type|Fix|At 0|negative|never|loses|falling|above|no more/i.test(o.sub + ' ' + o.hint), 'hostile no explanation: ' + o.sub + ' ' + o.hint);
  }
  /* prerequisites */
  const silent = async (i, id, re) => { cur = i; await apply(i); const o = await read(); runs++; ok(re.test(o[id]), id + ': ' + o[id]); };
  await silent({ find: 'time', Infl: 3 }, 'r72InflNote', /Type the rest/);
  await silent({ find: 'time', Goal: 5000 }, 'r72GoalNote', /starting amount first/);
  await silent({ find: 'time', Rate: 8, Amt: 10000, Goal: 500 }, 'r72GoalNote', /./);
  { const o = await read(); ok(/must be above/.test(o.hint), 'goal below start hint: ' + o.hint); ok(o.body, 'goal below start hides the result'); }
  await silent({ find: 'time', Age: 30 }, 'r72AgeNote', /target age too/);
  await silent({ find: 'time', Until: 65 }, 'r72UntilNote', /your age too/i);
  await silent({ find: 'time', Rate: 8, Age: 60, Until: 50 }, 'r72UntilNote', /above your age/);
  await silent({ find: 'time', Rate: 2, unit: 'month', Age: 30, Until: 65 }, 'r72AgeNote', /yearly rate/);
  await silent({ find: 'time', B: 5 }, 'r72BNote', /Type the rest/);
  await silent({ find: 'time', Rate: 8, Mult: 0.5 }, 'r72MultNote', /./);
  { const o = await read(); ok(o.body && /above 1/.test(o.hint), 'bad multiple must not hide the result: ' + o.hint); }
  cur = null; await ctx.fill();
  return { runs, fails };
};
