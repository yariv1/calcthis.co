/* ORACLE for california-tax-bracket-calculator: INDEPENDENT re-implementation (never CalcThis.cabEngine).
   2026: tax from the printed FTB Schedule X / Y / Z (base amount + rate x excess over the bracket start, constants typed from the PDF).
   2025: tax as a sum of rate steps, step x max(0, taxable - bracket start), brackets typed from the 2025 booklet.
   Exemption credit: 2026 158 / dependent 491, 2025 153 / 475; reduced 6 x n above the AGI limit; 1% over 1,000,000. Compared with what the page DISPLAYS. */
module.exports = async function (ctx) {
  let seed = 20261226; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { if (!c) bad(m); };
  const num = (t) => { const m = String(t).replace(/[,$]/g, '').replace(/\u2212/g, '-').match(/-?\d+\.?\d*/); return m ? parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.51 : tol))) bad(tag + ' got ' + got + ' want ' + exp.toFixed(4)); };
  /* FTB 2026 schedules: [start, base, rate] */
  const SCH = {
    single: [[0, 0, 1], [11456, 114.56, 2], [27157, 428.58, 4], [42861, 1056.74, 6], [59498, 2054.96, 8], [75197, 3310.88, 9.3], [384109, 32039.70, 10.3], [460927, 39951.95, 11.3], [768213, 74675.27, 12.3]],
    joint: [[0, 0, 1], [22912, 229.12, 2], [54314, 857.16, 4], [85722, 2113.48, 6], [118996, 4109.92, 8], [150394, 6621.76, 9.3], [768218, 64079.39, 10.3], [921854, 79903.90, 11.3], [1536426, 149350.54, 12.3]],
    head: [[0, 0, 1], [22927, 229.27, 2], [54316, 857.05, 4], [70018, 1485.13, 6], [86654, 2483.29, 8], [102356, 3739.45, 9.3], [522385, 42802.15, 10.3], [626864, 53563.49, 11.3], [1044771, 100786.98, 12.3]]
  };
  /* bracket starts, 2025 booklet */
  const S25 = { single: [0, 11079, 26264, 41452, 57542, 72724, 371479, 445771, 742953], joint: [0, 22158, 52528, 82904, 115084, 145448, 742958, 891542, 1485906], head: [0, 22173, 52530, 67716, 83805, 98990, 505208, 606251, 1010417] };
  const RT = [1, 2, 4, 6, 8, 9.3, 10.3, 11.3, 12.3];
  const bracketsOf = (st, yr) => yr === '2026' ? SCH[st === 'sep' ? 'single' : st].map((x) => x[0]) : S25[st === 'sep' ? 'single' : st];
  const taxOf = (ts, st, yr) => {
    if (yr === '2026') { const t = SCH[st === 'sep' ? 'single' : st]; let k = 0; for (let j = 0; j < 9; j++) if (ts > t[j][0]) k = j; return t[k][1] + (ts - t[k][0]) * t[k][2] / 100; }
    const s = S25[st === 'sep' ? 'single' : st]; let tx = 0; for (let j = 0; j < 9; j++) tx += (RT[j] - (j ? RT[j - 1] : 0)) / 100 * Math.max(0, ts - s[j]); return tx;
  };
  const margIdx = (ts, st, yr) => { const b = bracketsOf(st, yr); let k = 0; for (let j = 0; j < 9; j++) if (ts > b[j]) k = j; return k; };
  const STD = { '2026': { single: 5900, joint: 11800, sep: 5900, head: 11800 }, '2025': { single: 5706, joint: 11412, sep: 5706, head: 11412 } };
  const LIM = { single: 252203, sep: 252203, joint: 504411, head: 378310 };
  const exp = (i) => {
    const st = i.st, yr = i.yr; let gross = null, ded = 0, ts, agi;
    if (i.kind === 'gross') { gross = i.amt; ded = (i.ded === 'item' && i.item !== undefined) ? i.item : STD[yr][st]; const pre = i.pre || 0; ts = Math.max(0, gross - pre - ded); agi = Math.max(0, gross - pre); } else { ts = i.amt; agi = ts + STD[yr][st]; }
    const bt = taxOf(ts, st, yr), mh = ts > 1e6 ? (ts - 1e6) * 0.01 : 0;
    let cr = 0;
    if (i.cr !== 'no') { const ex = agi - LIM[st], n = ex > 0 ? Math.ceil(ex / (st === 'sep' ? 1250 : 2500)) : 0, red = 6 * n, pe = yr === '2026' ? 158 : 153, de = yr === '2026' ? 491 : 475; cr = Math.min(bt, (st === 'joint' ? 2 : 1) * Math.max(0, pe - red) + (i.dep || 0) * Math.max(0, de - red)); }
    const total = bt - cr + mh, base = i.kind === 'gross' ? gross : ts, k = margIdx(ts, st, yr);
    return { gross, ded, ts, bt, mh, cr, total, base, eff: base > 0 ? total / base * 100 : 0, marg: RT[k] + (ts > 1e6 ? 1 : 0), k, keep: base - total };
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("cabLab"),big:g("cabBig"),sub:g("cabSub"),tip:g("cabTip"),hint:g("cabHint"),body:vis("cabBody"),mval:g("cabMVal"),br:rows("cabBrT"),num:rows("cabNumT"),more:rows("cabMoreT"),stat:rows("cabStatT"),year:rows("cabYearT"),how:document.querySelectorAll("#cabHow li").length,fill:document.querySelectorAll("#cabLadder .cab-fill").length,here:document.querySelectorAll("#cabLadder .cab-here").length,svg:document.querySelectorAll("#cabLadder svg").length,copy:g("cabCopyTxt"),yearKey:g("cabYearKey"),moreKey:g("cabMoreKey")};' +
    '["cabPre","cabKind","cabAmt","cabStatus","cabYear","cabDed","cabItem","cabCr","cabDep"].forEach(function(i){o[i+"Note"]=g(i+"Note")});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("cabAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const apply = async (i) => {
    const a = [set('cabAmt', ''), set('cabItem', ''), set('cabDep', ''), set('cabPre', ''), seg('cabKind', i.kind), seg('cabYear', i.yr), seg('cabDed', i.ded || 'std'), seg('cabCr', i.cr || 'yes'), set('cabStatus', i.st)];
    if (i.amt !== undefined) a.push(set('cabAmt', i.amt)); if (i.item !== undefined) a.push(set('cabItem', i.item)); if (i.dep !== undefined) a.push(set('cabDep', i.dep)); if (i.pre !== undefined) a.push(set('cabPre', i.pre));
    await ctx.eval(a.join(';') + ';1');
  };
  const STN = { single: 'Single', joint: 'Married filing jointly', sep: 'Married filing separately', head: 'Head of household' };
  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++; const x = exp(i);
    if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    near(num(o.big), x.total, tag + ' big'); ok(/^\$/.test(o.big), tag + ' big has $ ' + o.big);
    ok(o.mval === o.big, tag + ' sticky bar ' + o.mval + ' vs ' + o.big);
    ok(o.lab === 'California income tax, ' + i.yr, tag + ' label ' + o.lab);
    const em = o.sub.match(/Effective rate ([\d.,]+)%/), mm = o.sub.match(/marginal rate ([\d.,]+)%/);
    ok(!!em && !!mm, tag + ' sub ' + o.sub); if (em) near(num(em[1]), x.eff, tag + ' effective', 0.02); if (mm) near(num(mm[1]), x.marg, tag + ' marginal', 0.02);
    /* bracket table: 9 rows, tax per row, optional 1% row, total row */
    const b = bracketsOf(i.st, i.yr), extra = x.mh > 0 ? 1 : 0;
    ok(o.br.length === 9 + extra + 1, tag + ' bracket rows ' + o.br.length);
    for (let j = 0; j < 9 && o.br.length >= 10; j++) {
      const lo = b[j], hi = j < 8 ? b[j + 1] : Infinity, inb = Math.max(0, Math.min(x.ts, hi) - lo);
      ok(o.br[j][1] === RT[j] + '%', tag + ' rate col ' + j + ' ' + o.br[j][1]); near(num(o.br[j][2]), inb, tag + ' in-bracket ' + j); near(num(o.br[j][3]), inb * RT[j] / 100, tag + ' tax ' + j, 0.02);
    }
    const tot = o.br[o.br.length - 1]; if (tot) near(num(tot[3]), x.bt + x.mh, tag + ' bracket total', 0.02);
    if (extra) { near(num(o.br[9][3]), x.mh, tag + ' mental health row', 0.02); }
    /* numbers table by label */
    const N = {}; o.num.forEach((r) => { N[r[0]] = r[1]; });
    near(num(N['Taxable income']), x.ts, tag + ' taxable'); near(num(N['Tax from brackets']), x.bt, tag + ' bracket tax'); near(num(N['California income tax']), x.total, tag + ' total row');
    if (i.cr !== 'no') { near(num(N['Exemption credits']), -x.cr, tag + ' credit'); } else ok(N['Exemption credits'] === undefined, tag + ' credit row shown when left out');
    ok((N['Mental health services tax (1% over $1,000,000)'] !== undefined) === (x.mh > 0), tag + ' mh row');
    if (i.kind === 'gross') { near(num(N['Income']), x.gross, tag + ' income'); if (i.pre > 0) near(num(N['Pre-tax savings']), -i.pre, tag + ' pre-tax row'); else ok(N['Pre-tax savings'] === undefined, tag + ' pre-tax row without savings'); near(num(N[i.ded === 'item' && i.item !== undefined ? 'Itemized deductions' : 'Standard deduction']), -x.ded, tag + ' deduction'); near(num(N['Left after California tax, a year']), x.keep, tag + ' keep'); near(num(N['Left after California tax, a month']), x.keep / 12, tag + ' keep month'); }
    else near(num(N['Taxable income left after tax']), x.keep, tag + ' keep taxable');
    near(num(N['Effective rate']), x.eff, tag + ' eff row', 0.02); near(num(N['Marginal rate']), x.marg, tag + ' marg row', 0.02);
    /* extra income */
    [1000, 5000, 10000, 25000, 50000].forEach((e, n) => {
      const y = exp(Object.assign({}, i, { amt: i.amt + e })), xt = y.total - x.total, row = o.more[n];
      ok(!!row && row[0] === '+$' + e.toLocaleString('en-US'), tag + ' more label ' + (row && row[0])); if (row) { near(num(row[1]), xt, tag + ' more tax ' + e); near(num(row[2]), e - xt, tag + ' more keep ' + e); near(num(row[3]), xt / e * 100, tag + ' more rate ' + e, 0.02); }
    });
    /* statuses */
    ['single', 'joint', 'sep', 'head'].forEach((s, n) => {
      const y = exp(Object.assign({}, i, { st: s })), row = o.stat[n];
      ok(!!row && row[0] === STN[s] + (s === i.st ? ' (yours)' : ''), tag + ' status label ' + (row && row[0])); if (row) { near(num(row[1]), y.ts, tag + ' status ts ' + s); near(num(row[2]), y.total, tag + ' status tax ' + s); near(num(row[3]), y.eff, tag + ' status eff ' + s, 0.02); near(num(row[4]), y.marg, tag + ' status marg ' + s, 0.02); }
    });
    /* years */
    ['2026', '2025'].forEach((yv, n) => { const y = exp(Object.assign({}, i, { yr: yv })), row = o.year[n]; ok(!!row && row[0] === yv, tag + ' year label'); if (row) { near(num(row[1]), y.ts, tag + ' year ts ' + yv); near(num(row[2]), y.total, tag + ' year tax ' + yv); near(num(row[3]), y.eff, tag + ' year eff ' + yv, 0.02); } });
    { const d = exp(Object.assign({}, i, { yr: '2026' })).total - exp(Object.assign({}, i, { yr: '2025' })).total; near(num(o.yearKey.match(/taxed \$([\d,]+)/)[1]), Math.abs(d), tag + ' year diff'); }
    /* ladder: one marked bracket, one filled column per bracket that holds income */
    ok(o.svg === 1 && o.here === 1, tag + ' ladder svg/here ' + o.svg + '/' + o.here);
    ok(o.fill === b.filter((lo, j) => x.ts > lo).length, tag + ' filled columns ' + o.fill);
    ok(o.tip.indexOf(x.marg % 1 ? String(x.marg) : String(x.marg)) >= 0 || x.k === 8, tag + ' tip ' + o.tip);
    ok(o.how >= 2, tag + ' how steps ' + o.how);
    ok(/California/.test(o.copy), tag + ' copy text');
    /* every field says something */
    ok(o.cabAmtNote.length > 5, tag + ' amount note empty'); ok(o.cabStatusNote.indexOf(STN[i.st]) === 0, tag + ' status note ' + o.cabStatusNote); ok(o.cabYearNote.indexOf(i.yr) === 0, tag + ' year note'); ok(o.cabKindNote.length > 5, tag + ' kind note');
  };

  await ctx.fill(); await openA();
  /* anchors from the FTB schedule / worked by hand */
  await apply({ kind: 'taxable', yr: '2026', st: 'single', amt: 100000, cr: 'no' }); { const o = await read(); near(num(o.big), 3310.88 + (100000 - 75197) * 0.093, 'anchor 100k taxable single', 0.51); }
  await apply({ kind: 'taxable', yr: '2026', st: 'joint', amt: 200000, cr: 'no' }); { const o = await read(); near(num(o.big), 6621.76 + (200000 - 150394) * 0.093, 'anchor 200k taxable joint', 0.51); }
  await apply({ kind: 'taxable', yr: '2026', st: 'single', amt: 1200000, cr: 'no' }); { const o = await read(); near(num(o.big), 74675.27 + (1200000 - 768213) * 0.123 + 2000, 'anchor 1.2M taxable single', 0.51); }
  await apply({ kind: 'taxable', yr: '2026', st: 'head', amt: 50000, cr: 'no' }); { const o = await read(); near(num(o.big), 229.27 + (50000 - 22927) * 0.02, 'anchor 50k head', 0.51); }

  for (let k = 0; k < 200; k++) {
    const kind = pick(['gross', 'gross', 'taxable']), st = pick(['single', 'joint', 'sep', 'head']), yr = pick(['2026', '2026', '2025']);
    const amt = pick([0, 1, 5000, 11456, 11457, 22912, 30000, 59498, 75197, 85000, 120000, 150394, 250000, 384109, 500000, 768213, 1000000, 1000001, 1200000, 2500000, 9999999999]) + (R() < 0.5 ? Math.floor(R() * 5000) : 0);
    const i = { kind, st, yr, amt: Math.min(amt, 9999999999) };
    if (R() < 0.35) i.ded = 'item'; if (R() < 0.4) i.item = pick([0, 2000, 6000, 14000, 40000, 300000]); if (R() < 0.3) i.cr = 'no'; if (R() < 0.4) i.dep = pick([0, 1, 2, 4, 20]); if (R() < 0.3) i.pre = pick([0, 3000, 6000, 23500, 900000]);
    await check(i, 'run#' + k);
  }
  /* big credit phase-out cases (limit is on income, step 2,500 / 1,250) */
  for (const i of [{ kind: 'gross', st: 'single', yr: '2026', amt: 260000, dep: 2 }, { kind: 'gross', st: 'single', yr: '2026', amt: 300000, dep: 1 }, { kind: 'gross', st: 'sep', yr: '2025', amt: 256000 }, { kind: 'gross', st: 'joint', yr: '2026', amt: 520000, dep: 3 }, { kind: 'gross', st: 'head', yr: '2025', amt: 390000, dep: 1 }]) await check(i, 'phaseout');
  /* cases that must explain themselves */
  for (const i of [{ kind: 'gross', st: 'single', yr: '2026' }, { kind: 'gross', st: 'single', yr: '2026', amt: 'abc' }, { kind: 'gross', st: 'single', yr: '2026', amt: '-5' }, { kind: 'taxable', st: 'joint', yr: '2025', amt: '99999999999' }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '\u2014', 'hostile result shown'); ok(/Type|Fix|Finish/i.test(o.sub) || /plain number|negative|no more/.test(o.hint), 'hostile no explanation: ' + o.sub + ' ' + o.hint);
  }
  /* optional-field mistakes keep the result and say why */
  for (const [p, re] of [[{ item: 'xyz' }, /plain number/], [{ dep: '2.5' }, /whole number/], [{ dep: '50' }, /no more than/], [{ pre: 'abc' }, /plain number/], [{ item: '-4' }, /negative/]]) {
    const i = Object.assign({ kind: 'gross', st: 'single', yr: '2026', amt: 85000 }, p); cur = i; await apply(i); const o = await read(); runs++; ok(o.body, 'optional error hid the result'); ok(re.test(o.hint), 'optional hint ' + o.hint);
  }
  /* prerequisites and unused fields say so */
  { const i = { kind: 'taxable', st: 'single', yr: '2026', amt: 90000, pre: '6000' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Not used/.test(o.cabPreNote), 'pre-tax note when taxable ' + o.cabPreNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, pre: '6000' }; cur = i; await apply(i); const o = await read(); runs++; ok(/6,000/.test(o.cabPreNote), 'pre-tax note ' + o.cabPreNote); }
  { const i = { kind: 'taxable', st: 'single', yr: '2026', amt: 90000, item: '14000' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Not used/.test(o.cabItemNote), 'itemized note when taxable ' + o.cabItemNote); ok(/Not used/.test(o.cabDedNote), 'deduction note when taxable ' + o.cabDedNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, item: '14000', ded: 'std' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Not used while Standard/.test(o.cabItemNote), 'itemized note when standard ' + o.cabItemNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, ded: 'item' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Type your itemized/.test(o.cabDedNote), 'itemized empty note ' + o.cabDedNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, ded: 'item', item: '3000' }; cur = i; await apply(i); const o = await read(); runs++; ok(/higher than this/.test(o.cabItemNote), 'itemized lower note ' + o.cabItemNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, cr: 'no', dep: '2' }; cur = i; await apply(i); const o = await read(); runs++; ok(/Not used/.test(o.cabDepNote), 'dependents note when credits out ' + o.cabDepNote); }
  { const i = { kind: 'gross', st: 'single', yr: '2026', amt: 90000, dep: '2' }; cur = i; await apply(i); const o = await read(); runs++; ok(/2 .*491/.test(o.cabDepNote), 'dependents note ' + o.cabDepNote); }
  cur = null; await ctx.fill();
  return { runs, fails };
};
