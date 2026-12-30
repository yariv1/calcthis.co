/* ORACLE for down-payment-calculator: an INDEPENDENT re-implementation (never CalcThis.dpEngine). Typed from the definitions:
   cash needed = down payment + closing costs; home price from cash = cash / (down % + closing %) (closing costs typed as an amount: (cash - closing) / down %);
   loan = price - down payment (+ FHA upfront premium); payment = loan r / (1 - (1 + r)^-n); PMI = yearly rate x (price - down payment) / 12 while the loan is above 80% of the price, dropped when the scheduled balance reaches 80%;
   FHA yearly premium = rate x loan / 12. Anchors typed by hand from calculator.net: cash 100,000 at 20% down + 3% closing buys 434,783 (down 86,957, closing 13,043, loan 347,826);
   price 500,000 with 100,000 down and 3% closing needs 115,000 in cash (loan 400,000); price 500,000 with 100,000 cash and 3% closing is a 17% down payment (85,000, closing 15,000, loan 415,000). */
module.exports = async function (ctx) {
  let seed = 20261231; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.5001 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/([\d.]+)%/); return m ? parseFloat(m[1]) : NaN; };
  const loc = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  const plural = (n, w) => loc(n, 0) + ' ' + w + (n === 1 ? '' : 's');
  const span = (m) => { const y = Math.floor(m / 12), mm = m - 12 * y; return y === 0 ? plural(mm, 'month') : plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : ''); };
  const MIN = { conv: 3, fha: 3.5, va: 0 }, TN = { conv: 'conventional', fha: 'FHA', va: 'VA or USDA' };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'var heads=function(i){return [].map.call(document.querySelectorAll("#"+i+" thead th"),function(c){return c.textContent.trim()})};' +
    'var pl=function(sel){var e=document.querySelector(sel);return e?e.getAttribute("points").split(" ").length:0};' +
    'return {lab:g("dpLab"),big:g("dpBig"),sub:g("dpSub"),tip:g("dpTip"),hint:g("dpHint"),mlab:g("dpMLab"),mval:g("dpMVal"),body:document.getElementById("dpBody").style.display!=="none",' +
    'num:rows("dpNumT"),tbl:rows("dpTblT"),tblH:heads("dpTblT"),sav:rows("dpSavT"),savV:vis("dpSavWrap"),curve:pl("#dpChart .dp-curve"),dot:document.querySelectorAll("#dpChart .dp-dot").length,cliff:document.querySelectorAll("#dpChart .dp-cliff").length,' +
    'savLines:document.querySelectorAll("#dpSavChart .dp-sav").length,reach:document.querySelectorAll("#dpSavChart .dp-reach").length,' +
    'priceV:vis("dpPriceW"),cashV:vis("dpCashW"),downV:vis("dpDownW"),duV:vis("dpDUW"),downUnit:g("dpDownUnit"),closeUnit:g("dpCloseUnit"),' +
    'notes:{price:g("dpPriceNote"),down:g("dpDownNote"),cash:g("dpCashNote"),close:g("dpCloseNote"),rate:g("dpRateNote"),term:g("dpTermNote"),type:g("dpTypeNote"),pmi:g("dpPmiNote"),uf:g("dpUfNote"),mip:g("dpMipNote"),have:g("dpHaveNote"),save:g("dpSaveNote"),ret:g("dpRetNote"),grow:g("dpGrowNote")}}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("dpAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const exact = (rows, label) => rows.find((r) => r.t[0] === label);
  const cell = (rows, label, col) => { const r = exact(rows, label) || row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  /* ----- independent model ----- */
  const closingOf = (P, i) => (i.cu === 'usd' ? Number(i.close || 0) : P * Number(i.close || 0) / 100);
  function solve(i) {
    const c = i.close === undefined ? 0 : Number(i.close);
    if (i.mode === 'need') { const P = Number(i.price), D = i.du === 'usd' ? Number(i.down) : P * Number(i.down) / 100; if (D > P) return { err: 'The down payment is more than the home price.' }; return { P, D, C: i.cu === 'usd' ? c : P * c / 100 }; }
    if (i.mode === 'afford') { const K = Number(i.cash), p = Number(i.down) / 100; if (p <= 0) return { err: 'Type a down payment above 0%.' }; if (i.cu === 'usd') { if (K <= c) return { err: 'Your cash does not even cover the closing costs.' }; const P = (K - c) / p; return { P, D: P * p, C: c }; } const P = K / (p + c / 100); return { P, D: P * p, C: P * c / 100 }; }
    const P = Number(i.price), K = Number(i.cash), C = i.cu === 'usd' ? c : P * c / 100; let D = K - C; if (D < 0) return { err: 'Your cash does not cover the closing costs of $' + loc(Math.round(C), 0) + '.' }; return { P, D: Math.min(D, P), C };
  }
  function money2(i, P, D, C) {
    const type = i.type || 'conv', pmiRate = i.pmi === undefined ? 0.5 : Number(i.pmi), uf = i.uf === undefined ? 0 : Number(i.uf), mip = i.mip === undefined ? 0 : Number(i.mip);
    const base = P - D, ufd = type === 'fha' && uf > 0 ? base * uf / 100 : 0, loan = base + ufd, o = { base, ufd, loan, pmiOn: type === 'conv' && base > 0.8 * P + 1e-9, pay: null };
    if (i.rate !== undefined && i.term !== undefined) {
      const r = Number(i.rate) / 1200, n = Math.round(Number(i.term) * 12); o.n = n;
      o.pay = loan <= 0 ? 0 : (r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n)));
      o.ins = o.pmiOn ? pmiRate / 100 * base / 12 : (type === 'fha' && mip > 0 ? mip / 100 * loan / 12 : 0);
      o.total = o.pay + o.ins; o.interest = o.pay * n - loan;
      o.end = null; if (o.pmiOn) { let b = base; for (let k = 1; k <= n; k++) { b = b * (1 + r) - o.pay; if (b <= 0.8 * P + 1e-9) { o.end = k; break; } } }
    }
    return o;
  }

  const apply = async (i) => {
    await ctx.click('dpClear');
    const a = [sseg('dpMode', i.mode), sseg('dpDU', i.du || 'pct'), sseg('dpCU', i.cu || 'pct'), sset('dpType', i.type || 'conv')];
    ['price', 'down', 'cash', 'close', 'rate', 'term', 'pmi', 'uf', 'mip', 'have', 'save', 'ret', 'grow'].forEach((k) => { if (i[k] !== undefined) a.push(sset('dp' + k[0].toUpperCase() + k.slice(1), i[k])); });
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; if (i.adv) await openA(); await apply(i); const o = await read(); runs++;
    const sv = solve(i);
    eq(o.priceV, i.mode !== 'afford', tag + ' price field shown'); eq(o.cashV, i.mode !== 'need', tag + ' cash field shown'); eq(o.downV, i.mode !== 'pct', tag + ' down field shown'); eq(o.duV, i.mode === 'need', tag + ' down unit switch shown');
    eq(o.downUnit, i.mode === 'afford' || (i.du || 'pct') === 'pct' ? '%' : '$', tag + ' down unit'); eq(o.closeUnit, (i.cu || 'pct') === 'pct' ? '%' : '$', tag + ' closing unit');
    if (sv.err) { cmp++; if (o.body) bad(tag + ' result shown for an error case'); eq(o.sub, sv.err, tag + ' error text'); return; }
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    const { P, D, C } = sv, cash = D + C, pctD = D / P * 100, type = i.type || 'conv', m = money2(i, P, D, C), LAB = i.mode === 'need' ? 'Cash needed at closing' : (i.mode === 'afford' ? 'Home price you can afford' : 'Down payment');
    eq(o.lab, LAB, tag + ' label');
    if (i.mode === 'pct') eq(o.big, ps(pctD), tag + ' headline'); else near(money(o.big), i.mode === 'afford' ? P : cash, tag + ' headline');
    eq(o.mlab, LAB, tag + ' sticky label');
    near(money(cell(o.num, 'Home price')), P, tag + ' price row'); near(money(cell(o.num, 'Down payment')), D, tag + ' down row'); near(pct(cell(o.num, 'Down payment')), Math.round(pctD * 100) / 100, tag + ' down pct', 0.0051);
    near(money(cell(o.num, 'Closing costs')), C, tag + ' closing row'); near(money(cell(o.num, 'Cash needed at closing')), cash, tag + ' cash row'); near(money(cell(o.num, 'Loan amount')), m.base, tag + ' loan row');
    const lsh = cell(o.num, 'Loan as a share of the price'); near(pct(lsh), Math.round(m.base / P * 10000) / 100, tag + ' loan share', 0.0051);
    const ufRow = exact(o.num, 'FHA upfront premium added to the loan'); cmp++; if ((m.ufd > 0) !== !!ufRow) bad(tag + ' FHA premium row presence'); else if (ufRow) near(money(ufRow.t[1]), m.ufd, tag + ' FHA premium');
    if (m.pay !== null) {
      near(money(cell(o.num, 'Principal and interest a month')), m.pay, tag + ' P&I', 0.0051);
      const insRow = exact(o.num, 'PMI a month') || exact(o.num, 'FHA premium a month'); cmp++; if ((m.ins > 0) !== !!insRow) bad(tag + ' insurance row presence ' + m.ins); else if (insRow) { near(money(insRow.t[1]), m.ins, tag + ' insurance', 0.0051); eq(insRow.t[0], m.pmiOn ? 'PMI a month' : 'FHA premium a month', tag + ' insurance label'); }
      near(money(cell(o.num, 'Monthly payment')), m.total, tag + ' monthly total', 0.0101); near(money(cell(o.num, 'Interest over the whole loan')), m.interest, tag + ' interest', 0.5001);
      if (m.pmiOn) eq(cell(o.num, 'PMI can be dropped in'), m.end === null ? 'Not within the loan' : span(m.end), tag + ' PMI end');
      else { const pr = exact(o.num, 'PMI'); cmp++; if ((type === 'conv') !== !!pr) bad(tag + ' PMI not needed row presence'); else if (pr) eq(pr.t[1], 'Not needed at 20% or more down', tag + ' PMI not needed'); eq(!!exact(o.num, 'PMI can be dropped in'), false, tag + ' no drop row'); }
    } else { cmp++; if (exact(o.num, 'Monthly payment')) bad(tag + ' payment shown without rate and term'); }
    eq(cell(o.num, 'Lowest down payment for a ' + TN[type] + ' loan'), type === 'conv' ? '3% (5% for most buyers)' : (type === 'fha' ? '3.5%' : '0%'), tag + ' lowest');
    eq(cell(o.num, 'Your down payment'), pctD + 1e-9 >= MIN[type] ? 'At or above the lowest' : 'Below the lowest, by ' + ps(MIN[type] - pctD).replace('%', '') + ' percentage points', tag + ' vs lowest');
    eq(cell(o.num, '2026 conforming loan limit'), m.base > 832750 ? 'Your loan is over $832,750 (likely a jumbo loan)' : 'Your loan is within $832,750', tag + ' conforming');
    /* table of other down payments */
    const pcs = [3, 3.5, 5, 10, 15, 20]; if (pcs.every((v) => Math.abs(v - pctD) > 1e-9)) pcs.push(pctD); pcs.sort((a, b) => a - b);
    const pay = m.pay !== null; eq(o.tblH.length, pay ? 6 : 3, tag + ' table columns'); eq(o.tbl.length, pcs.length, tag + ' table rows');
    pcs.forEach((v, ix) => {
      const mine = Math.abs(v - pctD) < 1e-9; let P2, D2, C2;
      if (i.mode === 'afford') { const K = Number(i.cash), c = Number(i.close || 0); P2 = i.cu === 'usd' ? (K - c) / (v / 100) : K / (v / 100 + c / 100); D2 = P2 * v / 100; C2 = closingOf(P2, i); } else { P2 = P; D2 = P * v / 100; C2 = closingOf(P, i); }
      const rw = o.tbl[ix]; if (!rw) return; const m2o = money2(i, P2, D2, C2);
      eq(rw.t[0], ps(v) + (mine ? ' (yours)' : ''), tag + ' table pct ' + ix); eq(rw.c === 'prv-sum', mine, tag + ' table mine mark ' + ix);
      near(money(rw.t[1]), P2, tag + ' table price ' + v); near(money(rw.t[2]), D2 + C2, tag + ' table cash ' + v);
      if (pay) { near(money(rw.t[3]), m2o.total, tag + ' table payment ' + v, 0.0101); eq(rw.t[4], m2o.pmiOn ? (m2o.end === null ? 'Not within the loan' : span(m2o.end)) : (type === 'conv' ? 'No PMI' : '—'), tag + ' table PMI ' + v); near(money(rw.t[5]), m2o.interest, tag + ' table interest ' + v); }
    });
    /* pictures */
    cmp++; if (o.curve !== 60 && !(i.mode === 'afford' && o.curve < 60)) bad(tag + ' curve points ' + o.curve);
    eq(o.dot, pctD >= 0.5 && pctD <= 30 ? 1 : 0, tag + ' your-dot marks'); eq(o.cliff, pay && type === 'conv' && (i.pmi === undefined || Number(i.pmi) > 0) ? 1 : 0, tag + ' 20% line');
    /* saving */
    const have = i.have === undefined ? null : Number(i.have), save = i.save === undefined ? null : Number(i.save);
    const wantSav = i.mode === 'need' && (have !== null || save !== null); eq(o.savV, wantSav, tag + ' saving shown');
    if (wantSav) {
      const rm = Math.pow(1 + Number(i.ret || 0) / 100, 1 / 12) - 1, gm = Math.pow(1 + Number(i.grow || 0) / 100, 1 / 12) - 1, pf = D / P;
      const run = (g2) => { let bal = have || 0; for (let k = 0; k <= 600; k++) { const Pk = P * Math.pow(1 + g2, k), tg = Pk * pf + closingOf(Pk, i); if (bal >= tg - 1e-9) return { m: k, tg }; bal = bal * (1 + rm) + (save || 0); } return { m: null }; };
      const r0 = run(0), r1 = run(gm), txt = (r) => (r.m === null ? 'Not within 50 years' : (r.m === 0 ? 'You already have it' : span(r.m)));
      eq(cell(o.sav, 'Time to save it, price unchanged'), txt(r0), tag + ' months, no growth');
      if (i.grow !== undefined) { eq(cell(o.sav, 'Time to save it, price rising'), txt(r1), tag + ' months, with growth'); if (r1.m !== null && r1.m > 0) { near(money(cell(o.sav, 'Home price by then')), P * Math.pow(1 + gm, r1.m), tag + ' price by then'); near(money(cell(o.sav, 'Cash needed by then')), r1.tg, tag + ' cash by then'); } }
      near(money(cell(o.sav, 'Cash needed today')), cash, tag + ' saving target'); near(money(cell(o.sav, 'Saved so far')), have || 0, tag + ' saved so far');
      eq(o.savLines, 1, tag + ' saving line');
    }
  };

  /* ----- anchors typed by hand ----- */
  await checkOne({ mode: 'afford', cash: '100000', down: '20', close: '3' }, 'anchor1');
  { const o = await read(); near(money(cell(o.num, 'Home price')), 434783, 'anchor1 price'); near(money(cell(o.num, 'Down payment')), 86957, 'anchor1 down'); near(money(cell(o.num, 'Closing costs')), 13043, 'anchor1 closing'); near(money(cell(o.num, 'Loan amount')), 347826, 'anchor1 loan'); }
  await checkOne({ mode: 'need', price: '500000', down: '100000', du: 'usd', close: '3' }, 'anchor2');
  { const o = await read(); near(money(o.big), 115000, 'anchor2 cash'); near(money(cell(o.num, 'Loan amount')), 400000, 'anchor2 loan'); }
  await checkOne({ mode: 'pct', price: '500000', cash: '100000', close: '3' }, 'anchor3');
  { const o = await read(); eq(o.big, '17%', 'anchor3 pct'); near(money(cell(o.num, 'Down payment')), 85000, 'anchor3 down'); near(money(cell(o.num, 'Loan amount')), 415000, 'anchor3 loan'); }
  await checkOne({ mode: 'need', price: '400000', down: '10', close: '3', rate: '6.5', term: '30' }, 'anchor4');
  { const o = await read(); near(money(cell(o.num, 'Principal and interest a month')), 2275.44, 'anchor4 P&I', 0.0051); near(money(cell(o.num, 'Monthly payment')), 2425.44, 'anchor4 total', 0.0051); eq(cell(o.num, 'PMI can be dropped in'), '7 years 11 months', 'anchor4 PMI drop'); }
  await checkOne({ mode: 'need', price: '400000', down: '20', close: '3', rate: '6.5', term: '30' }, 'anchor5');
  { const o = await read(); near(money(cell(o.num, 'Principal and interest a month')), 2022.62, 'anchor5 P&I', 0.0051); }

  /* ----- random runs ----- */
  const N = 270;
  for (let k = 0; k < N; k++) {
    const mode = pick(['need', 'need', 'afford', 'pct']), cu = pick(['pct', 'pct', 'usd']), du = mode === 'need' ? pick(['pct', 'pct', 'usd']) : 'pct';
    const price = pick([rnd(60000, 900000, 0), rnd(100000, 3000000, 0), 400000, 250000]);
    const i = { mode, cu, du };
    if (mode !== 'afford') i.price = String(price);
    if (mode !== 'need') i.cash = String(rnd(5000, price * 0.6 + 20000, 0));
    if (mode === 'need') i.down = du === 'pct' ? String(pick([0, 3, 3.5, 5, 10, 15, 20, 25, rnd(1, 60, 1)])) : String(rnd(0, price * 0.5, 0));
    if (mode === 'afford') i.down = String(pick([3, 3.5, 5, 10, 20, rnd(1, 50, 1)]));
    if (R() < 0.8) i.close = cu === 'pct' ? String(pick([0, 2, 3, 4.5, rnd(0.5, 6, 1)])) : String(rnd(0, 20000, 0));
    if (R() < 0.7) { i.rate = String(pick([0, 3, 6.5, 7.25, rnd(1, 12, 2)])); i.term = String(pick([10, 15, 20, 30, 40, 7.5])); }
    if (R() < 0.45) { i.adv = true; i.type = pick(['conv', 'fha', 'va']); if (R() < 0.5) i.pmi = String(pick([0, 0.3, 0.5, 1.2])); if (i.type === 'fha') { if (R() < 0.7) i.uf = String(pick([1.75, 0, 2])); if (R() < 0.7) i.mip = String(pick([0.55, 0.85, 0])); }
      if (mode === 'need' && R() < 0.5) { if (R() < 0.8) i.have = String(rnd(0, 80000, 0)); if (R() < 0.85) i.save = String(rnd(100, 4000, 0)); if (R() < 0.6) i.ret = String(pick([0, 3, 4.5])); if (R() < 0.6) i.grow = String(pick([0, 2, 3.5])); } }
    await checkOne(i, 'r' + k);
  }
  /* ----- explicit message cases ----- */
  curI = null;
  await checkOne({ mode: 'afford', cash: '5000', down: '10', close: '9000', cu: 'usd' }, 'cover-closing');
  await checkOne({ mode: 'pct', price: '300000', cash: '5000', close: '9000', cu: 'usd' }, 'pct-cover-closing');
  await checkOne({ mode: 'afford', cash: '50000', down: '0', close: '3' }, 'afford-zero');
  await checkOne({ mode: 'need', price: '100000', down: '150000', du: 'usd' }, 'down-over-price');
  await checkOne({ mode: 'pct', price: '100000', cash: '500000', close: '3' }, 'cash-over-price');
  { const o = await read(); cmp++; if (!/100%/.test(o.tip)) bad('cash over price note missing: ' + o.tip); }
  return { runs, fails, compared: cmp };
};
