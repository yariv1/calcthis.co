/* ORACLE for raise-calculator: an INDEPENDENT re-implementation (never CalcThis.rzEngine / salaryEngine / payEngine).
   Pay arithmetic typed from the definitions; take-home typed from the 2026 IRS brackets and standard deductions, FICA 6.2% to 184,500 + 1.45% + 0.9% over 200,000,
   Pennsylvania 3.07% + 0.07% unemployment, Texas none. Compared with what the page DISPLAYS over many random runs. */
module.exports = async function (ctx) {
  let seed = 20261226; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { cmp++; if (!c) bad(m); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { cmp++; const t = tol !== undefined ? tol : Math.abs(exp) >= 1e5 || (cur && cur.cur === 'JPY' && !/ big$/.test(tag + (cur.find === 'pct' ? ' pct' : '')) && !/real raise|needed raise/.test(tag)) || (cur && cur.cur === 'JPY' && / big$/.test(tag) && cur.find !== 'pct') ? 0.51 : 0.0051 + Math.abs(exp) * 1e-9; if (!(Math.abs(got - exp) <= t)) bad(tag + ' got ' + got + ' expected ' + exp); };

  const BR = { single: [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [Infinity, .37]], married: [[24800, .10], [100800, .12], [211400, .22], [403550, .24], [512450, .32], [768700, .35], [Infinity, .37]], hoh: [[17700, .10], [67450, .12], [105700, .22], [201750, .24], [256200, .32], [640600, .35], [Infinity, .37]] };
  const SD = { single: 16100, married: 32200, hoh: 24150 };
  const take = (g, s, code) => {
    let x = Math.max(0, g - SD[s]), fed = 0, lo = 0;
    for (const [hi, r] of BR[s]) { if (x > lo) fed += (Math.min(x, hi) - lo) * r; lo = hi; }
    const ss = Math.min(g, 184500) * 0.062, med = g * 0.0145 + Math.max(0, g - 200000) * 0.009;
    const state = code === 'PA' ? g * 0.0307 : 0, prog = code === 'PA' ? g * 0.0007 : 0;
    return { fed, ss, med, state, prog, net: g - fed - ss - med - state - prog };
  };
  const fac = (per, h, d, w) => ({ hour: h * w, day: d * w, week: w, biweek: w / 2, semimonth: 24, month: 12, year: 1 })[per];
  const NP = { week: 52, biweek: 26, semimonth: 24, month: 12 };
  const IDS = ['rzPay', 'rzNew', 'rzRaise', 'rzHpw', 'rzWpy', 'rzDpw', 'rzInfl', 'rzYears', 'rzLater', 'rzB', 'rzBLater', 'rzBonus', 'rzTarget'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("rzLab"),big:g("rzBig"),sub:g("rzSub"),tip:g("rzTip"),hint:g("rzHint"),body:vis("rzBody"),mval:g("rzMVal"),per:rows("rzPerT"),take:rows("rzTakeT"),infl:rows("rzInflT"),years:rows("rzYearsT"),bonus:rows("rzBonusT"),target:rows("rzTargetT"),takeVis:vis("rzTakeWrap"),barVis:vis("rzBar")&&vis("rzTakeWrap"),inflVis:vis("rzInflWrap"),bonusVis:vis("rzBonusWrap"),targetVis:vis("rzTargetWrap"),' +
    'bar:[].map.call(document.querySelectorAll("#rzBar .rz-seg"),function(e){return parseFloat(e.style.width)}),lines:document.querySelectorAll("#rzChart polyline").length,yKey:g("rzYearsKey"),copy:g("rzCopyTxt")};' +
    '["rzFind","rzPer","rzPay","rzNew","rzRaise","rzAmtPer","rzHpw","rzWpy","rzDpw","rzPpy","rzStatus","rzState","rzInfl","rzYears","rzLater","rzB","rzBLater","rzBonus","rzTarget"].forEach(function(i){o[i+"Note"]=g(i+"Note")});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("rzAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const apply = async (i) => {
    const a = IDS.map((id) => set(id, ''));
    a.push(seg('rzFind', i.find), seg('rzType', i.type || 'pct'), seg('rzStatus', i.status || 'single'), set('rzPer', i.per || 'year'), set('rzAmtPer', i.amtPer || 'same'), set('rzPpy', i.ppy || 'biweek'), set('rzCur', i.cur || 'USD'), set('rzState', i.state || ''));
    IDS.forEach((id) => { const k = id.slice(2); if (i[k] !== undefined) a.push(set(id, i[k])); });
    await ctx.eval(a.join(';') + ';1');
  };

  const expect = (i) => {
    const f = i.find, type = i.type || 'pct', per = i.per || 'year', h = i.Hpw || 40, w = i.Wpy || 52, d = i.Dpw || 5, k = fac(per, h, d, w);
    const ap = !i.amtPer || i.amtPer === 'same' ? per : i.amtPer, ak = fac(ap, h, d, w);
    let b, a;
    if (f === 'old') { if (!(i.New > 0) || i.Raise === undefined) return { err: true }; a = i.New * k; if (type === 'pct') { if (i.Raise <= -100 || i.Raise > 1000 || i.Raise < -99) return { err: true }; b = a / (1 + i.Raise / 100); } else { b = a - i.Raise * ak; if (!(b > 0)) return { err: true }; } }
    else {
      if (!(i.Pay > 0)) return { err: true }; b = i.Pay * k;
      if (f === 'pct') { if (!(i.New > 0)) return { err: true }; a = i.New * k; }
      else { if (i.Raise === undefined) return { err: true }; if (type === 'pct') { if (i.Raise > 1000 || i.Raise < -99) return { err: true }; a = b * (1 + i.Raise / 100); } else { a = b + i.Raise * ak; if (!(a > 0)) return { err: true }; } }
    }
    if (b > 1e10 || a > 1e10) return { err: true };
    return { f, per, h, w, d, k, b, a, p: (a - b) / b * 100 };
  };

  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++; const x = expect(i);
    if (x.err) { ok(!o.body, tag + ' result shown for a bad case'); ok(o.sub.length > 5, tag + ' no explanation'); return; }
    if (!o.body) { ok(false, tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const big = x.f === 'new' ? x.a / x.k : x.f === 'pct' ? x.p : x.b / x.k;
    near(num(o.big), big, tag + ' big', x.f === 'pct' ? 0.0051 + Math.abs(x.p) * 1e-9 : undefined);
    ok(o.mval === o.big, tag + ' sticky bar ' + o.mval);
    const order = ['hour', 'day', 'week', 'biweek', 'semimonth', 'month', 'year'];
    ok(o.per.length === 7, tag + ' period rows ' + o.per.length);
    o.per.forEach((row, n) => { const q = fac(order[n], x.h, x.d, x.w); near(num(row[1]), x.b / q, tag + ' ' + order[n] + ' before'); near(num(row[2]), x.a / q, tag + ' ' + order[n] + ' after'); near(num(row[3]), (x.a - x.b) / q, tag + ' ' + order[n] + ' change'); });
    const usd = !i.cur || i.cur === 'USD', s = i.status || 'single', code = i.state || '', n = NP[i.ppy || 'biweek'];
    ok(o.takeVis === usd, tag + ' take-home visibility');
    const TB = take(x.b, s, code), TA = take(x.a, s, code);
    if (usd) {
      const tol = 0.6 + x.a * 1e-7;
      near(num(o.take[1][1]), TB.net / n, tag + ' take-home before', tol / n + 0.51); near(num(o.take[1][2]), TA.net / n, tag + ' take-home after', tol / n + 0.51);
      near(num(o.take[2][1]), TB.net, tag + ' yearly net before', tol + 0.51); near(num(o.take[2][2]), TA.net, tag + ' yearly net after', tol + 0.51); near(num(o.take[2][3]), TA.net - TB.net, tag + ' yearly net change', tol + 0.51);
      if (o.barVis) { const gx = x.a - x.b, parts = [TA.fed - TB.fed, TA.ss + TA.med - TB.ss - TB.med, TA.state + TA.prog - TB.state - TB.prog, TA.net - TB.net]; ok(o.bar.length === 4, tag + ' bar segments'); o.bar.forEach((v, m) => near(v, Math.max(0, parts[m]) / gx * 100, tag + ' bar ' + m, 0.3 + 60 / gx)); }
      else ok(!(x.a - x.b > 100 && x.b > 0), tag + ' the raise bar is missing');
    }
    /* inflation */
    const hasI = i.Infl !== undefined;
    ok(o.inflVis === hasI, tag + ' inflation block');
    if (hasI) { near(num(o.infl[2][1]), ((1 + x.p / 100) / (1 + i.Infl / 100) - 1) * 100, tag + ' real raise'); near(num(o.infl[3][1]), x.b * (1 + i.Infl / 100) / x.k, tag + ' keep up per period'); if (x.k !== 1) near(num(o.infl[4][1]), x.b * (1 + i.Infl / 100), tag + ' keep up a year'); else if (o.infl.length !== 4) fails.push(tag + ' duplicate keep-up row'); }
    /* years */
    const later = i.Later !== undefined ? String(i.Later).split(',').map(Number) : null, bl = i.BLater !== undefined ? String(i.BLater).split(',').map(Number) : null;
    const N = i.Years !== undefined ? Math.round(i.Years) : later && later.length > 4 ? later.length + 1 : 5;
    const proj = (first, list) => { const out = [first]; for (let y = 1; y < N; y++) out.push(out[y - 1] * (1 + list[Math.min(y - 1, list.length - 1)] / 100)); return out; };
    const A = proj(x.a, later || [Math.max(0, x.p)]), B = i.B !== undefined ? proj(x.b * (1 + i.B / 100), bl || [Math.max(0, i.B)]) : null;
    const tot = A.reduce((q, v) => q + v, 0), totB = B ? B.reduce((q, v) => q + v, 0) : 0;
    if (tot < 1e14 && totB < 1e14) {
      ok(o.years.length === N, tag + ' year rows ' + o.years.length + ' want ' + N);
      ok(o.lines === 2 + (hasI ? 1 : 0), tag + ' chart lines ' + o.lines);
      let run = 0;
      o.years.forEach((row, y) => { run += A[y] - x.b; near(num(row[1]), A[y], tag + ' year ' + y, Math.max(0.51, A[y] * 1e-9)); if (B) near(num(row[2]), B[y], tag + ' year B ' + y, Math.max(0.51, B[y] * 1e-9)); else near(num(row[3]), run, tag + ' running total ' + y, Math.max(0.51, Math.abs(run) * 1e-9)); });
    }
    /* bonus */
    ok(o.bonusVis === (i.Bonus > 0), tag + ' bonus block');
    if (i.Bonus > 0 && tot < 1e14) { near(num(o.bonus[0][1]), x.a - x.b, tag + ' bonus: raise year 1'); near(num(o.bonus[1][1]), tot - N * x.b, tag + ' bonus: raise over years', Math.max(0.51, Math.abs(tot) * 1e-9)); if (usd) near(num(o.bonus[4][1]), take(x.b + i.Bonus, s, code).net - TB.net, tag + ' bonus take-home', 1.2 + (x.b + i.Bonus) * 1e-7); }
    /* target */
    const hasT = usd && i.Target > 0;
    ok(o.targetVis === hasT, tag + ' target block');
    if (hasT && o.target.length) { const T = o.target, g = num(T[T.length - 2][1]); if (x.k === 1 && T.length !== 3) fails.push(tag + ' duplicate needed-pay row'); near(take(g, s, code).net, i.Target * n, tag + ' needed pay gives the take-home', 2 + g * 1e-6); near(num(T[T.length - 1][1]), (g / x.b - 1) * 100, tag + ' needed raise', 0.02 + 100 / x.b); }
    ok(o.copy.indexOf('calcthis.co/raise-calculator/') >= 0, tag + ' copy text');
    /* every typed field says something */
    ['Pay', 'New', 'Raise', 'Hpw', 'Wpy', 'Dpw', 'Infl', 'Years', 'Later', 'B', 'BLater', 'Bonus', 'Target'].forEach((k) => { const hidden = (k === 'Pay' && x.f === 'old') || (k === 'New' && x.f === 'new') || (k === 'Raise' && x.f === 'pct') || (k === 'Target' && !usd); if (i[k] !== undefined && !hidden) ok(o['rz' + k + 'Note'].length > 0, tag + ' rz' + k + ' silent'); });
  };

  await ctx.fill(); await openA();
  /* anchors typed by hand (TheCalculatorSite: 4,500 a month + 5%; Inch: $20 an hour + 3%) */
  await check({ find: 'new', per: 'month', Pay: 4500, Raise: 5 }, 'anchor month'); { const o = await read(); ok(/4,725/.test(o.big), 'anchor 4,725: ' + o.big); near(num(o.per[6][2]), 56700, 'anchor 56,700'); near(num(o.per[0][1]), 25.96, 'anchor hourly before'); near(num(o.per[0][2]), 27.26, 'anchor hourly after'); }
  await check({ find: 'new', per: 'hour', Pay: 20, Raise: 3 }, 'anchor hour'); { const o = await read(); ok(/20\.60/.test(o.big), 'anchor 20.60: ' + o.big); near(num(o.per[6][3]), 1248, 'anchor +1,248'); }
  await check({ find: 'pct', Pay: 50000, New: 53000 }, 'anchor pct'); { const o = await read(); ok(o.big === '+6%', 'anchor 6%: ' + o.big); }
  await check({ find: 'old', New: 56700, Raise: 5 }, 'anchor old'); { const o = await read(); ok(/54,000/.test(o.big), 'anchor 54,000: ' + o.big); }

  const opt = (p, v) => R() < p ? pick(v) : undefined;
  for (let k = 0; k < 220; k++) {
    const per = pick(['year', 'year', 'month', 'hour', 'week', 'biweek', 'semimonth', 'day']);
    const base = per === 'year' ? [30000, 54000, 88000, 195000, 260000] : per === 'hour' ? [12.5, 20, 35, 80] : per === 'day' ? [150, 300] : per === 'week' ? [800, 1500] : per === 'month' ? [3000, 4500, 9000] : [1800, 2600];
    const find = pick(['new', 'new', 'new', 'pct', 'old']), type = pick(['pct', 'pct', 'amt']), pay = pick(base);
    const i = { find, type, per, status: pick(['single', 'single', 'married', 'hoh']), state: pick(['', '', 'TX', 'PA']), ppy: pick(['week', 'biweek', 'semimonth', 'month']), cur: R() < 0.1 ? pick(['EUR', 'GBP', 'INR', 'JPY']) : 'USD', Hpw: opt(0.25, [30, 37.5, 50]), Wpy: opt(0.2, [40, 48, 50]), Dpw: opt(0.2, [3, 4, 6]) };
    if (find !== 'old') i.Pay = pay;
    if (find !== 'new') i.New = Math.round(pay * pick([0.9, 1.02, 1.05, 1.2]) * 100) / 100;
    if (find !== 'pct') { i.Raise = type === 'pct' ? pick([-10, 0, 2, 3, 3.5, 5, 8, 20, 100]) : (per === 'year' ? pick([-2000, 1500, 5000]) : pick([-1, 1, 2.5, 100])); if (type === 'amt') i.amtPer = pick(['same', 'same', 'hour', 'week', 'month', 'year']); }
    if (R() < 0.25) i.Infl = pick([0, 2.5, 3, 8]);
    if (R() < 0.3) i.Years = pick([1, 3, 10, 25]);
    if (R() < 0.2) i.Later = pick(['3', '4, 3, 2', '0', '5, 5, 1, 1, 1']);
    if (R() < 0.2) { i.B = pick([0, 2, 8, -3]); if (R() < 0.5) i.BLater = pick(['2', '1, 6']); }
    if (R() < 0.2) i.Bonus = pick([500, 2000, 10000]);
    if (R() < 0.2) i.Target = pick([900, 2000, 4000, 12000]);
    Object.keys(i).forEach((q) => { if (i[q] === undefined) delete i[q]; });
    await check(i, 'run#' + k);
  }
  for (const i of [{ find: 'new' }, { find: 'new', Pay: 100 }, { find: 'new', Pay: 0, Raise: 3 }, { find: 'new', Pay: 'abc', Raise: 3 }, { find: 'new', Pay: 50000, Raise: -100 }, { find: 'new', Pay: 50000, Raise: 2000 }, { find: 'old', New: 50000, type: 'amt', Raise: 60000 }, { find: 'pct', Pay: 50000 }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '—', 'hostile result shown'); ok(/Type|Fix|Finish|zero|−|as big/i.test(o.sub + ' ' + o.hint), 'hostile no explanation: ' + o.sub);
  }
  const silent = async (i, id, re) => { cur = i; await apply(i); const o = await read(); runs++; ok(re.test(o[id]), id + ': ' + o[id]); };
  await silent({ find: 'new', Infl: 3 }, 'rzInflNote', /Type the pay/);
  await silent({ find: 'new', Bonus: 500 }, 'rzBonusNote', /Type the pay/);
  await silent({ find: 'new', B: 5 }, 'rzBNote', /Type the pay/);
  await silent({ find: 'new', Pay: 50000, Raise: 3, BLater: '2' }, 'rzBLaterNote', /Offer B percent first/);
  await silent({ find: 'new', Pay: 50000, Raise: 3, cur: 'EUR', Target: 900 }, 'rzStatusNote', /US dollars/);
  await silent({ find: 'new', Pay: 50000, Raise: 3, state: 'MD' }, 'rzStateNote', /without county tax/);
  cur = null; await ctx.fill();
  return { runs, fails };
};
