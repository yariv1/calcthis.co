/* FINAL GATE script for property-tax-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page text re-derived by DRIVING THE TOOL and compared with arithmetic typed here or the Census file.
   extremes:   huge and tiny figures, zero cases, capped Census medians, every county, other currencies.
   visual:     bars and strip marks re-measured from the DOM against the numbers, table layout and text size. */
module.exports = async function (ctx) {
  const fs0 = require('fs'), path = require('path');
  const w = {}; new Function('window', fs0.readFileSync(path.join(__dirname, '../../../assets/data/property-tax.js'), 'utf8'))(w);
  const D = w.CT_PROPTAX, typ = (t, v) => Math.min(t, 10000) / v;
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("ptBig"),sub:g("ptSub"),tip:g("ptTip"),hint:g("ptHint"),body:document.getElementById("ptBody").style.display,mval:g("ptMVal"),num:rows("ptNumT"),cmp:rows("ptCmpT"),cmpKey:g("ptCmpKey"),years:rows("ptYearT"),stripKey:g("ptStripKey"),flow:[].map.call(document.querySelectorAll("#ptFlow .pt-row"),function(r){return r.textContent}),copy:g("ptCopyTxt"),steps:g("ptSteps")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const choose = (base, name) => '(function(){__qa.set("' + base + 'In",' + JSON.stringify(name) + ');var b=[].filter.call(document.querySelectorAll("#' + base + 'List .st-ta-opt"),function(e){return e.textContent===' + JSON.stringify(name) + '});if(b.length)b[0].click();return 1})()';
  const go = async (o) => {
    const a = ['__qa.click("ptClear")', '(function(){var b=document.getElementById("ptAdvBtn");if(!/Go simple/.test(b.textContent))b.click()})()', set('ptCur', o.cur || 'USD'), '__qa.seg("ptMode","' + (o.mode || 'est') + '")', '__qa.seg("ptUnit","' + (o.unit || 'pct') + '")'];
    if (o.state) a.push(choose('ptState', D.states[o.state][0]));
    if (o.county) a.push(choose('ptCounty', o.county));
    Object.keys(o).forEach((k) => { if (/^[A-Z]/.test(k)) a.push(set('pt' + k, o[k])); });
    await ctx.eval(a.join(';') + ';1'); runs++; return read();
  };
  const row = (o, re) => { const r = o.num.find((q) => re.test(q[0])); return r ? num(r[1]) : NaN; };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  {
    const us = D.us[0] / D.us[1], l = await go({ Value: 350000, Rate: +(us * 100).toFixed(6) });
    has(H, (us * 100).toFixed(2) + '%', 'lead rate'); has(H, money(us * 350000), 'lead tax'); near('textVsTool', num(l.big), us * 350000, 0.51, 'lead tool');
    const e = await go({ Value: 350000, Ratio: 80, Home: 25000, unit: 'mills', Rate: 20 });
    [['Market value', '$350,000'], ['Assessed at 80%', '$280,000'], ['Less exemption', '$25,000'], ['Taxable value', '$255,000'], ['Tax at 20 mills', '$5,100'], ['A month', '$425']].forEach((r) => has(C, r[0] + ' ' + r[1], 'example table ' + r[0]));
    near('textVsTool', num(e.big), 5100, 0, 'example tax'); near('textVsTool', row(e, /^A month/), 425, 0, 'example month'); near('textVsTool', row(e, /^Assessed/), 280000, 0, 'example assessed'); near('textVsTool', row(e, /^Taxable/), 255000, 0, 'example taxable'); near('textVsTool', row(e, /share/i), 1.46, 0.001, 'example share'); has(C, '1.46%', 'example share text');
    has(C, 'the tax is $5,100 a year', 'faq tax'); has(C, '$5,100 bill is $425 a month', 'faq month');
    const m = await go({ Value: 100000, unit: 'mills', Rate: 20 }); near('textVsTool', num(m.big), 2000, 0, 'faq 20 mills is 2%');
    const h = await go({ mode: 'chk', state: 'TX', county: 'Harris County', Value: 276600, Paid: 4489 });
    has(C, '$4,489 on a $276,600 home, a rate of 1.62%', 'harris text'); near('textVsTool', num(h.big), 1.62, 0.001, 'harris tool');
    const h2 = await go({ state: 'TX', county: 'Harris County', Value: 400000 }); has(C, '$400,000 home would pay $6,492 a year', 'harris 400k text'); near('textVsTool', num(h2.big), 6492, 0.51, 'harris 400k tool');
    for (const v of [150000, 250000, 350000, 500000, 750000, 1000000]) { const vals = []; for (const r of [0.5, 1, 2]) { const q = await go({ Value: v, Rate: r }); near('textVsTool', num(q.big), v * r / 100, 0.001, 'value table ' + v + ' ' + r); vals.push(money(num(q.big))); } has(C, money(v) + ' ' + vals.join(' '), 'value table row ' + v); }
    const table = JSON.parse(await ctx.eval('JSON.stringify([].map.call([].slice.call(document.querySelectorAll(".content table.dtable")).pop().querySelectorAll("tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})}))'));
    ok('textVsTool', table.length === 51, 'state table rows ' + table.length);
    let prev = 9;
    table.forEach((r) => { const code = Object.keys(D.states).find((c) => D.states[c][0] === r[0]), s = D.states[code]; ok('textVsTool', !!s && num(r[1]) === +(typ(s[1], s[2]) * 100).toFixed(2) && num(r[2]) === s[1] && num(r[1]) <= prev, 'state table ' + r.join(' ')); if (s) prev = num(r[1]); });
    for (const r of [table[0], table[6], table[25], table[50]]) { const code = Object.keys(D.states).find((c) => D.states[c][0] === r[0]); const q = await go({ state: code, Value: D.states[code][2] }); near('textVsTool', num(q.big), num(r[2]), 0.51, 'state table through the tool ' + r[0]); }
    has(C, 'New Jersey is highest at ' + table[0][1], 'faq highest'); has(C, table[50][0] + ' is lowest at ' + table[50][1], 'faq lowest'); has(C, (us * 100).toFixed(2) + '% and ' + money(D.us[0]), 'table note');
  }

  /* ======== 2. extremes ======== */
  {
    const clean = (o) => !/NaN|undefined|Infinity/.test(JSON.stringify(o));
    const big = await go({ Value: 10000000000, Rate: 20, Rise: 20, Years: 40, Ins: 10000000000 }); ok('extremes', big.body !== 'none' && clean(big), 'ten billion clean'); near('extremes', num(big.big), 2000000000, 0, 'twenty percent of ten billion');
    const over = await go({ Value: 10000000001, Rate: 1 }); ok('extremes', over.body === 'none' && over.hint.length > 5, 'above the limit refused: ' + over.hint);
    const tiny = await go({ Value: 1, Rate: 0.01 }); ok('extremes', tiny.body !== 'none' && clean(tiny) && tiny.big === '$0', 'one dollar: ' + tiny.big);
    const zr = await go({ Value: 350000, Rate: 0 }); ok('extremes', zr.big === '$0' && clean(zr), 'zero rate: ' + zr.big);
    const ex = await go({ Value: 100000, Rate: 1, Home: 500000 }); ok('extremes', ex.big === '$0' && clean(ex), 'exemption above value: ' + ex.big);
    const cr = await go({ Value: 100000, Rate: 1, Credit: 5000 }); ok('extremes', cr.big === '$0', 'credit above tax: ' + cr.big);
    const fall = await go({ Value: 350000, Rate: 1, Rise: -20, Cap: 0, Years: 40 }); ok('extremes', fall.years.length === 41 && clean(fall) && num(fall.years[39][3]) < 2, 'falling value under a cap: ' + (fall.years[39] || []).join(' '));
    const top = await go({ state: 'NJ', county: 'Bergen County', Value: 1000000 });
    ok('extremes', /minimum/.test(top.tip), 'capped county says minimum: ' + top.tip); ok('extremes', /^at least /.test(top.cmp[1][1]) && /^at least /.test(top.cmp[1][2]), 'capped county amounts: ' + top.cmp[1].join(' '));
    const topc = await go({ mode: 'chk', state: 'NJ', county: 'Bergen County', Value: 1000000, Paid: 30000 }); ok('extremes', /up to \$/.test(topc.tip) && / more /.test(topc.tip), 'capped county, paying more: ' + topc.tip);
    const topl = await go({ mode: 'chk', state: 'NJ', county: 'Bergen County', Value: 1000000, Paid: 5000 }); ok('extremes', /at least \$/.test(topl.tip) && / less /.test(topl.tip), 'capped county, paying less: ' + topl.tip);
    const jpy = await go({ cur: 'JPY', state: 'TX', county: 'Harris County', Value: 400000 }); ok('extremes', /\$276,600 home, \$4,489 of tax \(Census figures, in US dollars\)/.test(jpy.cmpKey), 'census facts stay in dollars: ' + jpy.cmpKey); ok('extremes', /¥/.test(jpy.big) && !/\$/.test(jpy.big), 'yen result ' + jpy.big);
    const sweep = await ctx.eval('(function(){var D=window.CT_PROPTAX,E=window.CalcThis.ptEngine,bad=[];D.counties.forEach(function(c){var t=E.typical(c[2],c[3]);if(!(t.rate>0&&t.rate<0.1)||t.floor!==(c[2]>10000))bad.push(c[0]+" "+c[1])});return D.counties.length+"|"+bad.slice(0,5).join()})()'); ok('extremes', sweep === D.counties.length + '|', 'every county rate sane: ' + sweep);
    for (const c of [D.counties.find((q) => q[1] === 'NM' && /Ana/.test(q[0])), D.counties.find((q) => q[1] === 'LA'), D.counties.find((q) => q[1] === 'AK'), D.counties[D.counties.length - 1]]) { const q = await go({ state: c[1], county: c[0], Value: 250000 }); near('extremes', num(q.big), typ(c[2], c[3]) * 250000, 0.51, 'county ' + c[0]); }
    await go({ Value: 350000, Rate: 1 }); await ctx.eval('__qa.set("ptStateIn","<img src=x>");1'); ok('extremes', (await ctx.eval('document.querySelectorAll("#ptStateList img").length')) === 0, 'typed markup stays text');
  }

  /* ======== 3. visual ======== */
  {
    const s = await go({ state: 'TX', county: 'Harris County', Value: 400000, Rate: 2, Ratio: 80, Home: 100000, Rise: 3 });
    const g = JSON.parse(await ctx.eval('JSON.stringify((function(){var bars=[].map.call(document.querySelectorAll("#ptFlow .pt-row"),function(r){var u=r.querySelector("u"),t=u.parentNode;return [r.getAttribute("data-k"),u.getBoundingClientRect().width/t.getBoundingClientRect().width]});var sv=document.querySelector("#ptStrip svg"),b=sv.getBoundingClientRect(),sc=b.width/sv.viewBox.baseVal.width,min=99,out=0;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size")||getComputedStyle(t).fontSize)*sc,r=t.getBoundingClientRect();min=Math.min(min,f);if(r.left<b.left-1||r.right>b.right+1)out++});var cx=function(sel){var e=sv.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect();return r.left+r.width/2-b.left};var labels=[].map.call(sv.querySelectorAll("text"),function(t){var r=t.getBoundingClientRect();return [t.textContent,r.left+r.width/2-b.left,r.left-b.left,r.right-b.left]});return {bars:bars,min:min,out:out,w:b.width,you:cx(".pt-you"),us:cx(".pt-us"),place:cx(".pt-place"),labels:labels,ticks:[].map.call(sv.querySelectorAll(".pt-tick"),function(e){var r=e.getBoundingClientRect();return r.left+r.width/2-b.left})}})())'));
    const share = 4400 / 400000, us = D.us[0] / D.us[1], harris = 4489 / 276600;
    near('textVsTool', num(s.big), 4400, 0, 'visual case tax');
    ok('visual', g.bars.map((b) => b[0]).join() === 'home,assessed,taxable,tax', 'four bars ' + g.bars.map((b) => b[0]));
    [1, 0.8, 0.55, share].forEach((v, i) => near('visual', g.bars[i][1], v, 0.012, 'bar ' + i));
    ok('visual', g.min >= 11 && g.out === 0 && g.w > 200, 'strip text ' + g.min + ' outside ' + g.out + ' width ' + g.w);
    const zero = g.labels.find((l) => l[0] === '0%'), end = g.labels.filter((l) => /%$/.test(l[0])).pop(), max = num(end[0]) / 100;
    /* scale from the two plain marks: where the US line and the county line sit */
    const x0 = g.us - (g.place - g.us) / (harris - us) * us, per = (g.place - g.us) / (harris - us);
    near('visual', x0 + per * share, g.you, 2, 'your marker sits at your rate');
    ok('visual', !!zero && Math.abs(zero[2] - x0) < 14, 'axis starts at zero');
    near('visual', x0 + per * max, end[3], 14, 'axis end label at the end of the scale');
    const tx = D.counties.filter((c) => c[1] === 'TX').map((c) => typ(c[2], c[3])).sort((a, b) => a - b), seen = g.ticks.slice().sort((a, b) => a - b);
    ok('visual', seen.length === tx.length && seen.every((x, i) => Math.abs(x - (x0 + per * tx[i])) < 2.5), 'every Texas county tick at its rate ' + seen.length);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#ptBody td,#ptBody th"),function(e){return parseFloat(getComputedStyle(e).fontSize)}))'); ok('visual', fs >= 13, 'table text ' + fs);
    const bad = await ctx.eval('[].filter.call(document.querySelectorAll("#ptBody .dtable td:nth-child(n+2)"),function(td){var r=document.createRange();r.selectNodeContents(td);return td.offsetParent&&r.getClientRects().length>1&&td.textContent.length<14}).map(function(td){return td.textContent}).join()'); ok('visual', bad === '', 'broken numbers ' + bad);
    const col = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#ptNumT tbody tr"),function(r){return Math.round(r.children[1].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, col) - Math.min.apply(null, col) <= 1, 'number column aligned');
    const dup = await ctx.eval('(function(){var s={},d=[];[].forEach.call(document.querySelectorAll("[id]"),function(e){if(s[e.id])d.push(e.id);s[e.id]=1});return d.join()})()'); ok('visual', dup === '', 'duplicate ids with a result on screen: ' + dup);
    await go({ cur: 'ZWL', state: 'NJ', county: 'Bergen County', Value: 10000000000, Rate: 2, Ratio: 80, Seller: 10000000000, Rise: 3 });
    const tall = await ctx.eval('[].filter.call(document.querySelectorAll("#ptBody td:first-child"),function(c){return c.offsetParent&&c.offsetHeight>80}).map(function(c){return c.textContent}).join()'); ok('visual', tall === '', 'labels squeezed into a column: ' + tall);
    const out = await ctx.eval('(function(){var c=document.getElementById("ptBody").parentNode.getBoundingClientRect();return [].filter.call(document.querySelectorAll("#ptBody table,#ptBody p,#ptBig,#ptSub"),function(e){if(!e.offsetParent)return false;var r=e.getBoundingClientRect();return r.right>c.right+1||r.left<c.left-1}).length})()'); ok('visual', out === 0, 'huge values stay in the card ' + out);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll ' + wd);
    const last = await go({ Value: 350000, Rate: 1.1 }); ok('visual', last.mval === last.big, 'sticky bar equals headline'); ok('visual', /calcthis\.co\/property-tax-calculator/.test(last.copy), 'copy text'); const hid = await ctx.eval('["ptYearWrap","ptSaleWrap","ptSplitWrap"].map(function(i){return document.getElementById(i).style.display}).join()'); ok('visual', last.flow.length === 2 && hid === 'none,none,none', 'nothing extra drawn when nothing extra typed');
  }
  return { fails, cats, runs };
};
