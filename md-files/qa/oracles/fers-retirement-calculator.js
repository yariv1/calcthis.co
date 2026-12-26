/* ORACLE for fers-retirement-calculator: an INDEPENDENT re-implementation (never CalcThis.frsEngine). Typed from the OPM definitions read on 2026-12-27:
   annuity = high-3 x years x 1% (1.1% at 62+ with 20+ years), service in whole months, sick leave (2,087 h = 1 year) counts for the amount only, immediate = 62/5, 60/20, MRA/30,
   MRA+10 cut 5% a year under 62 at the start age, survivor cost 10% / 5%, supplement = SSA x FERS years / 40 until 62 (immediate unreduced only), special: 1.7% x 20 + 1%.
   Anchors typed by hand: 95,000 x 1.1% x 30 = 31,350 a year (FedTools shows the same); 25 years at MRA 57: 95,000 x 1% x 25 = 23,750 less 25% = 17,812.50. */
module.exports = async function (ctx) {
  let seed = 20261229; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'return {lab:g("frsLab"),big:g("frsBig"),sub:g("frsSub"),tip:g("frsTip"),hint:g("frsHint"),mlab:g("frsMLab"),mval:g("frsMVal"),body:document.getElementById("frsBody").style.display!=="none",' +
    'num:rows("frsNumT"),one:rows("frsOneT"),early:rows("frsEarlyT"),surv:rows("frsSurvT"),post:rows("frsPostT"),cola:rows("frsColaT"),inc:rows("frsIncT"),earlyV:vis("frsEarlyWrap"),postV:vis("frsPostWrap"),colaV:vis("frsColaWrap"),incV:vis("frsIncWrap"),' +
    'bars:document.querySelectorAll("#frsChart2 rect.frs-bar").length,life:document.querySelectorAll("#frsChart .frs-ann").length,sup:document.querySelectorAll("#frsChart .frs-sup").length,' +
    'notes:{birth:g("frsBirthNote"),h3:g("frsH3Note"),start:g("frsStartNote"),yrs:g("frsYrsNote"),ret:g("frsRetNote"),age:g("frsRetAgeNote"),sick:g("frsSickNote"),ssa:g("frsSSANote"),mil:g("frsMilNote"),post:g("frsPostNote"),earn:g("frsEarnNote"),ex:g("frsExemptNote"),inf:g("frsInfNote"),tsp:g("frsTspNote"),tspw:g("frsTspWNote")}}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("frsAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const cell = (rows, label, col) => { const r = row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const pad = (n) => (n < 10 ? '0' : '') + n;

  /* ---- independent rules ---- */
  const mraOf = (by) => { if (by < 1948) return 55 * 12; if (by <= 1952) return 55 * 12 + 2 * (by - 1947); if (by <= 1964) return 56 * 12; if (by <= 1969) return 56 * 12 + 2 * (by - 1964); return 57 * 12; };
  const calc = (i) => {
    const age = i.ageM, se = i.svcM + i.milM, sick = Math.floor(i.sickH / 2087 * 12 + 1e-9), cm = se + sick, mra = mraOf(i.by);
    let type = 'none';
    if ((age >= 744 && se >= 60) || (age >= 720 && se >= 240) || (age >= mra && se >= 360) || (i.special && ((age >= 600 && se >= 240) || se >= 300))) type = 'imm';
    else if (age >= mra && se >= 120) type = 'mra10';
    else if (se >= 60) type = 'def';
    if (type === 'none') return { type };
    let start = age; if (type === 'def') start = 744; if (type === 'mra10' && i.postM && i.postM > age) start = i.postM;
    const yrs = cm / 12; let base, mult = null;
    if (i.special) base = i.h3 * (0.017 * Math.min(yrs, 20) + 0.01 * Math.max(0, yrs - 20));
    else { mult = (start >= 744 && se >= 240) ? 0.011 : 0.01; base = i.h3 * mult * yrs; }
    let cut = 0; if (type === 'mra10' && !(se >= 240 && start >= 720)) cut = Math.max(0, 744 - start) * 5 / 12 / 100;
    const ann = base * (1 - cut), cost = i.surv === 'h' ? 0.10 : i.surv === 'q' ? 0.05 : 0, net = ann * (1 - cost);
    const share = i.surv === 'h' ? 0.5 : i.surv === 'q' ? 0.25 : 0;
    const out = { type, age, se, sick, cm, mra, start, base, mult, cut, ann, net, monthly: net / 12, rate: net / i.h3, spouse: ann * share / 12, supp: null };
    if (type === 'imm' && !i.special && start < 744 && i.ssa !== undefined) out.supp = i.ssa * Math.min(1, i.svcM / 12 / 40);
    return out;
  };
  const TYPE = { imm: 'Immediate, not reduced', mra10: 'Immediate at your MRA with 10 years, reduced', def: 'Deferred' };
  const addDays = (y, m, d, n) => { const o = new Date(Date.UTC(y, m - 1, d) + n * 86400000); return { y: o.getUTCFullYear(), m: o.getUTCMonth() + 1, d: o.getUTCDate() }; };
  const fullMonths = (a, b) => { let n = (b.y - a.y) * 12 + (b.m - a.m); if (b.d < a.d) n--; return n; };

  const apply = async (i) => {
    await ctx.click('frsClear');
    const a = [sseg('frsSK', i.sk), sseg('frsRK', i.rk), sset('frsBirth', i.birthTxt), sset('frsH3', i.h3), sseg('frsSurv', i.surv)];
    if (i.sk === 'years') a.push(sset('frsYrs', i.yrs)); else a.push(sset('frsStart', i.startTxt));
    if (i.rk === 'age') a.push(sset('frsRetAge', i.rAge)); else a.push(sset('frsRet', i.retTxt));
    if (i.sickH) a.push(sset('frsSick', i.sickH)); if (i.ssa !== undefined) a.push(sset('frsSSA', i.ssa));
    await js(a);
    if (i.adv) { await openA(); const b = []; if (i.special) b.push(sseg('frsSpec', 'spec')); if (i.milY) b.push(sset('frsMil', i.milY)); if (i.postY) b.push(sset('frsPost', i.postY)); if (i.earn !== undefined) { b.push(sset('frsEarn', i.earn)); b.push(sset('frsExempt', i.exempt)); } if (i.inf !== undefined) b.push(sset('frsInf', i.inf)); if (i.tsp !== undefined) { b.push(sset('frsTsp', i.tsp)); b.push(sset('frsTspW', i.tspw)); } if (b.length) await js(b); }
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const e = calc(i);
    if (e.type === 'none') { cmp++; if (o.body) bad(tag + ' result shown for no annuity'); if (!/5 years/.test(o.sub)) bad(tag + ' no-annuity text: ' + o.sub); return; }
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    near(money(o.big), e.monthly, tag + ' headline');
    eq(o.mval, o.big, tag + ' sticky value');
    eq(o.mlab, o.lab, tag + ' sticky label');
    eq(o.lab, e.type === 'def' ? 'Deferred annuity a month' : e.type === 'mra10' ? 'Reduced FERS annuity a month' : 'FERS annuity a month', tag + ' label');
    near(money(cell(o.num, 'Annuity a year')), e.net, tag + ' annual row');
    near(money(cell(o.num, 'FERS annuity a month')) || money(cell(o.num, 'Deferred annuity a month')) || money(cell(o.num, 'Reduced FERS annuity a month')), e.monthly, tag + ' monthly row');
    near(money(cell(o.num, 'Annuity before reductions')), e.base, tag + ' base');
    eq(cell(o.num, 'Retirement type'), TYPE[e.type], tag + ' type');
    near(pct(cell(o.num, 'Share of your high-3')), Math.round(e.rate * 10000) / 100, tag + ' share', 0.0101);
    if (!i.special) near(pct(cell(o.num, 'Accrual rate')), e.mult * 100, tag + ' accrual', 0.0051);
    if (e.cut > 0) { const rr = row(o.num, 'Age reduction'); near(pct(rr ? rr.t[0] : ''), Math.round(e.cut * 10000) / 100, tag + ' cut pct', 0.0101); near(Math.abs(money(rr.t[1])), e.base * e.cut, tag + ' cut money'); } else eq(!!row(o.num, 'Age reduction'), false, tag + ' no cut row');
    if (i.surv !== 'n') near(Math.abs(money(cell(o.num, 'Survivor cost'))), e.ann * (i.surv === 'h' ? 0.1 : 0.05), tag + ' survivor cost');
    if (e.spouse > 0) near(money(cell(o.num, 'Your spouse would receive')), e.spouse, tag + ' spouse');
    /* supplement */
    const sr = row(o.num, 'FERS supplement a month');
    if (e.supp !== null) { cmp++; if (!sr) bad(tag + ' supplement row missing'); else { near(money(sr.t[1]), e.supp, tag + ' supplement'); const b62 = i.by * 12 + (+i.birthTxt.slice(5, 7) - 1) + 744, ey = Math.floor(b62 / 12), em = b62 % 12 + 1, last = new Date(Date.UTC(ey, em, 0)).getUTCDate(); eq(cell(o.num, 'Supplement ends'), MN[em - 1] + ' ' + last + ', ' + ey, tag + ' supplement end date'); } }
    else { cmp++; if (sr) bad(tag + ' supplement row shown'); }
    /* survivor table: all three choices with the same inputs */
    ['n', 'q', 'h'].forEach((k) => { const e2 = calc(Object.assign({}, i, { surv: k })); const r = o.surv[['n', 'q', 'h'].indexOf(k)]; near(money(r.t[1]), e2.monthly, tag + ' surv table ' + k); near(money(r.t[2]), e2.spouse, tag + ' spouse table ' + k); });
    /* one more year: same service rules, age +12 months, service +12 months in years mode, same in date mode */
    for (let k = 0; k <= 3; k++) {
      const e3 = calc(Object.assign({}, i, { ageM: i.ageM + 12 * k, svcM: i.svcM + 12 * k })), r = o.one[k];
      if (e3.type === 'none') eq(r.t[3], '—', tag + ' one-more ' + k + ' none'); else { near(money(r.t[3]), e3.monthly, tag + ' one-more ' + k); eq(r.t[1], Math.floor((i.ageM + 12 * k) / 12) + ' years' + ((i.ageM + 12 * k) % 12 ? ' ' + ((i.ageM + 12 * k) % 12) + ' month' + (((i.ageM + 12 * k) % 12) === 1 ? '' : 's') : ''), tag + ' one-more age ' + k); }
    }
    /* postpone table */
    if (e.type === 'mra10') { cmp++; if (!o.postV) bad(tag + ' postpone table hidden'); else o.post.forEach((r) => { const am = (function (t) { const y = (t.match(/(\d+) year/) || [0, 0])[1], m = (t.match(/(\d+) month/) || [0, 0])[1]; return +y * 12 + +m; })(r.t[0]); const e4 = calc(Object.assign({}, i, { postM: am })); near(money(r.t[2]), e4.monthly, tag + ' postpone row ' + r.t[0]); }); }
    else { cmp++; if (o.postV) bad(tag + ' postpone table shown for ' + e.type); }
    /* chart marks */
    cmp++; if (o.life !== 1) bad(tag + ' lifeline bar count ' + o.life);
    cmp++; if ((e.supp !== null) !== (o.sup === 1)) bad(tag + ' supplement bar ' + o.sup);
    /* earnings test */
    if (i.earn !== undefined && e.supp !== null) { const cut = Math.min(e.supp * 12, Math.max(0, (i.earn - i.exempt) / 2)); near(money(cell(o.num, 'Supplement held back a year')), cut, tag + ' earnings cut'); near(money(cell(o.num, 'Supplement a month after the earnings test')), (e.supp * 12 - cut) / 12, tag + ' supp after test'); }
    /* income table */
    if (i.ssa !== undefined || i.tsp !== undefined) {
      cmp++; if (!o.incV) bad(tag + ' income table hidden');
      else { const tspM = i.tsp !== undefined ? i.tsp * i.tspw / 1200 : 0, after = e.monthly + (i.ssa || 0) + tspM; near(money(cell(o.inc, 'Total a month', 2)), after, tag + ' income after 62'); if (e.start < 744) near(money(cell(o.inc, 'Total a month', 1)), e.monthly + (e.supp || 0) + tspM, tag + ' income before 62'); }
    }
    /* COLA */
    if (i.inf !== undefined) {
      cmp++; if (!o.colaV) bad(tag + ' cola table hidden');
      else { const cp = i.inf <= 2 ? i.inf : i.inf <= 3 ? 2 : i.inf - 1; o.cola.forEach((r) => { const ay = /start/.test(r.t[0]) ? e.start / 12 : parseFloat(r.t[0]); const from = i.special ? e.start / 12 : Math.max(62, e.start / 12), n = Math.max(0, ay - from); near(money(r.t[1]), e.net * Math.pow(1 + cp / 100, n), tag + ' cola ' + r.t[0], 0.011 + e.net * 1e-9); }); }
    }
    /* every typed field reacts */
    cmp++; if (!o.notes.birth || !o.notes.h3) bad(tag + ' notes silent');
  };

  const mk = () => {
    const by = 1955 + Math.floor(R() * 31), bm = 1 + Math.floor(R() * 12), bd = 1 + Math.floor(R() * 28), h3 = pick([30000, 52500, 71234, 95000, 120000, 187450, 250000]);
    const surv = pick(['n', 'q', 'h']), ageM = pick([600, 620, 648, 660, 672, 684, 690, 700, 714, 720, 733, 744, 760, 780, 800]) + (R() < 0.5 ? 0 : Math.floor(R() * 12)), svcQ = 4 * 5 + Math.floor(R() * 4 * 36);
    const yrs = Math.round(svcQ) / 4; const sk = R() < 0.8 ? 'years' : 'date';
    const i = { by, birthTxt: by + '-' + pad(bm) + '-' + pad(bd), h3, surv, ageM: Math.min(ageM, 840), sk, rk: 'age', adv: false, sickH: 0, milM: 0, special: false };
    i.rAge = String(i.ageM / 12); i.svcM = Math.floor(yrs * 12 + 1e-9);
    if (sk === 'years') i.yrs = String(yrs);
    if (R() < 0.35) i.sickH = pick([0, 200, 1043, 2087, 3500]);
    if (R() < 0.5) i.ssa = pick([0, 1500, 2400, 3100]);
    if (R() < 0.45) { i.adv = true; if (R() < 0.3) { i.special = true; } if (R() < 0.4) { i.milY = pick([1, 2, 4, 6.5]); i.milM = Math.floor(i.milY * 12 + 1e-9); } if (R() < 0.35) { i.postY = pick([58, 60, 61, 62.5]); i.postM = Math.round(i.postY * 12); } if (R() < 0.4) { i.earn = pick([0, 20000, 45000, 90000]); i.exempt = pick([25560, 23400, 30000]); } if (R() < 0.4) i.inf = pick([1, 2, 2.5, 3, 3.6, 5]); if (R() < 0.4) { i.tsp = pick([100000, 400000]); i.tspw = pick([3, 4, 5.5]); } }
    if (sk === 'date') {
      /* the retirement date from the age, the start date chosen so service is whole months before the last day */
      const yrs2 = yrs, retM = by * 12 + (bm - 1) + i.ageM, ry = Math.floor(retM / 12), rm = retM % 12 + 1; i.rk = 'date';
      const retD = { y: ry, m: rm, d: bd }, next = addDays(retD.y, retD.m, retD.d, 1), sm = retM - Math.floor(yrs2 * 12), sy = Math.floor(sm / 12), smo = sm % 12 + 1;
      /* start on the day after the last day, minus whole months: the same day-of-month as the day after the last day */
      const st = { y: sy, m: smo, d: Math.min(next.d, new Date(Date.UTC(sy, smo, 0)).getUTCDate()) };
      i.startTxt = st.y + '-' + pad(st.m) + '-' + pad(st.d); i.retTxt = retD.y + '-' + pad(retD.m) + '-' + pad(retD.d);
      i.svcM = fullMonths(st, next); i.yrs = undefined; if (i.svcM < 0) i.svcM = 0;
    }
    return i;
  };
  const edge = { by: 1970, birthTxt: '1970-06-15', h3: 95000, surv: 'n', ageM: 684, sk: 'years', rk: 'age', yrs: '25', svcM: 300, rAge: '57', sickH: 0, milM: 0, special: false };
  await checkOne(edge, 'anchor MRA+10');
  await checkOne(Object.assign({}, edge, { ageM: 744, rAge: '62', by: 1965, birthTxt: '1965-03-10', yrs: '30', svcM: 360 }), 'anchor 62/30');
  for (let n = 0; n < 150; n++) { const i = mk(); if (i.sk === 'date' && (i.svcM < 0)) continue; await checkOne(i, '#' + n); }
  /* hostile and silent-field checks */
  curI = null; await ctx.fill();
  const fillTxt = async (id, v) => { await js([sset(id, v)]); return read(); };
  let o = await fillTxt('frsH3', '0'); cmp++; if (o.body) bad('zero high-3 shows a result');
  o = await fillTxt('frsH3', '95000');
  o = await fillTxt('frsYrs', '70'); cmp++; if (o.body) bad('70 years shows a result');
  o = await fillTxt('frsYrs', '30');
  o = await fillTxt('frsBirth', '1965-02-30'); cmp++; if (o.body || !/birth date/i.test(o.hint + o.sub)) bad('bad birth date accepted: ' + o.sub + o.hint);
  o = await fillTxt('frsBirth', '1850-01-01'); cmp++; if (o.body) bad('birth 1850 accepted: ' + o.sub);
  o = await fillTxt('frsBirth', '1965-03-10');
  await openA();
  o = await fillTxt('frsSSA', '2400'); cmp++; if (!/no supplement|not paid|25/.test(o.notes.ssa + '') && !o.notes.ssa) bad('SSA note silent');
  o = await fillTxt('frsEarn', '40000'); cmp++; if (!o.notes.earn) bad('earnings note silent without limit');
  o = await fillTxt('frsExempt', '25560');
  o = await fillTxt('frsTsp', '400000'); cmp++; if (!o.notes.tsp) bad('TSP note silent without rate');
  o = await fillTxt('frsPost', '60'); cmp++; if (!o.notes.post) bad('postpone note silent');
  o = await fillTxt('frsInf', '2.5'); cmp++; if (!o.notes.inf) bad('inflation note silent');
  o = await fillTxt('frsMil', '4'); cmp++; if (!o.notes.mil) bad('military note silent');
  o = await fillTxt('frsSick', '1200'); cmp++; if (!o.notes.sick) bad('sick note silent');
  o = await fillTxt('frsSick', '999999'); cmp++; if (!/no more than/.test(o.hint)) bad('huge sick leave not named: ' + o.hint);
  return { runs, fails, compares: cmp };
};
