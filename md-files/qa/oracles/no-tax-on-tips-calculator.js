/* ORACLE for no-tax-on-tips-calculator: an INDEPENDENT re-implementation (never CalcThis.ntEngine / itEngine). Typed from IRS Rev. Proc. 2024-40 (2025) and Rev. Proc. 2025-32 (2026)
   bracket tops and standard deductions, 26 U.S.C. 224 / Schedule 1-A (min(tips, 25,000) - 100 x floor((MAGI - 150,000 or 300,000) / 1,000)), Schedule SE (92.35%, 12.4% to the wage base, 2.9%),
   26 U.S.C. 199A (20% of qualified business income, $400 minimum from 2026 when it is $1,000 or more), Schedule 8812 ($2,200 a child, $50 per $1,000 over 200,000 / 400,000, refundable part
   1,700 a child and 15% of earned income over 2,500; 0 to 2 children). Self-employed runs stay below the business income deduction phase-in (taxable income under 190,000). State saving = deduction x typed rate.
   Compared with what the page DISPLAYS over >= 250 random runs. */
module.exports = async function (ctx) {
  let seed = 20261203; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0;
  const bad = (m) => { if (fails.length < 60) fails.push(m); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + exp.toFixed(4)); };
  const money = (t) => { const s = String(t).replace(/,/g, ''); const m = s.match(/(−|-)?\+?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const allMoney = (t) => (String(t).replace(/,/g, '').match(/(−|-)?\$[\d.]+/g) || []).map(money);

  const TOPS = {
    2025: { single: [11925, 48475, 103350, 197300, 250525, 626350], mfj: [23850, 96950, 206700, 394600, 501050, 751600], mfs: [11925, 48475, 103350, 197300, 250525, 375800], hoh: [17000, 64850, 103350, 197300, 250500, 626350] },
    2026: { single: [12400, 50400, 105700, 201775, 256225, 640600], mfj: [24800, 100800, 211400, 403550, 512450, 768700], mfs: [12400, 50400, 105700, 201775, 256225, 384350], hoh: [17700, 67450, 105700, 201750, 256200, 640600] }
  };
  const STD = { 2025: { single: 15750, mfj: 31500, mfs: 15750, hoh: 23625 }, 2026: { single: 16100, mfj: 32200, mfs: 16100, hoh: 24150 } };
  const WB = { 2025: 176100, 2026: 184500 };
  const PCT = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  const incomeTax = (yr, st, x) => { let t = 0, lo = 0; const tops = TOPS[yr][st]; x = Math.max(0, x); for (let k = 0; k < 7; k++) { const hi = k < 6 ? tops[k] : Infinity; if (x > lo) t += (Math.min(x, hi) - lo) * PCT[k]; lo = hi; } return t; };
  const seTaxOf = (yr, b, other) => { if (!(b > 0)) return 0; const base = b * 0.9235; if (base < 400) return 0; const ssb = Math.max(0, Math.min(base, WB[yr] - other)); return ssb * 0.124 + base * 0.029; };
  const NONE = ['AK', 'FL', 'NV', 'NH', 'SD', 'TN', 'TX', 'WA', 'WY'];

  /* the return for one deduction amount */
  const ret = (i, ded) => {
    const yr = i.year, st = i.status, k = i.kids || 0, other = i.other || 0;
    let agi, earned, half = 0, qbiBase = 0;
    if (i.work !== 'self') { agi = other + i.tips; earned = agi; }
    else { const se = seTaxOf(yr, i.bizV, other); half = se / 2; agi = other + i.bizV - half; earned = Math.max(0, agi); qbiBase = i.bizV > 0 ? i.bizV - half : 0; }
    const ti0 = Math.max(0, agi - STD[yr][st] - ded);
    let q = 0;
    if (qbiBase > 0) { q = Math.min(0.2 * qbiBase, 0.2 * ti0); if (yr === 2026 && qbiBase >= 1000) q = Math.max(q, 400); if (ti0 <= 0) q = 0; q = Math.min(q, ti0); }
    const taxable = Math.max(0, ti0 - q), it = incomeTax(yr, st, taxable);
    const thr = st === 'mfj' ? 400000 : 200000, credit = Math.max(0, 2200 * k - 50 * Math.ceil(Math.max(0, agi - thr) / 1000 - 1e-9));
    const nonref = Math.min(it, credit), refund = Math.min(credit - nonref, 1700 * k, 0.15 * Math.max(0, earned - 2500));
    return { agi, taxable, net: it - nonref - refund };
  };
  const calc = (i) => {
    const yr = i.year, st = i.status, tips = i.tips, svc = Math.min(tips, i.svc || 0), self = i.work === 'self';
    i.bizV = self ? (i.biz === undefined ? tips : i.biz) : 0;
    let q = tips - svc;
    if (i.occ === 'none' || i.reported === 'no' || (i.sstb === 'yes' && yr === 2026) || i.ssn === 'no' || st === 'mfs') q = 0;
    if (self && i.biz !== undefined) q = Math.min(q, Math.max(0, i.biz));
    const base = ret(i, 0), thr = st === 'mfj' ? 300000 : 150000;
    const ded = q > 0 ? Math.max(0, Math.min(q, 25000) - 100 * Math.floor(Math.max(0, base.agi - thr) / 1000 + 1e-9)) : 0;
    const w = q > 0 ? ret(i, ded) : base;
    const fed = base.net - w.net;
    const rate = i.state && i.state !== 'CA' && !NONE.includes(i.state) && i.stRate > 0 ? i.stRate : 0;
    let fica;
    if (!self) fica = 0.062 * (Math.min((i.other || 0) + tips, WB[yr]) - Math.min(i.other || 0, WB[yr])) + 0.0145 * tips;
    else fica = seTaxOf(yr, i.bizV, i.other || 0) - seTaxOf(yr, Math.max(0, i.bizV - tips), i.other || 0);
    return { q, ded, fed, state: ded * rate / 100, total: fed + ded * rate / 100, base, w, fica, qual: q };
  };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var o={lab:g("ntLab"),big:g("ntBig"),sub:g("ntSub"),tip:g("ntTip"),body:document.getElementById("ntBody").style.display!=="none",hint:g("ntHint"),next:g("ntNext"),nextVis:document.getElementById("ntNextWrap").style.display!=="none",chk:rows("ntChk"),ret:rows("ntRet"),tab:rows("ntTab"),mlab:g("ntMLab"),mval:g("ntMVal"),rateVis:document.getElementById("ntRateFld").style.display!=="none",bizVis:document.getElementById("ntBizW").style.display!=="none",tipsLab:g("ntTipsLab"),' +
    'flow:[].map.call(document.querySelectorAll("#ntFlow .nt-row"),function(r){return [r.children[0].textContent,r.children[1].textContent]})};' +
    '["ntYearNote","ntStatusNote","ntWorkNote","ntOccNote","ntTipsNote","ntBizNote","ntOtherNote","ntStateNote","ntStRateNote","ntSvcNote","ntRepNote","ntSstbNote","ntSsnNote","ntKidsNote","ntRetKey","ntFlowKey","ntCurveKey","ntTabKey"].forEach(function(i){o[i]=g(i)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("ntAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  await ctx.fill(); await openA();
  const apply = async (i) => {
    const js = [], set = (id, v) => js.push('__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')'), seg = (id, v) => js.push('__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')');
    seg('ntYear', i.year); seg('ntWork', i.work); seg('ntRep', i.reported); seg('ntSstb', i.sstb); seg('ntSsn', i.ssn);
    set('ntStatus', i.status); set('ntOcc', i.occ || ''); set('ntState', i.state || ''); set('ntStRate', i.stRate > 0 ? i.stRate : '');
    set('ntTips', i.tips); set('ntOther', i.other === undefined ? '' : i.other); set('ntBiz', i.biz === undefined ? '' : i.biz); set('ntSvc', i.svc === undefined ? '' : i.svc); set('ntKids', i.kids === undefined ? '' : i.kids);
    await ctx.eval(js.join(';') + ';1');
  };
  const money2 = () => pick([0, ri(1000, 30000), ri(30000, 90000), ri(90000, 160000), ri(160000, 340000), ri(340000, 700000)]);
  const gen = () => {
    const i = { year: pick([2025, 2026]), status: pick(['single', 'mfj', 'hoh', 'mfs']), work: R() < 0.35 ? 'self' : 'emp', reported: R() < 0.12 ? 'no' : 'yes', sstb: R() < 0.12 ? 'yes' : 'no', ssn: R() < 0.06 ? 'no' : 'yes',
      tips: pick([ri(100, 4000), ri(4000, 15000), ri(15000, 25000), ri(25000, 60000)]) + (R() < 0.2 ? 0.5 : 0), occ: pick(['', '', '101', '804', 'none']), state: pick(['', '', 'TX', 'CA', 'OH', 'PA', 'WA']) };
    if (i.work === 'self') { if (R() < 0.8) i.biz = pick([0, ri(100, 9000), ri(9000, 40000), ri(40000, 140000)]); i.other = R() < 0.4 ? ri(0, 30000) : undefined; }
    else if (R() < 0.85) i.other = money2();
    if (R() < 0.3) i.svc = pick([0, ri(1, 3000), ri(3000, 90000)]);
    if (R() < 0.3) i.kids = pick([1, 2]);
    if (i.state && i.state !== 'CA' && !NONE.includes(i.state) && R() < 0.7) i.stRate = pick([1, 3.07, 4.5, 6.25]);
    return i;
  };
  const withExpected = (i, x) => { const j = Object.assign({}, i, { tips: x, svc: Math.min(i.svc || 0, x) }); if (i.work === 'self' && i.biz !== undefined) j.biz = i.biz + (x - i.tips); return calc(j); };

  for (let k = 0; k < 280; k++) {
    const i = gen(), tag = 'run ' + k + ' ' + JSON.stringify(i);
    await apply(i); const o = await read(); runs++;
    if (!o.body) { bad(tag + ' no result: ' + o.sub + ' ' + o.hint); continue; }
    const e = calc(Object.assign({}, i));
    near(money(o.big), e.total, tag + ' headline', 0.0101);
    const sm = o.sub.match(/Tips deduction (.+?) on (.+?) of tips · federal (\S+)/);
    if (!sm) bad(tag + ' sub text ' + o.sub); else { near(money(sm[1]), e.ded, tag + ' sub deduction', 0.51); near(money(sm[2]), i.tips, tag + ' sub tips', 0.51); near(money(sm[3]), e.fed, tag + ' sub federal'); }
    near(money(o.mval), e.total, tag + ' sticky bar', 0.51);
    const rr = (n) => o.ret.find((r) => r[0] === n) || ['', '', ''];
    near(money(rr('Taxable income')[1]), e.base.taxable, tag + ' taxable without', 0.51); near(money(rr('Taxable income')[2]), e.w.taxable, tag + ' taxable with', 0.51);
    near(money(rr('Federal income tax')[1]) - money(rr('Federal income tax')[2]), e.fed, tag + ' tax difference'); near(money(rr('You save')[2]), e.fed, tag + ' you save');
    near(money(rr('Income (AGI)')[1]), e.base.agi, tag + ' agi', 0.51);
    const fl = o.flow.find((r) => /still due/.test(r[0])); if (!fl) bad(tag + ' no payroll row'); else near(money(fl[1]), e.fica, tag + ' payroll tax still due');
    if (e.ded > 0 && i.tips > 0 && e.base.agi >= 80000 && e.base.agi < 190000) { const nx = o.next.match(/adds (\$[\d,]+\.\d\d) to your federal tax instead of (\$[\d,]+\.\d\d)/); if (!nx) bad(tag + ' next text ' + o.next); else { const i2 = Object.assign({}, i, { tips: i.tips + 1000 }); if (i.work === 'self' && i.biz !== undefined) i2.biz = i.biz + 1000; const e2 = calc(i2); const dse = i.work === 'self' ? seTaxOf(i.year, i2.bizV, i.other || 0) - seTaxOf(i.year, (i.biz === undefined ? i.tips : i.biz), i.other || 0) : 0; near(money(nx[1]), e2.w.net - e.w.net + dse, tag + ' next with'); near(money(nx[2]), e2.base.net - e.base.net + dse, tag + ' next without'); } }
    cmp++; if (!o.nextVis) bad(tag + ' next block hidden');
    [5000, 10000, 15000, 20000, 25000, 30000, 40000].forEach((x, ix) => { const ex = withExpected(i, x), row = o.tab[ix + 1]; if (!row) { bad(tag + ' table row ' + x); return; } near(money(row[1]), ex.ded, tag + ' table ded ' + x, 0.51); near(money(row[2]), ex.fed, tag + ' table saved ' + x); });
    /* the checks table names what was removed */
    const chk = (n) => (o.chk.find((r) => r[0] === n) || ['', ''])[1];
    const svc = Math.min(i.tips, i.svc || 0);
    cmp++; if (svc > 0 ? !/^Removed/.test(chk('Voluntary tips, not service charges')) : chk('Voluntary tips, not service charges') !== 'All counted') bad(tag + ' service charge row ' + chk('Voluntary tips, not service charges'));
    cmp++; if (i.status === 'mfs' && !/^Removed/.test(chk('Filing status allowed')) && i.tips - svc > 0 && i.occ !== 'none' && i.reported !== 'no' && !(i.sstb === 'yes' && i.year === 2026) && i.ssn !== 'no') bad(tag + ' mfs row ' + chk('Filing status allowed'));
    cmp++; if (e.ded === 0 && !/^No deduction|None of your tips|\$0/.test(o.tip + o.ntTipsNote + o.sub) ) bad(tag + ' zero deduction not explained ' + o.tip);
    cmp++; if (e.ded > 0 && !/lower your taxable income by/.test(o.tip)) bad(tag + ' tip text ' + o.tip);
    if (i.state && i.state !== 'CA' && !NONE.includes(i.state)) { cmp++; if (!o.rateVis) bad(tag + ' rate box hidden'); } else { cmp++; if (o.rateVis) bad(tag + ' rate box shown'); }
  }

  /* known anchors by hand: single, 30,000 other pay, 12,000 tips, 2026: taxable 25,900 -> 13,900, tax 2,860 -> 1,420 */
  await ctx.fill(); await openA(); { const o = await read(); runs++; near(money(o.big), 1440, 'anchor 2026 headline'); cmp++; if (!/lower your taxable income by \$12,000 and your federal tax by \$1,440\.00/.test(o.tip)) bad('anchor tip ' + o.tip); }
  /* every field reacts (QA item 19) */
  await ctx.eval('__qa.set("ntTips","");__qa.set("ntOther","");1');
  await ctx.set('ntOther', '30000'); { const o = await read(); runs++; cmp++; if (!/Type your tips/.test(o.ntOtherNote)) bad('other pay without tips: ' + o.ntOtherNote); }
  await ctx.set('ntSvc', '500'); { const o = await read(); runs++; cmp++; if (!/Type your tips first/.test(o.ntSvcNote)) bad('service charges without tips: ' + o.ntSvcNote); }
  await ctx.set('ntKids', '2'); { const o = await read(); runs++; cmp++; if (!/Type your tips/.test(o.ntKidsNote)) bad('kids without tips: ' + o.ntKidsNote); }
  await ctx.seg('ntWork', 'self'); await ctx.set('ntBiz', '20000'); { const o = await read(); runs++; cmp++; if (!o.bizVis || !/Type your tips/.test(o.ntBizNote)) bad('business income without tips: ' + o.ntBizNote); }
  await ctx.set('ntTips', '12000'); { const o = await read(); runs++; cmp++; if (!/cannot be more than \$20,000/.test(o.ntBizNote) || !/\$500 is left out/.test(o.ntSvcNote) || !/Counted in the federal tax/.test(o.ntKidsNote) || !/Your income before the deduction/.test(o.ntOtherNote)) bad('notes with tips: ' + o.ntBizNote + ' | ' + o.ntSvcNote + ' | ' + o.ntKidsNote + ' | ' + o.ntOtherNote); }
  await ctx.set('ntBiz', ''); { const o = await read(); runs++; cmp++; if (!/Empty: your tips are counted/.test(o.ntBizNote)) bad('empty business income note: ' + o.ntBizNote); }
  await ctx.fill(); await openA();
  await ctx.set('ntOcc', '101'); { const o = await read(); runs++; cmp++; if (!/On the IRS list: Bartenders \(code 101\)/.test(o.ntOccNote) || !/^Yes: Bartenders/.test((o.chk.find((r) => r[0] === 'Job on the IRS list') || ['', ''])[1])) bad('occupation note ' + o.ntOccNote); }
  await ctx.set('ntOcc', 'none'); { const o = await read(); runs++; cmp++; if (!/nothing counts/.test(o.ntOccNote) || money(o.big) !== 0) bad('occupation none ' + o.ntOccNote + ' ' + o.big); }
  await ctx.set('ntOcc', ''); { const o = await read(); runs++; cmp++; if (!/Optional\. Pick your job/.test(o.ntOccNote)) bad('occupation empty note ' + o.ntOccNote); }
  await ctx.set('ntState', 'TX'); { const o = await read(); runs++; cmp++; if (!/no state income tax/.test(o.ntStateNote) || o.rateVis) bad('no tax state ' + o.ntStateNote); }
  await ctx.set('ntState', 'CA'); { const o = await read(); runs++; cmp++; if (!/California taxes tips in full/.test(o.ntStateNote) || o.rateVis) bad('california ' + o.ntStateNote); }
  await ctx.set('ntState', 'OH'); { const o = await read(); runs++; cmp++; if (!o.rateVis || !/type its tax rate/.test(o.ntStateNote) || !/Leave empty/.test(o.ntStRateNote)) bad('ohio ' + o.ntStateNote + ' ' + o.ntStRateNote); }
  await ctx.set('ntStRate', '4'); { const o = await read(); runs++; near(money(o.big), 1440 + 480, 'ohio typed rate headline'); cmp++; if (!/× 4% = \$480\.00/.test(o.ntStRateNote)) bad('rate note ' + o.ntStRateNote); }
  await ctx.set('ntState', ''); { const o = await read(); runs++; cmp++; if (o.rateVis || !/Optional\. Pick a state/.test(o.ntStateNote)) bad('state cleared ' + o.ntStateNote); near(money(o.big), 1440, 'state cleared headline'); }
  await ctx.set('ntStatus', 'mfs'); { const o = await read(); runs++; cmp++; if (!/cannot claim this deduction/.test(o.ntStatusNote) || money(o.big) !== 0) bad('mfs note ' + o.ntStatusNote + ' ' + o.big); }
  await ctx.set('ntStatus', 'mfj'); { const o = await read(); runs++; cmp++; if (!/300,000/.test(o.ntStatusNote)) bad('mfj note ' + o.ntStatusNote); }
  await ctx.set('ntStatus', 'single');
  await ctx.seg('ntRep', 'no'); { const o = await read(); runs++; cmp++; if (!/Form 4137/.test(o.ntRepNote) || money(o.big) !== 0) bad('not reported ' + o.ntRepNote + ' ' + o.big); } await ctx.seg('ntRep', 'yes');
  await ctx.seg('ntSstb', 'yes'); { const o = await read(); runs++; cmp++; if (!/do not count from 2026/.test(o.ntSstbNote) || money(o.big) !== 0) bad('sstb 2026 ' + o.ntSstbNote); } await ctx.seg('ntYear', '2025'); { const o = await read(); runs++; cmp++; if (!/transition relief/.test(o.ntSstbNote) || !(money(o.big) > 0) || o.tipsLab !== 'Tips you received in 2025') bad('sstb 2025 ' + o.ntSstbNote + ' ' + o.big + ' ' + o.tipsLab); } await ctx.seg('ntYear', '2026'); await ctx.seg('ntSstb', 'no');
  await ctx.seg('ntSsn', 'no'); { const o = await read(); runs++; cmp++; if (!/not allowed without one/.test(o.ntSsnNote) || money(o.big) !== 0) bad('no ssn ' + o.ntSsnNote); } await ctx.seg('ntSsn', 'yes');

  /* hostile values */
  await ctx.fill();
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' / ' + o.sub + ' / ' + o.big); };
  await hostile('ntTips', '-5', /cannot be negative/);
  await hostile('ntTips', 'abc', /plain number/);
  await hostile('ntTips', '.', /Finish typing|Finish the number/);
  await hostile('ntTips', '0', /above 0/);
  await hostile('ntTips', '1000000001', /no more than/);
  await ctx.set('ntTips', '12000');
  await hostile('ntOther', '-1', /left out for now/);
  await hostile('ntOther', 'abc', /plain number/);
  await ctx.set('ntOther', '30000');
  await hostile('ntKids', '2.5', /whole number/);
  await ctx.set('ntKids', '');
  { const o = await read(); runs++; near(money(o.big), 1440, 'back to valid'); }
  return { runs, fails, compared: cmp };
};
