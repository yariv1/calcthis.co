/* ORACLE for cagr-calculator: an INDEPENDENT re-implementation (never CalcThis.cagrEngine). Typed from the standard definitions (Wikipedia: Compound annual growth rate):
   CAGR = (end / start)^(1 / years) - 1; end = start (1 + g)^years; start = end / (1 + g)^years; years = ln(end / start) / ln(1 + g); months / 12, days / 365.25;
   real rate = (1 + g) / (1 + inflation) - 1; a fee comes off the rate. Compared with what the page DISPLAYS over many random runs of the four modes, dates, a pasted list,
   fees and inflation, a forecast, a goal and a comparison. Anchors typed by hand: 100 -> 800 in 15 years = 14.9%, 10,000 -> 12,000 in 5 years = 3.71%. */
module.exports = async function (ctx) {
  let seed = 20261207; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0; let curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; tol = tol === undefined ? 0.0051 : tol; const ae = Math.abs(exp); if (ae >= 1e12) tol = Math.max(tol, ae * 0.006); else if (ae >= 1e6) tol = Math.max(tol, 0.51); if (!(Math.abs(got - exp) <= tol)) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const relnear = (got, exp, tag) => { cmp++; if (!(Math.abs(got - exp) <= Math.max(0.0051, Math.abs(exp) * (Math.abs(exp) >= 1e15 ? 6e-4 : 2e-6)))) bad(tag + ' got ' + got + ' expected ' + exp); };
  const numT = (t) => { const m = String(t).replace(/,/g, '').replace(/−/g, '-').match(/(-)?(\d+\.?\d*(?:e\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const pctT = (t) => { const m = String(t).replace(/,/g, '').replace(/−/g, '-').match(/(-)?(\d+\.?\d*(?:e\d+)?)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : undefined; };
  const yearsOf = (t, u) => (u === 'months' ? t / 12 : u === 'days' ? t / 365.25 : t);
  const UTC = (s) => { let m; if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5; return NaN; };

  const IDS = ['cagStart', 'cagEnd', 'cagRate', 'cagT', 'cagD1', 'cagD2', 'cagList', 'cagInfl', 'cagFee', 'cagProj', 'cagGoal', 'cagBS', 'cagBE', 'cagBT', 'cagCS', 'cagCE', 'cagCT'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("cagLab"),big:g("cagBig"),sub:g("cagSub"),tip:g("cagTip"),body:vis("cagBody"),hint:g("cagHint"),mlab:g("cagMLab"),mval:g("cagMVal"),num:rows("cagNumT"),lst:rows("cagListT"),lst2:g("cagListT2"),real:rows("cagRealT"),prj:rows("cagProjT"),goal:g("cagGoalT"),' +
    'realVis:vis("cagRealWrap"),prjVis:vis("cagProjWrap"),goalVis:vis("cagGoalWrap"),cmpVis:vis("cagCmpWrap"),lstVis:vis("cagListWrap"),speed:[].map.call(document.querySelectorAll("#cagSpeed .cag-row b"),function(b){return b.textContent}),cmp:[].map.call(document.querySelectorAll("#cagCmp .cag-row"),function(r){return [r.querySelector(".cag-rl").textContent,r.querySelector("b").textContent]}),svg:document.querySelectorAll("#cagChart svg").length,how:document.querySelectorAll("#cagHow li").length};' +
    '["cagFind","cagStart","cagEnd","cagRate","cagT","cagD1","cagD2","cagList","cagLU","cagInfl","cagFee","cagProj","cagGoal","cagB","cagC"].forEach(function(i){o[i+"Note"]=g(i+"Note")});o.chartKey=g("cagChartKey");return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("cagAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const clearAll = () => IDS.map((id) => sset(id, ''));
  const gnum = (x) => String(x);

  /* expected result for one input set */
  const expect = (i) => {
    const f = i.find || 'rate';
    let ppyL = { year: 1, quarter: 4, month: 12 }[i.lu || 'year'];
    if (i.list) {
      const v = i.list; if (!(v[0] > 0)) return { err: 'listfirst' };
      const n = v.length - 1; return { kind: 'rate', S: v[0], E: v[n], t: n / ppyL, g: (Math.pow(v[n] / v[0], ppyL / n) - 1) * 100, n, ppyL };
    }
    let t = null, fromDates = false;
    if (f !== 'time') {
      if (i.d1 !== undefined && i.d2 !== undefined && UTC(i.d2) > UTC(i.d1)) { t = (UTC(i.d2) - UTC(i.d1)) / 365.25; fromDates = true; }
      else if (i.t !== undefined) t = yearsOf(i.t, i.tu || 'years');
    }
    const need = f === 'rate' ? [i.S, i.E, t] : f === 'end' ? [i.S, i.g, t] : f === 'start' ? [i.E, i.g, t] : [i.S, i.E, i.g];
    if (need.some((x) => x === undefined || x === null)) return { err: 'few' };
    if (f !== 'time' && !(t > 0)) return { err: 't0' };
    if (f !== 'time' && t > 1000) return { err: 'tbig' };
    if ((f === 'rate' || f === 'time' || f === 'end') && i.S === 0) return { err: 'S0' };
    if ((f === 'start' || f === 'time') && i.E === 0) return { err: 'E0' };
    let S = i.S, E = i.E, g = i.g;
    if (f === 'rate') g = (Math.pow(E / S, 1 / t) - 1) * 100;
    else if (f === 'end') E = S * Math.pow(1 + g / 100, t);
    else if (f === 'start') S = E / Math.pow(1 + g / 100, t);
    else { if (S === E) return { err: 'same' }; const l = Math.log(1 + g / 100); if (l === 0) return { err: 'never' }; t = Math.log(E / S) / l; if (!(t >= 0)) return { err: 'never' }; }
    return { kind: f, S, E, t, g, fromDates };
  };
  const apply = async (i) => {
    const a = clearAll(); a.push(sset('cagFind', i.find || 'rate'), sseg('cagTU', i.tu || 'years'), sseg('cagLU', i.lu || 'year'));
    [['S', 'cagStart'], ['E', 'cagEnd'], ['g', 'cagRate'], ['t', 'cagT'], ['d1', 'cagD1'], ['d2', 'cagD2'], ['infl', 'cagInfl'], ['fee', 'cagFee'], ['proj', 'cagProj'], ['goal', 'cagGoal'], ['bs', 'cagBS'], ['be', 'cagBE'], ['bt', 'cagBT'], ['cs', 'cagCS'], ['ce', 'cagCE'], ['ct', 'cagCT']].forEach((q) => { if (i[q[0]] !== undefined) a.push(sset(q[1], i[q[0]])); });
    if (i.list) a.push(sset('cagList', i.list.join(' ')));
    await js(a);
  };
  const check = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++; const e = expect(i);
    if (e.err) {
      cmp++; if (o.body) bad(tag + ' result shown for ' + e.err);
      cmp++; if (!/Type|Fix|Finish|must|above zero|same|never|At .* a year|too large/.test(o.sub + ' ' + o.hint)) bad(tag + ' no explanation ' + e.err + ': ' + o.sub);
      return;
    }
    cmp++; if (!o.body) { bad(tag + ' result hidden; hint ' + o.hint + ' sub ' + o.sub); return; }
    const kind = e.kind;
    if (kind === 'rate') near(pctT(o.big), e.g, tag + ' CAGR', 0.0051 + Math.abs(e.g) * 1e-12);
    else if (kind === 'end') relnear(numT(o.big), e.E, tag + ' end');
    else if (kind === 'start') relnear(numT(o.big), e.S, tag + ' start');
    else relnear(numT(o.big), e.t, tag + ' time');
    cmp++; if (o.mval !== o.big) bad(tag + ' sticky bar ' + o.mval + ' vs ' + o.big);
    const tg = (e.E / e.S - 1) * 100;
    const tr = cell(o.num, 'Total growth'); cmp++; if (tr === undefined) bad(tag + ' no total growth row'); else near(pctT(tr), tg, tag + ' total growth', 0.0051 + Math.abs(tg) * 1e-12);
    const gr = cell(o.num, 'CAGR'); cmp++; if (gr === undefined) bad(tag + ' no CAGR row'); else near(pctT(gr), e.g, tag + ' CAGR row', 0.0051 + Math.abs(e.g) * 1e-12);
    const tm = cell(o.num, 'Time'); cmp++; if (tm === undefined) bad(tag + ' no time row'); else { const ty = numT(tm); near(ty, Math.round(e.t * 100) / 100 === 0 ? ty : e.t, tag + ' time row', 0.0051 + 1e-9); }
    cmp++; if (e.fromDates && !/from your dates/.test(tm || '')) bad(tag + ' dates not marked');
    const fac = cell(o.num, 'Grew by a factor'); cmp++; if (fac === undefined || Math.abs(parseFloat(fac.replace(/,/g, '')) - e.E / e.S) > 0.00006 + e.E / e.S * 1e-9) bad(tag + ' factor ' + fac + ' vs ' + e.E / e.S);
    const sa = cell(o.num, 'Simple average'); cmp++; if (sa === undefined) bad(tag + ' no simple average'); else near(pctT(sa), tg / e.t, tag + ' simple avg', 0.0051 + Math.abs(tg / e.t) * 1e-12);
    if (e.g !== 0 && e.g > -100) { const hh = o.num.find((x) => /^(Doubling|Halving) time/.test(x[0])); cmp++; if (!hh) bad(tag + ' no doubling row'); else near(numT(hh[1]), Math.log(e.g > 0 ? 2 : 0.5) / Math.log(1 + e.g / 100), tag + ' doubling', 0.0051 + 1e-9); }
    cmp++; if (o.svg !== 1) bad(tag + ' chart missing');
    cmp++; if (o.how < 1) bad(tag + ' no steps');
    /* strip: 4 bars, middle = same rate */
    cmp++; if (o.speed.length !== 4) bad(tag + ' speed bars ' + o.speed.length); else { near(pctT(o.speed[1]), e.g, tag + ' speed mid', 0.0051 + Math.abs(e.g) * 1e-12); [[0, 0.5], [2, 1.5], [3, 2]].forEach((q) => near(pctT(o.speed[q[0]]), (Math.pow(e.E / e.S, 1 / (e.t * q[1])) - 1) * 100, tag + ' speed ' + q[1], 0.0051 + 1e-9)); }
    /* notes: every typed field must say something */
    const typed = { cagStart: i.S, cagEnd: i.E, cagRate: i.g, cagT: i.t };
    Object.keys(typed).forEach((id) => { cmp++; if (typed[id] !== undefined && !o[id + 'Note']) bad(tag + ' ' + id + ' silent'); });
    /* fee and inflation */
    const fee = i.fee || 0, infl = i.infl || 0;
    cmp++; if ((fee > 0 || infl > 0) !== o.realVis) bad(tag + ' fee/inflation table visibility ' + o.realVis);
    if (fee > 0 || infl > 0) {
      const gf = e.g - fee;
      if (fee > 0) { near(pctT(cell(o.real, 'After the yearly fee')), gf, tag + ' after fee', 0.0051 + Math.abs(gf) * 1e-12); relnear(numT(cell(o.real, 'Ending value after the fee')), e.S * Math.pow(1 + gf / 100, e.t), tag + ' end after fee'); }
      if (infl > 0) { const rr = ((1 + gf / 100) / (1 + infl / 100) - 1) * 100; near(pctT(cell(o.real, 'After inflation')), rr, tag + ' real rate', 0.0051 + Math.abs(rr) * 1e-12); relnear(numT(cell(o.real, 'Ending value in today')), e.S * Math.pow(1 + gf / 100, e.t) / Math.pow(1 + infl / 100, e.t), tag + ' real end'); }
    }
    /* forecast */
    cmp++; if ((i.proj > 0) !== o.prjVis) bad(tag + ' forecast visibility');
    if (i.proj > 0) { const last = o.prj[o.prj.length - 1]; relnear(numT(last[1]), e.E * Math.pow(1 + e.g / 100, i.proj), tag + ' forecast'); }
    /* goal */
    cmp++; if ((i.goal !== undefined) !== o.goalVis) bad(tag + ' goal visibility');
    if (i.goal > 0) { const m = o.goal.replace(/,/g, '').replace(/−/g, '-').match(/takes (-?[\d.]+(?:e\d+)?)% a year/); cmp++; if (!m) bad(tag + ' goal text ' + o.goal); else near(parseFloat(m[1]), (Math.pow(i.goal / e.S, 1 / e.t) - 1) * 100, tag + ' goal rate', 0.0051 + 1e-9); }
    /* compare */
    const cs = []; if (i.bs > 0 && i.be >= 0 && i.bt > 0) cs.push((Math.pow(i.be / i.bs, 1 / i.bt) - 1) * 100); if (i.cs > 0 && i.ce >= 0 && i.ct > 0) cs.push((Math.pow(i.ce / i.cs, 1 / i.ct) - 1) * 100);
    cmp++; if ((cs.length > 0) !== o.cmpVis) bad(tag + ' compare visibility');
    if (cs.length) { const all = cs.concat([e.g]).sort((a, b) => b - a); cmp++; if (o.cmp.length !== all.length) bad(tag + ' compare rows ' + o.cmp.length); else all.forEach((v, k) => near(pctT(o.cmp[k][1]), v, tag + ' compare #' + k, 0.0051 + Math.abs(v) * 1e-12)); }
    if (e.n !== undefined) {
      cmp++; if (!o.lstVis) bad(tag + ' list table hidden');
      const m = o.lst2.replace(/,/g, '').replace(/−/g, '-').match(/average of the \w+ growth rates is (-?[\d.]+)% a \w+,? but the value really grew (-?[\d.]+)% a \w+(?: \((-?[\d.]+)% a year\))?/);
      cmp++; if (!m) bad(tag + ' list sentence ' + o.lst2); else {
        const v = i.list, per = []; for (let k = 1; k < v.length; k++) if (v[k - 1] > 0) per.push((v[k] / v[k - 1] - 1) * 100);
        near(parseFloat(m[1]), per.reduce((a, b) => a + b, 0) / per.length, tag + ' list avg', 0.0051 + 1e-9);
        near(parseFloat(m[2]), (Math.pow(v[v.length - 1] / v[0], 1 / e.n) - 1) * 100, tag + ' list per period', 0.0051 + 1e-9);
        near(m[3] === undefined ? parseFloat(m[2]) : parseFloat(m[3]), e.g, tag + ' list per year', 0.0051 + Math.abs(e.g) * 1e-12);
      }
    }
  };
  const rnd2 = (a, b) => Math.round((a + R() * (b - a)) * 100) / 100;
  const gen = () => {
    const i = {}, f = pick(['rate', 'rate', 'rate', 'end', 'start', 'time']); i.find = f;
    const S = pick([rnd2(1, 5000), rnd2(0.5, 5), rnd2(1000, 3e6), 100, 1000, 10000]), mult = pick([0.1, 0.5, 0.9, 1.2, 1.5, 2, 5, 8, 40]), E = Math.round(S * mult * 100) / 100;
    const tu = pick(['years', 'years', 'months', 'days']); i.tu = tu;
    i.t = tu === 'years' ? pick([0.5, 1, 2, 5, 7.5, 15, 40]) : tu === 'months' ? pick([3, 6, 18, 30, 120]) : pick([120, 365, 1489, 4000]);
    const g = pick([-50, -9.14, 0, 0.5, 3.5, 7.2, 8, 20, 100]);
    if (f === 'rate') { i.S = S; i.E = E; } else if (f === 'end') { i.S = S; i.g = g; } else if (f === 'start') { i.E = E; i.g = g; } else { i.S = S; i.E = pick([E, S * 2, S / 2]); i.g = pick([3.5, 7.2, 8, 20, -10, 0]); delete i.t; delete i.tu; i.tu = 'years'; }
    if (f !== 'time' && R() < 0.2) { const y = ri(2000, 2020), d = ri(1, 28); i.d1 = y + '-' + ri(1, 12) + '-' + d; i.d2 = (y + ri(1, 6)) + '-' + ri(1, 12) + '-' + d; }
    if (R() < 0.25) { i.infl = pick([0, 2, 3, 6]); i.fee = pick([0, 0.5, 1, 2]); }
    if (R() < 0.2) i.proj = pick([1, 5, 10, 25]);
    if (R() < 0.2) i.goal = pick([5000, 20000, 1e6]);
    if (R() < 0.2) { i.bs = pick([1000, 500]); i.be = pick([1800, 400, 0]); i.bt = pick([4, 2.5]); }
    if (R() < 0.1) { i.cs = 1000; i.ce = 1500; i.ct = 3; }
    return i;
  };
  const genList = () => { const n = ri(2, 12), v = [pick([100, 50, 7.5, 1000])]; for (let k = 1; k < n; k++) v.push(Math.round(v[k - 1] * pick([0.8, 0.95, 1, 1.05, 1.12, 1.3]) * 100) / 100); return { list: v, lu: pick(['year', 'quarter', 'month']), infl: pick([undefined, 3]), proj: pick([undefined, 5]) }; };

  /* anchors */
  await ctx.fill(); await openA();
  await check({ find: 'rate', S: 10000, E: 12000, t: 5, tu: 'years' }, 'anchor 1');
  { const o = await read(); near(pctT(o.big), 3.7137, 'anchor 3.71%', 0.0051); }
  await check({ find: 'rate', S: 100, E: 800, t: 15, tu: 'years' }, 'anchor wiki');
  { const o = await read(); near(pctT(o.big), 14.87, 'anchor Wikipedia 14.9%', 0.0051); }
  await check({ find: 'end', S: 5000, g: 8, t: 10, tu: 'years' }, 'anchor end');
  { const o = await read(); relnear(numT(o.big), 10794.62, 'anchor 5000 at 8% 10y'); }
  await check({ find: 'time', S: 1000, E: 2000, g: 7, tu: 'years' }, 'anchor time');
  { const o = await read(); near(numT(o.big), 10.24, 'anchor doubling at 7%', 0.0051); }
  for (let k = 0; k < 170; k++) await check(gen(), 'run#' + k);
  for (let k = 0; k < 40; k++) await check(Object.assign({ find: 'rate', S: 100, E: 200, t: 5, tu: 'years' }, genList()), 'list#' + k);

  /* hostile inputs must explain themselves */
  const bads = [
    [{ find: 'rate', S: 0, E: 100, t: 5 }, /above zero/], [{ find: 'rate', S: 100, E: 100, t: 0 }, /above zero|Fix|Finish/], [{ find: 'rate', S: 'abc', E: 100, t: 5 }, /plain number/],
    [{ find: 'rate', S: 100, E: 100, t: 2000 }, /1,000 years/], [{ find: 'end', S: 100, g: -100, t: 5 }, /above −100/], [{ find: 'time', S: 100, E: 100, g: 5 }, /same/], [{ find: 'time', S: 100, E: 50, g: 5 }, /never/]
  ];
  for (const b of bads) { curI = b[0]; await apply(b[0]); const o = await read(); runs++; cmp++; if (o.body) bad('hostile result shown ' + JSON.stringify(b[0])); cmp++; if (!b[1].test(o.sub + ' ' + o.hint + ' ' + o.cagStartNote + ' ' + o.cagRateNote + ' ' + o.cagTNote)) bad('hostile no explanation ' + JSON.stringify(b[0]) + ' sub ' + o.sub + ' hint ' + o.hint); }
  /* silent-field checks */
  curI = null; await ctx.fill(); await openA();
  await js(clearAll().concat([sset('cagInfl', '3')])); { const o = await read(); runs++; cmp++; if (!/Type the rest above/.test(o.cagInflNote)) bad('inflation prerequisite note: ' + o.cagInflNote); }
  await js(clearAll().concat([sset('cagFee', '1')])); { const o = await read(); runs++; cmp++; if (!/Type the rest above/.test(o.cagFeeNote)) bad('fee prerequisite note: ' + o.cagFeeNote); }
  await js(clearAll().concat([sset('cagProj', '10')])); { const o = await read(); runs++; cmp++; if (!/Type the rest above/.test(o.cagProjNote)) bad('forecast prerequisite note: ' + o.cagProjNote); }
  await js(clearAll().concat([sset('cagGoal', '5000')])); { const o = await read(); runs++; cmp++; if (!/Type the rest above/.test(o.cagGoalNote)) bad('goal prerequisite note: ' + o.cagGoalNote); }
  await js(clearAll().concat([sset('cagD1', '2021-03-15')])); { const o = await read(); runs++; cmp++; if (!/end date/i.test(o.cagD1Note)) bad('date1 note: ' + o.cagD1Note); }
  await js(clearAll().concat([sset('cagList', '100')])); { const o = await read(); runs++; cmp++; if (!/at least two/.test(o.cagListNote)) bad('list note: ' + o.cagListNote); }
  await js(clearAll().concat([sset('cagBS', '1000')])); { const o = await read(); runs++; cmp++; if (!/Growth B/.test(o.cagBNote)) bad('compare B note: ' + o.cagBNote); }
  await ctx.fill();
  return { runs, fails };
};
