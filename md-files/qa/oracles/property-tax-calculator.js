/* ORACLE for property-tax-calculator: an INDEPENDENT re-implementation (never CalcThis.ptEngine). Money is worked in whole millionths
   where it matters; typical county and state rates are read from the Census file on disk, not from the page. Compared with what the page
   DISPLAYS over many random runs, including picking states and counties through the real typeahead. */
module.exports = async function (ctx) {
  const fs = require('fs'), path = require('path');
  const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../../../assets/data/property-tax.js'), 'utf8'))(w);
  const D = w.CT_PROPTAX;
  let seed = 20261225; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)];
  const fails = []; let runs = 0, cur = null;
  const bad = (m) => { if (fails.length < 60) fails.push(m + (cur ? ' ' + JSON.stringify(cur) : '')); };
  const ok = (c, m) => { if (!c) bad(m); };
  const num = (t) => { const s = String(t).replace(/,/g, ''), m = s.match(/\d+\.?\d*/); return m ? (/[−-]\D{0,4}\d/.test(s) ? -1 : 1) * parseFloat(m[0]) : NaN; };
  const near = (got, exp, tag, tol) => { const t = tol !== undefined ? tol : (Math.abs(exp) >= 1e5 || (cur && cur.cur === 'JPY') ? 0.51 : 0.0051) + Math.abs(exp) * 1e-9; if (!(Math.abs(got - exp) <= t)) bad(tag + ' got ' + got + ' expected ' + exp); };
  const typ = (t, v) => Math.min(t, 10000) / v;
  const ADV = ['Ratio', 'Home', 'Other', 'Credit', 'School', 'County2s', 'City', 'Dist', 'Rise', 'Cap', 'Years', 'Start', 'Seller', 'Ins'];
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tbody tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var vis=function(i){var e=document.getElementById(i);return !!e&&e.style.display!=="none"};' +
    'var o={lab:g("ptLab"),big:g("ptBig"),sub:g("ptSub"),tip:g("ptTip"),hint:g("ptHint"),body:vis("ptBody"),mval:g("ptMVal"),num:rows("ptNumT"),cmp:rows("ptCmpT"),cmpKey:g("ptCmpKey"),split:rows("ptSplitT"),splitVis:vis("ptSplitWrap"),sale:rows("ptSaleT"),saleVis:vis("ptSaleWrap"),years:rows("ptYearT"),yearVis:vis("ptYearWrap"),yearKey:g("ptYearKey"),stripKey:g("ptStripKey"),ticks:document.querySelectorAll("#ptStrip .pt-tick").length,flow:[].map.call(document.querySelectorAll("#ptFlow .pt-row b"),function(e){return e.textContent}),steps:g("ptSteps"),copy:g("ptCopyTxt"),notes:{}};' +
    '[].forEach.call(document.querySelectorAll(".av-note[id]"),function(e){o.notes[e.id]=e.style.display==="none"?"":e.textContent});return o})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const set = (id, v) => '__qa.set(' + JSON.stringify(id) + ',' + JSON.stringify(String(v)) + ')';
  /* type the name into the typeahead, then press the option that reads exactly that */
  const choose = (base, name) => '(function(){__qa.set("' + base + 'In",' + JSON.stringify(name) + ');var b=[].filter.call(document.querySelectorAll("#' + base + 'List .st-ta-opt"),function(e){return e.textContent===' + JSON.stringify(name) + '});if(b.length)b[0].click();return 1})()';
  const apply = async (i) => {
    const a = ['__qa.click("ptClear")', '(function(){var b=document.getElementById("ptAdvBtn");if(!/Go simple/.test(b.textContent))b.click()})()', set('ptCur', i.cur || 'USD'), '__qa.seg("ptMode","' + (i.mode || 'est') + '")', '__qa.seg("ptUnit","' + (i.unit || 'pct') + '")'];
    if (i.state) a.push(choose('ptState', D.states[i.state][0]));
    if (i.county) a.push(choose('ptCounty', i.county));
    if (i.stateB) a.push(choose('ptStateB', D.states[i.stateB][0]));
    if (i.countyB) a.push(choose('ptCountyB', i.countyB));
    ['Value', 'Paid', 'Rate'].concat(ADV).forEach((k) => { if (i[k] !== undefined) a.push(set('pt' + k, i[k])); });
    await ctx.eval(a.join(';') + ';1');
  };
  const place = (s, c) => {
    if (!s) return null;
    const row = c ? D.counties.find((q) => q[1] === s && q[0] === c) : null;
    if (row) return { county: true, rate: typ(row[2], row[3]), home: row[3], tax: row[2], floor: row[2] > 10000, code: s };
    const t = D.states[s]; return { county: false, rate: typ(t[1], t[2]), home: t[2], tax: t[1], floor: t[1] > 10000, code: s };
  };
  const expect = (i) => {
    const mode = i.mode || 'est', value = i.Value;
    if (!(value > 0)) return { err: 1 };
    const pl = place(i.state, i.county), typed = i.Rate !== undefined;
    let rate, tax, ratio = 1, ex = 0, cr = 0, assessed, taxable, gross;
    if (mode === 'chk') { if (!(i.Paid > 0) || i.Paid > value) return { err: 1 }; tax = i.Paid; rate = tax / value; assessed = value; }
    else {
      if (typed) rate = i.Rate / (i.unit === 'mills' ? 1000 : 100); else if (pl) rate = pl.rate; else return { err: 1 };
      if (typed) { ratio = i.Ratio !== undefined ? i.Ratio / 100 : 1; ex = (i.Home || 0) + (i.Other || 0); cr = i.Credit || 0; }
      assessed = value * ratio; taxable = Math.max(0, assessed - ex); gross = taxable * rate; tax = Math.max(0, gross - cr);
    }
    return { mode, value, pl, typed, rate, tax, ratio, ex, cr, assessed, taxable, gross, eff: tax / value };
  };

  const check = async (i, tag) => {
    cur = i; await apply(i); const o = await read(); runs++; const x = expect(i);
    if (x.err) { ok(!o.body && o.big === '—', tag + ' result shown for a bad case ' + o.big); ok(o.sub.length > 5, tag + ' no explanation'); return; }
    if (!o.body) { ok(false, tag + ' result hidden: ' + o.sub + ' | ' + o.hint); return; }
    if (x.mode === 'est') { near(num(o.big), x.tax, tag + ' big'); near(num(o.sub), x.tax / 12, tag + ' monthly'); }
    else near(num(o.big), x.eff * 100, tag + ' effective rate', 0.0051);
    ok(o.mval === o.big, tag + ' sticky bar');
    const N = {}; o.num.forEach((r) => { N[r[0]] = r[1]; });
    near(num(N['A year']), x.tax, tag + ' year'); near(num(N['A month']), x.tax / 12, tag + ' month'); near(num(N['Every six months']), x.tax / 2, tag + ' half year'); near(num(N['A day']), x.tax / 365, tag + ' day');
    near(num(N['Share of the home value']), x.eff * 100, tag + ' share', 0.0051);
    if (i.Ins > 0) near(num(N['Monthly escrow, tax and insurance']), (x.tax + i.Ins) / 12, tag + ' escrow');
    if (x.mode === 'est' && x.typed && (x.ratio < 1 || x.ex > 0 || x.cr > 0)) { near(num(N['Assessed value']), x.assessed, tag + ' assessed'); near(num(N['Taxable value']), x.taxable, tag + ' taxable'); }
    else ok(N['Assessed value'] === undefined, tag + ' assessed row for a typical rate');
    near(num(o.flow[0]), x.value, tag + ' flow home'); near(num(o.flow[o.flow.length - 1]), x.tax, tag + ' flow tax');
    ok(o.flow.length === 2 + (x.mode === 'est' && x.ratio < 1 ? 1 : 0) + (x.mode === 'est' && x.ex > 0 ? 1 : 0), tag + ' flow rows ' + o.flow.length);
    /* other places */
    const us = typ(D.us[0], D.us[1]);
    const want = [x.tax];
    if (x.pl && x.pl.county) want.push(x.pl.rate * x.value);
    if (x.pl) { const s = D.states[x.pl.code]; want.push(typ(s[1], s[2]) * x.value); }
    want.push(us * x.value);
    const oth = place(i.stateB, i.countyB); if (oth) want.push(oth.rate * x.value);
    ok(o.cmp.length === want.length, tag + ' comparison rows ' + o.cmp.length + ' want ' + want.length);
    want.forEach((v, n) => { if (o.cmp[n]) near(num(o.cmp[n][2]), v, tag + ' compare ' + n); });
    const pool = x.pl ? D.counties.filter((c) => c[1] === x.pl.code).map((c) => typ(c[2], c[3])) : Object.keys(D.states).map((c) => typ(D.states[c][1], D.states[c][2]));
    ok(o.ticks === pool.length, tag + ' ticks ' + o.ticks + ' want ' + pool.length);
    const sk = o.stripKey.match(/in (\d+) of (\d+)/); ok(sk && +sk[2] === pool.length && +sk[1] === pool.filter((r) => r < x.eff - 1e-12).length, tag + ' strip count ' + o.stripKey);
    if (x.mode === 'chk') { const base = x.pl ? x.pl.rate : us, d = x.tax - base * x.value; if (Math.abs(d) >= 0.5) { ok((d > 0 ? / more / : / less /).test(o.tip), tag + ' more or less ' + o.tip); near(num(o.tip), Math.abs(d), tag + ' difference'); } }
    /* split */
    const parts = [i.School, i.County2s, i.City, i.Dist].map((v) => v || 0), tot = parts.reduce((a, b) => a + b, 0), on = tot > 0 && tot <= 100;
    ok(o.splitVis === on, tag + ' split shown ' + tot);
    if (on) { const exp = parts.filter((v) => v > 0).map((v) => x.tax * v / 100); if (100 - tot > 0.005) exp.push(x.tax * (100 - tot) / 100); ok(o.split.length === exp.length, tag + ' split rows'); exp.forEach((v, n) => { if (o.split[n]) near(num(o.split[n][2]), v, tag + ' split ' + n); }); }
    /* after you buy */
    const sale = x.mode === 'est' && i.Seller > 0;
    ok(o.saleVis === sale, tag + ' sale shown');
    if (sale) { near(num(o.sale[0][2]), Math.max(0, Math.max(0, i.Seller - x.ex) * x.rate - x.cr), tag + ' seller tax'); near(num(o.sale[1][2]), x.tax, tag + ' your tax'); }
    /* future years */
    ok(o.yearVis === (i.Rise !== undefined), tag + ' years shown');
    if (i.Rise !== undefined) {
      const n = i.Years !== undefined ? Math.round(i.Years) : 10, r = i.Rise / 100, ratio = x.mode === 'chk' ? 1 : x.ratio, exm = x.mode === 'chk' ? 0 : x.ex, credit = x.mode === 'chk' ? 0 : x.cr, rate = x.mode === 'chk' ? x.eff : x.rate;
      let a = 0, sum = 0, free = 0;
      ok(o.years.length === n + 1, tag + ' year rows ' + o.years.length + ' want ' + (n + 1));
      for (let y = 0; y < n; y++) {
        let mv = x.value; for (let k = 0; k < y; k++) mv *= 1 + r;
        const f = mv * ratio; a = y === 0 ? f : (i.Cap === undefined ? f : Math.min(f, a * (1 + i.Cap / 100)));
        const t = Math.max(0, Math.max(0, a - exm) * rate - credit); sum += t; free += Math.max(0, Math.max(0, f - exm) * rate - credit);
        const row = o.years[y]; if (row) { ok(num(row[0]) === (i.Start !== undefined ? i.Start + y : y + 1), tag + ' year label ' + row[0]); near(num(row[1]), mv, tag + ' year value ' + y, 0.51 + mv * 1e-9); near(num(row[2]), a, tag + ' year assessed ' + y, 0.51 + a * 1e-9); near(num(row[3]), t, tag + ' year tax ' + y, 0.51 + t * 1e-9); }
      }
      if (o.years[n]) near(num(o.years[n][3]), sum, tag + ' years total', 0.51 + sum * 1e-9);
      ok(/cap saves/.test(o.yearKey) === (i.Cap !== undefined && free - sum > 0.5), tag + ' cap wording ' + o.yearKey);
    }
    ok(o.copy.indexOf('calcthis.co/property-tax-calculator/') >= 0 && o.copy.indexOf(o.big) >= 0, tag + ' copy text');
    /* every typed field says something */
    ['Value', 'Paid', 'Rate'].concat(ADV).forEach((k) => { const shown = k === 'Paid' ? x.mode === 'chk' : k === 'Rate' ? x.mode === 'est' : true; if (i[k] !== undefined && shown) ok((o.notes['pt' + k + 'Note'] || '').length > 0 || o.hint.length > 0, tag + ' pt' + k + ' silent'); });
  };

  await ctx.fill();
  /* anchors typed by hand */
  await check({ Value: 350000, Ratio: 80, Home: 25000, unit: 'mills', Rate: 20 }, 'worked example'); { const o = await read(); ok(o.big === '$5,100' && /\$425 a month/.test(o.sub), 'anchor 5,100: ' + o.big + ' ' + o.sub); }
  await check({ Value: 260000, Home: 25000, unit: 'mills', Rate: 7 }, 'florida'); { const o = await read(); ok(o.big === '$1,645', 'anchor Florida 1,645: ' + o.big); }
  await check({ mode: 'chk', Value: 276600, Paid: 4489, state: 'TX', county: 'Harris County' }, 'harris'); { const o = await read(); ok(o.big === '1.62%' && /about the same/.test(o.tip), 'anchor harris ' + o.big + ' ' + o.tip); }
  await check({ Value: 1000000, state: 'NJ', county: 'Bergen County' }, 'topcoded'); { const o = await read(); ok(/at least/.test(o.cmp[1][1]) && /more than \$10,000/.test(o.cmpKey), 'top coded said: ' + o.cmp[1][1] + ' ' + o.cmpKey); }

  const counties = (s) => D.counties.filter((c) => c[1] === s).map((c) => c[0]);
  const opt = (p, v) => R() < p ? pick(v) : undefined;
  for (let k = 0; k < 220; k++) {
    const mode = R() < 0.25 ? 'chk' : 'est', i = { mode, cur: R() < 0.12 ? pick(['EUR', 'GBP', 'INR', 'JPY']) : 'USD', unit: R() < 0.3 ? 'mills' : 'pct' };
    i.Value = pick([90000, 250000, 350000, 412345, 1000000, 7500000]);
    if (R() < 0.55) { i.state = pick(['TX', 'CA', 'FL', 'NY', 'NJ', 'LA', 'AK', 'DC', 'NM', 'VA', 'WY']); if (R() < 0.75) i.county = pick(counties(i.state)); }
    if (mode === 'chk') i.Paid = pick([500, 2400, 4489, 12000, 60000]);
    else if (!i.state || R() < 0.55) i.Rate = i.unit === 'mills' ? pick([4, 11, 20, 27.5]) : pick([0.45, 1.1, 2, 3.25]);
    i.Ratio = opt(0.3, [10, 40, 80, 100]); i.Home = opt(0.3, [25000, 50000, 140000]); i.Other = opt(0.15, [3000, 12000]); i.Credit = opt(0.2, [300, 1500, 500000]);
    i.School = opt(0.25, [45, 60]); i.County2s = opt(0.2, [25, 30]); i.City = opt(0.15, [15]); i.Dist = opt(0.1, [5, 10]);
    i.Rise = opt(0.35, [-3, 0, 3, 5.5, 12]); i.Cap = opt(0.3, [0, 2, 3, 10]); i.Years = opt(0.2, [1, 5, 30]); i.Start = opt(0.25, [2025, 2027, 2040]); i.Seller = opt(0.25, [150000, 300000]); i.Ins = opt(0.2, [900, 1800]);
    if (R() < 0.15) { i.stateB = pick(['OH', 'IL', 'HI']); if (R() < 0.7) i.countyB = pick(counties(i.stateB)); }
    Object.keys(i).forEach((q) => { if (i[q] === undefined) delete i[q]; });
    await check(i, 'run#' + k);
  }
  for (const i of [{}, { Value: 0, Rate: 1 }, { Value: 350000 }, { Value: 'abc', Rate: 1 }, { Value: 350000, Rate: 'x' }, { Value: 350000, Rate: 50 }, { mode: 'chk', Value: 350000 }, { mode: 'chk', Value: 100, Paid: 200 }, { mode: 'chk', Paid: 200 }]) {
    cur = i; await apply(i); const o = await read(); runs++; ok(!o.body && o.big === '—', 'hostile result shown'); ok(/Type|Fix|Finish|Choose|zero|above|higher/i.test(o.sub + ' ' + o.hint), 'hostile no explanation: ' + o.sub);
  }
  const silent = async (i, id, re) => { cur = i; await apply(i); const o = await read(); runs++; ok(re.test(o.notes[id] || ''), id + ': ' + o.notes[id]); };
  await silent({ Value: 350000, state: 'TX', Home: 50000 }, 'ptHomeNote', /your own tax rate/);
  await silent({ Value: 350000, state: 'TX', Ratio: 80 }, 'ptRatioNote', /your own tax rate/);
  await silent({ mode: 'chk', Value: 350000, Paid: 4000, Credit: 100 }, 'ptCreditNote', /estimate a bill/);
  await silent({ Value: 350000, Rate: 1, Cap: 2 }, 'ptCapNote', /yearly value change/);
  await silent({ School: 45 }, 'ptSchoolNote', /45% of the bill/);
  await silent({ Ins: 900 }, 'ptInsNote', /main fields above/);
  await silent({ Value: 350000, Rate: 1, Start: 2027 }, 'ptStartNote', /yearly value change/);
  await silent({ Rise: 3 }, 'ptRiseNote', /main fields above/);
  await silent({ Value: 350000, Rate: 1, School: 80, City: 40 }, 'ptSplitNote', /120%/);
  /* an optional box typed key by key never takes the result away */
  for (const word of ['2.5', "5'10", '0.', '99999999999999', '-5', 'abc']) {
    cur = { typing: word }; await apply({ Value: 350000, Rate: 1.1 });
    for (const id of ['ptHome', 'ptRise', 'ptYears', 'ptSeller', 'ptIns', 'ptSchool']) for (let k = 1; k <= word.length; k++) { await ctx.eval(set(id, word.slice(0, k)) + ';1'); const o = await read(); ok(o.body && o.big !== '—', id + ' hid the result at ' + word.slice(0, k)); }
    runs++;
  }
  /* unit switch: a valid rate converts both ways, junk is cleared and never turns into a number */
  for (const [v, m] of [['1.1', '11'], ['2.25', '22.5'], ['20', '200'], ['25', ''], ['abc', ''], ['-1', ''], ['', '']]) {
    cur = { rate: v }; await apply({ Value: 350000 }); await ctx.eval(set('ptRate', v) + ';__qa.seg("ptUnit","mills");1'); const a = await ctx.eval('document.getElementById("ptRate").value'); ok(a === m, 'to mills ' + v + ' gave ' + a);
    await ctx.eval('__qa.seg("ptUnit","pct");1'); const b = await ctx.eval('document.getElementById("ptRate").value'); ok(b === (m ? v : ''), 'back to percent ' + v + ' gave ' + b); runs++;
  }
  cur = null; await ctx.fill();
  return { runs, fails };
};
