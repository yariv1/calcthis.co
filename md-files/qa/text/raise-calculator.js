/* FINAL GATE script for raise-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page text re-derived by DRIVING THE TOOL and compared with arithmetic typed here.
   extremes:   huge and tiny pay, full cut, limits, extreme mixes.
   visual:     bar widths, chart marks, table layout and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const IDS = ['rzPay', 'rzNew', 'rzRaise', 'rzHpw', 'rzWpy', 'rzDpw', 'rzInfl', 'rzYears', 'rzLater', 'rzB', 'rzBLater', 'rzBonus', 'rzTarget'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};return {big:g("rzBig"),sub:g("rzSub"),hint:g("rzHint"),mval:g("rzMVal"),per:rows("rzPerT"),take:rows("rzTakeT"),infl:rows("rzInflT"),years:rows("rzYearsT"),bonus:rows("rzBonusT"),bonusKey:g("rzBonusKey"),target:rows("rzTargetT"),body:document.getElementById("rzBody").style.display,copy:g("rzCopyTxt")}})())';
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("rzAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    IDS.forEach((id) => js.push('__qa.set("' + id + '","")'));
    js.push('__qa.seg("rzFind","' + (o.find || 'new') + '")', '__qa.seg("rzType","' + (o.type || 'pct') + '")', '__qa.seg("rzStatus","single")', '__qa.set("rzPer","' + (o.per || 'year') + '")', '__qa.set("rzCur","USD")', '__qa.set("rzState","' + (o.state || '') + '")');
    Object.keys(o).forEach((k) => { if (IDS.indexOf('rz' + k) >= 0) js.push('__qa.set("rz' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return JSON.parse(await ctx.eval(READ));
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  { const a = await go({ per: 'month', Pay: 4500, Raise: 5 }); near('textVsTool', num(a.per[5][3]), 225, 0.001, 'lead month'); near('textVsTool', num(a.per[6][1]), 54000, 0.001, 'lead year before'); near('textVsTool', num(a.per[6][2]), 56700, 0.001, 'lead year after'); has(H, '$225', 'lead'); has(H, '$56,700', 'lead');
    const b = await go({ Pay: 54000, Raise: 5 }); has(C, money(num(b.big)), 'faq new pay'); near('textVsTool', num(b.take[2][3]), 2169.45, 1, 'tool keep'); has(C, money(num(b.take[2][3])), 'faq keep'); has(C, money(num(b.take[2][1])), 'example take before'); has(C, money(num(b.take[2][2])), 'example take after');
    const p = await go({ find: 'pct', Pay: 50000, New: 53000 }); near('textVsTool', num(p.big), 6, 0.001, 'tool pct'); has(C, '= 6%', 'faq pct');
    const od = await go({ find: 'old', New: 56700, Raise: 5 }); near('textVsTool', num(od.big), 54000, 0.001, 'tool old'); has(C, '= $54,000', 'faq old'); has(C, '$53,865', 'faq wrong way'); near('textVsTool', 56700 * 0.95, 53865, 0.001, 'wrong way arithmetic');
    const h = await go({ per: 'hour', Pay: 20, Raise: 3 }); near('textVsTool', num(h.big), 20.6, 0.001, 'tool hour'); near('textVsTool', num(h.per[6][3]), 1248, 0.001, 'tool hour year'); has(C, '$20.60', 'faq hour'); has(C, '$1,248', 'faq hour year');
    const inf = await go({ Pay: 54000, Raise: 5, Infl: 3 }); near('textVsTool', num(inf.infl[2][1]), (1.05 / 1.03 - 1) * 100, 0.006, 'tool real'); has(C, String(Math.round((1.05 / 1.03 - 1) * 10000) / 100) + '%', 'faq real');
    const y = await go({ Pay: 54000, Raise: 5, Bonus: 2000 }); const five = [1, 2, 3, 4, 5].map((k) => 54000 * Math.pow(1.05, k)); near('textVsTool', num(y.years[4][1]), five[4], 0.51, 'tool year 5'); has(C, money(five[4]), 'faq year 5'); const tot = five.reduce((s, v) => s + v, 0) - 270000; near('textVsTool', num(y.years[4][3]), tot, 0.51, 'tool total'); has(C, money(tot), 'faq total'); ok('textVsTool', /about 9 months/.test(y.bonusKey), 'bonus months: ' + y.bonusKey); has(C, 'about 9 months', 'faq bonus');
    for (const q of [30000, 40000, 50000, 60000, 75000, 100000]) { const vals = []; for (const r of [3, 5, 10]) { const t = await go({ Pay: q, Raise: r }); near('textVsTool', num(t.big), q * (1 + r / 100), 0.51, 'raise table ' + q + ' ' + r); vals.push(money(num(t.big))); } has(C, money(q) + ' ' + vals.join(' '), 'raise table row ' + q); }
    for (const r of [0.5, 1, 1.5, 2, 3, 5]) { const t = await go({ per: 'hour', type: 'amt', Pay: 20, Raise: r }); near('textVsTool', num(t.per[6][3]), r * 2080, 0.51, 'hourly table ' + r); near('textVsTool', num(t.per[5][3]), r * 2080 / 12, 0.51, 'hourly table month ' + r); has(C, '$' + r.toFixed(2) + ' $' + (r * 2080 / 12).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + money(r * 2080), 'hourly row ' + r); }
    has(C, '2,080', 'hours in a year'); has(C, '$184,500', 'wage base');
  }

  /* ======== 2. extremes ======== */
  { const clean = (o) => !/NaN|undefined|Infinity/.test(JSON.stringify(o));
    const big = await go({ Pay: 1000000000, Raise: 5 }); near('extremes', num(big.big), 1050000000, 1, 'a billion'); ok('extremes', clean(big), 'billion clean');
    const tiny = await go({ Pay: 0.01, Raise: 5 }); ok('extremes', tiny.body !== 'none' && clean(tiny), 'a cent');
    const cut = await go({ Pay: 50000, Raise: -99 }); near('extremes', num(cut.big), 500, 0.001, '99% cut'); ok('extremes', clean(cut), 'cut clean');
    const full = await go({ Pay: 50000, Raise: -100 }); ok('extremes', full.body === 'none', 'full cut refused');
    const top = await go({ Pay: 50000, Raise: 1000 }); near('extremes', num(top.big), 550000, 1, 'tenfold');
    const over = await go({ Pay: 50000, Raise: 1001 }); ok('extremes', over.body === 'none' && over.hint.length > 5, 'above the limit');
    const zero = await go({ Pay: 50000, Raise: 0 }); ok('extremes', zero.body !== 'none' && /No change/.test(zero.sub), 'zero raise ' + zero.sub);
    const huge = await go({ Pay: 1000000000, Raise: 1000, Years: 40, Later: '100', Bonus: 1000000000, Target: 1000000000, Infl: 100, B: 1000 }); ok('extremes', clean(huge), 'huge mix clean');
    const t0 = Date.now(); await go({ Pay: 54000, Raise: 5, Target: 999999999 }); ok('extremes', Date.now() - t0 < 4000, 'target solve time');
    const low = await go({ Pay: 54000, Raise: 5, Target: 500 }); ok('extremes', low.body !== 'none', 'low target');
    const list = await go({ Pay: 54000, Raise: 5, Later: '1,2,3,4,5,6,7,8,9', Years: 10 }); near('extremes', num(list.years[9][1]), [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((v, k) => v * (1 + k / 100), 56700), 0.51, 'list of later raises');
  }

  /* ======== 3. visual ======== */
  { const s = await go({ Pay: 54000, Raise: 5, state: 'PA', B: 8, Infl: 3, Bonus: 2000, Target: 2000 });
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#rzBar .rz-seg"),function(e){return e.getBoundingClientRect().width/e.parentNode.getBoundingClientRect().width*100}))'));
    ok('visual', bars.length === 4, 'four bar segments ' + bars.length); near('visual', bars.reduce((a, v) => a + v, 0), 100, 0.3, 'bar fills the whole raise'); near('visual', bars[3], num(s.take[2][3]) / 2700 * 100, 0.3, 'keep segment width');
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#rzChart svg"),r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99,out=0;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size"))*sc;if(f<min)min=f;var b=t.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)out++});var pts=function(c){return sv.querySelector("."+c+"").getAttribute("points").split(" ").map(function(p){return +p.split(",")[1]})};return {min:min,out:out,w:r.width,a:pts("rz-l.rz-a"),b:pts("rz-l.rz-b"),lines:sv.querySelectorAll("polyline").length}})())'));
    ok('visual', cv.min >= 11 && cv.out === 0 && cv.w > 200, 'chart text ' + cv.min + ' outside ' + cv.out + ' width ' + cv.w); ok('visual', cv.lines === 3, 'three lines ' + cv.lines);
    ok('visual', cv.a.every((v, k) => cv.b[k] < v), 'offer B (8%) sits above offer A (5%)'); ok('visual', cv.a[cv.a.length - 1] < cv.a[0], 'pay rises over the years');
    const bad = await ctx.eval('[].filter.call(document.querySelectorAll("#rzBody .dtable td:nth-child(n+2)"),function(td){var r=document.createRange();r.selectNodeContents(td);return td.offsetParent&&r.getClientRects().length>1&&td.textContent.length<14}).map(function(td){return td.textContent}).join("|")');
    ok('visual', bad === '', 'figures broken over two lines: ' + bad);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#rzBody td,#rzBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'table text ' + fs);
    const col = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#rzPerT tbody tr"),function(r){return Math.round(r.children[3].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, col) - Math.min.apply(null, col) <= 1, 'number column aligned');
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll ' + wd);
    ok('visual', s.mval === s.big, 'sticky bar equals headline'); ok('visual', /calcthis\.co\/raise-calculator/.test(s.copy), 'copy text');
  }
  return { fails, cats, runs };
};
