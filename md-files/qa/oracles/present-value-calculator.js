/* ORACLE for present-value-calculator: an INDEPENDENT re-implementation (never CalcThis.prvEngine). Typed from the definitions (Wikipedia "Present value": PV = C / (1 + i)^n, annuity immediate
   PV = C x (1 - (1 + i)^-n) / i, annuity due = immediate x (1 + i), perpetuity PV = C / i). Every payment is discounted one by one with a running product of the per-period discount factor.
   Solved modes are checked by solving with this own function (linear for the future amount and the payment, bisection for the rate, scan for the time). Compared with what the page DISPLAYS.
   Anchors typed by hand: 1,000 in 5 years at 10% = 620.92 (Wikipedia); 10,000 in 10 years at 6% = 5,583.95; 100 a year for 10 years at 6% = 736.01 (calculator.net example); 2,000 forever at 5% = 40,000. */
module.exports = async function (ctx) {
  let seed = 20261226; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pctT = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const PM = { none: 0, weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, annual: 1 }, NC = { annual: 1, semi: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365 };
  const effOf = (r, comp) => (comp === 'cont' ? Math.exp(r) - 1 : Math.pow(1 + r / NC[comp], NC[comp]) - 1);
  /* i: fv, pmt, freq, begin, g (decimal), rate (decimal), comp, T (years), forever. Returns { pv, yrs:[{nom,pv}], nom, n } */
  const model = (i) => {
    const re = effOf(i.rate, i.comp), P = PM[i.freq], T = i.T, yrs = [], out = { nom: 0, pv: 0, n: 0, lump: 0 };
    const bk = (y) => { while (yrs.length <= y) yrs.push({ nom: 0, pv: 0 }); return yrs[y]; };
    if (!i.forever && i.fv > 0) { out.lump = i.fv / Math.pow(1 + re, T); const by = Math.max(0, Math.ceil(T - 1e-9) - 1); bk(by).nom += i.fv; bk(by).pv += out.lump; out.nom += i.fv; out.pv += out.lump; }
    if (P > 0 && i.pmt > 0) {
      const dfp = Math.pow(1 + re, -1 / P);
      if (i.forever) {
        let A = 0, d = i.begin ? 1 : dfp; for (let j = 1; j <= P; j++) { A += i.pmt * d; d *= dfp; }
        const q = (1 + i.g) / (1 + re); out.pv = q >= 1 ? Infinity : A / (1 - q);
        let d2 = i.begin ? 1 : dfp; for (let k = 1; k <= Math.min(40 * P, 2080); k++) { const y = Math.floor((k - 1) / P), a = i.pmt * Math.pow(1 + i.g, y); bk(y).nom += a; bk(y).pv += a * d2; d2 *= dfp; }
      } else {
        const n = Math.floor(T * P + 1e-9); let d = i.begin ? 1 : dfp;
        for (let k = 1; k <= n; k++) { const y = Math.floor((k - 1) / P), a = i.pmt * Math.pow(1 + i.g, y); bk(y).nom += a; bk(y).pv += a * d; out.nom += a; out.pv += a * d; out.n++; d *= dfp; }
      }
    }
    let run = 0; yrs.forEach((q) => { run += q.pv; q.run = run; }); out.yrs = yrs; out.re = re; return out;
  };
  const PV = (i) => model(i).pv;
  const payOn_ = (m) => m.freq !== 'none' && m.pmt > 0;
  const spanTxt = (mo) => { const y = Math.floor(mo / 12 + 1e-9), m = Math.round(mo - y * 12); const yy = m === 12 ? y + 1 : y, mm = m === 12 ? 0 : m; return (yy ? yy + (yy === 1 ? ' year' : ' years') : '') + (yy && mm ? ' ' : '') + (mm || !yy ? mm + (mm === 1 ? ' month' : ' months') : ''); };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.offsetParent!==null};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var o={lab:g("prvLab"),big:g("prvBig"),sub:g("prvSub"),tip:g("prvTip"),hint:g("prvHint"),mlab:g("prvMLab"),mval:g("prvMVal"),body:document.getElementById("prvBody").style.display!=="none",num:rows("prvNumT"),yr:rows("prvYearT"),pay:rows("prvPayT"),payVis:vis("prvPayT"),everyVis:vis("prvEveryW"),cmp:rows("prvCmpT"),cmpVis:vis("prvCmpWrap"),bars:document.querySelectorAll("#prvChart rect.prv-nom").length,pbars:document.querySelectorAll("#prvChart rect.prv-pvb").length,' +
    'notes:{},vis:{}};["prvPV","prvRate","prvT","prvPmt","prvFV","prvGrow","prvInfl","prvLump"].forEach(function(id){o.notes[id]=g(id+"Note");o.vis[id]=vis(id)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("prvAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const IDS = ['prvPV', 'prvRate', 'prvT', 'prvPmt', 'prvFV', 'prvGrow', 'prvInfl', 'prvLump'];
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const apply = async (i) => {
    const a = IDS.map((id) => sset(id, '')); a.push(sset('prvFind', i.find || 'pv'), sset('prvTU', i.tu || 'years'), sseg('prvWhen', i.begin ? 'start' : 'end'), sset('prvPF', i.freq || 'none'), sset('prvComp', i.comp || 'annual'), sseg('prvForever', i.forever ? 'forever' : 'fixed'));
    [['pv', 'prvPV'], ['rate', 'prvRate'], ['t', 'prvT'], ['pmt', 'prvPmt'], ['fv', 'prvFV'], ['gp', 'prvGrow'], ['inflp', 'prvInfl'], ['lump', 'prvLump']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    await js(a);
  };
  const TUM = { years: 12, months: 1, days: 12 / 365.25 };
  const mk = (i, extra) => Object.assign({ fv: i.fv === undefined ? 0 : i.fv, pmt: i.pmt === undefined ? 0 : i.pmt, freq: i.freq || 'none', begin: !!i.begin, g: (i.gp || 0) / 100, rate: (i.rate === undefined ? 0 : i.rate) / 100, comp: i.comp || 'annual', T: i.t === undefined ? 0 : i.t * TUM[i.tu || 'years'] / 12, forever: !!i.forever }, extra || {});
  const FREQW = { weekly: 'week', biweekly: 'two weeks', monthly: 'month', quarterly: 'quarter', annual: 'year' };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const f = i.find || 'pv', mdl = mk(i), payOn = mdl.freq !== 'none' && mdl.pmt > 0, infl = (i.inflp || 0) / 100;
    const missing = (f !== 'rate' && i.rate === undefined) || (f !== 'n' && !mdl.forever && i.t === undefined) || (f !== 'pv' && i.pv === undefined) || ((f === 'pv' || f === 'rate' || f === 'n') && i.fv === undefined && !payOn) || (f === 'pmt' && mdl.freq === 'none') || (mdl.forever && !payOn && f !== 'pmt');
    if (missing) { cmp++; if (o.body) bad(tag + ' result shown with a missing box'); cmp++; if (!/Type|Pick|need/.test(o.sub + ' ' + o.hint)) bad(tag + ' no explanation: ' + o.sub + ' | ' + o.hint); return; }
    let errExpected = false, target = i.pv;
    if (f === 'fv') { const a = PV(Object.assign({}, mdl, { fv: 0 })); const x = (target - a) * Math.pow(1 + effOf(mdl.rate, mdl.comp), mdl.T); if (!(x > 0)) errExpected = true; else mdl.fv = x; }
    else if (f === 'pmt') { const a = PV(Object.assign({}, mdl, { pmt: 0 })), b = PV(Object.assign({}, mdl, { pmt: 1 })) - a; const x = (target - a) / b; if (!(b > 0) || !(x > 0)) errExpected = true; else mdl.pmt = x; }
    else if (f === 'rate') {
      const at = (r) => PV(Object.assign({}, mdl, { rate: r }));
      if (at(0) < target) errExpected = true; else if (at(1) > target) errExpected = true; else { let lo = 0, hi = 1; for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (at(mid) > target) lo = mid; else hi = mid; } mdl.rate = (lo + hi) / 2; }
    } else if (f === 'n') {
      const re = effOf(mdl.rate, mdl.comp), P = PM[mdl.freq];
      if (!payOn) { if (!(mdl.fv > target) || !(re > 0)) errExpected = true; else mdl.T = Math.log(mdl.fv / target) / Math.log(1 + re); }
      else {
        const s0 = Math.sign(PV(Object.assign({}, mdl, { T: 0 })) - target); let found = null;
        if (s0 !== 0) for (let n = 1; n <= 100 * P; n++) { const v = PV(Object.assign({}, mdl, { T: n / P })) - target; if (v === 0 || Math.sign(v) !== s0) { found = n / P; break; } }
        if (found === null || !(found > 0)) errExpected = true; else mdl.T = found;
      }
    }
    if (!errExpected && f !== 'n' && f !== 'pv' && !(target > 0)) errExpected = true;
    if (errExpected) { cmp++; if (o.body) bad(tag + ' result shown but the goal is not reachable / not needed'); cmp++; if (!o.sub || o.sub.length < 10) bad(tag + ' no explanation'); return; }
    const M = model(mdl), V = (f === 'pv' || f === 'n') ? M.pv : target;
    if (!mdl.forever && M.yrs.length === 0) { cmp++; if (o.body) bad(tag + ' empty result shown'); cmp++; if (!/Nothing is received/.test(o.sub + o.hint)) bad(tag + ' no empty message ' + o.sub); return; }
    if (!isFinite(V)) { cmp++; if (o.body) bad(tag + ' infinite value shown'); cmp++; if (!/no limit/.test(o.sub + o.hint)) bad(tag + ' no infinite message: ' + o.sub); return; }
    if (V >= 1e15 || mdl.fv >= 1e15 || mdl.pmt >= 1e15) { cmp++; if (o.body || !/trillion/.test(o.sub + o.hint)) bad(tag + ' huge shown'); return; }
    cmp++; if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const LAB = { pv: 'Present value', fv: 'Future amount needed', pmt: 'Payment needed each period', n: 'Time needed', rate: 'Discount rate' }[f];
    cmp++; if (o.lab !== LAB) bad(tag + ' label ' + o.lab);
    cmp++; if ((o.mval !== o.big && !(/^\$[\d.]+[BT]$/.test(o.mval) && (f === 'pv' || f === 'fv' || f === 'pmt') && money(o.big) >= 1e9) && !(/^\$[\d.]+M$/.test(o.mval) && Math.abs(parseFloat(o.mval.slice(1)) * 1e6 - money(o.big)) <= 5e4 && (f === 'pv' || f === 'fv' || f === 'pmt') && money(o.big) >= 1e6) && !(money(o.mval) === Math.round(money(o.big)) && /^\$[\d,]+$/.test(o.mval) && (f === 'pv' || f === 'fv' || f === 'pmt') && money(o.big) >= 1e5)) || o.mlab !== { pv: 'Present value', fv: 'Future amount', pmt: 'Payment needed', n: 'Time needed', rate: 'Rate' }[f]) bad(tag + ' sticky bar ' + o.mval + ' / ' + o.mlab);
    if (f === 'pv') near(money(o.big), V, tag + ' PV'); else if (f === 'fv') near(money(o.big), mdl.fv, tag + ' FV'); else if (f === 'pmt') near(money(o.big), mdl.pmt, tag + ' PMT');
    else if (f === 'n') { cmp++; if (o.big !== spanTxt(mdl.T * 12)) bad(tag + ' time ' + o.big + ' vs ' + spanTxt(mdl.T * 12)); } else near(pctT(o.big), mdl.rate * 100, tag + ' rate', 0.0051);
    near(money(cell(o.num, 'Present value')), V, tag + ' PV row');
    if (!mdl.forever) {
      near(money(cell(o.num, 'Total you receive')), M.nom, tag + ' total', 0.0105 + M.nom * 1e-9);
      near(money(cell(o.num, 'Lost to waiting')), M.nom - V, tag + ' lost', 0.0105 + M.nom * 1e-9);
      cmp++; if (cell(o.num, 'Time') !== spanTxt(mdl.T * 12)) bad(tag + ' time row ' + cell(o.num, 'Time'));
    } else { cmp++; if (cell(o.num, 'Total you receive') !== undefined || cell(o.num, 'Time') !== undefined) bad(tag + ' forever shows a total/time'); }
    if (!mdl.forever && payOn_(mdl) ) { const reE = effOf(mdl.rate, mdl.comp), vPay = M.pv - M.lump, fvS = vPay * Math.pow(1 + reE, mdl.T), payNom = M.nom - (mdl.fv > 0 ? mdl.fv : 0); near(money(cell(o.num, 'Payments saved at this rate grow to')), fvS, tag + ' FV of payments', 0.0105 + fvS * 1e-9); near(money(cell(o.num, 'Interest on those savings')), fvS - payNom, tag + ' interest on savings', 0.0105 + fvS * 1e-9); } else { cmp++; if (cell(o.num, 'Payments saved at this rate grow to') !== undefined) bad(tag + ' savings row without payments'); }
    if (f === 'pv' || f === 'fv' || f === 'pmt' || f === 'n') near(pctT(cell(o.num, 'Discount rate')), mdl.rate * 100, tag + ' rate row', 0.0051);
    near(pctT(cell(o.num, 'Effective rate')), effOf(mdl.rate, mdl.comp) * 100, tag + ' eff row', 0.0051);
    if (infl > 0 && !mdl.forever) near(money(cell(o.num, 'Same money valued at inflation alone')), PV(Object.assign({}, mdl, { rate: infl, comp: 'annual' })), tag + ' infl row');
    else { cmp++; if (cell(o.num, 'Same money valued at inflation alone') !== undefined) bad(tag + ' inflation row without inflation/with forever'); }
    /* year table */
    if (!mdl.forever) {
      const last = o.yr[o.yr.length - 1]; cmp++; if (!last) bad(tag + ' no year rows');
      else if (M.yrs.length <= 40 && !/[MBT]$/.test(last[3])) { if (Math.abs(money(last[3]) - V) > 0.51) bad(tag + ' last running total ' + last[3] + ' vs ' + V); }
      cmp++; if (o.yr.length !== Math.min(40, M.yrs.length)) bad(tag + ' year rows ' + o.yr.length + ' vs ' + Math.min(40, M.yrs.length));
      if (o.yr.length > 0) { const r0 = o.yr[0]; if (M.yrs[0].nom === 0) { cmp++; if (r0[1] !== '—' || r0[2] !== '—') bad(tag + ' empty year should show dashes: ' + r0.join('|')); } else { if (!/[MBT]$/.test(r0[1])) near(money(r0[1]), M.yrs[0].nom, tag + ' year1 nominal', 0.51); if (!/[MBT]$/.test(r0[2])) near(money(r0[2]), M.yrs[0].pv, tag + ' year1 pv', 0.51); } }
    }
    cmp++; if (o.bars < 1 || o.pbars < 1) bad(tag + ' chart bars ' + o.bars + '/' + o.pbars);
    /* lump sum comparison */
    const lumpOn = f === 'pv' && i.lump > 0;
    cmp++; if (o.cmpVis !== lumpOn) bad(tag + ' comparison visible ' + o.cmpVis + ' expected ' + lumpOn);
    if (lumpOn) {
      near(money(cell(o.cmp, 'The payments and amounts above')), V, tag + ' cmp payments'); near(money(cell(o.cmp, 'The lump sum today')), i.lump, tag + ' cmp lump');
      const better = cell(o.cmp, 'Better to take'); cmp++; if (V > i.lump + 0.005 ? better !== 'The payments' : (i.lump > V + 0.005 ? better !== 'The lump sum' : !/equal/.test(better))) bad(tag + ' better ' + better);
      near(money(cell(o.cmp, 'Difference')), Math.abs(V - i.lump), tag + ' cmp diff');
      const at = (r) => PV(Object.assign({}, mdl, { rate: r })); const be = cell(o.cmp, 'Rate where they are equal');
      if (at(0) >= i.lump && at(1) <= i.lump) { let lo = 0, hi = 1; for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (at(mid) > i.lump) lo = mid; else hi = mid; } near(pctT(be), (lo + hi) / 2 * 100, tag + ' equal rate', 0.0051); }
      else { cmp++; if (!/None|Above/.test(be)) bad(tag + ' equal rate text ' + be); }
    }
    /* every visible typed field has a note */
    [['pv', 'prvPV'], ['rate', 'prvRate'], ['t', 'prvT'], ['pmt', 'prvPmt'], ['fv', 'prvFV'], ['gp', 'prvGrow'], ['inflp', 'prvInfl'], ['lump', 'prvLump']].forEach((q) => { if (o.vis[q[1]]) { cmp++; if (!o.notes[q[1]]) bad(tag + ' no note under ' + q[1]); } });
    if (i.rate !== undefined && f !== 'rate') { cmp++; const eff = effOf(i.rate / 100, mdl.comp) * 100, m = /effective ([\d.,]+%)/.exec(o.notes.prvRate); if (!m || Math.abs(pctT(m[1]) - eff) > 0.0051) bad(tag + ' rate note ' + o.notes.prvRate + ' eff ' + eff); }
  };
  const gen = () => {
    const f = pick(['pv', 'pv', 'pv', 'pv', 'fv', 'pmt', 'n', 'rate']), i = { find: f, tu: pick(['years', 'years', 'months', 'days']) };
    i.t = i.tu === 'years' ? pick([0.5, 1, 2, 5, 10, 18.5, 30, 40]) : i.tu === 'months' ? pick([1, 6, 18, 30, 120, 365]) : pick([30, 400, 3652, 20000]);
    i.rate = pick([0, 0.5, 3, 6, 7.25, 12, 25]); i.comp = pick(['annual', 'semi', 'quarterly', 'monthly', 'weekly', 'daily', 'cont']);
    i.freq = pick(['none', 'monthly', 'monthly', 'weekly', 'biweekly', 'quarterly', 'annual']); i.pmt = pick([0, 25, 100, 400, 2500]);
    i.begin = R() < 0.3; if (R() < 0.3) i.gp = pick([0, 3, 10]); if (R() < 0.3) i.inflp = pick([0, 2.5, 8]);
    if (f !== 'pv') i.pv = pick([500, 5000, 9000, 40000, 250000]);
    if (f !== 'fv') i.fv = pick([0, 500, 5000, 20000, 100000, 1000000]);
    if (f === 'pv' && R() < 0.3) i.lump = pick([100, 5000, 50000, 5000000]);
    if (f === 'pv' && R() < 0.12 && i.freq !== 'none') { i.forever = true; i.pmt = pick([100, 2500]); i.rate = pick([3, 6, 12]); i.gp = pick([0, 1, 2]); delete i.t; delete i.lump; }
    if (f === 'pmt' && R() < 0.1) i.forever = true;
    if (i.forever && f === 'pmt') { i.rate = pick([3, 6, 12]); delete i.t; i.pmt = 0; }
    if (!i.forever && i.freq !== 'none' && f === 'pv' && i.fv === 0 && i.pmt > 0 && i.t * TUM[i.tu] / 12 * PM[i.freq] < 1) { i.freq = 'none'; }
    if (R() < 0.06) delete i.rate; if (R() < 0.05) delete i.t; if (R() < 0.05) delete i.pv;
    if (i.fv === 0) delete i.fv;
    return i;
  };

  /* anchors */
  await ctx.fill(); await openA();
  curI = { anchor: 1 };
  await apply({ find: 'pv', fv: 1000, rate: 10, t: 5, tu: 'years' }); { const o = await read(); runs++; near(money(o.big), 620.92, 'anchor Wikipedia 620.92', 0.0051); }
  await apply({ find: 'pv', fv: 10000, rate: 6, t: 10, tu: 'years' }); { const o = await read(); runs++; near(money(o.big), 5583.95, 'anchor 10,000 at 6%', 0.0051); }
  await apply({ find: 'pv', pmt: 100, freq: 'annual', rate: 6, t: 10, tu: 'years' }); { const o = await read(); runs++; near(money(o.big), 736.01, 'anchor calculator.net 736.01', 0.0051); }
  await apply({ find: 'pv', pmt: 100, freq: 'annual', rate: 6, t: 10, tu: 'years', begin: true }); { const o = await read(); runs++; near(money(o.big), 736.0087 * 1.06, 'anchor annuity due', 0.0051); }
  await apply({ find: 'pv', pmt: 2000, freq: 'annual', rate: 5, forever: true }); { const o = await read(); runs++; near(money(o.big), 40000, 'anchor perpetuity 40,000', 0.0051); }
  await apply({ find: 'pv', fv: 1000, rate: 6, t: 10, tu: 'years', comp: 'cont' }); { const o = await read(); runs++; near(money(o.big), 1000 * Math.exp(-0.6), 'anchor continuous', 0.0051); }
  await apply({ find: 'n', pv: 500, fv: 1000, rate: 6, tu: 'years' }); { const o = await read(); runs++; cmp++; if (o.big !== '11 years 11 months') bad('anchor halving time ' + o.big); }
  curI = null;
  for (let k = 0; k < 230; k++) await checkOne(gen(), 'pv#' + k);

  /* every payment table */
  await ctx.fill(); await openA();
  { await js([sset('prvPmt', '100'), sset('prvPF', 'monthly'), sset('prvT', '2'), sset('prvRate', '6'), sset('prvFV', '1000')]); let o = await read(); runs++; cmp++; if (!o.everyVis || o.payVis) bad('every-payment button state ' + o.everyVis + '/' + o.payVis);
    await ctx.click('prvEvery'); o = await read(); runs++; cmp++; if (!o.payVis || o.pay.length !== 25) bad('every payment rows ' + o.pay.length + ' vis ' + o.payVis);
    const re = Math.pow(1.06, 1 / 12); let run = 0; o.pay.forEach((row, k) => { if (k < 24) { const d = 100 / Math.pow(re, k + 1); run += d; if (k === 0 || k === 23 || k === 11) { near(money(row[2]), d, 'pay row ' + (k + 1) + ' worth', 0.0051); near(money(row[3]), run, 'pay row ' + (k + 1) + ' running', 0.0051); } } });
    const lastP = o.pay[24]; cmp++; if (lastP[0] !== 'At the end') bad('end row label ' + lastP[0]); near(money(lastP[2]), 1000 / 1.06 ** 2, 'end row worth', 0.0051); near(money(lastP[3]), money(o.big), 'end running total equals the headline', 0.0051);
    await ctx.click('prvEvery'); o = await read(); runs++; cmp++; if (o.payVis) bad('every payment table not hidden again'); await js([sset('prvPmt', '')]); o = await read(); runs++; cmp++; if (o.everyVis) bad('every-payment button visible without payments'); }
  await ctx.fill(); await openA();

  /* notes and hostile values */
  const note = async (id, v, re, tag) => { await ctx.set(id, v); const o = await read(); runs++; cmp++; if (!re.test(o.notes[id])) bad('note ' + tag + ' -> ' + o.notes[id] + ' | ' + o.hint); };
  await js(IDS.map((id) => sset(id, '')).concat([sset('prvFind', 'pv'), sset('prvPF', 'monthly'), sset('prvTU', 'years'), sseg('prvWhen', 'end'), sset('prvComp', 'annual'), sseg('prvForever', 'fixed')])); await openA();
  await note('prvPmt', '100', /Type the time first/, 'pmt without time');
  await note('prvGrow', '3', /Used only with payments|Each year the payment rises/, 'rise note');
  await note('prvInfl', '2.5', /Shown as extra rows/, 'inflation note');
  await note('prvLump', '8000', /Compared with the value of the payments/, 'lump note');
  await note('prvT', '5', /^5 years = 60 months\.$/, 'time'); await ctx.set('prvTU', 'months'); await note('prvT', '18', /^18 months = 1\.5 years\.$/, 'time m'); await ctx.set('prvTU', 'years');
  await note('prvFV', '1000', /^You receive \$1,000\.00 at the end\.$/, 'fv');
  await note('prvRate', '6', /^6\.00% a year, added once a year, is an effective 6\.00% a year\.$/, 'rate'); await ctx.set('prvComp', 'monthly'); { const o = await read(); runs++; cmp++; if (!/effective 6\.17% a year/.test(o.notes.prvRate)) bad('effective rate note ' + o.notes.prvRate); } await ctx.set('prvComp', 'annual');
  await ctx.set('prvT', '10'); await note('prvPmt', '100', /^120 payments of \$100\.00 \(rising 3\.00% a year\) in all\.$/, 'pmt note');
  await ctx.set('prvGrow', ''); await note('prvPmt', '100', /^120 payments of \$100\.00 = \$12,000\.00 in all\.$/, 'pmt note flat');
  await ctx.set('prvPF', 'none'); { const o = await read(); runs++; cmp++; if (!/Pick how often/.test(o.notes.prvPmt)) bad('pmt without freq ' + o.notes.prvPmt); } await ctx.set('prvPF', 'monthly');
  { await ctx.set('prvFind', 'fv'); const o = await read(); runs++; cmp++; if (o.vis.prvFV) bad('future amount box still visible when solving it'); cmp++; if (!/value today|Type/.test(o.sub)) bad('fv mode empty sub ' + o.sub); await ctx.set('prvFind', 'pmt'); const p = await read(); cmp++; if (p.vis.prvPmt) bad('payment box visible when solving it'); await ctx.set('prvFind', 'pv'); }
  const hostile = async (id, v, re, find) => { await ctx.fill(); await openA(); if (find) { await ctx.set('prvFind', find); await ctx.set('prvPV', '5000'); } await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' | ' + o.sub); };
  await hostile('prvFV', '-5', /cannot be negative/); await hostile('prvFV', 'abc', /plain number/); await hostile('prvRate', '150', /no more than 100%/); await hostile('prvRate', '-1', /cannot be negative/);
  await hostile('prvT', '0', /above zero/); await hostile('prvT', '500', /no more than 100 years/); await hostile('prvPmt', 'x', /plain number/);
  await hostile('prvPV', '99999999999999', /no more than/, 'fv'); await hostile('prvPV', '0', /above zero/, 'fv');
  await ctx.fill(); await openA();
  { await ctx.set('prvGrow', 'abc'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('optional rise junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('prvInfl', '300'); const o = await read(); runs++; cmp++; if (!o.body || !/no more than 100%/.test(o.hint)) bad('inflation 300 ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('prvLump', 'zz'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('lump junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('prvFV', '99999999999999'); const o = await read(); runs++; cmp++; if (o.body || !/no more than/.test(o.hint)) bad('huge fv ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('prvFV', '1000000000000'); await ctx.set('prvRate', '0'); await ctx.set('prvT', '100'); const o = await read(); runs++; cmp++; if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.tip)) bad('extreme value ' + o.big); await ctx.fill(); await openA(); }
  { await ctx.seg('prvForever', 'forever'); await ctx.set('prvPmt', '100'); await ctx.set('prvPF', 'annual'); await ctx.set('prvGrow', '10'); await ctx.set('prvRate', '5'); await ctx.set('prvFV', ''); const o = await read(); runs++; cmp++; if (!o.body || !/below the discount rate/.test(o.hint)) bad('growth above the rate must be ignored with a hint: ' + o.hint); near(money(o.big), 100 / 0.05, 'forever with ignored growth', 0.0051); await ctx.fill(); await openA(); }
  { await ctx.set('prvFind', 'pv'); await ctx.set('prvFV', ''); await ctx.set('prvPmt', ''); const o = await read(); runs++; cmp++; if (o.body || !/Type/.test(o.sub)) bad('no amount and no payment ' + o.sub); await ctx.fill(); await openA(); }
  await ctx.fill();
  return { runs, fails, cmp };
};
