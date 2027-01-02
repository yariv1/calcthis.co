/* ORACLE for coast-fire-calculator: an INDEPENDENT re-implementation (never CalcThis.cfEngine). Typed from the definitions:
   return after inflation rr = (1+r)/(1+i)-1; retirement target = yearly spending from savings / withdrawal rate (plus benefit gap and part-time terms), or, in plan-to-age mode,
   the balance at retirement B that a forward year-by-year simulation (growth, then the withdrawal) leaves at leave*B (found by bisection, not by a formula);
   coast number = target / (1+rr)^years; savings projected MONTH BY MONTH (deposits at each month end, monthly rate (1+rr)^(1/12)-1).
   Anchors typed by hand (NerdWallet, MiniWebtool, 2027-01-02): 60,000 spending, 4% -> 1,500,000; 1,500,000 / 1.06^35 = 195,157.83; 1,000,000 / (1.07/1.03)^35 = 263,554.63. */
module.exports = async function (ctx) {
  let seed = 20270102; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 1.02 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const num = (t) => { const m = String(t).replace(/,/g, '').match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; };
  const real = (r, i) => (1 + r) / (1 + i) - 1;
  const annu = (n, g) => { let s = 0; for (let t = 1; t <= n; t++) s += Math.pow(1 + g, -t); return s; };
  /* required balance at retirement, plan-to-age mode, by bisection on a forward simulation */
  const planT = (o, Rt, S) => {
    const N = o.life - Rt; if (N < 1) return null;
    const wd = (a) => Math.max(0, S - o.oth - (a >= (o.ssAge === null ? Rt : o.ssAge) ? o.ss : 0) - (o.partAge !== null && a < o.partAge ? o.part : 0));
    const endOf = (B) => { let b = B; for (let t = 0; t < N; t++) b = b * (1 + o.g) - wd(Rt + t); return b; };
    const f = (B) => endOf(B) - o.leave * B;
    if (1 + 0 * o.g && Math.pow(1 + o.g, N) - o.leave <= 1e-9) return null;
    let lo = 0, hi = 1; while (f(hi) < 0 && hi < 1e18) hi *= 2;
    if (f(0) >= 0) return 0;
    for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const targetOf = (o, Rt, S) => {
    if (o.life > 0) return planT(o, Rt, S);
    const ssA = o.ssAge === null ? Rt : o.ssAge, gap = Math.max(0, ssA - Rt), m = o.partAge === null ? 0 : Math.max(0, o.partAge - Rt);
    return Math.max(0, (S - o.oth - o.ss) / o.wr + o.ss * annu(gap, o.g) - o.part * annu(m, o.g));
  };
  const monthsSim = (T, rr, n, q) => {
    const mr = Math.pow(1 + rr, 1 / 12) - 1, B = [q.inv], Nd = []; let coastK = null;
    for (let k = 0; k <= n; k++) {
      Nd.push(T / Math.pow(1 + rr, n - k));
      if (coastK === null && B[k] >= Nd[k] * (1 - 1e-12)) coastK = k;
      if (k === n) break;
      const d = q.month * Math.pow(1 + q.rise, k) * (coastK !== null && k >= coastK ? q.after : 1);
      let b = B[k]; for (let j = 0; j < 12; j++) b = b * (1 + mr) + d;
      if (q.lumpAge !== null && q.age + k + 1 === q.lumpAge) b += q.lump;
      B.push(b);
    }
    return { B, Nd, coastK };
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'return {lab:g("cfLab"),big:g("cfBig"),sub:g("cfSub"),tip:g("cfTip"),hint:g("cfHint"),mval:g("cfMVal"),body:document.getElementById("cfBody").style.display!=="none",' +
    'key:rows("cfKeyT"),ages:rows("cfAgesT"),rets:rows("cfRetT"),soon:rows("cfSoonT"),sch:rows("cfSchT"),soonV:vis("cfSoonWrap"),ladV:vis("cfLadderWrap"),futT:g("cfFut"),' +
    'need:(function(){var e=document.querySelector("#cfChart .cf-need");return e?e.getAttribute("points").split(" ").length:0})(),bal:(function(){var e=document.querySelector("#cfChart .cf-bal");return e?e.getAttribute("points").split(" ").length:0})(),flag:document.querySelectorAll("#cfChart .cf-flag").length,bars:document.querySelectorAll("#cfLadder rect.cf-bar").length,' +
    'notes:{age:g("cfAgeNote"),ret:g("cfRetNote"),inv:g("cfInvNote"),spend:g("cfSpendNote"),rate:g("cfRateNote"),month:g("cfMonthNote"),infl:g("cfInflNote"),wr:g("cfWrNote"),life:g("cfLifeNote"),post:g("cfPostNote"),leave:g("cfLeaveNote"),ss:g("cfSsNote"),ssAge:g("cfSsAgeNote"),oth:g("cfOthNote"),part:g("cfPartNote"),partAge:g("cfPartAgeNote"),rise:g("cfRiseNote"),after:g("cfAfterNote"),lump:g("cfLumpNote"),lumpAge:g("cfLumpAgeNote")}}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("cfAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const KEYS = ['cfAge', 'cfRetAge', 'cfSpend', 'cfInv', 'cfMonth', 'cfRate', 'cfInfl', 'cfWr', 'cfLife', 'cfPost', 'cfLeave', 'cfSs', 'cfSsAge', 'cfOth', 'cfPart', 'cfPartAge', 'cfRise', 'cfAfter', 'cfLump', 'cfLumpAge'];
  const apply = async (i) => { await ctx.fill(); await openA(); await js(KEYS.filter((k) => i[k] !== undefined).map((k) => sset(k, i[k]))); };
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const cell = (rows, label, col) => { const r = row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  const checkOne = async (i) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const age = Number(i.cfAge), Rt = Number(i.cfRetAge), S = Number(i.cfSpend), n = Rt - age;
    const hasInv = i.cfInv !== undefined, inv = hasInv ? Number(i.cfInv) : 0, month = i.cfMonth !== undefined ? Number(i.cfMonth) : 0;
    const rN = (i.cfRate !== undefined ? Number(i.cfRate) : 7) / 100, iN = (i.cfInfl !== undefined ? Number(i.cfInfl) : 3) / 100, rr = real(rN, iN);
    const life = i.cfLife !== undefined && Number(i.cfLife) > Rt ? Number(i.cfLife) : 0, leave = life && i.cfLeave !== undefined ? Number(i.cfLeave) / 100 : 0;
    const post = i.cfPost !== undefined ? Number(i.cfPost) / 100 : rN, gp = real(post, iN);
    const both = i.cfPart !== undefined && i.cfPartAge !== undefined;
    const P = { wr: (i.cfWr !== undefined ? Number(i.cfWr) : 4) / 100, life, leave, g: gp, oth: i.cfOth !== undefined ? Number(i.cfOth) : 0, ss: i.cfSs !== undefined ? Number(i.cfSs) : 0, ssAge: i.cfSsAge !== undefined ? Number(i.cfSsAge) : null, part: both ? Number(i.cfPart) : 0, partAge: both ? Number(i.cfPartAge) : null };
    const T = targetOf(P, Rt, S);
    if (T === null) { cmp++; if (o.body) bad('expected no result for impossible plan'); return; }
    const lumpOk = i.cfLump !== undefined && i.cfLumpAge !== undefined && Number(i.cfLumpAge) > age && Number(i.cfLumpAge) <= Rt;
    const q = { inv, month, rise: (i.cfRise !== undefined ? Number(i.cfRise) : 0) / 100, after: (i.cfAfter !== undefined ? Number(i.cfAfter) : 0) / 100, lump: lumpOk ? Number(i.cfLump) : 0, lumpAge: lumpOk ? Number(i.cfLumpAge) : null, age };
    const coast = T / Math.pow(1 + rr, n), sim = monthsSim(T, rr, n, q);
    eq(o.body, true, 'body shown');
    if (hasInv || month > 0) { near(money(cell(o.key, 'Your savings at age')), sim.B[n], 'savings at retirement', 1.02 + Math.abs(sim.B[n]) * 1e-8); near(money(cell(o.key, sim.B[n] - T >= 0 ? 'Above the target by' : 'Short of the target by')), Math.abs(sim.B[n] - T), 'surplus', 1.5 + Math.abs(sim.B[n] - T) * 1e-8); }
    near(money(o.big), coast, 'coast number');
    near(money(o.key.length ? cell(o.key, 'Retirement target') : ''), T, 'target');
    near(num(cell(o.key, 'Years to retirement')), n, 'years');
    near(money(cell(o.key, 'Coast FIRE number today')), coast, 'coast in table');
    if (hasInv) {
      near(num(cell(o.key, 'Progress toward')), coast > 0 ? inv / coast * 100 : 100, 'progress', 0.011);
      near(money(cell(o.key, coast <= inv * (1 + 1e-12) + 1e-9 ? 'Above your coast number' : 'Short of your coast number')), Math.abs(inv - coast), 'gap');
      const ca = cell(o.key, 'Coast FIRE age'), ex = sim.coastK === null ? 'Not before ' + Rt : (sim.coastK === 0 ? 'Now, at ' + age : String(age + sim.coastK));
      eq(ca, ex, 'coast age');
      /* earliest retirement age already coasted to */
      let e = null; for (let Rx = age + 1; Rx <= 100; Rx++) { const Tx = targetOf(P, Rx, S); if (Tx === null) continue; if (inv >= Tx / Math.pow(1 + rr, Rx - age) * (1 - 1e-12)) { e = Rx; break; } }
      eq(cell(o.key, 'Earliest retirement age'), e === null ? 'None yet' : String(e), 'earliest age');
      /* biggest yearly spending supported */
      const ok = (Sx) => { const t = targetOf(P, Rt, Sx); return t !== null && inv >= t / Math.pow(1 + rr, n) * (1 - 1e-12); };
      let sp = 0; if (ok(0)) { let lo = 0, hi = 1; while (ok(hi) && hi < 1e10) hi *= 2; if (hi >= 1e10) sp = hi; else { for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; } sp = lo; } }
      near(money(cell(o.key, 'Yearly spending your savings support')), sp, 'max spending', 1.5 + sp * 1e-6);
    }
    /* schedule: balance by age */
    for (let k = 0; k <= n; k++) { const r = o.sch[k]; if (!r) { bad('missing schedule row ' + k); break; } eq(r.t[0], String(age + k), 'sch age ' + k); near(money(r.t[4]), sim.B[k], 'balance k=' + k, 1.02 + Math.abs(sim.B[k]) * 1e-8); near(money(r.t[3]), sim.Nd[k], 'need k=' + k, 1.02 + Math.abs(sim.Nd[k]) * 1e-8); }
    if (life) {
      const wd = (a) => Math.max(0, S - P.oth - (a >= (P.ssAge === null ? Rt : P.ssAge) ? P.ss : 0) - (P.partAge !== null && a < P.partAge ? P.part : 0));
      let b = sim.B[n]; for (let t = 0; t < life - Rt; t++) { b = b + b * gp - wd(Rt + t); if (b < 0) b = 0; }
      const last = o.sch[o.sch.length - 1]; eq(last.t[0], String(life), 'last drawdown age'); near(money(last.t[4]), b, 'balance at plan age', 1.5 + b * 1e-8);
    }
    /* ages table */
    const al = [50, 55, 60, 65, 70].filter((a) => a > age); if (al.indexOf(Rt) < 0) al.push(Rt); al.sort((a, b) => a - b);
    eq(o.ages.length, al.length, 'ages rows');
    al.forEach((Rx, j) => { const Tx = targetOf(P, Rx, S), r = o.ages[j]; if (!r) return; if (Tx === null) eq(r.t[1], '—', 'ages dash'); else near(money(r.t[1]), Tx / Math.pow(1 + rr, Rx - age), 'ages coast ' + Rx); });
    /* returns table */
    const rl = [4, 5, 6, 7, 8]; const yr = i.cfRate !== undefined ? Number(i.cfRate) : 7; if (rl.indexOf(yr) < 0) rl.push(yr); rl.sort((a, b) => a - b);
    eq(o.rets.length, rl.length, 'returns rows');
    rl.forEach((rx, j) => { const rrx = real(rx / 100, iN), Px = Object.assign({}, P, { g: i.cfPost !== undefined ? gp : rrx }), Tx = targetOf(Px, Rt, S), r = o.rets[j]; if (!r || Tx === null) return; near(money(r.t[1]), Tx / Math.pow(1 + rrx, n), 'returns coast ' + rx); });
    /* reach sooner */
    const coasting = inv >= coast * (1 - 1e-12), ys = [3, 5, 10].filter((y) => y < n);
    eq(o.soonV, ys.length > 0 && !coasting, 'sooner visible');
    if (o.soonV) ys.forEach((y, j) => { const nd = T / Math.pow(1 + rr, n - y), mr = Math.pow(1 + rr, 1 / 12) - 1; let sum = 0; for (let t = 0; t < 12 * y; t++) sum += Math.pow(1 + mr, 12 * y - 1 - t); const mo = Math.max(0, (nd - inv * Math.pow(1 + rr, y)) / sum), r = o.soon[j]; if (r) near(money(r.t[1]), mo, 'monthly for ' + y + ' years', 1.02 + mo * 1e-8); });
    /* visuals */
    eq(o.need, n + 1, 'need line points'); eq(o.bal, n + 1, 'balance line points'); eq(o.flag, sim.coastK === null ? 0 : 1, 'coast flag');
    if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.tip + JSON.stringify(o.key) + JSON.stringify(o.sch))) bad('NaN or undefined shown');
  };

  /* anchors */
  { await ctx.fill(); await js([sset('cfAge', '30'), sset('cfRetAge', '65'), sset('cfSpend', '60000')]); await openA(); await js([sset('cfRate', '6'), sset('cfInfl', '0')]); const o = await read(); runs++; near(money(o.big), 195157.83, 'NerdWallet anchor 195,157.83', 0.51); near(money(cell(o.key, 'Retirement target')), 1500000, 'NerdWallet target'); }
  { await ctx.fill(); await js([sset('cfAge', '30'), sset('cfRetAge', '65'), sset('cfSpend', '40000')]); await openA(); await js([sset('cfRate', '7'), sset('cfInfl', '3'), sset('cfWr', '4')]); const o = await read(); runs++; near(money(o.big), 1000000 / Math.pow(1.07 / 1.03, 35), 'MiniWebtool anchor 263,554.63', 0.51); eq(money(o.big) > 263554 && money(o.big) < 263556, true, 'MiniWebtool range'); }
  /* required fields and states */
  { await ctx.fill(); await js([sset('cfAge', '')]); let o = await read(); runs++; eq(o.body, false, 'no age: no result'); cmp++; if (!/age/i.test(o.sub)) bad('no-age message ' + o.sub); await js([sset('cfAge', '30'), sset('cfRetAge', '30')]); o = await read(); runs++; eq(o.body, false, 'retire at age now: no result'); cmp++; if (!/after your age/.test(o.hint + o.sub)) bad('retire=age message ' + o.hint + o.sub); await js([sset('cfRetAge', '65')]); o = await read(); eq(o.body, true, 'recovered'); }
  /* every advanced field reacts when typed alone (QA item 19) */
  { const MAP = { cfInv: ['inv', '50000'], cfMonth: ['month', '500'], cfRate: ['rate', '6'], cfInfl: ['infl', '2'], cfWr: ['wr', '5'], cfLife: ['life', '90'], cfPost: ['post', '5'], cfLeave: ['leave', '10'], cfSs: ['ss', '24000'], cfSsAge: ['ssAge', '67'], cfOth: ['oth', '10000'], cfPart: ['part', '20000'], cfPartAge: ['partAge', '62'], cfRise: ['rise', '2'], cfAfter: ['after', '30'], cfLump: ['lump', '50000'], cfLumpAge: ['lumpAge', '45'] };
    for (const id of Object.keys(MAP)) { await ctx.fill(); await openA(); const before = await read(); await js([sset(id, MAP[id][1])]); const after = await read(); runs++; cmp++; if (after.notes[MAP[id][0]] === before.notes[MAP[id][0]] && JSON.stringify(after.key) === JSON.stringify(before.key)) bad('field ' + id + ' shows no reaction'); } }
  /* soft errors: junk in an optional field never hides the result, and says so */
  for (const id of ['cfInv', 'cfMonth', 'cfRate', 'cfInfl', 'cfWr', 'cfLife', 'cfPost', 'cfLeave', 'cfSs', 'cfSsAge', 'cfOth', 'cfPart', 'cfPartAge', 'cfRise', 'cfAfter', 'cfLump', 'cfLumpAge']) {
    for (const bv of ['abc', '-5', '1e9999', '999999999999999', '7.7.7']) { await ctx.fill(); await openA(); await js([sset(id, bv)]); const o = await read(); runs++; cmp++; if (!o.body) bad('junk ' + JSON.stringify(bv) + ' in optional ' + id + ' hid the result'); cmp++; if (!o.hint && bv !== '999999999999999' && bv !== '1e9999') bad('no hint for junk ' + bv + ' in ' + id); }
    await ctx.fill();
  }
  /* hostile values in required fields */
  for (const [id, vals] of [['cfAge', ['15', '101', '3.5', '-1', 'x']], ['cfRetAge', ['16', '101', '2.5', 'x']], ['cfSpend', ['0', '-5', 'abc', '99999999999999']]]) for (const v of vals) { await ctx.fill(); await js([sset(id, v)]); const o = await read(); runs++; cmp++; if (o.body && !/^\$/.test(o.big)) bad('odd result for ' + id + '=' + v + ': ' + o.big); cmp++; if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.hint)) bad('NaN for ' + id + '=' + v); }
  /* currency: no stray dollar sign */
  { await ctx.fill(); await js([sset('cfInv', '50000'), sset('cfCur', 'EUR')]); const o = await read(); runs++; cmp++; if (/\$/.test(o.big + o.sub + o.tip + o.mval + JSON.stringify(o.sch) + JSON.stringify(o.key))) bad('dollar sign in euro mode ' + o.big); await js([sset('cfCur', 'USD')]); }
  /* future money toggle changes the table, not the headline */
  { await ctx.fill(); await js([sset('cfInv', '50000'), sset('cfMonth', '500')]); const a = await read(); await js(['document.getElementById("cfFut").click()']); const b = await read(); runs++; near(money(b.big), money(a.big), 'headline unchanged by future money'); cmp++; if (a.futT === b.futT) bad('future toggle label did not change'); near(money(b.sch[b.sch.length - 1].t[4]), money(a.sch[a.sch.length - 1].t[4]) * Math.pow(1.03, 35), 'future-money balance', 2 + money(a.sch[a.sch.length - 1].t[4]) * 1e-4); await js(['document.getElementById("cfFut").click()']); }
  /* random differential runs */
  for (let t = 0; t < 150; t++) {
    const i = {}, age = pick([18, 25, 30, 35, 40, 45, 50, 55, 60]) + (R() < 0.3 ? Math.floor(R() * 5) : 0);
    i.cfAge = String(age); i.cfRetAge = String(Math.min(100, age + pick([1, 2, 5, 10, 15, 20, 25, 30, 35, 40]))); if (Number(i.cfRetAge) <= age) i.cfRetAge = String(age + 1);
    i.cfSpend = String(pick([rnd(12000, 300000, 0), 60000, 24000, 1000]));
    if (R() < 0.7) i.cfInv = String(pick([0, rnd(1000, 500000, 2), rnd(500000, 5000000, 0), 50000]));
    if (R() < 0.5) i.cfMonth = String(pick([0, 200, 500, rnd(50, 5000, 0)]));
    if (R() < 0.4) i.cfRate = String(pick([2, 4, 5.5, 7, 9, 12]));
    if (R() < 0.3) i.cfInfl = String(pick([0, 2, 3, 5]));
    if (R() < 0.3) i.cfWr = String(pick([3, 3.5, 4, 5]));
    if (R() < 0.3) { i.cfLife = String(Number(i.cfRetAge) + pick([3, 10, 25, 40])); if (Number(i.cfLife) > 120) i.cfLife = '120'; if (R() < 0.5) i.cfLeave = String(pick([0, 10, 50])); if (R() < 0.4) i.cfPost = String(pick([3, 4, 6])); }
    if (R() < 0.3) { i.cfSs = String(pick([12000, 24000, 40000])); if (R() < 0.7) i.cfSsAge = String(pick([62, 65, 67, 70, Number(i.cfRetAge) + 2])); }
    if (R() < 0.2) i.cfOth = String(pick([5000, 15000]));
    if (R() < 0.25) { i.cfPart = String(pick([10000, 20000])); i.cfPartAge = String(Number(i.cfRetAge) + pick([-1, 2, 5, 10])); }
    if (R() < 0.3) i.cfRise = String(pick([0, 1, 2, 4]));
    if (R() < 0.3) i.cfAfter = String(pick([0, 30, 100]));
    if (R() < 0.2) { i.cfLump = String(pick([20000, 100000])); i.cfLumpAge = String(age + pick([1, 3, 8, 50])); }
    await checkOne(i);
  }
  curI = null; await ctx.fill();
  return { runs, fails, cmp };
};
