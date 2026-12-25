/* ORACLE for no-tax-on-overtime-calculator: an INDEPENDENT re-implementation (never CalcThis.ooEngine / itEngine). Typed from IRS Rev. Proc. 2024-40 (2025) and Rev. Proc. 2025-32 (2026)
   bracket tops and standard deductions, 26 U.S.C. 225 (min(qualified, 12,500 / 25,000) - 100 x floor((MAGI - 150,000 or 300,000) / 1,000)), Notice 2025-69 (one third of a
   time-and-a-half total, one quarter of a double-time total), Schedule 8812 ($2,200 a child, $50 per $1,000 over 200,000 / 400,000, refundable 1,700 a child and 15% of earned income over 2,500;
   0 to 2 children), 0.9% additional Medicare over 200,000 / 250,000 / 125,000 with 200,000 withholding. Compared with what the page DISPLAYS over >= 280 random runs. */
module.exports = async function (ctx) {
  let seed = 20261225; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? (Math.abs(exp) >= 100000 ? 0.51 : 0.0101) : tol))) bad(tag + ' got ' + got + ' expected ' + exp.toFixed(4)); };
  const ok = (c, m) => { cmp++; if (!c) bad(m); };
  const money = (t) => { const s = String(t).replace(/,/g, ''); const m = s.match(/(−|-)?\+?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };

  const TOPS = {
    2025: { single: [11925, 48475, 103350, 197300, 250525, 626350], mfj: [23850, 96950, 206700, 394600, 501050, 751600], mfs: [11925, 48475, 103350, 197300, 250525, 375800], hoh: [17000, 64850, 103350, 197300, 250500, 626350] },
    2026: { single: [12400, 50400, 105700, 201775, 256225, 640600], mfj: [24800, 100800, 211400, 403550, 512450, 768700], mfs: [12400, 50400, 105700, 201775, 256225, 384350], hoh: [17700, 67450, 105700, 201750, 256200, 640600] }
  };
  const STD = { 2025: { single: 15750, mfj: 31500, mfs: 15750, hoh: 23625 }, 2026: { single: 16100, mfj: 32200, mfs: 16100, hoh: 24150 } };
  const WB = { 2025: 176100, 2026: 184500 };
  const PCT = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  const incomeTax = (yr, st, x) => { let t = 0, lo = 0; const tops = TOPS[yr][st]; x = Math.max(0, x); for (let k = 0; k < 7; k++) { const hi = k < 6 ? tops[k] : Infinity; if (x > lo) t += (Math.min(x, hi) - lo) * PCT[k]; lo = hi; } return t; };

  const MONTH = 12;
  const prem = (i) => {
    if (i.mode === 'hours') { const w = i.weeks === undefined ? 52 : i.weeks; return { own: i.rate * 0.5 * i.hours * w, pay: i.rate * i.mult * i.hours * w }; }
    if (i.mode === 'w2') return { own: i.tt, pay: i.tt * 3 };
    const f = MONTH / i.month;
    if (i.kind === 'half') return { own: i.stHalf * f, pay: i.stHalf * f * 3 };
    return { own: ((i.st15 || 0) / 3 + (i.st2 || 0) / 4) * f, pay: ((i.st15 || 0) + (i.st2 || 0)) * f };
  };
  /* earned income credit for 0, 1, 2 children: max, earned amount, phaseout start single / joint, end single / joint (age 25 to 64 assumed) */
  const EIC = { 2025: [[649, 8490, 10620, 17730, 19104, 26214], [4328, 12730, 23350, 30470, 50434, 57554], [7152, 17880, 23350, 30470, 57310, 64430]],
    2026: [[664, 8680, 10860, 18140, 19540, 26820], [4427, 13020, 23890, 31160, 51593, 58863], [7316, 18290, 23890, 31160, 58629, 65899]] };
  const ret = (i, income, ded) => {
    const yr = i.year, st = i.status, k = i.kids || 0;
    const wages = Math.max(0, income - (i.pretax || 0)), agi = wages;
    const taxable = Math.max(0, agi - STD[yr][st] - ded), it = incomeTax(yr, st, taxable);
    const thr = st === 'mfj' ? 400000 : 200000, credit = Math.max(0, 2200 * k - 50 * Math.ceil(Math.max(0, agi - thr) / 1000 - 1e-9));
    const nonref = Math.min(it, credit), refund = Math.min(credit - nonref, 1700 * k, 0.15 * Math.max(0, wages - 2500));
    const thrM = st === 'mfj' ? 250000 : st === 'mfs' ? 125000 : 200000;
    const addl = 0.009 * Math.max(0, wages - thrM), held = 0.009 * Math.max(0, wages - 200000);
    const E = EIC[yr][k], inPart = E[0] * Math.min(1, wages / E[1]), from = st === 'mfj' ? E[3] : E[2], to = st === 'mfj' ? E[5] : E[4];
    const eic = st === 'mfs' || wages <= 0 ? 0 : Math.max(0, Math.min(inPart, E[0] - E[0] / (to - from) * Math.max(0, wages - from)));
    const net = it - nonref - refund - eic + addl;
    return { agi, taxable, net, due: net - held };
  };
  const calc = (i) => {
    const o = prem(i), st = i.status, joint = st === 'mfj', yr = i.year;
    const total = o.own + (joint ? i.spouse || 0 : 0);
    const q = i.exempt === 'yes' || i.ssn === 'no' || st === 'mfs' ? 0 : total;
    const income = i.income !== undefined ? i.income : i.rate * 40 * 52 + o.pay;
    const cap = joint ? 25000 : 12500, thr = joint ? 300000 : 150000;
    const base = ret(i, income, 0);
    const ded = q > 0 ? Math.max(0, Math.min(q, cap) - 100 * Math.floor(Math.max(0, base.agi - thr) / 1000 + 1e-9)) : 0;
    const w = ret(i, income, ded);
    const fed = base.net - w.net, state = ded * (i.stRate || 0) / 100;
    const mine = Math.min(o.pay, income), WBy = WB[yr];
    const fica = 0.062 * (Math.min(income, WBy) - Math.min(income - mine, WBy)) + 0.0145 * mine;
    return { own: o.own, pay: o.pay, total, q, income, ded, fed, state, sum: fed + state, base, w, fica, cap, thr };
  };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var o={lab:g("noLab"),big:g("noBig"),sub:g("noSub"),tip:g("noTip"),body:vis("noBody"),hint:g("noHint"),mval:g("noMVal"),ref:rows("noRef"),refVis:vis("noRefundWrap"),ret:rows("noRet"),chk:rows("noChk"),pay:rows("noPay"),tab:rows("noTab"),spouseVis:vis("noSpouseW"),hoursVis:vis("noHoursW"),stubVis:vis("noStubW"),w2Vis:vis("noW2W"),' +
    'split:[].map.call(document.querySelectorAll("#noSplit .no-v"),function(e){return e.textContent}),curve:!!document.querySelector("#noCurve svg")};' +
    '["noYearNote","noStatusNote","noModeNote","noRateNote","noHoursNote","noWeeksNote","noMultNote","noKindNote","noSt15Note","noSt2Note","noHalfNote","noMonthNote","noTTNote","noTTStubNote","noSpouseNote","noIncomeNote","noWithNote","noPretaxNote","noKidsNote","noStRateNote","noExemptNote","noSsnNote","noRefKey","noSplitKey","noCurveKey","noRetKey","noPayKey","noTabKey"].forEach(function(i){o[i]=g(i)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("noAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  await ctx.fill(); await openA();
  const apply = async (i) => {
    const js = [], set = (id, v) => js.push('__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(v === undefined ? '' : String(v)) + ')'), seg = (id, v) => js.push('__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')');
    seg('noYear', i.year); seg('noMode', i.mode); seg('noMult', i.mult); seg('noKind', i.kind); seg('noExempt', i.exempt); seg('noSsn', i.ssn);
    set('noStatus', i.status); set('noMonth', i.month);
    ['rate', 'hours', 'weeks'].forEach((k) => set('no' + k[0].toUpperCase() + k.slice(1), i[k]));
    set('noSt15', i.st15); set('noSt2', i.st2); set('noStHalf', i.stHalf); set('noTT', i.tt); set('noTTStub', i.ttStub); set('noSpouse', i.spouse);
    set('noIncome', i.income); set('noWith', i.withheld); set('noPretax', i.pretax); set('noKids', i.kids); set('noStRate', i.stRate);
    await ctx.eval(js.join(';') + ';1');
  };
  const gen = () => {
    const i = { year: pick([2025, 2026]), status: pick(['single', 'mfj', 'hoh', 'single', 'mfs']), mode: pick(['hours', 'hours', 'stub', 'w2']), mult: pick([1.5, 2]), kind: pick(['total', 'total', 'half']), month: pick([12, 12, ri(1, 11)]), exempt: R() < 0.07 ? 'yes' : 'no', ssn: R() < 0.06 ? 'no' : 'yes' };
    if (i.mode === 'hours') { i.rate = pick([ri(8, 20), ri(20, 45), ri(45, 120)]) + (R() < 0.3 ? 0.25 : 0); i.hours = pick([ri(1, 6), ri(6, 20), ri(20, 45)]); if (R() < 0.6) i.weeks = ri(1, 52); }
    else if (i.mode === 'w2') { i.tt = pick([ri(100, 5000), ri(5000, 15000), ri(15000, 40000)]); if (R() < 0.5) i.ttStub = pick([i.tt * 3, i.tt * 3 + ri(1000, 9000), Math.max(300, i.tt * 3 - ri(1000, 9000))]); }
    else if (i.kind === 'half') i.stHalf = pick([ri(100, 4000), ri(4000, 20000)]);
    else { i.st15 = R() < 0.85 ? ri(300, 45000) : undefined; if (R() < 0.35 || i.st15 === undefined) i.st2 = ri(200, 12000); }
    if (i.status === 'mfj' && R() < 0.4) i.spouse = ri(500, 20000);
    if (i.mode !== 'hours' || R() < 0.6) i.income = pick([ri(8000, 40000), ri(40000, 100000), ri(100000, 160000), ri(160000, 340000), ri(340000, 700000)]);
    if (R() < 0.4) i.withheld = pick([0, ri(500, 9000), ri(9000, 90000)]);
    if (R() < 0.25) i.pretax = ri(500, 23000);
    if (R() < 0.3) i.kids = pick([1, 2]);
    if (R() < 0.25) i.stRate = pick([1, 3.07, 4.5, 6.25]);
    return i;
  };

  for (let k = 0; k < 300; k++) {
    const i = gen(), tag = 'run ' + k + ' ' + JSON.stringify(i);
    await apply(i); const o = await read(); runs++;
    ok(o.hoursVis === (i.mode === 'hours') && o.stubVis === (i.mode === 'stub') && o.w2Vis === (i.mode === 'w2') && o.spouseVis === (i.status === 'mfj'), tag + ' wrong fields shown');
    if (!o.body) { bad(tag + ' no result: ' + o.sub + ' ' + o.hint); continue; }
    const e = calc(i);
    near(money(o.big), e.sum, tag + ' headline');
    const sm = o.sub.match(/Deduction (.+?) of (.+?) extra-half overtime · (?:federal (\S+) · state|federal income tax only)/);
    if (!sm) bad(tag + ' sub text ' + o.sub); else { near(money(sm[1]), e.ded, tag + ' sub deduction', 0.51); near(money(sm[2]), e.total, tag + ' sub overtime', 0.51); if (i.stRate) near(money(sm[3]), e.fed, tag + ' sub federal'); }
    near(money(o.mval), e.sum, tag + ' sticky bar', 0.51);
    const rr = (n) => o.ret.find((r) => r[0] === n) || ['', '', ''];
    near(money(rr('Income (AGI)')[1]), e.base.agi, tag + ' agi', 0.51);
    near(money(rr('Taxable income')[1]), e.base.taxable, tag + ' taxable without', 0.51); near(money(rr('Taxable income')[2]), e.w.taxable, tag + ' taxable with', 0.51);
    near(money(rr('Federal income tax')[1]) - money(rr('Federal income tax')[2]), e.fed, tag + ' tax difference', 0.0151); near(money(rr('You save')[2]), e.fed, tag + ' you save');
    ok(o.refVis === (i.withheld !== undefined), tag + ' refund block ' + o.refVis);
    if (i.withheld !== undefined && o.ref.length > 3) { const ref = i.withheld - e.w.due, row = o.ref[3]; near(money(row[2]), Math.abs(ref), tag + ' refund'); ok((row[0] === 'Refund') === (ref >= 0), tag + ' refund label ' + row[0]); near(money(o.ref[2][1]), e.base.due, tag + ' tax due without'); near(money(o.ref[2][2]), e.w.due, tag + ' tax due with'); }
    [52, 26, 24, 12].forEach((n, ix) => near(money((o.pay[ix + 1] || [])[1]), e.fed / n, tag + ' per paycheck ' + n));
    [2000, 4000, 6000, 8000, 10000, 12500, 25000].forEach((x, ix) => { const x2 = calc(Object.assign({}, i, { mode: 'w2', tt: x, spouse: undefined, income: e.income })), row = o.tab[ix + 1]; if (!row) { bad(tag + ' table row ' + x); return; } near(money(row[1]), x2.ded, tag + ' table ded ' + x, 0.51); near(money(row[2]), x2.fed, tag + ' table saved ' + x); });
    near(money((o.noSplitKey.match(/Medicare of (\$[\d,.]+)/) || [])[1]), e.fica, tag + ' payroll tax on overtime');
    near(money(o.split[1]), e.own, tag + ' split extra half', 0.51); near(money(o.split[0]), e.own * 2, tag + ' split base', 0.51);
    ok(o.curve === (Math.min(e.q, e.cap) > 0), tag + ' curve drawn ' + o.curve);
    if (i.mode === 'w2' && i.ttStub !== undefined) { const gap = i.ttStub / 3 - i.tt; ok(Math.abs(gap) <= Math.max(5, i.ttStub / 300) ? /^Matches/.test(o.noTTStubNote) : gap > 0 ? /^Check this/.test(o.noTTStubNote) : /higher than your stub/.test(o.noTTStubNote), tag + ' W-2 check ' + o.noTTStubNote); }
    ok(e.ded > 0 ? /lowers your taxable income by/.test(o.tip) : /^No deduction/.test(o.tip), tag + ' tip ' + o.tip);
  }

  /* anchor by hand: single, $25, 8 h, 50 weeks: premium 5,000; pay 52,000 + 15,000 = 67,000; taxable 50,900 -> 45,900; 500 at 22% + 4,500 at 12% = 650 */
  await ctx.fill(); await ctx.set('noWeeks', '50'); { const o = await read(); runs++; near(money(o.big), 650, 'anchor headline'); ok(/lowers your taxable income by \$5,000 and your federal tax by \$650\.00/.test(o.tip), 'anchor tip ' + o.tip); }

  /* every field reacts */
  const react = async (id, v, noteId, re) => { await ctx.set(id, v); const o = await read(); runs++; ok(re.test(o[noteId]), id + '=' + v + ' note: ' + o[noteId]); };
  await ctx.fill(); await ctx.set('noRate', ''); await ctx.set('noHours', ''); await openA();
  await react('noWeeks', '40', 'noWeeksNote', /rate and hours first/);
  await react('noIncome', '50000', 'noIncomeNote', /Type your overtime/);
  await react('noWith', '5000', 'noWithNote', /Type your overtime and pay/);
  await react('noPretax', '100', 'noPretaxNote', /Type your overtime/);
  await react('noKids', '1', 'noKidsNote', /Type your overtime/);
  await react('noStRate', '4', 'noStRateNote', /Type your overtime/);
  await react('noRate', '25', 'noRateNote', /Now type your overtime hours/);
  await ctx.set('noRate', ''); await react('noHours', '8', 'noHoursNote', /Now type your hourly rate/);
  await ctx.seg('noMode', 'w2'); await ctx.set('noTT', ''); await react('noTTStub', '9000', 'noTTStubNote', /Type the code TT amount first/);
  await ctx.set('noIncome', ''); await ctx.set('noTT', '3000'); { const o = await read(); runs++; ok(!o.body && /total pay/.test(o.sub) && /total pay is needed/.test(o.hint), 'income missing in W-2 mode: ' + o.sub + ' / ' + o.hint); }
  await ctx.set('noStatus', 'mfj'); await ctx.set('noTT', ''); await react('noSpouse', '2000', 'noSpouseNote', /Type your overtime/);
  await ctx.seg('noMode', 'stub'); await ctx.set('noSt15', '9000'); await ctx.set('noIncome', '60000'); await react('noSt2', '4000', 'noSt2Note', /\$1,000/);
  await ctx.set('noMonth', '6'); { const o = await read(); runs++; ok(/Projected to a full year/.test(o.noMonthNote) && /× 2\)/.test(o.noMonthNote), 'month note ' + o.noMonthNote); }

  /* toggles change their note */
  await ctx.fill(); await openA();
  await ctx.seg('noMult', '2'); { const o = await read(); runs++; ok(/Double time/.test(o.noMultNote), 'double note'); }
  await ctx.seg('noExempt', 'yes'); { const o = await read(); runs++; ok(money(o.big) === 0 && /Exempt workers/.test(o.noExemptNote), 'exempt ' + o.big); } await ctx.seg('noExempt', 'no');
  await ctx.seg('noSsn', 'no'); { const o = await read(); runs++; ok(money(o.big) === 0 && /not allowed without one/.test(o.noSsnNote), 'ssn ' + o.big); } await ctx.seg('noSsn', 'yes');
  await ctx.set('noStatus', 'mfs'); { const o = await read(); runs++; ok(money(o.big) === 0 && /cannot claim/.test(o.noStatusNote), 'mfs ' + o.big); } await ctx.set('noStatus', 'single');
  await ctx.click('noClear'); { const o = await read(); runs++; ok(!o.body && !/\$/.test(o.big), 'clear leaves a result ' + o.big); }

  /* hostile values */
  await ctx.fill();
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); runs++; ok(re.test(o.hint + ' | ' + o.sub + ' | ' + o.big), 'hostile ' + id + '=' + v + ' -> ' + o.hint + ' / ' + o.sub + ' / ' + o.big); };
  await hostile('noRate', '-5', /cannot be negative/);
  await hostile('noRate', 'abc', /plain number/);
  await hostile('noRate', '.', /Finish typing|Finish the number/);
  await hostile('noRate', '0', /Type your hourly rate/);
  await hostile('noRate', '1000000001', /no more than/);
  await ctx.set('noRate', '25'); await hostile('noHours', '500', /no more than 128/);
  await ctx.set('noHours', '8'); await hostile('noWeeks', '60', /left out for now/);
  await ctx.set('noWeeks', ''); await hostile('noIncome', '-1', /left out for now/);
  await ctx.set('noIncome', '100'); { const o = await read(); runs++; ok(/less than your overtime pay/.test(o.noIncomeNote), 'low income note ' + o.noIncomeNote); }
  return { runs, fails, compared: cmp };
};
