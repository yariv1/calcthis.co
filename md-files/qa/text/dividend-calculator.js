/* FINAL GATE script for dividend-calculator (md-files/qa/final.js).
   textVsTool: every number in the page content (lead, worked example table, reinvest or cash, goal amounts, yield on cost, tax, cut, FAQ) re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   zero yield, one year, 60 years, weekly and every four weeks, 100% tax, a cut of 100%, negative price growth, a huge plan.
   visual:     chart marks re-measured from the DOM, tables, sticky bar, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'var cnt=function(sel){return document.querySelectorAll(sel).length};' +
    'return {big:g("dvBig"),sub:g("dvSub"),tip:g("dvTip"),hint:g("dvHint"),mval:g("dvMVal"),lab:g("dvLab"),num:rows("dvNumT"),dvc:rows("dvDvcT"),goal:rows("dvGoalT"),cut:rows("dvCutT"),sch:rows("dvSchT"),key:g("dvChartKey"),how:g("dvHow"),ca:cnt("#dvChart .dv-a"),inc:cnt("#dvChart .dv-inc"),cutL:cnt("#dvChart .dv-cut"),goalL:cnt("#dvChart .dv-goal"),hitC:cnt("#dvChart .dv-hit"),svgs:cnt("#dvChart svg")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const KEYS = ['dvDG', 'dvPG', 'dvAdd', 'dvTax', 'dvAllow', 'dvGoal', 'dvCutP', 'dvCutY', 'dvInfl'];
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("dvAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('dvClear');
    const a = [sseg('dvMode', 'yield'), sseg('dvDrip', o.drip === false ? 'off' : 'on'), sset('dvFreq', o.f || '4'), sset('dvAddF', o.cf || '12'), sset('dvAmt', o.amt === undefined ? 10000 : o.amt), sset('dvYld', o.yld === undefined ? 4 : o.yld), sset('dvYears', o.years === undefined ? 20 : o.years)];
    KEYS.forEach((k) => { if (o[k] !== undefined) a.push(sset(k, o[k])); });
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const pc = (x) => (Math.round(x * 10000) / 100).toFixed(2) + '%';

  /* ======== 1. textVsTool ======== */
  const A = await go({});
  ok('textVsTool', A.big === '$22,167.15', 'headline ' + A.big); near('textVsTool', 22167.15, 10000 * Math.pow(1.01, 80), 0.006, 'closed form'); has(H, '$22,167.15', 'lead reinvest'); has(H, '$18,000.00', 'lead cash'); has(H, '$10,000 at a 4% yield', 'lead sentence');
  ok('textVsTool', cell(A.dvc, 'Total value', 2) === '$18,000.00', 'cash total value ' + cell(A.dvc, 'Total value', 2));
  const wx = [[0, '$22,167.15', '$18,000.00'], [3, null, null], [6, null, null]];
  for (const w of wx) {
    const R = await go({ dvDG: w[0] }), K = await go({ dvDG: w[0], drip: false });
    has(C, w[0] + '% ' + R.big + ' ' + K.big, 'worked table growth ' + w[0] + '%');
    has(C, usd2(money(cell(R.dvc, 'Dividends in year 20', 1))), 'worked table year 20 dividends ' + w[0]);
  }
  has(C, 'Taking the cash gives $10,000 in shares plus $8,000.00 of dividends = $18,000.00', 'worked example cash sentence');
  const R3 = await go({ dvDG: 3 }), K3 = await go({ dvDG: 3, drip: false });
  has(C, 'grows to ' + R3.big + ' when you reinvest and to ' + K3.big + ' when you take the cash', 'reinvest or cash paragraph');
  for (const y of [3, 4, 5]) { const G = await go({ amt: 10000, yld: y, years: 1, drip: false, dvGoal: 1000 }); const need = cell(G.goal, 'Starting amount that reaches it by year 1'); ok('textVsTool', money(need) === 12000 / (y / 100), 'goal need at ' + y + '% ' + need); has(C, usd0(12000 / (y / 100)) + ' at ' + y + '%', 'goal amount text ' + y); }
  const Yc = await go({ dvDG: 6, drip: false, years: 10 }); const yc10 = cell(Yc.num, 'Yield on cost in year 10'); has(C, yc10 + ' on your cost in year 10', 'yield on cost text'); ok('textVsTool', yc10 === pc(0.04 * Math.pow(1.06, 9)), 'yield on cost closed form ' + yc10);
  const T = await go({ years: 1, drip: false, dvTax: 15 }); has(C, usd2(money(cell(T.num, 'Dividends in year 1'))), 'after tax figure'); ok('textVsTool', cell(T.num, 'Tax paid on dividends') === '$60.00', 'tax paid ' + cell(T.num, 'Tax paid on dividends')); ok('textVsTool', cell(T.num, 'Dividends in year 1') === '$340.00', 'net dividend'); has(C, '$400 of dividends leaves $340.00', 'tax paragraph');
  const Cu = await go({ dvDG: 5, dvCutP: 50, dvCutY: 6 }); has(C, usd2(money(cell(Cu.cut, 'Total dividends received', 1))) + ' of dividends', 'cut base total'); has(C, 'A 50% cut in year 6 brings that to ' + cell(Cu.cut, 'Total dividends received', 2), 'cut total'); has(C, usd2(money(cell(Cu.cut, 'Dividends lost because of the cut', 2))) + ' less', 'cut lost text');
  has(C, 'loses ' + cell(Cu.cut, 'Dividends lost because of the cut', 2) + ' of dividends', 'FAQ cut');
  const Gl = await go({ dvDG: 5, dvAdd: 200, dvGoal: 1000, years: 20 }); ok('textVsTool', /^Year|Not within/.test(cell(Gl.goal, 'First year your dividends reach the goal')), 'goal year text');
  has(C, '$1,000 a month, which is $12,000 a year', 'FAQ goal');
  const Eq = await go({ amt: 1000, yld: 5, years: 10, f: '1' }); ok('textVsTool', Eq.big === '$1,628.89', 'Omnicalculator formula anchor ' + Eq.big);
  has(C, '$10,000 invested at a 4% yield pays $400 a year, which is $100 every quarter', 'FAQ income');

  /* ======== 2. extremes ======== */
  const Z = await go({ yld: 0 }); ok('extremes', Z.big === '$10,000.00', 'zero yield keeps the amount ' + Z.big); ok('extremes', Z.hitC === 0, 'no goal dot'); ok('extremes', cell(Z.num, 'Total dividends received') === '$0.00', 'zero dividends');
  const O = await go({ years: 1 }); near('extremes', money(O.big), 10000 * Math.pow(1.01, 4), 0.006, 'one year'); ok('extremes', O.sch.length === 1, 'one schedule row');
  const S = await go({ years: 60 }); near('extremes', money(S.big), 10000 * Math.pow(1.01, 240), 0.01 + 1e-8 * 10000 * Math.pow(1.01, 240), '60 years'); ok('extremes', S.sch.length === 60, '60 schedule rows');
  const W = await go({ f: '52' }); near('extremes', money(W.big), 10000 * Math.pow(1 + 0.04 / 52, 52 * 20), 0.01 + money(W.big) * 1e-9, 'weekly'); const F = await go({ f: '13' }); near('extremes', money(F.big), 10000 * Math.pow(1 + 0.04 / 13, 13 * 20), 0.01 + money(F.big) * 1e-9, 'every four weeks');
  const T100 = await go({ dvTax: 100 }); ok('extremes', T100.big === '$10,000.00', '100% tax leaves the amount ' + T100.big); ok('extremes', cell(T100.num, 'Total dividends received') === '$0.00', '100% tax leaves no dividends');
  const C100 = await go({ dvCutP: 100, dvCutY: 1, years: 5 }); ok('extremes', money(cell(C100.cut, 'Total dividends received', 2)) === 0, 'a 100% cut in year 1 pays nothing ' + cell(C100.cut, 'Total dividends received', 2)); ok('extremes', /Not defined/.test(cell(C100.cut, 'First year dividends are back', 2)), 'recovery not defined for year 1');
  const Ng = await go({ dvPG: -20, years: 10 }); ok('extremes', /Taking the dividends as cash leaves you/.test(Ng.tip), 'falling price tip ' + Ng.tip);
  const Hg = await go({ amt: 999999999999, yld: 100, years: 60, dvDG: 20, f: '52' }); ok('extremes', /above \$1,000 trillion/.test(Hg.sub), 'huge result text ' + Hg.sub);
  const Tf = await go({ dvTax: 30, dvAllow: 100000 }); ok('extremes', cell(Tf.num, 'Tax paid on dividends') === '$0.00', 'a tax-free amount above the income means no tax ' + cell(Tf.num, 'Tax paid on dividends'));
  const Cl = await go({ years: 3, drip: false, dvCutP: 50, dvCutY: 1 }); ok('extremes', money(cell(Cl.cut, 'Dividends in year 1, the year of the cut', 2)) * 2 === money(cell(Cl.cut, 'Dividends in year 1, the year of the cut', 1)) || Math.abs(money(cell(Cl.cut, 'Dividends in year 1, the year of the cut', 2)) * 2 - money(cell(Cl.cut, 'Dividends in year 1, the year of the cut', 1))) < 0.02, 'a 50% cut halves the year of the cut');

  /* ======== 3. visual ======== */
  const V = await go({ dvDG: 5, dvGoal: 100, dvCutP: 50, dvCutY: 6 });
  ok('visual', V.svgs === 1, 'one chart svg ' + V.svgs); ok('visual', V.ca === 20, '20 bars ' + V.ca); ok('visual', V.inc === 1, 'income line'); ok('visual', V.goalL === 1, 'goal line'); ok('visual', V.cutL === 1, 'cut line'); ok('visual', V.hitC === 1, 'goal dot');
  const nogoal = await go({}); ok('visual', nogoal.goalL === 0 && nogoal.cutL === 0 && nogoal.hitC === 0, 'no goal or cut marks without them');
  const fs = JSON.parse(await ctx.eval('JSON.stringify((function(){var m=1e9,t=[].slice.call(document.querySelectorAll("#dvChart text"));t.forEach(function(e){var b=e.getBoundingClientRect();if(!b.width)return;var s=parseFloat(getComputedStyle(e).fontSize)*(b.width/(e.getComputedTextLength?e.getComputedTextLength()||b.width:b.width));if(s<m)m=s});return {n:t.length,min:m}})())'));
  ok('visual', fs.n >= 6, 'chart labels exist ' + fs.n); ok('visual', fs.min >= 11, 'chart text rendered at least 11px, smallest ' + fs.min);
  const body = JSON.parse(await ctx.eval('JSON.stringify({w:document.documentElement.scrollWidth,vw:window.innerWidth,tb:[].map.call(document.querySelectorAll("#dvBody table"),function(t){return t.getBoundingClientRect().width<=document.getElementById("dvBody").getBoundingClientRect().width+1}),mb:document.getElementById("dvMVal").textContent})'));
  ok('visual', body.w <= body.vw + 1, 'no horizontal overflow ' + body.w + ' vs ' + body.vw); ok('visual', body.tb.length >= 5 && body.tb.every(Boolean), 'all tables fit ' + JSON.stringify(body.tb)); ok('visual', body.mb === nogoal.big, 'sticky bar shows the headline ' + body.mb);
  const small = JSON.parse(await ctx.eval('JSON.stringify([].filter.call(document.querySelectorAll(".content p,.content li,.content td,#dvBody td,#dvBody p"),function(e){return e.getBoundingClientRect().width>0&&parseFloat(getComputedStyle(e).fontSize)<12}).length)'));
  ok('visual', small === 0, 'text under 12px: ' + small);
  ok('visual', V.sch.length === 20, 'schedule rows ' + V.sch.length); ok('visual', V.key.length > 20, 'chart key text'); ok('visual', V.how.length > 40, 'how it is worked out list');
  return { fails, cats, runs };
};
