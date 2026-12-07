/* FINAL GATE script for simple-interest-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content re-derived by DRIVING THE TOOL and compared with a closed form typed here.
   extremes:   zero rate, one day, 100 years, tiny and huge amounts, overpayment, month ends on 30/360, unreachable goals.
   visual:     chart lines, strip bars, share bar, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x);
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("siBig"),sub:g("siSub"),tip:g("siTip"),hint:g("siHint"),mval:g("siMVal"),key:g("siChartKey"),num:rows("siNumT"),bas:rows("siBasisT"),stm:rows("siStmtT"),sch:rows("siSchT"),cmp:rows("siCmpT"),strip:[].map.call(document.querySelectorAll("#siStrip .si-row b"),function(b){return b.textContent}),body:document.getElementById("siBody").style.display}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("siClear")', '(function(){var a=document.getElementById("siAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    js.push('__qa.set("siFind","' + (o.find || 'total') + '")', '__qa.seg("siRU","' + (o.ru || 'year') + '")', '__qa.set("siTU","' + (o.tu || 'years') + '")', '__qa.seg("siBasis","' + (o.basis || 'a365') + '")');
    if (o.know) js.push('__qa.seg("siKnow","' + o.know + '")');
    Object.keys(o).forEach((k) => { if (/^si/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    (o.pays || []).forEach((p, i) => { js.push('__qa.click("siAddPay")', '__qa.set("siPD' + (i + 1) + '","' + p[0] + '")', '__qa.set("siPA' + (i + 1) + '","' + p[1] + '")'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const cell = (rows, label) => { const r = rows.find((x) => x[0] === label); return r ? r[1] : ''; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  { const a = await go({ siP: 5000, siRate: 6, siT: 3 }); near('textVsTool', money(a.big), 5900, 0.005, 'tool 5,000 at 6% 3y'); has(H, '$900.00', 'lead interest'); has(H, '$5,900.00', 'lead total'); has(C, '5,000 × 0.06 × 3 = $900.00', 'formula FAQ'); has(C, '$300.00', 'yearly interest');
    [5300, 5600, 5900].forEach((v, k) => { near('textVsTool', money(a.sch[k + 1][3]), v, 0.005, 'tool year ' + (k + 1)); has(C, $$(v), 'example table year ' + (k + 1)); });
    const b = await go({ find: 'interest', tu: 'months', siP: 8000, siRate: 9, siT: 18 }); near('textVsTool', money(b.big), 1080, 0.005, 'tool 18 months'); has(C, '$1,080.00', '18 month text');
    const d = await go({ find: 'interest', tu: 'd365', siP: 10000, siRate: 7, siT: 1 }); near('textVsTool', money(d.big), 10000 * 0.07 / 365, 0.005, 'tool one day'); has(C, $$(10000 * 0.07 / 365), 'one day text');
    const d90 = await go({ find: 'interest', tu: 'd365', siP: 3000, siRate: 10, siT: 90 }); near('textVsTool', money(d90.big), 3000 * 0.1 * 90 / 365, 0.005, 'tool 90 days 365'); has(C, $$(3000 * 0.1 * 90 / 365), '90 days 365 text');
    const d9b = await go({ find: 'interest', tu: 'd360', siP: 3000, siRate: 10, siT: 90 }); near('textVsTool', money(d9b.big), 75, 0.005, 'tool 90 days 360'); has(C, '$75.00', '90 days 360 text');
    const m = await go({ find: 'interest', ru: 'month', tu: 'months', siP: 2000, siRate: 1.5, siT: 4 }); near('textVsTool', money(m.big), 120, 0.005, 'tool monthly rate'); has(C, '$120.00', 'monthly rate text');
    const p = await go({ find: 'principal', siAmt: 10000, siRate: 5, siT: 4 }); near('textVsTool', money(p.big), 10000 / 1.2, 0.005, 'tool principal'); has(C, $$(10000 / 1.2), 'principal text');
    const r = await go({ find: 'rate', know: 'interest', siP: 4000, siAmt: 900, siT: 3 }); near('textVsTool', parseFloat(r.big), 7.5, 0.0051, 'tool rate'); has(C, '7.50% a year', 'rate text');
    const t = await go({ find: 'time', know: 'interest', siP: 4000, siAmt: 1000, siRate: 5 }); ok('textVsTool', t.big === '5 years', 'tool time 5 years: ' + t.big); has(C, 'takes 5 years', 'time text');
    const v = await go({ siP: 10000, siRate: 5, siT: 10 }); near('textVsTool', money(v.big), 15000, 0.005, 'tool 10y simple'); near('textVsTool', money(v.key.replace(/^[^$]*/, '')), 10000 * Math.pow(1.05, 10) - 15000, 0.005, 'tool gap'); has(C, '$15,000.00', 'simple 10y text'); has(C, $$(10000 * Math.pow(1.05, 10)), 'compound 10y text');
    const h = await go({ siP: 10000, siRate: 5, siT: 0.5 }); near('textVsTool', money(h.big), 10250, 0.005, 'tool half year'); has(C, '$10,250.00', 'half year simple'); has(C, $$(10000 * Math.pow(1.05, 0.5)), 'half year compound');
    const bs = await go({ find: 'interest', siP: 10000, siRate: 7, siD1: '2026-01-01', siD2: '2026-07-01' });
    const exp = [[181, 10000 * 0.07 * 181 / 365], [181, 10000 * 0.07 * 181 / 360], [180, 350]];
    exp.forEach((q, k) => { near('textVsTool', parseFloat(bs.bas[k + 1][1]), q[0], 0, 'basis days ' + k); near('textVsTool', money(bs.bas[k + 1][2]), q[1], 0.005, 'basis interest ' + k); has(C, $$(q[1]), 'basis text ' + k); });
    const s = await go({ siP: 10000, siRate: 8, siD1: '2026-01-01', siD2: '2026-07-01', pays: [['2026-04-01', 3000]] });
    const i1 = 10000 * 0.08 * 90 / 365, p1 = 10000 - (3000 - i1), i2 = p1 * 0.08 * 91 / 365;
    near('textVsTool', money(s.big), p1 + i2, 0.005, 'tool owed after payment'); has(C, $$(i1), 'interest before payment'); has(C, $$(3000 - i1), 'principal part'); has(C, $$(p1), 'principal after'); has(C, $$(p1 + i2), 'owed text'); has(C, $$(i1 + i2), 'total interest with payment'); has(C, $$(10000 * 0.08 * 181 / 365), 'interest with no payment');
  }

  /* ======== 2. extremes ======== */
  { const z = await go({ siP: 1000, siRate: 0, siT: 5 }); near('extremes', money(z.big), 1000, 0.005, 'zero rate'); ok('extremes', /same amount/.test(z.key), 'zero rate gap text ' + z.key);
    const one = await go({ find: 'interest', tu: 'd365', siP: 1000000, siRate: 5, siT: 1 }); near('extremes', money(one.big), 1000000 * 0.05 / 365, 0.005, 'one day');
    const long = await go({ siP: 100, siRate: 3, siT: 100 }); near('extremes', money(long.big), 400, 0.005, '100 years'); ok('extremes', long.sch.length <= 38, 'schedule is capped: ' + long.sch.length); near('extremes', money(long.sch[long.sch.length - 1][3]), 400, 0.005, 'last schedule row');
    const tiny = await go({ find: 'interest', siP: 0.01, siRate: 1, siT: 1 }); ok('extremes', tiny.body === '', 'tiny principal still answers ' + tiny.big);
    const huge = await go({ siP: 999999999999, siRate: 1000, siT: 100 }); ok('extremes', /trillion/.test(huge.sub) || huge.body === '', 'huge is answered or explained: ' + huge.sub);
    const over = await go({ siP: 1000, siRate: 10, siD1: '2026-01-01', siD2: '2026-07-01', pays: [['2026-02-01', 5000]] }); near('extremes', money(over.big), 0, 0.005, 'overpaid owes nothing'); near('extremes', money(cell(over.num, 'Paid more than owed')), 5000 - 1000 - 1000 * 0.1 * 31 / 365, 0.005, 'overpayment amount');
    const same = await go({ siP: 1000, siRate: 10, siD1: '2026-01-01', siD2: '2026-07-01', pays: [['2026-01-01', 400]] }); near('extremes', money(same.big), 600 + 600 * 0.1 * 181 / 365, 0.005, 'payment on the first day');
    const me = await go({ find: 'interest', siP: 3600, siRate: 10, basis: 'b360', siD1: '2026-01-31', siD2: '2026-03-31' }); near('extremes', money(me.big), 3600 * 0.1 * 60 / 360, 0.005, '30/360 month ends = 60 days');
    const leap = await go({ find: 'interest', siP: 36500, siRate: 10, siD1: '2028-01-01', siD2: '2029-01-01' }); near('extremes', money(leap.big), 36500 * 0.1 * 366 / 365, 0.005, 'leap year counts 366 days');
    const td = await go({ find: 'time', know: 'interest', siP: 36500, siAmt: 100, siRate: 10, siD1: '2026-01-01' }); ok('extremes', /11 January 2026/.test(td.sub), 'time gives the end date: ' + td.sub);
    const never = await go({ find: 'time', siP: 100, siAmt: 100, siRate: 5 }); ok('extremes', never.body === 'none' && /no interest/.test(never.sub), 'nothing to earn is explained: ' + never.sub);
    const only = await go({ siP: 1000 }); ok('extremes', only.body === 'none' && only.big === '—', 'only the principal shows no result');
    const t0 = Date.now(); await go({ tu: 'd365', siP: 5000, siRate: 5, siT: 36500 }); ok('extremes', Date.now() - t0 < 4000, '36,500 days answers within 4 s');
  }

  /* ======== 3. visual ======== */
  { const a = await go({ siP: 10000, siRate: 12, siT: 10, siBR: 8 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#siChart svg");var r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});var y=function(c){var p=sv.querySelector("."+c).getAttribute("points").split(" ");return [parseFloat(p[0].split(",")[1]),parseFloat(p[p.length-1].split(",")[1]),parseFloat(p[Math.floor(p.length/2)].split(",")[1]),p.length]};return {min:min,w:r.width,s:y("si-simple"),c:y("si-comp")}})())'));
    ok('visual', cv.min >= 11, 'chart text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.w > 200, 'chart width ' + cv.w);
    ok('visual', Math.abs(cv.s[2] - (cv.s[0] + cv.s[1]) / 2) <= 0.11, 'simple line is straight'); ok('visual', cv.c[2] > (cv.c[0] + cv.c[1]) / 2 + 1, 'compound line bends'); ok('visual', cv.c[1] < cv.s[1], 'compound ends higher');
    const base = cv.s[0] , rs = cv.s[1];
    const top = 10000 * Math.pow(1.12, 10), ph = 240 - 14 - 34, Y = (v) => 14 + ph - v / top * ph; near('visual', base, Y(10000), 0.11, 'start height'); near('visual', rs, Y(22000), 0.11, 'simple end height'); near('visual', cv.c[1], Y(top), 0.11, 'compound end height');
    const bars = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#siStrip .si-row i"),function(i){return parseFloat(i.style.width)}))'));
    [1200 / 365, 1200 / 365 * 7, 100, 1200].forEach((v, k) => near('visual', bars[k], v / 1200 * 100, 0.002, 'strip bar ' + k));
    const share = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#siBar i"),function(i){return i.getBoundingClientRect().width/i.parentNode.getBoundingClientRect().width*100}))')); near('visual', share[0], 10000 / 22000 * 100, 0.6, 'principal share'); near('visual', share[1], 12000 / 22000 * 100, 0.6, 'interest share');
    near('visual', money(a.mval), money(a.big), 0.005, 'sticky bar equals headline');
    ok('visual', a.cmp.length === 5, 'compare table rows ' + a.cmp.length);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#siBody td,#siBody th,#siBody small"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#siNumT tr"),function(r){return Math.round(r.children[1].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column aligned');
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const s = await go({ siP: 10000, siRate: 8, siD1: '2026-01-01', siD2: '2026-07-01', pays: [['2026-03-01', 3000], ['2026-05-01', 2000]] });
    const pl = await ctx.eval('document.querySelector("#siChart .si-owed").getAttribute("points").split(" ").length'); ok('visual', pl === 6, 'owed line has two steps: ' + pl);
    ok('visual', s.stm.length === 5, 'statement has header, start, two payments and end: ' + s.stm.length);
    const broke = await ctx.eval('[].some.call(document.querySelectorAll("#siStmtT th"),function(t){return t.getBoundingClientRect().height>44})'); ok('visual', !broke, 'statement headings are not broken apart');
    const cp = await ctx.eval('document.getElementById("siCopyTxt").textContent'); ok('visual', /calcthis\.co\/simple-interest-calculator/.test(cp) && /\$10,000\.00/.test(cp), 'copy text carries the numbers');
  }
  return { fails, cats, runs };
};
