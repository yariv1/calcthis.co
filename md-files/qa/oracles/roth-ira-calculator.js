/* ORACLE for roth-ira-calculator: an INDEPENDENT re-implementation (never CalcThis.riEngine). Typed from IRS Notice 2025-67 / IR-2025-111 (2026: IRA limit 7,500, catch-up 1,100 from age 50,
   Roth MAGI ranges single/HoH 153,000-168,000, joint 242,000-252,000, separate-lived-together 0-10,000) and Pub 590-A Worksheet 2-2 (share = (MAGI - bottom) / width to three decimals; reduced limit =
   base - share x base, rounded UP to the next 10, minimum 200; capped by pay). Balances: yearly growth, deposit at the end (or start) of each year. Taxable account grows at rate x (1 - tax on gains).
   Traditional IRA: deposit = amount / (1 - tax now) (same cost), after-tax = balance x (1 - tax in retirement). Compared with what the page DISPLAYS over >= 250 random runs. Integer arithmetic is used for the
   phase-out so no float ties are possible. */
module.exports = async function (ctx) {
  let seed = 20261204; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 1.01 : tol))) bad(tag + ' got ' + got + ' expected ' + exp.toFixed(3)); };
  const money = (t) => { const s = String(t).replace(/,/g, ''); const m = s.match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const BANDS = { single: [153000, 168000], mfj: [242000, 252000], mfs: [0, 10000], mfsapart: [153000, 168000] };

  const limitOf = (st, magi, age, comp) => {
    const b = BANDS[st]; let base = 7500 + (age >= 50 ? 1100 : 0);
    if (comp !== undefined) base = Math.min(base, comp);
    if (magi === undefined || magi <= b[0]) return base;
    if (magi >= b[1]) return 0;
    const F = Math.round((magi - b[0]) * 1000 / (b[1] - b[0])); /* thousandths */
    let l8 = Math.ceil(base * (1000 - F) / 10000) * 10; if (l8 < 200) l8 = 200;
    return Math.min(l8, base);
  };
  const run = (i) => {
    const n = i.ret - i.age, g = 1 + i.rate / 100, gt = 1 + i.rate / 100 * (1 - (i.gain || 0) / 100);
    let roth = i.bal || 0, tax = i.bal || 0, put = 0, rn = 0, tr = 0; const hasT = i.tax !== undefined, tn = (i.tax || 0) / 100, tr_ = (i.taxRet !== undefined ? i.taxRet : (i.tax || 0)) / 100, rows = [];
    for (let k = 0; k < n; k++) {
      const L = limitOf(i.status, i.magi, i.age + k, i.comp), c = i.amt === undefined ? L : Math.min(i.amt, L), d = hasT ? c / (1 - tn) : 0;
      if (i.when === 'start') { roth = (roth + c) * g; tax = (tax + c) * gt; rn = (rn + c) * g; tr = (tr + d) * g; } else { roth = roth * g + c; tax = tax * gt + c; rn = rn * g + c; tr = tr * g + d; }
      put += c; rows.push({ age: i.age + k + 1, c, roth, tax, L });
    }
    return { n, roth, tax, put, growth: roth - (i.bal || 0) - put, rn, trAfter: tr * (1 - tr_), tr, rows, real: i.infl ? roth / Math.pow(1 + i.infl / 100, n) : roth };
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("riLab"),big:g("riBig"),sub:g("riSub"),tip:g("riTip"),body:vis("riBody"),hint:g("riHint"),mlab:g("riMLab"),mval:g("riMVal"),split:rows("riSplit"),lim:rows("riLimT"),sched:rows("riSched"),taxT:rows("riTaxT"),tradT:rows("riTradT"),taxVis:vis("riTaxWrap"),tradVis:vis("riTradWrap"),goalVis:vis("riGoalWrap"),goalT:g("riGoalT"),chart:document.querySelectorAll("#riChart svg polyline").length,limBar:document.querySelectorAll("#riLimBar .ri-seg").length};' +
    '["riStatusNote","riMagiNote","riAgeNote","riRetNote","riBalNote","riAmtNote","riRateNote","riCompNote","riWhenNote","riInflNote","riGoalNote","riTaxNote","riTaxRetNote","riGainNote","riLimKey","riChartKey"].forEach(function(i){o[i]=g(i)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("riAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  await ctx.fill(); await openA();
  const apply = async (i) => {
    const js = [], set = (id, v) => js.push('__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')'), seg = (id, v) => js.push('__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')');
    const o = (v) => v === undefined ? '' : v;
    seg('riWhen', i.when); set('riStatus', i.status);
    set('riAge', i.age); set('riRet', i.ret); set('riRate', i.rate); set('riMagi', o(i.magi)); set('riBal', o(i.bal)); set('riAmt', o(i.amt)); set('riComp', o(i.comp)); set('riInfl', o(i.infl)); set('riGoal', o(i.goal));
    set('riGain', o(i.gain)); set('riTax', o(i.tax)); set('riTaxRet', o(i.taxRet));
    await ctx.eval(js.join(';') + ';1');
  };
  const gen = () => {
    const age = pick([ri(18, 49), ri(18, 49), ri(50, 70), 49, 50]), st = pick(['single', 'mfj', 'mfs', 'mfsapart']);
    const i = { age, ret: Math.min(110, age + pick([ri(1, 12), ri(10, 40), ri(30, 50)])), rate: pick([0, 3, 5.5, 7, 7.25, ri(1, 12)]), status: st, when: R() < 0.3 ? 'start' : 'end' };
    if (i.ret <= i.age) i.ret = i.age + 1;
    if (R() < 0.7) { const b = BANDS[st]; let m = pick([ri(0, 120000), ri(b[0] - 2000, b[1] + 2000), ri(b[0], b[1]), ri(b[1], b[1] + 100000)]); m = Math.max(0, m); if ((b[1] - b[0]) === 10000 && (m - b[0]) % 10 === 5) m++; i.magi = m; }
    if (R() < 0.5) i.bal = pick([0, ri(1, 20000), ri(20000, 400000)]);
    if (R() < 0.45) i.amt = pick([0, ri(100, 4000), ri(4000, 9000), 7500, 8600, 25000]);
    if (R() < 0.25) i.comp = pick([0, ri(100, 8000), ri(8000, 90000)]);
    if (R() < 0.3) i.infl = pick([0, 2, 2.5, 3.5]);
    if (R() < 0.3) i.goal = pick([ri(20000, 300000), ri(300000, 3000000)]);
    if (R() < 0.35) i.gain = pick([0, 15, 20, 23.8]);
    if (R() < 0.35) { i.tax = pick([0, 10, 22, 24, 35]); if (R() < 0.7) i.taxRet = pick([0, 12, 22, 32]); }
    return i;
  };
  const tableVal = (rows, label, col) => { const r = rows.find((q) => q[0] === label); return r ? r[col === undefined ? 1 : col] : ''; };

  for (let k = 0; k < 300; k++) {
    const i = gen(), tag = 'run ' + k + ' ' + JSON.stringify(i);
    await apply(i); const o = await read(); runs++;
    if (!o.body) { bad(tag + ' no result: ' + o.hint); continue; }
    const e = run(i), L0 = limitOf(i.status, i.magi, i.age, i.comp);
    near(money(o.big), e.roth, tag + ' headline'); near(money(o.mval), e.roth, tag + ' sticky bar');
    cmp++; if (o.lab !== 'Roth IRA balance at ' + i.ret) bad(tag + ' label ' + o.lab);
    const sm = o.sub.match(/You put in (\S+) over (\d+) years and it earns (\S+)/);
    if (!sm) bad(tag + ' sub ' + o.sub); else { near(money(sm[1]), e.put, tag + ' sub put in'); near(money(sm[3]), e.growth, tag + ' sub growth', 1.51); cmp++; if (+sm[2] !== e.n) bad(tag + ' years ' + sm[2]); }
    near(money(tableVal(o.split, 'Money already in the account')), i.bal || 0, tag + ' split start'); near(money(tableVal(o.split, 'Money you put in')), e.put, tag + ' split put'); near(money(tableVal(o.split, 'Growth, never taxed')), e.growth, tag + ' split growth', 1.51);
    near(money(tableVal(o.split, 'Balance at ' + i.ret)), e.roth, tag + ' split balance');
    if (i.infl) near(money(tableVal(o.split, o.split.find((q) => /today/.test(q[0])) ? o.split.find((q) => /today/.test(q[0]))[0] : 'x')), e.real, tag + ' real'); else { cmp++; if (o.split.some((q) => /today/.test(q[0]))) bad(tag + ' today row without inflation'); }
    near(money(tableVal(o.lim, 'After the income phase-out')), L0, tag + ' limit table'); near(money(tableVal(o.lim, 'Per month')), L0 / 12, tag + ' limit per month');
    { const pr = o.lim.find((q) => /^Pay before tax to put in the limit/.test(q[0])); cmp++; if (i.tax !== undefined) { if (!pr) bad(tag + ' pay-before-tax row missing'); else near(money(pr[1]), L0 / (1 - i.tax / 100), tag + ' pay before tax'); } else if (pr) bad(tag + ' pay-before-tax row shown without a tax rate'); }
    const last = o.sched[o.sched.length - 1]; cmp++; if (!last || +last[0] !== i.ret) bad(tag + ' schedule last age ' + (last && last[0])); else near(money(last[2]), e.roth, tag + ' schedule last balance');
    if (e.rows.length <= 45) { cmp++; if (o.sched.length !== e.rows.length + 1) bad(tag + ' schedule rows ' + o.sched.length); const r10 = e.rows[Math.min(e.rows.length - 1, 4)]; const row = o.sched.find((q) => +q[0] === r10.age); if (row) { near(money(row[1]), r10.c, tag + ' sched put'); near(money(row[2]), r10.roth, tag + ' sched balance'); } }
    cmp++; if (i.gain !== undefined) { if (!o.taxVis) bad(tag + ' taxable table hidden'); else { near(money(tableVal(o.taxT, 'Balance at ' + i.ret, 2)), e.tax, tag + ' taxable balance'); near(money(tableVal(o.taxT, 'Roth ahead by')), e.roth - e.tax, tag + ' roth ahead'); } } else if (o.taxVis) bad(tag + ' taxable table shown');
    cmp++; if (i.tax !== undefined) { if (!o.tradVis) bad(tag + ' traditional table hidden'); else { near(money(tableVal(o.tradT, 'After tax at ' + i.ret, 1)), e.rn, tag + ' roth new'); near(money(tableVal(o.tradT, 'After tax at ' + i.ret, 2)), e.trAfter, tag + ' trad after'); } } else if (o.tradVis) bad(tag + ' traditional table shown');
    cmp++; if (i.goal !== undefined) {
      if (!o.goalVis) bad(tag + ' goal hidden'); else {
        const g = 1 + i.rate / 100, n = e.n, gn = Math.pow(g, n), F = (Math.abs(g - 1) < 1e-12 ? n : (gn - 1) / (g - 1)) * (i.when === 'start' ? g : 1), need = Math.max(0, (i.goal - (i.bal || 0) * gn) / F);
        if (need > 0) { const gm = o.goalT.match(/^(\$[\d,]+) a year \((\$[\d,]+) a month\) reaches/); if (!gm) bad(tag + ' goal text ' + o.goalT); else { near(money(gm[1]), need, tag + ' goal need', 1.01); near(money(gm[2]), need / 12, tag + ' goal month', 1.01); } } else if (!/goal/.test(o.goalT)) bad(tag + ' goal reached text ' + o.goalT);
      }
    } else if (o.goalVis) bad(tag + ' goal shown');
    cmp++; if (!(o.chart >= 2 && o.limBar === 3)) bad(tag + ' pictures ' + o.chart + ' ' + o.limBar);
    if (e.put === 0) { cmp++; const want = L0 === 0 && i.magi !== undefined && i.magi >= BANDS[i.status][1] ? /above the Roth limit/ : i.amt === 0 ? /You put in \$0 a year/ : /Your pay from work is/; if (!want.test(o.tip)) bad(tag + ' zero-contribution tip ' + o.tip); }
    cmp++; if (i.amt !== undefined && i.amt > L0 && L0 > 0 && !/Above your limit/.test(o.riAmtNote)) bad(tag + ' over-limit note ' + o.riAmtNote);
    cmp++; if (i.amt === undefined && !/^Empty: the most you can put in/.test(o.riAmtNote)) bad(tag + ' empty amt note ' + o.riAmtNote);
  }

  /* anchors typed by hand: calculator.net (30,000 start, 7,500 a year, 6%, age 30 to 65 = 1,066,343; taxable at 25% = 751,245); IRS worksheet 2-2 example (2025: 151,000 income -> 6,540) is a 2025 figure so not typed here;
     2026 single 160,000 -> share .467 -> 7,500 - 3,502.5 = 3,997.5 -> 4,000 */
  await ctx.fill(); await openA();
  await apply({ age: 30, ret: 65, rate: 6, status: 'single', when: 'end', bal: 30000, amt: 7500, gain: 25 });
  { const o = await read(); runs++; near(money(o.big), 1066343, 'anchor roth', 1.01); near(money(tableVal(o.taxT, 'Balance at 65', 2)), 751245, 'anchor taxable', 1.01); }
  await apply({ age: 30, ret: 65, rate: 7, status: 'single', when: 'end', magi: 160000 });
  { const o = await read(); runs++; near(money(tableVal(o.lim, 'After the income phase-out')), 4000, 'anchor limit 160000'); cmp++; if (!/reduced to \$4,000 \(from \$7,500\)/.test(o.riMagiNote)) bad('anchor magi note ' + o.riMagiNote); }

  /* every field reacts (QA item 19) */
  await ctx.fill(); await openA();
  await ctx.eval('["riAge","riRet","riRate","riMagi","riBal","riAmt","riComp","riInfl","riGoal","riTax","riTaxRet","riGain"].forEach(function(i){__qa.set(i,"")});1');
  await ctx.set('riMagi', '170000'); { const o = await read(); runs++; cmp++; if (!/cannot contribute directly/.test(o.riMagiNote) || !/backdoor/i.test(o.riMagiNote)) bad('magi over limit note ' + o.riMagiNote); }
  await ctx.set('riMagi', '120000'); { const o = await read(); runs++; cmp++; if (!/the full \$7,500/.test(o.riMagiNote)) bad('magi under note ' + o.riMagiNote); }
  await ctx.set('riMagi', ''); { const o = await read(); runs++; cmp++; if (!/Empty: the full 2026 limit is assumed/.test(o.riMagiNote)) bad('magi empty note ' + o.riMagiNote); }
  await ctx.set('riBal', '5000'); { const o = await read(); runs++; cmp++; if (!/already in your Roth IRA/.test(o.riBalNote)) bad('balance without ages ' + o.riBalNote); }
  await ctx.set('riAmt', '6000'); { const o = await read(); runs++; cmp++; if (!/\$6,000 a year is \$500 a month/.test(o.riAmtNote)) bad('amount without ages ' + o.riAmtNote); }
  await ctx.set('riInfl', '2.5'); { const o = await read(); runs++; cmp++; if (!/Type your ages and return/.test(o.riInflNote)) bad('inflation without ages ' + o.riInflNote); }
  await ctx.set('riGoal', '500000'); { const o = await read(); runs++; cmp++; if (!/Type your ages and return/.test(o.riGoalNote)) bad('goal without ages ' + o.riGoalNote); }
  await ctx.set('riGain', '15'); { const o = await read(); runs++; cmp++; if (!/Type your ages and return/.test(o.riGainNote)) bad('gain without ages ' + o.riGainNote); }
  await ctx.set('riTaxRet', '12'); { const o = await read(); runs++; cmp++; if (!/Type your tax rate now first/.test(o.riTaxRetNote)) bad('tax ret without tax now ' + o.riTaxRetNote); }
  await ctx.set('riTax', '22'); { const o = await read(); runs++; cmp++; if (!/you save 22% now/.test(o.riTaxNote)) bad('tax now note ' + o.riTaxNote); }
  await ctx.set('riComp', '3000'); { const o = await read(); runs++; cmp++; if (!/at most/.test(o.riCompNote)) bad('comp note ' + o.riCompNote); }
  await ctx.set('riAge', '30'); { const o = await read(); runs++; cmp++; if (!/Under 50 the limit is \$7,500/.test(o.riAgeNote)) bad('age note ' + o.riAgeNote); }
  await ctx.set('riAge', '52'); { const o = await read(); runs++; cmp++; if (!/At 50 or older the limit is \$8,600/.test(o.riAgeNote)) bad('age 52 note ' + o.riAgeNote); }
  await ctx.set('riRet', '65'); { const o = await read(); runs++; cmp++; if (!/13 years of saving/.test(o.riRetNote)) bad('ret note ' + o.riRetNote); }
  await ctx.set('riRet', '58'); { const o = await read(); runs++; cmp++; if (!/Before 59½/.test(o.riRetNote)) bad('ret 58 note ' + o.riRetNote); }
  await ctx.set('riRate', '7'); { const o = await read(); runs++; cmp++; if (!/At 7% a year, money grows/.test(o.riRateNote)) bad('rate note ' + o.riRateNote); }
  await ctx.set('riComp', ''); await ctx.set('riComp', '0'); { const o = await read(); runs++; cmp++; if (!/at most/.test(o.riCompNote)) bad('comp zero note ' + o.riCompNote); }
  await ctx.set('riRet', '65'); await ctx.set('riComp', '');
  await ctx.seg('riWhen', 'start'); { const o = await read(); runs++; cmp++; if (!/1 January/.test(o.riWhenNote)) bad('when note ' + o.riWhenNote); }
  await ctx.seg('riWhen', 'end');
  await ctx.set('riStatus', 'mfj'); { const o = await read(); runs++; cmp++; if (!/242,000/.test(o.riStatusNote) || !/252,000/.test(o.riStatusNote)) bad('mfj status note ' + o.riStatusNote); }
  await ctx.set('riStatus', 'mfs'); { const o = await read(); runs++; cmp++; if (!/\$0/.test(o.riStatusNote) || !/10,000/.test(o.riStatusNote)) bad('mfs status note ' + o.riStatusNote); }
  /* income above the limit: nothing goes in, the balance still grows */
  await ctx.fill(); await ctx.set('riMagi', '300000'); await ctx.set('riStatus', 'single'); { const o = await read(); runs++; cmp++; if (!/above the Roth limit/.test(o.tip) || money(o.big) !== Math.round(10000 * Math.pow(1.07, 35))) bad('over limit headline ' + o.big + ' ' + o.tip); }
  await ctx.set('riBal', ''); { const o = await read(); runs++; cmp++; if (money(o.big) !== 0 || !/no balance to grow/.test(o.tip)) bad('over limit, no balance ' + o.big + ' ' + o.tip); }
  await ctx.fill();

  /* hostile values */
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' / ' + o.sub + ' / ' + o.big); await ctx.fill(); await openA(); };
  await hostile('riAge', '-5', /cannot be negative/); await hostile('riAge', 'abc', /plain number/); await hostile('riAge', '30.5', /whole number/); await hostile('riAge', '150', /up to 100/);
  await hostile('riRet', '20', /must be above your age/); await hostile('riRet', '30', /must be above your age/); await hostile('riRet', '200', /up to 110/);
  await hostile('riRate', '-3', /cannot be negative/); await hostile('riRate', '90', /no more than 30%/); await hostile('riRate', 'x', /plain number/);
  { await ctx.set('riBal', 'abc'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('optional junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('riMagi', '12k'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('magi junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('riAmt', '-4'); const o = await read(); runs++; cmp++; if (!o.body || !/cannot be negative/.test(o.hint)) bad('amount negative hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('riTax', '100'); const o = await read(); runs++; cmp++; if (!o.body || !/no more than 60%/.test(o.hint)) bad('tax 100 hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('riAge', '30'); await ctx.set('riRet', '65'); await ctx.set('riRate', '30'); await ctx.set('riBal', '1000000000'); const o = await read(); runs++; cmp++; if (!o.body || /NaN|Infinity|undefined/.test(o.big + o.sub)) bad('huge run ' + o.big + ' ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('riRate', '0'); const o = await read(); runs++; near(money(o.big), 10000 + limitOf('single', 95000, 30, undefined) * 20 + limitOf('single', 95000, 50, undefined) * 15, 'zero rate headline'); await ctx.fill(); await openA(); }
  return { runs, fails };
};
