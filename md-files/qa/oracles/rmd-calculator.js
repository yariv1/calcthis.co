/* ORACLE for rmd-calculator: an INDEPENDENT re-implementation (never CalcThis.rmEngine). Typed from the definitions: RMD = balance on Dec 31 of the year before / distribution period for the age reached in the year;
   period from IRS Publication 590-B Table III (Uniform Lifetime, typed below) or Table II (Joint Life, read from md-files/qa/data-irs-table2.json, parsed from the IRS page) when the spouse is the sole beneficiary and born 11 or more years after the owner;
   start age 72 (born <= 1950), 73 (1951-1959), 75 (1960+); the account earns the return over the year, then the withdrawal is taken at the end of the year.
   Anchors typed by hand (calculator.net, 2027-01-01): born 1952, 300,000 on 12/31/2026, RMD for 2027 = 12,195.12 (period 24.6); 5% return: 2028 RMD 12,776.58, balance after 2027 302,804.88, 2072 RMD 369.15. */
const fs = require('fs'), path = require('path');
module.exports = async function (ctx) {
  let seed = 20270101; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const grp = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const m2 = (x) => '$' + grp(Math.round(x * 100) / 100, 2);
  const pf = (x) => grp(Math.round(x * 100) / 100, 2) + '%';
  const NOW = new Date().getFullYear();
  const U = [27.4, 26.5, 25.5, 24.6, 23.7, 22.9, 22.0, 21.1, 20.2, 19.4, 18.5, 17.7, 16.8, 16.0, 15.2, 14.4, 13.7, 12.9, 12.2, 11.5, 10.8, 10.1, 9.5, 8.9, 8.4, 7.8, 7.3, 6.8, 6.4, 6.0, 5.6, 5.2, 4.9, 4.6, 4.3, 4.1, 3.9, 3.7, 3.5, 3.4, 3.3, 3.1, 3.0, 2.9, 2.8, 2.7, 2.5, 2.3, 2.0];
  const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data-irs-table2.json'), 'utf8'));
  const TOPS = {
    2025: { single: [11925, 48475, 103350, 197300, 250525, 626350], mfj: [23850, 96950, 206700, 394600, 501050, 751600], hoh: [17000, 64850, 103350, 197300, 250500, 626350] },
    2026: { single: [12400, 50400, 105700, 201775, 256225, 640600], mfj: [24800, 100800, 211400, 403550, 512450, 768700], hoh: [17700, 67450, 105700, 201750, 256200, 640600] }
  };
  const RATE = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  const ord = (yr, st, x) => { const t = TOPS[yr >= 2026 ? 2026 : 2025][st]; x = Math.max(0, x); let tax = 0, lo = 0; for (let k = 0; k < 7; k++) { const hi = k < 6 ? t[k] : Infinity; if (x > lo) tax += (Math.min(x, hi) - lo) * RATE[k]; lo = hi; } return tax; };
  const taxOn = (yr, st, base, add) => ord(yr, st, base + add) - ord(yr, st, base);
  const topRate = (yr, st, x) => Math.round((ord(yr, st, x + 100) - ord(yr, st, x)) / 100 * 100);
  const appAge = (b) => (b <= 1950 ? 72 : (b <= 1959 ? 73 : 75));
  const dn = (b, sp, y) => { const age = y - b; if (age < appAge(b)) return null; if (sp !== null && sp - b >= 11) { return J[Math.min(120, age)][Math.min(110, Math.max(20, y - sp)) - 20]; } return U[Math.min(120, age) - 72]; };
  const proj = (b, sp, Y, accts, ret, wd, infl) => {
    let bals = accts.map((a) => a.bal); const rows = [], F = b + appAge(b);
    for (let y = Y; y - b <= 120; y++) {
      const age = y - b, d = dn(b, sp, y), rs = bals.map((x) => (d === null ? 0 : x / d)), rt = rs.reduce((s, v) => s + v, 0), gr = bals.map((x) => x * (1 + ret)), gt = gr.reduce((s, v) => s + v, 0);
      const take = Math.min(Math.max(rt, wd), gt), extra = Math.max(0, take - rt), ends = gr.map((g, k) => Math.max(0, g - (rs[k] + (gt > 0 ? extra * g / gt : 0)))), end = ends.reduce((s, v) => s + v, 0);
      if (d !== null || y >= F) rows.push({ year: y, age, d, rmd: rt, take, end, real: infl ? rt / Math.pow(1 + infl, y - Y) : rt });
      bals = ends; if (end <= 0.005 && y >= F) break;
    }
    return rows;
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'return {lab:g("rmLab"),big:g("rmBig"),sub:g("rmSub"),tip:g("rmTip"),hint:g("rmHint"),mlab:g("rmMLab"),mval:g("rmMVal"),body:document.getElementById("rmBody").style.display!=="none",balLab:g("rmBalLab"),' +
    'acct:rows("rmAcctT"),tax:rows("rmTaxT"),del:rows("rmDelT"),pen:rows("rmPenT"),sch:rows("rmSchT"),schHead:[].map.call(document.querySelectorAll("#rmSchT thead th"),function(c){return c.textContent.trim()}),' +
    'acctV:vis("rmAcctWrap"),taxV:vis("rmTaxWrap"),delV:vis("rmDelWrap"),penV:vis("rmPenWrap"),chartV:vis("rmChartWrap"),allV:vis("rmAllW"),allT:g("rmAll"),spV:vis("rmSpW"),' +
    'curve:(function(){var e=document.querySelector("#rmChart .rm-curve");return e?e.getAttribute("points").split(" ").length:0})(),bars:document.querySelectorAll("#rmChart2 rect.rm-bar").length,rib1:document.querySelectorAll("#rmRibbon .rm-rib1").length,rib2:document.querySelectorAll("#rmRibbon .rm-rib2").length,ribKey:g("rmRibbonKey"),' +
    'notes:{born:g("rmBornNote"),year:g("rmYearNote"),bal:g("rmBalNote"),sp:g("rmSpNote"),spb:g("rmSpBornNote"),ret:g("rmRetNote"),kind:g("rmKindNote"),b2:g("rmB2Note"),b3:g("rmB3Note"),b4:g("rmB4Note"),fs:g("rmFsNote"),inc:g("rmIncNote"),qcd:g("rmQcdNote"),took:g("rmTookNote"),wd:g("rmWdNote"),inf:g("rmInfNote"),acctKey:g("rmAcctKey"),taxKey:g("rmTaxKey"),delKey:g("rmDelKey"),penKey:g("rmPenKey"),chartKey:g("rmChartKey")}}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("rmAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const cell = (rows, label, col) => { const r = row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);
  const STN = { single: 'single', mfj: 'mfj', hoh: 'hoh' };

  const apply = async (i) => {
    await ctx.fill();
    const steps = [];
    if (i.sp) steps.push(sseg('rmSp', 'yes'));
    if (i.kind === 'plan') steps.push(sseg('rmKind', 'plan'));
    await openA();
    ['rmBorn', 'rmYear', 'rmBal', 'rmSpBorn', 'rmRet', 'rmB2', 'rmB3', 'rmB4', 'rmInc', 'rmQcd', 'rmTook', 'rmWd', 'rmInf'].forEach((k) => { if (i[k] !== undefined) steps.push(sset(k, i[k])); else if (k === 'rmYear') steps.push(sset(k, '')); });
    if (i.t2) steps.push(sset('rmT2', i.t2)); if (i.t3) steps.push(sset('rmT3', i.t3)); if (i.t4) steps.push(sset('rmT4', i.t4));
    if (i.fs) steps.push(sset('rmFs', i.fs));
    await js(steps);
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const b = Number(i.rmBorn), Y = i.rmYear !== undefined ? Number(i.rmYear) : NOW, spB = i.sp && i.rmSpBorn !== undefined ? Number(i.rmSpBorn) : null;
    const spUse = spB !== null && Y - spB >= 20 ? spB : null, spEff = spB !== null && spB - b >= 11 && Y - spB < 20 ? null : spB;
    void spUse;
    eq(o.balLab, 'Account balance on December 31, ' + (Y - 1), tag + ' balance label');
    eq(o.lab, 'Your RMD for ' + Y, tag + ' label');
    const accts = [{ slot: 1, bal: Number(i.rmBal), kind: i.kind || 'ira' }];
    [['rmB2', i.t2], ['rmB3', i.t3], ['rmB4', i.t4]].forEach((p) => { if (i[p[0]] !== undefined) accts.push({ slot: Number(p[0].slice(3)), bal: Number(i[p[0]]), kind: p[1] || 'ira' }); });
    const total = accts.reduce((s, a) => s + a.bal, 0), d = dn(b, spEff, Y), F = b + appAge(b), A = appAge(b);
    cmp++; if (!o.body) { bad(tag + ' no result body ' + o.hint + ' ' + o.sub); return; }
    if (d === null) {
      eq(o.big, 'No RMD yet', tag + ' big none'); cmp++; if (o.sub.indexOf('You reach age ' + A + ' in ' + F + '.') !== 0) bad(tag + ' sub none ' + o.sub);
      eq(o.mval, 'None yet', tag + ' mbar none'); eq(o.acctV, false, tag + ' acct hidden'); eq(o.taxV, false, tag + ' tax hidden'); eq(o.penV, false, tag + ' pen hidden'); eq(o.delV, false, tag + ' del hidden');
    } else {
      const rm = total / d; near(money(o.big), rm, tag + ' RMD'); eq(o.sub.indexOf(m2(total) + ' ÷ ' + grp(d, 1) + ' = ' + m2(rm)), 0, tag + ' sub text ' + o.sub); cmp++; if (o.sub.indexOf('(' + pf(rm / total * 100) + ' of the balance)') < 0) bad(tag + ' share ' + o.sub);
      eq(o.acctV, accts.length > 1, tag + ' acct visible');
      if (accts.length > 1) {
        accts.forEach((a, k) => near(money(cell(o.acct, 'Account ' + a.slot, 3)), a.bal / d, tag + ' acct ' + a.slot));
        near(money(cell(o.acct, 'Total RMD', 3)), rm, tag + ' acct total');
        const ira = accts.filter((a) => a.kind === 'ira'); eq(!!row(o.acct, 'All IRAs together'), ira.length > 1, tag + ' IRA total row'); if (ira.length > 1) near(money(cell(o.acct, 'All IRAs together', 3)), ira.reduce((s, a) => s + a.bal, 0) / d, tag + ' IRA total');
      }
      const iraRmd = accts.filter((a) => a.kind === 'ira').reduce((s, a) => s + a.bal / d, 0), hasInc = i.rmInc !== undefined, hasQ = i.rmQcd !== undefined;
      eq(o.taxV, hasInc || hasQ, tag + ' tax visible');
      if (hasInc || hasQ) {
        let toward = 0; if (hasQ) { const lim = Y <= 2025 ? 108000 : 111000, ap = Math.min(Number(i.rmQcd), lim); toward = Math.min(ap, iraRmd); near(money(cell(o.tax, 'Given to charity')), ap, tag + ' qcd applied'); near(money(cell(o.tax, 'Counted toward')), toward, tag + ' qcd toward'); }
        const taxable = rm - toward; near(money(cell(o.tax, 'Taxable part')), taxable, tag + ' taxable');
        if (hasInc) { const st = i.fs || 'single', tx = taxOn(Y, st, Number(i.rmInc), taxable); near(money(cell(o.tax, 'Federal tax on it')), tx, tag + ' tax'); eq(cell(o.tax, 'Rate on the last dollar'), topRate(Y, st, Number(i.rmInc) + taxable) + '%', tag + ' top rate'); near(money(cell(o.tax, 'Left after tax')), rm - tx - toward, tag + ' after tax'); }
        else eq(!!row(o.tax, 'Federal tax on it'), false, tag + ' no tax row without income');
      }
      const iraBal = accts.filter((a) => a.kind === 'ira').reduce((s, a) => s + a.bal, 0), ret = i.rmRet !== undefined ? Number(i.rmRet) / 100 : 0;
      eq(o.delV, Y === F && iraBal > 0, tag + ' delay visible');
      if (Y === F && iraBal > 0) {
        const d1 = dn(b, spEff, F), d2 = dn(b, spEff, F + 1), r1 = iraBal / d1, g = iraBal * (1 + ret), a2 = (g - r1) / d2, b2 = g / d2;
        near(money(cell(o.del, 'Taken in ' + F, 1)), r1, tag + ' del A y1'); near(money(cell(o.del, 'Taken in ' + F, 2)), 0, tag + ' del B y1');
        near(money(cell(o.del, 'Taken in ' + (F + 1), 1)), a2, tag + ' del A y2'); near(money(cell(o.del, 'Taken in ' + (F + 1), 2)), r1 + b2, tag + ' del B y2');
        if (hasInc) { const st = i.fs || 'single', inc = Number(i.rmInc), ta = taxOn(F, st, inc, r1) + taxOn(F + 1, st, inc, a2), tb = taxOn(F, st, inc, 0) + taxOn(F + 1, st, inc, r1 + b2); near(money(cell(o.del, 'Federal tax', 1)), ta, tag + ' del tax A'); near(money(cell(o.del, 'Federal tax', 2)), tb, tag + ' del tax B'); near(money(cell(o.del, 'Waiting costs', 2)), tb - ta, tag + ' del diff'); }
      }
      const hasT = i.rmTook !== undefined; eq(o.penV, hasT, tag + ' pen visible');
      if (hasT) { const sh = Math.max(0, rm - Number(i.rmTook)); near(money(cell(o.pen, 'Still to take')), sh, tag + ' shortfall'); near(money(cell(o.pen, 'Excise tax if never taken')), sh * 0.25, tag + ' 25%'); near(money(cell(o.pen, 'Excise tax if fixed')), sh * 0.10, tag + ' 10%'); }
    }
    /* schedule */
    const infl = i.rmInf !== undefined ? Number(i.rmInf) / 100 : 0, wd = i.rmWd !== undefined ? Number(i.rmWd) : 0, retv = i.rmRet !== undefined ? Number(i.rmRet) / 100 : 0;
    const pr = proj(b, spEff, Y, accts, retv, wd, infl), lim = o.allT.indexOf('age 100') >= 0 ? 120 : 100, shown = pr.filter((r) => r.age <= (o.allT === 'Show to age 100' ? 120 : 100));
    eq(o.sch.length, shown.length, tag + ' schedule rows'); eq(o.allV, pr.some((r) => r.age > 100), tag + ' all toggle visible'); void lim;
    eq(o.schHead.length, infl ? 6 : 5, tag + ' schedule columns');
    shown.forEach((r, k) => { const t = o.sch[k]; if (!t) return; eq(t.t[0], String(r.year), tag + ' year ' + k); eq(t.t[1], String(r.age), tag + ' age ' + k); eq(t.t[2], r.d === null ? '—' : grp(r.d, 1), tag + ' period ' + k); if (r.d === null && r.take === 0) eq(t.t[3], '—', tag + ' rmd dash ' + k); else near(money(t.t[3]), r.take > r.rmd ? r.take : r.rmd, tag + ' rmd ' + k + ' y' + r.year); near(money(t.t[4]), r.end, tag + ' end ' + k + ' y' + r.year, 0.0105 + r.end * 1e-9 + 0.01); if (infl) near(money(t.t[5]), r.real, tag + ' real ' + k); });
    eq(o.chartV, pr.length > 0, tag + ' chart visible'); cmp++; if (pr.length && o.rib1 !== 2) bad(tag + ' ribbon dots');
    /* every advanced field reacts */
    ['year', 'bal', 'born', 'sp', 'ret', 'kind', 'fs', 'inc', 'qcd', 'took', 'wd', 'inf'].forEach((k) => { cmp++; if (!o.notes[k]) bad(tag + ' empty note ' + k); });
  };

  /* anchors typed by hand */
  { curI = null; await ctx.fill(); await js([sset('rmBorn', '1952'), sset('rmYear', '2027'), sset('rmBal', '300000'), sset('rmRet', '5')]); const o = await read(); runs++; eq(o.big, '$12,195.12', 'anchor calculator.net RMD'); eq(o.sub.indexOf('$300,000.00 ÷ 24.6 = $12,195.12'), 0, 'anchor sub');
    eq(o.sch[0].t[4], '$302,804.88', 'anchor end 2027'); eq(o.sch[1].t[3], '$12,776.58', 'anchor RMD 2028'); eq(o.sch[o.sch.length - 1].t[0], '2052', 'anchor last row at age 100 is 2052'); await ctx.click('rmAll'); const o2 = await read(); eq(o2.sch[o2.sch.length - 1].t[0], '2072', 'anchor last year'); eq(o2.sch[o2.sch.length - 1].t[3], '$369.15', 'anchor RMD 2072'); eq(o2.sch[o2.sch.length - 1].t[4], '$406.06', 'anchor end 2072'); }
  { await ctx.fill(); await js([sset('rmBorn', '1953'), sset('rmYear', '2026'), sset('rmBal', '500000')]); const o = await read(); runs++; eq(o.big, '$18,867.92', 'anchor 500k at 73'); eq(o.tip.indexOf('At age 73 the Uniform Lifetime table (Table III) gives a distribution period of 26.5'), 0, 'tip table III'); }
  { await ctx.fill(); await js([sseg('rmSp', 'yes'), sset('rmSpBorn', '1968')]); const o = await read(); runs++; near(money(o.big), 500000 / J[73][58 - 20], 'joint table 73 / 58'); eq(o.notes.sp, 'Your spouse is more than 10 years younger, so the Joint Life table is used.', 'sp note joint'); cmp++; if (o.tip.indexOf('Joint Life and Last Survivor table (Table II)') < 0) bad('tip joint ' + o.tip); }
  { await ctx.fill(); await js([sseg('rmSp', 'yes'), sset('rmSpBorn', '1960')]); const o = await read(); runs++; near(money(o.big), 500000 / 26.5, 'spouse 7 years younger uses uniform'); eq(o.notes.sp, 'Your spouse is not more than 10 years younger, so the Uniform Lifetime table is used.', 'sp note uniform'); }
  { await ctx.fill(); await js([sseg('rmSp', 'yes'), sset('rmSpBorn', '1963')]); const o = await read(); runs++; near(money(o.big), 500000 / 26.5, 'spouse exactly 10 years younger uses uniform'); cmp++; if (o.notes.spb.indexOf('Exactly 10 years younger') !== 0) bad('exactly 10 note ' + o.notes.spb); }
  { await ctx.fill(); await js([sseg('rmSp', 'yes')]); const o = await read(); runs++; eq(o.spV, true, 'spouse field shown'); eq(o.notes.sp, 'Type your spouse’s birth year. Without it the Uniform Lifetime table is used.', 'sp note empty'); }
  { await ctx.fill(); await js([sset('rmBorn', '1959'), sset('rmYear', '2030')]); let o = await read(); runs++; eq(o.big, 'No RMD yet', '1959 in 2030'); cmp++; if (o.notes.born.indexOf('the IRS proposes 73') < 0) bad('1959 note ' + o.notes.born); await js([sset('rmYear', '2032')]); o = await read(); runs++; near(money(o.big), 500000 / 26.5, '1959 first RMD 2032 age 73'); }
  { await ctx.fill(); await js([sset('rmBorn', '1960'), sset('rmYear', '2034')]); let o = await read(); runs++; eq(o.big, 'No RMD yet', '1960 in 2034'); eq(o.sub.indexOf('You reach age 75 in 2035. Your first RMD is for 2035, due by April 1, 2036.'), 0, 'no RMD sub'); await js([sset('rmYear', '2035')]); o = await read(); runs++; near(money(o.big), 500000 / 24.6, '1960 first RMD 2035 age 75'); }
  /* hostile, prerequisites and hints */
  await ctx.fill(); await openA();
  { const hint = async (a, re, tag) => { await js(a); const o = await read(); runs++; cmp++; if (!re.test(o.hint + ' ' + o.sub + ' ' + Object.values(o.notes).join(' '))) bad(tag + ': ' + JSON.stringify([o.hint, o.sub])); return o; };
    let o = await hint([sset('rmBorn', '1899')], /between 1900 and/, 'born 1899'); cmp++; if (o.body) bad('born 1899 kept the result');
    o = await hint([sset('rmBorn', '3000')], /between 1900 and/, 'born 3000');
    o = await hint([sset('rmBorn', '19.5')], /needs a year/, 'born decimal');
    o = await hint([sset('rmBorn', 'abc')], /needs a year/, 'born junk');
    o = await hint([sset('rmBorn', '1953'), sset('rmBal', '0')], /must be more than 0/, 'balance 0'); cmp++; if (o.body) bad('balance 0 kept the result');
    o = await hint([sset('rmBal', '-5')], /cannot be negative/, 'balance negative');
    o = await hint([sset('rmBal', 'abc')], /plain number/, 'balance junk');
    await js([sset('rmBal', '500000'), sset('rmYear', '2021')]); o = await read(); runs++; cmp++; if (!/RMD year must be between 2022 and 2100/.test(o.hint) || !o.body) bad('year 2021 ' + o.hint);
    await js([sset('rmYear', '2101')]); o = await read(); runs++; cmp++; if (!/between 2022 and 2100/.test(o.hint) || !o.body) bad('year 2101 ' + o.hint); await js([sset('rmYear', '2026')]);
    o = await hint([sset('rmRet', 'zz')], /plain number/, 'junk return'); cmp++; if (!o.body) bad('junk return hid the result'); await js([sset('rmRet', '')]);
    o = await hint([sset('rmRet', '101')], /no more than 100%/, 'return 101'); cmp++; if (!o.body) bad('return 101 hid the result'); await js([sset('rmRet', '')]);
    o = await hint([sset('rmInc', 'x')], /plain number/, 'junk income'); cmp++; if (!o.body) bad('junk income hid the result'); await js([sset('rmInc', '')]);
    o = await hint([sset('rmQcd', '-1')], /cannot be negative/, 'negative gift'); await js([sset('rmQcd', '')]);
    o = await hint([sset('rmB2', '5000')], /Counted as a traditional IRA/, 'account 2'); eq(o.notes.b2, 'Counted as a traditional IRA.', 'b2 note'); await js([sset('rmB2', '')]);
    await js([sset('rmBal', '')]); o = await read(); runs++; await js([sset('rmB2', '5000')]); o = await read(); runs++; eq(o.notes.b2, 'Type the first balance above first.', 'b2 without balance'); await js([sset('rmB2', ''), sset('rmBal', '500000')]);
    await js([sset('rmBal', ''), sset('rmInc', '40000'), sset('rmQcd', '1000'), sset('rmTook', '100'), sset('rmWd', '5000'), sset('rmInf', '3')]); o = await read(); runs++;
    ['inc', 'qcd', 'took', 'wd', 'inf'].forEach((k) => eq(o.notes[k], 'Shown once the birth year and the balance are typed.', 'prerequisite note ' + k)); await js([sset('rmBal', '500000'), sset('rmInc', ''), sset('rmQcd', ''), sset('rmTook', ''), sset('rmWd', ''), sset('rmInf', '')]);
    await js([sset('rmBorn', '1953'), sseg('rmSp', 'yes'), sset('rmSpBorn', '2010')]); o = await read(); runs++; cmp++; if (!/Joint Life table starts at a spouse age of 20/.test(o.hint) || !o.body) bad('spouse too young ' + o.hint); await js([sseg('rmSp', 'no')]);
    await js([sset('rmBal', '999999999999'), sset('rmB2', '999999999999'), sset('rmB3', '999999999999'), sset('rmB4', '999999999999'), sset('rmRet', '100')]); o = await read(); runs++; cmp++; if (!/\$/.test(o.big + o.sub)) bad('huge result ' + o.big + o.sub); await js([sset('rmBal', '500000'), sset('rmB2', ''), sset('rmB3', ''), sset('rmB4', ''), sset('rmRet', '')]);
    o = await read(); runs++; cmp++; if (!o.body) bad('did not recover after hostile input');
  }
  /* QCD limit + spare + kind */
  { await ctx.fill(); await openA(); await js([sset('rmInc', '40000'), sset('rmQcd', '200000')]); const o = await read(); runs++; near(money(cell(o.tax, 'Given to charity')), 111000, 'qcd capped at 111000 in 2026'); cmp++; if (o.notes.taxKey.indexOf('above it is taxed') < 0 || o.notes.taxKey.indexOf('not taxed but it does not count') < 0) bad('qcd key ' + o.notes.taxKey); near(money(cell(o.tax, 'Taxable part')), 0, 'taxable zero'); }
  { await ctx.fill(); await openA(); await js([sseg('rmKind', 'plan'), sset('rmQcd', '5000')]); const o = await read(); runs++; near(money(cell(o.tax, 'Counted toward')), 0, 'plan gift counts zero'); cmp++; if (o.notes.taxKey.indexOf('has to come from an IRA') < 0) bad('plan gift key ' + o.notes.taxKey); }
  { await ctx.fill(); await openA(); await js([sseg('rmKind', 'plan')]); const o = await read(); runs++; eq(o.delV, false, 'no delay table for a plan only'); }
  { await ctx.fill(); await js([sset('rmYear', '2025'), sset('rmBorn', '1952')]); await openA(); await js([sset('rmQcd', '120000'), sset('rmInc', '10000')]); const o = await read(); runs++; near(money(cell(o.tax, 'Given to charity')), 108000, 'qcd capped at 108000 in 2025'); }
  /* currency: no stray dollar sign */
  { await ctx.fill(); await js([sset('rmCur', 'EUR')]); const o = await read(); runs++; cmp++; if (/\$/.test(o.big + o.sub + o.tip + o.mval + JSON.stringify(o.sch))) bad('dollar sign in euro mode ' + o.big); await js([sset('rmCur', 'USD')]); }
  /* random differential runs */
  for (let t = 0; t < 140; t++) {
    const i = {}; i.rmBorn = String(pick([1940, 1945, 1950, 1951, 1952, 1953, 1955, 1958, 1959, 1960, 1961, 1965, 1970]) + (R() < 0.3 ? Math.floor(R() * 8) - 4 : 0));
    if (R() < 0.6) i.rmYear = String(2022 + Math.floor(R() * 50));
    i.rmBal = String(pick([rnd(1000, 100000, 2), rnd(100000, 3000000, 2), 500000, 1, 12345.67]));
    if (R() < 0.35) { i.sp = true; if (R() < 0.75) i.rmSpBorn = String(Number(i.rmBorn) + pick([3, 8, 10, 11, 12, 15, 20, 30])); }
    if (R() < 0.35) i.rmRet = String(pick([0, 2, 3.5, 5, 7.5, 10]));
    if (R() < 0.3) i.kind = 'plan';
    if (R() < 0.3) { i.rmB2 = String(rnd(1000, 400000, 2)); i.t2 = pick(['ira', 'plan']); if (R() < 0.5) { i.rmB3 = String(rnd(1000, 400000, 2)); i.t3 = pick(['ira', 'plan']); } if (R() < 0.3) { i.rmB4 = String(rnd(1000, 400000, 2)); i.t4 = pick(['ira', 'plan']); } }
    if (R() < 0.4) { i.rmInc = String(pick([0, rnd(0, 300000, 0), 40000, 150000])); i.fs = pick(['single', 'mfj', 'hoh']); }
    if (R() < 0.25) i.rmQcd = String(pick([1000, 5000, 20000, 111000, 150000]));
    if (R() < 0.25) i.rmTook = String(pick([0, 1000, 10000, 1000000]));
    if (R() < 0.2) i.rmWd = String(pick([10000, 30000, 80000, 500000]));
    if (R() < 0.25) i.rmInf = String(pick([2, 3, 4.5]));
    /* make first-year cases likely so the delay table is checked */
    { const fy = Number(i.rmBorn) + (Number(i.rmBorn) <= 1950 ? 72 : (Number(i.rmBorn) <= 1959 ? 73 : 75)); if (R() < 0.2 && fy >= 2022 && fy <= 2100) i.rmYear = String(fy); }
    await checkOne(i, 'rnd' + t);
  }
  curI = null; await ctx.fill();
  return { runs, fails, cmp };
};
