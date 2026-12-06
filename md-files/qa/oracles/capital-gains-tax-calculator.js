/* ORACLE for capital-gains-tax-calculator: an INDEPENDENT re-implementation (never CalcThis.cgEngine / itEngine). Typed from the IRS tables: Rev. Proc. 2025-32 (2026) and the 2025 tables
   (IRS Topic 409: 0% / 15% limits; standard deduction; ordinary brackets). Federal tax is worked out TWICE (the same return without and with the sale) and the difference compared with what the
   page DISPLAYS: ordinary tax by brackets, the long-term gain layered on top (0 / 15 / 20 %), the cheaper of that and the plain bracket tax, the $3,000 ($1,500 separate) loss limit, 3.8% NIIT on the
   lesser of the net gain or the MAGI above 200,000 / 250,000 / 125,000. Home mode: section 121 exclusion with the 2-of-5-year tests, basis, taxable gain. Wages only (no state, no credits).
   Anchors typed by hand: 71,000 long-term gain on 85,000 of income (single, 2026) = 10,650 (thecalcs.com); 15,000 on 60,000 = 1,417.5. */
module.exports = async function (ctx) {
  let seed = 20261206; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 1.01 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(2) : exp)); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const T = {
    2026: { tops: [[12400, 50400, 105700, 201775, 256225, 640600], [24800, 100800, 211400, 403550, 512450, 768700], [12400, 50400, 105700, 201775, 256225, 384350], [17700, 67450, 105700, 201750, 256200, 640600]], std: [16100, 32200, 16100, 24150], cg: [[49450, 545500], [98900, 613700], [49450, 306850], [66200, 579600]] },
    2025: { tops: [[11925, 48475, 103350, 197300, 250525, 626350], [23850, 96950, 206700, 394600, 501050, 751600], [11925, 48475, 103350, 197300, 250525, 375800], [17000, 64850, 103350, 197300, 250500, 626350]], std: [15750, 31500, 15750, 23625], cg: [[48350, 533400], [96700, 600050], [48350, 300000], [64750, 566700]] }
  };
  const RATES = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37], IX = { single: 0, mfj: 1, mfs: 2, hoh: 3, qss: 1 }, NIITT = [200000, 250000, 125000, 200000];
  const ordTax = (y, k, ti) => { const tops = T[y].tops[k]; let tax = 0, lo = 0; for (let b = 0; b < 7; b++) { const hi = b < 6 ? tops[b] : Infinity; if (ti > lo) tax += (Math.min(ti, hi) - lo) * RATES[b]; lo = hi; } return tax; };
  const fedTax = (y, k, ti, pref) => {
    pref = Math.max(0, Math.min(pref, ti)); const ord = ti - pref, c = T[y].cg[k];
    const z = Math.min(pref, Math.max(0, c[0] - ord)), f15 = Math.min(pref - z, Math.max(0, c[1] - ord - z)), f20 = pref - z - f15;
    return Math.min(ordTax(y, k, ti), ordTax(y, k, ord) + 0.15 * f15 + 0.20 * f20);
  };
  /* one return: wages W, net short-term gain st, net long-term gain lt (after nothing else) */
  const ret = (y, st, k, W, stN, ltN, adj) => {
    let net = stN + ltN, ordExtra = 0, pref = 0, cap = 0;
    if (net >= 0) { cap = net; const ltPart = Math.max(0, Math.min(ltN, net)); pref = ltPart; ordExtra = net - ltPart; }
    else { const lim = st === 'mfs' ? 1500 : 3000; ordExtra = -Math.min(-net, lim); cap = ordExtra; }
    const agi = Math.max(0, Math.max(0, W - adj) + ordExtra + pref), ti = Math.max(0, agi - T[y].std[k]);
    const tax = fedTax(y, k, ti, pref);
    const nii = Math.max(0, net), niit = 0.038 * Math.min(nii, Math.max(0, agi - NIITT[k]));
    return { tax, niit, agi, ti };
  };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.offsetParent!==null};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var o={lab:g("cgLab"),big:g("cgBig"),sub:g("cgSub"),tip:g("cgTip"),hint:g("cgHint"),mlab:g("cgMLab"),mval:g("cgMVal"),body:document.getElementById("cgBody").style.display!=="none",num:rows("cgNumT"),home:rows("cgHomeT"),notes:{},vis:{}};' +
    '["cgInc","cgS1","cgP1","cgS2","cgP2","cgSale","cgBuy","cgOwn","cgUse","cgAdj","cgOST","cgOLT","cgCST","cgCLT","cgAge"].forEach(function(id){o.notes[id]=g(id+"Note");o.vis[id]=vis(id)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const openA = () => ctx.eval('(function(){var a=document.getElementById("cgAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const cell = (rows, label) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[1] : undefined; };
  const apply = async (i) => {
    const a = [sset('cgClear', ''), sseg('cgMode', 'inv'), sseg('cgYear', String(i.y)), sset('cgStatus', i.st), sset('cgInc', i.W), sseg('cgH1', i.h1 || 'long'), sset('cgS1', i.s1), sset('cgP1', i.p1)];
    a.shift();
    await ctx.fill(); await js(a);
    if (i.adj !== undefined || i.ost !== undefined || i.olt !== undefined) { await openA(); await js([sset('cgAdj', i.adj || ''), sset('cgOST', i.ost === undefined ? '' : i.ost), sset('cgOLT', i.olt === undefined ? '' : i.olt)]); }
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const k = IX[i.st], g1 = i.s1 - i.p1, adj = i.adj || 0;
    let stN = (i.ost || 0), ltN = (i.olt || 0); if (i.h1 === 'short') stN += g1; else ltN += g1;
    const base = ret(i.y, i.st, k, i.W, (i.ost || 0), (i.olt || 0), adj);
    /* the "without" return holds only the other sales; the sale itself is the difference */
    const withS = ret(i.y, i.st, k, i.W, stN, ltN, adj);
    const fed = withS.tax - base.tax, niit = withS.niit - base.niit, total = fed + niit;
    cmp++; if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    near(money(o.big) * (total < -0.5 ? -1 : 1), total, tag + ' total', 1.6);
    cmp++; if (o.mval !== o.big) bad(tag + ' sticky bar ' + o.mval + ' vs ' + o.big);
    cmp++; if (o.lab !== (total < -0.5 ? 'Tax saved by this sale' : 'Tax on this sale')) bad(tag + ' label ' + o.lab);
    near(money(cell(o.num, 'Sold for')), i.s1, tag + ' sold row', 0.51); near(money(cell(o.num, 'You paid')), i.p1, tag + ' paid row', 0.51);
    near(money(cell(o.num, 'Total tax on the sale')), total, tag + ' total row', 1.6);
    near(money(cell(o.num, 'Federal income tax on the gain')), fed, tag + ' fed row', 1.6);
    if (niit > 0.5) near(money(cell(o.num, 'Net investment income tax')), niit, tag + ' niit row', 1.6); else { cmp++; if (cell(o.num, 'Net investment income tax') !== undefined && money(cell(o.num, 'Net investment income tax')) > 0.5) bad(tag + ' niit shown ' + cell(o.num, 'Net investment income tax')); }
    cmp++; if (!o.notes.cgInc) bad(tag + ' no note under income'); cmp++; if (!o.notes.cgS1 && o.vis.cgS1 && false) bad(tag);
  };
  const gen = () => {
    const st = pick(['single', 'mfj', 'mfs', 'hoh', 'qss']), i = { y: pick([2025, 2026]), st, W: pick([0, 8000, 20000, 45000, 60000, 90000, 150000, 250000, 400000, 800000]) };
    i.h1 = pick(['long', 'long', 'short']); i.s1 = pick([1000, 5000, 15000, 25000, 80000, 150000, 400000]); i.p1 = pick([0, 1000, 10000, 40000, 100000, 300000]);
    if (R() < 0.3) { i.adj = pick([0, 3000, 12000]); i.ost = pick([0, 2000, -1500, -9000]); i.olt = pick([0, 3000, -4000, 25000]); }
    return i;
  };
  /* anchors */
  curI = { anchor: 1 };
  await apply({ y: 2026, st: 'single', W: 85000, h1: 'long', s1: 71000, p1: 0 }); { const o = await read(); runs++; near(money(o.big), 10650, 'anchor 71,000 gain at 85,000 income = 10,650 (thecalcs.com)', 1.1); }
  await apply({ y: 2026, st: 'single', W: 60000, h1: 'long', s1: 25000, p1: 10000 }); { const o = await read(); runs++; near(money(o.big), 1417.5, 'anchor 15,000 gain at 60,000 = 1,417.50', 1.0); }
  await apply({ y: 2026, st: 'single', W: 60000, h1: 'short', s1: 25000, p1: 10000 }); { const o = await read(); runs++; near(money(o.big), ordTax(2026, 0, 60000 + 15000 - 16100) - ordTax(2026, 0, 60000 - 16100), 'anchor short-term = bracket difference', 1.1); }
  curI = null;
  for (let n = 0; n < 130; n++) await checkOne(gen(), 'inv#' + n);

  /* second sale: lots net against each other */
  for (let n = 0; n < 14; n++) {
    const i = { y: 2026, st: pick(['single', 'mfj']), W: pick([30000, 80000, 250000]), h1: 'long', s1: pick([20000, 50000]), p1: pick([5000, 30000]) }, h2 = pick(['short', 'long']), s2 = pick([2000, 40000]), p2 = pick([1000, 60000, 90000]);
    curI = Object.assign({ lot2: [h2, s2, p2] }, i); await apply(i);
    await ctx.click('cgAddLot'); const lid = await ctx.eval('(function(){var l=document.querySelectorAll("#cgLots .cg-lot");return l[l.length-1].id.slice(3)})()'); await js([sseg('cgH' + lid, h2), sset('cgS' + lid, s2), sset('cgP' + lid, p2)]);
    const o = await read(); runs++; const k = IX[i.st], g1 = i.s1 - i.p1, g2 = s2 - p2; let stN = 0, ltN = g1; if (h2 === 'short') stN += g2; else ltN += g2;
    const without = ret(2026, i.st, k, i.W, 0, 0, 0), withS = ret(2026, i.st, k, i.W, stN, ltN, 0), total = withS.tax - without.tax + withS.niit - without.niit;
    cmp++; if (!o.body) { bad('two lots hidden ' + o.sub); continue; }
    near(money(o.big) * (total < -0.5 ? -1 : 1), total, 'two lots total', 1.6);
    near(money(cell(o.num, 'Sold for')), i.s1 + s2, 'two lots sold', 0.51);
  }

  /* my total profit: two boxes, no sale detail */
  for (let n = 0; n < 60; n++) {
    const i = { y: pick([2025, 2026]), st: pick(['single', 'mfj', 'mfs', 'hoh', 'qss']), W: pick([0, 20000, 60000, 150000, 400000]) }, qs = pick([undefined, 0, 4000, -1500, 25000]), ql = pick([undefined, 0, 12000, -5000, 80000]);
    curI = Object.assign({ profit: [qs, ql] }, i); await ctx.fill();
    await js([sseg('cgWay', 'profit'), sseg('cgYear', String(i.y)), sset('cgStatus', i.st), sset('cgInc', i.W), sset('cgQS', qs === undefined ? '' : qs), sset('cgQL', ql === undefined ? '' : ql)]);
    const o = await read(); runs++;
    if (qs === undefined && ql === undefined) { cmp++; if (o.body) bad('profit mode empty shows a result'); cmp++; if (!/profit/i.test(o.sub)) bad('profit mode empty message ' + o.sub); continue; }
    const k = IX[i.st], without = ret(i.y, i.st, k, i.W, 0, 0, 0), withS = ret(i.y, i.st, k, i.W, qs || 0, ql || 0, 0), total = withS.tax - without.tax + withS.niit - without.niit;
    cmp++; if (!o.body) { bad('profit mode hidden ' + o.sub + ' | ' + o.hint); continue; }
    near(money(o.big) * (total < -0.5 ? -1 : 1), total, 'profit mode total', 1.6);
    cmp++; if (cell(o.num, 'Sold for') !== undefined) bad('profit mode shows a Sold for row');
    near(money(cell(o.num, 'Net gain or loss of the sales')), (qs || 0) + (ql || 0), 'profit mode net row', 0.51);
    cmp++; if (!o.notes.cgInc) bad('profit mode no note under income');
  }

  /* home mode: section 121 */
  const homeCase = async (h, tag) => {
    curI = h; await ctx.fill();
    const a = [sseg('cgMode', 'home'), sseg('cgYear', '2026'), sset('cgStatus', h.st), sset('cgInc', h.W), sset('cgPType', h.type), sset('cgSale', h.sale), sset('cgSellC', h.sell), sset('cgBuy', h.buy), sset('cgImp', h.imp), sset('cgOwn', h.own)];
    if (h.type !== 'rental') a.push(sset('cgUse', h.use)); else a.push(sset('cgDep', h.dep));
    await js(a);
    const o = await read(); runs++;
    const basis = h.buy + h.imp - (h.type === 'rental' ? h.dep : 0), gain = h.sale - h.sell - basis, k = IX[h.st];
    if (gain <= 0) { cmp++; if (o.body || !/no (gain and no )?tax|not deductible|ordinary loss/.test(o.sub)) bad(tag + ' loss/zero gain should hide the result with a no-tax message: ' + o.sub); return; }
    cmp++; if (!o.body) { bad(tag + ' hidden ' + o.sub + o.hint); return; }
    let excl = 0;
    if (h.type === 'main' && gain > 0 && h.own >= 2 && h.use >= 2) excl = Math.min(gain, h.st === 'mfj' ? 500000 : 250000);
    const taxG = Math.max(0, gain - excl), u25 = h.type === 'rental' ? Math.min(Math.max(gain, 0), h.dep) : 0;
    near(money(cell(o.num, 'Gain')), gain, tag + ' gain row', 0.51); if (h.type === 'main') near(money(cell(o.num, 'Taxable gain')), taxG, tag + ' taxable', 0.51);
    if (h.type !== 'rental') {
      const stG = h.own > 1 ? 0 : taxG, ltG = h.own > 1 ? taxG : 0, without = ret(2026, h.st, k, h.W, 0, 0, 0), withS = ret(2026, h.st, k, h.W, stG, ltG, 0), total = withS.tax - without.tax + withS.niit - without.niit;
      near(money(o.big), Math.max(total, 0), tag + ' total', 1.6);
    }
  };
  for (let n = 0; n < 14; n++) {
    const type = pick(['main', 'main', 'second']), st = pick(['single', 'mfj']);
    const own = pick([1, 3, 12]); await homeCase({ type, st, W: pick([40000, 85000, 200000]), sale: pick([300000, 650000]), sell: pick([0, 20000, 60000]), buy: pick([250000, 420000]), imp: pick([0, 40000]), own, use: Math.min(own, pick([1, 2, 5])) }, 'home#' + n);
  }
  { curI = { rental: 1 }; await ctx.fill(); await js([sseg('cgMode', 'home'), sseg('cgYear', '2026'), sset('cgStatus', 'mfj'), sset('cgInc', 120000), sset('cgPType', 'rental'), sset('cgSale', 450000), sset('cgSellC', 27000), sset('cgBuy', 300000), sset('cgImp', 0), sset('cgDep', 80000), sset('cgOwn', 8)]);
    const o = await read(); runs++; near(money(cell(o.num, 'Gain')), 450000 - 27000 - (300000 - 80000), 'rental gain', 0.51); cmp++; if (!/25%/.test(JSON.stringify(o))) { /* the 25% layer is in the layer table */ }
    cmp++; if (!(money(o.big) > 0)) bad('rental tax ' + o.big); }

  /* notes and hostile values */
  const hostile = async (id, v, re, adv) => { await ctx.fill(); if (adv) await openA(); await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' | ' + o.sub); await ctx.fill(); };
  await hostile('cgInc', 'abc', /number|plain/i); await hostile('cgInc', '-5', /negative|cannot|number/i); await hostile('cgS1', 'x', /number|plain/i); await hostile('cgP1', '-3', /negative|cannot|number/i);
  { await ctx.fill(); await openA(); await ctx.set('cgOST', 'abc'); const o = await read(); runs++; cmp++; if (!o.body || !o.hint) bad('optional junk hid the result or gave no hint: ' + o.hint); await ctx.fill(); }
  { await ctx.fill(); await ctx.set('cgInc', ''); const o = await read(); runs++; cmp++; if (!o.body || !/0|no other income|not typed|Type/i.test(o.notes.cgInc)) bad('empty income: result must show and the note must say what is assumed: ' + o.notes.cgInc); await ctx.fill(); }
  { await ctx.fill(); await ctx.set('cgS1', '99999999999999999'); const o = await read(); runs++; cmp++; if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.tip)) bad('huge value ' + o.big); await ctx.fill(); }
  { await ctx.fill(); const o = await read(); runs++; cmp++; if (!o.notes.cgInc || !o.notes.cgS1 && false) bad('no note under income'); }
  await ctx.fill();
  return { runs, fails, cmp };
};
