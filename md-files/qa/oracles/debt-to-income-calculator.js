/* ORACLE for debt-to-income-calculator: an INDEPENDENT re-implementation (never CalcThis.dtEngine). Typed from the definitions:
   gross monthly income G = (salary + pension + investment + other income + nontaxable x (1 + gross-up%)) x (1/12 if the income toggle is "year");
   housing H = (rent or mortgage + property tax + HOA + insurance) x (1/12 if the debt toggle is "year"); other debts O = (cards + student + car + other loans) x the same factor; new payment N likewise;
   a home you plan to buy: loan payment on (price - down) + PMI (loan above 80% of the price: pmi% x loan / 12, 0.5% when empty) + price x tax% / 12 + insurance / 12 + HOA; it replaces H (toggle yes) or is added to it (no);
   back-end ratio = (H + O + N) / G, front-end = H / G; a limit with a housing part (FHA 31%) also tests H against it; room = limit x G - total (FHA: min with 31% x G - H); income needed for target t = total x 12 / (t / 100).
   Anchor typed by hand (CFPB example): 6,000 a month income, 1,500 + 100 + 400 = 2,000 of debts -> 33.33% back-end, 25% front-end, room at 36% = 160, at 45% = 700, at 50% = 1,000, FHA = min(580, 360) = 360, VA = 460. */
