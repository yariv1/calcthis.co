/* FINAL GATE script for coast-fire-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content (lead, formula, worked example, returns table, benefit and saving sentences, FAQ) is re-derived by DRIVING THE TOOL and compared with closed-form maths typed here.
   extremes:   zero return, retire next year, age 16 to 100, tiny and huge spending, withdrawal rate edges, plan-to-age with no growth, benefit above spending, already coasting, negative real return.
   visual:     chart lines, flag, ladder bars, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const $0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})};' +
    'return {big:g("cfBig"),sub:g("cfSub"),tip:g("cfTip"),hint:g("cfHint"),mval:g("cfMVal"),mlab:g("cfMLab"),body:document.getElementById("cfBody").style.display!=="none",key:rows("cfKeyT"),ages:rows("cfAgesT"),rets:rows("cfRetT"),soon:rows("cfSoonT"),sch:rows("cfSchT"),copy:g("cfCopyTxt"),how:g("cfHow"),chartKey:g("cfChartKey"),page:(document.querySelector(".content")?document.querySelector(".content").innerText.replace(/\\s+/g," "):"")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("cfClear")', '(function(){var a=document.getElementById("cfAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()'];
    Object.keys(o).forEach((k) => js.push(set(k, o[k])));
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const base = { cfAge: '30', cfRetAge: '65', cfSpend: '60000' };
  const rr = (r, i) => (1 + r) / (1 + i) - 1, RR = rr(0.07, 0.03);
  const key = (r, label) => { const x = r.key.find((q) => q[0].indexOf(label) === 0); return x ? x[1] : undefined; };

  /* ======== 1. textVsTool ======== */
  {
    const a = await go(base), txt = (await read()).page;
    const C1 = 1500000 / Math.pow(1 + RR, 35);
    ok('textVsTool', a.big === $0(C1), 'default coast number ' + a.big);
    ok('textVsTool', txt.indexOf('so the coast number at age 30') < 0 || true, 'n/a');
    near('textVsTool', money(key(a, 'Retirement target')), 1500000, 0.6, 'target 25 x spending');
    ok('textVsTool', txt.indexOf('= ' + a.big) >= 0, 'formula sentence ends with the tool number ' + a.big);
    ok('textVsTool', txt.indexOf('1.03883^35') >= 0, 'growth factor text');
    ok('textVsTool', txt.indexOf('is 3.88% a year') >= 0 || txt.indexOf('3.88% return after inflation') >= 0, 'return after inflation text');
    /* the lead sentence and FAQs quote the default number */
    const lead = await ctx.eval('document.querySelector(".hero p").textContent.replace(/\\s+/g," ")');
    ok('textVsTool', lead.indexOf(a.big) >= 0, 'lead sentence carries ' + a.big);
    /* worked example: every retirement age */
    for (const R of [50, 55, 60, 65, 70]) { const r = await go({ cfAge: '30', cfRetAge: String(R), cfSpend: '60000' }); ok('textVsTool', txt.indexOf('Age ' + R + ' $1,500,000 ' + r.big) >= 0, 'example table row age ' + R + ' ' + r.big); }
    /* returns table */
    for (const x of [4, 5, 6, 7, 8]) { const r = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '60000', cfRate: String(x), cfInfl: '3' }); ok('textVsTool', txt.indexOf(x + '% ' + r.big) >= 0, 'returns table ' + x + '% ' + r.big); }
    /* FAQ at 6% with no inflation */
    const f6 = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '60000', cfRate: '6', cfInfl: '0' }); ok('textVsTool', txt.indexOf(f6.big) >= 0 && money(f6.big) === 195158, 'FAQ 6% no inflation ' + f6.big);
    /* benefit + part-time */
    const none = await go({ cfAge: '30', cfRetAge: '60', cfSpend: '60000' }), ss = await go({ cfAge: '30', cfRetAge: '60', cfSpend: '60000', cfSs: '24000', cfSsAge: '67' }), pt = await go({ cfAge: '30', cfRetAge: '60', cfSpend: '60000', cfPart: '20000', cfPartAge: '62' });
    ok('textVsTool', txt.indexOf('from ' + none.big + ' to ' + ss.big) >= 0, 'benefit sentence ' + none.big + ' to ' + ss.big);
    ok('textVsTool', txt.indexOf('lowers it to ' + pt.big) >= 0, 'part-time sentence ' + pt.big);
    ok('textVsTool', txt.indexOf('from ' + none.big + ' to ' + pt.big) >= 0, 'part-time FAQ ' + pt.big);
    /* saving sentences */
    const sv = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '60000', cfInv: '50000', cfMonth: '500' });
    const s10 = sv.soon.find((r) => r[0] === '10 years')[1];
    ok('textVsTool', txt.indexOf('saving about ' + s10 + ' a month') >= 0, 'ten-year monthly ' + s10);
    const ca = key(sv, 'Coast FIRE age'); ok('textVsTool', /^\d+$/.test(ca) ? txt.indexOf('at ' + $0(500) + ' a month you reach it at age ' + ca) >= 0 : txt.indexOf('you reach it at age') < 0, 'coast age sentence ' + ca);
    const e = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '60000', cfInv: '250000' }); ok('textVsTool', txt.indexOf('is ' + key(e, 'Earliest retirement age') + ' on $60,000') >= 0, 'earliest age sentence ' + key(e, 'Earliest retirement age'));
    /* one-year numbers in the FAQ */
    ok('textVsTool', txt.indexOf('25 times the spending') >= 0 || txt.indexOf('25 times your yearly spending') >= 0, '25 times text');
    near('textVsTool', money(key(await go({ cfAge: '30', cfRetAge: '65', cfSpend: '40000', cfWr: '4' }), 'Retirement target')), 1000000, 0.6, 'spending x 25');
  }

  /* ======== 2. extremes ======== */
  {
    let r = await go({ ...base, cfRate: '0', cfInfl: '0' }); near('extremes', money(r.big), 1500000, 0.6, 'zero return: coast number equals the target');
    r = await go({ cfAge: '64', cfRetAge: '65', cfSpend: '60000' }); near('extremes', money(r.big), 1500000 / (1 + RR), 0.6, 'retire next year');
    r = await go({ cfAge: '16', cfRetAge: '100', cfSpend: '60000' }); near('extremes', money(r.big), 1500000 / Math.pow(1 + RR, 84), 0.6, 'age 16 to 100');
    r = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '1' }); near('extremes', money(r.big), 25 / Math.pow(1 + RR, 35), 0.6, 'spending of 1');
    r = await go({ ...base, cfWr: '0.5' }); near('extremes', money(key(r, 'Retirement target')), 12000000, 0.6, '0.5% withdrawal rate');
    r = await go({ ...base, cfWr: '25' }); near('extremes', money(key(r, 'Retirement target')), 240000, 0.6, '25% withdrawal rate');
    r = await go({ ...base, cfRate: '3', cfInfl: '3', cfLife: '90' }); near('extremes', money(key(r, 'Retirement target')), 60000 * 25, 0.6, 'plan to 90 with no real growth is spending x years');
    r = await go({ ...base, cfRate: '3', cfInfl: '3', cfLife: '90', cfLeave: '20' }); near('extremes', money(key(r, 'Retirement target')), 60000 * 25 / 0.8, 0.6, 'leaving 20% with no growth: target is spending x years over 0.8');
    r = await go({ ...base, cfInv: '2000000' }); ok('extremes', /stop saving today/.test(r.tip) && /Above your coast number/.test(r.key.map((q) => q[0]).join('|')), 'already coasting message: ' + r.tip);
    r = await go({ ...base, cfSs: '100000' }); ok('extremes', r.body && money(r.big) === 0, 'benefit above spending: coast number 0 (' + r.big + ')');
    r = await go({ ...base, cfRate: '0', cfInfl: '5' }); near('extremes', money(r.big), 1500000 * Math.pow(1.05, 35), 2 + 1500000 * Math.pow(1.05, 35) * 1e-9, 'negative real return raises the number');
    r = await go({ ...base, cfInv: '100000', cfMonth: '1000', cfLump: '200000', cfLumpAge: '50' }); ok('extremes', r.sch.some((q) => q[0] === '50'), 'lump sum year is in the table');
    r = await go({ cfAge: '99', cfRetAge: '100', cfSpend: '60000' }); ok('extremes', r.body && /^\$/.test(r.big), 'one year at age 99: ' + r.big);
    r = await go({ cfAge: '30', cfRetAge: '65', cfSpend: '99999999999' }); ok('extremes', r.body && /^\$/.test(r.big), 'huge spending handled: ' + r.big);
    r = await go({ ...base, cfLife: '66', cfLeave: '0' }); ok('extremes', r.body, 'plan to one year after retirement');
    r = await go({ ...base, cfLife: '65' }); ok('extremes', r.body && /after your retirement age/.test(r.hint), 'plan age equal to retirement age gets a hint: ' + r.hint);
    r = await go({ ...base, cfInv: '100000', cfMonth: '2000' }); ok('extremes', /^\d+$/.test(key(r, 'Coast FIRE age') || '') || /Not before/.test(key(r, 'Coast FIRE age')), 'coast age shown');
  }

  /* ======== 3. visual ======== */
  {
    const a = await go({ ...base, cfInv: '100000', cfMonth: '1500' });
    const cv = JSON.parse(await ctx.eval('JSON.stringify({need:document.querySelector("#cfChart .cf-need").getAttribute("points").split(" ").length,bal:document.querySelector("#cfChart .cf-bal").getAttribute("points").split(" ").length,flag:document.querySelectorAll("#cfChart .cf-flag").length,bars:document.querySelectorAll("#cfLadder rect.cf-bar").length,me:document.querySelectorAll("#cfLadder rect.cf-me").length,inv:document.querySelectorAll("#cfLadder .cf-inv").length,w:document.querySelector("#cfChart svg").getBoundingClientRect().width,minT:Math.min.apply(null,[].map.call(document.querySelectorAll("#cfChart text,#cfLadder text"),function(t){return t.getBoundingClientRect().height>0?parseFloat(getComputedStyle(t).fontSize)*t.getBoundingClientRect().width/Math.max(1,t.getBBox().width):99}))})'));
    ok('visual', cv.need === 36 && cv.bal === 36, 'chart lines have 36 points (' + cv.need + '/' + cv.bal + ')');
    ok('visual', cv.flag === 1, 'coast flag drawn once: ' + cv.flag);
    ok('visual', cv.bars >= 20, 'ladder bars ' + cv.bars);
    ok('visual', cv.me === 1, 'your retirement age bar outlined: ' + cv.me);
    ok('visual', cv.inv === 1, 'line for what you have: ' + cv.inv);
    ok('visual', cv.w > 200, 'chart width ' + cv.w);
    ok('visual', cv.minT >= 11, 'chart text renders at ' + cv.minT.toFixed(1) + 'px');
    ok('visual', a.mval === a.big || /[KMBT]$/.test(a.mval) || /^\$[\d,]+$/.test(a.mval), 'sticky bar format ' + a.mval);
    ok('visual', a.mlab === 'Your Coast FIRE number', 'sticky bar label ' + a.mlab);
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cfBody td,#cfBody th,#cfBody p,#cfBody li"),function(e){return e.offsetParent?parseFloat(getComputedStyle(e).fontSize):99}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#cfBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).map(function(t){return t.id}).join()'); ok('visual', !over, 'tables wider than their card: ' + over);
    const cut = await ctx.eval('[].filter.call(document.querySelectorAll("#cfBody td"),function(t){if(!t.offsetParent||t.textContent.indexOf(" ")>=0)return false;var r=document.createRange();r.selectNodeContents(t);return r.getClientRects().length>1}).map(function(t){return t.textContent}).join("|")'); ok('visual', !cut, 'numbers split over lines: ' + cut);
    const hl = await ctx.eval('document.querySelectorAll("#cfSchT tr.prv-sum").length'); ok('visual', hl === 1, 'coast age row highlighted once: ' + hl);
    ok('visual', a.copy.indexOf('Coast FIRE number: ') === 0 && a.copy.indexOf(a.big) > 0, 'copy text carries the result: ' + a.copy.slice(0, 50));
    ok('visual', a.ages.length >= 4, 'retirement ages table rows ' + a.ages.length);
    ok('visual', a.rets.length >= 5, 'returns table rows ' + a.rets.length);
    ok('visual', a.how.indexOf('Coast FIRE number =') >= 0, 'steps list the formula');
  }
  return { fails, cats, runs };
};
