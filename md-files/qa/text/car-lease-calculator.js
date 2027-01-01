/* FINAL GATE script for car-lease-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content is re-derived by DRIVING THE TOOL (inputs typed, results read) and found in the page text.
   extremes:   one month, ten years, a one dollar car, a nine-figure car, zero money factor, zero and near-100% residual, negative equity, fees rolled in or paid, against a closed form typed here.
   visual:     share bar widths, chart lines (end points, scale), sticky bar, text size, re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x), $0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const S = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', G = (id, v) => '__qa.seg("' + id + '","' + v + '")', C = (id) => '__qa.click("' + id + '")';
  const ADVON = '(function(){var a=document.getElementById("lsAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()';
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("lsBig"),sub:g("lsSub"),tip:g("lsTip"),hint:g("lsHint"),mval:g("lsMVal"),sign:rows("lsSignT"),cost:rows("lsCostT"),mi:rows("lsMiT"),buy:rows("lsBuyT"),buyNote:g("lsBuyNote"),lad:rows("lsLadT"),' +
    'page:(document.querySelector(".content")||document.body).textContent.replace(/\\s+/g," ")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const row = (rows, label) => rows.find((r) => r[0] === label);
  async function put(o) {
    const a = [C('lsClear'), ADVON, G('lsMode', o.mode || 'pay'), G('lsRT', o.rt || 'mf'), G('lsS', o.rs || 'pct'), G('lsTX', o.tx || 'pay'), G('lsFee', o.fee || 'in')];
    [['lsP', o.p], ['lsTP', o.tp], ['lsT', o.t], ['lsR', o.r], ['lsRes', o.res], ['lsM', o.m], ['lsD', o.d], ['lsX', o.x], ['lsAq', o.aq], ['lsRg', o.rg], ['lsTr', o.tr], ['lsOw', o.ow], ['lsRb', o.rb], ['lsDp', o.dp], ['lsAM', o.am], ['lsEM', o.em], ['lsOF', o.of], ['lsBR', o.br], ['lsRV', o.rv]].forEach(([id, v]) => { if (v !== undefined) a.push(S(id, v)); });
    await ctx.eval(a.join(';') + ';1'); runs++; return read();
  }
  /* independent model */
  const lease = (c) => {
    const fees = (c.acq || 0) + (c.reg || 0), eq = (c.trade || 0) - (c.owed || 0), fin = c.fin !== false;
    const cap = c.price + (fin ? fees : 0) + Math.max(0, -eq) - (c.down || 0) - Math.max(0, eq) - (c.rebate || 0);
    const resid = c.resMode === 'amt' ? c.res : (c.msrp || c.price) * c.res / 100, dep = (cap - resid) / c.term, rent = (cap + resid) * c.mf, base = dep + rent, tx = c.tax || 0;
    const taxM = c.taxMode === 'all' ? 0 : base * tx, up = c.taxMode === 'all' ? base * tx * c.term : c.taxMode === 'down' ? (c.down || 0) * tx : 0, pay = base + taxM;
    const feesAt = fin ? 0 : fees, atSign = (c.down || 0) + feesAt + pay + up;
    return { cap, resid, dep, rent, base, pay, atSign, paid: pay * c.term, up, taxM, outlay: (c.down || 0) + Math.max(0, eq) + feesAt + up + pay * c.term };
  };
  const loan = (c, apr) => {
    const fees = (c.acq || 0) + (c.reg || 0), eq = (c.trade || 0) - (c.owed || 0), fin = c.fin !== false;
    const P = Math.max(0, c.price + (fin ? fees : 0) + Math.max(0, -eq) - (c.down || 0) - Math.max(0, eq) - (c.rebate || 0)), r = apr / 1200, pay = P === 0 ? 0 : r === 0 ? P / c.term : P * r / (1 - Math.pow(1 + r, -c.term));
    const cash0 = (c.down || 0) + (fin ? 0 : fees) + c.price * (c.tax || 0) + Math.max(0, eq);
    return { P, pay, total: cash0 + pay * c.term, cash0 };
  };

  /* ======== 1. text vs tool ======== */
  const A = { price: 50000, term: 36, mf: 0.00208, resMode: 'amt', res: 24000, down: 10000, tax: 0.07, taxMode: 'down' };
  let a = await put({ p: 50000, t: 36, r: 0.00208, rs: 'amt', res: 24000, d: 10000, x: 7, tx: 'down', br: 4.992 });
  const page = a.page;
  const has = (s, msg) => ok('textVsTool', page.indexOf(s) >= 0, 'page text lacks ' + s + ' (' + msg + ')');
  near('textVsTool', money(a.big), 617.99, 0.005, 'worked example A payment on the tool'); has('$617.99', 'A payment');
  const la = lease(A); near('textVsTool', la.dep, 444.44, 0.005, 'A depreciation'); has('$444.44', 'A depreciation'); has('$133.12', 'A rent'); has('$40.43', 'A monthly tax'); has('$700.00', 'A tax on down');
  near('textVsTool', money(row(a.sign, 'Total due at signing')[1]), 11317.99, 0.005, 'A due at signing'); has('$11,317.99', 'A due at signing');
  near('textVsTool', money(row(a.buy, 'A month')[1]), 617.99, 0.005, 'A lease payment in the buy table');
  has('$22,247.78', 'A total of payments'); has('$58,627.78', 'A lease plus buy'); near('textVsTool', money(row(a.cost, 'Lease plus buying it')[1]), 58627.78, 0.005, 'A lease plus buying it on the tool');
  const ba = loan(Object.assign({}, A, { fin: true }), 4.992); has('$1,198.69', 'A loan payment'); has('$56,652.92', 'A buy total'); near('textVsTool', money(row(a.buy, 'A month')[2]), 1198.69, 0.02, 'A loan payment on the tool'); near('textVsTool', money(row(a.buy, 'Total cash paid')[2]), 56652.92, 0.05, 'A buy total on the tool'); has('$3,500', 'A buy tax');
  near('textVsTool', la.paid, 22247.78, 0.01, 'A 36 payments');

  /* example B: the button */
  await ctx.eval(C('lsEx') + ';1'); let b = await read(); runs++;
  const X = { price: 36000, msrp: 38000, term: 36, mf: 0.0025, res: 60, down: 2000, tax: 0.06, acq: 795, reg: 400 }, lx = lease(X);
  near('textVsTool', money(b.big), lx.pay, 0.006, 'example payment'); has($$(lx.pay), 'example payment'); has('$518.65', 'lead payment');
  const tm = b.tip.match(/\$([\d,.]+) is the car losing value, \$([\d,.]+) is the rent charge and \$([\d,.]+) is tax/); ok('textVsTool', !!tm, 'tip text ' + b.tip);
  if (tm) { has('$' + tm[1], 'FAQ depreciation'); has('$' + tm[2], 'FAQ rent'); has('$' + tm[3], 'FAQ tax'); }
  near('textVsTool', money(row(b.sign, 'Total due at signing')[1]), lx.atSign, 0.006, 'example due at signing'); has($$(lx.atSign), 'due at signing FAQ'); has('$2,000', 'down in FAQ');
  const lowMf = lease(Object.assign({}, X, { mf: 0.002 })), lowP = lease(Object.assign({}, X, { price: 35000 }));
  has($$(lowMf.pay), 'payment with a lower money factor'); has($$(lowP.pay), 'payment with $1,000 off');
  const lad = b.lad; near('textVsTool', money(row(lad, 'Money factor 0.0005 lower')[1]), lowMf.pay, 0.006, 'ladder lower MF'); near('textVsTool', money(row(lad, 'Price $1,000.00 lower')[1]), lowP.pay, 0.006, 'ladder price');
  const bx = loan(X, 6.5); has($$(bx.total), 'buy total cash'); has($$(bx.total - 21000), 'buy total after resale'); has($$(lx.outlay), 'lease cost');
  near('textVsTool', money(row(b.buy, 'Total cash paid')[2]), bx.total, 0.05, 'example buy total'); near('textVsTool', money(row(b.buy, 'Total cash paid')[1]), lx.outlay, 0.006, 'example lease total');
  ok('textVsTool', /costs less than buying through the whole term/.test(b.buyNote), 'example says leasing costs less the whole way: ' + b.buyNote);
  has('4,500 extra miles', 'extra miles'); near('textVsTool', money(row(b.mi, 'Extra mileage bill')[1]), 1125, 0.006, 'mileage bill'); has('$1,125.00', 'mileage bill');
  const nofee = lease(Object.assign({}, X, { acq: 0, reg: 0 })); has($$(nofee.pay), 'payment without fees');
  const fat = lease(Object.assign({}, X, { fin: false })); has($$(fat.atSign), 'due at signing with fees paid'); has($$(fat.pay), 'payment with fees paid');
  const up1 = lease(Object.assign({}, X, { down: 3000 })); has($$(lx.pay - up1.pay).replace('$', ''), 'per $1,000 down');
  /* price for a payment */
  let pr = await put({ mode: 'price', tp: 450, t: 36, r: 0.0025, res: 60, m: 38000, d: 2000, x: 6, aq: 795, rg: 400 }); has($0(money(pr.big)), 'price for $450'); near('textVsTool', money(pr.big), 33861, 1, 'price for the payment');
  /* rate from a quote */
  let rq = await put({ mode: 'rate', tp: 480, p: 36000, t: 36, res: 60, m: 38000, d: 2000, x: 6, aq: 795, rg: 400 }); has(parseFloat(rq.big).toFixed(5), 'implied money factor'); const ap = (rq.sub.match(/APR of ([\d.]+)%/) || [])[1]; has(ap + '%', 'implied APR');
  near('textVsTool', parseFloat(rq.big), 0.00187, 0.000006, 'implied money factor'); near('textVsTool', parseFloat(ap), 4.49, 0.006, 'implied APR');
  has('0.00250 is an APR of 6%', 'MF rule'); has('0.00125 is 3%', 'MF rule 2');

  /* ======== 2. extremes ======== */
  const cases = [
    { c: { price: 36000, term: 1, mf: 0.0025, res: 50, resMode: 'pct' }, u: { p: 36000, t: 1, r: 0.0025, res: 50 } },
    { c: { price: 36000, term: 120, mf: 0.0025, res: 5, resMode: 'pct' }, u: { p: 36000, t: 120, r: 0.0025, res: 5 } },
    { c: { price: 36000, term: 36, mf: 0, res: 60, resMode: 'pct' }, u: { p: 36000, t: 36, r: 0, res: 60 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 0, resMode: 'pct' }, u: { p: 36000, t: 36, r: 0.0025, res: 0 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 99, resMode: 'pct' }, u: { p: 36000, t: 36, r: 0.0025, res: 99 } },
    { c: { price: 1, term: 24, mf: 0.001, res: 50, resMode: 'pct' }, u: { p: 1, t: 24, r: 0.001, res: 50 } },
    { c: { price: 999999999, term: 36, mf: 0.0025, res: 60, resMode: 'pct' }, u: { p: 999999999, t: 36, r: 0.0025, res: 60 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 60, resMode: 'pct', owed: 9000 }, u: { p: 36000, t: 36, r: 0.0025, res: 60, ow: 9000 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 60, resMode: 'pct', trade: 5000, owed: 1000, tax: 0.08, taxMode: 'all' }, u: { p: 36000, t: 36, r: 0.0025, res: 60, tr: 5000, ow: 1000, x: 8, tx: 'all' } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 60, resMode: 'pct', acq: 995, reg: 300, fin: false, tax: 0.07 }, u: { p: 36000, t: 36, r: 0.0025, res: 60, aq: 995, rg: 300, fee: 'at', x: 7 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 60, resMode: 'pct', down: 0 } /* a down payment above what the lease costs is left out with a hint */, u: { p: 36000, t: 36, r: 0.0025, res: 60, d: 30000 } },
    { c: { price: 36000, term: 36, mf: 0.0025, res: 21000, resMode: 'amt', rebate: 1500, tax: 0.0625, taxMode: 'down', down: 500 }, u: { p: 36000, t: 36, r: 0.0025, res: 21000, rs: 'amt', rb: 1500, x: 6.25, tx: 'down', d: 500 } }
  ];
  for (const k of cases) {
    const o = await put(k.u), L = lease(k.c);
    near('extremes', money(o.big), L.pay, 0.0101 + Math.abs(L.pay) * 1e-9, 'payment ' + JSON.stringify(k.u));
    const due = row(o.sign, 'Total due at signing'); if (due) near('extremes', money(due[1]), L.atSign, 0.0101 + L.atSign * 1e-9, 'due at signing ' + JSON.stringify(k.u));
  }
  /* round trips: price for the payment and back */
  for (const t of [12, 24, 36, 48, 60]) {
    const o = await put({ p: 31000, t, r: 0.0021, res: 55, d: 1500, x: 7.25, aq: 595 }), pay = money(o.big);
    const p2 = await put({ mode: 'price', tp: pay, t, r: 0.0021, res: 55, m: 31000, d: 1500, x: 7.25, aq: 595 });
    near('extremes', money(p2.big), 31000, 0.6, 'price for the payment round trip, term ' + t);
  }
  const bad = await put({ p: 36000, t: 36, r: 0.0025, res: 100 }); ok('extremes', bad.big === '—' && /must be less than the price/.test(bad.sub), 'residual 100% of the price must be refused, got ' + bad.big + ' / ' + bad.sub);
  const z = await put({ p: 36000, t: 0, r: 0.0025, res: 60 }); ok('extremes', z.big === '—', 'term 0 must give no result');
  const big = await put({ p: 1e15, t: 36, r: 0.0025, res: 60 }); ok('extremes', big.big === '—' || /\d/.test(big.big), 'a huge price must not break the page: ' + big.big);

  /* ======== 3. visual ======== */
  const v = await put({ p: 36000, t: 36, r: 0.0025, res: 60, m: 38000, d: 2000, x: 6, aq: 795, rg: 400, br: 6.5, rv: 21000, am: 12000, em: 13500, of: 0.25 }), Lv = lease(X);
  const geo = JSON.parse(await ctx.eval('JSON.stringify((function(){var w=function(c){var e=document.querySelector("#lsBar ."+c);return e?parseFloat(e.style.width):0};var p=function(c){var e=document.querySelector("#chartPoly ."+c);return e};' +
    'var poly=function(c){var e=document.querySelector("#lsChart polyline."+c);if(!e)return null;return e.getAttribute("points").split(" ").map(function(s){return s.split(",").map(Number)})};' +
    'var svg=document.querySelector("#lsChart svg");var fs=[].map.call(document.querySelectorAll("#lsChart text"),function(t){return parseFloat(getComputedStyle(t).fontSize)*(svg.getBoundingClientRect().width/svg.viewBox.baseVal.width)});' +
    'var all=[].map.call(document.querySelectorAll(".card,.content,table,.ls-key"),function(e){return parseFloat(getComputedStyle(e).fontSize)});' +
    'return {p:w("ls-p"),i:w("ls-i"),t:w("ls-t"),lease:poly("ls-l-lease"),buy:poly("ls-l-buy"),net:poly("ls-l-net"),minFs:Math.min.apply(null,fs),cw:svg.getBoundingClientRect().width,minBody:Math.min.apply(null,all),mval:document.getElementById("lsMVal").textContent,mlab:document.getElementById("lsMLab").textContent}})())'));
  runs++;
  const tot = Lv.base + Lv.taxM;
  near('visual', geo.p, Lv.dep / Lv.pay * 100, 0.01, 'bar: car losing value share'); near('visual', geo.i, Lv.rent / Lv.pay * 100, 0.01, 'bar: rent charge share'); near('visual', geo.t, (Lv.pay - Lv.base) / Lv.pay * 100, 0.01, 'bar: tax share');
  near('visual', geo.p + geo.i + geo.t, 100, 0.02, 'bar adds up to 100%');
  ok('visual', !!geo.lease && geo.lease.length === 37, 'lease line has a point for every month 0..36: ' + (geo.lease && geo.lease.length));
  if (geo.lease) {
    near('visual', geo.lease[geo.lease.length - 1][0], 328, 0.11, 'lease line ends at the right edge'); near('visual', geo.lease[0][0], Math.min.apply(null, geo.lease.map((p) => p[0])), 0.01, 'lease line starts on the left');
    const bx2 = loan(X, 6.5), top = Math.max(Lv.outlay, bx2.total), y = (val) => 14 + 184 - val / top * 184;
    near('visual', geo.lease[geo.lease.length - 1][1], y(Lv.outlay), 0.12, 'lease line ends at the lease total'); near('visual', geo.buy[geo.buy.length - 1][1], y(bx2.total), 0.12, 'buy line ends at the buy total');
    near('visual', geo.lease[0][1], y(X.down + 0 + 0 + (X.down * 0)), 0.2, 'lease line starts at the money paid up front');
  }
  ok('visual', !!geo.net, 'net line drawn with a resale value');
  ok('visual', geo.minFs >= 11, 'chart text renders at ' + geo.minFs.toFixed(1) + 'px'); ok('visual', geo.cw > 200, 'chart width ' + geo.cw); ok('visual', geo.minBody >= 11, 'smallest text ' + geo.minBody);
  near('visual', money(v.mval), money(v.big), 0.0, 'sticky bar equals the headline'); ok('visual', /payment/i.test(geo.mlab), 'sticky label ' + geo.mlab);
  return { fails, cats, runs };
};
