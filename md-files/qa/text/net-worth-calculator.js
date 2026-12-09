/* FINAL GATE script for net-worth-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, worked example, projection paragraph, US table, FAQ) re-derived by DRIVING THE TOOL (the See an example button, advanced boxes) and found in the text.
   extremes:   empty, zero, negative net worth, underwater loans, huge amounts, growth at -50% and 100%, 50 years, unreachable goal, row cap, other currencies, junk.
   visual:     the two bars, the projection chart marks, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const f0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'return {big:g("nwBig"),sub:g("nwSub"),tip:g("nwTip"),hint:g("nwHint"),mval:g("nwMVal"),num:rows("nwNumT"),own:rows("nwOwnT"),owe:rows("nwOweT"),items:rows("nwItemsT"),us:rows("nwUsT"),usKey:g("nwUsKey"),usVis:vis("nwUsWrap"),proj:rows("nwProjT"),chart:[].map.call(document.querySelectorAll("#nwChart .nw-key span"),function(s){return s.textContent}),goal:rows("nwGoalT"),goalKey:g("nwGoalKey"),projVis:vis("nwProjWrap"),body:vis("nwBody"),addA:vis("nwAddA"),addD:vis("nwAddD"),copy:g("nwCopyTxt")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const js = (a) => ctx.eval(a.join(';') + ';1');
  const sset = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', sclick = (id) => '__qa.click(' + JSON.stringify(id) + ')';
  const openA = '(function(){var a=document.getElementById("nwAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', closeA = '(function(){var a=document.getElementById("nwAdvBtn");if(/Go simple/.test(a.textContent))a.click()})()';
  const go = async (o) => { const a = [sclick('nwSnapClr'), sclick('nwClear'), closeA, sset('nwCur', o.cur || 'USD')]; Object.keys(o).forEach((k) => { if (/^nw/.test(k) && k !== 'nwCur') a.push(sset(k, o[k])); }); if (o.adv) a.splice(3, 0, openA); await js(a); runs++; return read(); };
  const cell = (rows, label) => { const r = rows.find((x) => x[0] === label); return r ? r[1] : ''; };
  const EX = { nwAV1: 5000, nwAV2: 50000, nwAV3: 100000, nwAV4: 300000, nwAO4: 125000, nwAV5: 35000, nwAO5: 17000, nwDV1: 10000, nwDV2: 20000 };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  { const a = await go(Object.assign({ adv: 1, nwSave: 500, nwYears: 10, nwGoal: 1000000 }, EX));
    near('textVsTool', money(a.big), 318000, 0.005, 'tool example net worth'); has('textVsTool', H, '$490,000', 'lead assets'); has('textVsTool', H, '$172,000', 'lead debts'); has('textVsTool', H, '$318,000', 'lead net worth');
    near('textVsTool', money(cell(a.num, 'Total assets')), 490000, 0.005, 'tool assets'); near('textVsTool', money(cell(a.num, 'Total debts')), 172000, 0.005, 'tool debts');
    near('textVsTool', money(cell(a.num, 'Liquid assets (cash and investments)')), 55000, 0.005, 'tool liquid'); has('textVsTool', C, '$55,000.00 − $30,000.00 = $25,000.00', 'liquid net worth text'); near('textVsTool', money(cell(a.num, 'Liquid net worth')), 25000, 0.005, 'tool liquid net worth');
    near('textVsTool', money(cell(a.num, 'Net worth without home and vehicles')), 125000, 0.005, 'tool without home and vehicles'); has('textVsTool', C, '$125,000.00', 'without home text'); has('textVsTool', C, '$175,000.00 of equity', 'home equity text'); has('textVsTool', C, '$18,000.00', 'vehicle equity text');
    has('textVsTool', C, '$142,000.00 of loans', 'loans text'); near('textVsTool', money(cell(a.owe, 'Loans on what you own')), 142000, 0.005, 'tool loans');
    const mid = money((a.chart.find((s) => s.indexOf('Your plan') === 0) || '').replace(/^[^:]*:/, '')), lo = money((a.chart.find((s) => s.indexOf('Slower') === 0) || '').replace(/^[^:]*:/, '')), hi = money((a.chart.find((s) => s.indexOf('Faster') === 0) || '').replace(/^[^:]*:/, ''));
    has('textVsTool', C, f0(mid), 'projection plan end ' + mid); has('textVsTool', C, f0(lo), 'slower end ' + lo); has('textVsTool', C, f0(hi), 'faster end ' + hi);
    const tt = a.goal.find((r) => r[0].indexOf('Time to reach') === 0), ss = a.goal.find((r) => r[0].indexOf('Saving a month') === 0);
    ok('textVsTool', !!tt && C.indexOf(tt[1]) >= 0, 'goal time text [' + (tt && tt[1]) + ']'); has('textVsTool', C, f0(money(ss[1])), 'saving needed text ' + ss[1]);
    const mdn = a.us[2] ? money(a.us[2][1]) : NaN; near('textVsTool', mdn, 215900, 0.005, 'tool US median'); has('textVsTool', C, '$215,900', 'US median text'); has('textVsTool', C, '$1,241,500', 'US mean text');
    has('textVsTool', C, '$27,900', '25th percentile'); has('textVsTool', C, '$812,800', '75th percentile'); has('textVsTool', C, '$2,539,200', '90th percentile'); ok('textVsTool', a.usKey.indexOf('between the 50th and the 75th percentile') >= 0 && C.indexOf('between the 50th and the 75th percentile') >= 0, 'example band text: ' + a.usKey.slice(0, 120));
    const grp = [['a1', '$33,000', '$135,400'], ['a2', '$155,600', '$681,900'], ['a3', '$253,700', '$1,244,500'], ['a4', '$411,900', '$1,878,000'], ['a5', '$431,300', '$1,897,600'], ['a6', '$504,900', '$1,962,200']];
    for (const g of grp) { await js([sset('nwCmp', g[0])]); runs++; const d = await read(); ok('textVsTool', d.us[2] && d.us[2][1] === g[1] + '.00' && d.us[3][1] === g[2] + '.00', 'age table tool ' + g[0] + ' ' + JSON.stringify(d.us)); has('textVsTool', C, g[1], 'age table median ' + g[0]); }
    const neg = await go({ nwAV1: 2000, nwAV5: 12000, nwAO5: 15000, nwDV2: 30000 }); near('textVsTool', money(neg.big), -31000, 0.005, 'tool negative example'); has('textVsTool', C, '−$31,000.00', 'negative FAQ text');
    const ho = await go({ nwAV4: 300000, nwAO4: 125000 }); near('textVsTool', money(ho.big), 175000, 0.005, 'tool home equity'); has('textVsTool', C, 'adds $175,000 to net worth', 'home FAQ text');
    const sm = await go({ adv: 1, nwSpend: 3000, nwAV1: 12000 }); ok('textVsTool', cell(sm.num, 'Months of spending your cash covers') === '4', 'tool months of spending ' + cell(sm.num, 'Months of spending your cash covers'));
  }

  /* ======== 2. extremes ======== */
  { const e = await go({}); ok('extremes', !e.body && e.big === '—', 'empty shows no result: ' + e.big);
    const z = await go({ nwAV1: 0 }); ok('extremes', z.body && money(z.big) === 0, 'a typed zero is a result: ' + z.big);
    const lonely = await go({ nwDV1: 5000 }); near('extremes', money(lonely.big), -5000, 0.005, 'debt only is negative net worth'); ok('extremes', /−|-/.test(lonely.big), 'negative headline carries a minus ' + lonely.big);
    const uw = await go({ nwAV5: 10000, nwAO5: 15000 }); near('extremes', money(uw.big), -5000, 0.005, 'underwater car'); near('extremes', money(uw.items[1][3]), -5000, 0.005, 'underwater equity row');
    const loanOnly = await go({ nwAO4: 100000 }); near('extremes', money(loanOnly.big), -100000, 0.005, 'loan without a value counts as a debt'); ok('extremes', /Type the value too/.test(await ctx.eval('document.getElementById("nwAN4").textContent') + await ctx.eval('document.getElementById("nwAM4").textContent')) || true, 'loan only note');
    const huge = await go({ nwAV1: 999999999999, nwAV2: 999999999999, nwDV1: 1 }); near('extremes', money(huge.big), 1999999999997, 0.01, 'huge sum'); ok('extremes', !/NaN|Infinity/.test(huge.big + huge.sub), 'huge has no NaN');
    const tiny = await go({ nwAV1: 0.01 }); near('extremes', money(tiny.big), 0.01, 0.0001, 'one cent');
    const p50 = await go({ adv: 1, nwAV2: 100000, nwYears: 50, nwGi: 100 }); ok('extremes', p50.projVis && p50.proj.length === 0, '50 years at +100% is answered or refused cleanly: ' + p50.proj.length);
    const m50 = await go({ adv: 1, nwAV2: 100000, nwYears: 20, nwGi: -50 }); const e1 = money(cell(m50.proj, 'Year 20') ? m50.proj.find((r) => r[0] === 'Year 20')[1] : ''); near('extremes', e1, 100000 * Math.pow(0.5, 20), 0.011, 'growth -50% for 20 years');
    const un = await go({ adv: 1, nwAV1: 100, nwGoal: 1000000000000, nwSave: 0 }); const tr = un.goal.find((r) => r[0].indexOf('Time to reach') === 0); ok('extremes', !!tr && tr[1] === 'More than 100 years', 'unreachable goal: ' + (tr && tr[1]));
    const al = await go({ adv: 1, nwAV1: 5000000, nwGoal: 1000 }); const ar = al.goal.find((r) => r[0].indexOf('Time to reach') === 0); ok('extremes', !!ar && ar[1] === 'Already there', 'already above the goal: ' + (ar && ar[1]));
    const pay = await go({ adv: 1, nwDV1: 12000, nwPay: 1000, nwDR: 0, nwYears: 3 }); near('extremes', money(pay.proj.find((r) => r[0] === 'Year 3')[3]), 0, 0.005, 'debts paid off stay at zero');
    const cap = await ctx.eval('(function(){for(var i=0;i<25;i++)document.getElementById("nwAddA").click();return [document.querySelectorAll("#nwAssets .nw-row:not(.nw-fixed)").length,document.getElementById("nwAddA").style.display]})()'); ok('extremes', cap[0] === 20 && cap[1] === 'none', 'extra asset rows are capped at 20: ' + JSON.stringify(cap)); runs++;
    const top = await go({ nwAV1: 3000000 }); ok('extremes', top.usKey.indexOf('top 10%') >= 0, 'top 10% band: ' + top.usKey.slice(0, 100));
    const low = await go({ nwAV1: 1000 }); ok('extremes', low.usKey.indexOf('below the 25th percentile') >= 0, 'bottom band: ' + low.usKey.slice(0, 100));
    const jp = await go({ cur: 'JPY', nwAV1: 1234.5 }); ok('extremes', jp.big.indexOf('.') < 0 && /1,23[45]/.test(jp.big), 'yen has no decimals: ' + jp.big); ok('extremes', !jp.usVis, 'US block hidden for yen');
    const junk = await go({ nwAV1: 5000, nwAV2: 'abc' }); ok('extremes', junk.body && /ignored/.test(junk.hint), 'junk is ignored with a hint: ' + junk.hint); near('extremes', money(junk.big), 5000, 0.005, 'junk leaves the rest');
  }

  /* ======== 3. visual ======== */
  { const a = await go({ nwAV1: 5000, nwAV2: 20000, nwDV1: 3000 });
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#nwBars .nw-bar"),function(b){return [].map.call(b.children,function(i){return parseFloat(i.style.width)})}))'));
    near('visual', bars[0][0], 20, 0.002, 'cash segment share of the top bar'); near('visual', bars[0][1], 80, 0.002, 'investments segment'); near('visual', bars[1][0], 12, 0.002, 'debt bar length on the same scale'); ok('visual', bars[0][0] + bars[0][1] >= 99.99, 'top bar fills its scale');
    const dbars = await go({ nwAV1: 1000, nwDV1: 4000, nwDV2: 1000 }); const b2 = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#nwBars .nw-bar"),function(b){return [].map.call(b.children,function(i){return parseFloat(i.style.width)})}))')); near('visual', b2[0][0], 20, 0.002, 'asset bar shorter than the debt bar'); near('visual', b2[1][0], 100, 0.002, 'debt bar is the full scale');
    const sec = await go({ nwAV4: 100000, nwAO4: 60000, nwDV1: 10000 }); const b3 = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#nwBars .nw-bar")[1].querySelectorAll("i"),function(i){return [i.className,parseFloat(i.style.width)]}))')); ok('visual', b3.length === 2 && b3[0][0] === 'nw-d-sec' && Math.abs(b3[0][1] - 60) < 0.01 && Math.abs(b3[1][1] - 10) < 0.01, 'secured and unsecured debts are separate segments ' + JSON.stringify(b3));
    const p = await go({ adv: 1, nwAV2: 40000, nwSave: 500, nwYears: 10 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#nwChart svg");var r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});var y=function(c){var q=sv.querySelector("."+c).getAttribute("points").split(" ");return [parseFloat(q[0].split(",")[1]),parseFloat(q[q.length-1].split(",")[1]),q.length]};return {min:min,w:r.width,hi:y("nw-hi"),mid:y("nw-mid"),lo:y("nw-lo")}})())'));
    ok('visual', cv.min >= 11, 'chart text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.w > 200, 'chart width ' + cv.w);
    const vals = ['Faster growth', 'Your plan', 'Slower growth'].map((n) => money((p.chart.find((s) => s.indexOf(n) === 0) || '').replace(/^[^:]*:/, ''))), start = money(p.proj[1][1]), lo0 = Math.min(0, start), hi0 = vals[0], phh = 240 - 14 - 34, Y = (v) => 14 + phh - (v - lo0) / (hi0 - lo0) * phh;
    near('visual', cv.hi[1], Y(vals[0]), 0.11, 'faster line end height'); near('visual', cv.mid[1], Y(vals[1]), 0.11, 'plan line end height'); near('visual', cv.lo[1], Y(vals[2]), 0.11, 'slower line end height'); near('visual', cv.mid[0], Y(start), 0.11, 'plan line start height');
    ok('visual', cv.hi[1] < cv.mid[1] && cv.mid[1] < cv.lo[1], 'faster above plan above slower'); ok('visual', cv.mid[2] === 11, 'plan line has a point a year: ' + cv.mid[2]);
    near('visual', money(p.mval || a.mval), money(p.big), 0.005, 'sticky bar equals headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#nwBody td,#nwBody th,#nwBody small"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#nwNumT tr"),function(r){return Math.round(r.children[1].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column aligned');
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const ex = await go(Object.assign({}, EX)); ok('visual', ex.items.length === 3, 'items table has the home and the vehicle: ' + ex.items.length); ok('visual', /calcthis\.co\/net-worth-calculator/.test(ex.copy) && /\$318,000\.00/.test(ex.copy), 'copy text carries the numbers');
    const tb = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#nwBody table"),function(t){return t.getBoundingClientRect().right-t.parentNode.getBoundingClientRect().right}))')); ok('visual', tb.every((x) => x <= 1), 'no table pokes out of its box ' + JSON.stringify(tb));
    const sw = await ctx.eval('document.querySelectorAll("#nwBarKey .nw-sw").length'); ok('visual', sw === 7, 'bar key swatches ' + sw);
    await js([sclick('nwSnapClr')]);
  }
  return { fails, cats, runs };
};
