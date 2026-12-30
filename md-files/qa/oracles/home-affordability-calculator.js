/* ORACLE for home-affordability-calculator: an INDEPENDENT re-implementation (never CalcThis.afEngine). Typed from the definitions:
   gross monthly income G = yearly / 12; comfortable housing budget H = min(28% G, 36% G - debts); lender limit H = min(front% G, back% G - debts) (conventional 45% / automated 50% back-end only, FHA 31 / 43, VA 41 back-end only, or typed ratios);
   monthly(P) = loan payment on (P - down) + PMI (conventional, loan above 80% of the price: pmi% x loan / 12) or FHA premium (mip% x loan / 12) + P x tax% / 12 + insurance / 12 + HOA;
   price = largest whole price with monthly(P) <= H. With a percentage down payment monthly() is LINEAR in P (every term scales with P), so P = floor((H - insurance/12 - HOA) / slope): a closed form typed here and
   used for every percentage run; a dollar down payment is checked as monthly(P) <= H < monthly(P + 1). A cash limit lowers the price to cash / (down% + closing%) or (cash - down$) / closing%.
   Anchors typed by hand: 100,000 a year, 500 debts, 20% down, 6.5% over 30 years, 1% tax, 1,500 insurance -> housing budget 2,333.33 (28% of 8,333.33 = 2,333.33 is smaller than 36% - 500 = 2,500). */
