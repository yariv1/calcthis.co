/* ORACLE for 401k-calculator: an INDEPENDENT re-implementation (never CalcThis.k4Engine). Typed from IRS Notice 2025-67 / Notice 2026-66 (limits below) and the calculator.net 401(k) calculator
   anchor (age 30, pay 75,000, balance 35,000, 10%, match 50% up to 3%, retire 65, life 85, raise 3%, return 6%, inflation 3%: 1,711,800 at 65, 608,345 in today's money; employee side incl. balance 488,466,
   match 68,020, returns 1,155,315; withdrawals 12,264 a month fixed, 149,243 a year fixed, 9,494 a month rising with inflation). Model: each year the balance grows by the net return and the year's money
   (yours + employer's) goes in through the year (adds half a year of growth), or at the end / start. Compared with what the page DISPLAYS over >= 250 random runs. */
module.exports = async function (ctx) {
  let seed = 20261207; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 1.01 : tol))) bad(tag + ' got ' + got + ' expected ' + exp.toFixed(3)); };
  const money = (t) => { const s = String(t).replace(/,/g, ''); const m = s.match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  /* IRS limits typed from the notices: [deferral, catch-up 50+, catch-up 60-63, all additions, pay counted] */
  const LIM = { 2025: [23500, 7500, 11250, 70000, 350000], 2026: [24500, 8000, 11250, 72000, 360000], 2027: [25500, 8500, 11750, 75000, 375000] };
  const defer = (yr, age) => LIM[yr][0] + (age >= 60 && age <= 63 ? LIM[yr][2] : age >= 50 ? LIM[yr][1] : 0);

  /* i: year, age, ret, sal, bal, pct | monthly, mpct, mlim, m2pct, m2lim, ps, raise, rate, fee, infl, when, comp ; f: flags {noEmp, noBal, noOwn} */
  const sim = (i, f) => {
    f = f || {}; const n = i.ret - i.age, net = Math.max(-50, i.rate - (i.fee || 0)), L = LIM[i.year];
    let bal = f.noBal ? 0 : (i.bal || 0), own = 0, emp = 0, mat = 0, lost = 0; const rows = [];
    for (let k = 0; k < n; k++) {
      const age = i.age + k, sal = i.sal * Math.pow(1 + (i.raise || 0) / 100, k), cp = Math.min(sal, L[4]);
      const want = i.monthly !== undefined ? i.monthly * 12 : (i.pct || 0) / 100 * sal;
      let mine = Math.min(want, defer(i.year, age), sal); if (f.noOwn) mine = 0;
      const reg = Math.min(mine, L[0]);
      const tier = (x) => { const a = (i.mlim || 0) / 100 * cp, b = (i.m2lim || 0) / 100 * cp; return (i.mpct || 0) / 100 * Math.min(x, a) + (i.m2pct || 0) / 100 * Math.min(Math.max(0, x - a), b); };
      let m = f.noEmp ? 0 : tier(mine), ps = f.noEmp ? 0 : (i.ps || 0) / 100 * cp, er = m + ps;
      const cap = Math.min(L[3], cp); if (reg + er > cap + 0.005) { const e2 = Math.max(0, cap - reg); if (er > 0) { m = m * e2 / er; ps = ps * e2 / er; } er = e2; }
      const full = tier(Math.min(defer(i.year, age), sal)), ls = Math.max(0, full - m);
      const add = mine + er; let b = bal;
      if (i.comp === 'monthly') { const rm = net / 1200; for (let q = 0; q < 12; q++) { if (i.when === 'start') b = (b + add / 12) * (1 + rm); else if (i.when === 'end') b = b * (1 + rm) + add / 12; else b = b * (1 + rm) + add / 12 * (1 + rm / 2); } }
      else { const g = 1 + net / 100; if (i.when === 'start') b = (b + add) * g; else if (i.when === 'end') b = b * g + add; else b = b * g + add * (1 + net / 200); }
      bal = b; own += mine; emp += er; mat += m; lost += ls;
      rows.push({ age: age + 1, mine, er, bal, m, ls, full, want, lim: defer(i.year, age), capped: want > Math.min(defer(i.year, age), sal) + 0.005 });
    }
    return { n, bal, own, emp, mat, lost, rows, growth: bal - (f.noBal ? 0 : (i.bal || 0)) - own - emp, real: bal / Math.pow(1 + (i.infl || 0) / 100, n), net };
  };
  /* retirement draws */
  const draws = (B, rr, infl, nm) => {
    const rm = rr / 1200, ny = nm / 12, rl = (rr - infl) / 1200, an = (r, k) => Math.abs(r) < 1e-12 ? k : (1 - Math.pow(1 + r, -k)) / r;
    return { fm: B / an(rm, nm), fy: B / an(rr / 100, ny), pm: B / an(rl, nm), r4m: B * 0.04 / 12, r4y: B * 0.04 };
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("k4Lab"),big:g("k4Big"),sub:g("k4Sub"),tip:g("k4Tip"),body:vis("k4Body"),hint:g("k4Hint"),mlab:g("k4MLab"),mval:g("k4MVal"),split:rows("k4Split"),lim:rows("k4LimT"),sched:rows("k4Sched"),draw:rows("k4Draw"),matchT:rows("k4MatchTbl"),tradT:rows("k4TradT"),earlyT:rows("k4EarlyT"),matchVis:vis("k4MatchWrap"),tradVis:vis("k4TradWrap"),earlyVis:vis("k4EarlyWrap"),goalVis:vis("k4GoalWrap"),lastVis:vis("k4LastWrap"),retVis:vis("k4RetWrap"),retBad:g("k4RetBad"),goalT:g("k4GoalT"),lastT:g("k4LastT"),matchText:g("k4MatchT"),limText:g("k4LimText"),chart:document.querySelectorAll("#k4Chart svg polygon").length,limBar:document.querySelectorAll("#k4LimBar .k4-seg").length};' +
    '["k4AgeNote","k4SalNote","k4BalNote","k4AmtNote","k4MNote","k4RetNote","k4LifeNote","k4RaiseNote","k4RateNote","k4FeeNote","k4InflNote","k4M2Note","k4PSNote","k4RRateNote","k4TaxNowNote","k4TaxRetNote","k4GoalNote","k4TakeNote","k4EAmtNote","k4EFedNote","k4EStNote","k4YearNote","k4WhenNote","k4CompNote","k4PenNote","k4ChartKey","k4DrawKey"].forEach(function(i){o[i]=g(i)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("k4AdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  await ctx.fill(); await openA();
  const apply = async (i) => {
    const js = [], set = (id, v) => js.push('__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')'), seg = (id, v) => js.push('__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')');
    const o = (v) => v === undefined ? '' : v;
    seg('k4Mode', i.monthly !== undefined ? 'amt' : 'pct'); seg('k4When', i.when); seg('k4Comp', i.comp); seg('k4Pen', i.pen || 'yes'); set('k4Year', i.year);
    set('k4Age', i.age); set('k4Ret', i.ret); set('k4Rate', i.rate); set('k4Sal', i.sal); set('k4Amt', i.monthly !== undefined ? i.monthly : i.pct);
    set('k4Bal', o(i.bal)); set('k4MPct', o(i.mpct)); set('k4MLim', o(i.mlim)); set('k4Life', o(i.life)); set('k4Raise', o(i.raise)); set('k4Fee', o(i.fee)); set('k4Infl', o(i.infl));
    set('k4M2Pct', o(i.m2pct)); set('k4M2Lim', o(i.m2lim)); set('k4PS', o(i.ps)); set('k4RRate', o(i.rrate)); set('k4TaxNow', o(i.taxNow)); set('k4TaxRet', o(i.taxRet));
    set('k4Goal', o(i.goal)); set('k4Take', o(i.take)); set('k4EAmt', o(i.eamt)); set('k4EFed', o(i.efed)); set('k4ESt', o(i.est));
    await ctx.eval(js.join(';') + ';1');
  };
  const gen = () => {
    const age = pick([ri(18, 49), ri(18, 49), ri(50, 70), 49, 50, 59, 60, 63]);
    const i = { year: pick([2026, 2026, 2025, 2027]), age, ret: Math.min(110, age + pick([ri(1, 12), ri(10, 40), ri(30, 50)])), rate: pick([0, 4, 6, 6.5, 8, ri(1, 12)]), sal: pick([ri(20000, 90000), ri(90000, 250000), ri(250000, 700000), 75000]), when: pick(['mid', 'mid', 'end', 'start']), comp: pick(['yearly', 'yearly', 'monthly']) };
    if (i.ret <= i.age) i.ret = i.age + 1;
    if (R() < 0.3) i.monthly = pick([0, ri(50, 800), ri(800, 3000), ri(3000, 6000)]); else i.pct = pick([0, ri(1, 10), ri(10, 30), ri(30, 100), 15]);
    if (R() < 0.5) i.bal = pick([0, ri(1, 40000), ri(40000, 500000)]);
    if (R() < 0.65) { i.mpct = pick([25, 50, 100, ri(10, 100)]); i.mlim = pick([3, 4, 6, ri(1, 20)]); if (R() < 0.3) { i.m2pct = pick([25, 50]); i.m2lim = pick([2, 4]); } }
    if (R() < 0.2) i.ps = pick([0, 3, 5, 12]);
    if (R() < 0.5) i.raise = pick([0, 2, 3, ri(1, 8)]);
    if (R() < 0.3) i.fee = pick([0, 0.5, 1, 2]);
    if (R() < 0.5) i.infl = pick([0, 2.5, 3, ri(1, 6)]);
    if (R() < 0.4) i.life = pick([ri(60, 100), 85, 90]);
    if (R() < 0.25) i.rrate = pick([0, 3, 4, 5, ri(1, 8)]);
    if (R() < 0.3) { i.taxNow = pick([0, 12, 22, 24, 35]); if (R() < 0.7) i.taxRet = pick([0, 12, 22, 32]); }
    if (R() < 0.3) i.goal = pick([2000, 5000, 8000, ri(1000, 15000)]);
    if (R() < 0.3) i.take = pick([1000, 3000, 8000, ri(500, 15000)]);
    if (R() < 0.25) { i.eamt = pick([1000, 10000, ri(500, 80000)]); if (R() < 0.7) i.efed = pick([0, 10, 22, 32]); if (R() < 0.6) i.est = pick([0, 3, 5, 9]); i.pen = pick(['yes', 'no']); }
    return i;
  };
  const tableVal = (rows, label, col) => { const r = rows.find((q) => q[0] === label || (label instanceof RegExp && label.test(q[0]))); return r ? r[col === undefined ? 1 : col] : ''; };
  const rowOf = (rows, re) => rows.find((q) => re.test(q[0]));
  const pOf = (i, over) => Object.assign({}, i, over);

  for (let k = 0; k < 280; k++) {
    const i = gen(), tag = 'run ' + k + ' ' + JSON.stringify(i);
    await apply(i); const o = await read(); runs++;
    if (!o.body) { bad(tag + ' no result: ' + o.hint); continue; }
    const e = sim(i), n = e.n, infl = i.infl || 0, life = i.life !== undefined ? i.life : 85;
    near(money(o.big), e.bal, tag + ' headline'); near(money(o.mval), e.bal, tag + ' sticky bar');
    cmp++; if (o.lab !== '401(k) balance at ' + i.ret) bad(tag + ' label ' + o.lab);
    if (infl > 0) { const sm = o.sub.match(/^(\$[\d,]+) in today’s money, after (\d+) years$/); if (!sm) bad(tag + ' sub ' + o.sub); else { near(money(sm[1]), e.real, tag + ' sub real'); cmp++; if (+sm[2] !== n) bad(tag + ' years ' + sm[2]); } }
    else { cmp++; if (o.sub !== 'After ' + n + ' years of saving') bad(tag + ' sub ' + o.sub); }
    near(money(tableVal(o.split, 'Money you put in')), e.own, tag + ' split own'); near(money(tableVal(o.split, 'Money your employer adds')), e.emp, tag + ' split employer');
    near(money(tableVal(o.split, 'Growth')), e.growth, tag + ' split growth', 1.51); near(money(tableVal(o.split, 'Balance at ' + i.ret)), e.bal, tag + ' split balance');
    cmp++; if ((i.bal || 0) > 0 !== !!rowOf(o.split, /^Money already/)) bad(tag + ' split start row');
    near(money(tableVal(o.lim, 'You can defer')), LIM[i.year][0], tag + ' lim defer'); near(money(tableVal(o.lim, 'Your limit at ' + i.age)), defer(i.year, i.age), tag + ' lim at age');
    near(money(tableVal(o.lim, 'You and your employer together')), LIM[i.year][3], tag + ' lim total'); near(money(tableVal(o.lim, 'Pay counted for the match')), LIM[i.year][4], tag + ' lim pay');
    { const last = o.sched[o.sched.length - 1]; cmp++; if (!last || parseInt(last[0], 10) !== i.ret) bad(tag + ' schedule last age ' + (last && last[0])); else { near(money(last[3]), e.bal, tag + ' schedule last balance'); const lr = e.rows[e.rows.length - 1]; near(money(last[1]), lr.mine, tag + ' schedule last own'); near(money(last[2]), lr.er, tag + ' schedule last employer'); if (infl > 0) near(money(last[4]), e.bal / Math.pow(1 + infl / 100, n), tag + ' schedule last real'); } }
    if (e.rows.length <= 45) { cmp++; if (o.sched.length !== e.rows.length + 1) bad(tag + ' schedule rows ' + o.sched.length); const flagged = o.sched.filter((q) => /◂/.test(q[0])).length; cmp++; if (flagged !== e.rows.filter((r) => r.capped).length) bad(tag + ' flagged years ' + flagged + ' vs ' + e.rows.filter((r) => r.capped).length); }
    cmp++; if (!(o.chart === 3 && o.limBar === 3)) bad(tag + ' pictures ' + o.chart + ' ' + o.limBar);
    /* match section */
    const hasM = i.mpct > 0 && i.mlim > 0;
    cmp++; if (hasM !== o.matchVis) bad(tag + ' match section visible ' + o.matchVis);
    if (hasM && o.matchVis) {
      const r0 = e.rows[0];
      near(money(tableVal(o.matchT, 'You get', 1)), r0.m, tag + ' match first'); near(money(tableVal(o.matchT, 'You get', 2)), e.mat, tag + ' match all');
      near(money(tableVal(o.matchT, 'Full match', 1)), r0.full, tag + ' full first'); near(money(tableVal(o.matchT, 'Full match', 2)), e.mat + e.lost, tag + ' full all', 1.51);
      near(money(tableVal(o.matchT, 'Left on the table', 1)), r0.ls, tag + ' left first'); near(money(tableVal(o.matchT, 'Left on the table', 2)), e.lost, tag + ' left all', 1.51);
      if (e.lost > 0.5) { cmp++; if (!/leave \$[\d,]+ of free match on the table/.test(o.matchText)) bad(tag + ' match text ' + o.matchText); } else { cmp++; if (!/You get the full match/.test(o.matchText)) bad(tag + ' match text full ' + o.matchText); }
    }
    /* retirement */
    const nm = Math.round((life - i.ret) * 12), ok = nm > 0, rret = i.rrate !== undefined ? i.rrate : e.net;
    cmp++; if (o.retVis !== ok) bad(tag + ' retirement section visible ' + o.retVis + ' life ' + life);
    if (ok) {
      const d = draws(e.bal, rret, infl, nm), hasTax = i.taxNow !== undefined, tr = i.taxRet !== undefined ? i.taxRet : (i.taxNow || 0), def = Math.pow(1 + infl / 100, n);
      const cols = (re) => { const r = rowOf(o.draw, re); return r || null; };
      const chk = (re, perM, perY, nme) => {
        const r = cols(re); cmp++; if (!r) { bad(tag + ' draw row missing ' + nme); return; }
        near(money(r[1]), perM, tag + ' ' + nme + ' month'); near(money(r[2]), perY, tag + ' ' + nme + ' year');
        let c = 3; if (infl > 0) { near(money(r[c]), perM / def, tag + ' ' + nme + ' today'); c++; } if (hasTax) near(money(r[c]), perM * (1 - tr / 100), tag + ' ' + nme + ' after tax');
      };
      chk(/^Same every month/, d.fm, d.fm * 12, 'fixed month'); chk(/^Same every year/, d.fy / 12, d.fy, 'fixed year'); chk(/^4% of balance/, d.r4m, d.r4y, 'rule');
      cmp++; if ((infl > 0) !== !!cols(/^Same buying power/)) bad(tag + ' buying power row ' + infl); else if (infl > 0) chk(/^Same buying power/, d.pm, d.pm * 12, 'power');
      /* how long it lasts */
      cmp++; if ((i.take !== undefined) !== o.lastVis) bad(tag + ' last section visible ' + o.lastVis);
      if (i.take !== undefined && o.lastVis) {
        const rm = rret / 1200; let months; if (Math.abs(rm) < 1e-12) months = e.bal / i.take; else if (e.bal * rm >= i.take - 1e-9) months = Infinity; else months = -Math.log(1 - e.bal * rm / i.take) / Math.log(1 + rm);
        cmp++; if (months === Infinity) { if (!/never uses up/.test(o.lastT)) bad(tag + ' last never ' + o.lastT); } else { const am = o.lastT.match(/until age ([\d.]+)\./); if (!am) bad(tag + ' last text ' + o.lastT); else if (Math.abs(+am[1] - (i.ret + months / 12)) > 0.06) bad(tag + ' last age ' + am[1] + ' vs ' + (i.ret + months / 12).toFixed(2)); }
      }
      /* goal */
      cmp++; if ((i.goal !== undefined) !== o.goalVis) bad(tag + ' goal section visible ' + o.goalVis);
      if (i.goal !== undefined && o.goalVis) {
        const rreal = (rret - infl) / 1200, an = Math.abs(rreal) < 1e-12 ? nm : (1 - Math.pow(1 + rreal, -nm)) / rreal, need = i.goal * Math.pow(1 + infl / 100, n) * an;
        const nmatch = o.goalT.match(/needs (\$[\d,]+) at /); cmp++; if (!nmatch) bad(tag + ' goal text ' + o.goalT); else near(money(nmatch[1]), need, tag + ' goal need', 1.01);
        const at = (p) => sim(pOf(i, { monthly: undefined, pct: p })).bal;
        cmp++; if (e.bal >= need) { if (!/already reaches it/.test(o.goalT)) bad(tag + ' goal already ' + o.goalT); }
        else if (at(100) < need) { if (!/reaches only/.test(o.goalT)) bad(tag + ' goal unreachable ' + o.goalT); }
        else { const pm = o.goalT.match(/That takes ([\d.]+)% of your pay/); if (!pm) bad(tag + ' goal pct text ' + o.goalT); else { const pc = +pm[1]; if (!(at(Math.max(0, pc - 0.06)) <= need + 1 && at(pc + 0.06) >= need - 1)) bad(tag + ' goal pct ' + pc + ' bal(' + (pc - 0.06) + ')=' + at(Math.max(0, pc - 0.06)).toFixed(0) + ' bal(' + (pc + 0.06) + ')=' + at(pc + 0.06).toFixed(0) + ' need ' + need.toFixed(0)); } }
      }
    } else { cmp++; if (!/must be after the age you retire/.test(o.retBad)) bad(tag + ' retBad ' + o.retBad); }
    /* traditional vs Roth */
    cmp++; if ((i.taxNow !== undefined) !== o.tradVis) bad(tag + ' trad visible ' + o.tradVis);
    if (i.taxNow !== undefined && o.tradVis) {
      const own = sim(i, { noEmp: true, noBal: true }).bal, start = sim(Object.assign({}, i, { pct: 0, monthly: undefined }), { noEmp: true }).bal, empB = e.bal - start - own, tN = i.taxNow / 100, tR = (i.taxRet !== undefined ? i.taxRet : i.taxNow) / 100;
      const trad = e.bal * (1 - tR), roth = own * (1 - tN) + (start + empB) * (1 - tR);
      const r = rowOf(o.tradT, /^After tax in retirement/); cmp++; if (!r) bad(tag + ' trad row'); else { near(money(r[1]), trad, tag + ' trad after'); near(money(r[2]), roth, tag + ' roth after'); }
    }
    /* early withdrawal */
    cmp++; if ((i.eamt !== undefined) !== o.earlyVis) bad(tag + ' early visible ' + o.earlyVis);
    if (i.eamt !== undefined && o.earlyVis) {
      const f = i.eamt * (i.efed || 0) / 100, s = i.eamt * (i.est || 0) / 100, p = (i.pen || 'yes') === 'yes' ? i.eamt * 0.1 : 0;
      near(money(tableVal(o.earlyT, /^Federal tax/)), f, tag + ' early fed'); near(money(tableVal(o.earlyT, /^State and local/)), s, tag + ' early state');
      if (p > 0) near(money(tableVal(o.earlyT, 'Extra 10% tax')), p, tag + ' early pen'); near(money(tableVal(o.earlyT, 'You receive')), i.eamt - f - s - p, tag + ' early net', 1.01);
    }
    /* zero-contribution run is still a valid result */
    cmp++; if (/NaN|Infinity|undefined/.test(o.big + o.sub + o.tip)) bad(tag + ' bad text');
  }

  /* anchors typed by hand: calculator.net example */
  await ctx.fill(); await openA();
  await apply({ year: 2026, age: 30, ret: 65, rate: 6, sal: 75000, bal: 35000, pct: 10, mpct: 50, mlim: 3, raise: 3, infl: 3, life: 85, when: 'mid', comp: 'yearly' });
  { const o = await read(); runs++; near(money(o.big), 1711800, 'anchor balance', 1.01); near(money(o.sub), 608345, 'anchor today', 1.01);
    near(money(tableVal(o.split, 'Growth')), 1155315, 'anchor growth', 1.01); near(money(tableVal(o.split, 'Money you put in')) + 35000, 488466, 'anchor employee side', 1.01); near(money(tableVal(o.split, 'Money your employer adds')), 68020, 'anchor match', 1.01);
    near(money(tableVal(o.draw, 'Same every month')), 12264, 'anchor fixed month', 1.01); near(money(tableVal(o.draw, 'Same every year', 2)), 149243, 'anchor fixed year', 1.01); near(money(tableVal(o.draw, 'Same buying power')), 9494, 'anchor power month', 1.01); }

  /* every field reacts (QA item 19) */
  await ctx.fill(); await openA();
  await ctx.eval('["k4Age","k4Sal","k4Bal","k4Amt","k4MPct","k4MLim","k4Ret","k4Life","k4Raise","k4Rate","k4Fee","k4Infl","k4M2Pct","k4M2Lim","k4PS","k4RRate","k4TaxNow","k4TaxRet","k4Goal","k4Take","k4EAmt","k4EFed","k4ESt"].forEach(function(i){__qa.set(i,"")});1');
  const note = async (id, v, key, re, what) => { await ctx.set(id, v); const o = await read(); runs++; cmp++; if (!re.test(o[key])) bad('note ' + what + ' (' + id + '=' + v + ') -> ' + o[key]); };
  await note('k4Bal', '5000', 'k4BalNote', /already in your 401\(k\)/, 'balance alone');
  await note('k4Amt', '10', 'k4AmtNote', /Type your pay to see it in dollars/, 'percent without pay');
  await note('k4Sal', '75000', 'k4SalNote', /\$6,250 a month before tax/, 'pay');
  await note('k4Amt', '10', 'k4AmtNote', /10% of \$75,000 is \$7,500 a year, \$625 a month/, 'percent with pay');
  await note('k4MPct', '50', 'k4MNote', /needs a limit too/, 'match rate without limit');
  await note('k4MLim', '3', 'k4MNote', /50% of what you put in, on up to 3% of your pay/, 'match');
  await note('k4Age', '30', 'k4AgeNote', /Under 50 you can defer up to \$24,500/, 'age 30');
  await note('k4Age', '55', 'k4AgeNote', /At 55 you can defer up to \$32,500/, 'age 55');
  await note('k4Age', '62', 'k4AgeNote', /At 62 you can defer up to \$35,750 .* ages 60 to 63/, 'age 62');
  await note('k4Age', '30', 'k4AgeNote', /Under 50/, 'age 30 again');
  await note('k4Ret', '65', 'k4RetNote', /35 years of saving/, 'retire');
  await note('k4Life', '90', 'k4LifeNote', /has to last 25 years after you retire at 65/, 'life');
  await note('k4Raise', '3', 'k4RaiseNote', /Type the rest to see where it ends|Your pay grows to/, 'raise');
  await note('k4Rate', '6', 'k4RateNote', /At 6% a year, money grows 7\.7 times over 35 years/, 'rate');
  await note('k4Fee', '1', 'k4FeeNote', /come off the return: 1% a year/, 'fee');
  await note('k4Rate', '6', 'k4RateNote', /minus 1% fees = 5%/, 'rate with fee');
  await note('k4Infl', '3', 'k4InflNote', /balance in today’s money is/, 'inflation');
  await note('k4M2Pct', '25', 'k4M2Note', /Type the second limit too/, 'second rate only');
  await note('k4M2Lim', '2', 'k4M2Note', /25% of what you put in on the next 2%/, 'second tier');
  await note('k4PS', '3', 'k4PSNote', /adds 3% of your pay/, 'profit sharing');
  await note('k4RRate', '5', 'k4RRateNote', /Used for the money you take out/, 'retirement return');
  await note('k4TaxRet', '12', 'k4TaxRetNote', /Type your tax rate now first/, 'tax ret first');
  await note('k4TaxNow', '22', 'k4TaxNowNote', /you save 22% now/, 'tax now');
  await note('k4Goal', '5000', 'k4GoalNote', /See “Reaching your income goal” below/, 'goal');
  await note('k4Take', '8000', 'k4TakeNote', /See “How long it lasts” below/, 'take');
  await note('k4EAmt', '10000', 'k4EAmtNote', /See “If you take money out early” below/, 'early amount');
  await note('k4EFed', '22', 'k4EFedNote', /^$/, 'early fed with amount');
  await note('k4Bal', '0', 'k4BalNote', /start from \$0/, 'balance zero');
  await ctx.fill(); await ctx.eval('["k4Age","k4Sal","k4Amt","k4Ret","k4Rate","k4Bal","k4MPct","k4MLim"].forEach(function(i){__qa.set(i,"")});1');
  await note('k4EAmt', '10000', 'k4EAmtNote', /Type the rest above to see what you keep/, 'early amount without the rest');
  await note('k4EFed', '22', 'k4EFedNote', /^$/, 'early fed with amount typed');
  await ctx.set('k4EAmt', ''); await note('k4EFed', '22', 'k4EFedNote', /Type the amount first/, 'early fed without amount');
  await note('k4Goal', '5000', 'k4GoalNote', /Type the rest above to see the percent you need/, 'goal without the rest');
  await note('k4Take', '8000', 'k4TakeNote', /Type the rest above to see how long it lasts/, 'take without the rest');
  await note('k4Infl', '3', 'k4InflNote', /Type the rest to see it in today’s money/, 'inflation without the rest');
  await ctx.fill(); await openA();
  await ctx.seg('k4When', 'start'); { const o = await read(); runs++; cmp++; if (!/1 January/.test(o.k4WhenNote)) bad('when start note ' + o.k4WhenNote); }
  await ctx.seg('k4When', 'end'); { const o = await read(); runs++; cmp++; if (!/end of the year/.test(o.k4WhenNote)) bad('when end note ' + o.k4WhenNote); }
  await ctx.seg('k4When', 'mid');
  await ctx.seg('k4Comp', 'monthly'); { const o = await read(); runs++; cmp++; if (!/twelve monthly steps/.test(o.k4CompNote)) bad('comp note ' + o.k4CompNote); }
  await ctx.seg('k4Comp', 'yearly');
  await ctx.set('k4Year', '2027'); { const o = await read(); runs++; cmp++; if (!/defer \$25,500/.test(o.k4YearNote) || !/\$75,000/.test(o.k4YearNote)) bad('year 2027 note ' + o.k4YearNote); }
  await ctx.set('k4Year', '2026');

  /* the limit changes the numbers: 2025 vs 2027 */
  await ctx.fill(); await openA();
  await apply({ year: 2025, age: 40, ret: 41, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 23500, 'limit 2025'); }
  await apply({ year: 2026, age: 40, ret: 41, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 24500, 'limit 2026'); cmp++; if (!/more than the limit/.test(o.limText)) bad('limit text ' + o.limText); }
  await apply({ year: 2027, age: 40, ret: 41, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 25500, 'limit 2027'); }
  await apply({ year: 2026, age: 50, ret: 51, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 32500, 'limit 2026 at 50'); }
  await apply({ year: 2026, age: 60, ret: 61, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 35750, 'limit 2026 at 60'); }
  await apply({ year: 2027, age: 63, ret: 64, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 37250, 'limit 2027 at 63'); }
  await apply({ year: 2027, age: 64, ret: 65, rate: 0, sal: 500000, pct: 100, when: 'end', comp: 'yearly' }); { const o = await read(); runs++; near(money(o.big), 34000, 'limit 2027 at 64'); }

  /* hostile values */
  await ctx.fill();
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' / ' + o.sub + ' / ' + o.big); await ctx.fill(); await openA(); };
  await hostile('k4Age', '-5', /cannot be negative/); await hostile('k4Age', 'abc', /plain number/); await hostile('k4Age', '30.5', /whole number/); await hostile('k4Age', '150', /up to 100/);
  await hostile('k4Ret', '20', /must be above your age/); await hostile('k4Ret', '200', /up to 110/);
  await hostile('k4Rate', '-3', /cannot be negative/); await hostile('k4Rate', '90', /no more than 30%/); await hostile('k4Rate', 'x', /plain number/);
  await hostile('k4Sal', '-1', /cannot be negative/); await hostile('k4Amt', '150', /no more than 100%/); await hostile('k4Amt', 'ten', /plain number/);
  for (const [id, v, re] of [['k4Bal', 'abc', /plain number/], ['k4MPct', '500', /no more than 100%/], ['k4MLim', '-2', /cannot be negative/], ['k4Raise', '90', /no more than 30%/], ['k4Fee', '40', /no more than 10%/], ['k4Infl', '99', /no more than 30%/], ['k4Life', '300', /up to 120/], ['k4PS', '80', /no more than 50%/], ['k4TaxNow', '100', /no more than 60%/], ['k4Goal', 'x', /plain number/], ['k4Take', '-3', /cannot be negative/], ['k4EAmt', 'abc', /plain number/], ['k4EFed', '99', /no more than 60%/]]) {
    await ctx.set(id, v); const o = await read(); runs++; cmp++; if (!o.body || !re.test(o.hint)) bad('optional junk ' + id + '=' + v + ' hid the result or no hint: ' + o.body + ' ' + o.hint); await ctx.fill(); await openA();
  }
  { await ctx.set('k4Age', '30'); await ctx.set('k4Ret', '65'); await ctx.set('k4Rate', '30'); await ctx.set('k4Bal', '1000000000'); await ctx.set('k4Sal', '100000000'); const o = await read(); runs++; cmp++; if (!o.body || /NaN|Infinity|undefined/.test(o.big + o.sub)) bad('huge run ' + o.big + ' ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.seg('k4Mode', 'amt'); await ctx.set('k4Amt', '800'); const o = await read(); runs++; near(money(o.big), sim({ year: 2026, age: 30, ret: 65, sal: 75000, bal: 35000, monthly: 800, mpct: 50, mlim: 3, rate: 6, when: 'mid', comp: 'yearly' }).bal, 'amt mode'); await ctx.seg('k4Mode', 'pct'); const o2 = await read(); runs++; cmp++; if (o2.body || !/Type what you put in|how much you put in/.test(o2.hint + o2.sub)) bad('mode switch must clear the amount: ' + o2.sub); await ctx.fill(); }
  { await ctx.set('k4Rate', '0'); const o = await read(); runs++; near(money(o.big), sim({ year: 2026, age: 30, ret: 65, sal: 75000, bal: 35000, pct: 10, mpct: 50, mlim: 3, rate: 0, when: 'mid', comp: 'yearly' }).bal, 'zero rate headline'); await ctx.fill(); }
  { await ctx.set('k4Amt', '0'); const o = await read(); runs++; cmp++; if (!o.body || /NaN/.test(o.big)) bad('zero contribution ' + o.big); await ctx.fill(); }
  return { runs, fails };
};
