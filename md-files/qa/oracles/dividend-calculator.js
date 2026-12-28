/* ORACLE for dividend-calculator: an INDEPENDENT re-implementation (never CalcThis.dvEngine). Typed from the definitions: shares = amount / price (yield mode: price 1, dividend per share = yield);
   the dividend per share and the price step up once a year; each payment = shares x dividend per share / payments a year, placed at k / f of the year; a saving is added at j / cf of the year, after a dividend at the same moment;
   tax = rate x the part of this year's dividends above the tax-free amount; with reinvesting the net payment buys shares at that year's price, otherwise it is kept as cash.
   Events inside a year are sorted by exact fractions (cross multiplication), not placed on a common grid like the page does.
   Anchors typed by hand: 10,000 at 4%, quarterly, 20 years, reinvested = 10,000 x 1.01^80 = 22,167.15; taken as cash = 10,000 + 20 x 400 = 18,000.00; 1,000 at 5% yearly for 10 years = 1,628.89 (Omnicalculator formula P(1+r/m)^(mt)). */
module.exports = async function (ctx) {
  let seed = 20261230; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const sameish = (a, b) => { const na = a.match(/[\d,]+\.\d\d/g) || [], nb = b.match(/[\d,]+\.\d\d/g) || []; if (na.length !== nb.length || !na.length) return false; if (a.replace(/[\d,]+\.\d\d/g, '#') !== b.replace(/[\d,]+\.\d\d/g, '#')) return false; return na.every((x, k) => Math.abs(parseFloat(x.replace(/,/g, '')) - parseFloat(nb[k].replace(/,/g, ''))) <= 0.0101 + parseFloat(nb[k].replace(/,/g, '')) * 1e-9); };
  const fails = []; let runs = 0, cmp = 0, curI = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (curI ? ' ' + JSON.stringify(curI) : '')); };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0105 + Math.abs(exp) * 1e-9 : tol))) bad(tag + ' got ' + got + ' expected ' + (typeof exp === 'number' ? exp.toFixed(5) : exp)); };
  const eq = (got, exp, tag) => { cmp++; if (got !== exp && !(typeof got === 'string' && typeof exp === 'string' && sameish(got, exp))) bad(tag + ' got [' + got + '] expected [' + exp + ']'); };
  const monies = (t) => (String(t).replace(/,/g, '').match(/(−|-)?\$[\d.]+/g) || []).map((s) => (/^(−|-)/.test(s) ? -1 : 1) * parseFloat(s.replace(/^(−|-)?\$/, '')));
  const money = (t) => { const a = monies(t); return a.length ? a[0] : NaN; };
  const pct = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?([\d.]+)%/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const grp = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, w) => grp(n, 0) + ' ' + w + (n === 1 ? '' : 's');
  const usd = (x) => (x < -0.005 ? '−' : '') + '$' + grp(Math.abs(x) < 0.005 ? 0 : Math.abs(x), 2);
  const pcs = (x) => { const neg = Math.round(x * 100) < 0; return (neg ? '−' : '') + grp(Math.abs(Math.round(x * 100) / 100), 2) + '%'; };
  const shn = (t) => parseFloat(String(t).replace(/,/g, ''));
  const shs = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 4 });
  const FREQT = { 13: 'every four weeks', 52: 'every week', 12: 'every month', 4: 'every quarter', 2: 'every six months', 1: 'every year' };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'var pl=function(sel){var e=document.querySelector(sel);return e?e.getAttribute("points").split(" ").length:0};var cnt=function(sel){return document.querySelectorAll(sel).length};var n={};' +
    '["dvAmtNote","dvYldNote","dvPriceNote","dvDivNote","dvYearsNote","dvFreqNote","dvDGNote","dvPGNote","dvAddNote","dvAddFNote","dvTaxNote","dvAllowNote","dvGoalNote","dvCutPNote","dvCutYNote","dvInflNote","dvChartKey","dvNumKey","dvDvcKey","dvGoalKey","dvCutKey","dvSchKey"].forEach(function(i){n[i]=g(i)});' +
    'return {lab:g("dvLab"),big:g("dvBig"),sub:g("dvSub"),tip:g("dvTip"),hint:g("dvHint"),mlab:g("dvMLab"),mval:g("dvMVal"),body:document.getElementById("dvBody").style.display!=="none",' +
    'num:rows("dvNumT"),dvc:rows("dvDvcT"),goal:rows("dvGoalT"),cut:rows("dvCutT"),sch:rows("dvSchT"),goalV:vis("dvGoalWrap"),cutV:vis("dvCutWrap"),modeY:vis("dvModeY"),modeS:vis("dvModeS"),' +
    'ca:cnt("#dvChart .dv-a"),cb:cnt("#dvChart .dv-b"),cc:cnt("#dvChart .dv-c"),inc:pl("#dvChart .dv-inc"),cutL:pl("#dvChart .dv-cut"),goalL:cnt("#dvChart .dv-goal"),hitC:cnt("#dvChart .dv-hit"),notes:n,' +
    'schHead:[].map.call(document.querySelectorAll("#dvSchT thead th"),function(c){return c.textContent.trim()}),dvcHead:[].map.call(document.querySelectorAll("#dvDvcT thead th"),function(c){return c.textContent.trim()}),cutHead:[].map.call(document.querySelectorAll("#dvCutT thead th"),function(c){return c.textContent.trim()})}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const openA = () => ctx.eval('(function(){var a=document.getElementById("dvAdvBtn");if(!/Go simple/.test(a.textContent))a.click();return 1})()');
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x.t[0] === label); return r ? r.t[col === undefined ? 1 : col] : undefined; };
  const has = (rows, label) => !!rows.find((x) => x.t[0] === label);
  const rnd = (a, b, d) => Math.round((a + R() * (b - a)) * Math.pow(10, d)) / Math.pow(10, d);

  /* the plan, year by year, from the definitions */
  const own = (p) => {
    let shares = p.A / p.P, cash = 0, paid = p.A, cum = 0, totG = 0, totN = 0, totT = 0; const yrs = [];
    for (let y = 0; y < p.Y; y++) {
      const price = p.P * Math.pow(1 + p.pg, y); let dps = p.D0 * Math.pow(1 + p.dg, y); if (p.cutP > 0 && p.cutY > 0 && y + 1 >= p.cutY) dps *= 1 - p.cutP;
      const ev = []; for (let k = 1; k <= p.f; k++) ev.push({ n: k, d: p.f, kind: 0 }); if (p.cA > 0) for (let j = 1; j <= p.cf; j++) ev.push({ n: j, d: p.cf, kind: 1 });
      ev.sort((a, b) => (a.n * b.d - b.n * a.d) || (a.kind - b.kind));
      let gy = 0, ny = 0, ty = 0, cumY = 0; const over = (x) => Math.max(0, x - p.allow);
      for (const e of ev) {
        if (e.kind === 0) { const g = shares * dps / p.f, t = p.tax * (over(cumY + g) - over(cumY)); cumY += g; gy += g; ny += g - t; ty += t; if (p.drip) shares += (g - t) / price; else cash += g - t; }
        else { shares += p.cA / price; paid += p.cA; }
      }
      cum += ny; totG += gy; totN += ny; totT += ty;
      yrs.push({ gross: gy, net: ny, tax: ty, paid, shares, price, cash, value: shares * price + cash, cum });
    }
    return { yrs, shares, cash, paid, value: shares * price0(p, p.Y) + cash, totG, totN, totT };
  };
  const price0 = (p, Y) => p.P * Math.pow(1 + p.pg, Y - 1);
  const lastInc = (p) => { const S = own(p); return S.yrs[S.yrs.length - 1].net / 12; };
  const needAmt = (p, G) => { const q = (A) => lastInc(Object.assign({}, p, { A })); if (q(0) >= G - 1e-9) return 0; let hi = Math.max(1, p.A); while (q(hi) < G - 1e-9) { hi *= 2; if (hi > 1e13) return null; } let lo = 0; for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (q(m) < G - 1e-9) lo = m; else hi = m; } return hi; };
  const needSv = (p, G) => { const q = (c) => lastInc(Object.assign({}, p, { cA: c, cf: 12 })); if (q(0) >= G - 1e-9) return 0; let hi = 1; while (q(hi) < G - 1e-9) { hi *= 2; if (hi > 1e12) return null; } let lo = 0; for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (q(m) < G - 1e-9) lo = m; else hi = m; } return hi; };

  const apply = async (i) => {
    await ctx.click('dvClear');
    const a = [sseg('dvMode', i.mode), sseg('dvDrip', i.drip ? 'on' : 'off'), sset('dvFreq', i.f), sset('dvAddF', i.cf || '12'), sset('dvAmt', i.amt), sset('dvYears', i.years)];
    if (i.mode === 'yield') a.push(sset('dvYld', i.yld)); else { a.push(sset('dvPrice', i.price)); a.push(sset('dvDiv', i.div)); }
    ['dvDG', 'dvPG', 'dvAdd', 'dvTax', 'dvAllow', 'dvGoal', 'dvCutP', 'dvCutY', 'dvInfl'].forEach((k) => { if (i[k] !== undefined) a.push(sset(k, i[k])); });
    await js(a);
  };
  const checkOne = async (i, tag) => {
    curI = i; await apply(i); const o = await read(); runs++;
    const A = Number(i.amt), Y = Number(i.years), f = Number(i.f), cfq = Number(i.cf || 12), P = i.mode === 'share' ? Number(i.price) : 1, D0 = i.mode === 'share' ? Number(i.div) : Number(i.yld) / 100;
    const dg = i.dvDG === undefined ? 0 : Number(i.dvDG) / 100, pg = i.dvPG === undefined ? 0 : Number(i.dvPG) / 100, add = i.dvAdd === undefined ? 0 : Number(i.dvAdd), tax = i.dvTax === undefined ? 0 : Number(i.dvTax) / 100, allow = i.dvAllow === undefined ? 0 : Number(i.dvAllow);
    const G = i.dvGoal === undefined ? 0 : Number(i.dvGoal), infl = i.dvInfl === undefined ? 0 : Number(i.dvInfl) / 100;
    const cutOn = i.dvCutP !== undefined && i.dvCutY !== undefined && Number(i.dvCutY) <= Y;
    const base = { A, P, D0, f, dg, pg, cA: add, cf: cfq, tax, allow, Y, drip: true, cutP: 0, cutY: 0 };
    const S1 = own(base), S0 = own(Object.assign({}, base, { drip: false })), S = i.drip ? S1 : S0;
    const big = !isFinite(S1.value) || !isFinite(S0.value) || S1.value >= 1e15 || S0.value >= 1e15 || S1.paid >= 1e15;
    cmp++; if (big) { if (o.body) bad(tag + ' huge result still shown'); eq(o.sub.indexOf('above $1,000 trillion') >= 0, true, tag + ' huge text'); return; }
    cmp++; if (!o.body) { bad(tag + ' no result: ' + o.sub + ' | ' + o.hint); return; }
    eq(o.modeY, i.mode === 'yield', tag + ' yield fields shown'); eq(o.modeS, i.mode === 'share', tag + ' share fields shown');
    const yl = S.yrs[Y - 1], inc = yl.net, y1 = S.yrs[0], lab = 'Value after ' + plural(Y, 'year');
    eq(o.lab, lab, tag + ' label'); eq(o.mlab, lab, tag + ' sticky label'); eq(o.big, usd(S.value), tag + ' headline');
    eq(o.sub, 'You pay in ' + usd(S.paid) + '. Dividends in the last year: ' + usd(inc) + ' (' + usd(inc / 12) + ' a month).' + (i.drip ? '' : ' Includes ' + usd(S.cash) + ' of dividends taken as cash.'), tag + ' subline');
    const diff = S1.value - S0.value;
    eq(o.tip, diff > 0.005 ? 'Reinvesting your dividends would add ' + usd(diff) + ' to your total value' + (S0.value > 0 ? ' (' + pcs(diff / S0.value * 100) + ' more than taking the cash).' : '.') : (diff < -0.005 ? 'Taking the dividends as cash leaves you ' + usd(-diff) + ' more than reinvesting, because the share price falls.' : 'Reinvesting makes no difference to your total value here.'), tag + ' tip');
    /* numbers */
    near(money(cell(o.num, 'Amount you invest')), A, tag + ' amount');
    if (add > 0) { near(money(cell(o.num, 'Money you add')), S.paid - A, tag + ' added'); near(money(cell(o.num, 'Total paid in')), S.paid, tag + ' total paid in'); } else { cmp++; if (has(o.num, 'Money you add') || has(o.num, 'Total paid in')) bad(tag + ' added rows without savings'); }
    if (i.mode === 'share') { near(shn(cell(o.num, 'Shares you buy at the start')), A / P, tag + ' start shares', 0.00011 + A / P * 1e-9); near(shn(cell(o.num, 'Shares after ' + plural(Y, 'year'))), S.shares, tag + ' end shares', 0.00011 + S.shares * 1e-9); } else { cmp++; if (has(o.num, 'Shares you buy at the start')) bad(tag + ' share rows in yield mode'); }
    near(pct(cell(o.num, 'Dividend yield at the start')), Math.round(D0 / P * 10000) / 100, tag + ' yield', 0.0101 + 1e-7);
    near(money(cell(o.num, 'Dividends in year 1')), y1.net, tag + ' year 1 dividends');
    if (Y > 1) near(money(cell(o.num, 'Dividends in year ' + Y)), inc, tag + ' last dividends'); else { cmp++; if (has(o.num, 'Dividends in year 1') && o.num.filter((r) => /^Dividends in year \d/.test(r.t[0])).length !== 1) bad(tag + ' duplicate year row'); }
    near(money(cell(o.num, 'Dividends a month in year ' + Y)), inc / 12, tag + ' month dividends');
    const inflOn = i.dvInfl !== undefined; cmp++; if (has(o.num, 'Dividends a month in year ' + Y + ', in today’s money') !== inflOn) bad(tag + ' inflation row presence');
    if (inflOn) near(money(cell(o.num, 'Dividends a month in year ' + Y + ', in today’s money')), inc / 12 / Math.pow(1 + infl, Y), tag + ' real income');
    near(money(cell(o.num, 'Total dividends received')), S.totN, tag + ' total dividends');
    if (tax > 0) near(money(cell(o.num, 'Tax paid on dividends')), S.totT, tag + ' tax paid'); else { cmp++; if (has(o.num, 'Tax paid on dividends')) bad(tag + ' tax row without tax'); }
    near(money(cell(o.num, 'Value after ' + plural(Y, 'year'))), S.value, tag + ' value row'); near(money(cell(o.num, 'Gain')), S.value - S.paid, tag + ' gain');
    if (S.paid > 0) near(pct(cell(o.num, 'Growth on the money you paid in')), Math.round((S.value / S.paid - 1) * 10000) / 100, tag + ' growth', 0.0101 + 1e-7); else { cmp++; if (has(o.num, 'Growth on the money you paid in')) bad(tag + ' growth without money'); }
    cmp++; if (add === 0 && S.paid > 0) near(pct(cell(o.num, 'Average yearly growth')), Math.round((Math.pow(S.value / S.paid, 1 / Y) - 1) * 10000) / 100, tag + ' average growth', 0.0101 + 1e-7); else if (has(o.num, 'Average yearly growth')) bad(tag + ' average growth row presence');
    const yoc = (r) => (r.paid > 0 ? r.gross / r.paid : 0);
    near(pct(cell(o.num, 'Yield on cost in year ' + Y)), Math.round(yoc(yl) * 10000) / 100, tag + ' yield on cost', 0.0101 + 1e-7);
    const y0 = D0 / P; cmp++; if (has(o.num, 'Yield on cost first reaches twice the starting yield') !== (y0 > 0)) bad(tag + ' doubling row presence');
    if (y0 > 0) { let dbl = 0; for (let k = 0; k < Y; k++) if (yoc(S.yrs[k]) >= 2 * y0 * (1 - 1e-9)) { dbl = k + 1; break; } eq(cell(o.num, 'Yield on cost first reaches twice the starting yield'), dbl ? 'Year ' + dbl : 'Not within ' + plural(Y, 'year'), tag + ' doubling'); }
    /* reinvest or cash */
    eq(o.dvcHead.join('|'), 'Item|Reinvest|Take the cash', tag + ' dvc head');
    [1, 2].forEach((c) => { const Z = c === 1 ? S1 : S0; near(money(cell(o.dvc, 'Value of your shares', c)), Z.value - Z.cash, tag + ' dvc shares ' + c); near(money(cell(o.dvc, 'Cash from dividends', c)), Z.cash, tag + ' dvc cash ' + c); near(money(cell(o.dvc, 'Total value', c)), Z.value, tag + ' dvc total ' + c); near(money(cell(o.dvc, 'Dividends in year ' + Y, c)), Z.yrs[Y - 1].net, tag + ' dvc last ' + c); near(money(cell(o.dvc, 'Total dividends received', c)), Z.totN, tag + ' dvc total div ' + c); if (tax > 0) near(money(cell(o.dvc, 'Tax paid on dividends', c)), Z.totT, tag + ' dvc tax ' + c); if (i.mode === 'share') near(shn(cell(o.dvc, 'Shares after ' + plural(Y, 'year'), c)), Z.shares, tag + ' dvc shares count ' + c, 0.00011 + Z.shares * 1e-9); });
    cmp++; if ((tax > 0) !== has(o.dvc, 'Tax paid on dividends')) bad(tag + ' dvc tax row presence'); cmp++; if ((i.mode === 'share') !== has(o.dvc, 'Shares after ' + plural(Y, 'year'))) bad(tag + ' dvc shares row presence');
    near(money(cell(o.dvc, 'What reinvesting adds to the total value')), diff, tag + ' dvc diff'); eq(cell(o.dvc, 'What reinvesting adds to the total value', 2), '—', tag + ' dvc diff blank');
    /* chart marks */
    eq(o.ca, Y, tag + ' bars a'); eq(o.cb, Y, tag + ' bars b'); eq(o.cc, Y, tag + ' bars c'); eq(o.inc, Y, tag + ' income points');
    /* goal */
    eq(o.goalV, G > 0, tag + ' goal wrapper'); eq(o.goalL, G > 0 ? 1 : 0, tag + ' goal line');
    let hit = 0; if (G > 0) {
      for (let k = 0; k < Y; k++) if (S.yrs[k].net / 12 >= G - 1e-9) { hit = k + 1; break; }
      eq(o.hitC, hit ? 1 : 0, tag + ' goal dot');
      near(money(cell(o.goal, 'Your goal a month, after tax')), G, tag + ' goal a month'); near(money(cell(o.goal, 'Your goal a year')), G * 12, tag + ' goal a year'); near(money(cell(o.goal, 'Your dividends a month in year ' + Y)), inc / 12, tag + ' goal income');
      eq(cell(o.goal, 'First year your dividends reach the goal'), hit ? 'Year ' + hit : 'Not within ' + plural(Y, 'year'), tag + ' goal year');
      const pg2 = Object.assign({}, base, { drip: i.drip }), na = needAmt(pg2, G), ns = needSv(pg2, G);
      const ga = cell(o.goal, 'Starting amount that reaches it by year ' + Y), gs = cell(o.goal, 'Monthly saving that reaches it instead');
      if (na === null) eq(ga, 'Out of reach', tag + ' need amount'); else if (na === 0) eq(ga, 'Nothing: your savings alone reach it', tag + ' need amount'); else near(money(ga), Math.ceil(na - 1e-9), tag + ' need amount', 1.01 + na * 1e-8);
      if (ns === null) eq(gs, 'Out of reach', tag + ' need saving'); else if (ns === 0) eq(gs, 'Nothing: your starting amount alone reaches it', tag + ' need saving'); else near(money(gs), Math.ceil(ns - 1e-9), tag + ' need saving', 1.01 + ns * 1e-8);
    } else eq(o.hitC, 0, tag + ' goal dot without goal');
    /* cut */
    eq(o.cutV, cutOn, tag + ' cut wrapper'); eq(o.cutL, cutOn ? Y : 0, tag + ' cut line');
    if (cutOn) {
      const N = Number(i.dvCutY), C = own(Object.assign({}, base, { drip: i.drip, cutP: Number(i.dvCutP) / 100, cutY: N }));
      eq(o.cutHead.join('|'), 'Item|Without the cut|With the cut', tag + ' cut head');
      near(money(cell(o.cut, 'Dividends in year ' + N + ', the year of the cut', 1)), S.yrs[N - 1].net, tag + ' cut base year'); near(money(cell(o.cut, 'Dividends in year ' + N + ', the year of the cut', 2)), C.yrs[N - 1].net, tag + ' cut year');
      near(money(cell(o.cut, 'Dividends in year ' + Y, 1)), S.yrs[Y - 1].net, tag + ' cut base last'); near(money(cell(o.cut, 'Dividends in year ' + Y, 2)), C.yrs[Y - 1].net, tag + ' cut last');
      near(money(cell(o.cut, 'Total dividends received', 1)), S.totN, tag + ' cut base total'); near(money(cell(o.cut, 'Total dividends received', 2)), C.totN, tag + ' cut total');
      near(money(cell(o.cut, 'Value after ' + plural(Y, 'year'), 1)), S.value, tag + ' cut base value'); near(money(cell(o.cut, 'Value after ' + plural(Y, 'year'), 2)), C.value, tag + ' cut value');
      near(money(cell(o.cut, 'Dividends lost because of the cut', 2)), S.totN - C.totN, tag + ' cut lost');
      let back; if (N === 1) back = 'Not defined for a cut in year 1'; else { const lvl = S.yrs[N - 2].net; let bk = 0; for (let q = N - 1; q < Y; q++) if (C.yrs[q].net >= lvl - 1e-9) { bk = q + 1; break; } back = bk ? 'Year ' + bk : 'Not within ' + plural(Y, 'year'); }
      eq(cell(o.cut, 'First year dividends are back to the year before the cut', 2), back, tag + ' cut back');
    }
    /* schedule */
    eq(o.sch.length, Y, tag + ' schedule rows'); eq(o.schHead.join('|'), i.mode === 'share' ? 'Year|Dividends|Yield on cost|Paid in|Shares|Value' : 'Year|Dividends|Yield on cost|Paid in|Value', tag + ' schedule head');
    for (let k = 0; k < Y; k++) {
      const r = o.sch[k], z = S.yrs[k]; if (!r) continue;
      eq(r.t[0], 'Year ' + (k + 1), tag + ' sch label ' + k); near(money(r.t[1]), z.net, tag + ' sch div ' + k); near(pct(r.t[2]), Math.round(yoc(z) * 10000) / 100, tag + ' sch yoc ' + k, 0.0101 + 1e-7); near(money(r.t[3]), z.paid, tag + ' sch paid ' + k);
      if (i.mode === 'share') { near(shn(r.t[4]), z.shares, tag + ' sch shares ' + k, 0.00011 + z.shares * 1e-9); near(money(r.t[5]), z.value, tag + ' sch value ' + k); } else near(money(r.t[4]), z.value, tag + ' sch value ' + k);
    }
    /* field notes */
    const n = o.notes;
    eq(n.dvAmtNote, 'You start with ' + usd(A) + (i.mode === 'share' ? ', which buys ' + shs(A / P) + ' shares.' : '.'), tag + ' amount note');
    eq(n.dvYearsNote, 'The plan runs ' + plural(Y, 'year') + ', with ' + plural(Y * f, 'dividend payment') + '.', tag + ' years note');
    eq(n.dvFreqNote, 'Dividends are paid ' + f + (f === 1 ? ' time' : ' times') + ' a year.', tag + ' freq note');
    if (i.mode === 'yield') eq(n.dvYldNote, pcs(Number(i.yld)) + ' of ' + usd(A) + ' is ' + usd(A * Number(i.yld) / 100) + ' of dividends a year before reinvesting.', tag + ' yield note');
    if (i.dvAdd !== undefined) { eq(n.dvAddNote, usd(add) + ' ' + FREQT[cfq] + ' adds up to ' + usd(add * cfq * Y) + ' over the plan.', tag + ' add note'); eq(n.dvAddFNote, 'You add ' + usd(add) + ' ' + FREQT[cfq] + '.', tag + ' addF note'); }
    if (i.dvTax !== undefined) eq(n.dvTaxNote, 'You pay ' + usd(S.totT) + ' in tax on dividends over the plan.', tag + ' tax note');
    if (i.dvAllow !== undefined) eq(n.dvAllowNote, i.dvTax === undefined ? 'Type the tax rate too: the tax-free amount only matters when dividends are taxed.' : 'The first ' + usd(allow) + ' of dividends each year are not taxed.', tag + ' allow note');
    if (i.dvGoal !== undefined) eq(n.dvGoalNote, 'A goal of ' + usd(G) + ' a month is ' + usd(G * 12) + ' a year after tax.', tag + ' goal note');
    if (i.dvInfl !== undefined) eq(n.dvInflNote, 'At ' + pcs(Number(i.dvInfl)) + ' a year, the last year’s income of ' + usd(inc / 12) + ' a month is worth ' + usd(inc / 12 / Math.pow(1 + infl, Y)) + ' a month in today’s money.', tag + ' infl note');
    if (i.dvDG !== undefined) eq(n.dvDGNote, Number(i.dvDG) === 0 ? 'No change: the dividend per share stays the same.' : 'Each year the dividend per share is ' + pcs(Math.abs(Number(i.dvDG))) + (Number(i.dvDG) > 0 ? ' higher' : ' lower') + ' than the year before.', tag + ' dg note');
    if (i.dvPG !== undefined) eq(n.dvPGNote, Number(i.dvPG) === 0 ? 'No change: the share price stays the same.' : 'Each year the share price is ' + pcs(Math.abs(Number(i.dvPG))) + (Number(i.dvPG) > 0 ? ' higher' : ' lower') + ' than the year before.', tag + ' pg note');
    if (i.dvCutP !== undefined && i.dvCutY === undefined) eq(n.dvCutPNote, 'Type the year of the cut too.', tag + ' cutP note');
    if (S.value < 1e5) eq(o.mval, o.big, tag + ' sticky');
  };

  const CASES = 230;
  await ctx.fill(); await openA();
  for (let t = 0; t < CASES; t++) {
    const mode = R() < 0.3 ? 'share' : 'yield', Y = pick([1, 2, 3, 5, 10, 20, 35, 60, 7, 15]);
    const i = { mode, drip: R() < 0.6, f: String(pick([12, 4, 2, 1, 52, 13, 4, 12])), cf: String(pick([12, 4, 1, 52])), amt: String(pick([rnd(1000, 9000, 2), rnd(10000, 90000, 0), 10000, 100000, 250000, 1, 1234567.89])), years: String(Y) };
    if (mode === 'yield') i.yld = String(pick([0, 0.5, 2, 4, 4, 7.25, 12, 30, rnd(1, 9, 2)])); else { i.price = String(pick([0.5, 10, 50, 123.45, 1000, 3.33])); i.div = String(pick([0, 0.25, 2, 5.5, 1.1])); }
    if (R() < 0.5) i.dvDG = String(pick([5, 3, 6, -2, 0, 10, 12.5, 30, -50]));
    if (R() < 0.4) i.dvPG = String(pick([3, 0, 7, -5, -20, 15, 100]));
    if (R() < 0.35) i.dvAdd = String(pick([0, 50, 200, 1000, 100000]));
    if (R() < 0.3) { i.dvTax = String(pick([0, 15, 30, 100, 22.5])); if (R() < 0.6) i.dvAllow = String(pick([0, 500, 1000, 5000, 100000])); }
    if (R() < 0.3) i.dvGoal = String(pick([100, 1000, 250.5, 5000, 20000]));
    if (R() < 0.3) { i.dvCutP = String(pick([25, 50, 100, 10.5])); i.dvCutY = String(pick([1, 2, 3, Math.max(1, Math.floor(Y / 2)), Y, Y + 3])); }
    if (R() < 0.25) i.dvInfl = String(pick([2.5, 0, 5, -1, 10]));
    await checkOne(i, 'rnd' + t);
  }
  /* anchors typed by hand */
  { curI = null; await ctx.fill(); await js([sset('dvAmt', '10000'), sset('dvYld', '4'), sset('dvYears', '20')]); let o = await read(); runs++; eq(o.big, '$22,167.15', 'anchor reinvested'); eq(o.lab, 'Value after 20 years', 'anchor label'); eq(cell(o.dvc, 'Total value', 2), '$18,000.00', 'anchor cash'); eq(cell(o.num, 'Total dividends received'), '$12,167.15', 'anchor dividends reinvested');
    await js([sseg('dvDrip', 'off')]); o = await read(); runs++; eq(o.big, '$18,000.00', 'anchor cash headline'); eq(cell(o.num, 'Total dividends received'), '$8,000.00', 'anchor cash dividends'); eq(o.sub, 'You pay in $10,000.00. Dividends in the last year: $400.00 ($33.33 a month). Includes $8,000.00 of dividends taken as cash.', 'anchor cash sub');
    await js([sseg('dvDrip', 'on'), sset('dvAmt', '1000'), sset('dvYld', '5'), sset('dvYears', '10'), sset('dvFreq', '1')]); o = await read(); runs++; eq(o.big, '$1,628.89', 'anchor Omnicalculator formula'); }
  { await ctx.fill(); await js([sseg('dvMode', 'share'), sset('dvPrice', '50'), sset('dvDiv', '2')]); const o = await read(); runs++; eq(o.big, '$22,167.15', 'share mode same plan'); eq(cell(o.num, 'Shares you buy at the start'), '200', 'start shares'); eq(cell(o.num, 'Dividend yield at the start'), '4.00%', 'share yield'); }
  { await ctx.fill(); await openA(); await js([sseg('dvDrip', 'off'), sset('dvYld', '4'), sset('dvYears', '1'), sset('dvGoal', '1000')]); const o = await read(); runs++; eq(cell(o.goal, 'Starting amount that reaches it by year 1'), '$300,000.00', 'anchor 1,000 a month at 4%'); eq(cell(o.goal, 'First year your dividends reach the goal'), 'Not within 1 year', 'anchor goal year'); }
  /* hostile, prerequisites and hints */
  await ctx.fill(); await openA();
  { const hint = async (a, re, tag) => { await js(a); const o = await read(); runs++; cmp++; if (!re.test(o.hint + ' ' + o.sub + ' ' + Object.values(o.notes).join(' '))) bad(tag + ': ' + JSON.stringify([o.hint, o.sub])); return o; };
    let o = await hint([sset('dvYld', '101')], /no more than 100%/, 'yield 101'); cmp++; if (o.body) bad('yield 101 kept the result');
    o = await hint([sset('dvYld', '4'), sset('dvAmt', '0')], /must be more than 0/, 'amount 0'); cmp++; if (o.body) bad('amount 0 kept the result');
    o = await hint([sset('dvAmt', 'abc')], /plain number/, 'amount junk');
    o = await hint([sset('dvAmt', '10000'), sset('dvYears', '1.5')], /whole number/, 'years 1.5'); cmp++; if (o.body) bad('years 1.5 kept the result');
    o = await hint([sset('dvYears', '61')], /no more than 60 years/, 'years 61');
    await js([sset('dvYears', '-1')]); o = await read(); runs++; cmp++; if (!/cannot be negative/.test(o.hint)) bad('negative years ' + o.hint);
    await js([sset('dvYears', '20')]); o = await read(); runs++; cmp++; if (!o.body) bad('did not recover after junk');
    o = await hint([sset('dvDG', 'zz')], /plain number/, 'junk dividend growth'); cmp++; if (!o.body) bad('junk optional growth hid the result'); await js([sset('dvDG', '')]);
    o = await hint([sset('dvDG', '-100')], /at least −99%/, 'growth -100'); cmp++; if (!o.body) bad('growth -100 hid the result'); await js([sset('dvDG', '')]);
    o = await hint([sset('dvPG', '101')], /no more than 100%/, 'price growth 101'); await js([sset('dvPG', '')]);
    o = await hint([sset('dvTax', '101')], /no more than 100%/, 'tax 101'); await js([sset('dvTax', '')]);
    o = await hint([sset('dvAllow', '1000')], /Type the tax rate too/, 'allowance without tax'); eq(o.notes.dvAllowNote, 'Type the tax rate too: the tax-free amount only matters when dividends are taxed.', 'allow note'); await js([sset('dvAllow', '')]);
    o = await hint([sset('dvCutP', '50')], /Type the year of the cut too/, 'cut without year'); eq(o.notes.dvCutPNote, 'Type the year of the cut too.', 'cutP note'); eq(o.cutV, false, 'incomplete cut hidden'); await js([sset('dvCutP', ''), sset('dvCutY', '5')]); o = await read(); runs++; eq(o.notes.dvCutYNote, 'Type the size of the cut too.', 'cutY note'); await js([sset('dvCutY', '')]);
    o = await hint([sset('dvCutP', '50'), sset('dvCutY', '21')], /year of the cut must be from 1 to 20/, 'cut year after the plan'); cmp++; if (!o.body) bad('late cut hid the result'); eq(o.cutV, false, 'late cut hidden'); await js([sset('dvCutP', ''), sset('dvCutY', '')]);
    o = await hint([sset('dvCutP', '0')], /must be more than 0/, 'cut 0'); await js([sset('dvCutP', '')]);
    await js([sseg('dvMode', 'share')]); o = await read(); runs++; eq(o.notes.dvPriceNote, 'What one share costs today.', 'price note empty'); eq(o.sub, 'Type the share price, the dividend per share.', 'share sub');
    await js([sset('dvDiv', '2')]); o = await read(); runs++; eq(o.notes.dvDivNote, 'Type the share price too.', 'div note without price');
    await js([sset('dvDiv', ''), sset('dvPrice', '50'), sset('dvAmt', '')]); o = await read(); runs++; eq(o.notes.dvPriceNote, 'Type the amount first.', 'price note without amount');
    await js([sseg('dvMode', 'yield'), sset('dvAmt', '10000')]);
    await js([sset('dvAmt', ''), sset('dvTax', '15'), sset('dvAdd', '100'), sset('dvInfl', '2'), sset('dvGoal', '500')]); o = await read(); runs++; eq(o.notes.dvTaxNote, 'Shown once the amount, the yield and the years are typed.', 'tax note without main'); eq(o.notes.dvAddNote, 'Shown once the amount, the yield and the years are typed.', 'add note without main'); eq(o.notes.dvInflNote, 'Shown once the amount, the yield and the years are typed.', 'infl note without main'); eq(o.notes.dvGoalNote, 'Shown once the amount, the yield and the years are typed.', 'goal note without main'); eq(o.sub, 'Type the amount.', 'sub without amount'); await js([sset('dvTax', ''), sset('dvAdd', ''), sset('dvInfl', ''), sset('dvGoal', ''), sset('dvAmt', '10000')]);
    o = await read(); runs++; eq(o.notes.dvAddFNote, 'Used once you type an amount to add.', 'addF note without amount');
    await js([sset('dvAmt', '999999999999'), sset('dvYld', '100'), sset('dvYears', '60'), sset('dvDG', '30'), sset('dvFreq', '52')]); o = await read(); runs++; cmp++; if (o.body || !/above \$1,000 trillion/.test(o.sub)) bad('huge result ' + o.sub + o.big); await js([sset('dvAmt', '10000'), sset('dvYld', '4'), sset('dvYears', '20'), sset('dvDG', ''), sset('dvFreq', '4')]);
    await js([sset('dvYld', '0')]); o = await read(); runs++; eq(o.big, '$10,000.00', 'zero yield keeps the amount'); eq(o.tip, 'Reinvesting makes no difference to your total value here.', 'zero yield tip'); eq(o.hitC, 0, 'no dot');
    await js([sset('dvYld', '0'), sset('dvGoal', '100')]); o = await read(); runs++; eq(cell(o.goal, 'Starting amount that reaches it by year 20'), 'Out of reach', 'zero yield goal out of reach'); eq(cell(o.goal, 'Monthly saving that reaches it instead'), 'Out of reach', 'zero yield saving out of reach'); await js([sset('dvGoal', ''), sset('dvYld', '4')]);
  }
  /* currency: no stray dollar sign */
  { await ctx.fill(); await openA(); await js([sset('dvAdd', '100'), sset('dvTax', '15'), sset('dvGoal', '500'), sset('dvDG', '5'), sset('dvCutP', '50'), sset('dvCutY', '5'), sset('dvInfl', '2'), sset('dvCur', 'EUR')]); const o = await read(); runs++; cmp++; if (/\$/.test(o.big + o.sub + o.tip + o.mval + o.mlab + JSON.stringify(o.num) + JSON.stringify(o.dvc) + JSON.stringify(o.goal) + JSON.stringify(o.cut) + JSON.stringify(o.sch) + JSON.stringify(o.notes))) bad('dollar sign in euro mode ' + o.big); await js([sset('dvCur', 'USD')]); }
  await ctx.fill();
  return { runs, fails, cmp };
};