module.exports = async function (ctx) {
  let seed = 20261230; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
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
    'var N=["Mode","Inc","Debt","Bud","Down","Rate","Term","Tax","Ins","Hoa","Rule","Front","Back","Close","Pmi","Mip","Oth","Take","Cash"],notes={};N.forEach(function(k){notes[k]=g("af"+k+"Note")});' +
    'var pl=function(sel){var e=document.querySelector(sel);return e?e.getAttribute("points").split(" ").length:0};' +
    'return {lab:g("afLab"),big:g("afBig"),sub:g("afSub"),tip:g("afTip"),hint:g("afHint"),mlab:g("afMLab"),mval:g("afMVal"),body:document.getElementById("afBody").style.display!=="none",' +
    'ans:rows("afAnsT"),ansKey:g("afAnsKey"),num:rows("afNumT"),rate:rows("afRateT"),sal:rows("afSalT"),salV:vis("afSalWrap"),barV:vis("afBarWrap"),chartV:vis("afChartWrap"),' +
    'curve:pl("#afChart .af-curve"),dots:document.querySelectorAll("#afChart .af-dot").length,refs:document.querySelectorAll("#afChart .af-ref").length,' +
    'segs:[].map.call(document.querySelectorAll("#afBar .af-seg"),function(r){return {k:r.getAttribute("data-k"),w:parseFloat(r.getAttribute("width"))}}),lims:document.querySelectorAll("#afBar .af-lim").length,barKey:g("afBarKey"),' +
    'downUnit:g("afDownUnit"),ownV:vis("afOwnW"),notes:notes}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("afAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const exact = (rows, label) => rows.find((r) => r.t[0] === label);
  const cell = (rows, label, col) => { const r = exact(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };

  /* ----- independent model ----- */
  const RULE = { conv45: { f: null, b: 45, type: 'conv', txt: '45% of income' }, du50: { f: null, b: 50, type: 'conv', txt: '50% of income' }, fha: { f: 31, b: 43, type: 'fha', txt: '31% housing, 43% total' }, va: { f: null, b: 41, type: 'va', txt: '41% of income' }, own: { f: null, b: null, type: 'conv', txt: 'your ratios' } };
  const num = (v, d) => (v === undefined ? d : Number(v));
  function mk(i) {
    const rule = i.rule || 'conv45', RL = RULE[rule], du = i.du || 'pct';
    return { rule, RL, type: RL.type, du, dv: Number(i.down), r: Number(i.rate) / 1200, n: Math.round(Number(i.term) * 12), tax: num(i.tax, 0), ins: num(i.ins, 0), hoa: num(i.hoa, 0), pmi: num(i.pmi, 0.5), mip: num(i.mip, 0), close: num(i.close, 0) };
  }
  function monthly(P, M) {
    const D = Math.min(M.du === 'usd' ? M.dv : P * M.dv / 100, P), base = P - D;
    const pi = base <= 0 ? 0 : (M.r === 0 ? base / M.n : base * M.r / (1 - Math.pow(1 + M.r, -M.n)));
    const pmiOn = M.type === 'conv' && base > 0.8 * P + 1e-9, mi = pmiOn ? M.pmi / 100 * base / 12 : (M.type === 'fha' && M.mip > 0 ? M.mip / 100 * base / 12 : 0);
    return { D, base, pi, pmiOn, mi, tax: P * M.tax / 100 / 12, hom: M.ins / 12, hoa: M.hoa, total: pi + mi + P * M.tax / 100 / 12 + M.ins / 12 + M.hoa };
  }
  /* percentage down: linear closed form; dollar down: verified by the two-sided check */
  function price(H, M) {
    if (!(H > 0)) return null;
    if (M.du === 'pct') {
      const d = M.dv / 100, k = M.r === 0 ? 1 / M.n : M.r / (1 - Math.pow(1 + M.r, -M.n));
      const slope = (1 - d) * k + M.tax / 1200 + (M.type === 'conv' && (1 - d) > 0.8 + 1e-12 ? M.pmi / 1200 * (1 - d) : (M.type === 'fha' ? M.mip / 1200 * (1 - d) : 0));
      const P = Math.floor((H - M.ins / 12 - M.hoa) / slope + 1e-7); return P < 1 ? null : P;
    }
    let lo = 0, hi = 1000; if (monthly(0, M).total > H) return null;
    while (monthly(hi, M).total <= H) { lo = hi; hi *= 2; }
    for (let k = 0; k < 120; k++) { const mid = (lo + hi) / 2; if (monthly(mid, M).total <= H) lo = mid; else hi = mid; }
    const P = Math.floor(lo); return P < 1 ? null : P;
  }
  function twoSided(P, H, M, tag) { cmp += 2; if (monthly(P, M).total > H + 1e-7) bad(tag + ' payment above budget at the page price ' + P); if (monthly(P + 1, M).total <= H - 1e-7 && M.du !== 'pct') bad(tag + ' a larger price still fits ' + (P + 1)); }
  function cashCap(i, M) {
    if (i.cash === undefined) return { none: true };
    const cash = Number(i.cash), c = M.close / 100;
    if (M.du === 'usd') { if (cash < M.dv) return { err: true }; return { P: c > 0 ? Math.floor((cash - M.dv) / c) : Infinity }; }
    const d = M.dv / 100 + c; return { P: d > 0 ? Math.floor(cash / d) : Infinity };
  }
  function scenarios(i) {
    const M = mk(i), out = { M, S: [], cashErr: false }, inc = i.inc === undefined ? undefined : Number(i.inc), G = inc === undefined ? 0 : inc / 12, debts = num(i.debt, 0);
    const cc = cashCap(i, M); let cashP; if (cc.err) out.cashErr = true; else if (!cc.none) cashP = cc.P; out.cashP = cashP; out.G = G; out.debts = debts; out.inc = inc;
    const add = (key, name, H, bind) => {
      let P = price(H, M), b = bind, zero = false;
      if (P === null) { P = 0; zero = true; b = 'none'; } else if (cashP !== undefined && cashP < P) { P = cashP; b = 'cash'; if (P < 1) { P = 0; zero = true; } }
      out.S.push({ key, name, H, P, bind: b, zero, m: monthly(P, M), cash: monthly(P, M).D + P * M.close / 100 });
    };
    const minH = (f, b) => { const Hf = f === null ? Infinity : f / 100 * G, Hb = b === null ? Infinity : b / 100 * G - debts; return { H: Math.min(Hf, Hb), bind: Hf <= Hb ? 'front' : 'back' }; };
    if (inc !== undefined) {
      const c = minH(28, 36); out.comfH = c.H; add('comf', 'Comfortable: 28% and 36%', c.H, c.bind);
      const lf = M.rule === 'own' ? (i.front === undefined ? null : Number(i.front)) : M.RL.f, lb = M.rule === 'own' ? (i.back === undefined ? null : Number(i.back)) : M.RL.b; out.lf = lf; out.lb = lb;
      if (lf !== null || lb !== null) { const l = minH(lf, lb); add('lend', 'Lender limit: ' + M.RL.txt, l.H, l.bind); }
    }
    if (i.bud !== undefined) add('bud', 'Your monthly budget', Number(i.bud), 'budget');
    return out;
  }
  const BN = { front: 'the housing ratio', back: 'the total debt ratio', cash: 'your cash', budget: 'your monthly payment', none: 'nothing fits' };

  const apply = async (i) => {
    await ctx.click('afClear');
    const a = [sseg('afMode', i.mode || 'inc'), sseg('afDU', i.du || 'pct'), sset('afRule', i.rule || 'conv45')];
    ['inc', 'debt', 'bud', 'down', 'rate', 'term', 'tax', 'ins', 'hoa', 'close', 'pmi', 'mip', 'front', 'back', 'oth', 'take', 'cash'].forEach((k) => { if (i[k] !== undefined) a.push(sset('af' + k[0].toUpperCase() + k.slice(1), i[k])); });
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; if (i.adv) await openA(); await apply(i); const o = await read(); runs++;
    const mode = i.mode || 'inc', sc = scenarios(i), M = sc.M, G = sc.G, debts = sc.debts, LAB = 'Home price you can afford';
    eq(o.ownV, !!i.adv && M.rule === 'own', tag + ' own-ratio fields shown'); eq(o.downUnit, (i.du || 'pct') === 'pct' ? '%' : '$', tag + ' down unit');
    /* every visible field says something (QA 19) */
    ['Mode', 'Inc', 'Debt', 'Bud', 'Down', 'Rate', 'Term', 'Tax', 'Ins', 'Hoa'].concat(i.adv ? ['Rule', 'Close', 'Pmi', 'Mip', 'Oth', 'Take', 'Cash'] : []).concat(i.adv && M.rule === 'own' ? ['Front', 'Back'] : []).forEach((k) => { cmp++; if (!o.notes[k]) bad(tag + ' field note missing: ' + k); });
    const head = sc.S.find((s) => s.key === (mode === 'inc' ? 'comf' : 'bud'));
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    if (head.zero) {
      const why = head.bind === 'cash' ? 'Your cash does not cover the down payment and the closing costs of even a $1 home.' : (mode === 'inc' ? (debts >= 0.36 * G ? 'Your debts of ' + mw(debts) + ' a month already use up ' + ps(debts / G * 100) + ' of your income, so the 28/36 rule leaves nothing for housing.' : 'The 28/36 rule leaves no room for a payment after your debts, insurance and HOA.') : 'HOA and insurance alone use up the whole monthly payment.');
      eq(o.big, '$0', tag + ' zero headline'); eq(o.sub, why, tag + ' zero sub'); eq(o.tip, why, tag + ' zero tip'); near(money(cell(o.num, 'Home price')), 0, tag + ' zero price row');
      return;
    }
    eq(o.lab, LAB, tag + ' label'); near(money(o.big), head.P, tag + ' headline'); eq(o.mlab, LAB, tag + ' sticky label');
    if (head.bind !== 'cash') twoSided(head.P, head.H, M, tag);
    /* three answers */
    eq(o.ans.length, sc.S.length, tag + ' answer rows');
    sc.S.forEach((s, ix) => {
      const r = o.ans[ix]; if (!r) return;
      eq(r.t[0], s.name, tag + ' answer name ' + ix); eq(r.c === 'prv-sum', s === head, tag + ' answer mark ' + ix);
      near(money(r.t[1]), s.P, tag + ' answer price ' + s.key); near(money(r.t[2]), s.m.total, tag + ' answer payment ' + s.key, 0.0101);
      if (G > 0) near(pct(r.t[3]), Math.round((s.m.total + debts) / G * 10000) / 100, tag + ' answer total share ' + s.key, 0.0051); else eq(r.t[3], '—', tag + ' answer share dash');
      near(money(r.t[4]), s.cash, tag + ' answer cash ' + s.key);
      cmp++; if (s.bind && o.ansKey.indexOf(s.name.split(':')[0] + ': ' + BN[s.bind]) < 0) bad(tag + ' binding limit not named: ' + s.key + ' ' + s.bind);
    });
    /* numbers */
    const m = head.m;
    near(money(cell(o.num, 'Home price')), head.P, tag + ' price row'); near(money(cell(o.num, 'Down payment')), m.D, tag + ' down row'); near(pct(cell(o.num, 'Down payment')), Math.round(m.D / head.P * 10000) / 100, tag + ' down pct', 0.0051);
    const clo = exact(o.num, 'Closing costs'); cmp++; if ((M.close > 0) !== !!clo) bad(tag + ' closing row presence'); else if (clo) near(money(clo.t[1]), head.P * M.close / 100, tag + ' closing');
    near(money(cell(o.num, 'Cash needed at closing')), head.cash, tag + ' cash row'); near(money(cell(o.num, 'Loan amount')), m.base, tag + ' loan row');
    near(money(cell(o.num, 'Principal and interest a month')), m.pi, tag + ' P&I', 0.0051);
    [['Property tax a month', m.tax], ['Home insurance a month', m.hom], ['HOA a month', m.hoa]].forEach((p) => { const r = exact(o.num, p[0]); cmp++; if ((p[1] > 0) !== !!r) bad(tag + ' row presence ' + p[0]); else if (r) near(money(r.t[1]), p[1], tag + ' ' + p[0], 0.0051); });
    const miRow = exact(o.num, 'PMI a month') || exact(o.num, 'FHA premium a month'); cmp++; if ((m.mi > 0) !== !!miRow) bad(tag + ' insurance row presence ' + m.mi); else if (miRow) { near(money(miRow.t[1]), m.mi, tag + ' insurance', 0.0051); eq(miRow.t[0], m.pmiOn ? 'PMI a month' : 'FHA premium a month', tag + ' insurance label'); }
    near(money(cell(o.num, 'Monthly housing payment')), m.total, tag + ' housing total', 0.0101);
    if (G > 0) {
      near(pct(cell(o.num, 'Housing share of income')), Math.round(m.total / G * 10000) / 100, tag + ' front share', 0.0051); near(pct(cell(o.num, 'Total debt share of income')), Math.round((m.total + debts) / G * 10000) / 100, tag + ' back share', 0.0051);
      const dr = exact(o.num, 'Other debts a month'); cmp++; if ((debts > 0) !== !!dr) bad(tag + ' debts row presence'); else if (dr) near(money(dr.t[1]), debts, tag + ' debts row', 0.0051);
      near(money(cell(o.num, 'Left over each month before tax')), Math.max(0, G - m.total - debts - num(i.oth, 0)), tag + ' left over', 0.0101);
      const orw = exact(o.num, 'Other monthly costs'); cmp++; if ((i.oth !== undefined) !== !!orw) bad(tag + ' other costs row presence');
    } else { cmp++; if (exact(o.num, 'Housing share of income')) bad(tag + ' shares shown without income'); }
    const tk = exact(o.num, 'Housing share of take-home pay'); cmp++; if ((i.take !== undefined) !== !!tk) bad(tag + ' take-home row presence'); else if (tk) near(pct(tk.t[1]), Math.round(m.total / Number(i.take) * 10000) / 100, tag + ' take-home share', 0.0051);
    eq(cell(o.num, '2026 conforming loan limit, most counties'), m.base > 832750 ? 'Your loan is over $832,750 (likely a jumbo loan)' : 'Your loan is within $832,750', tag + ' conforming');
    /* tip names the binding limit */
    cmp++; if (head.bind && o.tip.indexOf('the limit that binds is ' + BN[head.bind]) < 0) bad(tag + ' tip lacks the binding limit ' + head.bind + ': ' + o.tip);
    /* rate table */
    const exp = []; [-2, -1, 0, 1, 2].forEach((d) => { const r2 = Number(i.rate) + d; if (r2 < 0) return; const M2 = Object.assign({}, M, { r: r2 / 1200 }); let P2 = price(head.H, M2); if (P2 !== null && sc.cashP !== undefined && sc.cashP < P2) P2 = sc.cashP; if (P2 !== null && P2 < 1) P2 = null; exp.push({ d, r2, P2, m2: P2 === null ? null : monthly(P2, M2) }); });
    eq(o.rate.length, exp.length, tag + ' rate rows');
    exp.forEach((e, ix) => { const r = o.rate[ix]; if (!r) return; eq(r.t[0], ps(e.r2) + (e.d === 0 ? ' (yours)' : ''), tag + ' rate label ' + ix); eq(r.c === 'prv-sum', e.d === 0, tag + ' rate mark ' + ix); if (e.P2 === null) eq(r.t[1], '—', tag + ' rate dash'); else { near(money(r.t[1]), e.P2, tag + ' rate price ' + e.r2); near(money(r.t[3]), e.m2.total, tag + ' rate payment ' + e.r2, 0.0101); if (e.d === 0) eq(r.t[2], '—', tag + ' rate diff yours'); else near(money(r.t[2]) * (/^\u2212/.test(r.t[2]) ? 1 : 1), e.P2 - head.P, tag + ' rate diff ' + e.r2); } });
    /* income table */
    eq(o.salV, sc.inc !== undefined, tag + ' income table shown');
    if (sc.inc !== undefined) {
      const incs = [60000, 80000, 100000, 125000, 150000, 200000, 300000]; if (incs.indexOf(sc.inc) < 0) incs.push(sc.inc); incs.sort((a, b) => a - b); eq(o.sal.length, incs.length, tag + ' income rows');
      incs.forEach((iv, ix) => { const r = o.sal[ix]; if (!r) return; const G2 = iv / 12, H2 = Math.min(0.28 * G2, 0.36 * G2 - debts); let P2 = H2 > 0 ? price(H2, M) : null; if (P2 !== null && sc.cashP !== undefined && sc.cashP < P2) P2 = sc.cashP; if (P2 !== null && P2 < 1) P2 = null; eq(r.c === 'prv-sum', iv === sc.inc, tag + ' income mark ' + iv); if (P2 === null) eq(r.t[1], 'Nothing', tag + ' income nothing ' + iv); else { near(money(r.t[1]), P2, tag + ' income price ' + iv); near(money(r.t[2]), monthly(P2, M).total, tag + ' income payment ' + iv, 0.0101); } });
    }
    /* pictures */
    eq(o.barV, G > 0, tag + ' bar shown'); eq(o.chartV, G > 0, tag + ' chart shown');
    if (G > 0) {
      const hs = m.total / G * 100, ds = debts / G * 100, os = i.oth === undefined ? 0 : Number(i.oth) / G * 100, left = Math.max(0, 100 - hs - ds - os); let acc = 0; const wants = [];
      [['house', hs], ['debt', ds], ['oth', os], ['left', left]].forEach((p) => { const w = Math.max(0, Math.min(p[1], 100 - acc)); if (w > 0) { wants.push([p[0], w]); acc += w; } });
      eq(o.segs.length, wants.length, tag + ' bar segments'); wants.forEach((w, ix) => { const sg = o.segs[ix]; if (sg) { eq(sg.k, w[0], tag + ' bar order'); near(sg.w, w[1] / 100 * 328, tag + ' bar width ' + w[0], 0.2); } });
      eq(o.lims, 2, tag + ' bar marks'); cmp++; if (o.barKey.indexOf('28% housing line') < 0) bad(tag + ' bar key');
      eq(o.curve, 41, tag + ' curve points'); eq(o.dots, sc.S.length, tag + ' curve dots');
      eq(o.refs, 1 + ((sc.lf !== null || sc.lb !== null) && sc.lb !== null && sc.lb !== 36 ? 1 : 0), tag + ' curve reference lines');
    }
  };

  /* ----- anchors typed by hand ----- */
  await checkOne({ inc: '100000', debt: '500', down: '20', rate: '6.5', term: '30', tax: '1', ins: '1500' }, 'anchor1');
  { const o = await read(); near(money(cell(o.num, 'Monthly housing payment')), 2333.33, 'anchor1 housing', 0.0101); near(money(cell(o.num, 'Principal and interest a month')), 1895.89, 'anchor1 P&I', 0.0051); eq(o.big, '$374,937', 'anchor1 headline'); eq(o.ans[1].t[1], '$530,571', 'anchor1 lender price'); }
  await checkOne({ inc: '100000', debt: '0', down: '20', rate: '6.5', term: '30' }, 'anchor2');
  { const o = await read(); near(money(o.big), Math.floor(2333.33333 / (0.8 * (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360)))), 'anchor2 headline closed form', 1.01); }

  /* ----- random runs ----- */
  const N = 280;
  for (let k = 0; k < N; k++) {
    const mode = pick(['inc', 'inc', 'inc', 'bud']), du = pick(['pct', 'pct', 'usd']), i = { mode, du };
    const inc = pick([rnd(30000, 400000, 0), rnd(50000, 150000, 0), 100000, 250000]);
    if (mode === 'inc' || R() < 0.4) i.inc = String(inc);
    if (R() < 0.7) i.debt = String(pick([0, 300, 800, rnd(0, inc / 12 * 0.25, 0)]));
    if (mode === 'bud') i.bud = String(rnd(800, 9000, 0)); else if (R() < 0.25) i.bud = String(rnd(800, 6000, 0));
    i.down = du === 'pct' ? String(pick([0, 3, 3.5, 5, 10, 15, 20, 25, rnd(1, 60, 1)])) : String(rnd(0, 150000, 0));
    i.rate = String(pick([0, 3, 6.5, 7.25, rnd(1, 12, 2)])); i.term = String(pick([10, 15, 20, 30, 40, 7.5]));
    if (R() < 0.7) i.tax = String(pick([0, 0.94, 1, 1.8, rnd(0.2, 3, 2)])); if (R() < 0.7) i.ins = String(pick([0, 1200, 1500, rnd(500, 4000, 0)])); if (R() < 0.4) i.hoa = String(pick([0, 100, rnd(20, 600, 0)]));
    if (R() < 0.55) { i.adv = true; i.rule = pick(['conv45', 'du50', 'fha', 'va', 'own']); if (R() < 0.5) i.pmi = String(pick([0, 0.3, 0.5, 1.2])); if (i.rule === 'fha' && R() < 0.7) i.mip = String(pick([0.55, 0.85, 0]));
      if (i.rule === 'own') { if (R() < 0.7) i.front = String(pick([25, 28, 33, rnd(10, 45, 1)])); if (R() < 0.7) i.back = String(pick([36, 40, 43, rnd(20, 50, 1)])); }
      if (R() < 0.5) i.close = String(pick([0, 2, 3, 4.5])); if (R() < 0.4) i.cash = String(rnd(20000, 300000, 0)); if (R() < 0.4) i.oth = String(rnd(100, 2500, 0)); if (R() < 0.4) i.take = String(rnd(2500, 12000, 0)); }
    await checkOne(i, 'r' + k);
  }
  /* ----- explicit message cases ----- */
  curI = null;
  await checkOne({ inc: '40000', debt: '1500', down: '10', rate: '6.5', term: '30' }, 'debts-use-all');
  await checkOne({ inc: '30000', debt: '0', down: '10', rate: '6.5', term: '30', ins: '9000', hoa: '800' }, 'costs-use-all');
  await checkOne({ mode: 'bud', bud: '500', down: '10', rate: '6.5', term: '30', ins: '9000', hoa: '800' }, 'budget-no-room');
  await checkOne({ inc: '100000', down: '20', rate: '6.5', term: '30', adv: true, close: '3', cash: '0.1' }, 'cash-below-1');
  await checkOne({ inc: '100000', down: '60000', du: 'usd', rate: '6.5', term: '30', adv: true, cash: '10000' }, 'cash-below-down');
  { const o = await read(); cmp++; if (!/Your cash is less than the down payment/.test(o.hint)) bad('cash-below-down hint missing: ' + o.hint); }
  await checkOne({ inc: '100000', down: '20', rate: '6.5', term: '30', adv: true, rule: 'own' }, 'own-no-ratio');
  { const o = await read(); cmp++; if (!/housing ratio or a total debt ratio/.test(o.hint)) bad('own-no-ratio hint missing: ' + o.hint); eq(o.ans.length, 1, 'own-no-ratio only comfortable'); }
  await checkOne({ inc: '100000', down: '20', rate: '6.5', term: '30', adv: true, close: '3', cash: '50000' }, 'cash-binds');
  { const o = await read(); cmp++; if (!/cash is what stops you/.test(o.tip)) bad('cash binds tip missing: ' + o.tip); }
  await checkOne({ mode: 'bud', bud: '2500', down: '10', rate: '6.5', term: '30', debt: '400' }, 'bud-debt-without-income');
  { const o = await read(); cmp++; if (!/counts once you type your income/.test(o.notes.Debt)) bad('debt-without-income note: ' + o.notes.Debt); eq(o.barV, false, 'bud-no-income bar hidden'); }
  return { runs, fails, compared: cmp };
};
