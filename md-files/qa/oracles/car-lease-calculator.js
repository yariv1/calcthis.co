/* ORACLE for car-lease-calculator: an INDEPENDENT re-implementation (never CalcThis.lsEngine) from Regulation M terms:
   adjusted cap cost, depreciation = (cap - residual) / months, rent charge = (cap + residual) x money factor, tax on the payment (or on the cash down too, or once),
   buy = a month-by-month loan (balance recursion), cumulative cash and the buyer's net cost after the car's worth.
   Hand anchors from calculator.net: 50,000 / 36 months / MF 0.00208 / 10,000 down / 7% tax / residual 24,000 = 617.99 a month, 22,247.78 total of payments,
   buying: 1,198.69 a month, 56,652.92 total; Omnicalculator: MSRP 30,000, price 28,000, fees 300 + 1,000, 60% residual, MF 0.001, trade-in 5,000, down 2,000, 6% tax, 36 months = 169.33. */
module.exports = async function (ctx) {
  let seed = 20270101; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, curI = null, cases = { pay: 0, price: 0, rate: 0, cross: 0, miles: 0, neg: 0 };
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI).slice(0, 400) : '')); };
  const near = (got, exp, tag, tol) => { if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const same = (c, m) => { if (!c) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const fmtN = (x, d) => x.toLocaleString('en-US', { maximumFractionDigits: d });

  /* ---- independent maths ---- */
  function lease(c) {
    const fees = c.acq + c.reg, eq = c.trade - c.owed;
    let cap = c.price; if (c.feesIn) cap += fees; if (eq < 0) cap += -eq; cap -= c.down; if (eq > 0) cap -= eq; cap -= c.rebate;
    const M = c.msrp === undefined ? c.price : c.msrp, resid = c.resMode === 'pct' ? M * c.res / 100 : c.res;
    const mf = c.chg !== undefined ? c.chg / ((cap + resid) * c.term) : c.mf, dep = (cap - resid) / c.term, rent = (cap + resid) * mf, base = dep + rent;
    const taxM = c.taxMode === 'all' ? 0 : base * c.tax, upTax = c.taxMode === 'all' ? base * c.tax * c.term : (c.taxMode === 'down' ? c.down * c.tax : 0);
    const pay = base + taxM, feesAt = c.feesIn ? 0 : fees, tradeEq = Math.max(0, eq);
    const atSign = c.down + feesAt + pay + upTax + c.deposit, outlay = c.down + tradeEq + feesAt + upTax + pay * c.term;
    return { cap, resid, dep, rent, base, taxM, upTax, pay, feesAt, tradeEq, atSign, outlay, buyout: resid * (1 + c.tax), paid: pay * c.term, mf, apr: mf * 2400 };
  }
  function buyLoan(c, L, aprPct) {
    const fees = c.acq + c.reg, eq = c.trade - c.owed;
    let P = c.price + (c.feesIn ? fees : 0) + Math.max(0, -eq) - c.down - Math.max(0, eq) - c.rebate; if (P < 0) P = 0;
    const r = aprPct / 100 / 12; let pay;
    if (P === 0) pay = 0; else if (r === 0) pay = P / c.term; else pay = P * r / (1 - Math.pow(1 + r, -c.term));
    const tax = c.price * c.tax, feesAt = c.feesIn ? 0 : fees, cash0 = c.down + feesAt + tax + Math.max(0, eq);
    let bal = P, int = 0; const bals = [P];
    for (let m = 1; m <= c.term; m++) { const i = bal * r; int += i; bal = bal + i - pay; if (m === c.term || Math.abs(bal) < 1e-7) bal = Math.max(0, bal); bals.push(bal); }
    return { P, pay, tax, cash0, total: cash0 + pay * c.term, at: c.down + feesAt + tax + pay, int: pay * c.term - P, bals };
  }
  function cross(c, L, B, RV) {
    const c0 = c.down + L.tradeEq + L.feesAt + L.upTax; let amb = false;
    for (let m = 0; m <= c.term; m++) {
      const lc = c0 + L.pay * m, bc = B.cash0 + B.pay * m, val = c.price + (RV - c.price) * m / c.term, net = bc - (val - B.bals[m]);
      if (Math.abs(net - lc) < 0.05) amb = true;
      if (net <= lc) return { m, amb };
    }
    return { m: null, amb };
  }

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"&&e.offsetParent!==null};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var o={big:g("lsBig"),lab:g("lsLab"),sub:g("lsSub"),tip:g("lsTip"),barNote:g("lsBarNote"),hint:g("lsHint"),mval:g("lsMVal"),body:vis("lsBody"),sign:rows("lsSignT"),cost:rows("lsCostT"),costNote:g("lsCostNote"),mi:rows("lsMiT"),miVis:vis("lsMiWrap"),miNote:g("lsMiNote"),buy:rows("lsBuyT"),buyNote:g("lsBuyNote"),lad:rows("lsLadT"),how:g("lsHow"),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const S = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', G = (id, v) => '__qa.seg("' + id + '","' + v + '")', C = (id) => '__qa.click("' + id + '")';
  const ADVON = '(function(){var a=document.getElementById("lsAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const row = (rows, label) => rows.find((r) => r[0] === label);

  async function apply(c) {
    const a = [C('lsClear'), ADVON, G('lsMode', c.mode), G('lsRT', c.rt), G('lsS', c.resMode), G('lsTX', c.taxMode), G('lsFee', c.feesIn ? 'in' : 'at')];
    if (c.mode !== 'price') a.push(S('lsP', c.priceT));
    if (c.mode !== 'pay') a.push(S('lsTP', c.targetT));
    a.push(S('lsT', c.term));
    if (c.mode !== 'rate') a.push(S('lsR', c.rt === 'mf' ? c.mfT : c.rt === 'chg' ? c.chgT : c.aprT));
    a.push(S('lsRes', c.resT));
    [['lsM', c.msrpT], ['lsD', c.down], ['lsX', c.taxT], ['lsAq', c.acq], ['lsRg', c.reg], ['lsTr', c.trade], ['lsOw', c.owed], ['lsRb', c.rebate], ['lsDp', c.deposit], ['lsAM', c.am], ['lsEM', c.em], ['lsOF', c.of], ['lsBR', c.brT], ['lsRV', c.rv]].forEach(([id, v]) => { if (v !== undefined && v !== '' && v !== 0) a.push(S(id, v)); });
    await ctx.eval(a.join(';') + ';1');
  }
  function mk() {
    const mode = pick(['pay', 'pay', 'pay', 'price', 'rate']), rt = pick(['mf', 'apr', 'chg']), resMode = pick(['pct', 'pct', 'amt']);
    const price = ri(12, 90) * 1000 + pick([0, 0, 500, 990]), term = pick([12, 24, 27, 36, 36, 39, 48, 60]);
    const mfT = pick(['0.0005', '0.0012', '0.0021', '0.0025', '0.0032', '0.004']), aprT = pick(['1.2', '3', '5.25', '6', '8.9']);
    const chgT = String(pick([1200, 1800, 2400, 3100])), mf = rt === 'mf' ? Number(mfT) : Number(aprT) / 2400, chg = rt === 'chg' ? Number(chgT) : undefined;
    const withM = resMode === 'pct' && R() < 0.5, msrp = withM ? Math.round(price * pick([1, 1.03, 1.05])) : undefined;
    const resPct = pick([35, 42.5, 50, 55, 60]), resAmt = Math.round(price * pick([0.4, 0.5, 0.55]));
    const adv = R() < 0.7;
    const c = { mode, rt, resMode, price, priceT: String(price), term, mfT, aprT, mf, chg, chgT, msrp, msrpT: withM ? String(msrp) : '', res: resMode === 'pct' ? resPct : resAmt, resT: resMode === 'pct' ? String(resPct) : String(resAmt),
      down: R() < 0.6 ? pick([500, 1000, 2000, 3500]) : 0, tax: R() < 0.7 ? pick([0.06, 0.0725, 0.0825, 0.1]) : 0, taxMode: pick(['pay', 'pay', 'down', 'all']), feesIn: R() < 0.5,
      acq: adv && R() < 0.6 ? pick([295, 595, 795]) : 0, reg: adv && R() < 0.6 ? pick([150, 400, 1000]) : 0, trade: adv && R() < 0.3 ? pick([1500, 3000, 5000]) : 0, owed: 0, rebate: adv && R() < 0.3 ? pick([250, 1000, 1500]) : 0, deposit: adv && R() < 0.3 ? pick([300, 800]) : 0,
      am: adv && R() < 0.6 ? pick([10000, 12000, 15000]) : 0, em: 0, of: 0, br: undefined, brT: '', rv: undefined };
    c.taxT = c.tax ? String(Math.round(c.tax * 10000) / 100) : '';
    if (c.trade && R() < 0.5) c.owed = pick([1000, 4000, 9000]); else if (!c.trade && adv && R() < 0.2) c.owed = pick([1000, 2500]);
    if (c.am) { c.em = R() < 0.8 ? pick([c.am - 2000, c.am, c.am + 1500, c.am + 4000]) : 0; c.of = c.em && R() < 0.7 ? pick([0.1, 0.15, 0.25]) : 0; }
    if (adv && R() < 0.5) { c.br = pick([0, 3.9, 6.5, 9]); c.brT = String(c.br); }
    if (adv && R() < 0.5) c.rv = Math.round(price * pick([0.3, 0.45, 0.55, 0.65]) / 100) * 100;
    if (!(c.tax > 0)) c.taxMode = c.taxMode;
    /* keep the lease feasible: depreciation above 2% of the price */
    const L0 = lease(Object.assign({}, c, { mf: 0, chg: undefined }));
    if (!(L0.dep * c.term > price * 0.03)) return mk();
    if (mode === 'price') { const p = lease(c).pay; c.targetT = (Math.round(p * 100) / 100).toFixed(2); c.hidden = price; }
    if (mode === 'rate') { const p = lease(c).pay; c.targetT = (Math.round(p * 100) / 100).toFixed(2); }
    return c;
  }
  const copyOf = (c, p) => Object.assign({}, c, { price: p === undefined ? c.price : p });

  async function check(c) {
    curI = c; await apply(c); const o = await read(); runs++; cases[c.mode]++;
    same(o.body, 'result hidden for a valid case: ' + o.sub + ' | ' + o.hint);
    if (!o.body) return;
    let cc = c, L;
    if (c.mode === 'price') {
      const p = money(o.big); near(p, c.hidden, 'price for the payment', 1.6);
      cc = copyOf(c, p); L = lease(cc); near(L.pay, Number(c.targetT), 'payment at the displayed price', 0.012);
    } else if (c.mode === 'rate') {
      const mfc = (() => { const z = lease(Object.assign({}, c, { mf: 0, chg: undefined })); const base = c.taxMode === 'all' ? Number(c.targetT) : Number(c.targetT) / (1 + c.tax); return (base - z.dep) / (z.cap + z.resid); })();
      const shown = parseFloat(o.big); near(shown, mfc, 'money factor from the quote', 0.0000061);
      near(money(o.sub.replace(/.*Your payment of/, '')), Number(c.targetT), 'payment echoed');
      const am = o.sub.match(/APR of ([\d.,]+)%/); same(am && Math.abs(parseFloat(am[1].replace(/,/g, '')) - mfc * 2400) <= 0.0051, 'APR in the sub ' + o.sub);
      cc = Object.assign({}, c, { chg: undefined, mf: Number(shown.toFixed(5)) }); L = lease(Object.assign({}, c, { chg: undefined, mf: mfc }));
    } else { L = lease(c); near(money(o.big), L.pay, 'monthly payment'); }
        /* headline pieces */
    if (c.mode === 'pay') {
      same(o.lab === 'Monthly payment', 'label ' + o.lab);
      const bm = o.sub.match(/\$([\d,]+\.\d\d) before tax/); same(bm && Math.abs(parseFloat(bm[1].replace(/,/g, '')) - L.base) < 0.0101, 'before tax in sub ' + o.sub);
      near(money(o.sub.replace(/.*Due at signing/, '')), L.atSign, 'due at signing in sub');
    }
    const tm = o.tip.match(/\$([\d,]+\.\d\d) is the car losing value, \$([\d,]+\.\d\d) is the rent charge/); same(tm, 'tip text ' + o.tip);
    if (tm && c.mode !== 'rate') { near(parseFloat(tm[1].replace(/,/g, '')), L.dep, 'depreciation in tip'); near(parseFloat(tm[2].replace(/,/g, '')), L.rent, 'rent charge in tip'); }
    /* tables */
    const due = o.sign[o.sign.length - 1]; same(due && due[0] === 'Total due at signing', 'due total row'); if (due && c.mode !== 'rate') near(money(due[1]), L.atSign, 'due at signing table');
    const r0 = row(o.sign, 'First monthly payment'); if (r0 && c.mode !== 'rate') near(money(r0[1]), L.pay, 'first payment');
    same(!!row(o.sign, 'Cash down payment') === (c.down > 0), 'down row shown ' + c.down);
    same(!!row(o.sign, 'Fees paid at signing') === (!c.feesIn && c.acq + c.reg > 0), 'fees row');
    same(!!row(o.sign, 'Tax paid at signing') === (L.upTax > 0.0001), 'up tax row');
    same(!!row(o.sign, 'Security deposit, given back later') === (c.deposit > 0), 'deposit row');
    if (c.mode !== 'rate') {
      const cs = (l) => { const r = row(o.cost, l); return r ? money(r[1]) : NaN; };
      near(cs('Car losing value'), L.dep * c.term, 'depreciation total'); near(cs('Rent charge'), L.rent * c.term, 'rent total');
      near(cs('Total cost of the lease'), L.outlay, 'total cost'); near(cs('Cost of each month of driving'), L.outlay / c.term, 'cost per month');
      near(cs('If you buy it at the end, add'), L.buyout, 'buyout'); near(cs('Lease plus buying it'), L.outlay + L.buyout, 'lease plus buy');
      const taxTot = L.taxM * c.term + L.upTax; if (taxTot > 0.0001) near(cs('Tax'), taxTot, 'tax total'); else same(!row(o.cost, 'Tax'), 'tax row with no tax');
      near(L.rent * c.term, L.paid / (1 + (c.taxMode === 'all' ? 0 : c.tax)) - L.dep * c.term, 'Reg M rent charge identity', 0.02);
      /* buy */
      const apr = c.br !== undefined ? c.br : L.apr, B = buyLoan(cc, L, apr);
      const bp = row(o.buy, 'A month'); near(money(bp[1]), L.pay, 'lease payment in the buy table'); near(money(bp[2]), B.pay, 'loan payment');
      near(money(row(o.buy, 'Total cash paid')[2]), B.total, 'buy total'); near(money(row(o.buy, 'Total cash paid')[1]), L.outlay, 'lease total cash');
      near(money(row(o.buy, 'Paid at signing')[1]), L.atSign - c.deposit, 'lease paid at signing'); near(money(row(o.buy, 'Paid at signing')[2]), B.at, 'buy paid at signing');
      near(money(row(o.buy, 'Loan interest')[2]), B.int, 'loan interest', 0.02);
      if (c.rv !== undefined) {
        const cr = row(o.buy, 'Cost after the car’s worth'); same(cr, 'net cost row'); if (cr) { near(money(cr[2]), B.total - c.rv, 'buy cost after worth'); near(money(cr[1]), L.outlay, 'lease cost after'); }
        const X = cross(cc, L, B, c.rv); cases.cross++;
        if (!X.amb) {
          if (X.m === null) same(/costs less than buying through the whole term/.test(o.buyNote), 'cross: whole term ' + o.buyNote);
          else if (X.m === 0) same(/from the start/.test(o.buyNote), 'cross: from the start ' + o.buyNote);
          else same(new RegExp('until month ' + X.m + ';').test(o.buyNote), 'cross month ' + X.m + ' in: ' + o.buyNote);
        }
      } else { same(!row(o.buy, 'Cost after the car’s worth'), 'net row without a resale value'); same(/Type what the car would be worth/.test(o.buyNote), 'resale hint ' + o.buyNote); }
      same(c.br !== undefined ? !/uses the lease/.test(o.buyNote) : /uses the lease’s rate/.test(o.buyNote), 'loan rate note ' + o.buyNote);
      /* mileage */
      if (c.am) {
        cases.miles++; same(o.miVis, 'mileage shown');
        near(money(row(o.mi, 'Miles allowed over the lease')[1].replace(/^/, '$')), c.am * c.term / 12, 'allowed miles', 0.6);
        if (c.em) {
          const over = Math.max(0, c.em - c.am) * c.term / 12; near(money('$' + row(o.mi, 'Miles over the limit')[1]), over, 'miles over', 0.6);
          if (c.of) { near(money(row(o.mi, 'Extra mileage bill')[1]), over * c.of, 'mileage bill'); near(money(row(o.mi, 'Total cost with that bill')[1]), L.outlay + over * c.of, 'cost with bill'); }
          else same(!row(o.mi, 'Extra mileage bill'), 'bill row with no fee');
        }
      } else same(!o.miVis, 'mileage shown with no limit');
      /* ladder */
      const unit = Math.pow(10, Math.max(1, Math.floor(Math.log10(c.price) + 1e-12) - 1));
      const lp = (ch, q) => { const r = o.lad.find((x) => x[0] === ch); return r ? { r, pay: lease(q).pay } : null; };
      [['Price ' + '$' + fmtN(unit, 2).replace(/^([\d,]+)$/, '$1.00') + ' lower', copyOf(cc, Math.max(1, c.price - unit))]].forEach(([ch, q]) => { const z = lp(ch, q); if (z) near(money(z.r[1]), z.pay, 'ladder ' + ch); else bad('ladder row missing ' + ch + ' in ' + JSON.stringify(o.lad)); });
      const zf = lp('Money factor 0.0005 higher', Object.assign({}, cc, { chg: undefined, mf: L.mf + 0.0005 })); if (zf) near(money(zf.r[1]), zf.pay, 'ladder mf higher'); else bad('ladder mf higher missing');
    }
    /* field notes */
    const n = o.notes;
    same(/months? \(/.test(n.lsTN || ''), 'term note ' + n.lsTN);
    if (c.mode !== 'rate') same(c.rt === 'mf' ? new RegExp('APR of ' + fmtN(Number(c.mfT) * 2400, 2) + '%').test(n.lsRN || '') : c.rt === 'chg' ? new RegExp('rent charge over ' + c.term + ' months? is a money factor of ' + L.mf.toFixed(5)).test(n.lsRN || '') : new RegExp('money factor of ' + (Number(c.aprT) / 2400).toFixed(5)).test(n.lsRN || ''), 'rate note ' + n.lsRN);
    if (c.mode !== 'rate') same(/^.*[\d.]+% of \$[\d,]+\.\d\d = \$[\d,.]+ left at the end|is the value at the end/.test(n.lsResN || ''), 'residual note ' + n.lsResN);
    if (c.down > 0) same(/in cash is taken off/.test(n.lsDN || ''), 'down note ' + n.lsDN);
    if (c.tax > 0) same(/% tax/.test(n.lsXN || ''), 'tax note ' + n.lsXN);
    if (c.acq) same(/\$/.test(n.lsAqN || '') && (c.feesIn ? /added to the lease/ : /paid at signing/).test(n.lsAqN), 'fee note ' + n.lsAqN);
    same(c.mode === 'pay' || /You want \$/.test(n.lsTPN || ''), 'target note ' + n.lsTPN);
  }
  /* hand anchors */
  {
    const a = lease({ price: 50000, term: 36, mf: 0.00208, resMode: 'amt', res: 24000, down: 10000, tax: 0.07, taxMode: 'down', feesIn: true, acq: 0, reg: 0, trade: 0, owed: 0, rebate: 0, deposit: 0 });
    near(a.pay, 617.99, 'anchor calculator.net payment'); near(a.paid, 22247.78, 'anchor total of payments'); near(a.upTax, 700, 'anchor upfront tax');
    const b = buyLoan({ price: 50000, term: 36, down: 10000, tax: 0.07, feesIn: true, acq: 0, reg: 0, trade: 0, owed: 0, rebate: 0 }, a, 4.992); near(b.pay, 1198.69, 'anchor loan payment'); near(b.total, 56652.92, 'anchor buy total');
    const o = lease({ price: 28000, msrp: 30000, term: 36, mf: 0.001, resMode: 'pct', res: 60, down: 2000, tax: 0.06, taxMode: 'pay', feesIn: true, acq: 300, reg: 1000, trade: 5000, owed: 0, rebate: 0, deposit: 0 }); near(o.pay, 169.33, 'anchor Omnicalculator');
    await apply({ mode: 'pay', rt: 'mf', resMode: 'amt', taxMode: 'down', feesIn: true, priceT: '50000', term: 36, mfT: '0.00208', resT: '24000', down: 10000, taxT: '7' });
    const p = await read(); runs++; near(money(p.big), 617.99, 'page anchor payment'); near(money(row(p.buy, 'Total cash paid')[2]), 56652.92, 'page anchor buy total'); near(money(row(p.cost, 'Lease plus buying it')[1]), 58627.78, 'page anchor own after lease');
    await apply({ mode: 'pay', rt: 'mf', resMode: 'pct', taxMode: 'pay', feesIn: true, priceT: '28000', msrpT: '30000', term: 36, mfT: '0.001', resT: '60', down: 2000, taxT: '6', acq: 300, reg: 1000, trade: 5000 });
    const q = await read(); runs++; near(money(q.big), 169.33, 'page anchor Omnicalculator');
  }
  for (let k = 0; k < 200; k++) { const c = mk(); await check(c); }
  curI = null;
  /* specific edge cases */
  const base = { mode: 'pay', rt: 'mf', resMode: 'pct', taxMode: 'pay', feesIn: true, priceT: '36000', price: 36000, term: 36, mfT: '0.0025', mf: 0.0025, resT: '60', res: 60, down: 0, tax: 0, taxT: '', acq: 0, reg: 0, trade: 0, owed: 0, rebate: 0, deposit: 0 };
  await check(Object.assign({}, base, { term: 1, resT: '10', res: 10 }));
  await check(Object.assign({}, base, { term: 120, mfT: '0', mf: 0 }));
  await check(Object.assign({}, base, { resT: '0', res: 0 }));
  await check(Object.assign({}, base, { owed: 9000, trade: 0 }));
  await check(Object.assign({}, base, { trade: 2000, owed: 9000, acq: 795, reg: 400, down: 1000, tax: 0.07, taxT: '7', taxMode: 'down' }));
  await check(Object.assign({}, base, { price: 1000, priceT: '1000', resT: '50', res: 50 }));
  await check(Object.assign({}, base, { price: 10000, priceT: '10000' }));
  /* impossible and odd combinations */
  const st = async (c, f) => { await apply(Object.assign({}, base, c)); const o = await read(); runs++; f(o); };
  await st({ resT: '100', res: 100 }, (o) => same(!o.body && /must be less than the price/.test(o.sub) && /worth .* at the end/.test(o.hint), 'residual 100% of the price must say so: ' + o.sub + ' | ' + o.hint));
  await st({ down: 25000 }, (o) => same(o.body && /left out for now/.test(o.hint) && /add up to more/.test(o.hint), 'huge down payment: ' + o.hint));
  await st({ mode: 'rate', targetT: '100' }, (o) => same(!o.body && /below the car/.test(o.sub) && /loses \$/.test(o.hint), 'quote below depreciation: ' + o.sub + ' | ' + o.hint));
  await st({ mode: 'price', targetT: '450', mf: 0.0025 }, (o) => same(o.body && /^\$/.test(o.big), 'price for payment shows a price ' + o.big));
  /* prerequisites and partners */
  const alone = async (id, val, id2, re, extra) => { await ctx.eval([C('lsClear'), ADVON, S(id, val)].concat(extra || []).join(';') + ';1'); const o = await read(); runs++; same(re.test(o.notes[id2] || ''), id + ' alone must explain what is missing (' + id2 + '): ' + (o.notes[id2] || '(empty)')); };
  await alone('lsEM', '13500', 'lsEMN', /Type the miles the lease allows/);
  await alone('lsOF', '0.25', 'lsOFN', /Type the allowed and expected miles/);
  await alone('lsAM', '12000', 'lsAMN', /Type the lease term too/);
  await alone('lsTr', '5000', 'lsTrN', /Type what you still owe/);
  await alone('lsOw', '3000', 'lsOwN', /Type the trade-in value too/);
  await alone('lsRV', '21000', 'lsRVN', /would be worth \$21,000\.00/);
  await alone('lsBR', '6.5', 'lsBRN', /6\.5% loan/);
  await alone('lsM', '38000', 'lsMN', /The residual is worked out on \$38,000\.00/);
  await alone('lsD', '2000', 'lsDN', /\$2,000\.00 in cash is taken off/);
  await alone('lsX', '6', 'lsXN', /6% tax is added to each payment/);
  await alone('lsRb', '1000', 'lsRbN', /taken off what you lease/);
  await alone('lsDp', '500', 'lsDpN', /given back at the end/);
  await alone('lsAq', '795', 'lsAqN', /added to the lease/);
  await alone('lsRg', '400', 'lsRgN', /added to the lease/);
  await alone('lsP', '36000', 'lsPN', /worked out on \$36,000\.00/);
  await alone('lsT', '36', 'lsTN', /36 months \(3 years\)/);
  await alone('lsR', '0.0025', 'lsRN', /APR of 6%/);
  await alone('lsR', '2900', 'lsRN', /Type the price, term and residual/, [G('lsRT', 'chg')]);
  await alone('lsRes', '60', 'lsResN', /60% of the sticker price/);
  await ctx.eval([C('lsClear'), G('lsMode', 'price'), S('lsTP', '450')].join(';') + ';1'); { const o = await read(); runs++; same(/You want \$450\.00 a month/.test(o.notes.lsTPN || ''), 'target payment note ' + o.notes.lsTPN); }
  /* half-typed optional fields keep the result */
  for (const [id, v] of [['lsD', '.'], ['lsX', '.'], ['lsAM', '.'], ['lsRV', 'abc'], ['lsBR', '200']]) {
    await apply(base); await ctx.eval(ADVON + ';' + S(id, v) + ';1'); const o = await read(); runs++;
    same(o.body && /left out for now/.test(o.hint), id + ' "' + v + '" must keep the result and say so: ' + o.hint);
  }
  /* currency */
  await apply(base); await ctx.eval(S('lsCur', 'EUR') + ';1'); { const e = await read(); runs++; same(/€/.test(e.big), 'euro display ' + e.big); await ctx.eval(S('lsCur', 'USD') + ';1'); }
  same(cases.price >= 20 && cases.rate >= 20 && cases.pay >= 60, 'modes not exercised ' + JSON.stringify(cases)); same(cases.cross >= 15 && cases.miles >= 15, 'cross/miles not exercised ' + JSON.stringify(cases));
  return { runs, fails };
};
