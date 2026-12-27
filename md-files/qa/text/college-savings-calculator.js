/* FINAL GATE script for college-savings-calculator (md-files/qa/final.js).
   textVsTool: numbers in the page content (lead, worked example, sample table, FAQ) re-derived by DRIVING THE TOOL.
   extremes:   closed forms (zero return / zero growth, whole-bill grants, college now, huge amounts, odd values) independent of the page engine.
   visual:     the chart drawn from the DOM (bars, text size, marker) and tables inside their card. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const num = (t) => { const m = String(t).replace(/[,$]/g, '').replace(/\u2212/g, '-').match(/-?\d+\.?\d*/); return m ? parseFloat(m[0]) : NaN; };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const d0 = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};return {big:g("colBig"),sub:g("colSub"),tip:g("colTip"),hint:g("colHint"),body:vis("colBody")?"yes":"none",mval:g("colMVal"),year:rows("colYearT"),mon:rows("colMonT"),num:rows("colNumT"),acct:rows("colAcctT"),loan:rows("colLoanT"),typeNote:g("colTypeNote"),ageNote:g("colAgeNote"),notes:[].map.call(document.querySelectorAll("#colNotes li"),function(l){return l.textContent}).join(" | ")}})())';
  const set = (id, v) => '__qa.set("' + id + '",' + JSON.stringify(String(v)) + ')', seg = (id, v) => '__qa.seg("' + id + '","' + v + '")';
  const go = async (o) => {
    const js = ['document.getElementById("colClear").click()', '(function(){var a=document.getElementById("colAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', set('colType', o.type || 'inst'), seg('colAcct', o.acct || 'p529'), seg('colKeep', o.keep ? 'yes' : 'no')];
    [['age', 'colAge'], ['sav', 'colSav'], ['mon', 'colMon'], ['ret', 'colRet'], ['own', 'colOwn'], ['yrs', 'colYrs'], ['startAge', 'colStartAge'], ['g', 'colGrow'], ['grants', 'colGrant'], ['tax', 'colTax'], ['loan', 'colLoan'], ['loanY', 'colLoanY'], ['goal', 'colGoal']].forEach((p) => { if (o[p[0]] !== undefined) js.push(set(p[1], o[p[0]])); });
    await ctx.eval(js.join(';') + ';1'); runs++; return JSON.parse(await ctx.eval(READ));
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (cat, txt, s, tag) => ok(cat, txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const N = (s) => { const m = {}; s.num.forEach((r) => { m[r[0]] = r[1]; }); return m; };

  /* ======== 1. textVsTool ======== */
  const ex = await go({ age: 5, sav: 10000, mon: 250 }), nx = N(ex);
  has('textVsTool', H, num(ex.big) + '%', 'lead share'); has('textVsTool', H, 'a ' + nx['The bill when it is paid'] + ' bill', 'lead bill'); has('textVsTool', H, 'Saving $250 a month with $10,000 already saved for a 5-year-old', 'lead scenario');
  has('textVsTool', C, 'The whole four-year bill ' + nx['The bill when it is paid'], 'worked example bill'); has('textVsTool', C, 'Money in the account when college starts (6% a year) ' + nx['Money in the account when college starts'], 'worked example at start');
  has('textVsTool', C, 'Paid from the account ' + nx['Paid from the account'], 'worked example paid'); has('textVsTool', C, 'Still to find ' + nx['Still to find'], 'worked example gap'); has('textVsTool', C, 'Share covered ' + num(ex.big) + '%', 'worked example share');
  has('textVsTool', C, 'First year’s bill, 13 years from now ' + ex.year[0][1], 'worked example first year'); has('textVsTool', C, 'Yearly cost today (2026-27) $32,030', 'worked example cost today');
  has('textVsTool', C, 'falls short from year ' + (ex.year.findIndex((r) => num(r[4]) > 0) + 1), 'FAQ first short year'); has('textVsTool', C, 'the account holds ' + nx['Money in the account when college starts'] + ' when college starts', 'FAQ account at start');
  { const s = await go({ age: 5, sav: 10000 }); const r100 = s.mon.filter((r) => /100%/.test(r[0]))[0]; has('textVsTool', C, 'would need ' + r100[1] + ' a month instead of $250', 'worked example solve');
    const l = await go({ age: 5, sav: 10000, mon: 250, loan: 7, loanY: 10 }); const L = {}; l.loan.forEach((r) => { L[r[0]] = r[1]; }); has('textVsTool', C, 'A 7% loan for the gap over 10 years would cost ' + L['Monthly payment'] + ' a month', 'worked example loan'); }
  for (const a of [0, 3, 6, 9, 12, 15, 17]) { const s = await go({ age: a }); const r = s.mon.filter((q) => /100%/.test(q[0]))[0]; has('textVsTool', C, a + ' ' + (18 - a) + ' ' + r[1], 'sample table age ' + a); }
  { const a0 = await go({ age: 0 }), a10 = await go({ age: 10 }), a15 = await go({ age: 15 }); const v = (s, p) => s.mon.filter((q) => q[0] === 'Cover ' + p + '% of the bill')[0][1];
    has('textVsTool', C, 'a newborn needs ' + v(a0, 100) + ' a month, a 10-year-old ' + v(a10, 100) + ' and a 15-year-old ' + v(a15, 100), 'FAQ monthly by age'); has('textVsTool', C, 'Covering half the bill takes ' + v(a0, 50) + ' a month from birth', 'FAQ half'); has('textVsTool', C, 'A 15-year-old with nothing saved needs ' + v(a15, 100) + ' a month to cover the whole bill at a public in-state college, against ' + v(a10, 100) + ' at age 10', 'FAQ late start');
    has('textVsTool', C, 'a newborn needs ' + v(a0, 100) + ' a month for a full public in-state bill, a 15-year-old ' + v(a15, 100), 'idea section'); }
  { const t = await go({ age: 5, sav: 10000, mon: 250, tax: 22 }), t0 = await go({ age: 5, sav: 10000, mon: 250 }); const tx = await go({ age: 5, sav: 10000, mon: 250, acct: 'taxable', tax: 22 });
    const a = num(t.acct[0][1]), b = num(tx.acct[1][1]); has('textVsTool', C, 'holds ' + d0(a - b) + ' less when college starts (' + d0(b) + ' against ' + d0(a) + ')', 'FAQ 529 vs taxable'); near('textVsTool', a, num(N(t0)['Money in the account when college starts']), 0.51, '529 row equals the plain run'); }
  for (const [ty, cost, g] of [['inst', 32030, '3.4'], ['outst', 52470, '3.6'], ['priv', 67610, '3.8'], ['two', 22000, '3.4']]) { const s = await go({ age: 8, type: ty }); has('textVsTool', s.typeNote, d0(cost) + ' a year in 2026-27', 'type note cost ' + ty); has('textVsTool', s.typeNote, 'rising ' + g + '% a year', 'type note growth ' + ty); has('textVsTool', C, d0(cost), 'costs in the text ' + ty); has('textVsTool', C, g + '%', 'growth in FAQ ' + ty + ' (' + g + ')'); }
  has('textVsTool', C, 'Public four-year, in-state $12,290 $14,430 $5,310 $32,030', 'budget table in-state'); has('textVsTool', C, 'Private nonprofit four-year $46,350 $16,570 $4,690 $67,610', 'budget table private');
  has('textVsTool', C, 'up to $35,000 in total', 'Roth rollover limit'); has('textVsTool', C, '$19,000 per person', 'gift exclusion 2026'); has('textVsTool', C, 'up to $95,000 at once', 'five-year election');

  /* ======== 2. extremes: closed forms ======== */
  { const z = await go({ age: 8, type: 'priv', sav: 5000, mon: 100, ret: 0, g: 0 }), n = N(z); near('extremes', num(n['Money in the account when college starts']), 5000 + 100 * 12 * 10, 0.51, 'zero return: sums'); near('extremes', num(n['The bill when it is paid']), 67610 * 4, 0.51, 'zero growth: bill'); near('extremes', num(n['Still to find']), 67610 * 4 - 17000, 0.51, 'zero return gap'); }
  { const z = await go({ age: 0, type: 'two', sav: 10000, ret: 6, g: 0 }), n = N(z); near('extremes', num(n['Money in the account when college starts']), 10000 * Math.pow(1.06, 18), 0.51, 'closed form 18 years'); near('extremes', num(n['The bill when it is paid']), 44000, 0.51, 'two-year college bill'); ok('extremes', z.year.length === 2, 'two-year college has two year rows: ' + z.year.length); }
  { const z = await go({ age: 5, sav: 2000000 }); ok('extremes', num(z.big) === 100 && /pays every bill/.test(z.tip), 'a very large account pays everything: ' + z.big + ' ' + z.tip); ok('extremes', z.mon.every((r) => r[1] === 'Already covered'), 'all monthly rows say already covered: ' + JSON.stringify(z.mon)); }
  { const z = await go({ age: 6, grants: 1000000 }); ok('extremes', z.body === 'yes' && /Grants and scholarships cover the whole bill/.test(z.sub), 'grants above every bill: ' + z.sub); ok('extremes', !/NaN|Infinity|undefined/.test(JSON.stringify(z)), 'clean output with huge grants'); }
  { const z = await go({ age: 18, sav: 20000, mon: 300 }); ok('extremes', z.body === 'yes' && /College starts now/.test(z.ageNote), 'college starts now: ' + z.ageNote); near('extremes', num(N(z)['Money in the account when college starts']), 20000, 0.51, 'college now: nothing grows'); ok('extremes', z.mon.every((r) => r[1] === 'Not possible' || r[1] === 'Already covered'), 'college now cells'); }
  { const z = await go({ age: 18, sav: 20000, mon: 300, keep: true }); ok('extremes', z.body === 'yes' && !/NaN/.test(JSON.stringify(z)), 'college now, keep saving stays clean'); }
  { const z = await go({ age: 0, type: 'own', own: 5000000, mon: 9000 }); ok('extremes', z.body === 'yes' && !/NaN|Infinity|undefined/.test(JSON.stringify(z)), 'five million a year stays clean: ' + z.big); }
  { const z = await go({ age: 17, mon: 500 }); ok('extremes', z.body === 'yes' && num(z.big) >= 0 && num(z.big) <= 100, 'age 17: ' + z.big); }
  { const z = await go({ age: 9, startAge: 22, yrs: 1 }); ok('extremes', z.year.length === 1 && /Age 22/.test(z.year[0][0]), 'one year at age 22: ' + JSON.stringify(z.year)); }
  { const z = await go({ age: 9, sav: 1 }); ok('extremes', z.body === 'yes' && num(z.big) >= 0, 'one dollar saved: ' + z.big); }
  { const z = await go({ age: 9, ret: 40 }); ok('extremes', z.body === 'yes' && !/NaN|Infinity/.test(JSON.stringify(z)), 'a 40% return stays clean'); }
  { const z = await go({ age: 'abc' }); ok('extremes', z.body === 'none' && /plain number/.test(z.hint + z.sub + z.ageNote), 'text in the age explains itself: ' + z.sub); }
  { for (const a of [0, 1, 2, 17]) { const z = await go({ age: a, mon: 250 }); ok('extremes', z.body === 'yes' && z.year.length === 4 && !/NaN/.test(JSON.stringify(z)), 'age ' + a + ' draws four years'); } }

  /* ======== 3. visual ======== */
  { await go({ age: 5, sav: 10000, mon: 250 });
    const m = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#colChart svg");if(!sv)return null;var r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal,sc=r.width/vb.width,min=99,out=0;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(t.getAttribute("font-size")||getComputedStyle(t).fontSize)*sc;if(f<min)min=f;var b=t.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)out++});var bars=[].map.call(sv.querySelectorAll(".col-bill"),function(x){return +x.getBoundingClientRect().height});return {min:min,out:out,w:r.width,bars:bars,short:sv.querySelectorAll(".col-short").length,line:sv.querySelectorAll(".col-line").length,start:sv.querySelectorAll(".col-start").length,svgs:document.querySelectorAll("#colBody svg").length,over:[].filter.call(document.querySelectorAll("#colBody table"),function(t){return t.parentNode.scrollWidth>t.parentNode.clientWidth+1}).length}})())'));
    ok('visual', !!m, 'chart drawn'); if (m) {
      ok('visual', m.svgs === 1, 'one picture in the result: ' + m.svgs); ok('visual', m.min >= 11, 'chart text ' + m.min.toFixed(1) + 'px'); ok('visual', m.out === 0, m.out + ' labels outside the picture'); ok('visual', m.w > 200, 'width ' + m.w); ok('visual', m.over === 0, m.over + ' tables wider than their box');
      ok('visual', m.bars.length === 4, 'four bill bars: ' + m.bars.length); if (m.bars.length === 4) { ok('visual', m.bars[0] < m.bars[1] && m.bars[1] < m.bars[2] && m.bars[2] < m.bars[3], 'bars rise with price growth: ' + m.bars.join(',')); near('visual', m.bars[3] / m.bars[0], Math.pow(1.034, 3), 0.01, 'bar heights follow the growth'); }
      ok('visual', m.short === 1, 'one red marker for the first short year: ' + m.short); ok('visual', m.start >= 1, 'college-start marker drawn'); } }
  { const s = await go({ age: 5, sav: 10000, mon: 250 }); ok('visual', s.mval === s.big, 'sticky bar equals headline: ' + s.mval + ' vs ' + s.big);
    const dt = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#colBody table"),function(t){var td=t.querySelector("td");return [t.id,t.querySelectorAll("tbody tr").length,td?parseFloat(getComputedStyle(td).fontSize):99]}))'));
    ok('visual', dt.length >= 3, 'tables shown: ' + dt.length); dt.forEach((q) => ok('visual', q[2] >= 13, 'table ' + q[0] + ' text ' + q[2] + 'px'));
    const red = await ctx.eval('document.querySelectorAll("#colYearT tr.col-short").length'); ok('visual', red === 3 || red === 4, 'red rows for short years: ' + red); }
  { await go({ age: 5, sav: 500000 }); const g = JSON.parse(await ctx.eval('JSON.stringify({short:document.querySelectorAll("#colChart .col-short").length,red:document.querySelectorAll("#colYearT tr.col-short").length})')); ok('visual', g.short === 0 && g.red === 0, 'a fully covered plan shows nothing in red: ' + JSON.stringify(g)); }
  return { fails, cats, runs };
};
