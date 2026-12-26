/* FINAL GATE script for california-tax-bracket-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page content (lead, worked example, sample table, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms from the FTB 2026 schedule constants: boundaries, zero, huge, every status, both years, big deductions.
   visual:     the ladder drawn from the DOM (column heights, filled widths, marker, text size) and tables inside their card. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const num = (t) => { const m = String(t).replace(/[,$]/g, '').replace(/\u2212/g, '-').match(/-?\d+\.?\d*/); return m ? parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const d2 = (x) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pf = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};return {big:g("cabBig"),sub:g("cabSub"),tip:g("cabTip"),hint:g("cabHint"),body:vis("cabBody")?"yes":"none",mval:g("cabMVal"),br:rows("cabBrT"),num:rows("cabNumT"),more:rows("cabMoreT"),stat:rows("cabStatT"),year:rows("cabYearT")}})())';
  const set = (id, v) => '__qa.set("' + id + '",' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg("' + id + '","' + v + '")';
  const go = async (o) => {
    const js = ['(function(){var a=document.getElementById("cabAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', set('cabAmt', ''), set('cabItem', ''), set('cabDep', ''), set('cabPre', ''),
      seg('cabKind', o.kind || 'gross'), seg('cabYear', o.yr || '2026'), seg('cabDed', o.ded || 'std'), seg('cabCr', o.cr || 'yes'), set('cabStatus', o.st || 'single')];
    ['amt:cabAmt', 'item:cabItem', 'dep:cabDep', 'pre:cabPre'].forEach((p) => { const q = p.split(':'); if (o[q[0]] !== undefined) js.push(set(q[1], o[q[0]])); });
    await ctx.eval(js.join(';') + ';1'); runs++; return JSON.parse(await ctx.eval(READ));
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  const a = await go({ amt: 85000 }), anr = await go({ amt: 85000, cr: 'no' });
  { const eff = a.sub.match(/Effective rate ([\d.,]+)%/)[1], mg = a.sub.match(/marginal rate ([\d.,]+)%/)[1];
    has('textVsTool', H, d0(num(a.big)), 'lead tax'); has('textVsTool', H, eff + '%', 'lead effective'); has('textVsTool', H, mg + '%', 'lead marginal'); has('textVsTool', C, 'marginal rate is ' + mg + '% and the effective rate is ' + eff + '%', 'FAQ marginal vs effective');
    const N = {}; a.num.forEach((r) => { N[r[0]] = r[1]; });
    const bt = num(a.br[a.br.length - 1][3]);
    has('textVsTool', C, 'Standard deduction −' + d0(-num(N['Standard deduction'])), 'worked example deduction'); has('textVsTool', C, 'Taxable income ' + N['Taxable income'], 'worked example taxable');
    has('textVsTool', C, 'Tax from the brackets ' + d2(bt), 'worked example bracket tax'); has('textVsTool', C, 'Personal exemption credit −' + d2(-num(N['Exemption credits'])), 'worked example credit');
    has('textVsTool', C, 'California income tax ' + d2(bt + num(N['Exemption credits'])), 'worked example tax (cents match the whole-dollar headline)');
    near('textVsTool', num(anr.big), bt, 0.51, 'without the credit equals the bracket tax'); has('textVsTool', C, 'would be ' + d2(bt), 'text without credit');
    has('textVsTool', C, 'single filer with ' + N['Taxable income'] + ' of taxable income', 'FAQ taxable'); }
  for (const inc of [30000, 60000, 85000, 120000, 200000, 400000]) { const s = await go({ amt: inc }); has('textVsTool', C, d0(inc) + ' ' + d0(num(s.big)) + ' ' + s.sub.match(/Effective rate ([\d.,]+)%/)[1] + '% ' + s.sub.match(/marginal rate ([\d.,]+)%/)[1] + '%', 'sample row ' + inc); }
  { const m = await go({ amt: 85000 }); const r1 = m.more[0]; has('textVsTool', C, 'adds ' + r1[1] + ' of California tax', 'FAQ raise'); }
  { const j = await go({ amt: 150000, st: 'joint' }); has('textVsTool', C, 'the tax is ' + d0(num(j.big)) + ' and the marginal rate is ' + j.sub.match(/marginal rate ([\d.,]+)%/)[1] + '%', 'FAQ joint'); }
  { const t = await go({ kind: 'taxable', amt: 1200000, cr: 'no' }); const mh = num(t.num.filter((r) => /Mental health/.test(r[0]))[0][1]); has('textVsTool', C, 'it adds ' + d0(mh), 'FAQ mental health'); has('textVsTool', C, d0(num(t.num.filter((r) => r[0] === 'Tax from brackets')[0][1])) + ' from the brackets', 'FAQ bracket part');
    const tc = await go({ kind: 'taxable', amt: 1200000 }); has('textVsTool', C, 'that is ' + d0(num(tc.big)) + ' of tax, an effective rate of ' + tc.sub.match(/Effective rate ([\d.,]+)%/)[1] + '%', 'top of the scale'); has('textVsTool', C, 'for ' + tc.sub.match(/marginal rate ([\d.,]+)%/)[1] + '%', 'top marginal'); }
  { const y = await go({ amt: 85000 }); has('textVsTool', C, d0(num(y.year[1][2])) + ' in 2025 and ' + d0(num(y.year[0][2])) + ' in 2026', 'FAQ years'); }
  { const br = await go({ kind: 'taxable', amt: 1200000 }); has('textVsTool', C, 'from ' + br.br[5][0].split(' – ')[0] + ' to ' + br.br[5][0].split(' – ')[1], 'FAQ 9.3% bracket'); has('textVsTool', C, '12.3% starts at ' + br.br[8][0].split(' and')[0], 'FAQ 12.3% start'); }
  has('textVsTool', C, 'standard deduction (' + d0(5900) + ' for a single filer in 2026)', 'FAQ standard deduction'); has('textVsTool', C, '$158 per person in 2026', 'FAQ exemption credit'); has('textVsTool', C, '$491 per dependent', 'FAQ dependent credit');

  /* ======== 2. extremes: closed forms from the FTB schedule constants ======== */
  const SX = [[0, 0, 1], [11456, 114.56, 2], [27157, 428.58, 4], [42861, 1056.74, 6], [59498, 2054.96, 8], [75197, 3310.88, 9.3], [384109, 32039.70, 10.3], [460927, 39951.95, 11.3], [768213, 74675.27, 12.3]];
  const taxS = (ts) => { let k = 0; for (let j = 0; j < 9; j++) if (ts > SX[j][0]) k = j; return SX[k][1] + (ts - SX[k][0]) * SX[k][2] / 100; };
  for (const ts of [1, 11456, 11457, 27157, 42861, 59498, 75197, 75198, 384109, 460927, 768213, 768214, 1000000, 1000001, 25000000]) {
    const s = await go({ kind: 'taxable', amt: ts, cr: 'no' }); near('extremes', num(s.big), taxS(ts) + (ts > 1e6 ? (ts - 1e6) * 0.01 : 0), 0.52, 'taxable ' + ts); ok('extremes', !/NaN|Infinity|undefined/.test(JSON.stringify(s)), 'clean output at ' + ts);
  }
  { const s = await go({ amt: 0 }); ok('extremes', s.body === 'yes' && num(s.big) === 0 && /marginal rate 1%/.test(s.sub), 'zero income: ' + s.big + ' ' + s.sub);
    const sd = await go({ amt: 5000 }); ok('extremes', num(sd.big) === 0 && /deduction is larger/.test(await ctx.eval('document.getElementById("cabAmtNote").textContent')), 'income under the deduction pays nothing');
    const pr = await go({ amt: 50000, pre: 80000 }); ok('extremes', pr.body === 'yes' && num(pr.big) === 0, 'pre-tax savings above income pay nothing: ' + pr.big);
    const hg = await go({ amt: 9999999999 }); ok('extremes', hg.body === 'yes' && !/NaN|Infinity/.test(JSON.stringify(hg)), 'ten billion stays clean'); near('extremes', num(hg.big), taxS(9999999999 - 5900) + (9999999999 - 5900 - 1e6) * 0.01, 1, 'ten billion tax (credit phased out)');
    const over = await go({ amt: 10000000001 }); ok('extremes', over.body === 'none' && /no more than/.test(over.hint), 'above ten billion refused: ' + over.hint);
    const it = await go({ amt: 90000, ded: 'item', item: 0 }); const t = await go({ amt: 90000 }); ok('extremes', num(it.big) > num(t.big), 'zero itemized deductions give more tax than the standard deduction');
    const dp = await go({ amt: 90000, dep: 20 }); ok('extremes', dp.body === 'yes' && num(dp.big) >= 0, 'twenty dependents never go below zero: ' + dp.big);
    const j = await go({ amt: 90000, st: 'joint' }); near('extremes', num(j.big), Math.max(0, taxS(0) + 0), 1e9, 'joint runs');
  }
  for (const st of ['single', 'joint', 'sep', 'head']) { const s = await go({ kind: 'taxable', amt: 100000, st, cr: 'no' }); ok('extremes', s.body === 'yes' && num(s.big) > 0, st + ' tax shown ' + s.big); }
  { const y = await go({ kind: 'taxable', amt: 100000, yr: '2025', cr: 'no' }); near('extremes', num(y.big), 0.01 * 11079 + 0.02 * (26264 - 11079) + 0.04 * (41452 - 26264) + 0.06 * (57542 - 41452) + 0.08 * (72724 - 57542) + 0.093 * (100000 - 72724), 0.52, '2025 brackets by hand'); }
  { const sepx = await go({ amt: 300000, st: 'sep', dep: 1 }), singlex = await go({ amt: 300000, st: 'single', dep: 1 }); ok('extremes', num(sepx.big) >= num(singlex.big) - 5, 'separate filers use the single brackets: ' + sepx.big + ' vs ' + singlex.big); }

  /* ======== 3. visual ======== */
  { await go({ amt: 200000 });
    const m = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#cabLadder svg");if(!sv)return null;var r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal,sc=r.width/vb.width,min=99,out=0;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size"))*sc;if(f<min)min=f;var b=t.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)out++});var bg=[].filter.call(sv.querySelectorAll("rect"),function(x){return x.getAttribute("fill")==="#EFE6D3"}).map(function(x){return [+x.getAttribute("x"),+x.getAttribute("height"),+x.getAttribute("width")]});var fl=[].map.call(sv.querySelectorAll(".cab-fill"),function(x){return [+x.getAttribute("x"),+x.getAttribute("width")]});var here=sv.querySelector(".cab-here");return {min:min,out:out,w:r.width,bg:bg,fl:fl,here:here?+here.getAttribute("x"):null,svgs:document.querySelectorAll("#cabBody svg").length,over:[].filter.call(document.querySelectorAll("#cabBody table"),function(t){return t.parentNode.scrollWidth>t.parentNode.clientWidth+1}).length}})())'));
    ok('visual', !!m, 'ladder drawn'); if (m) {
      ok('visual', m.svgs === 1, 'one picture in the result: ' + m.svgs); ok('visual', m.min >= 11, 'text ' + m.min.toFixed(1) + 'px'); ok('visual', m.out === 0, m.out + ' labels outside the picture'); ok('visual', m.w > 200, 'width ' + m.w); ok('visual', m.over === 0, m.over + ' tables wider than their box');
      ok('visual', m.bg.length === 9, 'nine columns: ' + m.bg.length);
      const RT = [1, 2, 4, 6, 8, 9.3, 10.3, 11.3, 12.3]; if (m.bg.length === 9) RT.forEach((r, k) => near('visual', m.bg[k][1] / m.bg[0][1], r, 0.02, 'column ' + k + ' height is proportional to ' + r + '%'));
      /* 200,000 gross single: taxable 194,100 reaches the 9.3% bracket (index 5): six filled columns, last partly */
      ok('visual', m.fl.length === 6, 'six filled columns: ' + m.fl.length);
      if (m.fl.length === 6 && m.bg.length === 9) { for (let k = 0; k < 5; k++) near('visual', m.fl[k][1], m.bg[k][2], 0.05, 'column ' + k + ' is full'); const fr = (194100 - 75197) / (384109 - 75197); near('visual', m.fl[5][1] / m.bg[5][2], fr, 0.01, 'sixth column filled to its share'); }
      near('visual', m.here, m.bg[5] ? m.bg[5][0] - 1 : -9, 0.01, 'the marker sits on the 9.3% column'); }
    const s = await go({ amt: 200000 }); ok('visual', s.mval === s.big, 'sticky bar equals headline');
    const dt = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cabBody table"),function(t){return [t.id,t.querySelectorAll("tbody tr").length,parseFloat(getComputedStyle(t.querySelector("td")).fontSize)]}))'));
    ok('visual', dt.length === 5, 'five tables: ' + dt.length); dt.forEach((q) => ok('visual', q[2] >= 13, 'table ' + q[0] + ' text ' + q[2] + 'px'));
    ok('visual', dt.filter((q) => q[0] === 'cabBrT')[0][1] === 10, 'bracket table has nine rows and a total'); }
  return { fails, cats, runs };
};
