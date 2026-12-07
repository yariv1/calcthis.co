/* FINAL GATE script for credit-card-payoff-calculator (md-files/qa/final.js).
   textVsTool: every number written in the page content re-derived by DRIVING THE TOOL and compared with a month-by-month run typed here.
   extremes:   zero rate, one cent, huge balance, never paid off, 20 cards, 100 years, promo longer than the debt, fee as large as the loan.
   visual:     chart lines, road map bars, share bar, tables, sticky bar and text size re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const moneys = (t) => (String(t).replace(/,/g, '').match(/\$\d+(?:\.\d+)?/g) || []).map((x) => parseFloat(x.slice(1)));
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x);
  const words = (n) => { const y = Math.floor(n / 12), m = n % 12, o = []; if (y) o.push(y + (y === 1 ? ' year' : ' years')); if (m || !y) o.push(m + (m === 1 ? ' month' : ' months')); return o.join(' '); };
  /* one debt, fixed or formula payment, typed here */
  const one = (bal, apr, pay, formula, promoM) => { let b = bal, m = 0, int = 0, first = null; while (b > 0 && m < 1200) { m++; const i = b * (m <= (promoM || 0) ? 0 : apr) / 1200, o = b + i; const x = Math.min(o, formula ? formula(o, i) : pay); if (first === null) first = x; b = o - x; if (b < 0.005) b = 0; int += i; } return { n: m, int, first, left: b }; };
  const INT1 = (o, i) => Math.max(25, i + (o - i) / 100);
  const payFor = (bal, apr, n) => { const j = apr / 1200; return bal * j / (1 - Math.pow(1 + j, -n)); };

  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'return {big:g("cdBig"),sub:g("cdSub"),tip:g("cdTip"),hint:g("cdHint"),mval:g("cdMVal"),barNote:g("cdBarNote"),meth:rows("cdMethT"),card:rows("cdCardT"),trap:rows("cdTrapT"),tr:rows("cdTrT"),trNote:g("cdTrNote"),ln:rows("cdLnT"),lnVis:vis("cdLnWrap"),trVis:vis("cdTrWrap"),sch:rows("cdSchT"),body:vis("cdBody"),copy:g("cdCopyTxt"),cards:document.querySelectorAll("#cdCards .cd-card").length,mn1:(function(){var e=document.querySelector("[id^=cdMN]");return e?e.textContent:""})()}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("cdClear")', '(function(){var a=document.getElementById("cdAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("cdMode","' + (o.mode || 'budget') + '")', '__qa.seg("cdOrder","' + (o.order || 'high') + '")'];
    o.cards.forEach((c, k) => { const n = k + 1; if (k) js.push('__qa.click("cdAddCard")'); js.push('__qa.set("cdB' + n + '","' + c[0] + '")', '__qa.set("cdR' + n + '","' + c[1] + '")'); if (c[2] !== undefined) js.push('__qa.set("cdM' + n + '","' + c[2] + '")'); if (c[3]) js.push('__qa.set("cdF' + n + '","' + c[3] + '")'); });
    if (o.lk) js.push('__qa.seg("cdLK","' + o.lk + '")');
    Object.keys(o).forEach((k) => { if (/^cd/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');

  /* ======== 1. textVsTool ======== */
  {
    const A = one(8000, 18, 200), a = await go({ cards: [['8000', '18', '0']], cdBud: 200 });
    ok('textVsTool', a.big === words(A.n), 'tool 200 a month ' + a.big); near('textVsTool', moneys(a.sub)[1], A.int, 0.005, 'tool interest 200'); has(H, words(A.n), 'lead time'); has(H, $$(A.int), 'lead interest'); has(C, words(A.n), 'faq time'); has(C, $$(A.int), 'example interest 200'); has(C, $$(200 - 120), 'first month principal'); has(C, $$(120), 'first month interest');
    const B = one(8000, 18, 300), b = await go({ cards: [['8000', '18', '0']], cdBud: 300 });
    ok('textVsTool', b.big === words(B.n), 'tool 300 a month ' + b.big); near('textVsTool', moneys(b.sub)[1], B.int, 0.005, 'tool interest 300'); has(C, words(B.n), 'time 300'); has(C, $$(B.int), 'interest 300');
    const p24 = payFor(8000, 18, 24), c = await go({ mode: 'time', cards: [['8000', '18', '0']], cdYears: 2 });
    near('textVsTool', money(c.big), p24, 0.01, 'tool 24 month payment'); has(C, $$(p24), '24 month payment'); has(C, $$(p24 * 24 - 8000), '24 month interest'); near('textVsTool', moneys(c.sub)[0], p24 * 24 - 8000, 0.3, 'tool 24 month interest');
    const M = one(8000, 18, 0, INT1), d = await go({ mode: 'min', cards: [['8000', '18']] });
    ok('textVsTool', d.big === words(M.n), 'tool minimums ' + d.big); near('textVsTool', moneys(d.sub)[1], M.int, 0.005, 'tool minimum interest'); has(C, words(M.n), 'minimum time'); has(C, $$(M.int), 'minimum interest'); has(C, $$(M.first), 'first minimum');
    const p36 = payFor(8000, 18, 36), e = await go({ mode: 'time', cards: [['8000', '18', '0']], cdYears: 3 });
    near('textVsTool', money(e.big), p36, 0.01, 'tool 36 month payment'); has(C, $$(p36), '36 payment'); has(C, $$(p36 * 36 - 8000), '36 interest');
    /* issuer table */
    const I = 5000 * 24 / 1200, exp = { chase: Math.max(40, (5000 + I) / 100 + I), citid: Math.max(41, Math.round((5000 + I) / 100) + I), citis: Math.max(20, Math.round((5000 + I) / 100) + I), amex: Math.max(I + 50, (5000 + I) / 50, 40) };
    for (const k of Object.keys(exp)) { const r = await go({ cards: [['5000', '24', undefined, k]], cdBud: 400 }); near('textVsTool', money(r.mn1.slice(r.mn1.indexOf('Next payment'))), exp[k], 0.005, 'tool next minimum ' + k); has(C, $$(exp[k]), 'issuer table ' + k); }
    /* three cards, both orders */
    const three = [['1500', '15', '40'], ['6000', '24.99', '150'], ['4000', '19.99', '100']];
    const f = await go({ cards: three, cdBud: 500 });
    const hiI = money(f.meth[1][2]), smI = money(f.meth[2][2]);
    has(C, $$(hiI), 'highest rate interest'); has(C, $$(smI), 'snowball interest'); has(C, $$(smI - hiI), 'difference in FAQ'); near('textVsTool', hiI, 3353.12, 0.005, 'highest rate anchor'); near('textVsTool', smI, 3888.22, 0.005, 'snowball anchor'); has(C, 'Month ' + f.meth[1][3].replace('Month ', ''), 'first card month high'); has(C, f.meth[2][3], 'first card month small');
    /* transfer */
    const g = await go({ cards: [['8000', '18', '0']], cdBud: 300, cdTR: 0, cdTM: 18, cdTF: 3 });
    const T = (() => { let x = 8240, m = 0, int = 0; while (x > 0) { m++; const i = m <= 18 ? 0 : x * 0.015; x = x + i - Math.min(x + i, 300); if (x < 0.005) x = 0; int += i; } return { n: m, int }; })();
    near('textVsTool', money(g.tr[2][2]), 240, 0.005, 'tool fee'); near('textVsTool', money(g.tr[3][2]), T.int + 240, 0.01, 'tool interest and fee'); has(C, $$(240), 'fee text'); has(C, $$(T.int + 240), 'transfer cost text'); has(C, words(T.n), 'transfer time text'); has(C, $$(8240 / 18), 'clear inside promo text');
    /* consolidation loan */
    const h = await go({ cards: [['8000', '18', '0']], cdBud: 300, cdLR: 11, cdLT: 36, cdLF: 240 });
    const lp = payFor(8000, 11, 36); near('textVsTool', money(h.ln[2][2]), lp, 0.005, 'tool loan payment'); near('textVsTool', money(h.ln[4][2]), lp * 36 - 8000 + 240, 0.02, 'tool loan cost'); has(C, $$(lp), 'loan payment text'); has(C, $$(lp * 36 - 8000 + 240), 'loan cost text'); has(C, h.ln[1][2], 'loan APR text');
    let lo = 0, hi = 1; for (let k = 0; k < 80; k++) { const j = (lo + hi) / 2; const pv = lp * (1 - Math.pow(1 + j, -36)) / j; if (pv > 7760) lo = j; else hi = j; } near('textVsTool', parseFloat(h.ln[1][2]), hi * 1200, 0.006, 'loan APR against annuity formula');
  }

  /* ======== 2. extremes ======== */
  {
    const z = await go({ cards: [['1200', '0', '0']], cdBud: 100 }); ok('extremes', z.big === '1 year', 'zero rate ' + z.big); near('extremes', moneys(z.sub)[1], 0, 0.005, 'zero rate interest');
    const t = await go({ cards: [['0.01', '18']], cdBud: 10 }); ok('extremes', t.body && t.big === '1 month', 'one cent ' + t.big);
    const one1 = await go({ cards: [['500', '100', '0']], cdBud: 10000 }); ok('extremes', one1.big === '1 month', 'overpaying ends in a month ' + one1.big); near('extremes', money(one1.sch[1][1]), 500 + 500 / 12, 0.005, 'last payment is only what is owed');
    const never = await go({ cards: [['10000', '24', '0']], cdBud: 200 }); ok('extremes', never.big === 'Over 100 years' && never.body, 'interest equals payment: ' + never.big); near('extremes', money(never.trap[2][1]), payFor(10000, 24, 36), 0.02, 'rescue payment');
    const huge = await go({ cards: [['900000000', '20', '0']], cdBud: 100000000 }); const U = one(900000000, 20, 100000000); ok('extremes', huge.big === words(U.n), 'huge balance ' + huge.big);
    const cen = await go({ mode: 'time', cards: [['1000', '12', '0']], cdYears: 100 }); ok('extremes', cen.body, '100 years answers'); near('extremes', money(cen.big), payFor(1000, 12, 1200), 0.02, '100 year payment');
    const many = []; for (let k = 0; k < 20; k++) many.push(['1000', String(10 + k), '0']);
    const t0 = Date.now(); const m = await go({ cards: many, cdBud: 1000 }); ok('extremes', m.cards === 20 && m.card.length === 21, '20 cards listed ' + m.card.length); ok('extremes', Date.now() - t0 < 15000, '20 cards answer in time ' + (Date.now() - t0));
    ok('extremes', /^1\. Card 20/.test(m.card[1][0]), 'highest rate is paid off first: ' + m.card[1][0]);
    const long = await go({ cards: [['1000', '25', '0']], cdBud: 100, cdTR: 0, cdTM: 120, cdTF: 0 }); near('extremes', money(long.tr[3][2]), 0, 0.005, 'promo longer than the debt costs nothing');
    const fee = await go({ cards: [['1000', '25', '0']], cdBud: 100, cdLR: 10, cdLT: 12, cdLF: 1000 }); ok('extremes', fee.body && !fee.lnVis && /fee must be less/.test(fee.hint), 'fee as large as the loan is explained ' + fee.hint);
    const l0 = await go({ cards: [['1200', '25', '0']], cdBud: 100, cdLR: 0, cdLT: 12 }); near('extremes', money(l0.ln[2][2]), 100, 0.005, 'zero rate loan'); ok('extremes', parseFloat(l0.ln[1][2]) === 0, 'zero loan APR ' + l0.ln[1][2]);
    const lsmall = await go({ lk: 'pay', cards: [['10000', '25', '0']], cdBud: 400, cdLR: 12, cdLP: 100 }); ok('extremes', !lsmall.lnVis && /would not clear the loan/.test(lsmall.hint) && lsmall.body, 'loan payment equal to interest ' + lsmall.hint);
    const only = await go({ cards: [['1000', '25']] }); ok('extremes', !only.body && only.big === '—', 'no payment, no result');
  }

  /* ======== 3. visual ======== */
  {
    const a = await go({ cards: [['1500', '15', '40'], ['6000', '24.99', '150'], ['4000', '19.99', '100']], cdBud: 500 });
    const cv = JSON.parse(await ctx.eval('JSON.stringify((function(){var sv=document.querySelector("#cdChart svg"),r=sv.getBoundingClientRect(),sc=r.width/sv.viewBox.baseVal.width,min=99;[].forEach.call(sv.querySelectorAll("text"),function(t){var f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f<min)min=f});var p=function(c){var e=sv.querySelector("."+c);if(!e)return null;return e.getAttribute("points").split(" ").map(function(q){return q.split(",").map(Number)})};return {min:min,w:r.width,plan:p("cd-l-plan"),oth:p("cd-l-other"),mn:p("cd-l-min")}})())'));
    ok('visual', cv.min >= 11, 'chart text renders at ' + cv.min.toFixed(1) + 'px'); ok('visual', cv.w > 200, 'chart width ' + cv.w);
    ok('visual', !!(cv.plan && cv.oth && cv.mn), 'three lines drawn');
    const L = 58, pw = 340 - L - 12, plan = cv.plan, last = plan[plan.length - 1], mnLast = cv.mn[cv.mn.length - 1];
    near('visual', last[1], 198, 0.11, 'plan ends at zero'); near('visual', plan[0][1], 14, 0.11, 'plan starts at the top'); near('visual', mnLast[0], 328, 0.11, 'longest path reaches the right edge');
    const T = (mnLast[0] - L) / pw; near('visual', (last[0] - L) / (mnLast[0] - L) > 0 ? 1 : 0, 1, 0, 'plan has positive length');
    const trapM = a.trap[1][2], yrs = (t) => { const y = t.match(/(\d+) year/), m = t.match(/(\d+) month/); return (y ? +y[1] * 12 : 0) + (m ? +m[1] : 0); };
    near('visual', (last[0] - L) / pw, yrs(a.big) / yrs(trapM) * T, 0.002, 'plan length is to scale against minimums');
    const road = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cdRoad .cd-road"),function(r){var t=r.querySelector(".cd-track").getBoundingClientRect().width;return {end:+r.getAttribute("data-end"),w:r.querySelector(".cd-base").getBoundingClientRect().width/t*100,spare:[].map.call(r.querySelectorAll(".cd-spare"),function(s){return s.getBoundingClientRect().width/t*100})}}))'));
    const N = yrs(a.big); road.forEach((r, k) => near('visual', r.w, r.end / N * 100, 0.4, 'road bar ' + k + ' to scale'));
    ok('visual', road.every((r) => r.spare.length >= 1), 'every card gets spare money at some point');
    near('visual', road.reduce((s, r) => s + r.spare.reduce((x, y) => x + y, 0), 0), 100, 6, 'spare money segments cover the timeline once');
    const share = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cdBar i"),function(i){return i.getBoundingClientRect().width/i.parentNode.getBoundingClientRect().width*100}))'));
    const sm = moneys(a.sub), intS = sm[1] / sm[2] * 100; near('visual', share[1], intS, 0.6, 'interest share'); near('visual', share[0], 100 - intS, 0.6, 'principal share');
    near('visual', parseFloat(a.mval), yrs(a.big) / 12, 0.06, 'sticky bar equals headline');
    const fs = await ctx.eval('Math.min.apply(null,[].map.call(document.querySelectorAll("#cdBody td,#cdBody th,#cdBody p,#cdBody li"),function(e){return e.offsetParent?parseFloat(getComputedStyle(e).fontSize):99}))'); ok('visual', fs >= 13, 'result text >= 13px: ' + fs);
    const colR = JSON.parse(await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#cdSchT tbody tr"),function(r){return Math.round(r.children[3].getBoundingClientRect().right)}))')); ok('visual', Math.max.apply(null, colR) - Math.min.apply(null, colR) <= 1, 'number column aligned');
    await go({ cards: [['1500', '15', '40'], ['6000', '24.99', '150']], cdBud: 500, cdTR: 0, cdTM: 12, cdTF: 3, cdLR: 11, cdLT: 36, cdLF: 240 });
    const cut = await ctx.eval('[].filter.call(document.querySelectorAll("#cdBody td"),function(t){if(!t.offsetParent||t.textContent.indexOf(" ")>=0)return false;var r=document.createRange();r.selectNodeContents(t);return r.getClientRects().length>1}).map(function(t){return t.textContent}).join("|")'); ok('visual', !cut, 'numbers broken across lines: ' + cut);
    const hd = await ctx.eval('[].filter.call(document.querySelectorAll("#cdBody th"),function(t){if(!t.offsetParent||!t.firstChild)return false;return t.textContent.split(" ").some(function(w){var r=document.createRange(),n=t.firstChild,i=t.textContent.indexOf(w);r.setStart(n,i);r.setEnd(n,i+w.length);var tops={};[].forEach.call(r.getClientRects(),function(q){tops[Math.round(q.top)]=1});return w.indexOf("-")<0&&Object.keys(tops).length>1})}).map(function(t){return t.textContent}).join("|")'); ok('visual', !hd, 'heading words broken apart: ' + hd);
    const wd = await ctx.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth'); ok('visual', wd <= 0, 'no horizontal scroll');
    const over = await ctx.eval('[].filter.call(document.querySelectorAll("#cdBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).map(function(t){return t.id}).join()'); ok('visual', !over, 'tables wider than their card: ' + over);
    const broke = await ctx.eval('[].filter.call(document.querySelectorAll("#cdLnT td,#cdMethT td,#cdTrT td"),function(t){return t.getBoundingClientRect().height>72}).map(function(t){return t.textContent}).join("|")'); ok('visual', !broke, 'cells broken into many lines: ' + broke);
    ok('visual', /calcthis\.co\/credit-card-payoff-calculator/.test(a.copy) && a.copy.indexOf(a.sub.match(/\$[\d,]+\.\d\d(?=, total)/)[0]) >= 0, 'copy text carries the numbers');
  }
  return { fails, cats, runs };
};
