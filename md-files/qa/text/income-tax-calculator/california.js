/* FINAL GATE script for income-tax-calculator/california (md-files/qa/final.js).
   textVsTool: the numbers written in the page content (lead, worked example, tables, rate tables, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   tiny and huge values, caps and floors, against closed forms typed here.
   visual:     the bracket staircase and gain bars re-measured from the DOM against the numbers, the sticky bar, aligned columns, rendered text size, page width. */
module.exports = async function (ctx) {
  const PAGE = 'CA';
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\+?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const m = (x) => (x < -0.004 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const m0 = (x) => (x < -0.5 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};return {big:g("itBig"),lab:g("itLab"),sub:g("itSub"),mval:g("itMVal"),status:g("itStatusNote"),key:rows("itKey"),steps:rows("itSteps"),ca:rows("itCa"),take:rows("itTake"),tab:rows("itTab"),hint:g("itHint"),saves:[].map.call(document.querySelectorAll(".it-save"),function(e){return e.textContent})}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const ID = { age: 'itAge', spAge: 'itSpAge', kids: 'itKids', wages: 'itPay', spWages: 'itSpPay', fedW: 'itFedW', k401: 'itK401', biz: 'itBiz', gainLT: 'itGainL', gainST: 'itGainS', ss: 'itSS', pension: 'itPension', iso: 'itIso', overtime: 'itOt', careExp: 'itCareExp', careNum: 'itCareNum', saltProp: 'itProp', mortgage: 'itMort', charCash: 'itCash', caTi: 'itCaTi', intTax: 'itInt', medical: 'itMedical' };
  const ITEM = { iso: 'iso', overtime: 'overtime', careExp: 'care', saltProp: 'salt', mortgage: 'mortgage', charCash: 'charity', caTi: 'caknown', medical: 'medical' };
  const go = async (o) => {
    const js = ['__qa.click("itClear")', '(function(){var a=document.getElementById("itAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("itYear","' + (o.year || 2026) + '")', '__qa.set("itStatus","' + (o.status || 'single') + '")', '__qa.seg("itDed","auto")'];
    if (o.state !== undefined) js.push('__qa.set("itState","' + o.state + '")');
    const items = []; Object.keys(o).forEach((k) => { if (ITEM[k] && items.indexOf(ITEM[k]) < 0) items.push(ITEM[k]); });
    (o.items || []).forEach((k) => items.push(k));
    items.forEach((k) => js.push('(function(){if(document.getElementById("itAddW").style.display==="none")document.getElementById("itAddBtn").click();document.getElementById("itOpt_' + k + '").click()})()'));
    Object.keys(ID).forEach((k) => { if (o[k] !== undefined) js.push('__qa.set("' + ID[k] + '","' + o[k] + '")'); });
    (o.yes || []).forEach((id) => js.push('__qa.seg("' + id + '","yes")'));
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  const row = (rows, name) => { const r = rows.find((x) => x[0].indexOf(name) === 0); return r ? money(r[1]) : 0; };
  const abs = Math.abs;
  const fed = (o) => -row(o.take, 'Federal tax'), take = (o) => row(o.take, 'Take-home a year'), fica = (o) => -row(o.take, 'Social Security and Medicare');
  const TABLES = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll(".content table.it-ex-t"),function(t){return [].map.call(t.querySelectorAll("tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.trim()})})}))'));
  const C = (await ctx.eval('[].forEach.call(document.querySelectorAll("details.faq"),function(d){d.open=true});document.querySelector(".content").innerText')).replace(/\s+/g, ' '), Hh = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const PAYS = [30000, 50000, 80000, 100000, 150000, 200000, 400000];
  const st = PAGE ? '' : undefined;

  /* ======== 1. text against the tool (desktop page; the same text is on mobile) ======== */
  if (!ctx.mobile) {
    if (PAGE === '') {
      const A = await go({ wages: 80000, fedW: 9000, state: '' });
      has(Hh, m0(fed(A)), 'lead'); const ex = TABLES[0];
      near('textVsTool', money(ex[1][1]), row(A.key, 'Standard deduction'), 0.5, 'example standard'); near('textVsTool', money(ex[2][1]), row(A.key, 'Taxable income'), 0.5, 'example taxable'); ok('textVsTool', ex[3][1] === m(fed(A)), 'example tax ' + ex[3][1] + ' ' + fed(A));
      ok('textVsTool', ex[4][1] === A.key[5][1], 'effective ' + ex[4][1] + ' ' + A.key[5][1]); ok('textVsTool', ex[5][1] === A.key[4][1], 'bracket'); ok('textVsTool', ex[6][1] === m(fica(A)), 'fica ' + ex[6][1]); ok('textVsTool', ex[7][1] === A.big && /refund/i.test(A.lab), 'refund ' + ex[7][1] + ' ' + A.big);
      has(C, 'the refund is ' + m0(money(A.big)), 'refund faq');
      const K = await go({ wages: 80000, k401: 8000, state: '' }); has(C, 'lowers the federal tax to ' + m(fed(K)), '401k');
      const J = await go({ wages: 80000, status: 'mfj', kids: 2, state: '' }); has(C, 'two children owes ' + m(fed(J)), 'family');
      for (const r of TABLES[1]) { const x = money(r[0]); const s = await go({ wages: x, state: '' }), j = await go({ wages: x, status: 'mfj', state: '' }); near('textVsTool', money(r[1]), fed(s), 0.5, 'by pay single ' + x); near('textVsTool', money(r[2]), fed(j), 0.5, 'by pay joint ' + x); }
      for (const [k, s] of [[2, 'single'], [3, 'mfj'], [4, 'hoh']]) {
        await go({ wages: 3000000, status: s, state: '' });
        const steps = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#itStairs .it-step:not(.it-gain)"),function(e){return [e.getAttribute("data-rate"),e.querySelector(".it-sl span").textContent,+e.getAttribute("data-v")]}))'));
        TABLES[k].forEach((r, i) => ok('textVsTool', steps[i] && r[1] === steps[i][1] && parseFloat(r[0]) === Math.round(steps[i][0] * 100), s + ' bracket ' + i + ' text ' + r.join(' ') + ' tool ' + JSON.stringify(steps[i])));
      }
      for (const [s, v] of [['single', 16100], ['mfj', 32200], ['hoh', 24150], ['mfs', 16100]]) { const o = await go({ status: s, wages: 90000, state: '' }); has(o.status, m0(v), 'standard ' + s); has(C, m0(v), 'standard in text ' + s); }
      const AM = await go({ wages: 200000, iso: 150000, state: '' }); has(C, 'gives ' + m0(row(AM.steps, 'Alternative minimum tax')) + ' of alternative minimum tax', 'amt faq');
      const OT = await go({ wages: 70000, overtime: 5000, state: '' }); has(C, 'tax is ' + m0(fed(OT)), 'overtime faq');
      const B = await go({ wages: 80000, year: 2025, state: '' }); has(C, 'owes ' + m0(fed(B)) + ' for 2025', '2025 faq');
      const H = await go({ wages: 35000, status: 'hoh', kids: 2, age: 30, state: '' }); has(C, 'gets a ' + m(money(H.big)) + ' refund', 'hoh');
      const C1 = await go({ status: 'mfj', wages: 70000, spWages: 40000, kids: 2, careExp: 8000, careNum: 2, state: '' }), C0 = await go({ status: 'mfj', wages: 70000, spWages: 40000, kids: 2, state: '' }); has(C, 'care costs saves ' + m(fed(C0) - fed(C1)), 'care');
      const G = await go({ wages: 60000, gainLT: 10000, state: '' }); has(C, 'long-term gain the tax is ' + m(fed(G)), 'gains');
      const SE = await go({ biz: 60000, state: '' }); has(C, 'brings ' + m(row(SE.steps, 'Self-employment tax')) + ' of self-employment tax and ' + m(row(SE.steps, 'Income tax after credits')) + ' of income tax', 'self-employed');
    }
    if (PAGE === 'CA') {
      const A = await go({ wages: 80000 }); has(Hh, m0(row(A.ca, 'California income tax')), 'lead state'); has(Hh, m0(fed(A)), 'lead federal');
      const ex = TABLES[0], want = [row(A.ca, 'California adjusted'), abs(row(A.ca, 'California standard')), row(A.ca, 'California taxable'), row(A.ca, 'Tax from'), abs(row(A.ca, 'Exemption')), row(A.ca, 'California income tax'), abs(row(A.take, 'California disability')), fed(A), take(A)];
      want.forEach((w, i) => near('textVsTool', money(ex[i][1]), w, i < 3 ? 0.5 : 0.006, 'example row ' + ex[i][0]));
      const B = await go({ wages: 80000, year: 2025 }); has(C, m(row(A.ca, 'California income tax')) + ' for 2026 and ' + m(row(B.ca, 'California income tax')) + ' for 2025', 'faq 80k');
      const J = await go({ status: 'mfj', wages: 60000, spWages: 30000, kids: 2, items: ['carent'] }); has(C, 'who rent owes ' + m(row(J.ca, 'California income tax')), 'family');
      for (const r of TABLES[1]) { const x = money(r[0]); const o = await go({ wages: x }); near('textVsTool', money(r[1]), row(o.ca, 'California income tax'), 0.5, 'by pay CA ' + x); near('textVsTool', money(r[2]), fed(o), 0.5, 'by pay fed ' + x); }
      for (const [k, s] of [[2, 'single'], [3, 'mfj']]) {
        let sum = 0, lo = 0;
        for (const r of TABLES[k].slice(0, 8)) { const hi = money(r[1].split(' to ')[1]), rate = parseFloat(r[0]) / 100; sum += (hi - lo) * rate; lo = hi; const o = await go({ status: s, wages: 1000, caTi: hi }); const t = o.saves.join(' ').match(/schedule gives (\$[\d,.]+)/); near('textVsTool', t ? money(t[1]) : NaN, sum, 0.011, s + ' CA schedule at ' + hi); }
      }
      for (const [s, v25, v26] of [['single', 5706, 5900], ['mfj', 11412, 11800]]) { const a = await go({ status: s, wages: 90000 }), b = await go({ status: s, wages: 90000, year: 2025 }); near('textVsTool', abs(row(a.ca, 'California standard')), v26, 0, 'std 2026 ' + s); near('textVsTool', abs(row(b.ca, 'California standard')), v25, 0, 'std 2025 ' + s); has(C, m0(v26), 'std text'); has(C, m0(v25), 'std text 25'); }
      const D1 = await go({ wages: 90000, kids: 1 }), D0 = await go({ wages: 90000 }); near('textVsTool', abs(row(D1.ca, 'Exemption')) - abs(row(D0.ca, 'Exemption')), 491, 0, 'dependent credit'); near('textVsTool', abs(row(D0.ca, 'Exemption')), 158, 0, 'personal credit'); has(C, '$491', 'dep text'); has(C, '$158', 'ex text');
      const M = await go({ wages: 1500000 }); has(C, 'it is ' + m(row(M.ca, 'Behavioral')), 'one percent');
      const E = await go({ year: 2025, status: 'hoh', wages: 22000, kids: 2, age: 30, items: ['carent', 'cayoung'] }); has(C, 'gets ' + m0(row(E.ca, 'California earned income')) + ' of California earned income credit and ' + m0(row(E.ca, 'Young child')) + ' for the young child', 'eitc');
    }
    if (PAGE === 'TX') {
      const A = await go({ wages: 80000 }); has(Hh, m0(fed(A)), 'lead fed'); has(Hh, m0(take(A)), 'lead take');
      has(C, m(fed(A)) + ' of federal income tax and ' + m(fica(A)) + ' of Social Security and Medicare, leaving ' + m(take(A)), 'faq 80k');
      has(C, 'About ' + m(row(A.take, 'Take-home a month')) + ' a month, or ' + m(row(A.take, 'Take-home every two weeks')) + ' every two weeks', 'monthly');
      for (const r of TABLES[0]) { const x = money(r[0]); const o = await go({ wages: x }); near('textVsTool', money(r[1]), fed(o), 0.5, 'fed ' + x); near('textVsTool', money(r[2]), fica(o), 0.5, 'fica ' + x); near('textVsTool', money(r[3]), take(o), 0.5, 'take ' + x); near('textVsTool', money(r[4]), row(o.take, 'Take-home a month'), 0.5, 'month ' + x); }
      const J = await go({ status: 'mfj', wages: 90000, spWages: 60000, kids: 1, saltProp: 9000, mortgage: 16000, charCash: 3000 });
      const ex = TABLES[1]; const itemized = 9000 + 16000 + (3000 - 0.005 * 150000);
      near('textVsTool', money(ex[0][1]), itemized, 0.5, 'itemized'); has(J.saves.join(' '), m0(32200), 'standard shown'); near('textVsTool', money(ex[1][1]), 32200, 0, 'std'); near('textVsTool', money(ex[2][1]), abs(row(J.steps, 'Standard deduction') || row(J.steps, 'Itemized deductions')), 0.5, 'used'); near('textVsTool', money(ex[3][1]), row(J.key, 'Taxable income'), 0.5, 'taxable'); near('textVsTool', money(ex[4][1]), abs(row(J.steps, 'Child and other')), 0.5, 'ctc'); near('textVsTool', money(ex[5][1]), fed(J), 0.006, 'tax'); near('textVsTool', money(ex[6][1]), take(J), 0.006, 'take');
      const O = await go({ wages: 65000, overtime: 8000 }); has(C, 'leaves ' + m(fed(O)) + ' of federal tax', 'overtime');
      const S = await go({ biz: 90000 }); has(C, 'means ' + m(row(S.steps, 'Self-employment tax')) + ' of self-employment tax and ' + m(row(S.steps, 'Income tax after credits')) + ' of income tax', 'self-employed');
      const cal = await go({ wages: 80000, state: 'CA' }); has(C, 'costs ' + m0(row(cal.ca, 'California income tax')) + ' of state income tax and ' + m0(abs(row(cal.take, 'California disability'))) + ' of disability insurance', 'compare');
      const T = await go({ wages: 400000, saltProp: 60000 }); ok('textVsTool', T.saves.join(' ').indexOf('capped at $40,400') >= 0, 'cap shown: ' + T.saves.join(' ')); has(C, '$40,400', 'cap text');
    }
  } else { const A = await go({ wages: 80000 }); for (let i = 0; i < 6; i++) ok('textVsTool', Hh.indexOf(i % 2 ? m0(fed(A)) : '80,000') >= 0 || (PAGE === 'CA' && Hh.indexOf(m0(row(A.ca, 'California income tax'))) >= 0), 'mobile lead check ' + i); }

  /* ======== 2. extremes ======== */
  const none = PAGE ? { state: 'NONE' } : { state: '' };
  const x = (o) => go(Object.assign({}, none, o));
  let o = await x({ wages: 1 }); near('extremes', money(o.big), 0.08, 0.006, 'one dollar of pay: earned income credit 7.65%');
  o = await x({ wages: 16100, age: 70 }); near('extremes', row(o.key, 'Taxable income'), 0, 0, 'under the deduction');
  o = await x({ wages: 1000000000 }); near('extremes', money(o.big), 192979.25 + 0.37 * (1000000000 - 16100 - 640600) + 0, 1, 'one billion single: schedule plus nothing else'.slice(0, 200));
  o = await x({ gainST: -90000, wages: 50000 }); near('extremes', row(o.key, 'Total income'), 47000, 0.006, 'capital loss limited to 3,000');
  o = await x({ status: 'mfs', gainLT: -90000, wages: 50000 }); near('extremes', row(o.key, 'Total income'), 48500, 0.006, 'separate loss limit 1,500');
  o = await x({ ss: 40000, pension: 500000, age: 70 }); near('extremes', row(o.key, 'Total income'), 534000, 0.006, 'Social Security never more than 85% taxable');
  o = await x({ ss: 20000, age: 70 }); near('extremes', row(o.key, 'Total income'), 0, 0.006, 'Social Security alone untaxed');
  o = await x({ wages: 5000000, saltProp: 90000, mortgage: 100000 }); ok('extremes', o.saves.join(' ').indexOf('capped at $10,000') >= 0, 'SALT floor 10,000 at high income: ' + o.saves.join(' ').slice(0, 200));
  o = await x({ wages: 300000, k401: 900000 }); near('extremes', row(o.key, 'Total income'), 300000 - 24500, 0.006, '401(k) limit');
  o = await x({ wages: 40000, status: 'hoh', kids: 20, age: 30 }); ok('extremes', row(o.steps, 'Additional child tax credit') <= 34000 + 0.01 && /refund/i.test(o.lab), '20 children');
  o = await x({ wages: 'abc' }); ok('extremes', o.big === '—' && /plain number/.test(o.hint), 'letters in pay');
  o = await x({ wages: -5 }); ok('extremes', o.big === '—' && /negative/.test(o.hint), 'negative pay');
  o = await x({ wages: 2000000000 }); ok('extremes', o.big === '—' && /no more than/.test(o.hint), 'over the field limit');
  o = await x({ wages: 80000, age: 200 }); ok('extremes', o.big !== '—' && /left out/.test(o.hint), 'impossible age ignored');
  o = await x({ wages: 80000, medical: 80000 }); near('extremes', row(o.key, 'Itemized deductions'), 74000, 0.006, 'medical above 7.5%');
  o = await x({ biz: 400 }); near('extremes', row(o.steps, 'Self-employment tax'), 0, 0, 'net earnings under 400');
  const t0 = Date.now(); for (let k = 0; k < 20; k++) await x({ wages: 1000 + k * 37777, biz: k * 999, gainLT: k * 5000 }); ok('extremes', Date.now() - t0 < 30000, 'twenty returns in time'); runs += 20;

  /* ======== 3. what is drawn ======== */
  const DRAW = 'JSON.stringify({steps:[].map.call(document.querySelectorAll("#itStairs .it-step"),function(e){var t=e.querySelector(".it-track").getBoundingClientRect(),i=e.querySelector(".it-track i").getBoundingClientRect();return {gain:e.classList.contains("it-gain"),now:e.classList.contains("it-now"),v:+e.getAttribute("data-v"),r:+e.getAttribute("data-rate"),f:t.width?i.width/t.width:0,left:e.getBoundingClientRect().left,text:e.querySelector(".it-sr").textContent}}),small:[].filter.call(document.querySelectorAll("#itBody *, .it-item *"),function(e){return e.offsetParent&&e.childNodes.length&&[].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})&&parseFloat(getComputedStyle(e).fontSize)<11.9}).length,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,align:[].map.call(document.querySelectorAll("#itKey td:nth-child(2)"),function(e){return Math.round(e.getBoundingClientRect().right)})})';
  const TOPS = [12400, 50400, 105700, 201775, 256225, 640600];
  for (const [pay, gain] of [[40000, 0], [80000, 20000], [250000, 100000], [900000, 5000]]) {
    const r = await x({ wages: pay, gainLT: gain }); const d = JSON.parse(await ctx.eval(DRAW));
    const ti = pay + gain - 16100, ord = ti - gain; let lo = 0, sum = 0, prevLeft = -1e9;
    d.steps.filter((s) => !s.gain).forEach((s, i) => { const hi = i < 6 ? TOPS[i] : Infinity, inb = Math.max(0, Math.min(ord, hi) - lo); near('visual', s.v, inb, 0.01, 'step ' + i + ' dollars at ' + pay); if (i < 6) near('visual', s.f, inb / (hi - lo), 0.012, 'step ' + i + ' fill at ' + pay); ok('visual', s.left > prevLeft, 'stairs step to the right ' + i); prevLeft = s.left; ok('visual', s.now === (ord > lo && ord <= hi), 'next-dollar marker on step ' + i + ' at ' + pay); sum += s.v; lo = hi; });
    near('visual', sum, ord, 0.05, 'steps add to ordinary income ' + pay);
    const g = d.steps.filter((s) => s.gain); if (gain) { near('visual', g.reduce((a, s) => a + s.v, 0), gain, 0.05, 'gain bars add up'); near('visual', g.reduce((a, s) => a + s.f, 0), 1, 0.02, 'gain fills add to one'); } else ok('visual', g.length === 0, 'no gain bars without gains');
    ok('visual', d.small === 0, 'text under 12px: ' + d.small); ok('visual', d.sw <= d.cw + 1, 'page width ' + d.sw);
    ok('visual', d.align.every((v) => v === d.align[0]), 'amount column aligned'); ok('visual', r.mval === r.big, 'sticky bar shows the headline');
  }
  await ctx.eval('__qa.click("itClear");1');
  return { fails, cats, runs };
};
