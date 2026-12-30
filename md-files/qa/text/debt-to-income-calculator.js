/* FINAL GATE script for debt-to-income-calculator (md-files/qa/final.js).
   textVsTool: every number in the worked example, new-payment paragraph, income needed, home paragraph and FAQ re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero rate, 100% down, huge income, tiny income, debts above income, year toggles, gross-up, no debts, target ratio at a limit.
   visual:     bar widths and limit marks, table marks, text size, no overflow re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return {c:r.className,t:[].map.call(r.children,function(c){return c.textContent.trim()})}})};' +
    'return {big:g("dtBig"),sub:g("dtSub"),tip:g("dtTip"),hint:g("dtHint"),mval:g("dtMVal"),mlab:g("dtMLab"),lab:g("dtLab"),lim:rows("dtLimT"),lad:rows("dtLadT"),need:rows("dtNeedT"),plan:rows("dtPlanT"),home:rows("dtHomeT"),num:rows("dtNumT"),bud:rows("dtBudT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x.t[0] === label); return r ? r.t[col === undefined ? 1 : col] : ''; };
  const FIELD = { sal: 'dtSal', pen: 'dtPen', inv: 'dtInv', oi: 'dtOi', nt: 'dtNT', gu: 'dtGU', rent: 'dtRent', card: 'dtCard', stu: 'dtStu', auto: 'dtAuto', oth: 'dtOth', new: 'dtNew', tax: 'dtTax', hoa: 'dtHoa', ins: 'dtIns', hp: 'dtHP', hd: 'dtHD', hr: 'dtHR', ht: 'dtHT', hx: 'dtHX', hi: 'dtHI', hh: 'dtHH', hm: 'dtHM', tgt: 'dtTgt' };
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("dtAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('dtClear');
    const a = [sseg('dtIP', o.ip || 'year'), sseg('dtDP', o.dp || 'month'), sseg('dtRep', o.rep || 'yes')];
    Object.keys(FIELD).forEach((k) => { if (o[k] !== undefined) a.push(sset(FIELD[k], o[k])); });
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const ps = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US'), usd2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const EX = { ip: 'month', sal: 6000, rent: 1500, auto: 100, oth: 400 };
  const ex = (o) => Object.assign({}, EX, o);

  /* ======== 1. textVsTool ======== */
  const A = await go(EX);
  ok('textVsTool', A.big === '33.33%' && Math.abs(2000 / 6000 * 100 - 33.3333) < 0.001, 'headline ' + A.big);
  has('textVsTool', H, '33.33%', 'lead ratio'); has('textVsTool', H, '$160 a month of room', 'lead room');
  [['Conventional, standard: 36%', '$160 more'], ['Conventional, strong credit and savings: 45%', '$700 more'], ['Conventional, automated approval: 50%', '$1,000 more'], ['FHA: 43% total, 31% housing', '$360 more'], ['VA: 41%', '$460 more']].forEach((p) => { ok('textVsTool', cell(A.lim, p[0], 2) === p[1], 'room row ' + p[0] + ' ' + cell(A.lim, p[0], 2)); has('textVsTool', C, p[1], 'page room ' + p[0]); });
  ok('textVsTool', cell(A.num, 'Housing share of income (front-end)') === '25%', 'front-end 25%'); has('textVsTool', C, 'housing alone is 25% of income and all debts are 33.33%', 'front/back sentence');
  /* new payment */
  const N = await go(ex({ new: 350 })); ok('textVsTool', N.big === '39.17%' && Math.abs(2350 / 6000 * 100 - 39.1667) < 0.001, 'new payment ratio ' + N.big);
  has('textVsTool', C, 'from 33.33% to 39.17%', 'new payment paragraph'); has('textVsTool', C, '($190 over)', 'over 36'); has('textVsTool', C, 'with $350 and $650 of room', 'rooms 45 and 50');
  ok('textVsTool', cell(N.lim, 'Conventional, standard: 36%', 2) === 'Over by $190' && cell(N.lim, 'Conventional, strong credit and savings: 45%', 2) === '$350 more' && cell(N.lim, 'Conventional, automated approval: 50%', 2) === '$650 more', 'new payment limit rows');
  /* payoff */
  const P = await go(ex({ oth: undefined })); ok('textVsTool', P.big === '26.67%', 'without the 400 loans ' + P.big); has('textVsTool', C, 'takes it down to 26.67%', 'payoff paragraph');
  const L = A.lad; ok('textVsTool', L.length === 2 && L[0].t[0] === 'Other loans' && L[1].t[0] === 'Car loans' && L[0].t[2] === '26.67%' && L[0].t[3] === '26.67%' && L[1].t[3] === '25%', 'ladder rows ' + JSON.stringify(L.map((r) => r.t)));
  /* income needed */
  [[36, 66667], [43, 55814], [50, 48000]].forEach((p) => { const r = A.need.find((x) => x.t[0] === p[0] + '%'); const exp = 2000 * 12 / (p[0] / 100); ok('textVsTool', r && Math.round(exp) === p[1] && money(r.t[1]) === p[1], 'income needed ' + p[0] + ' ' + (r && r.t[1])); has('textVsTool', C, usd0(p[1]), 'page income ' + p[0]); });
  /* home */
  const Hm = await go(ex({ hp: 350000, hd: 20, hr: 6.5, ht: 30, hx: 1, hi: 1500, rent: undefined }));
  const r = 0.065 / 12, pi = 280000 * r / (1 - Math.pow(1 + r, -360)), tot = pi + 350000 * 0.01 / 12 + 125;
  near('textVsTool', money(cell(Hm.home, 'Monthly payment of the new home')), tot, 0.0051, 'home payment closed form'); has('textVsTool', C, usd2(tot), 'page home payment');
  ok('textVsTool', Math.abs(tot) > 2186.45 && Math.abs(tot) < 2186.47, 'home payment 2,186.46: ' + tot);
  const Hr = await go(ex({ hp: 350000, hd: 20, hr: 6.5, ht: 30, hx: 1, hi: 1500, rent: 1500 }));
  near('textVsTool', parseFloat(Hr.big), (tot + 500) / 6000 * 100, 0.0051, 'ratio with the home replacing housing'); has('textVsTool', C, '44.77%', 'page 44.77'); has('textVsTool', C, '36.44%', 'page housing share with the home');
  near('textVsTool', parseFloat(cell(Hr.plan, 'Housing share (front-end)', 2)), tot / 6000 * 100, 0.0051, 'housing share with the home');
  has('textVsTool', C, 'Fannie Mae', 'source Fannie Mae'); has('textVsTool', C, 'CFPB', 'source CFPB'); has('textVsTool', C, 'NerdWallet', 'source NerdWallet'); has('textVsTool', C, 'read 30 December 2026', 'source date');
  /* year toggle: 72,000 a year equals 6,000 a month */
  const Y = await go({ ip: 'year', sal: 72000, rent: 18000, dp: 'year', auto: 1200, oth: 4800 }); ok('textVsTool', Y.big === '33.33%', 'yearly toggles give the same ratio ' + Y.big);

  /* ======== 2. extremes ======== */
  const Z = await go({ ip: 'month', sal: 6000, adv: 1, hp: 300000, hd: 20, hr: 0, ht: 30 }); near('extremes', money(cell(Z.home, 'Principal and interest')), 240000 / 360, 0.0051, 'zero rate P&I closed form');
  const F = await go({ ip: 'month', sal: 6000, hp: 300000, hd: 100, hr: 6.5, ht: 30 }); ok('extremes', !/NaN|Infinity|undefined/.test(F.big + F.sub + F.tip), '100% down shows no NaN: ' + F.big);
  const Hg = await go({ sal: 99999999999, rent: 1500 }); ok('extremes', !/NaN|Infinity|undefined/.test(Hg.big + Hg.sub + Hg.tip), 'huge income: ' + Hg.big);
  const Ti = await go({ ip: 'month', sal: 10, rent: 1500 }); ok('extremes', !/NaN|Infinity|undefined/.test(Ti.big + Ti.sub) && parseFloat(Ti.big.replace(/,/g, '')) > 1000, 'tiny income: ' + Ti.big);
  const Ov = await go({ ip: 'month', sal: 3000, rent: 2000, card: 800, stu: 600, auto: 900 }); ok('extremes', parseFloat(Ov.big) > 100 && money(cell(Ov.num, 'Left over each month before tax')) === 0, 'debts above income: ' + Ov.big + ' left ' + cell(Ov.num, 'Left over each month before tax'));
  const Nd = await go({ ip: 'month', sal: 5000 }); ok('extremes', Nd.big === '0%' && /No debts/.test(Nd.need[0].t[2]), 'no debts: ' + Nd.big);
  const Gu = await go({ ip: 'month', sal: 5000, rent: 1500, nt: 1000, gu: 25 }); near('extremes', money(cell(Gu.num, 'Income a month before tax')), 6250, 0.0051, 'gross-up 25% on 1,000 nontaxable = 6,250'); ok('extremes', Gu.big === ps(1500 / 6250 * 100), 'gross-up ratio ' + Gu.big);
  const Tg = await go({ ip: 'month', sal: 6000, rent: 1500, auto: 100, oth: 400, tgt: 30 }); ok('extremes', Tg.need.length === 4 && money(Tg.need.find((x) => x.t[0] === '30%').t[1]) === 80000, 'target 30% needs 80,000: ' + JSON.stringify(Tg.need.map((x) => x.t)));
  const Tg36 = await go({ ip: 'month', sal: 6000, rent: 1500, tgt: 36 }); ok('extremes', Tg36.need.length === 3, 'target equal to a limit adds no row');
  const Bu = await go({ ip: 'month', sal: 7500, hd: 20, hr: 6.5, ht: 30 }); ok('extremes', Bu.bud.length === 5 && money(cell(Bu.bud, 'Housing budget used')) === 2100, 'budget at 28% of 7,500 = 2,100: ' + JSON.stringify(Bu.bud.map((x) => x.t)));
  const Bn = await go({ ip: 'month', sal: 2000, card: 800, hd: 20, hr: 6.5, ht: 30 }); ok('extremes', cell(Bn.bud, 'Home price that fits') === 'Nothing fits', 'budget with debts over 36%: ' + cell(Bn.bud, 'Home price that fits'));
  const Pc = await go({ ip: 'month', sal: 6000, rent: 1500, hp: 400000, hd: 3, hr: 6.5, ht: 30 }); ok('extremes', Pc.home.some((x) => x.t[0] === 'PMI') && money(cell(Pc.home, 'PMI')) > 0, 'PMI row under 20% down');

  /* ======== 3. visual ======== */
  await go(EX);
  const bar = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=[].map.call(document.querySelectorAll("#dtBar .dt-seg"),function(r){var b=r.getBoundingClientRect();return {k:r.getAttribute("data-k"),w:b.width,l:b.left}});var l=[].map.call(document.querySelectorAll("#dtBar .dt-lim"),function(r){var b=r.getBoundingClientRect();return b.left+b.width/2});return {s:s,l:l}})())'));
  const tw = bar.s.reduce((a, s) => a + s.w, 0), x0 = bar.s.length ? bar.s[0].l : 0, pp = tw / 100;
  ok('visual', bar.s.map((s) => s.k).join(',') === 'house,auto,oth,left', 'bar order and segments ' + bar.s.map((s) => s.k).join(','));
  near('visual', (bar.s[0] || {}).w / pp, 25, 0.1, 'housing segment is 25% of the bar'); near('visual', (bar.s[1] || {}).w / pp, 100 / 6000 * 100, 0.1, 'car segment'); near('visual', (bar.s[2] || {}).w / pp, 400 / 6000 * 100, 0.1, 'other loans segment');
  ok('visual', bar.l.length === 3, 'three limit marks'); [36, 43, 50].forEach((p, i) => near('visual', (bar.l[i] - x0) / pp, p, 0.6, 'mark at ' + p + '%'));
  const V = await read(); ok('visual', V.lim.length === 5 && V.lim.every((r) => r.t[1] === 'Within'), 'five limit rows, all within for the example');
  ok('visual', V.mlab === 'Your debt-to-income ratio' && V.mval === V.big, 'sticky label and value follow the headline');
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#dtBody td,#dtBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#dtBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const wide = await ctx.eval('Math.max.apply(null,[].map.call(document.querySelectorAll("#dtBody table"),function(t){return t.getBoundingClientRect().right-document.documentElement.clientWidth}))'); ok('visual', wide <= 0, 'no table is wider than the screen (' + wide + ')');
  const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#dtNumT tr"),function(r){return r.children[1]?Math.round(r.children[1].getBoundingClientRect().right):0}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'numbers column is aligned: ' + colR.join(','));
  const mv = await ctx.eval('document.getElementById("dtMVal").textContent'); ok('visual', mv === '33.33%', 'sticky bar shows the value ' + mv);
  const split = await ctx.eval('[].filter.call(document.querySelectorAll("#dtBody td"),function(td){var r=td.getClientRects();return /\\$[\\d,]+$/.test(td.textContent.trim())&&td.scrollHeight>td.clientHeight+30}).length'); ok('visual', split === 0, 'no amount splits across lines in a table cell: ' + split);
  return { fails, cats, runs };
};
