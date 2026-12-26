/* FINAL GATE script for the mortgage payoff page (md-files/qa/final.js).
   textVsTool: the numbers written in the page content re-derived by DRIVING THE TOOL and compared with sums typed here (own month by month loop, never the page engine).
   extremes:   zero rate, a payment below the interest, 100 years, tiny and huge balances, one month left, balance equal to the home value, PMI already gone.
   visual:     chart lines and markers, house bar widths, tables, sticky bar, text size and page width re-measured from the DOM. */
module.exports = async function (ctx) {
  const fails = [], cats = { textVsTool: 0, extremes: 0, visual: 0 }; let runs = 0;
  const ok = (cat, cond, msg) => { cats[cat]++; if (!cond && fails.length < 60) fails.push(cat + ': ' + msg); };
  const near = (cat, got, exp, tol, msg) => ok(cat, isFinite(got) && Math.abs(got - exp) <= tol, msg + ' (got ' + got + ', expected ' + exp + ')');
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−)?\$(\d+(?:\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const grp = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const $$ = (x) => '$' + grp(Math.round(x * 100) / 100, 2), $0 = (x) => '$' + grp(Math.round(x), 0);
  const span = (m) => { const y = Math.floor(m / 12), r = m % 12, o = []; if (y) o.push(y + ' year' + (y === 1 ? '' : 's')); if (r || !y) o.push(r + ' month' + (r === 1 ? '' : 's')); return o.join(' '); };
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const whs = (m) => MN[(m - 1) % 12].slice(0, 3) + ' ' + (2027 + Math.floor((m - 1) / 12));
  /* plain month by month loop: balance B, yearly rate a (fraction), payment p, extra x each month, one lump L at month 1 */
  const loop = (B, a, p, x, hook) => { let bal = B, n = 0, I = 0; const r = a / 12, rows = []; while (bal >= 0.005 && n < 1300) { const it = bal * r; I += it; let pay = p + (x || 0) + (hook ? hook(n + 1) : 0); if (pay > bal + it) pay = bal + it; bal = bal + it - pay; n++; rows.push({ pay, bal: bal < 0.005 ? 0 : bal, it }); if (bal < 0.005) bal = 0; } return { n, I, rows }; };
  const pmt = (B, a, n) => { const r = a / 12; return r === 0 ? B / n : B * r / (1 - Math.pow(1 + r, -n)); };
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};' +
    'return {big:g("mpBig"),sub:g("mpSub"),tip:g("mpTip"),hint:g("mpHint"),mval:g("mpMVal"),body:document.getElementById("mpBody").style.display,dates:rows("mpDatesT"),cmp:rows("mpCmpT"),pay:rows("mpPayT"),rec:rows("mpRecT"),inv:rows("mpInvT"),rf:rows("mpRfT"),now:rows("mpNowT"),sch:rows("mpSchT"),leftNote:g("mpLeftNote"),evs:g("mpChart")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const go = async (o) => {
    const js = ['__qa.click("mpClear")', '(function(){var a=document.getElementById("mpAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.set("mpStart","Jan 2027")'];
    js.push('__qa.seg("mpKnow","' + (o.know || 'bal') + '")', '__qa.seg("mpGoal","' + (o.goal || 'when') + '")', '__qa.seg("mpFreq","' + (o.freq || 'month') + '")', '__qa.seg("mpAccel","' + (o.accel || 'yes') + '")');
    Object.keys(o).forEach((k) => { if (/^mp[A-Z]/.test(k)) js.push('__qa.set("' + k + '",' + JSON.stringify(String(o[k])) + ')'); });
    await ctx.eval(js.join(';') + ';1'); runs++; return read();
  };
  await ctx.eval('[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true})');
  const C = (await ctx.eval('document.querySelector(".content").innerText')).replace(/\s+/g, ' '), H = (await ctx.eval('document.querySelector(".hero").innerText')).replace(/\s+/g, ' ');
  const has = (txt, s, tag) => ok('textVsTool', txt.indexOf(s) >= 0, tag + ' missing "' + s + '"');

  /* ======== 1. textVsTool: $400,000, 30 years, 6%, 25 years left ======== */
  const r6 = 0.06 / 12, P = 400000 * r6 / (1 - Math.pow(1 + r6, -360)), bal0 = 400000 * Math.pow(1 + r6, 60) - P * (Math.pow(1 + r6, 60) - 1) / r6;
  const ORIG = { know: 'orig', mpAmt: 400000, mpRate: 6, mpTerm: 30, mpLeft: 25 };
  const b0 = loop(bal0, 0.06, P, 0), b200 = loop(bal0, 0.06, P, 200), b500 = loop(bal0, 0.06, P, 500), b1000 = loop(bal0, 0.06, P, 1000);
  const t0 = await go(ORIG), t5 = await go(Object.assign({ mpExtra: 500 }, ORIG));
  near('textVsTool', money(t0.leftNote), bal0, 0.0051, 'tool balance after 5 years'); ok('textVsTool', t0.big === span(b0.n), 'tool base time ' + t0.big);
  ok('textVsTool', t5.big === span(b500.n), 'tool +500 time ' + t5.big);
  has(H, span(b0.n), 'lead base time'); has(H, span(b500.n), 'lead +500 time'); has(H, $0(b0.I - b500.I), 'lead saving'); has(H, '$400,000', 'lead loan');
  has(C, $$(P), 'payment text'); has(C, $$(bal0), 'balance text');
  [[0, b0], [200, b200], [500, b500], [1000, b1000]].forEach((q) => { has(C, span(q[1].n), 'table time ' + q[0]); has(C, $0(q[1].I), 'table interest ' + q[0]); if (q[0]) has(C, $0(b0.I - q[1].I), 'table saving ' + q[0]); });
  has(C, $$(bal0 * 0.06 / 12), 'first month interest'); has(C, $$(P - bal0 * 0.06 / 12), 'first principal');
  /* yearly 5,000 each January and one lump 20,000 */
  const yr = loop(bal0, 0.06, P, 0, (m) => (m - 1) % 12 === 0 ? 5000 : 0), one = loop(bal0, 0.06, P, 0, (m) => m === 1 ? 20000 : 0);
  has(C, span(yr.n), 'yearly bonus time'); has(C, span(one.n), 'lump time');
  const ty = await go(Object.assign({ mpYA: 5000 }, ORIG)); ok('textVsTool', ty.big === span(yr.n), 'tool yearly ' + ty.big);
  const tl = await go(Object.assign({ mpOne: 20000, mpOneM: 1 }, ORIG)); ok('textVsTool', tl.big === span(one.n), 'tool lump ' + tl.big);
  /* biweekly: 26 half payments */
  { let bal = bal0, k = 0, I = 0; const r = Math.pow(1 + 0.06 / 12, 12 / 26) - 1; while (bal >= 0.005 && k < 3000) { const it = bal * r; I += it; const pay = Math.min(P / 2, bal + it); bal = bal + it - pay; k++; }
    const m = Math.ceil(k * 12 / 26); const tb = await go(Object.assign({ freq: 'two' }, ORIG)); ok('textVsTool', tb.big === span(m), 'tool biweekly ' + tb.big + ' vs ' + span(m)); has(C, span(m), 'biweekly time'); has(C, $0(b0.I - I), 'biweekly saving'); }
  /* by a date: 20 years */
  const need20 = Math.ceil(pmt(bal0, 0.06, 240) * 100) / 100, td = await go(Object.assign({}, ORIG, { goal: 'date', mpBy: 20 }));
  ok('textVsTool', /\$[\d,.]+ a month in all/.test(td.sub) && Math.abs(money(td.sub.split('Pay')[1]) - need20) < 0.0051, 'tool 20 years ' + td.sub); has(C, $$(need20), '20 years payment'); has(C, $$(need20 - P), '20 years extra');
  /* PMI table: 360,000 at 6.5% for 30 years, home 400,000 */
  { const pm = pmt(360000, 0.065, 360), x0 = loop(360000, 0.065, pm, 0), x3 = loop(360000, 0.065, pm, 300), first = (rows, thr) => { for (let i = 0; i < rows.length; i++) if (rows[i].bal <= thr) return i + 1; return null; };
    const m0 = first(x0.rows, 320000), m3 = first(x3.rows, 320000);
    const tp = await go({ mpBal: 360000, mpRate: 6.5, mpPay: Math.ceil(pm * 100) / 100, mpVal: 400000, mpPmi: 150, mpExtra: 300 });
    ok('textVsTool', tp.dates[2] && tp.dates[2][1] === whs(m0) && tp.dates[2][2] === whs(m3), 'tool PMI dates ' + JSON.stringify(tp.dates[2]) + ' expected ' + whs(m0) + ' / ' + whs(m3));
    has(C, 'Month ' + m0, 'PMI month on schedule'); has(C, 'Month ' + m3, 'PMI month with extra'); has(C, $0(150 * m0), 'PMI paid on schedule'); has(C, $0(150 * m3), 'PMI paid with extra');
    ok('textVsTool', m0 > m3, 'extra payments bring the cancel date forward'); }
  /* recast of 50,000 */
  { const B2 = bal0 - 50000, np = pmt(B2, 0.06, b0.n), keep = loop(B2, 0.06, P, 0), rc = loop(B2, 0.06, np, 0);
    const tr = await go(Object.assign({ mpOne: 50000, mpOneM: 1 }, ORIG)); ok('textVsTool', tr.rec.length === 6 && Math.abs(money(tr.rec[1][2]) - np) < 0.0051, 'tool recast payment ' + JSON.stringify(tr.rec[1]));
    has(C, $$(np), 'recast payment text'); has(C, span(keep.n), 'recast keep time'); has(C, $0(rc.I - keep.I), 'recast extra saving'); }
  /* invest 500 at 7% */
  { const j = 0.07 / 12, bud = P + 500; let WA = 0, WB = 0; for (let m = 1; m <= b0.n; m++) { WA = WA * (1 + j) + (bud - (m <= b500.n ? b500.rows[m - 1].pay : 0)); WB = WB * (1 + j) + (bud - b0.rows[m - 1].pay); }
    const ti = await go(Object.assign({ mpExtra: 500, mpInv: 7 }, ORIG)); ok('textVsTool', Math.abs(money(ti.inv[2][1]) - WA) < 0.51 && Math.abs(money(ti.inv[2][2]) - WB) < 0.51, 'tool invest ' + JSON.stringify(ti.inv[2]));
    has(C, $0(WB), 'invest text investments'); has(C, $0(WA), 'invest text paid-off route');
    let lo = 0, hi = 1; for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2, jm = mid / 12; let a = 0, b = 0; for (let m = 1; m <= b0.n; m++) { a = a * (1 + jm) + (bud - (m <= b500.n ? b500.rows[m - 1].pay : 0)); b = b * (1 + jm) + (bud - b0.rows[m - 1].pay); } if (a > b) lo = mid; else hi = mid; }
    has(C, 'about ' + (lo * 100).toFixed(1).replace(/\.0$/, '') + '%', 'break-even return'); }
  /* refinance at 5% over 30 years */
  { const rp = pmt(bal0, 0.05, 360), rl = loop(bal0, 0.05, rp, 0); has(C, $$(rp), 'refinance payment'); has(C, $0(rl.I), 'refinance interest'); has(C, $0(b0.I), 'current interest left'); }
  /* FAQ numbers */
  has(C, $0(b0.I - b200.I), 'faq +200 saving'); has(C, span(b0.n - b200.n) + ' sooner', 'faq +200 sooner'); has(C, $0(b0.I - b1000.I), 'faq +1000 saving');

  /* ======== 2. extremes ======== */
  { const z = await go({ mpBal: 1200, mpRate: 0, mpPay: 100 }); ok('extremes', z.big === '1 year', 'zero rate 12 payments: ' + z.big);
    const one = await go({ mpBal: 50, mpRate: 12, mpPay: 1000 }); ok('extremes', one.big === '1 month', 'one payment: ' + one.big);
    const low = await go({ mpBal: 100000, mpRate: 12, mpPay: 1000 }); ok('extremes', low.big === 'Over 100 years', 'payment equal to interest never ends: ' + low.big); ok('extremes', /30 years, pay \$/.test(low.tip), 'offers a payment: ' + low.tip);
    near('extremes', money(low.tip.split('30 years, pay')[1]), Math.ceil(pmt(100000, 0.12, 360) * 100) / 100, 0.0051, 'offered 30 year payment');
    const huge = await go({ mpBal: 1000000000, mpRate: 100, mpPay: 1000000000 }); ok('extremes', huge.body === '' && huge.big.length > 0, 'huge answers ' + huge.big);
    const tiny = await go({ mpBal: 0.01, mpRate: 5, mpPay: 0.01 }); ok('extremes', tiny.body === '' && tiny.big.length > 0, 'tiny answers ' + tiny.big);
    const long = await go({ know: 'orig', mpAmt: 500000, mpRate: 7, mpTerm: 50, mpLeft: 50 }); near('extremes', money(long.sub), 500000, 0.0051, 'all months left = full amount'); ok('extremes', long.big === '50 years', '50 years: ' + long.big);
    const last = await go({ know: 'orig', mpAmt: 12000, mpRate: 6, mpTerm: '1y', mpLeft: '1m' }); ok('extremes', last.big === '1 month', 'one month left: ' + last.big);
    const over = await go({ know: 'orig', mpAmt: 12000, mpRate: 6, mpTerm: 1, mpLeft: 2 }); ok('extremes', over.body === 'none' && /cannot be more than/.test(over.hint), 'left above term: ' + over.hint);
    const past = await go({ goal: 'date', mpBal: 5000, mpRate: 6, mpBy: 'Jan 2020' }); ok('extremes', past.body === 'none' && /before your next payment/.test(past.hint), 'past month: ' + past.hint);
    const pg = await go({ mpBal: 100000, mpRate: 6, mpPay: 700, mpVal: 100000, mpPmi: 100 }); ok('extremes', pg.dates.length >= 4 && pg.dates[2][1] !== '—', 'balance equal to the value still gives dates ' + JSON.stringify(pg.dates[2]));
    const gone = await go({ mpBal: 100000, mpRate: 6, mpPay: 700, mpVal: 400000, mpPmi: 100 }); ok('extremes', gone.dates[2][1] === 'Already', 'PMI cancellable already at 25% of value: ' + JSON.stringify(gone.dates[2]));
    const nw = await go({ goal: 'now', mpBal: 150000, mpRate: 5, mpPay: 1000 }); ok('extremes', money(nw.big) === 150000 && nw.now.length === 5, 'pay it all now ' + nw.big);
    const bad = await go({ mpBal: 100000, mpRate: 6, mpPay: 700, mpRfRate: 5, mpRfTerm: 'abc' }); ok('extremes', bad.body === '' && /new term/.test(bad.hint), 'bad refinance term keeps the result: ' + bad.hint);
    const zr = await go({ mpBal: 120000, mpRate: 6, mpPay: 1200, mpRfRate: 0, mpRfTerm: 10 }); near('extremes', money(zr.rf[1][3]), 1000, 0.0051, 'zero rate refinance payment'); }

  /* ======== 3. visual ======== */
  { const v = await go(Object.assign({ mpExtra: 500, mpVal: 450000, mpPmi: 150, mpEsc: 600 }, ORIG));
    const m = await ctx.eval('JSON.stringify((function(){var p=document.querySelector("#mpChart .mp-l-plan").getAttribute("points").trim().split(" "),b=document.querySelector("#mpChart .mp-l-base").getAttribute("points").trim().split(" ");var xs=function(a){return a.map(function(s){return +s.split(",")[0]})},ys=function(a){return a.map(function(s){return +s.split(",")[1]})};var px=xs(p),bx=xs(b),py=ys(p),by=ys(b);var tx=[].map.call(document.querySelectorAll("#mpChart text"),function(e){return parseFloat(getComputedStyle(e).fontSize)});var bar=[].map.call(document.querySelectorAll("#mpBar i"),function(e){return e.getBoundingClientRect().width});var ev=document.querySelectorAll("#mpChart .mp-ev").length;return {x0:px[0],planEnd:px[px.length-1],baseEnd:bx[bx.length-1],planY:py[py.length-1],baseY:by[by.length-1],gap:!!document.querySelector("#mpChart .mp-gap"),l80:!!document.querySelector("#mpChart .mp-l80"),ev:ev,evs:document.querySelectorAll("#mpChart .mp-evs li").length,min:Math.min.apply(null,tx),bar:bar,over:[].filter.call(document.querySelectorAll("#mpBody table"),function(t){return t.getBoundingClientRect().width>t.parentNode.getBoundingClientRect().width+1}).length,sw:document.documentElement.scrollWidth,vw:window.innerWidth,key:document.getElementById("mpBarKey").textContent}})())').then(JSON.parse);
    near('visual', (m.planEnd - m.x0) / (m.baseEnd - m.x0), b500.n / b0.n, 0.01, 'chart lines end in proportion'); near('visual', m.planY, m.baseY, 0.5, 'both lines end at zero'); ok('visual', m.gap, 'saved area is shaded');
    ok('visual', m.l80, 'the 80% of value line is drawn'); ok('visual', m.ev >= 2 && m.ev === m.evs, 'markers match the list ' + m.ev + '/' + m.evs);
    const tot = m.bar.reduce((s, x) => s + x, 0), want = [bal0, b500.I, null, 600 * b500.n]; ok('visual', m.bar.length >= 3, 'house bar segments ' + m.bar.length);
    near('visual', m.bar[0] / tot, bal0 / (bal0 + b500.I + 150 * 0 + 600 * b500.n + (m.bar.length === 4 ? money(m.key.split('PMI until it is cancelled:')[1]) : 0)), 0.01, 'principal share of the bar');
    ok('visual', m.min >= 11, 'chart text size ' + m.min); ok('visual', m.over === 0, 'tables inside the card: ' + m.over); ok('visual', m.sw <= m.vw, 'page width ' + m.sw);
    ok('visual', v.mval === (Math.floor(b500.n / 12) + 'y' + (b500.n % 12 ? ' ' + b500.n % 12 + 'm' : '')), 'sticky bar ' + v.mval + ' for ' + v.big);
    const big = await go({ mpBal: 900000, mpRate: 6, mpPay: 5400 }); ok('visual', big.sch.length === 25, 'schedule shows 24 rows first ' + big.sch.length);
    const one1 = await go({ mpBal: 200000, mpRate: 6, mpPay: 1200 });
    const n1 = await ctx.eval('JSON.stringify([!!document.querySelector("#mpChart .mp-l-base"),!!document.querySelector("#mpChart .mp-gap"),document.querySelectorAll("#mpBarKey span").length])').then(JSON.parse);
    ok('visual', !n1[0] && !n1[1] && n1[2] === 2, 'no second line or gap without changes ' + JSON.stringify(n1)); }
  return { fails, cats, runs };
};
