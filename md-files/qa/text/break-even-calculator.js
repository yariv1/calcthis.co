/* FINAL GATE script for break-even-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page text re-derived by DRIVING THE TOOL and compared with arithmetic typed here.
   extremes:   huge and tiny figures, zero cases, rows limit, row removal, extreme mixes.
   visual:     chart marks re-measured from the DOM against the numbers, table layout and text size. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};return {big:g("beBig"),sub:g("beSub"),tip:g("beTip"),hint:g("beHint"),mval:g("beMVal"),num:rows("beNumT"),stmt:rows("beStmtT"),mix:rows("beMixT"),vol:rows("beVolT"),steps:g("beSteps"),slide:g("beSlideOut"),body:document.getElementById("beBody").style.display,copy:g("beCopyTxt")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const go = async (o) => {
    const js = ['__qa.click("beClear")', '(function(){var a=document.getElementById("beAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', set('beCur', 'USD'), set('beFind', o.find || 'units'), '__qa.seg("beHow","' + (o.how || 'price') + '")'];
    Object.keys(o).forEach((k) => { if (/^[A-Z]/.test(k)) js.push(set('be' + k, o[k])); });
    (o.pr || []).forEach((q, n) => js.push('__qa.click("beAddProd")', set('bepr' + (n + 1) + 'p', q[0]), set('bepr' + (n + 1) + 'v', q[1]), set('bepr' + (n + 1) + 'w', q[2])));
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const row = (o, re) => { const r = o.num.find((q) => re.test(q[0])); return r ? num(r[1]) : NaN; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  { const a = await go({ Fixed: 8000, Price: 5, Var: 1.8 }); near('textVsTool', num(a.big), 2500, 0, 'lead units'); near('textVsTool', num(a.sub), 12500, 0.001, 'lead sales'); has(H, '2,500 cups', 'lead'); has(H, '$12,500', 'lead'); has(C, '2,500 units', 'faq units'); has(C, '$12,500 in sales', 'faq sales'); near('textVsTool', row(a, /^Contribution margin ratio/), 64, 0.001, 'ratio'); has(C, '64% ratio', 'faq ratio'); has(C, '$3.20', 'faq cm');
    const b = await go({ Fixed: 8000, Price: 5, Var: 1.8, Units: 3500 }); near('textVsTool', row(b, /^Profit at your sales/), 3200, 0.001, 'profit'); near('textVsTool', row(b, /share of sales/), 28.57, 0.001, 'safety share'); near('textVsTool', row(b, /^Safety margin, units/), 1000, 0.001, 'safety units'); has(C, '28.57%', 'faq safety'); has(C, '1,000 cups', 'faq safety cups');
    [['Sales', 12500, 17500], ['Cost of the cups', 4500, 6300], ['Fixed costs', 8000, 8000], ['Profit', 0, 3200]].forEach((r, i) => { has(C, r[0] + ' ' + money(r[1]) + ' ' + money(r[2]), 'example table ' + r[0]); const k = [0, 1, 3, 4][i]; near('textVsTool', num(b.stmt[k][1]), r[1], 0.001, 'tool statement ' + r[0]); near('textVsTool', num(b.stmt[k][2]), r[2], 0.001, 'tool statement at sales ' + r[0]); });
    const t = await go({ Fixed: 8000, Price: 5, Var: 1.8, Target: 4000 }); near('textVsTool', row(t, /for your profit/), 3750, 0.001, 'target units'); has(C, '3,750 cups', 'faq target');
    const pr = await go({ find: 'price', Fixed: 8000, Var: 1.8, Units: 2000 }); near('textVsTool', num(pr.big), 5.8, 0.001, 'price'); has(C, '$5.80', 'faq price');
    const st = await go({ Fixed: 8000, Price: 5, Var: 1.8, Units: 3500, Start: 12000 }); near('textVsTool', row(st, /to earn back/), 3.75, 0.001, 'payback'); has(C, '3.75 months', 'faq payback');
    const lev = await go({ Fixed: 10000, Price: 25, Var: 15, Units: 1500 }); near('textVsTool', row(lev, /^Operating leverage/), 3, 0.001, 'leverage 3');
    const mx = await go({ Fixed: 8000, Price: 5, Var: 1.8, Mix: 3, pr: [[4, 1, 1]] }); near('textVsTool', num(mx.big), 2540, 0, 'two products'); has(C, num(mx.big).toLocaleString('en-US') + ' items', 'mix example'); near('textVsTool', row(mx, /^Left from each/), 3.15, 0.001, 'mix average'); has(C, '$3.15', 'mix average text');
    for (const f of [1000, 5000, 10000, 25000, 50000, 100000]) { const vals = []; for (const m of [5, 10, 25]) { const q = await go({ Fixed: f, Price: m + 1, Var: 1 }); near('textVsTool', num(q.big), Math.ceil(f / m), 0, 'units table ' + f + ' ' + m); vals.push(num(q.big).toLocaleString('en-US')); } has(C, money(f) + ' ' + vals.join(' '), 'units table row ' + f); }
    for (const r of [20, 30, 40, 50, 60, 80]) { const vals = []; for (const f of [5000, 20000]) { const q = await go({ how: 'margin', Fixed: f, Var: 100 - r, Margin: r }); near('textVsTool', num(q.sub), f / (r / 100), 0.01, 'margin table ' + r); vals.push(money(f / (r / 100))); } has(C, r + '% ' + vals.join(' '), 'margin table row ' + r); }
  }

  /* ======== 2. extremes ======== */
  { const clean = (o) => !/NaN|undefined|Infinity/.test(JSON.stringify(o));
    const big = await go({ Fixed: 1000000000000, Price: 1000000000000, Var: 0, Units: 1000000000000 }); ok('extremes', big.body !== 'none' && clean(big), 'trillions clean'); near('extremes', num(big.big), 1, 0, 'one unit covers a trillion');
    const tiny = await go({ Fixed: 0.01, Price: 0.02, Var: 0.01 }); near('extremes', num(tiny.big), 1, 0, 'a cent'); ok('extremes', clean(tiny), 'cent clean');
    const thin = await go({ Fixed: 1000000000000, Price: 1.000001, Var: 1 }); ok('extremes', thin.body === 'none' && thin.hint.length > 5, 'more than a trillion units refused: ' + thin.hint);
    const zf = await go({ Fixed: 0, Price: 5, Var: 1 }); ok('extremes', zf.big === '0' && clean(zf), 'no fixed costs: ' + zf.big);
    const zv = await go({ Fixed: 100, Price: 5, Var: 0 }); near('extremes', num(zv.big), 20, 0, 'no unit cost');
    const exact = await go({ Fixed: 0.3, Price: 0.4, Var: 0.3 }); near('extremes', num(exact.big), 3, 0, 'no float dust when exact');
    const eq = await go({ Fixed: 100, Price: 5, Var: 5 }); ok('extremes', eq.body === 'none', 'price equals cost refused');
    const loss = await go({ Fixed: 8000, Price: 5, Var: 1.8, Units: 100 }); ok('extremes', row(loss, /^Loss at your sales/) === 7680 && row(loss, /^Short of break-even/) === 2400, 'loss case');
    await go({ Fixed: 8000, Price: 5, Var: 1.8 }); await ctx.eval('(function(){for(var i=0;i<14;i++){__qa.click("beAddProd");__qa.click("beAddFix");__qa.click("beAddVar")}return 1})()'); ok('extremes', (await ctx.eval('["beProdRows","beFixRows","beVarRows"].map(function(i){return document.getElementById(i).children.length}).join()')) === '8,8,8', 'rows capped at 8');
    await ctx.eval('(function(){[].forEach.call(document.querySelectorAll(".be-row [data-rm]"),function(b){b.click()});return 1})()'); const rm = await read(); ok('extremes', rm.big === '2,500' && (await ctx.eval('document.querySelectorAll(".be-row").length + (document.getElementById("beHint")?0:100)')) === 0, 'all rows removed, hint box kept');
    await go({ Fixed: 8000, Price: 5, Var: 1.8 }); await ctx.eval('(function(){__qa.click("beAddFix");__qa.set("befx1a","abc");return 1})()'); ok('extremes', (await read()).hint.length > 5, 'bad row hint'); await ctx.eval('document.querySelector("#befx1 [data-rm]").click();1'); const gone = await read(); ok('extremes', gone.hint === '' && gone.big === '2,500', 'hint goes with the removed row: ' + gone.hint);
    await ctx.eval('__qa.click("beAddFix");__qa.click("beAddFix");__qa.set("befx1a","100");__qa.set("befx2a","200");document.querySelector("#befx1 [data-rm]").click();__qa.click("beAddFix");1'); ok('extremes', (await ctx.eval('[].map.call(document.querySelectorAll("#beFixRows .be-row"),function(r){return r.id}).sort().join()')) === 'befx1,befx2', 'row ids unique after remove and add');
    const xss = await go({ Fixed: 100, Price: 5, Var: 1, pr: [[9, 1, 1]] }); await ctx.eval('__qa.set("bepr1n","<img src=x>");1'); ok('extremes', (await ctx.eval('document.querySelectorAll("#beMixT img").length')) === 0 && /<img/.test((await read()).mix[1][0]), 'product name shown as text'); ok('extremes', clean(xss), 'mix clean');
    const kill = await go({ Fixed: 100, Price: 5, Var: 1, pr: [[1, 50, 100]] }); ok('extremes', kill.body !== 'none' && (await ctx.eval('document.getElementById("beMixWrap").style.display')) === 'none' && kill.big === '25' && /mix/.test(kill.hint), 'loss-making mix left out: ' + kill.hint);
  }

  /* ======== 3. visual ======== */
  { const s = await go({ Fixed: 8000, Price: 5, Var: 1.8, Units: 3500, pr: [[4, 1, 1]] });
    const s2 = await go({ Fixed: 8000, Price: 5, Var: 1.8, Units: 3500 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#beChart svg"),r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99,out=0,tx=[];[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size"))*sc;if(f<min)min=f;var b=t.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)out++;tx.push(t.textContent)});var pts=function(c){return sv.querySelector("."+c).getAttribute("points").split(" ").map(function(p){return p.split(",").map(Number)})};var a=function(c,n){return +sv.querySelector(c).getAttribute(n)};return {min:min,out:out,w:r.width,tx:tx,sales:pts("be-sales"),cost:pts("be-cost"),fix:pts("be-fix"),dx:a(".be-dot","cx"),dy:a(".be-dot","cy"),exp:a(".be-exp","x1"),s1:a(".be-safe","x1"),s2:a(".be-safe","x2"),mark:a("#beMark","x1"),loss:pts("be-loss"),gain:pts("be-gain")}})())'));
    ok('visual', cv.min >= 11 && cv.out === 0 && cv.w > 200, 'chart text ' + cv.min + ' outside ' + cv.out + ' width ' + cv.w);
    const x0 = cv.sales[0][0], x1 = cv.sales[1][0], y0 = cv.sales[0][1], xmax = num(cv.tx[5].replace('K', '')) * (/K/.test(cv.tx[5]) ? 1000 : 1), U = (x) => (x - x0) / (x1 - x0) * xmax;
    ok('visual', xmax === 5000, 'round axis end ' + cv.tx.join('|'));
    near('visual', U(cv.dx), 2500, 8, 'crossing at break-even'); near('visual', U(cv.exp), 3500, 8, 'expected sales line'); near('visual', U(cv.s1), 2500, 8, 'safety bar start'); near('visual', U(cv.s2), 3500, 8, 'safety bar end'); near('visual', U(cv.mark), 3500, 8, 'slider mark');
    near('visual', (y0 - cv.fix[0][1]) / (y0 - cv.sales[1][1]), 8000 / (5 * xmax), 0.01, 'fixed cost line height'); near('visual', cv.cost[0][1], cv.fix[0][1], 0.2, 'cost line starts at fixed cost');
    near('visual', (cv.dy - cv.sales[1][1]) / (y0 - cv.sales[1][1]), 1 - 2500 / xmax, 0.01, 'crossing height');
    ok('visual', cv.loss[1][0] === cv.gain[0][0] && Math.abs(cv.loss[1][0] - cv.dx) < 0.2, 'loss and profit areas meet at the dot');
    await ctx.eval('(function(){var e=document.getElementById("beSlide");e.value=200;e.dispatchEvent(new Event("input",{bubbles:true}));return 1})()'); const sl = await read(); ok('visual', /^At 1,000 units: sales \$5,000, costs \$9,800, loss \$4,800\./.test(sl.slide), 'slider reading ' + sl.slide);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#beBody td,#beBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'table text ' + fs);
    const bad = await ctx.eval('[].filter.call(document.querySelectorAll("#beBody .dtable td:nth-child(n+2)"),function(td){var r=document.createRange();r.selectNodeContents(td);return td.offsetParent&&r.getClientRects().length>1&&td.textContent.length<14}).map(function(td){return td.textContent}).join("|")'); ok('visual', bad === '', 'figures broken over two lines: ' + bad);
    const col = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#beNumT tbody tr"),function(r){return Math.round(r.children[1].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, col) - Math.min.apply(null, col) <= 1, 'number column aligned');
    const dup = await ctx.eval('(function(){var s={},d=[];[].forEach.call(document.querySelectorAll("[id]"),function(e){if(s[e.id])d.push(e.id);s[e.id]=1});return d.join()})()'); ok('visual', dup === '', 'duplicate ids with a result on screen: ' + dup);
    const huge = await go({ Fixed: 1000000000000, Price: 1000000000000, Var: 0.5, Units: 1000000000000 }); const out = await ctx.eval('(function(){var sv=document.querySelector("#beChart svg"),r=sv.getBoundingClientRect();return [].filter.call(sv.querySelectorAll("text"),function(t){var b=t.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1}).map(function(t){return t.textContent}).join("|")})()'); ok('visual', out === '', 'huge axis labels clipped: ' + out);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll ' + wd);
    ok('visual', huge.mval === huge.big, 'sticky bar equals headline'); ok('visual', /calcthis\.co\/break-even-calculator/.test(s2.copy), 'copy text'); ok('visual', /each product rounded up/.test(s.steps) || s.mix.length === 0, 'mix rounding said');
  }
  return { fails, cats, runs };
};
