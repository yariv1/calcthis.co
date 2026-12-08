/* FINAL GATE script for the two payoff pages (md-files/qa/final.js).
   textVsTool: the numbers written in the page content re-derived by DRIVING THE TOOL and compared with sums typed here.
   extremes:   zero rate, a payment below the interest, 100 years, tiny and huge balances, one month left, very long terms.
   visual:     squares, chart lines, share bar, tables, sticky bar, text size and page width re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $$ = (x) => '$' + f2(x);
  /* plain month by month sum */
  const pay = (B, rate, p, per) => { let bal = B, n = 0, I = 0; const r = rate / 100 / (per || 12); while (bal >= 0.005 && n < 5000) { const it = bal * r; I += it; bal = bal + it - Math.min(p, bal + it); n++; if (bal < 0.005) bal = 0; } return { n, I }; };
  const pmt = (B, rate, n) => { const r = rate / 1200; return B * r / (1 - Math.pow(1 + r, -n)); };
  const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
  const CAR = await ctx.eval('!!document.getElementById("lpCar")');
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("lpBig"),sub:g("lpSub"),tip:g("lpTip"),hint:g("lpHint"),mval:g("lpMVal"),note:g("lpLeftNote"),find:g("lpFindNote"),body:document.getElementById("lpBody").style.display,cmp:rows("lpCmpT"),pre:rows("lpPreT"),car:rows("lpCarT"),sch:rows("lpSchT"),now:rows("lpNowT")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("lpClear")', '(function(){var a=document.getElementById("lpAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.set("lpStart","Jan 2027")'];
    js.push('__qa.seg("lpKnow","' + (o.know || 'bal') + '")', '__qa.seg("lpGoal","' + (o.goal || 'when') + '")', '__qa.set("lpFreq","month")', '__qa.set("lpComp","same")', '__qa.seg("lpPre","' + (o.pre || 'no') + '")', '__qa.seg("lpBi","' + (o.bi || 'no') + '")');
    Object.keys(o).forEach((k) => { if (/^lp/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ': page text lacks [' + s + ']');
  const interest = (o) => money(o.sub.slice(o.sub.indexOf('Interest left')));

  /* ======== 1. textVsTool ======== */
  const B = CAR ? 14000 : 20000, RT = CAR ? 7.5 : 9, P = CAR ? 400 : 420;
  const base = await go({ lpBal: B, lpRate: RT, lpPay: P }), s0 = pay(B, RT, P);
  near('textVsTool', interest(base), s0.I, 0.005, 'tool base interest'); ok('textVsTool', base.big === span(s0.n), 'tool base time ' + base.big);
  const plus = await go({ lpBal: B, lpRate: RT, lpPay: P, lpExtra: 100 }), s1 = pay(B, RT, P + 100);
  near('textVsTool', interest(plus), s1.I, 0.005, 'tool +100 interest');
  if (!CAR) {
    has(H, span(s0.n), 'lead time'); has(H, $$(s0.I - s1.I), 'lead saving');
    for (const q of [P, P + 50, P + 100, P + 200]) { const x = pay(B, RT, q); const o = await go({ lpBal: B, lpRate: RT, lpPay: q }); near('textVsTool', interest(o), x.I, 0.005, 'tool ' + q); has(C, $$(x.I), 'example interest ' + q); has(C, span(x.n), 'example time ' + q); }
    const d = await go({ goal: 'date', lpBal: B, lpRate: RT, lpBy: 36 }); near('textVsTool', money(d.big), Math.ceil(pmt(B, RT, 36) * 100) / 100, 0.005, 'tool 36 month payment'); has(C, d.big, 'date payment text');
    has(C, $$(B * 0.09 / 12), 'first month interest'); has(C, $$(420 - B * 0.09 / 12), 'first principal');
    const bi = await go({ bi: 'yes', lpBal: B, lpRate: RT, lpPay: P }), sb = pay(B, RT, 210, 26); near('textVsTool', interest(bi), sb.I, 0.005, 'tool biweekly interest'); has(C, sb.n + ' two-week payments', 'biweekly count'); has(C, $$(sb.I), 'biweekly interest');
    const lu = await go({ lpBal: B, lpRate: RT, lpPay: P, lpLump: 2000 }); const ex = pay(18000, RT, P); has(C, $$(ex.I), 'lump today text');
    const lt = await ctx.eval('JSON.stringify([].map.call(document.querySelectorAll("#lpLumpT tr"),function(r){return [].map.call(r.children,function(c){return c.textContent})}))').then(JSON.parse);
    near('textVsTool', money(lt[1][1]), s0.I - ex.I, 0.005, 'tool lump saving'); has(C, $$(s0.I - money(lt[1][2])), 'spread interest text'); ok('textVsTool', lu.body === '', 'lump run');
    const og = await go({ know: 'orig', lpAmt: 25000, lpRate: 8, lpTerm: 60, lpLeft: 36 }); const op = pmt(25000, 8, 60); has(C, $$(op), 'original payment text'); has(C, $$(money(og.sub)), 'original balance text'); near('textVsTool', money(og.sub), op * (1 - Math.pow(1 + 8 / 1200, -36)) / (8 / 1200), 0.005, 'tool original balance');
    has(C, $$(20000 * 0.09 / 365), 'per day text'); has(C, $$(20000 * 0.09 / 365 * 20), '20 days text');
    const nw = await go({ goal: 'now', lpBal: B, lpRate: RT, lpLast: '2027-03-01', lpOn: '2027-03-21' }); near('textVsTool', money(nw.big), 20000 + 20000 * 0.09 / 365 * 20, 0.005, 'tool payoff 20 days');
    has(C, '$400.00', '2% penalty text');
  } else {
    has(H, span(s0.n), 'lead time'); has(H, (s0.n - s1.n) + ' months sooner', 'lead months sooner');
    for (const q of [400, 450, 500]) { const x = pay(B, RT, q); const o = await go({ lpBal: B, lpRate: RT, lpPay: q }); near('textVsTool', interest(o), x.I, 0.005, 'tool ' + q); has(C, $$(x.I), 'table interest ' + q); has(C, span(x.n), 'table time ' + q); }
    has(C, $$(s0.I - pay(B, RT, 450).I), 'extra 50 saving');
    const d = await go({ goal: 'date', lpBal: B, lpRate: RT, lpBy: 24 }); near('textVsTool', money(d.big), Math.ceil(pmt(B, RT, 24) * 100) / 100, 0.005, 'tool 24 month payment'); has(C, d.big, 'two year text');
    has(C, $$(14000 * 0.075 / 365), 'per day text');
    const v = await go({ lpBal: B, lpRate: RT, lpPay: P, lpCar: 12500 }); near('textVsTool', money(v.car[2][1]), 1500, 0.005, 'tool equity gap'); has(C, '$1,500.00', 'equity text');
    const pr = await go({ know: 'orig', pre: 'yes', lpAmt: 25000, lpRate: 8, lpTerm: 60, lpLeft: 36 });
    const op = pmt(25000, 8, 60), bal = op * (1 - Math.pow(1 + 8 / 1200, -36)) / (8 / 1200), un = (op * 60 - 25000) * 36 * 37 / (60 * 61);
    near('textVsTool', money(pr.pre[1][1]), bal, 0.005, 'tool simple payoff'); near('textVsTool', money(pr.pre[1][2]), op * 36 - un, 0.005, 'tool precomputed payoff'); has(C, $$(bal), 'simple payoff text'); has(C, $$(op * 36 - un), 'precomputed text'); has(C, 'about ' + $$(bal), 'faq balance');
    ['$76.53', '$63.77', '$52.18', '$24.35'].forEach((x, k) => { near('textVsTool', money(x), 90.44 * [66, 55, 45, 21][k] / 78, 0.005, 'Wisconsin row ' + k); has(C, x, 'Wisconsin text ' + k); });
    has(C, '$90.44', 'Wisconsin charge'); has(C, 'longer than 61 months', 'law limit');
  }

  /* ======== 2. extremes ======== */
  { const z = await go({ lpBal: 1200, lpRate: 0, lpPay: 100 }); ok('extremes', z.big === '1 year', 'zero rate 12 payments: ' + z.big); near('extremes', interest(z), 0, 0.005, 'zero rate no interest');
    const one = await go({ lpBal: 50, lpRate: 12, lpPay: 1000 }); ok('extremes', one.big === '1 month', 'one payment: ' + one.big); near('extremes', interest(one), 0.5, 0.005, 'one month interest');
    const low = await go({ lpBal: 100000, lpRate: 12, lpPay: 1000 }); ok('extremes', low.big === 'Over 100 years', 'payment equal to interest never ends: ' + low.big); ok('extremes', /5 years, pay \$/.test(low.tip), 'offers a payment: ' + low.tip); near('extremes', money(low.tip.split('5 years')[1]), Math.ceil(pmt(100000, 12, 60) * 100) / 100, 0.005, 'five year payment');
    const huge = await go({ lpBal: 1000000000, lpRate: 100, lpPay: 1000000000 }); ok('extremes', huge.body === '', 'huge answers ' + huge.big);
    const tiny = await go({ lpBal: 0.01, lpRate: 5, lpPay: 0.01 }); ok('extremes', tiny.body === '' && tiny.big.length > 0, 'tiny answers ' + tiny.big);
    const long = await go({ know: 'orig', lpAmt: 500000, lpRate: 7, lpTerm: 600, lpLeft: 600 }); near('extremes', money(long.sub), 500000, 0.005, 'all months left = full amount'); ok('extremes', long.big === '50 years', '50 years: ' + long.big);
    const last = await go({ know: 'orig', lpAmt: 12000, lpRate: 6, lpTerm: 12, lpLeft: 1 }); near('extremes', money(last.sub), pmt(12000, 6, 12) / (1 + 0.005), 0.005, 'one month left balance'); ok('extremes', last.big === '1 month', 'one month left: ' + last.big);
    const over = await go({ know: 'orig', lpAmt: 12000, lpRate: 6, lpTerm: 12, lpLeft: 13 }); ok('extremes', over.body === 'none' && /more than/.test(over.hint), 'left above term: ' + over.hint);
    const past = await go({ goal: 'date', lpBal: 5000, lpRate: 6, lpBy: 'Jan 2020' }); ok('extremes', past.body === 'none' && /before your next payment/.test(past.hint), 'past month: ' + past.hint);
    const fr = await go({ lpBal: 20000, lpPay: 415.17, lpRate: '' }); ok('extremes', fr.body === 'none', 'no rate, no result');
    await ctx.eval('__qa.click("lpFindBtn");__qa.set("lpFindM","60")'); const fr2 = await read(); ok('extremes', /about (8\.9|9)\d*% a year/.test(fr2.find), 'rate found from payment: ' + fr2.find);
    await ctx.eval('__qa.click("lpUseRate")'); const fr3 = await read(); ok('extremes', fr3.big === '5 years', 'rate used: ' + fr3.big);
    await ctx.eval('__qa.set("lpFindM","10")'); const fr4 = await read(); ok('extremes', /less than the balance/.test(fr4.find), 'impossible rate explained: ' + fr4.find);
    await ctx.eval('__qa.click("lpFindBtn")');
  }

  /* ======== 3. visual ======== */
  { const v = await go({ lpBal: 230000, lpRate: 6, lpPay: 1500, lpExtra: 500 });
    const m = await ctx.eval('JSON.stringify((function(){var c=document.querySelectorAll("#lpGrid .lp-cells i"),cut=document.querySelectorAll("#lpGrid .lp-cells i.lp-cut").length;var p=document.querySelector("#lpChart .lp-l-plan").getAttribute("points").trim().split(" "),b=document.querySelector("#lpChart .lp-l-base").getAttribute("points").trim().split(" ");var x=function(s){return +s.split(",")[0]},y=function(s){return +s.split(",")[1]};var bar=document.getElementById("lpBar").getBoundingClientRect().width,pi=document.querySelector("#lpBar .lp-i").getBoundingClientRect().width;var sizes=[].map.call(document.querySelectorAll("#lpChart svg text"),function(t){var s=t.closest("svg");return parseFloat(t.getAttribute("font-size"))*s.getBoundingClientRect().width/s.viewBox.baseVal.width});var over=[].filter.call(document.querySelectorAll("#lpBody table"),function(t){return t.offsetParent&&t.getBoundingClientRect().width>t.parentNode.clientWidth+1}).length;return {n:c.length,cut:cut,planEnd:x(p[p.length-1]),baseEnd:x(b[b.length-1]),x0:x(p[0]),planY:y(p[p.length-1]),baseY:y(b[b.length-1]),share:pi/bar,min:Math.min.apply(null,sizes),over:over,gap:!!document.querySelector("#lpChart .lp-gap"),sw:document.documentElement.scrollWidth,vw:window.innerWidth,cellW:c[0].getBoundingClientRect().width}})())').then(JSON.parse);
    ok('visual', m.n === 292, 'one square per payment as now: ' + m.n); ok('visual', m.cut === 292 - 172, 'cut squares ' + m.cut);
    near('visual', (m.planEnd - m.x0) / (m.baseEnd - m.x0), 172 / 292, 0.01, 'chart lines end in proportion');
    near('visual', m.planY, m.baseY, 0.5, 'both lines end at zero'); ok('visual', m.gap, 'saved area is shaded');
    near('visual', m.share, 113122.63 / (230000 + 113122.63), 0.01, 'interest share of the bar');
    ok('visual', m.min >= 11, 'chart text size ' + m.min); ok('visual', m.over === 0, 'tables inside the card: ' + m.over); ok('visual', m.sw <= m.vw, 'page width ' + m.sw); ok('visual', m.cellW >= 7, 'squares visible ' + m.cellW);
    ok('visual', v.mval === '14y 4m', 'sticky bar ' + v.mval + ' for ' + v.big);
    const big = await go({ lpBal: 900000, lpRate: 6, lpPay: 4600 });
    const q = await ctx.eval('JSON.stringify([document.querySelectorAll("#lpGrid .lp-cells i").length,document.getElementById("lpGridNote").textContent])').then(JSON.parse);
    ok('visual', q[0] <= 360 && /stands for/.test(q[1]), 'long loans group squares: ' + q[0] + ' ' + q[1]); ok('visual', big.sch.length === 25, 'schedule shows 24 rows first');
    if (CAR) {
      await go({ lpBal: 14000, lpRate: 7.5, lpPay: 400, lpCar: 12500, lpDrop: 15 });
      const cv = await ctx.eval('JSON.stringify((function(){var p=document.querySelector("#lpChart .lp-l-car").getAttribute("points").trim().split(" "),o=document.querySelector("#lpChart .lp-l-plan").getAttribute("points").trim().split(" ");var y=function(s){return +s.split(",")[1]};return [y(p[0]),y(o[0]),y(p[p.length-1]),y(o[o.length-1])]})())').then(JSON.parse);
      ok('visual', cv[0] > cv[1], 'car value starts below the debt'); ok('visual', cv[2] < cv[3], 'car value ends above the debt');
      near('visual', (cv[3] - cv[0]) / (cv[3] - cv[1]), 12500 / 14000, 0.01, 'car line height matches its value');
    } else {
      await go({ lpBal: 20000, lpRate: 9, lpPay: 420 });
      const one = await ctx.eval('JSON.stringify([!!document.querySelector("#lpChart .lp-l-base"),document.querySelectorAll("#lpGrid .lp-cells i.lp-cut").length])').then(JSON.parse);
      ok('visual', !one[0] && one[1] === 0, 'no second line or cut squares without changes');
    }
  }
  return { fails, cats, runs };
};
