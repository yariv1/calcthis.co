/* ORACLE for net-worth-calculator: an INDEPENDENT re-implementation (never CalcThis.nwEngine). Net worth = assets - debts; secured debts = loans typed on home / property / vehicle rows + mortgage and lease debts;
   liquid net worth = cash + investments - debts that are not secured; without home and vehicles = net worth - sum(value - loan) over home and vehicle rows; projection by CLOSED FORMS
   (group value x (1+g)^(n/12); investments plus saving x ((1+m)^n - 1) / m, m = (1+g)^(1/12) - 1; debt D q^n - pay (q^n - 1) / (q - 1) floored at 0); goal months by scanning, saving needed from linearity;
   US medians and percentiles typed by hand from the Federal Reserve 2025 SCF report (Table 2, Table A.2). Compared with what the page DISPLAYS over many random runs. */
module.exports = async function (ctx) {
  let seed = 20261209; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI).slice(0, 400) : '')); };
  const near = (got, exp, tag) => { cmp++; if (!(Math.abs(got - exp) <= Math.max(0.0101, Math.abs(exp) * 1e-9))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const same = (cond, m) => { cmp++; if (!cond) bad(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const num = (t) => parseFloat(String(t).replace(/,/g, ''));
  const HAS = { home: 1, prop: 1, veh: 1 };
  const GROUP = { cash: 'cash', invest: 'invest', retire: 'retire', home: 'prop', prop: 'prop', veh: 'veh', other: 'other' };
  const AKL = { cash: 'Checking and savings', invest: 'Investments', retire: 'Retirement accounts', home: 'Home you live in', prop: 'Other property', veh: 'Vehicles', other: 'Other assets' };
  const DKL = { card: 'Credit cards', student: 'Student loans', personal: 'Personal loans', consumer: 'Consumer loan or buy now, pay later', lease: 'Lease purchase', mortgage: 'Mortgage or home loan', other: 'Other debt' };
  const GN = { cash: 'Cash', invest: 'Investments', retire: 'Retirement accounts', prop: 'Home and property', veh: 'Vehicles', other: 'Other assets' };
  const GL = ['cash', 'invest', 'retire', 'prop', 'veh', 'other'];
  const DEF = { cash: 0.02, invest: 0.06, retire: 0.06, prop: 0.03, veh: -0.10, other: 0 };
  const SPR = { invest: 1, retire: 1, prop: 1, other: 1 };
  const GID = { cash: 'nwGc', invest: 'nwGi', retire: 'nwGr', prop: 'nwGp', veh: 'nwGv', other: 'nwGo' };
  const US = { all: [215900, 1241500, 'all US families'], a1: [33000, 135400, 'US families headed by someone under 35'], a2: [155600, 681900, 'US families headed by someone aged 35 to 44'], a3: [253700, 1244500, 'US families headed by someone aged 45 to 54'], a4: [411900, 1878000, 'US families headed by someone aged 55 to 64'], a5: [431300, 1897600, 'US families headed by someone aged 65 to 74'], a6: [504900, 1962200, 'US families headed by someone aged 75 or older'], e1: [18600, 294300, 'US families headed by someone with no high school diploma'], e2: [106700, 470600, 'US families headed by someone with a high school diploma'], e3: [181000, 661200, 'US families headed by someone with some college'], e4: [505400, 2263300, 'US families headed by someone with a college degree'], i1: [14400, 136800, 'US families in the lowest 20% of usual income'], i2: [77100, 266800, 'US families in the 20th to 40th percentile of usual income'], i3: [188200, 442600, 'US families in the 40th to 60th percentile of usual income'], i4: [362500, 798200, 'US families in the 60th to 80th percentile of usual income'], i5: [814600, 1441600, 'US families in the 80th to 90th percentile of usual income'], i6: [3669900, 7681900, 'US families in the top 10% of usual income'] };
  const PC = [[25, 27900], [50, 215900], [75, 812800], [90, 2539200]];

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={big:g("nwBig"),sub:g("nwSub"),tip:g("nwTip"),body:vis("nwBody"),hint:g("nwHint"),mval:g("nwMVal"),num:rows("nwNumT"),own:rows("nwOwnT"),owe:rows("nwOweT"),items:rows("nwItemsT"),us:rows("nwUsT"),usKey:g("nwUsKey"),usVis:vis("nwUsWrap"),oweVis:vis("nwOweWrap"),itemsVis:vis("nwItemsWrap"),proj:rows("nwProjT"),projVis:vis("nwProjWrap"),chart:[].map.call(document.querySelectorAll("#nwChart .nw-key span"),function(s){return s.textContent}),goal:rows("nwGoalT"),goalVis:vis("nwGoalWrap"),goalKey:g("nwGoalKey"),snap:rows("nwSnapT"),move:rows("nwMoveT"),moveVis:vis("nwMoveWrap"),moveKey:g("nwMoveKey"),how:document.querySelectorAll("#nwHow li").length,notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".card .av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sclick = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("nwAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', closeA = '(function(){var a=document.getElementById("nwAdvBtn");if(/Go simple/.test(a.textContent))a.click()})()';
  const rnd = () => { const v = pick([0, 1, ri(1, 999), ri(1000, 99999), ri(100000, 2000000), ri(1, 999999) / 100]); const t = Math.round(v * 100) / 100; return String(t); };
  const fmt = (s) => (R() < 0.3 && Number(s) >= 1000 ? Number(s).toLocaleString('en-US', { maximumFractionDigits: 2 }) : s);

  const apply = async (S) => {
    await js([sclick('nwSnapClr'), sclick('nwClear'), closeA, sset('nwCur', S.cur || 'USD')]);
    const a = [];
    [1, 2, 3, 4, 5, 6].forEach((n, i) => { const r = S.A[i]; if (r.v !== undefined) a.push(sset('nwAV' + n, r.vs)); if (r.o !== undefined) a.push(sset('nwAO' + n, r.os)); });
    [1, 2, 3, 4].forEach((n, i) => { if (S.D[i] !== undefined) a.push(sset('nwDV' + n, S.Ds[i])); });
    await js(a);
    for (const side of ['A', 'D']) {
      for (const x of (side === 'A' ? S.XA : S.XD)) {
        const n = await ctx.eval('__qa.click("' + (side === 'A' ? 'nwAddA' : 'nwAddD') + '");document.querySelector("#nw' + (side === 'A' ? 'Assets' : 'Debts') + ' .nw-row:last-child").getAttribute("data-n")');
        const P = 'nw' + side, b = [sset(P + 'K' + n, x.kind)];
        if (x.name) b.push(sset(P + 'T' + n, x.name));
        if (x.v !== undefined) b.push(sset(P + 'V' + n, x.vs));
        if (x.o !== undefined) b.push(sset(P + 'O' + n, x.os));
        await js(b);
      }
    }
    if (S.adv) {
      const b = [openA];
      Object.keys(S.adv).forEach((id) => b.push(sset(id, S.adv[id])));
      await js(b);
    }
  };

  /* independent projection */
  const proj = (X, S, spread, save, n) => {
    const A0 = X.g, rate = (k) => Math.max(-0.99, S.gr[k] + (spread && SPR[k] ? spread : 0));
    let A = 0;
    GL.forEach((k) => { let b = A0[k] * Math.pow(1 + rate(k), n / 12); if (k === 'invest' && save) { const m = Math.pow(1 + rate(k), 1 / 12) - 1; b += m === 0 ? save * n : save * (Math.pow(1 + m, n) - 1) / m; } A += b; });
    const q = 1 + S.dr / 12; let D;
    if (S.dr === 0) D = X.L - S.pay * n; else D = X.L * Math.pow(q, n) - S.pay * (Math.pow(q, n) - 1) / (q - 1);
    D = Math.max(0, D);
    return { A, D, nw: A - D };
  };
  const spanT = (mo) => { const y = Math.floor(mo / 12), m = mo % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !o.length) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };

  const build = () => {
    const S = { cur: 'USD', A: [], D: [], Ds: [], XA: [], XD: [], adv: null };
    const kinds = ['cash', 'invest', 'retire', 'home', 'veh', 'other'];
    kinds.forEach((k, i) => { const r = {}; if (R() < 0.7) { r.v = Number(rnd()); r.vs = fmt(String(r.v)); } if (HAS[k] && R() < 0.5) { r.o = Number(rnd()); r.os = fmt(String(r.o)); } S.A.push(r); });
    for (let i = 0; i < 4; i++) { if (R() < 0.6) { S.D[i] = Number(rnd()); S.Ds[i] = fmt(String(S.D[i])); } }
    const ak = ['cash', 'invest', 'retire', 'home', 'prop', 'veh', 'other'], dk = ['card', 'student', 'personal', 'consumer', 'lease', 'mortgage', 'other'];
    for (let i = ri(0, 2); i > 0; i--) { const kind = pick(ak), x = { kind, name: R() < 0.5 ? pick(['Rental flat', 'Boat', 'Gold', 'Second car']) : '' }; if (R() < 0.8) { x.v = Number(rnd()); x.vs = fmt(String(x.v)); } if (HAS[kind] && R() < 0.6) { x.o = Number(rnd()); x.os = fmt(String(x.o)); } S.XA.push(x); }
    for (let i = ri(0, 2); i > 0; i--) { const x = { kind: pick(dk), v: Number(rnd()) }; x.vs = fmt(String(x.v)); S.XD.push(x); }
    S.gr = Object.assign({}, DEF); S.dr = 0; S.pay = 0; S.save = 0; S.years = 10; S.spend = null; S.goal = null; S.cmp = 'all';
    if (R() < 0.7) {
      S.adv = {};
      if (R() < 0.5) { S.spend = pick([500, 2500, 3000.5, 12000]); S.adv.nwSpend = String(S.spend); }
      if (R() < 0.7) { S.years = pick([1, 2, 3, 5, 7, 10, 12, 15, 20, 25, 30]); S.adv.nwYears = String(S.years); } else S.years = 10;
      if (R() < 0.6) { S.save = pick([0, 100, 500, 2500]); S.adv.nwSave = String(S.save); }
      if (R() < 0.5) { S.pay = pick([0, 200, 800, 3000]); S.adv.nwPay = String(S.pay); }
      if (R() < 0.5) { S.dr = pick([0, 4, 7.5, 18]) / 100; S.adv.nwDR = String(S.dr * 100); }
      GL.forEach((k) => { if (R() < 0.4) { const v = pick([-10, 0, 1.5, 4, 8, 12]); S.gr[k] = v / 100; S.adv[GID[k]] = String(v); } });
      if (R() < 0.6) { S.goal = pick([50000, 250000, 1000000, 2500000]); S.adv.nwGoal = String(S.goal); }
      if (R() < 0.5) { S.cmp = pick(Object.keys(US)); S.adv.nwCmp = S.cmp; }
    }
    return S;
  };

  const expectAndCompare = async (S) => {
    const rowsA = [], rowsD = [];
    S.A.forEach((r, i) => { const kind = ['cash', 'invest', 'retire', 'home', 'veh', 'other'][i]; if (r.v !== undefined || r.o !== undefined) rowsA.push({ kind, v: r.v || 0, o: HAS[kind] ? (r.o || 0) : 0, name: '' }); });
    S.XA.forEach((x) => { if (x.v !== undefined || (x.o !== undefined && HAS[x.kind])) rowsA.push({ kind: x.kind, v: x.v || 0, o: HAS[x.kind] ? (x.o || 0) : 0, name: x.name }); });
    ['card', 'student', 'personal', 'other'].forEach((kind, i) => { if (S.D[i] !== undefined) rowsD.push({ kind, v: S.D[i] }); });
    S.XD.forEach((x) => rowsD.push({ kind: x.kind, v: x.v }));
    const g = { cash: 0, invest: 0, retire: 0, prop: 0, veh: 0, other: 0 }; let A = 0, loans = 0, eq = 0, sec = 0, un = 0; const dk = {};
    rowsA.forEach((r) => { g[GROUP[r.kind]] += r.v; A += r.v; loans += r.o; if (r.kind === 'home' || r.kind === 'veh') eq += r.v - r.o; });
    rowsD.forEach((d) => { dk[d.kind] = (dk[d.kind] || 0) + d.v; if (d.kind === 'mortgage' || d.kind === 'lease') sec += d.v; else un += d.v; });
    const L = loans + sec + un, nw = A - L, liquid = g.cash + g.invest, X = { g, A, L, nw, liquid, liq: liquid - un, noHV: nw - eq, loans, un };
    const any = rowsA.length + rowsD.length > 0;
    const d = await read(); curI = S;
    if (!any) { same(d.big === '—' && !d.body, 'empty state shows a result: ' + d.big); return; }
    same(d.body, 'body hidden with data');
    near(money(d.big), nw, 'headline net worth');
    const lab = (rows, l) => { const r = rows.find((x) => x[0] === l); return r ? r[1] : undefined; };
    near(money(lab(d.num, 'Total assets')), A, 'total assets'); near(money(lab(d.num, 'Total debts')), L, 'total debts'); near(money(lab(d.num, 'Net worth')), nw, 'net worth row');
    const rt = lab(d.num, 'Debts as a share of assets'); if (A > 0) near(num(rt), L / A * 100, 'ratio'); else same(rt === '—', 'ratio dash ' + rt);
    near(money(lab(d.num, 'Liquid assets (cash and investments)')), liquid, 'liquid'); near(money(lab(d.num, 'Liquid net worth')), X.liq, 'liquid net worth'); near(money(lab(d.num, 'Net worth without home and vehicles')), X.noHV, 'without home and vehicles');
    const mo = lab(d.num, 'Months of spending your cash covers');
    if (S.spend && S.spend > 0) { same(mo !== undefined, 'months row missing'); if (mo !== undefined) near(num(mo), g.cash > 0 ? Math.round(g.cash / S.spend * 10) / 10 : 0, 'months of spending'); } else same(mo === undefined, 'months row shown without spending');
    GL.forEach((k) => { const r = d.own.find((x) => x[0] === GN[k]); if (g[k] > 0) { same(!!r, 'own row ' + k); if (r) { near(money(r[1]), g[k], 'own ' + k); near(num(r[2]), g[k] / A * 100, 'share ' + k); } } else same(!r, 'own row for empty group ' + k); });
    const oweExp = Object.assign({}, dk), hasOwe = rowsD.length > 0 || loans > 0;
    same(d.oweVis === hasOwe, 'owe table visibility');
    if (hasOwe) { if (loans > 0) near(money(lab(d.owe, 'Loans on what you own')), loans, 'loans on assets'); Object.keys(oweExp).forEach((k) => { const v = lab(d.owe, DKL[k]); same(v !== undefined, 'owe row ' + k); if (v !== undefined) near(money(v), oweExp[k], 'owe ' + k); }); }
    const items = rowsA.filter((r) => r.o > 0 || r.name);
    same(d.itemsVis === items.length > 0, 'items visibility');
    if (items.length) { same(d.items.length === items.length + 1, 'items count ' + d.items.length); items.forEach((r, i) => { const row = d.items[i + 1]; if (!row) return; same(row[0] === (r.name || AKL[r.kind]), 'item label ' + row[0]); near(money(row[1]), r.v, 'item value'); if (r.o > 0) near(money(row[2]), r.o, 'item loan'); else same(row[2] === '—', 'item loan dash'); near(money(row[3]), r.v - r.o, 'item equity'); }); }
    /* US */
    same(d.usVis === (S.cur === 'USD'), 'us visibility');
    if (S.cur === 'USD') {
      const u = US[S.cmp]; near(money(d.us[1][1]), nw, 'us yours'); near(money(d.us[2][1]), u[0], 'us median'); near(money(d.us[3][1]), u[1], 'us mean');
      same(d.us[2][0] === 'Median of ' + u[2], 'us median label ' + d.us[2][0]);
      let band = 0; while (band < 4 && nw >= PC[band][1]) band++;
      const want = band === 0 ? 'below the 25th percentile' : band === 4 ? 'in the top 10% of US families' : 'between the ' + PC[band - 1][0] + 'th and the ' + PC[band][0] + 'th percentile';
      same(d.usKey.indexOf(want) >= 0, 'us band text wanted [' + want + '] got ' + d.usKey.slice(0, 160));
      const diff = nw - u[0]; same(Math.abs(diff) < 0.005 || d.usKey.indexOf(diff > 0 ? ' above the median' : ' below the median') >= 0, 'us above/below words');
    }
    /* projection */
    if (S.adv) {
      const N = Math.round(S.years * 12), mid = proj(X, S, 0, S.save, N), lo = proj(X, S, -0.02, S.save, N), hi = proj(X, S, 0.02, S.save, N);
      same(d.projVis, 'projection hidden');
      if (d.projVis) {
        const step = Math.max(1, Math.ceil(S.years / 10)), want = []; let y; for (y = 0; y <= S.years; y += step) want.push(y); if (y - step < S.years - 1e-9) want.push(S.years);
        same(d.proj.length === want.length + 1, 'proj rows ' + d.proj.length + ' vs ' + (want.length + 1));
        want.forEach((yy, i) => { const row = d.proj[i + 1]; if (!row) return; const p = proj(X, S, 0, S.save, yy * 12); same(row[0] === (yy === 0 ? 'Now' : 'Year ' + yy), 'proj label ' + row[0]); near(money(row[1]), p.nw, 'proj nw y' + yy); near(money(row[2]), p.A, 'proj assets y' + yy); near(money(row[3]), p.D, 'proj debts y' + yy); });
        const kv = (pre) => { const s = d.chart.find((t) => t.indexOf(pre) === 0); return s ? money(s.replace(/^[^:]*:/, '')) : NaN; };
        near(kv('Your plan'), mid.nw, 'chart your plan'); near(kv('Faster growth'), hi.nw, 'chart faster'); near(kv('Slower growth'), lo.nw, 'chart slower');
        if (S.goal !== null) {
          same(d.goalVis, 'goal table hidden');
          if (d.goalVis) {
            const gr = d.goal.find((r) => r[0].indexOf('Time to reach it') === 0), sr = d.goal.find((r) => r[0].indexOf('Saving a month') === 0);
            near(money(d.goal[0][1]), S.goal, 'goal echo'); near(money(d.goal[1][1]), nw, 'goal now');
            let wantT; if (nw >= S.goal) wantT = 'Already there'; else { wantT = 'More than 100 years'; for (let n = 1; n <= 1200; n++) if (proj(X, S, 0, S.save, n).nw >= S.goal) { wantT = spanT(n); break; } }
            same(gr && gr[1] === wantT, 'time to goal [' + (gr && gr[1]) + '] expected [' + wantT + ']');
            const e0 = proj(X, S, 0, 0, N).nw, m = Math.pow(1 + Math.max(-0.99, S.gr.invest), 1 / 12) - 1, F = m === 0 ? N : (Math.pow(1 + m, N) - 1) / m, need = (S.goal - e0) / F;
            if (need <= 0) same(sr && sr[1] === 'None needed', 'saving none needed ' + (sr && sr[1])); else { same(!!sr, 'saving row'); if (sr) near(money(sr[1]), need, 'saving needed'); }
          }
        } else same(!d.goalVis, 'goal table shown without goal');
      }
    } else same(!d.projVis, 'projection shown without advanced');
    /* every typed field reacts (QA rule 19) */
    S.A.forEach((r, i) => { const n = i + 1; if (r.v !== undefined) same(!!d.notes['nwAN' + n], 'no note under asset ' + n); else if (r.o === undefined) same(!d.notes['nwAN' + n], 'stray note under empty asset ' + n); if (r.o !== undefined) same(!!d.notes['nwAM' + n], 'no note under loan ' + n); });
    S.D.forEach((v, i) => { if (v !== undefined) same(!!d.notes['nwDN' + (i + 1)], 'no note under debt ' + (i + 1)); });
    if (S.adv) ['nwCmpNote', 'nwSpendNote', 'nwYearsNote', 'nwSaveNote', 'nwPayNote', 'nwDRNote', 'nwGoalNote', 'nwGcNote', 'nwGiNote', 'nwGrNote', 'nwGpNote', 'nwGvNote', 'nwGoNote'].forEach((id) => same(!!d.notes[id], 'no note ' + id));
    same(d.how === 4, 'steps list ' + d.how);
  };

  for (let k = 0; k < 150; k++) { const S = build(); await apply(S); runs++; await expectAndCompare(S); }

  /* currency: another currency hides the US block and keeps the figures */
  for (let k = 0; k < 6; k++) {
    const S = build(); S.cur = pick(['EUR', 'JPY', 'GBP', 'INR', 'SEK']); S.adv = null; await apply(S); runs++;
    const d = await read(); curI = S; same(!d.usVis, 'US block shown for ' + S.cur); if (S.cur === 'JPY' && d.body) same(d.big.indexOf('.') < 0, 'JPY headline has decimals ' + d.big);
  }

  /* snapshots: save, change a value, see what moved, save again */
  for (let k = 0; k < 8; k++) {
    const a = ri(1000, 90000), b = ri(1000, 90000), c = ri(100, 50000);
    await js([sclick('nwSnapClr'), sclick('nwClear'), closeA, sset('nwCur', 'USD'), sset('nwAV1', a), sset('nwAV2', b), sset('nwDV1', c), sclick('nwSnap')]); runs++;
    let d = await read(); curI = { a, b, c };
    same(d.snap.length === 2, 'snapshot rows ' + d.snap.length); same(!d.moveVis || d.move.length > 0, 'move visible'); if (d.snap.length === 2) same(d.snap[1][2] === '—', 'first snapshot change ' + d.snap[1][2]);
    const nw1 = a + b - c, add = ri(1, 5000);
    await js([sset('nwAV1', a + add)]); d = await read();
    same(d.moveVis, 'move table hidden'); const tot = d.move.length ? d.move[d.move.length - 1] : null;
    same(!!tot && tot[0] === 'Net worth', 'move total row'); if (tot) near(money(tot[1]), add, 'moved total'); const cr = d.move.find((r) => r[0] === 'Cash'); same(!!cr, 'move cash row'); if (cr) near(money(cr[1]), add, 'moved cash');
    await js([sclick('nwSnap')]); d = await read();
    same(d.snap.length === 3, 'two snapshots ' + d.snap.length); if (d.snap.length === 3) near(money(d.snap[1][2]), add, 'snapshot change column');
    same(d.moveKey.indexOf('Nothing has changed') >= 0, 'nothing changed note: ' + d.moveKey);
    const dn = ri(1, 3000); await js([sset('nwDV1', c + dn)]); d = await read(); const dr = d.move.find((r) => r[0].indexOf('Debts') === 0); same(!!dr, 'debt move row'); if (dr) near(money(dr[1]), -dn, 'debt move');
    void nw1;
  }
  await js([sclick('nwSnapClr'), sclick('nwClear')]);
  return { runs, fails };
};
