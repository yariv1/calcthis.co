/* FINAL GATE script for fers-retirement-calculator (md-files/qa/final.js).
   textVsTool: every number written in the lead, the worked-example table, the FAQ and the supplement / waiting / special-category paragraphs re-derived by DRIVING THE TOOL and by closed forms typed here.
   extremes:   exactly 5 years, 4 years 10 months, exactly 20 years at 62 (1.1%) and 19 years 10 months (1%), one month under the MRA with 30 years, exactly 10 years at the MRA, 9 years 10 months, 60 with 20 years, military + service,
               postponing to 62, special category at 20 and 25 years.
   visual:     the lifeline and the bar chart re-measured from the DOM against the numbers, text size, no overflow. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {lab:g("frsLab"),big:g("frsBig"),sub:g("frsSub"),tip:g("frsTip"),hint:g("frsHint"),mval:g("frsMVal"),body:document.getElementById("frsBody").style.display!=="none",num:rows("frsNumT"),one:rows("frsOneT"),early:rows("frsEarlyT"),surv:rows("frsSurvT"),post:rows("frsPostT"),cola:rows("frsColaT"),inc:rows("frsIncT"),how:g("frsHow"),infNote:g("frsInfNote"),chartKey:g("frsChartKey")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const sseg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const cell = (rows, label, col) => { const r = rows.find((x) => x[0].indexOf(label) === 0); return r ? r[col === undefined ? 1 : col] : ''; };
  const go = async (o) => {
    await ctx.eval('(function(){var a=document.getElementById("frsAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()');
    await ctx.click('frsClear');
    const a = [sseg('frsSK', 'years'), sseg('frsRK', 'age'), sset('frsBirth', o.birth || '1965-03-10'), sset('frsYrs', o.yrs === undefined ? 30 : o.yrs), sset('frsRetAge', o.age === undefined ? 62 : o.age), sset('frsH3', o.h3 || 95000), sseg('frsSurv', o.surv || 'n')];
    [['frsSick', 'sick'], ['frsSSA', 'ssa'], ['frsMil', 'mil'], ['frsPost', 'post'], ['frsEarn', 'earn'], ['frsExempt', 'exempt'], ['frsInf', 'inf'], ['frsTsp', 'tsp'], ['frsTspW', 'tspw']].forEach((k) => { if (o[k[1]] !== undefined) a.push(sset(k[0], o[k[1]])); });
    if (o.spec) a.push(sseg('frsSpec', 'spec'));
    await js(a); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const usd2 = (x) => '$' + (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (x) => '$' + Math.round(x).toLocaleString('en-US');

  /* ======== 1. textVsTool ======== */
  const A = await go({});
  ok('textVsTool', A.big === usd2(95000 * 0.011 * 30 / 12), 'example monthly ' + A.big); has(H, '$2,612.50 a month', 'lead monthly'); has(H, '$31,350 a year', 'lead annual'); has(H, 'high-3 of $95,000, 30 years of service and retirement at 62', 'lead sentence');
  ok('textVsTool', cell(A.num, 'Annuity a year') === '$31,350.00 a year', 'annual row ' + cell(A.num, 'Annuity a year'));
  has(C, 'A high-3 of $95,000 with 30 years at 62 gives $31,350 a year, $2,612.50 a month', 'FAQ how calculated');
  has(C, 'At 62 with 30 years (1.1%) $31,350.00 $2,612.50', 'worked table row 1'); has(C, '$95,000 × 1.1% × 30 = $31,350.00 a year', 'worked sentence');
  const A25 = await go({ yrs: 25 }); ok('textVsTool', money(A25.big) === Math.round(95000 * 0.011 * 25 / 12 * 100) / 100, 'table row 25 years ' + A25.big); has(C, 'At 62 with 25 years (1.1%) ' + usd2(95000 * 0.011 * 25) + ' ' + A25.big, 'worked table row 2');
  const B = await go({ birth: '1970-06-15', yrs: 25, age: 57 }); const bBase = 95000 * 0.01 * 25, bNet = bBase * 0.75;
  ok('textVsTool', Math.abs(money(B.big) - bNet / 12) < 0.006, 'MRA+10 monthly ' + B.big); has(C, 'At 57 (MRA) with 25 years, reduced 25% ' + usd2(bNet) + ' ' + B.big, 'worked table row 3'); has(C, 'uses 1%, ' + usd2(bBase) + ' a year, then takes off 5% for each of the 5 years under 62', 'worked MRA+10 sentence');
  has(C, 'a 25% cut: ' + B.big + ' a month instead of ' + usd2(bBase / 12), 'FAQ MRA+10');
  const Cc = await go({ birth: '1967-01-05', yrs: 30, age: 60.666666666666664, ssa: 2400 }); const sup = money(cell(Cc.num, 'FERS supplement a month'));
  near('textVsTool', sup, 2400 * 30 / 40, 0.006, 'supplement 2400 x 30 / 40'); has(C, 'that is ' + usd2(sup) + ' a month', 'FAQ supplement'); has(C, 'gives ' + usd2(sup) + ' a month', 'supplement paragraph');
  const D = await go({ surv: 'h' }); ok('textVsTool', D.surv.length === 3, 'three survivor rows'); has(C, 'takes ' + usd2(31350) + ' down to ' + usd2(31350 * 0.9) + ' a year and leaves your spouse ' + usd2(31350 * 0.5 / 12) + ' a month', 'FAQ survivor');
  near('textVsTool', money(cell(D.num, 'Your spouse would receive')), 31350 * 0.5 / 12, 0.006, 'spouse amount from the tool'); near('textVsTool', money(D.big), 31350 * 0.9 / 12, 0.006, 'tool monthly with the 50% survivor benefit');
  const S = await go({ sick: 2087 }); near('textVsTool', money(cell(S.num, 'Annuity a year')), 95000 * 0.011 * 31, 0.006, 'sick leave year'); has(C, 'makes ' + usd2(95000 * 0.011 * 31) + ' a year instead of ' + usd2(31350), 'FAQ sick leave');
  const P57 = await go({ birth: '1970-06-15', yrs: 15, age: 57 }); const pb = 95000 * 0.01 * 15; near('textVsTool', money(P57.big), pb * 0.75 / 12, 0.006, '15 years at 57 cut 25%');
  const P = await go({ birth: '1970-06-15', yrs: 15, age: 57, post: 60 }); near('textVsTool', money(P.big), pb * 0.9 / 12, 0.006, 'starting at 60 cuts 10%'); has(C, 'starting at 60 pays ' + usd2(pb * 0.9 / 12), 'waiting paragraph 60'); has(C, 'starting at 57 pays ' + P57.big, 'waiting paragraph 57');
  const P62 = await go({ birth: '1970-06-15', yrs: 15, age: 57, post: 62 }); near('textVsTool', money(P62.big), pb / 12, 0.006, 'starting at 62 removes the cut'); has(C, 'starting at 62 pays ' + P62.big + ', with no cut', 'waiting paragraph 62');
  const P20 = await go({ birth: '1970-06-15', yrs: 25, age: 57, post: 60 }); near('textVsTool', money(P20.big), 95000 * 0.01 * 25 / 12, 0.006, '20+ years starting at 60 has no cut');
  const SP = await go({ yrs: 25, spec: true }); near('textVsTool', money(cell(SP.num, 'Annuity a year')), 95000 * (0.017 * 20 + 0.01 * 5), 0.006, 'special category 25 years'); has(C, 'so 25 years at a $95,000 high-3 is ' + usd2(95000 * 0.39) + ' a year', 'special paragraph');
  [[1947, 'before 1948 is 55 years'], [1950, '1950 is 55 years 6 months'], [1953, '1953 to 1964 is 56 years'], [1965, '1965 is 56 years 2 months'], [1970, '1970 and later is 57 years']].forEach((x) => has(C, x[1], 'MRA text ' + x[0]));
  const mr = (by) => (by < 1948 ? 660 : by <= 1952 ? 660 + 2 * (by - 1947) : by <= 1964 ? 672 : by <= 1969 ? 672 + 2 * (by - 1964) : 684);
  ok('textVsTool', mr(1950) === 666 && mr(1965) === 674 && mr(1970) === 684, 'MRA closed forms');
  const COL = await go({ inf: 3.6 }); has(COL.infNote, 'FERS increases would be 2.60% a year at 3.60% inflation', 'cola note 3.6'); const COL2 = await go({ inf: 2.5 }); has(COL2.infNote, 'would be 2.00% a year', 'cola note 2.5'); const COL3 = await go({ inf: 1.5 }); has(COL3.infNote, 'would be 1.50% a year', 'cola note 1.5');
  has(C, 'FERS increases start at 62 for regular retirees', 'cola paragraph');

  /* ======== 2. extremes ======== */
  const R5 = await go({ yrs: 5, age: 62 }); near('extremes', money(R5.big), 95000 * 0.01 * 5 / 12, 0.006, 'exactly 5 years at 62 pays 1%');
  const R49 = await go({ yrs: 4.9, age: 62 }); ok('extremes', !R49.body && /5 years/.test(R49.sub), '4 years 10 months pays nothing: ' + R49.sub);
  const R20 = await go({ yrs: 20, age: 62 }); near('extremes', money(R20.big), 95000 * 0.011 * 20 / 12, 0.006, '20 years at 62 is 1.1%');
  const R19 = await go({ yrs: 19.8333333333, age: 62 }); near('extremes', money(R19.big), 95000 * 0.01 * 238 / 12 / 12, 0.006, '19 years 10 months at 62 is 1%');
  const M29 = await go({ birth: '1970-06-15', yrs: 30, age: 56.916666666666664 }); ok('extremes', /^Deferred/.test(M29.lab) || /Deferred/.test(cell(M29.num, 'Retirement type')), 'one month under the MRA is deferred: ' + cell(M29.num, 'Retirement type')); near('extremes', money(M29.big), 95000 * 0.011 * 30 / 12, 0.006, 'deferred annuity is paid from 62 at 1.1%');
  const M30 = await go({ birth: '1970-06-15', yrs: 30, age: 57 }); ok('extremes', cell(M30.num, 'Retirement type') === 'Immediate, not reduced', 'MRA with 30 years is immediate: ' + cell(M30.num, 'Retirement type'));
  const T10 = await go({ birth: '1970-06-15', yrs: 10, age: 57 }); near('extremes', money(T10.big), 95000 * 0.01 * 10 * 0.75 / 12, 0.006, 'exactly 10 years at the MRA is reduced 25%'); ok('extremes', /reduced/.test(cell(T10.num, 'Retirement type')), 'type text ' + cell(T10.num, 'Retirement type'));
  const T9 = await go({ birth: '1970-06-15', yrs: 9.8333333333, age: 57 }); ok('extremes', /Deferred/.test(cell(T9.num, 'Retirement type')), '9 years 10 months at the MRA is only deferred: ' + cell(T9.num, 'Retirement type'));
  const S60 = await go({ birth: '1970-06-15', yrs: 20, age: 60 }); near('extremes', money(S60.big), 95000 * 0.01 * 20 / 12, 0.006, '60 with 20 years pays 1%'); ok('extremes', cell(S60.num, 'Retirement type') === 'Immediate, not reduced', '60 with 20 years is not reduced');
  const MI = await go({ birth: '1965-03-10', yrs: 26, age: 62, mil: 4 }); near('extremes', money(MI.big), 95000 * 0.011 * 30 / 12, 0.006, '26 years + 4 military = 30');
  const S20 = await go({ yrs: 20, age: 62, spec: true }); near('extremes', money(S20.big), 95000 * 0.017 * 20 / 12, 0.006, 'special category exactly 20 years');
  const X = await go({ yrs: 40, age: 70, h3: 4999999 }); near('extremes', money(X.big), 4999999 * 0.011 * 40 / 12, 0.006, 'large high-3, 40 years, age 70'); ok('extremes', /^\$/.test(X.big) && X.big.length < 16, 'big number fits: ' + X.big);
  const EA = await go({ birth: '1966-03-10', yrs: 30, age: 60, ssa: 2400, earn: 50000, exempt: 25560 }); const sa = 2400 * 30 / 40; near('extremes', money(cell(EA.num, 'Supplement held back a year')), Math.min(sa * 12, (50000 - 25560) / 2), 0.006, 'earnings test holds back $1 per $2');
  const EB = await go({ birth: '1966-03-10', yrs: 30, age: 60, ssa: 2400, earn: 100000, exempt: 25560 }); near('extremes', money(cell(EB.num, 'Supplement a month after the earnings test')), 0, 0.006, 'earnings test never goes below zero');

  /* ======== 3. visual ======== */
  await go({ ssa: 2400, birth: '1967-01-05', age: 60.666666666666664, inf: 2.5 });
  const geo = JSON.parse(await ctx.eval('JSON.stringify((function(){var s=document.querySelector("#frsChart svg");if(!s)return null;var xs=function(q){return +s.querySelector(q).getAttribute("x1")};var tx={};[].forEach.call(s.querySelectorAll("text"),function(t){tx[t.textContent]=+t.getAttribute("x")});var a=s.querySelector(".frs-ann"),sp=s.querySelector(".frs-sup"),d=s.querySelector(".frs-dot");return {x60:xs(".frs-60"),x62:xs(".frs-62"),t50:tx["50"],t70:tx["70"],annX:+a.getAttribute("x"),annW:+a.getAttribute("width"),supX:sp?+sp.getAttribute("x"):null,supW:sp?+sp.getAttribute("width"):null,dotX:+d.getAttribute("cx"),mra:xs(".frs-mra")}})())'));
  ok('visual', !!geo, 'lifeline drawn'); if (geo) {
    const unit = (geo.t70 - geo.t50) / 20; near('visual', (geo.x62 - geo.x60) / unit, 2, 0.02, 'age 60 to 62 is 2 ticks wide'); near('visual', (geo.x60 - geo.t50) / unit, 10, 0.02, 'age 60 is 10 years after 50');
    near('visual', geo.dotX, geo.annX, 0.11, 'first payment dot at the start of the annuity bar'); near('visual', (geo.annX - geo.t50) / unit, 60 + 8 / 12 - 50, 0.03, 'annuity starts at 60 years 8 months'); near('visual', (geo.mra - geo.t50) / unit, 56.5 - 50, 0.03, 'MRA line at 56.5');
    ok('visual', geo.supX !== null && Math.abs(geo.supX - geo.annX) < 0.11, 'supplement bar starts with the annuity'); near('visual', (geo.supW) / unit, 62 - (60 + 8 / 12), 0.03, 'supplement bar is as long as the years until 62'); near('visual', geo.supX + geo.supW, geo.x62, 0.2, 'supplement bar ends at 62');
  }
  const R = await read(); const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#frsChart2 rect.frs-bar"),function(r){return +r.getAttribute("height")}))'));
  const vals = R.early.map((r) => money(r[2])).map((v) => (isFinite(v) ? v : 0)); vals.push(money(R.big)); ok('visual', bars.length === vals.length, 'bars ' + bars.length + ' and rows ' + vals.length);
  if (bars.length === vals.length) { const top = Math.max.apply(null, vals), ti = vals.indexOf(top); vals.forEach((v, j) => near('visual', bars[j] / bars[ti], v / top, 0.012, 'bar ' + j + ' proportional to ' + v)); }
  const yours = await ctx.eval('document.querySelectorAll("#frsChart2 .frs-bar-you").length'); ok('visual', yours === 1, 'one highlighted bar for your date: ' + yours);
  const fsz = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#frsBody td,#frsBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fsz >= 12, 'result text renders at >= 12px: ' + fsz);
  const svgF = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#frsBody svg text"),function(e){return parseFloat(e.getAttribute("font-size"))*e.ownerSVGElement.getBoundingClientRect().width/e.ownerSVGElement.viewBox.baseVal.width}))'); ok('visual', svgF >= 11, 'chart text renders at >= 11px: ' + svgF);
  const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll (' + wd + 'px)');
  const sticky = await ctx.eval('document.getElementById("frsMVal").textContent === document.getElementById("frsBig").textContent'); ok('visual', sticky === true, 'sticky bar equals headline');
  const tbls = await ctx.eval('[].every.call(document.querySelectorAll("#frsBody table"),function(t){return t.getBoundingClientRect().width<=t.parentNode.clientWidth+1})'); ok('visual', tbls === true, 'no table wider than its box');
  return { fails, cats, runs };
};