module.exports = async function (ctx) {
  let seed = 20261231; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.5001 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-|\+)?\$([\d.]+)/); return m ? (m[1] === '−' || m[1] === '-' ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/([\d.]+)%/); return m ? parseFloat(m[1]) : NaN; };
  const loc = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  const mw = (x) => '$' + loc(Math.round(x), 0);
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'var N=["IP","DP","Sal","Rent","Card","Stu","Auto","Oth","New","Pen","Inv","Oi","NT","GU","Tax","Hoa","Ins","HP","HD","HR","HT","HX","HI","HH","HM","Rep","Tgt"],notes={};N.forEach(function(k){notes[k]=g("dt"+k+"Note")});' +
    'return {lab:g("dtLab"),big:g("dtBig"),sub:g("dtSub"),tip:g("dtTip"),hint:g("dtHint"),mlab:g("dtMLab"),mval:g("dtMVal"),body:document.getElementById("dtBody").style.display!=="none",' +
    'lim:rows("dtLimT"),limKey:g("dtLimKey"),lad:rows("dtLadT"),bud:rows("dtBudT"),budV:vis("dtBudWrap"),budKey:g("dtBudKey"),ladV:vis("dtLadWrap"),ladKey:g("dtLadKey"),need:rows("dtNeedT"),plan:rows("dtPlanT"),planV:vis("dtPlanWrap"),planKey:g("dtPlanKey"),home:rows("dtHomeT"),homeV:vis("dtHomeWrap"),num:rows("dtNumT"),' +
    'segs:[].map.call(document.querySelectorAll("#dtBar .dt-seg"),function(r){return {k:r.getAttribute("data-k"),w:parseFloat(r.getAttribute("width"))}}),lims:document.querySelectorAll("#dtBar .dt-lim").length,barKey:g("dtBarKey"),notes:notes}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("dtAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const exact = (rows, label) => rows.find((r) => r.t[0] === label);
  const cell = (rows, label, col) => { const r = exact(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const num = (v, d) => (v === undefined ? d : Number(v));

  const LIMS = [{ k: 'c36', f: null, b: 36, txt: 'Conventional, standard: 36%' }, { k: 'c45', f: null, b: 45, txt: 'Conventional, strong credit and savings: 45%' }, { k: 'du50', f: null, b: 50, txt: 'Conventional, automated approval: 50%' }, { k: 'fha', f: 31, b: 43, txt: 'FHA: 43% total, 31% housing' }, { k: 'va', f: null, b: 41, txt: 'VA: 41%' }];
  function model(i) {
    const kI = (i.ip || 'year') === 'year' ? 1 / 12 : 1, kD = (i.dp || 'month') === 'year' ? 1 / 12 : 1, rep = i.rep || 'yes';
    const G = (num(i.sal, 0) + num(i.pen, 0) + num(i.inv, 0) + num(i.oi, 0)) * kI + num(i.nt, 0) * kI * (1 + num(i.gu, 0) / 100);
    const H0 = (num(i.rent, 0) + num(i.tax, 0) + num(i.hoa, 0) + num(i.ins, 0)) * kD, O0 = (num(i.card, 0) + num(i.stu, 0) + num(i.auto, 0) + num(i.oth, 0)) * kD, N = num(i.new, 0) * kD;
    let home = null;
    if (i.hp !== undefined && i.hd !== undefined && i.hr !== undefined && i.ht !== undefined) {
      const price = Number(i.hp), D = Math.min(price * Number(i.hd) / 100, price), base = price - D, r = Number(i.hr) / 1200, n = Math.round(Number(i.ht) * 12);
      const pi = base <= 0 ? 0 : (r === 0 ? base / n : base * r / (1 - Math.pow(1 + r, -n)));
      const mi = base > 0.8 * price + 1e-9 ? num(i.hm, 0.5) / 100 * base / 12 : 0, tax = price * num(i.hx, 0) / 100 / 12, ins = num(i.hi, 0) / 12, hoa = num(i.hh, 0);
      home = { price, D, base, pi, mi, tax, ins, hoa, total: pi + mi + tax + ins + hoa };
    }
    const H1 = home ? (rep === 'yes' ? home.total : H0 + home.total) : H0, O1 = O0 + N, plan = !!(home || i.new !== undefined);
    return { kI, kD, G, H0, O0, N, home, H1, O1, T0: H0 + O0, T1: H1 + O1, plan, rep };
  }
  const check = (L, G, H, T) => { const back = T / G * 100, front = H / G * 100; const okB = back <= L.b + 1e-9, okF = L.f === null || front <= L.f + 1e-9; let room = L.b / 100 * G - T; if (L.f !== null) room = Math.min(room, L.f / 100 * G - H); return { ok: okB && okF, okB, okF, room }; };
  const FIELD = { sal: 'dtSal', pen: 'dtPen', inv: 'dtInv', oi: 'dtOi', nt: 'dtNT', gu: 'dtGU', rent: 'dtRent', card: 'dtCard', stu: 'dtStu', auto: 'dtAuto', oth: 'dtOth', new: 'dtNew', tax: 'dtTax', hoa: 'dtHoa', ins: 'dtIns', hp: 'dtHP', hd: 'dtHD', hr: 'dtHR', ht: 'dtHT', hx: 'dtHX', hi: 'dtHI', hh: 'dtHH', hm: 'dtHM', tgt: 'dtTgt' };

  const apply = async (i) => {
    await ctx.click('dtClear');
    const a = [sseg('dtIP', i.ip || 'year'), sseg('dtDP', i.dp || 'month'), sseg('dtRep', i.rep || 'yes')];
    Object.keys(FIELD).forEach((k) => { if (i[k] !== undefined) a.push(sset(FIELD[k], i[k])); });
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; if (i.adv) await openA(); await apply(i); const o = await read(); runs++;
    const M = model(i), G = M.G, plan = M.plan, T = plan ? M.T1 : M.T0, Hh = plan ? M.H1 : M.H0, back = T / G * 100, front = Hh > 0 ? Hh / G * 100 : null;
    const homeOn = !!M.home;
    /* every visible field says something (QA 19) */
    ['IP', 'DP', 'Sal', 'Rent', 'Card', 'Stu', 'Auto', 'Oth', 'New'].concat(i.adv ? ['Pen', 'Inv', 'Oi', 'NT', 'GU', 'Tax', 'Hoa', 'Ins', 'HP', 'HD', 'HR', 'HT', 'HX', 'HI', 'HH', 'HM', 'Rep', 'Tgt'] : []).forEach((k) => { cmp++; if (!o.notes[k]) bad(tag + ' field note missing: ' + k); });
    if (i.adv) {
      if (i.gu !== undefined && i.nt === undefined) { cmp++; if (!/Type the nontaxable income first/.test(o.notes.GU)) bad(tag + ' gross-up without income note: ' + o.notes.GU); }
      ['hd', 'hr', 'ht', 'hx', 'hi', 'hh', 'hm'].forEach((k) => { if (i[k] !== undefined && i.hp === undefined) { cmp++; if (!(i.hd !== undefined && i.hr !== undefined && i.ht !== undefined ? /home price your budget fits/ : /Type the price of the home first/).test(o.notes['H' + k.slice(1).toUpperCase()])) bad(tag + ' ' + k + ' without a price note: ' + o.notes['H' + k.slice(1).toUpperCase()]); } });
    }
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    const LAB = plan ? 'Your ratio with your plan' : 'Your debt-to-income ratio', MLAB = plan ? 'Ratio with your plan' : 'Your debt-to-income ratio';
    eq(o.lab, LAB, tag + ' label'); eq(o.mlab, MLAB, tag + ' sticky label'); near(pct(o.big), Math.round(back * 100) / 100, tag + ' headline', 0.0051); eq(o.mval, o.big, tag + ' sticky value');
    const verdict = back <= 36 + 1e-9 ? 'At or under 36%, the figure most lenders like to see.' : (back <= 45 + 1e-9 ? 'Above 36%: lenders allow it only with strong credit and savings, up to 45%.' : (back <= 50 + 1e-9 ? 'Above 45%: only automated approvals reach, at up to 50%.' : 'Above 50%: more than half of your income goes to debts.'));
    eq(o.sub, T > 0 ? mw(T) + ' of debts a month on ' + mw(G) + ' a month before tax. ' + verdict : 'No debts typed: type your housing payment and loans to see the ratio. ' + verdict, tag + ' sub');
    const ok = [], no = []; LIMS.forEach((L) => { (check(L, G, Hh, T).ok ? ok : no).push(L.b + '%' + (L.k === 'fha' ? ' FHA' : (L.k === 'va' ? ' VA' : ''))); });
    eq(o.tip, T <= 0 ? 'With no debts typed your ratio is 0%: type the payments you make to see where you stand.' : 'Your total debt share is ' + ps(back) + (front !== null ? ' and housing alone is ' + ps(front) : '') + '. ' + (ok.length ? 'You are within ' + ok.join(', ') : 'You are over every limit shown') + (no.length && ok.length ? ' and over ' + no.join(', ') : '') + '.', tag + ' tip');
    /* limits */
    const lims = LIMS.slice(); if (i.tgt !== undefined) lims.push({ k: 'tgt', f: null, b: Number(i.tgt), txt: 'Your target: ' + ps(Number(i.tgt)) });
    eq(o.lim.length, lims.length, tag + ' limit rows');
    lims.forEach((L, ix) => {
      const r = o.lim[ix], c = check(L, G, Hh, T); if (!r) return;
      eq(r.t[0], L.txt, tag + ' limit name ' + ix); eq(r.t[1], c.ok ? 'Within' : (c.okB && !c.okF ? 'Housing over ' + L.f + '%' : 'Over'), tag + ' limit result ' + L.k);
      if (c.room >= 0) { near(money(r.t[2]), c.room, tag + ' room ' + L.k); eq(/ more$/.test(r.t[2]), true, tag + ' room wording ' + L.k); } else { near(money(r.t[2]), -c.room, tag + ' over ' + L.k); eq(/^Over by /.test(r.t[2]), true, tag + ' over wording ' + L.k); }
    });
    /* bar */
    const items = [['house', Hh], ['card', num(i.card, 0) * M.kD], ['stu', num(i.stu, 0) * M.kD], ['auto', num(i.auto, 0) * M.kD], ['oth', num(i.oth, 0) * M.kD], ['new', M.N]];
    let acc = 0; const wants = [];
    items.forEach((p) => { const w0 = p[1] / G * 100; if (w0 > 0) { const w = Math.max(0, Math.min(w0, 100 - acc)); if (w > 0) { wants.push([p[0], w]); acc += w; } } });
    const left = Math.max(0, 100 - T / G * 100); { const w = Math.max(0, Math.min(left, 100 - acc)); if (w > 0) wants.push(['left', w]); }
    eq(o.segs.length, wants.length, tag + ' bar segments'); wants.forEach((w, ix) => { const sg = o.segs[ix]; if (sg) { eq(sg.k, w[0], tag + ' bar order'); near(sg.w, w[1] / 100 * 328, tag + ' bar width ' + w[0], 0.2); } });
    eq(o.lims, 3, tag + ' bar marks'); cmp++; if (o.barKey.indexOf('36%, 43% (FHA) and 50%') < 0) bad(tag + ' bar key');
    /* ladder */
    const ladItems = [['Credit cards', num(i.card, 0) * M.kD], ['Student loans', num(i.stu, 0) * M.kD], ['Car loans', num(i.auto, 0) * M.kD], ['Other loans', num(i.oth, 0) * M.kD], ['New payment', M.N]].map((x, ix) => ({ n: x[0], v: x[1], ix })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v || a.ix - b.ix);
    eq(o.ladV, ladItems.length > 0, tag + ' ladder shown');
    if (ladItems.length) {
      eq(o.lad.length, ladItems.length, tag + ' ladder rows'); let run = T;
      ladItems.forEach((x, ix) => { run -= x.v; const r = o.lad[ix]; if (!r) return; eq(r.t[0], x.n, tag + ' ladder name ' + ix); near(money(r.t[1]), x.v, tag + ' ladder payment', 0.0051); near(pct(r.t[2]), Math.round((T - x.v) / G * 10000) / 100, tag + ' ladder alone', 0.0051); near(pct(r.t[3]), Math.round(run / G * 10000) / 100, tag + ' ladder cum', 0.0051); });
      let want = []; [36, 43, 50].forEach((tt) => { if (back <= tt + 1e-9) return; let n = -1, rr = T; for (let ix = 0; ix < ladItems.length; ix++) { rr -= ladItems[ix].v; if (rr / G * 100 <= tt + 1e-9) { n = ix + 1; break; } } want.push(n < 0 ? 'Paying off every debt in the table is not enough to reach ' + tt + '%' : 'Paying off the largest ' + (n === 1 ? 'payment' : n + ' payments') + ' takes you to ' + tt + '% or under.'); });
      if (want.length) want.forEach((w) => { cmp++; if (o.ladKey.indexOf(w) < 0) bad(tag + ' ladder key lacks [' + w + '] in ' + o.ladKey); }); else { cmp++; if (o.ladKey.indexOf('You are already at or under 36%.') < 0) bad(tag + ' ladder key lacks the already-under sentence'); }
    }
    /* income needed */
    const tg = [36, 43, 50]; if (i.tgt !== undefined && tg.indexOf(Number(i.tgt)) < 0) tg.push(Number(i.tgt)); tg.sort((a, b) => a - b); eq(o.need.length, tg.length, tag + ' need rows');
    tg.forEach((t, ix) => { const r = o.need[ix]; if (!r) return; eq(r.t[0], ps(t), tag + ' need label'); if (T <= 0) { eq(r.t[1], '—', tag + ' need dash'); eq(r.t[2], 'No debts', tag + ' need nodebts'); } else { const nd = T * 12 / (t / 100); near(money(r.t[1]), nd, tag + ' need ' + t); if (nd <= G * 12 + 1e-9) eq(r.t[2], 'You are there', tag + ' need there'); else near(money(r.t[2]), nd - G * 12, tag + ' need more ' + t); } });
    /* plan */
    eq(o.planV, plan, tag + ' plan shown');
    if (plan) {
      const f0 = M.H0 > 0 ? ps(M.H0 / G * 100) : '—', f1 = M.H1 > 0 ? ps(M.H1 / G * 100) : '—';
      eq(o.plan.length, 6, tag + ' plan rows');
      [['Housing payment a month', M.H0, M.H1], ['Other debts a month', M.O0, M.O1], ['All debts a month', M.T0, M.T1]].forEach((p) => { const r = exact(o.plan, p[0]); if (!r) { bad(tag + ' plan row ' + p[0]); return; } near(money(r.t[1]), p[1], tag + ' plan now ' + p[0], 0.0051); near(money(r.t[2]), p[2], tag + ' plan with ' + p[0], 0.0051); });
      eq(cell(o.plan, 'Housing share (front-end)', 1), f0, tag + ' plan front now'); eq(cell(o.plan, 'Housing share (front-end)', 2), f1, tag + ' plan front with');
      near(pct(cell(o.plan, 'Total debt share (back-end)', 1)), Math.round(M.T0 / G * 10000) / 100, tag + ' plan back now', 0.0051); near(pct(cell(o.plan, 'Total debt share (back-end)', 2)), Math.round(M.T1 / G * 10000) / 100, tag + ' plan back with', 0.0051);
      near(money(cell(o.plan, 'Left over each month before tax', 1)), Math.max(0, G - M.T0), tag + ' plan left now', 0.0051); near(money(cell(o.plan, 'Left over each month before tax', 2)), Math.max(0, G - M.T1), tag + ' plan left with', 0.0051);
    }
    eq(o.homeV, homeOn, tag + ' home shown');
    if (homeOn) {
      const h = M.home;
      near(money(cell(o.home, 'Home price')), h.price, tag + ' home price'); near(money(cell(o.home, 'Down payment')), h.D, tag + ' home down'); near(money(cell(o.home, 'Loan amount')), h.base, tag + ' home loan');
      near(money(cell(o.home, 'Principal and interest')), h.pi, tag + ' home P&I', 0.0051);
      [['Property tax', h.tax], ['Home insurance', h.ins], ['HOA', h.hoa], ['PMI', h.mi]].forEach((p) => { const r = exact(o.home, p[0]); cmp++; if ((p[1] > 0) !== !!r) bad(tag + ' home row presence ' + p[0]); else if (r) near(money(r.t[1]), p[1], tag + ' home ' + p[0], 0.0051); });
      near(money(cell(o.home, 'Monthly payment of the new home')), h.total, tag + ' home total', 0.0101);
    }
    /* home price the budget fits (home fields typed without a price) */
    const priceOn = i.hp === undefined && i.hd !== undefined && i.hr !== undefined && i.ht !== undefined;
    eq(o.budV, priceOn, tag + ' budget shown');
    if (priceOn) {
      const hf = 0.28 * G, hb = 0.36 * G - M.O1, hu = Math.min(hf, hb);
      const tot = (P) => { const D = Math.min(P * Number(i.hd) / 100, P), base = P - D, r = Number(i.hr) / 1200, n = Math.round(Number(i.ht) * 12); const pi = base <= 0 ? 0 : (r === 0 ? base / n : base * r / (1 - Math.pow(1 + r, -n))); const mi = base > 0.8 * P + 1e-9 ? num(i.hm, 0.5) / 100 * base / 12 : 0; return pi + mi + P * num(i.hx, 0) / 100 / 12 + num(i.hi, 0) / 12 + num(i.hh, 0); };
      let best = null; if (hu > 0 && tot(0) <= hu) { let lo = 0, hi = 1000; while (tot(hi) <= hu && hi < 1e13) { lo = hi; hi *= 2; } for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (tot(mid) <= hu) lo = mid; else hi = mid; } best = Math.floor(lo); while (tot(best + 1) <= hu + 1e-9) best++; if (best < 1) best = null; }
      near(money(cell(o.bud, 'Housing budget at 28% of income')), hf, tag + ' bud 28', 0.0051); near(money(cell(o.bud, 'Housing budget at 36% of income after other debts')), Math.max(0, hb), tag + ' bud 36', 0.0051); near(money(cell(o.bud, 'Housing budget used')), Math.max(0, hu), tag + ' bud used', 0.0051);
      if (best === null) { eq(cell(o.bud, 'Home price that fits'), 'Nothing fits', tag + ' bud nothing'); } else { near(money(cell(o.bud, 'Home price that fits')), best, tag + ' bud price', 0.5001); near(money(cell(o.bud, 'Monthly payment at that price')), tot(best), tag + ' bud payment', 0.0101); }
    }
    /* numbers */
    near(money(cell(o.num, 'Income a month before tax')), G, tag + ' income month', 0.0051); near(money(cell(o.num, 'Income a year before tax')), G * 12, tag + ' income year');
    near(money(cell(o.num, 'Housing payments a month')), Hh, tag + ' housing row', 0.0051); near(money(cell(o.num, 'Other debts a month')), T - Hh, tag + ' other row', 0.0051); near(money(cell(o.num, 'All debts a month')), T, tag + ' all row', 0.0051);
    eq(cell(o.num, 'Housing share of income (front-end)'), front === null ? '—' : ps(front), tag + ' front row'); near(pct(cell(o.num, 'Total debt share of income (back-end)')), Math.round(back * 100) / 100, tag + ' back row', 0.0051);
    near(money(cell(o.num, 'Left over each month before tax')), Math.max(0, G - T), tag + ' left row', 0.0051);
  };

  /* ----- anchors typed by hand ----- */
  await checkOne({ ip: 'month', sal: '6000', rent: '1500', auto: '100', oth: '400' }, 'anchor1');
  { const o = await read(); eq(o.big, '33.33%', 'anchor1 headline'); eq(cell(o.num, 'Housing share of income (front-end)'), '25%', 'anchor1 front'); eq(o.lim[0].t[2], '$160 more', 'anchor1 room 36'); eq(o.lim[1].t[2], '$700 more', 'anchor1 room 45'); eq(o.lim[2].t[2], '$1,000 more', 'anchor1 room 50'); eq(o.lim[3].t[2], '$360 more', 'anchor1 room FHA'); eq(o.lim[4].t[2], '$460 more', 'anchor1 room VA'); eq(o.need[0].t[1], '$66,667', 'anchor1 need 36'); }
  await checkOne({ ip: 'month', sal: '6000', rent: '1500', auto: '100', oth: '400', new: '350' }, 'anchor2');
  { const o = await read(); eq(o.big, '39.17%', 'anchor2 headline'); eq(o.lim[0].t[1], 'Over', 'anchor2 36 over'); eq(o.lim[0].t[2], 'Over by $190', 'anchor2 over 36'); eq(o.lim[1].t[2], '$350 more', 'anchor2 room 45'); }
  await checkOne({ ip: 'month', sal: '6000', adv: true, hp: '350000', hd: '20', hr: '6.5', ht: '30', hx: '1', hi: '1500', auto: '100', oth: '400' }, 'anchor3');
  { const o = await read(); near(money(cell(o.home, 'Principal and interest')), 1769.79, 'anchor3 P&I', 0.0051); near(money(cell(o.home, 'Monthly payment of the new home')), 1769.79 + 291.67 + 125, 'anchor3 total', 0.0101); }

  /* ----- random runs ----- */
  const N = 280;
  for (let k = 0; k < N; k++) {
    const ip = pick(['year', 'year', 'month']), dp = pick(['month', 'month', 'year']), i = { ip, dp };
    const inc = pick([rnd(30000, 300000, 0), rnd(40000, 120000, 0), 72000, 250000]);
    i.sal = String(ip === 'year' ? inc : Math.round(inc / 12));
    if (R() < 0.8) i.rent = String(pick([0, 900, rnd(400, 3500, 0)]) * (dp === 'year' ? 12 : 1));
    const dm = (v) => String(v * (dp === 'year' ? 12 : 1));
    if (R() < 0.6) i.card = dm(pick([0, 80, rnd(20, 600, 0)])); if (R() < 0.5) i.stu = dm(pick([0, 250, rnd(50, 900, 0)])); if (R() < 0.6) i.auto = dm(pick([0, 350, rnd(100, 900, 0)])); if (R() < 0.4) i.oth = dm(pick([0, 200, rnd(50, 1500, 0)]));
    if (R() < 0.4) i.new = dm(pick([0, 350, rnd(100, 1800, 0)]));
    if (R() < 0.55) {
      i.adv = true; const iy = (v) => String(ip === 'year' ? v * 12 : v);
      if (R() < 0.4) i.pen = iy(rnd(200, 2500, 0)); if (R() < 0.4) i.inv = iy(rnd(100, 1500, 0)); if (R() < 0.3) i.oi = iy(rnd(100, 900, 0)); if (R() < 0.35) i.nt = iy(rnd(100, 1500, 0)); if (R() < 0.3) i.gu = String(pick([0, 25, rnd(5, 40, 1)]));
      if (R() < 0.35) i.tax = dm(rnd(50, 600, 0)); if (R() < 0.3) i.hoa = dm(rnd(20, 400, 0)); if (R() < 0.3) i.ins = dm(rnd(40, 250, 0));
      if (R() < 0.5) { i.hp = String(pick([150000, 350000, rnd(80000, 900000, 0)])); i.hd = String(pick([0, 3.5, 5, 10, 20, rnd(0, 50, 1)])); i.hr = String(pick([0, 3, 6.5, rnd(1, 12, 2)])); i.ht = String(pick([10, 15, 30, 7.5])); if (R() < 0.6) i.hx = String(pick([0, 1, rnd(0.2, 3, 2)])); if (R() < 0.6) i.hi = String(pick([0, 1500, rnd(300, 3500, 0)])); if (R() < 0.3) i.hh = String(rnd(20, 500, 0)); if (R() < 0.4) i.hm = String(pick([0, 0.5, 1.1])); i.rep = pick(['yes', 'no']); }
      else if (R() < 0.15) { i.hd = '20'; i.hx = '1'; }
      if (R() < 0.4) i.tgt = String(pick([36, 30, 43, rnd(10, 60, 1)]));
    }
    await checkOne(i, 'r' + k);
  }
  /* ----- explicit cases ----- */
  curI = null;
  await checkOne({ sal: '50000' }, 'no-debts');
  { const o = await read(); eq(o.big, '0%', 'no-debts headline'); eq(o.ladV, false, 'no-debts ladder hidden'); eq(o.need[0].t[1], '—', 'no-debts need dash'); }
  await checkOne({ sal: '30000', rent: '2000', card: '800', stu: '600', auto: '900', oth: '700' }, 'over-income');
  { const o = await read(); cmp++; if (parseFloat(o.big) <= 100) bad('over-income headline ' + o.big); near(money(cell(o.num, 'Left over each month before tax')), 0, 'over-income left'); }
  await checkOne({ sal: '72000', rent: '1500', card: '200', auto: '400', adv: true, tgt: '36' }, 'target-is-36');
  { const o = await read(); eq(o.need.length, 3, 'target 36 no extra row'); eq(o.lim.length, 6, 'target adds a limit row'); }
  await checkOne({ sal: '72000', rent: '1500', adv: true, nt: '500', gu: '25', ip: 'month' }, 'grossup');
  await checkOne({ sal: '90000', rent: '1500', card: '200', adv: true, hd: '10', hr: '6.5', ht: '30', hx: '1', hi: '1500', hm: '0.8' }, 'budget-price');
  await checkOne({ sal: '30000', card: '800', adv: true, hd: '20', hr: '6.5', ht: '30' }, 'budget-nothing');
  await checkOne({ sal: '90000', adv: true, hd: '20', hr: '0', ht: '15', new: '300' }, 'budget-zero-rate-new');
  await checkOne({ sal: '72000', rent: '1500', adv: true, hp: '400000', hd: '20', hr: '6.5', ht: '30' }, 'home-only-required');
  return { runs, fails, compared: cmp };
};
