/* FINAL GATE script for rmd-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content is re-derived by DRIVING THE TOOL and compared with an independent calculation typed here (period tables typed from IRS Publication 590-B).
   extremes:   first-year edges for every birth-year rule, ages 72 to 120, the joint table corners, tiny and huge balances, gift limit, shortfall, running out of money.
   visual:     charts, ribbon, bars, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x), $0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const U = [27.4, 26.5, 25.5, 24.6, 23.7, 22.9, 22.0, 21.1, 20.2, 19.4, 18.5, 17.7, 16.8, 16.0, 15.2, 14.4, 13.7, 12.9, 12.2, 11.5, 10.8, 10.1, 9.5, 8.9, 8.4, 7.8, 7.3, 6.8, 6.4, 6.0, 5.6, 5.2, 4.9, 4.6, 4.3, 4.1, 3.9, 3.7, 3.5, 3.4, 3.3, 3.1, 3.0, 2.9, 2.8, 2.7, 2.5, 2.3, 2.0];
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg(' + JSON.stringify(id) + ',' + JSON.stringify(v) + ')';
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("rmBig"),sub:g("rmSub"),tip:g("rmTip"),hint:g("rmHint"),mval:g("rmMVal"),mlab:g("rmMLab"),body:document.getElementById("rmBody").style.display!=="none",sch:rows("rmSchT"),tax:rows("rmTaxT"),del:rows("rmDelT"),pen:rows("rmPenT"),acct:rows("rmAcctT"),delKey:g("rmDelKey"),taxKey:g("rmTaxKey"),penKey:g("rmPenKey"),copy:g("rmCopyTxt"),how:g("rmHow"),page:(document.querySelector(".content")||document.body).innerText.replace(/\\s+/g," ")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("rmClear")', '(function(){var a=document.getElementById("rmAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    Object.keys(o).forEach((k) => { if (k === 'sp') js.push(seg('rmSp', o.sp)); else if (k === 'kind') js.push(seg('rmKind', o.kind)); else js.push(set(k, o[k])); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const base = { rmBorn: '1953', rmYear: '2026', rmBal: '500000' };

  /* ======== 1. textVsTool ======== */
  {
    const a = await go(base), txt = a.page;
    ok('textVsTool', a.big === $$(500000 / 26.5), 'example RMD ' + a.big);
    ok('textVsTool', txt.indexOf('the period is 26.5, so the RMD is ' + $$(500000 / 26.5)) >= 0, 'lead sentence in the formula section');
    [73, 75, 80, 85, 90, 95, 100].forEach((age) => {
      const d = U[age - 72], rm = 500000 / d;
      ok('textVsTool', txt.indexOf(age + ' ' + d.toFixed(1) + ' ' + $$(rm)) >= 0, 'worked example row age ' + age + ' ' + d.toFixed(1) + ' ' + $$(rm));
    });
    ok('textVsTool', txt.indexOf('is ' + (100 / 26.5).toFixed(2) + '% of the balance at 73 and ' + (100 / 6.4).toFixed(2) + '% at 100') >= 0, 'share of balance sentence');
    /* the same ages, driven through the tool */
    for (const age of [73, 80, 90, 100]) { const r = await go({ rmBorn: '1950', rmYear: String(1950 + age), rmBal: '500000' }); near('textVsTool', money(r.big), 500000 / U[age - 72], 0.006, 'tool at age ' + age); }
    /* joint example with spouse born 1968 */
    const j = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', sp: 'yes', rmSpBorn: '1968' }), jd = +(500000 / money(j.big)).toFixed(1);
    ok('textVsTool', txt.indexOf('from ' + $$(500000 / 26.5) + ' to ' + j.big + ' (period ' + jd.toFixed(1) + ')') >= 0, 'joint sentence ' + j.big + ' period ' + jd);
    /* delay example */
    const d = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmRet: '5', rmInc: '40000', rmFs: 'single' });
    const a1 = d.del[0], a2 = d.del[1];
    ok('textVsTool', txt.indexOf('means ' + a1[1] + ' in 2026 and ' + a2[1] + ' in 2027') >= 0, 'delay A numbers ' + JSON.stringify([a1, a2]));
    ok('textVsTool', txt.indexOf('nothing in 2026 and ' + a2[2] + ' in 2027') >= 0, 'delay B number ' + a2[2]);
    const waiting = d.del[d.del.length - 1][2];
    ok('textVsTool', txt.indexOf('adds ' + waiting + ' of federal tax') >= 0, 'waiting cost ' + waiting);
    ok('textVsTool', /at 5% growth the second year then counts \$\d/.test(txt) && txt.indexOf(a2[2]) >= 0, 'FAQ second-year income');
    /* qcd example */
    const q = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmInc: '40000', rmFs: 'single', rmQcd: '10000' });
    const taxable = q.tax.find((r) => r[0] === 'Taxable part of the RMD')[1], f1 = q.tax.find((r) => r[0] === 'Federal tax on it')[1];
    const n = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmInc: '40000', rmFs: 'single' }), f0 = n.tax.find((r) => r[0] === 'Federal tax on it')[1];
    ok('textVsTool', txt.indexOf('leaves ' + taxable + ' taxable and lowers the federal tax by ' + $$(money(f0) - money(f1))) >= 0, 'qcd section ' + taxable + ' ' + $$(money(f0) - money(f1)));
    ok('textVsTool', txt.indexOf('saves ' + $$(money(f0) - money(f1)) + ' of federal tax') >= 0, 'FAQ qcd saving');
    /* penalty example */
    const p = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmTook: String(500000 / 26.5 - 10000) });
    ok('textVsTool', txt.indexOf('A $10,000 shortfall costs $2,500.00 or $1,000.00') >= 0, 'penalty sentence');
    near('textVsTool', money(p.pen.find((r) => r[0].indexOf('Excise tax if never') === 0)[1]), 2500, 0.011, 'tool 25% of a $10,000 shortfall');
    /* start ages table */
    ok('textVsTool', txt.indexOf('1959 73 (proposed) 2032') >= 0, 'start age table 1959');
    const s = await go({ rmBorn: '1959', rmBal: '100000', rmYear: '2032' }); ok('textVsTool', money(s.big) > 0 && /73/.test(s.tip), 'tool 1959 starts in 2032');
    const s2 = await go({ rmBorn: '1960', rmBal: '100000', rmYear: '2034' }); ok('textVsTool', s2.big === 'No RMD yet', 'tool 1960 has none in 2034');
    const s3 = await go({ rmBorn: '1960', rmBal: '100000', rmYear: '2035' }); near('textVsTool', money(s3.big), 100000 / 24.6, 0.006, 'tool 1960 starts in 2035 at 75');
    ok('textVsTool', txt.indexOf('$111,000 for 2026') >= 0, 'limit text');
  }

  /* ======== 2. extremes ======== */
  {
    for (const age of [75, 79, 83, 88, 93, 98, 103, 109, 115, 120]) { const r = await go({ rmBorn: String(2050 - age), rmYear: '2050', rmBal: '1000' }); near('extremes', money(r.big), 1000 / U[Math.min(120, age) - 72], 0.006, 'age ' + age); }
    const b = [[1950, 72], [1951, 73], [1958, 73], [1959, 73], [1960, 75], [1975, 75]];
    for (const c of b) { const r = await go({ rmBorn: String(c[0]), rmYear: String(c[0] + c[1]), rmBal: '100000' }), pre = await go({ rmBorn: String(c[0]), rmYear: String(c[0] + c[1] - 1), rmBal: '100000' }); if (c[0] + c[1] <= 2100 && c[0] + c[1] - 1 >= 2022) { near('extremes', money(r.big), 100000 / U[c[1] - 72], 0.006, 'first year born ' + c[0]); ok('extremes', pre.big === 'No RMD yet' || c[0] <= 1950, 'year before first RMD born ' + c[0] + ' got ' + pre.big); } }
    const a72 = await go({ rmBorn: '1950', rmYear: '2022', rmBal: '1000' }); near('extremes', money(a72.big), 1000 / 27.4, 0.006, 'age 72 born 1950');
    const lo = await go({ rmBorn: '1940', rmYear: '2026', rmBal: '0.01' }); ok('extremes', lo.body && /\$0\.00/.test(lo.big), 'one cent ' + lo.big);
    const hi = await go({ rmBorn: '1940', rmYear: '2026', rmBal: '999999999999' }); near('extremes', money(hi.big), 999999999999 / 15.2, 0.006, 'huge balance');
    const run = await go({ rmBorn: '1940', rmYear: '2026', rmBal: '100000', rmWd: '50000', rmRet: '0' }); ok('extremes', /runs out in 2027/.test(await ctx.eval('document.getElementById("rmChartKey").textContent')), 'runs out note');
    const j = await go({ rmBorn: '1940', rmYear: '2026', rmBal: '100000', sp: 'yes', rmSpBorn: '1990' }); ok('extremes', money(j.big) > 0 && money(j.big) < 100000 / 15.2, 'young spouse lowers RMD ' + j.big);
    const q = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '1000', rmInc: '0', rmQcd: '111000' }); ok('extremes', /\$0\.00/.test(q.tax.find((r) => r[0] === 'Taxable part of the RMD')[1]), 'gift above the RMD leaves nothing taxable');
    const t = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmTook: '999999' }); ok('extremes', /no excise tax is due/.test(t.penKey), 'over-taken says no tax: ' + t.penKey);
    const y = await go({ rmBorn: '1953', rmYear: '2100', rmBal: '500000' }); near('extremes', money(y.big), 500000 / 2.0, 0.006, 'year 2100 age 147 uses 2.0');
    const e = await go({ rmBorn: '1953', rmBal: '500000' }); ok('extremes', e.body && /2027/.test(await ctx.eval('document.getElementById("rmLab").textContent')), 'empty year is this year');
    const mo = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000' }); ok('extremes', mo.mval.length > 0 && mo.mlab === 'Your RMD for 2026', 'sticky bar label');
    const many = await go({ rmBorn: '1953', rmYear: '2026', rmBal: '100000', rmB2: '100000', rmB3: '100000', rmB4: '100000' }); near('extremes', money(many.big), 400000 / 26.5, 0.011, 'four accounts');
  }

  /* ======== 3. visual ======== */
  {
    await go({ rmBorn: '1953', rmYear: '2026', rmBal: '500000', rmRet: '5', rmInc: '40000', rmQcd: '5000', rmTook: '4000', rmB2: '50000' });
    const cv = JSON.parse(await ctx.eval('JSON.stringify({curve:document.querySelector("#rmChart .rm-curve")?document.querySelector("#rmChart .rm-curve").getAttribute("points").split(" ").length:0,bars:document.querySelectorAll("#rmChart2 rect.rm-bar").length,rib:document.querySelectorAll("#rmRibbon circle").length,w:document.querySelector("#rmChart svg")?document.querySelector("#rmChart svg").getBoundingClientRect().width:0,minT:Math.min.apply(null,[].map.call(document.querySelectorAll("#rmChart text,#rmChart2 text,#rmRibbon text"),function(t){return t.getBoundingClientRect().height>0?parseFloat(getComputedStyle(t).fontSize)*t.ownerSVGElement.getBoundingClientRect().width/t.ownerSVGElement.viewBox.baseVal.width:99}))})'));
    ok('visual', cv.curve >= 30, 'balance curve has ' + cv.curve + ' points'); ok('visual', cv.bars >= 30, 'RMD bars ' + cv.bars); ok('visual', cv.rib === 4, 'ribbon dots ' + cv.rib); ok('visual', cv.w > 200, 'chart width ' + cv.w); ok('visual', cv.minT >= 11, 'chart text renders at ' + cv.minT.toFixed(1) + 'px');
    const a = await read();
    near('visual', parseFloat(a.mval.replace(/[^0-9.]/g, '')), parseFloat(a.big.replace(/[^0-9.]/g, '')) / (/K$/.test(a.mval) ? 1e3 : /M$/.test(a.mval) ? 1e6 : 1), 1e6, 'sticky bar shows a value');
    ok('visual', a.mval === a.big || /[KM]$/.test(a.mval) || /^\$[\d,]+$/.test(a.mval), 'sticky bar format ' + a.mval);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#rmBody td,#rmBody th,#rmBody p,#rmBody li"),function(e){return e.offsetParent?parseFloat(getComputedStyle(e).fontSize):99}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#rmSchT tbody tr"),function(r){return Math.round(r.children[3].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'RMD column aligned');
    const cut = await ctx.eval('[].filter.call(document.querySelectorAll("#rmBody td"),function(t){if(!t.offsetParent||t.textContent.indexOf(" ")>=0)return false;var r=document.createRange();r.selectNodeContents(t);return r.getClientRects().length>1}).map(function(t){return t.textContent}).join("|")'); ok('visual', !cut, 'numbers split across lines: ' + cut);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#rmBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).map(function(t){return t.id}).join()'); ok('visual', !over, 'tables wider than their card: ' + over);
    const broke = await ctx.eval('[].filter.call(document.querySelectorAll("#rmAcctT td,#rmTaxT td,#rmDelT td,#rmPenT td"),function(t){return t.getBoundingClientRect().height>72}).map(function(t){return t.textContent}).join("|")'); ok('visual', !broke, 'cells broken into many lines: ' + broke);
    const bar0 = await ctx.eval('document.querySelector("#rmChart2 rect.rm-bar").getAttribute("fill")'); ok('visual', bar0 === '#B5761F', 'first RMD year bar is highlighted');
    ok('visual', a.copy.length > 40 && a.copy.indexOf('RMD for 2026') === 0, 'copy text carries the result: ' + a.copy.slice(0, 40));
    ok('visual', a.acct.length >= 3, 'account table rows ' + a.acct.length);
  }
  return { fails, cats, runs };
};
