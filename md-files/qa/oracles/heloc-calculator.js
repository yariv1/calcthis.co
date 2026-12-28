/* ORACLE for heloc-calculator: an INDEPENDENT re-implementation (never CalcThis.hcEngine). Typed from the definitions: draw period = interest only (balance x rate / 12) plus any extra principal; repayment payment =
   B i (1+i)^n / ((1+i)^n - 1) over the months left at the rate then in force (i = rate / 12), worked out again when the rate changes; annual fee in months 1, 13, ... of the draw period; APR = 12 x the monthly rate that discounts
   payments and fees to the money received after up-front fees; largest line = value x LTV - mortgage; DTI = (debts + payment) / income; home equity loan = level payment at a fixed rate.
   Anchors typed by hand (calculator.net, 50,000 at 8%, 5 years draw, 15 years repayment): draw payment 333.33, repayment payment 477.83, total of 240 payments 106,008.69, total interest 56,008.69. */
module.exports = async function (ctx) {
  let seed = 20261229; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const sameish = (a, b) => { const na = a.match(/[\d,]+\.\d\d/g) || [], nb = b.match(/[\d,]+\.\d\d/g) || []; if (na.length !== nb.length || !na.length) return false; if (a.replace(/[\d,]+\.\d\d/g, '#') !== b.replace(/[\d,]+\.\d\d/g, '#')) return false; return na.every((x, k) => Math.abs(parseFloat(x.replace(/,/g, '')) - parseFloat(nb[k].replace(/,/g, ''))) <= 0.0101); };
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp && !(typeof got === 'string' && typeof exp === 'string' && sameish(got, exp))) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const monies = (t) => (String(t).replace(/,/g, '').match(/(−|-)?\$[\d.]+/g) || []).map((s) => (/^(−|-)/.test(s) ? -1 : 1) * parseFloat(s.replace(/^(−|-)?\$/, '')));
  const money = (t) => { const a = monies(t); return a.length ? a[0] : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const grp = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, w) => grp(n, 0) + ' ' + w + (n === 1 ? '' : 's');
  const termText = (m) => { const y = Math.floor(m / 12), mm = m - 12 * y; if (y === 0) return plural(mm, 'month'); return plural(y, 'year') + (mm ? ' ' + plural(mm, 'month') : ''); };
  const usd = (x) => (x < -0.005 ? '−' : '') + '$' + grp(Math.abs(x) < 0.005 ? 0 : Math.abs(x), 2);
  const pcs = (x) => { const neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'var pl=function(sel){var e=document.querySelector(sel);return e?e.getAttribute("points").split(" ").length:0};var n={};' +
    '["hcBalNote","hcRateNote","hcDrawNote","hcRepNote","hcFeePNote","hcFeeNote","hcAnnNote","hcExtraNote","hcDrawsNote","hcAdjNote","hcAdjFNote","hcAdjENote","hcCapNote","hcValNote","hcMortNote","hcLtvNote","hcIncNote","hcDebtNote","hcHeRNote","hcHeYNote","hcChartKey","hcShockKey","hcLineKey","hcDtiKey","hcHeKey","hcSchKey"].forEach(function(i){n[i]=g(i)});' +
    'return {lab:g("hcLab"),big:g("hcBig"),sub:g("hcSub"),tip:g("hcTip"),hint:g("hcHint"),mlab:g("hcMLab"),mval:g("hcMVal"),body:document.getElementById("hcBody").style.display!=="none",' +
    'num:rows("hcNumT"),shock:rows("hcShockT"),line:rows("hcLineT"),dti:rows("hcDtiT"),he:rows("hcHeTbl"),sch:rows("hcSchT"),lineV:vis("hcLineWrap"),dtiV:vis("hcDtiWrap"),heV:vis("hcHeWrap"),everyV:vis("hcEveryW"),everyT:g("hcEvery"),' +
    'bal:pl("#hcChart .hc-bal"),pay:pl("#hcChart .hc-pay"),cap:pl("#hcChart .hc-pay-cap"),shk:document.querySelectorAll("#hcChart .hc-shock").length,notes:n,drawLab:g("hcDrawLab"),repLab:g("hcRepLab"),adjFLab:g("hcAdjFLab"),adjELab:g("hcAdjELab"),shockHead:[].map.call(document.querySelectorAll("#hcShockT thead th"),function(c){return c.textContent.trim()})}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("hcAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const row = (rows, label) => rows.find((r) => r.t[0].indexOf(label) === 0);
  const cell = (rows, label, col) => { const r = row(rows, label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  /* month ledger typed from the definitions */
  const own = (p, rateOf) => {
    const N = p.nD + p.nR; let owe = p.bal, pmt = 0, drawn = p.bal, tI = 0, tP = 0, annN = 0;
    const pay = [0], intr = [0], prin = [0], bal = [p.bal], flow = [p.bal - p.U];
    for (let m = 1; m <= N; m++) {
      const r = rateOf(m), i = r / 12; flow[m] = 0; let fee = 0, paid, ip, pr;
      if (m <= p.nD) {
        if (p.draws[m]) { owe += p.draws[m]; drawn += p.draws[m]; flow[m - 1] += p.draws[m]; }
        if (m % 12 === 1) { fee = p.A; annN++; }
        ip = owe * i; pr = Math.min(p.extra, owe); owe -= pr; paid = ip + pr;
      } else {
        const left = N - m + 1;
        if (m === p.nD + 1 || r !== rateOf(m - 1)) pmt = i === 0 ? owe / left : owe * i * Math.pow(1 + i, left) / (Math.pow(1 + i, left) - 1);
        ip = owe * i;
        if (m === N) { pr = owe; paid = owe + ip; owe = 0; } else { paid = pmt; pr = paid - ip; owe -= pr; }
      }
      pay.push(paid); intr.push(ip); prin.push(pr); bal.push(owe); flow[m] -= paid + fee; tI += ip; tP += paid;
    }
    /* APR: bisect the monthly rate that discounts the cash flows to zero */
    let apr = null; const pv = (x) => flow.reduce((s, c, t) => s + c / Math.pow(1 + x, t), 0);
    if (flow[0] > 0) { if (Math.abs(pv(0)) < 1e-9) apr = 0; else if (pv(1) > 0) { let lo = 0, hi = 1; for (let k = 0; k < 120; k++) { const mid = (lo + hi) / 2; if (pv(mid) < 0) lo = mid; else hi = mid; } apr = 12 * (lo + hi) / 2; } }
    return { N, pay, intr, prin, bal, tI, tP, drawn, annN, fees: p.U + p.A * annN, apr };
  };
  const apply = async (i) => {
    await ctx.click('hcClear');
    const a = [sseg('hcTU', i.tu), sset('hcLtv', i.ltv || '80'), sset('hcBal', i.bal), sset('hcRate', i.rate), sset('hcDraw', i.draw), sset('hcRep', i.rep)];
    ['hcFeeP', 'hcFee', 'hcAnn', 'hcExtra', 'hcDraws', 'hcAdj', 'hcAdjF', 'hcAdjE', 'hcCap', 'hcVal', 'hcMort', 'hcInc', 'hcDebt', 'hcHeR', 'hcHeY'].forEach((k) => { if (i[k] !== undefined) a.push(sset(k, i[k])); });
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const tf = i.tu === 'years' ? 12 : 1, B = Number(i.bal), r = Number(i.rate) / 100;
    const nD = Math.max(1, Math.round(Number(i.draw) * tf)), nR = Math.max(1, Math.round(Number(i.rep) * tf));
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    eq(o.drawLab, 'Draw period in ' + i.tu, tag + ' draw label'); eq(o.repLab, 'Repayment period in ' + i.tu, tag + ' rep label');
    const feeUp = (i.hcFeeP !== undefined ? B * Number(i.hcFeeP) / 100 : 0) + (i.hcFee !== undefined ? Number(i.hcFee) : 0), A = i.hcAnn === undefined ? 0 : Number(i.hcAnn), extra = i.hcExtra === undefined ? 0 : Number(i.hcExtra);
    const draws = {}; (i.drawList || []).forEach((d) => { draws[d[1]] = (draws[d[1]] || 0) + d[0]; });
    const adj = i.hcAdj === undefined ? 0 : Number(i.hcAdj) / 100, adjOn = adj !== 0;
    const F = i.hcAdjF === undefined ? 12 : Math.max(1, Math.round(Number(i.hcAdjF) * tf)), Ev = i.hcAdjE === undefined ? 12 : Math.max(1, Math.round(Number(i.hcAdjE) * tf));
    const cap = i.hcCap === undefined ? null : Number(i.hcCap) / 100;
    const rateOf = (m) => { let k = 0; if (adjOn && m > F) k = Math.floor((m - F - 1) / Ev) + 1; let x = r + k * adj; if (cap !== null) x = Math.min(x, Math.max(cap, r)); return Math.max(0, x); };
    const worstOf = (m) => (cap !== null && cap > r + 1e-12 && m > F ? cap : r);
    const p = { bal: B, nD, nR, extra, draws, U: feeUp, A };
    const S = own(p, rateOf), wOn = cap !== null && cap > r + 1e-12, W = wOn ? own(p, worstOf) : null, N = S.N;
    const d1 = S.pay[1], dLast = S.pay[nD], r1 = S.pay[nD + 1]; let dMax = 0, rMax = 0;
    for (let k = 1; k <= nD; k++) dMax = Math.max(dMax, S.pay[k]); for (let k = nD + 1; k <= N; k++) rMax = Math.max(rMax, S.pay[k]);
    eq(o.lab, 'Monthly payment during the draw period', tag + ' label');
    eq(o.big, usd(d1), tag + ' headline'); eq(o.sub, 'Then ' + usd(r1) + ' a month for ' + termText(nR) + '. Total interest ' + usd(S.tI) + '.', tag + ' subline');
    const jump = r1 - dLast;
    eq(o.tip, jump > 0.005 ? 'When the draw period ends, your payment goes from ' + usd(dLast) + ' to ' + usd(r1) + ': ' + usd(jump) + ' more a month' + (dLast > 0 ? ' (' + pcs(jump / dLast * 100) + ' more)' : '') + '.' : (jump < -0.005 ? 'When the draw period ends, your payment goes from ' + usd(dLast) + ' to ' + usd(r1) + ': ' + usd(-jump) + ' less a month.' : 'Your payment stays at ' + usd(r1) + ' when the draw period ends.'), tag + ' tip');
    /* numbers */
    near(money(cell(o.num, 'Balance you borrow')), B, tag + ' balance row');
    const dsum = Object.keys(draws).reduce((s, k) => s + draws[k], 0);
    if (dsum > 0) near(money(cell(o.num, 'Extra draws')), dsum, tag + ' extra draws'); else { cmp++; if (row(o.num, 'Extra draws')) bad(tag + ' extra draws row without draws'); }
    eq(cell(o.num, 'Draw period'), termText(nD), tag + ' draw term'); eq(cell(o.num, 'Repayment period'), termText(nR), tag + ' repay term');
    near(money(cell(o.num, 'Payment during the draw period')), d1, tag + ' draw payment'); near(money(cell(o.num, 'Payment in the repayment period')), r1, tag + ' repay payment');
    if (dMax - d1 > 0.005 + 1e-9) near(money(cell(o.num, 'Highest payment during the draw period')), dMax, tag + ' highest draw'); else if (dMax - d1 < 0.005 - 1e-9) { cmp++; if (row(o.num, 'Highest payment during')) bad(tag + ' highest draw row though flat'); }
    if (rMax - r1 > 0.005 + 1e-9) near(money(cell(o.num, 'Highest payment in the repayment period')), rMax, tag + ' highest repay'); else if (rMax - r1 < 0.005 - 1e-9) { cmp++; if (row(o.num, 'Highest payment in the repayment')) bad(tag + ' highest repay row though flat'); }
    near(money(cell(o.num, 'Total payments')), S.tP, tag + ' total payments'); near(money(cell(o.num, 'Total interest')), S.tI, tag + ' total interest');
    near(S.tP - S.drawn, S.tI, tag + ' interest = payments - borrowed (oracle self check)', 1e-6 + S.tP * 1e-12);
    if (S.fees > 0) {
      if (feeUp > 0) near(money(cell(o.num, 'Up-front fees')), feeUp, tag + ' up-front fees'); else { cmp++; if (row(o.num, 'Up-front fees')) bad(tag + ' up-front row without fee'); }
      if (A > 0) near(money(cell(o.num, 'Annual fees')), A * S.annN, tag + ' annual fees'); else { cmp++; if (row(o.num, 'Annual fees')) bad(tag + ' annual row without fee'); }
      near(money(cell(o.num, 'Total cost of borrowing')), S.tI + S.fees, tag + ' total cost');
      const ar = cell(o.num, 'APR including fees'); if (S.apr === null) eq(ar, 'Not defined: the fees are as large as the balance', tag + ' apr undefined'); else near(pct(ar), Math.round(S.apr * 10000) / 100, tag + ' APR', 0.0051 + S.apr * 100 * 1e-8);
    } else { cmp++; if (row(o.num, 'Total cost of borrowing') || row(o.num, 'APR including fees')) bad(tag + ' fee rows without fees'); }
    /* shock */
    eq(o.shockHead.length, wOn ? 3 : 2, tag + ' shock columns'); if (wOn) eq(o.shockHead[2], 'If the rate reaches the cap', tag + ' shock head');
    const rf = (x) => pcs(x * 100);
    eq(cell(o.shock, 'Rate in the first repayment month'), rf(rateOf(nD + 1)), tag + ' shock rate');
    near(money(cell(o.shock, 'Last payment of the draw period')), dLast, tag + ' shock last draw'); near(money(cell(o.shock, 'First payment of the repayment period')), r1, tag + ' shock first repay');
    near(money(cell(o.shock, 'Jump when repayment starts')), r1 - dLast, tag + ' shock jump');
    eq(cell(o.shock, 'Jump in percent'), dLast > 0 ? pcs((r1 - dLast) / dLast * 100) : 'Not defined', tag + ' shock percent');
    near(money(cell(o.shock, 'Highest payment of the whole loan')), Math.max(dMax, rMax), tag + ' shock highest'); near(money(cell(o.shock, 'Total interest')), S.tI, tag + ' shock interest');
    if (wOn) {
      let wm = 0; for (let k = 1; k <= N; k++) wm = Math.max(wm, W.pay[k]);
      eq(cell(o.shock, 'Rate in the first repayment month', 2), rf(worstOf(nD + 1)), tag + ' cap rate'); near(money(cell(o.shock, 'Last payment of the draw period', 2)), W.pay[nD], tag + ' cap last draw'); near(money(cell(o.shock, 'First payment of the repayment period', 2)), W.pay[nD + 1], tag + ' cap first repay');
      near(money(cell(o.shock, 'Jump when repayment starts', 2)), W.pay[nD + 1] - W.pay[nD], tag + ' cap jump'); eq(cell(o.shock, 'Jump in percent', 2), W.pay[nD] > 0 ? pcs((W.pay[nD + 1] - W.pay[nD]) / W.pay[nD] * 100) : 'Not defined', tag + ' cap percent');
      near(money(cell(o.shock, 'Highest payment of the whole loan', 2)), wm, tag + ' cap highest'); near(money(cell(o.shock, 'Total interest', 2)), W.tI, tag + ' cap interest');
    }
    /* chart marks */
    eq(o.bal, 61, tag + ' balance points'); eq(o.pay, 61, tag + ' payment points'); eq(o.cap, wOn ? 61 : 0, tag + ' cap line points'); eq(o.shk, 1, tag + ' shock dot');
    /* largest line */
    const vOn = i.hcVal !== undefined; eq(o.lineV, vOn, tag + ' line wrapper');
    if (vOn) {
      const L = Number(i.ltv || '80') / 100, V = Number(i.hcVal), M = i.hcMort === undefined ? 0 : Number(i.hcMort), ML = Math.max(0, V * L - M);
      near(money(cell(o.line, 'Home value')), V, tag + ' line value'); near(money(cell(o.line, 'Largest total debt')), V * L, tag + ' line total debt'); eq(cell(o.line, 'Largest total debt').length > 0, true, tag + ' x');
      near(money(cell(o.line, 'Mortgage balance')), M, tag + ' line mortgage'); near(money(cell(o.line, 'Largest credit line')), ML, tag + ' line max');
      near(pct(cell(o.line, 'Loan-to-value today')), Math.round(M / V * 10000) / 100, tag + ' ltv today', 0.0051 + 1e-7); near(pct(cell(o.line, 'Loan-to-value with')), Math.round((M + S.drawn) / V * 10000) / 100, tag + ' ltv with balance', 0.0051 + 1e-7);
      const cmpc = cell(o.line, 'Your balance compared'); if (S.drawn <= ML + 0.005) eq(cmpc, 'Within it', tag + ' within'); else near(money(cmpc), S.drawn - ML, tag + ' over by');
      near(money(cell(o.line, 'Payment on the largest line, draw')), ML * r / 12, tag + ' line draw pay');
      const ii = r / 12, repML = ML <= 0 ? 0 : (ii === 0 ? ML / nR : ML * ii * Math.pow(1 + ii, nR) / (Math.pow(1 + ii, nR) - 1)); near(money(cell(o.line, 'Payment on the largest line, repay')), repML, tag + ' line repay pay');
    }
    /* debt-to-income */
    const iOn = i.hcInc !== undefined; eq(o.dtiV, iOn, tag + ' dti wrapper');
    if (iOn) {
      const inc = Number(i.hcInc), D0 = i.hcDebt === undefined ? 0 : Number(i.hcDebt), a1 = (D0 + dMax) / inc * 100, a2 = (D0 + rMax) / inc * 100;
      near(money(cell(o.dti, 'Monthly income')), inc, tag + ' dti income'); near(money(cell(o.dti, 'Your other monthly debt')), D0, tag + ' dti debts');
      near(money(cell(o.dti, 'Highest HELOC payment, draw')), dMax, tag + ' dti draw pay'); near(pct(cell(o.dti, 'Debt-to-income, draw')), Math.round(a1 * 100) / 100, tag + ' dti draw', 0.0051 + 1e-7);
      near(money(cell(o.dti, 'Highest HELOC payment, repayment')), rMax, tag + ' dti repay pay'); near(pct(cell(o.dti, 'Debt-to-income, repayment')), Math.round(a2 * 100) / 100, tag + ' dti repay', 0.0051 + 1e-7);
      eq(cell(o.dti, 'Rule of thumb'), a1 > 43 && a2 > 43 ? 'Over 43% in both periods' : (a1 > 43 ? 'Over 43% in the draw period' : (a2 > 43 ? 'Over 43% in the repayment period' : 'Under 43% in both periods')), tag + ' dti rule');
    }
    /* home equity loan */
    const heOn = i.hcHeR !== undefined && i.hcHeY !== undefined; eq(o.heV, heOn, tag + ' he wrapper');
    if (heOn) {
      const P = S.drawn, hr = Number(i.hcHeR) / 100 / 12, hn = Math.max(1, Math.round(Number(i.hcHeY) * 12)), hp = hr === 0 ? P / hn : P * hr * Math.pow(1 + hr, hn) / (Math.pow(1 + hr, hn) - 1), hi = hp * hn - P;
      near(money(cell(o.he, 'Amount borrowed', 1)), P, tag + ' he amount a'); near(money(cell(o.he, 'Amount borrowed', 2)), P, tag + ' he amount b');
      const mp = monies(cell(o.he, 'Monthly payment', 1)); near(mp[0], d1, tag + ' he heloc pay1'); near(mp[1], r1, tag + ' he heloc pay2'); near(money(cell(o.he, 'Monthly payment', 2)), hp, tag + ' he loan pay');
      eq(cell(o.he, 'Time to pay off', 1), termText(N), tag + ' he time a'); eq(cell(o.he, 'Time to pay off', 2), termText(hn), tag + ' he time b');
      near(money(cell(o.he, 'Total interest', 1)), S.tI, tag + ' he int a'); near(money(cell(o.he, 'Total interest', 2)), hi, tag + ' he int b');
      near(money(cell(o.he, 'Fees', 1)), S.fees, tag + ' he fees a'); near(money(cell(o.he, 'Fees', 2)), feeUp, tag + ' he fees b');
      near(money(cell(o.he, 'Total cost', 1)), S.tI + S.fees, tag + ' he cost a'); near(money(cell(o.he, 'Total cost', 2)), hi + feeUp, tag + ' he cost b');
      eq(cell(o.he, 'Interest rate', 1), pcs(Number(i.rate)) + (adjOn || wOn ? ' to start' : ''), tag + ' he rate a'); eq(cell(o.he, 'Interest rate', 2), pcs(Number(i.hcHeR)) + ' fixed', tag + ' he rate b');
    }
    /* yearly schedule */
    const yrs = Math.ceil(N / 12); eq(o.sch.length, yrs, tag + ' schedule rows');
    for (let y = 1; y <= yrs; y++) {
      const rw = o.sch[y - 1]; if (!rw) continue; const a = 12 * (y - 1) + 1, b = Math.min(12 * y, N); let sp = 0, si = 0, sr = 0; for (let k = a; k <= b; k++) { sp += S.pay[k]; si += S.intr[k]; sr += S.prin[k]; }
      eq(rw.t[0], 'Year ' + y + ' · ' + (b <= nD ? 'draw' : (a > nD ? 'repayment' : 'draw and repayment')), tag + ' sch label ' + y);
      near(money(rw.t[1]), sp, tag + ' sch pay ' + y); near(money(rw.t[2]), si, tag + ' sch int ' + y); near(money(rw.t[3]), sr, tag + ' sch prin ' + y); near(money(rw.t[4]), S.bal[b], tag + ' sch bal ' + y);
    }
    eq(o.everyV, N > 12, tag + ' every toggle shown');
    if (d1 < 1e5) eq(o.mval, o.big, tag + ' sticky');
  };

  const CASES = 230;
  await ctx.fill(); await openA();
  for (let t = 0; t < CASES; t++) {
    const tu = pick(['years', 'years', 'months']);
    const draw = tu === 'years' ? String(pick([1, 2, 5, 10, 7.5, 15, 0.5])) : String(pick([6, 12, 18, 24, 60, 90, 120]));
    const rep = tu === 'years' ? String(pick([1, 5, 10, 15, 20, 25, 12.5])) : String(pick([12, 36, 60, 120, 180, 240]));
    const i = { tu, bal: String(pick([rnd(1000, 9000, 2), rnd(10000, 90000, 0), 50000, 100000, 250000, rnd(100000, 900000, 2), 1])), rate: String(pick([0, 0.5, rnd(1, 7, 2), 4.25, 8, 12, 25, 30])), draw, rep };
    const nDm = Math.max(1, Math.round(Number(draw) * (tu === 'years' ? 12 : 1)));
    if (R() < 0.35) { i.hcFeeP = String(pick([0, 1, 2.5, 5])); }
    if (R() < 0.3) i.hcFee = String(pick([0, 250, 500, 1500]));
    if (R() < 0.3) i.hcAnn = String(pick([0, 50, 75, 150]));
    if (R() < 0.25) i.hcExtra = String(pick([0, 100, 200, 1000, 1000000]));
    if (R() < 0.25 && nDm >= 3) { const n = pick([1, 2, 3]), list = [], usedM = {}; for (let q = 0; q < n; q++) { const mo = 2 + Math.floor(R() * (nDm - 1)); if (usedM[mo]) continue; usedM[mo] = 1; list.push([pick([1000, 5000, 10000, 2500.5]), mo]); } i.drawList = list; i.hcDraws = list.map((x) => x[0] + ' at ' + x[1]).join(', '); }
    if (R() < 0.3) { i.hcAdj = String(pick([0.5, 1, -0.25, 2, 0, -3])); if (R() < 0.5) i.hcAdjF = String(tu === 'years' ? pick([1, 2, 0.5]) : pick([6, 12, 24])); if (R() < 0.5) i.hcAdjE = String(tu === 'years' ? pick([1, 2, 0.5]) : pick([6, 12, 3])); }
    if (R() < 0.3) { i.hcCap = String(pick([3, 8, 9, 12, 18, 100])); if (!i.hcAdjF && R() < 0.4) i.hcAdjF = String(tu === 'years' ? pick([1, 2]) : pick([6, 12])); }
    if (R() < 0.3) { i.hcVal = String(pick([100000, 500000, 750000, rnd(200000, 900000, 0)])); if (R() < 0.8) i.hcMort = String(pick([0, 210000, 450000, 900000, rnd(50000, 400000, 0)])); i.ltv = pick(['60', '70', '75', '80', '85', '90']); }
    if (R() < 0.3) { i.hcInc = String(pick([3000, 8000, 20000, rnd(2000, 15000, 0)])); if (R() < 0.7) i.hcDebt = String(pick([0, 500, 2500, 6000])); }
    if (R() < 0.3) { i.hcHeR = String(pick([0, 5, 8.5, 12])); i.hcHeY = String(pick([5, 10, 15, 30])); }
    await checkOne(i, 'rnd' + t);
  }
  /* anchors typed by hand */
  { curI = null; await ctx.fill(); await js([sset('hcBal', '50000'), sset('hcRate', '8'), sset('hcDraw', '5'), sset('hcRep', '15')]); const o = await read(); runs++; eq(o.big, '$333.33', 'anchor draw payment'); eq(cell(o.num, 'Payment in the repayment period'), '$477.83', 'anchor repayment payment'); eq(cell(o.num, 'Total payments'), '$106,008.69', 'anchor total payments'); eq(cell(o.num, 'Total interest'), '$56,008.69', 'anchor total interest'); eq(o.sub, 'Then $477.83 a month for 15 years. Total interest $56,008.69.', 'anchor subline'); }
  { await ctx.fill(); await openA(); await js([sset('hcVal', '500000'), sset('hcMort', '210000'), sset('hcLtv', '80')]); const o = await read(); runs++; eq(cell(o.line, 'Largest credit line'), '$190,000.00', 'anchor largest line'); eq(cell(o.line, 'Loan-to-value today'), '42.00%', 'anchor ltv today'); }
  /* months and years give the same loan */
  { await ctx.fill(); await js([sseg('hcTU', 'months'), sset('hcDraw', '60'), sset('hcRep', '180')]); const o = await read(); runs++; eq(o.big, '$333.33', 'months mode same loan'); eq(o.drawLab, 'Draw period in months', 'months label'); }
  /* every month toggle */
  { await ctx.fill(); await js([sset('hcDraw', '1'), sset('hcRep', '1')]); await ctx.click('hcEvery'); const o = await read(); runs++; eq(o.sch.length, 24, 'monthly rows'); eq(o.everyT, 'Show by year', 'toggle text'); eq(o.sch[0].t[0], 'Month 1 · draw', 'monthly first label'); eq(o.sch[12].t[0], 'Month 13 · repayment', 'monthly repayment label'); near(money(o.sch[23].t[4]), 0, 'monthly last balance'); await ctx.click('hcEvery'); }
  /* hostile, prerequisites and hints */
  await ctx.fill(); await openA();
  { const hint = async (a, re, tag) => { await js(a); const o = await read(); runs++; cmp++; if (!re.test(o.hint + ' ' + o.sub + ' ' + Object.values(o.notes).join(' '))) bad(tag + ': ' + JSON.stringify([o.hint, o.sub])); return o; };
    let o = await hint([sset('hcRate', '101')], /no more than 100%/, 'rate 101'); cmp++; if (o.body) bad('rate 101 kept the result');
    o = await hint([sset('hcRate', '8'), sset('hcBal', '0')], /must be more than 0/, 'balance 0'); cmp++; if (o.body) bad('balance 0 kept the result');
    o = await hint([sset('hcBal', 'abc')], /plain number/, 'balance junk');
    o = await hint([sset('hcBal', '50000'), sset('hcDraw', '41')], /no more than 40 years/, 'draw 41 years');
    await js([sseg('hcTU', 'months'), sset('hcDraw', '481')]); o = await read(); runs++; cmp++; if (!/no more than 480 months/.test(o.hint)) bad('draw 481 months ' + o.hint);
    await js([sset('hcDraw', '-1')]); o = await read(); runs++; cmp++; if (!/cannot be negative/.test(o.hint)) bad('negative draw ' + o.hint);
    await js([sseg('hcTU', 'years'), sset('hcDraw', '5')]); o = await read(); runs++; cmp++; if (!o.body) bad('did not recover after junk');
    o = await hint([sset('hcFee', 'zz')], /plain number/, 'junk fee'); cmp++; if (!o.body) bad('junk optional fee hid the result'); await js([sset('hcFee', '')]);
    o = await hint([sset('hcDraws', 'abc')], /amount at month/, 'junk draws'); cmp++; if (!o.body) bad('junk draws hid the result'); await js([sset('hcDraws', '1000 at 200')]); o = await read(); runs++; cmp++; if (!/month from 2 to 60/.test(o.hint)) bad('draw month out of range ' + o.hint); await js([sset('hcDraws', '1000 at 1')]); o = await read(); runs++; cmp++; if (!/month from 2 to 60/.test(o.hint)) bad('draw month 1 ' + o.hint); await js([sset('hcDraws', '')]);
    o = await hint([sset('hcAdjF', '2')], /Type the expected rate change first/, 'first change without change'); eq(o.notes.hcAdjFNote, 'Type the expected rate change first.', 'adjF note'); await js([sset('hcAdjF', '')]);
    o = await hint([sset('hcAdjE', '2')], /Type the expected rate change first/, 'every without change'); eq(o.notes.hcAdjENote, 'Type the expected rate change first.', 'adjE note'); await js([sset('hcAdjE', '')]);
    o = await hint([sset('hcMort', '1000')], /Type the home value first/, 'mortgage without value'); eq(o.notes.hcMortNote, 'Type the home value first.', 'mort note'); await js([sset('hcMort', '')]);
    o = await hint([sset('hcDebt', '1000')], /Type the monthly income first/, 'debts without income'); eq(o.notes.hcDebtNote, 'Type the monthly income first.', 'debt note'); await js([sset('hcDebt', '')]);
    o = await hint([sset('hcHeR', '8')], /Type the home equity loan term too/, 'he rate without term'); eq(o.notes.hcHeRNote, 'Type the home equity loan term too.', 'heR note'); eq(o.heV, false, 'incomplete he hidden'); await js([sset('hcHeR', ''), sset('hcHeY', '10')]); o = await read(); runs++; eq(o.notes.hcHeYNote, 'Type the home equity loan rate too.', 'heY note'); await js([sset('hcHeY', '')]);
    await js([sset('hcCap', '5')]); o = await read(); runs++; eq(o.notes.hcCapNote, 'The cap is not above the current rate, so it changes nothing.', 'cap below rate'); eq(o.shockHead.length, 2, 'no cap column'); await js([sset('hcCap', '')]);
    await js([sset('hcBal', ''), sset('hcFeeP', '1'), sset('hcFee', '500'), sset('hcExtra', '100'), sset('hcVal', '500000'), sset('hcInc', '8000')]); o = await read(); runs++; eq(o.notes.hcFeePNote, 'Type the balance first.', 'feeP note without balance'); eq(o.notes.hcFeeNote, 'Shown once the balance, the rate and both periods are typed.', 'fee note without main'); eq(o.notes.hcExtraNote, 'Shown once the balance, the rate and both periods are typed.', 'extra note without main'); eq(o.notes.hcValNote, 'Shown once the balance, the rate and both periods are typed.', 'value note without main'); eq(o.notes.hcIncNote, 'Shown once the balance, the rate and both periods are typed.', 'income note without main'); await js([sset('hcFeeP', ''), sset('hcFee', ''), sset('hcExtra', ''), sset('hcVal', ''), sset('hcInc', ''), sset('hcBal', '50000')]);
    await js([sset('hcRate', '4.25')]); o = await read(); runs++; eq(o.notes.hcRateNote, '4.25% a year is $177.08 of interest in the first month.', 'rate note');
    await js([sset('hcBal', '999999999999'), sset('hcRate', '100'), sset('hcDraw', '40'), sset('hcRep', '40')]); o = await read(); runs++; cmp++; if (!/above \$1,000 trillion|\$/.test(o.sub + o.big)) bad('huge result ' + o.sub + o.big); await js([sset('hcBal', '50000'), sset('hcRate', '8'), sset('hcDraw', '5'), sset('hcRep', '15')]);
  }
  /* currency: no stray dollar sign */
  { await ctx.fill(); await openA(); await js([sset('hcVal', '500000'), sset('hcMort', '100000'), sset('hcInc', '8000'), sset('hcHeR', '8'), sset('hcHeY', '10'), sset('hcCur', 'EUR')]); const o = await read(); runs++; cmp++; if (/\$/.test(o.big + o.sub + o.tip + o.mval + JSON.stringify(o.num) + JSON.stringify(o.shock) + JSON.stringify(o.line) + JSON.stringify(o.dti) + JSON.stringify(o.he) + JSON.stringify(o.sch))) bad('dollar sign in euro mode ' + o.big); await js([sset('hcCur', 'USD')]); }
  await ctx.fill();
  return { runs, fails, cmp };
};
