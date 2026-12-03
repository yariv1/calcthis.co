/* ORACLE for future-value-calculator: an INDEPENDENT re-implementation (never CalcThis.fvEngine / icEngine). Typed from the definitions (Wikipedia "Future value": FV = PV(1 + r)^n; annuity
   formula FV = PMT x ((1 + r)^n - 1) / r). Every payment is grown separately to the end: payment k of N is D x (1 + rise)^floor((k-1)/m), grows ge^(N-k) (end) or ge^(N-k+1) (start), where
   ge = the growth of one payment period; the part of the time after the last whole period grows with the interest formula for that fraction. Solved modes are checked by solving with this
   own function (linear for PV and payment, integer-month bisection for time, bisection for rate). Compared with what the page DISPLAYS over many random runs.
   Anchors typed by hand: 1,000 at 6% for 10 years = 1,790.85; plus 100 a year at the end = 3,108.93 (calculator.net's own example). */
module.exports = async function (ctx) {
  let seed = 20261204; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(4) : exp)); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pctT = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const PM = { none: 0, weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, annual: 1 }, NC = { annual: 1, semi: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365 };
  const grow = (r, comp, yrs) => (comp === 'cont' ? Math.exp(r * yrs) : Math.pow(1 + r / NC[comp], NC[comp] * yrs));
  /* expected balance after `months` for input i (rate decimal) */
  const fvAt = (i, months) => {
    const T = months / 12, m = PM[i.freq], D = (i.freq === 'none' ? 0 : (i.dir === 'w' ? -1 : 1) * i.pmt);
    if (!m || !D) return i.pv * grow(i.rate, i.comp, T);
    const N = Math.floor(T * m + 1e-9), ge = grow(i.rate, i.comp, 1 / m);
    let tot = i.pv * Math.pow(ge, N);
    for (let k = 1; k <= N; k++) tot += D * Math.pow(1 + (i.inc || 0), Math.floor((k - 1) / m)) * Math.pow(ge, N - k + (i.begin ? 1 : 0));
    const rem = T - N / m; if (rem > 1e-9) tot *= grow(i.rate, i.comp, rem);
    return tot;
  };
  const runsOut = (i, months) => { const ys = Math.floor(months / 12 + 1e-9); for (let y = 1; y <= ys; y++) if (fvAt(i, y * 12) < -0.005) return true; return fvAt(i, months) < -0.005; };
  const spanTxt = (mo) => { const y = Math.floor(mo / 12 + 1e-9), m = Math.round(mo - y * 12); const yy = m === 12 ? y + 1 : y, mm = m === 12 ? 0 : m; return (yy ? yy + (yy === 1 ? ' year' : ' years') : '') + (yy && mm ? ' ' : '') + (mm || !yy ? mm + (mm === 1 ? ' month' : ' months') : ''); };
  const parseSpan = (t) => { const y = /(\d[\d,]*) years?/.exec(t), m = /(\d+) months?/.exec(t); return (y ? parseInt(y[1].replace(/,/g, ''), 10) * 12 : 0) + (m ? parseInt(m[1], 10) : 0); };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.offsetParent!==null};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var o={lab:g("fvLab"),big:g("fvBig"),sub:g("fvSub"),tip:g("fvTip"),hint:g("fvHint"),mlab:g("fvMLab"),mval:g("fvMVal"),body:document.getElementById("fvBody").style.display!=="none",num:rows("fvNumT"),yr:rows("fvYearT"),bars:document.querySelectorAll("#fvChart svg rect").length,' +
    'notes:{},vis:{}};["fvPV","fvRate","fvT","fvPmt","fvFV","fvInc","fvInfl"].forEach(function(id){o.notes[id]=g(id+"Note");o.vis[id]=vis(id)});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("fvAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const IDS = ['fvPV', 'fvRate', 'fvT', 'fvPmt', 'fvFV', 'fvInc', 'fvInfl'];
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const apply = async (i) => {
    const a = IDS.map((id) => sset(id, '')); a.push(sset('fvFind', i.find || 'fv'), sset('fvTU', i.tu || 'years'), sseg('fvDir', i.dir || 'd'), sseg('fvWhen', i.begin ? 'start' : 'end'), sset('fvPmtF', i.freq || 'none'), sset('fvComp', i.comp || 'annual'));
    [['pv', 'fvPV'], ['rate', 'fvRate'], ['t', 'fvT'], ['pmt', 'fvPmt'], ['fv', 'fvFV'], ['incp', 'fvInc'], ['inflp', 'fvInfl']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    await js(a);
  };
  /* i: find, pv, ratep (percent), t, tu, pmt, freq, dir, begin, comp, incp, inflp, fv(goal) */
  const model = (i) => ({ pv: i.pv === undefined ? 0 : i.pv, rate: (i.rate === undefined ? 0 : i.rate) / 100, pmt: i.pmt === undefined ? 0 : i.pmt, freq: i.freq || 'none', dir: i.dir || 'd', begin: !!i.begin, comp: i.comp || 'annual', inc: (i.incp || 0) / 100 });
  const TUM = { years: 12, half: 6, quarters: 3, months: 1, days: 12 / 365.25 }, monthsOf = (i) => i.t * TUM[i.tu || 'years'];
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const f = i.find || 'fv', mdl = model(i), payOn = mdl.freq !== 'none' && mdl.pmt > 0, infl = (i.inflp || 0) / 100;
    let months = i.t === undefined ? null : monthsOf(i);
    const missing = (f !== 'rate' && i.rate === undefined) || (f !== 'n' && months === null) || (f !== 'fv' && i.fv === undefined) || (f !== 'pv' && f !== 'pmt' ? (i.pv === undefined && !payOn) : false) || (f === 'pmt' && mdl.freq === 'none') || (months !== null && months <= 0) || (f !== 'fv' && i.fv <= 0);
    if (missing) { cmp++; if (o.body) bad(tag + ' result shown with a missing/invalid box'); cmp++; if (!/Type|Pick|must be/.test(o.sub + ' ' + o.hint)) bad(tag + ' no explanation: ' + o.sub + ' | ' + o.hint); return; }
    let want = null, errExpected = false; mdl.pv = mdl.pv;
    if (f === 'pv') { const a = fvAt(Object.assign({}, mdl, { pv: 0 }), months), b = fvAt(Object.assign({}, mdl, { pv: 1 }), months); mdl.pv = (i.fv - a) / (b - a); if (!(mdl.pv > 0)) errExpected = true; }
    else if (f === 'pmt') { const a = fvAt(Object.assign({}, mdl, { pmt: 0 }), months), b = fvAt(Object.assign({}, mdl, { pmt: 1, dir: 'd' }), months); if (!(b - a > 0)) errExpected = true; const pm = (i.fv - a) / (b - a); mdl.dir = pm < 0 ? 'w' : 'd'; mdl.pmt = Math.abs(pm); }
    else if (f === 'n') {
      if (fvAt(mdl, 0) >= i.fv) errExpected = true; else if (fvAt(mdl, 1200) < i.fv) errExpected = true; else { let lo = 0, hi = 1200; while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (fvAt(mdl, mid) >= i.fv) hi = mid; else lo = mid; } months = hi; }
    } else if (f === 'rate') {
      const at = (r) => fvAt(Object.assign({}, mdl, { rate: r }), months);
      if (at(1) < i.fv) errExpected = true; else if (at(0) >= i.fv) mdl.rate = 0; else { let lo = 0, hi = 1; for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (at(mid) < i.fv) lo = mid; else hi = mid; } mdl.rate = (lo + hi) / 2; }
    }
    if (errExpected) { cmp++; if (o.body) bad(tag + ' result shown but the goal is not reachable / not needed'); cmp++; if (!o.sub || o.sub.length < 10) bad(tag + ' no explanation'); return; }
    if (runsOut(mdl, months)) { cmp++; if (o.body) bad(tag + ' result shown although withdrawals empty the account'); cmp++; if (!/use up the money/.test(o.sub + o.hint)) bad(tag + ' no run-out message: ' + o.sub + ' | ' + o.hint); return; }
    if (Math.abs(fvAt(mdl, months)) >= 1e15) { cmp++; if (o.body || !/above \$1,000 trillion/.test(o.sub + o.hint)) bad(tag + ' huge result shown or unexplained: ' + o.big + ' | ' + o.sub); return; }
    cmp++; if (!o.body) { bad(tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    const fv = Math.max(0, fvAt(mdl, months)), T = months / 12;
    const LAB = { fv: 'Future value', pv: 'Starting amount needed', pmt: 'Payment needed each period', n: 'Time needed', rate: 'Interest rate needed' }[f];
    cmp++; if (o.lab !== LAB) bad(tag + ' label ' + o.lab); cmp++; if ((o.mval !== o.big && !(/^\$[\d.]+[BT]$/.test(o.mval) && Math.abs(money(o.big)) >= 1e9)) || o.mlab !== { fv: 'Future value', pv: 'Start needed', pmt: 'Payment needed', n: 'Time needed', rate: 'Rate needed' }[f]) bad(tag + ' sticky bar ' + o.mval + ' / ' + o.mlab);
    if (f === 'fv') near(money(o.big), fv, tag + ' FV');
    else if (f === 'pv') near(money(o.big), mdl.pv, tag + ' PV');
    else if (f === 'pmt') near(money(o.big), mdl.pmt, tag + ' PMT');
    else if (f === 'n') { cmp++; if (o.big !== spanTxt(months)) bad(tag + ' time ' + o.big + ' vs ' + spanTxt(months)); }
    else near(pctT(o.big), mdl.rate * 100, tag + ' rate', 0.0051);
    near(money(cell(o.num, 'Future value')), fv, tag + ' FV row');
    near(money(cell(o.num, 'Starting amount')), mdl.pv, tag + ' start row');
    const put = mdl.pv + (mdl.freq !== 'none' ? (() => { const m = PM[mdl.freq], N = Math.floor(T * m + 1e-9); let s = 0; for (let k = 1; k <= N; k++) s += (mdl.dir === 'w' ? -1 : 1) * mdl.pmt * Math.pow(1 + mdl.inc, Math.floor((k - 1) / m)); return s; })() : 0);
    near(money(cell(o.num, 'Total you put in')), put, tag + ' put in');
    near(money(cell(o.num, 'Interest earned')), fv - put, tag + ' interest', 0.0105 + Math.abs(fv) * 1e-9);
    if (infl > 0) near(money(cell(o.num, 'Worth in today')), fv / Math.pow(1 + infl, T), tag + ' real value'); else { cmp++; if (cell(o.num, 'Worth in today') !== undefined) bad(tag + ' real row without inflation'); }
    cmp++; if (cell(o.num, 'Time') !== spanTxt(months)) bad(tag + ' time row ' + cell(o.num, 'Time'));
    /* year table: last balance = FV, one row per year */
    cmp++; const last = o.yr[o.yr.length - 1]; if (!last || (!/[MBT]$/.test(last[3]) && Math.abs(money(last[3]) - fv) > 0.51)) { if (o.yr.length < 41) bad(tag + ' last year balance ' + (last || []).join('|') + ' vs ' + fv); }
    if (o.yr.length > 1) { const row = o.yr[1], yv = parseFloat(row[0]); cmp++; if (isFinite(yv) && Number.isInteger(yv) && !/[MBT]$/.test(row[3]) && Math.abs(money(row[3]) - Math.max(0, fvAt(mdl, yv * 12))) > 0.51) bad(tag + ' year ' + yv + ' balance ' + row[3]); }
    cmp++; if (o.bars < 2) bad(tag + ' chart bars ' + o.bars);
    /* every typed visible field has a note */
    [['pv', 'fvPV'], ['rate', 'fvRate'], ['t', 'fvT'], ['pmt', 'fvPmt'], ['fv', 'fvFV'], ['incp', 'fvInc'], ['inflp', 'fvInfl']].forEach((q) => { if (o.vis[q[1]] || i[q[0]] !== undefined) { cmp++; if (!o.notes[q[1]]) bad(tag + ' no note under ' + q[1]); } });
    if (i.rate !== undefined && f !== 'rate') { cmp++; const eff = (grow(i.rate / 100, mdl.comp, 1) - 1) * 100; if (pctT((/effective ([\d.,]+%)/.exec(o.notes.fvRate) || [])[1]) !== Math.round(eff * 100) / 100 && Math.abs(pctT((/effective ([\d.,]+%)/.exec(o.notes.fvRate) || [])[1]) - eff) > 0.0051) bad(tag + ' rate note ' + o.notes.fvRate + ' eff ' + eff); }
  };
  const gen = () => {
    const f = pick(['fv', 'fv', 'fv', 'pv', 'pmt', 'n', 'rate']), i = { find: f, tu: pick(['years', 'years', 'months', 'half', 'quarters', 'days']) };
    i.t = i.tu === 'years' ? pick([0.5, 1, 2, 5, 10, 18.5, 30, 40]) : i.tu === 'months' ? pick([1, 6, 18, 30, 120, 365]) : i.tu === 'half' ? pick([1, 3, 20, 100]) : i.tu === 'quarters' ? pick([1, 5, 40, 200]) : pick([30, 400, 3652, 20000]);
    i.rate = pick([0, 0.5, 3, 6, 7.25, 12, 25]); i.comp = pick(['annual', 'semi', 'quarterly', 'monthly', 'weekly', 'daily', 'cont']);
    i.pv = pick([0, 1, 500, 1000, 25000, 250000]); i.freq = pick(['none', 'monthly', 'monthly', 'weekly', 'biweekly', 'quarterly', 'annual']); i.pmt = pick([0, 25, 100, 400, 2500]);
    i.dir = R() < 0.2 ? 'w' : 'd'; i.begin = R() < 0.3; if (R() < 0.3) i.incp = pick([0, 3, 10]); if (R() < 0.3) i.inflp = pick([0, 2.5, 8]);
    if (f !== 'fv') i.fv = pick([5000, 20000, 100000, 1000000, 0]);
    if (i.dir === 'w' && R() < 0.5) i.pv = pick([50000, 250000, 1000000]);
    if (f === 'n' && i.dir === 'w') i.dir = 'd';
    if (f === 'n' && i.pv === 0 && !(i.freq !== 'none' && i.pmt > 0)) i.pv = 1000;
    if (R() < 0.08) delete i.rate; if (R() < 0.05) delete i.t; if (R() < 0.05) delete i.pv;
    return i;
  };

  /* anchors */
  await ctx.fill(); await openA();
  curI = { anchor: 1 };
  await apply({ pv: 1000, rate: 6, t: 10, tu: 'years' }); { const o = await read(); runs++; near(money(o.big), 1790.85, 'anchor lump 1,790.85', 0.0051); }
  await apply({ pv: 1000, rate: 6, t: 10, tu: 'years', pmt: 100, freq: 'annual' }); { const o = await read(); runs++; near(money(o.big), 3108.93, 'anchor calculator.net 3,108.93', 0.0051); near(money(cell(o.num, 'Total you put in')), 2000, 'anchor put in'); near(money(cell(o.num, 'Interest earned')), 1108.93, 'anchor interest', 0.0051); }
  await apply({ pv: 1000, rate: 6, t: 10, tu: 'years', pmt: 100, freq: 'annual', begin: true }); { const o = await read(); runs++; near(money(o.big), 1790.85 + 100 * (Math.pow(1.06, 10) - 1) / 0.06 * 1.06, 'anchor annuity due', 0.0051); }
  await apply({ pv: 1000, rate: 6, t: 10, tu: 'years', comp: 'cont' }); { const o = await read(); runs++; near(money(o.big), 1000 * Math.exp(0.6), 'anchor continuous', 0.0051); }
  await apply({ find: 'pv', fv: 10000, rate: 6, t: 10, tu: 'years' }); { const o = await read(); runs++; near(money(o.big), 10000 / Math.pow(1.06, 10), 'anchor PV of 10,000', 0.0051); }
  await apply({ find: 'n', pv: 1000, fv: 2000, rate: 6, t: undefined, tu: 'years' }); { const o = await read(); runs++; cmp++; if (o.big !== '11 years 11 months') bad('anchor doubling time ' + o.big); }
  curI = null;
  for (let k = 0; k < 220; k++) await checkOne(gen(), 'fv#' + k);

  /* notes and hostile values */
  const note = async (id, v, re, tag) => { await ctx.set(id, v); const o = await read(); runs++; cmp++; if (!re.test(o.notes[id])) bad('note ' + tag + ' -> ' + o.notes[id] + ' | ' + o.hint); };
  await js(IDS.map((id) => sset(id, '')).concat([sset('fvFind', 'fv'), sset('fvPmtF', 'monthly'), sset('fvTU', 'years'), sseg('fvDir', 'd'), sseg('fvWhen', 'end'), sset('fvComp', 'annual')])); await openA();
  await note('fvPmt', '100', /Type the time first/, 'pmt without time');
  await note('fvInc', '3', /Used only with payments|Each year the payment rises/, 'rise note');
  await note('fvInfl', '2.5', /Type the other boxes first/, 'inflation without result');
  await note('fvT', '5', /^5 years = 60 months\.$/, 'time'); await ctx.set('fvTU', 'months'); await note('fvT', '18', /^18 months = 1\.5 years\.$/, 'time m'); await ctx.set('fvTU', 'years');
  await note('fvPV', '1000', /^You start with \$1,000\.00\.$/, 'pv');
  await note('fvRate', '6', /^6\.00% a year, added once a year, is an effective 6\.00% a year\.$/, 'rate'); await ctx.set('fvComp', 'monthly'); { const o = await read(); runs++; cmp++; if (!/effective 6\.17% a year/.test(o.notes.fvRate)) bad('effective rate note ' + o.notes.fvRate); } await ctx.set('fvComp', 'annual');
  await ctx.set('fvT', '10'); await note('fvPmt', '100', /^120 payments of \$100\.00 (= \$12,000\.00|\(rising 3\.00% a year\)) over the time\.$/, 'pmt note');
  await ctx.set('fvPmtF', 'none'); { const o = await read(); runs++; cmp++; if (!/Pick how often/.test(o.notes.fvPmt)) bad('pmt without freq ' + o.notes.fvPmt); } await ctx.set('fvPmtF', 'monthly');
  { const o = await read(); runs++; cmp++; if (!/In today's money the \$[\d,.]+ is worth/.test(o.notes.fvInfl)) bad('inflation note ' + o.notes.fvInfl); }
  const hostile = async (id, v, re) => { await ctx.set(id, v); const o = await read(); cmp++; runs++; if (!re.test(o.hint + ' | ' + o.sub + ' | ' + o.big)) bad('hostile ' + id + '=' + v + ' -> ' + o.hint + ' | ' + o.sub); await ctx.fill(); await openA(); };
  await ctx.fill(); await openA();
  await hostile('fvPV', '-5', /cannot be negative/); await hostile('fvPV', 'abc', /plain number/); await hostile('fvRate', '150', /no more than 100%/); await hostile('fvRate', '-1', /cannot be negative/);
  await hostile('fvT', '0', /above zero/); await hostile('fvT', '500', /no more than 100 years/); await hostile('fvPmt', 'x', /plain number/);
  { await ctx.set('fvInc', 'abc'); const o = await read(); runs++; cmp++; if (!o.body || !/plain number/.test(o.hint)) bad('optional rise junk hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('fvInfl', '300'); const o = await read(); runs++; cmp++; if (!o.body || !/no more than 100%/.test(o.hint)) bad('inflation 300 ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('fvPV', '99999999999999'); const o = await read(); runs++; cmp++; if (o.body || !/no more than/.test(o.hint)) bad('huge pv ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('fvPV', '1000000000000'); await ctx.set('fvRate', '100'); await ctx.set('fvT', '100'); const o = await read(); runs++; cmp++; if (/NaN|undefined|Infinity/.test(o.big + o.sub + o.tip)) bad('extreme overflow ' + o.big); await ctx.fill(); await openA(); }
  { await ctx.seg('fvDir', 'w'); await ctx.set('fvPmt', '100000'); const o = await read(); runs++; cmp++; if (o.body || !/use up the money/.test(o.sub + o.hint)) bad('withdrawals empty the account ' + o.sub); await ctx.fill(); await openA(); }
  { await ctx.set('fvFind', 'pv'); await ctx.set('fvFV', '10000'); await ctx.set('fvPmt', ''); await ctx.set('fvPV', 'abc'); const o = await read(); runs++; cmp++; if (!o.body) bad('junk in the hidden solved box hid the result: ' + o.hint); await ctx.fill(); await openA(); }
  { await ctx.set('fvFind', 'pv'); const o = await read(); runs++; cmp++; if (o.body || !/future value you want/.test(o.sub)) bad('pv mode without goal ' + o.sub); await ctx.fill(); await openA(); }
  await ctx.fill();
  return { runs, fails, cmp };
};
