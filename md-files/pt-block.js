/* PROPTAX:BEGIN */
/* PROPTAX-ENGINE:START */
CalcThis.ptEngine = (function () {
  /* yearly tax on an assessed value after exemptions and a credit; rate is a fraction */
  function bill(assessed, exempt, rate, credit) {
    var taxable = Math.max(0, assessed - exempt), gross = taxable * rate;
    return { taxable: taxable, gross: gross, tax: Math.max(0, gross - credit) };
  }
  /* year by year: the market value grows, the assessed value may be capped */
  function years(value, ratio, rise, cap, n, exempt, rate, credit) {
    var out = [], a = value * ratio;
    for (var y = 0; y < n; y++) {
      var mv = value * Math.pow(1 + rise, y), free = mv * ratio;
      if (y > 0) a = cap === null ? free : Math.min(free, a * (1 + cap));
      out.push({ year: y + 1, value: mv, assessed: a, tax: bill(a, exempt, rate, credit).tax, free: bill(free, exempt, rate, credit).tax });
    }
    return out;
  }
  /* what homeowners typically pay, as a share of the home value: median tax over median value.
     The Census reports medians of tax above 10,000 only as "10,000+", so that rate is a floor. */
  function typical(tax, value) { return { rate: Math.min(tax, 10000) / value, floor: tax > 10000 }; }
  return { bill: bill, years: years, typical: typical };
})();
/* PROPTAX-ENGINE:END */

CalcThis.initPropTaxCalc = function () {
  var E = CalcThis.ptEngine, SE = CalcThis.salaryEngine, DATA = window.CT_PROPTAX || null;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ptValue')) return;
  var st = { mode: 'est', unit: 'pct', adv: false, cur: 'USD', dec: 2 };
  var H = $('ptHint');
  var NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  var CODES = Object.keys(NAMES).sort(function (x, y) { return NAMES[x] < NAMES[y] ? -1 : 1; });
  var BY = {};
  if (DATA) DATA.counties.forEach(function (c) { (BY[c[1]] = BY[c[1]] || []).push(c); });

  /* ---------- money, the same rules as the break even calculator ---------- */
  var NF = {}, DN = null;
  try { DN = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch (e) { DN = null; }
  var CN = { SLE: 'Sierra Leonean Leone' };
  function curName(c) { try { var n = DN && DN.of(c); return (n && n !== c) ? n : (CN[c] || c); } catch (e) { return CN[c] || c; } }
  function decOf(c) { try { return Math.min(2, new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits); } catch (e) { return 2; } }
  function sym(c) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[0-9.,\s]/g, ''); } catch (e) { return c; } }
  function withSym(s) { return CalcThis.fmtMoney({ formatToParts: function () { return [{ type: 'integer', value: s }]; }, format: function () { return s; } }, st.cur, 0); }
  function money(x) {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return (x < 0 ? '−' : '') + 'more than ' + money(999999999999999);
    if (Math.abs(x) < 0.005) x = 0;
    var d = Math.abs(x) >= 1e5 || Math.abs(x - Math.round(x)) < 0.005 ? 0 : st.dec || (Math.abs(x) < 1000 ? 2 : 0), k = st.cur + d;
    if (!NF[k]) NF[k] = new Intl.NumberFormat('en-US', { style: 'currency', currency: st.cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
    return (x < 0 ? '−' : '') + CalcThis.fmtMoney(NF[k], st.cur, Math.abs(x));
  }
  function usd(x) { return '$' + Math.round(x).toLocaleString('en-US'); }
  function n2(x, d) { if (Math.abs(x) < 0.0005) x = 0; return x.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 2 : d }).replace('-', '−'); }
  function pct(r) { return n2(r * 100) + '%'; }
  function mills(r) { return n2(r * 1000) + ' mills'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) {
      var el = $(at), f = el ? (el.closest('.fld') || el) : null;
      if (f && f.parentNode && f.parentNode.classList.contains('two')) f = f.parentNode;
      if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling);
    }
  }
  function read(id, o) {
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/\s/g, '').replace(/^−/, '-').replace(/^\+/, '').replace(/^[$€£¥₹]/, '');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) t = t.replace(/,/g, '');
    if (/^-?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: o.name + ' needs a plain number, such as ' + o.ex + '.' };
    var v = Number(t);
    if (v < 0 && !o.neg) return { msg: o.name + ' cannot be negative.' };
    if (o.min !== undefined && v < o.min) return { msg: o.name + ' must be at least ' + n2(o.min) + '.' };
    if (o.max !== undefined && v > o.max) return { msg: o.name + ' must be no more than ' + n2(o.max) + '.' };
    return { v: v };
  }
  var SPEC = {
    ptValue: { name: 'The home value', ex: '350,000', max: 1e10 },
    ptPaid: { name: 'The tax on your bill', ex: '4,200', max: 1e10 },
    ptRate: { name: 'The tax rate', ex: '1.1', pc: true, max: 20 },
    ptRatio: { name: 'The assessment ratio', ex: '80', pc: true, min: 1, max: 100 },
    ptHome: { name: 'The homestead exemption', ex: '50,000', max: 1e10 },
    ptOther: { name: 'Other exemptions', ex: '10,000', max: 1e10 },
    ptCredit: { name: 'The tax credit', ex: '300', max: 1e10 },
    ptSchool: { name: 'The school share', ex: '45', pc: true, max: 100 },
    ptCounty2s: { name: 'The county share', ex: '25', pc: true, max: 100 },
    ptCity: { name: 'The city share', ex: '20', pc: true, max: 100 },
    ptDist: { name: 'The other share', ex: '10', pc: true, max: 100 },
    ptRise: { name: 'The yearly value change', ex: '3', pc: true, neg: true, min: -20, max: 20 },
    ptCap: { name: 'The yearly cap', ex: '3', pc: true, max: 20 },
    ptYears: { name: 'The number of years', ex: '10', min: 1, max: 40 },
    ptStart: { name: 'The first tax year', ex: '2027', min: 1900, max: 2100 },
    ptSeller: { name: "The seller's assessed value", ex: '250,000', max: 1e10 },
    ptIns: { name: 'The insurance', ex: '1,800', max: 1e10 }
  };
  var ADVIDS = ['ptRatio', 'ptHome', 'ptOther', 'ptCredit', 'ptSchool', 'ptCounty2s', 'ptCity', 'ptDist', 'ptRise', 'ptCap', 'ptYears', 'ptStart', 'ptSeller', 'ptIns'];
  var SPLIT = [['ptSchool', 'Schools'], ['ptCounty2s', 'County'], ['ptCity', 'City or town'], ['ptDist', 'Other districts']];

  /* ---------- state and county typeaheads ---------- */
  function ta(base, opts, onPick) {
    var hid = $(base), inp = $(base + 'In'), list = $(base + 'List'), val = '', hits = [], act = -1;
    function label(v) { var o = opts().filter(function (x) { return x.v === v; })[0]; return o ? o.label : ''; }
    Object.defineProperty(hid, 'value', { configurable: true, get: function () { return val; }, set: function (v) { val = v || ''; inp.value = label(val); } });
    function rank(o, q) { if (o.label.toLowerCase().indexOf(q) === 0) return 0; if ((' ' + o.s).indexOf(' ' + q) >= 0) return 1; return o.s.indexOf(q) >= 0 ? 2 : -1; }
    function close() { list.style.display = 'none'; inp.setAttribute('aria-expanded', 'false'); act = -1; }
    function open(full) {
      var q = full ? '' : inp.value.trim().toLowerCase(), h = [];
      opts().forEach(function (o, i) { var r = q ? rank(o, q) : 0; if (r >= 0) h.push({ o: o, r: r, i: i }); });
      h.sort(function (x, y) { return x.r - y.r || x.i - y.i; });
      hits = h.map(function (x) { return x.o; });
      act = q && hits.length ? 0 : -1;
      list.innerHTML = hits.length ? hits.map(function (o, i) { return '<button type="button" id="' + base + 'Opt' + i + '" class="st-ta-opt' + (!q && o.v === val ? ' on' : '') + (q && i === act ? ' kb' : '') + '" role="option" data-i="' + i + '"><span>' + esc(o.label) + '</span></button>'; }).join('')
        : '<div class="st-ta-none">Nothing matches “' + esc(inp.value) + '”.</div>';
      list.style.display = 'block'; inp.setAttribute('aria-expanded', 'true');
      var cur = list.querySelector('.st-ta-opt.on'); list.scrollTop = cur && !q ? Math.max(0, cur.offsetTop - 60) : 0;
    }
    function pick(o) { if (!o) return; var changed = o.v !== val; close(); hid.value = o.v; inp.blur(); if (changed) onPick(); }
    inp.addEventListener('focus', function () { inp.select(); open(true); });
    inp.addEventListener('input', function () { if (!inp.value.trim() && val) { val = ''; onPick(); } open(!inp.value.trim()); });
    inp.addEventListener('blur', function () { setTimeout(function () { close(); inp.value = label(val); }, 150); });
    inp.addEventListener('keydown', function (e) {
      var b = list.querySelectorAll('.st-ta-opt');
      if (e.key === 'Escape') { close(); inp.value = label(val); return; }
      if (!b.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = e.key === 'ArrowDown' ? Math.min(b.length - 1, act + 1) : Math.max(0, act - 1); [].forEach.call(b, function (o, i) { o.classList.toggle('kb', i === act); }); b[act].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(hits[act >= 0 ? act : 0]); }
    });
    function choose(e) { e.preventDefault(); var bt = e.target.closest('.st-ta-opt'); if (bt) pick(hits[+bt.getAttribute('data-i')]); }
    list.addEventListener('mousedown', choose);
    list.addEventListener('click', choose);
    return hid;
  }
  var STATE_OPTS = CODES.map(function (c) { return { v: c, label: NAMES[c], s: (NAMES[c] + ' ' + c).toLowerCase() }; });
  function countyOpts(code) { return (BY[code] || []).map(function (c) { return { v: c[0], label: c[0], s: c[0].toLowerCase() }; }); }
  var PICK = {};
  [['ptState', 'ptCounty'], ['ptStateB', 'ptCountyB']].forEach(function (p) {
    PICK[p[0]] = ta(p[0], function () { return STATE_OPTS; }, function () { PICK[p[1]].value = ''; render(); });
    PICK[p[1]] = ta(p[1], function () { return countyOpts(PICK[p[0]].value); }, function () { render(); });
  });
  /* the chosen place: county if picked, else the state, else nothing */
  function place(s, c) {
    var code = PICK[s].value; if (!code || !DATA) return null;
    var name = PICK[c].value, row = name ? (BY[code] || []).filter(function (x) { return x[0] === name; })[0] : null;
    if (row) { var t = E.typical(row[2], row[3]); return { name: row[0] + ', ' + code, short: row[0], code: code, county: true, rate: t.rate, floor: t.floor, tax: row[2], home: row[3] }; }
    var s2 = DATA.states[code]; if (!s2) return null;
    var t2 = E.typical(s2[1], s2[2]);
    return { name: NAMES[code], short: NAMES[code], code: code, county: false, rate: t2.rate, floor: t2.floor, tax: s2[1], home: s2[2] };
  }
  function usRate() { return DATA ? E.typical(DATA.us[0], DATA.us[1]).rate : null; }

  /* ---------- read every box ---------- */
  function readAll() {
    var o = { mode: st.mode, unit: st.unit, r: {}, empty: null, req: null, soft: null };
    var r = o.r;
    Object.keys(SPEC).forEach(function (id) {
      var sp = SPEC[id];
      if (id === 'ptRate' && st.unit === 'mills') sp = { name: 'The mill rate', ex: '11', max: 200 };
      r[id] = read(id, sp);
    });
    function soft(msg, at) { if (!o.soft) o.soft = { msg: msg + ' It is left out for now.', at: at }; }
    var skip = o.mode === 'chk' ? 'ptPaid' : 'ptValue';
    if (r.ptRate.msg && o.mode === 'est') soft(r.ptRate.msg, 'ptRate');
    ADVIDS.forEach(function (id) { if (r[id].msg) soft(r[id].msg, id); });
    o.place = place('ptState', 'ptCounty'); o.other = place('ptStateB', 'ptCountyB');
    function need(id, what) {
      var q = r[id];
      if (o.empty) return false;
      if (q.msg) { o.empty = 'Fix ' + what + ' to see the result.'; o.req = { msg: q.msg, at: id }; return false; }
      if (q.partial) { o.empty = 'Finish typing ' + what + '.'; o.req = { msg: 'Finish the number.', at: id }; return false; }
      if (q.e) { o.empty = 'Type ' + what + ' to see the result.'; return false; }
      if (!(q.v > 0)) { o.empty = 'Type ' + what + ' above zero.'; o.req = { msg: SPEC[id].name + ' must be above zero.', at: id }; return false; }
      return true;
    }
    if (!need('ptValue', 'your home value')) return o;
    o.value = r.ptValue.v;
    o.typed = r.ptRate.v !== undefined;
    if (o.mode === 'chk') { if (!need('ptPaid', 'the yearly tax on your bill')) return o; }
    else if (o.typed) o.rate = r.ptRate.v / (st.unit === 'mills' ? 1000 : 100);
    else if (o.place) o.rate = o.place.rate;
    else {
      if (r.ptRate.msg) { o.empty = 'Fix the tax rate, or choose your state.'; o.req = { msg: r.ptRate.msg, at: 'ptRate' }; o.soft = null; }
      else if (r.ptRate.partial) { o.empty = 'Finish typing the tax rate.'; o.req = { msg: 'Finish the number.', at: 'ptRate' }; }
      else o.empty = DATA ? 'Choose your state or type a tax rate.' : 'Type a tax rate to see the result.';
      return o;
    }
    /* assessment ratio, exemptions and credit belong to a legal rate; a typical county figure already reflects them */
    var legal = o.mode === 'est' && o.typed;
    o.legal = legal;
    o.ratio = legal && r.ptRatio.v !== undefined ? r.ptRatio.v / 100 : 1;
    o.exempt = legal ? (r.ptHome.v || 0) + (r.ptOther.v || 0) : 0;
    o.credit = legal ? r.ptCredit.v || 0 : 0;
    o.assessed = o.value * o.ratio;
    if (o.mode === 'est') {
      var b = E.bill(o.assessed, o.exempt, o.rate, o.credit);
      o.taxable = b.taxable; o.tax = b.tax; o.gross = b.gross;
      o.eff = o.tax / o.value;
    } else {
      o.tax = r.ptPaid.v; o.eff = o.tax / o.value; o.rate = o.eff;
      if (o.eff > 1) { o.empty = 'The tax is higher than the home value. Check both boxes.'; o.req = { msg: o.empty, at: 'ptPaid' }; return o; }
    }
    var tot = 0; SPLIT.forEach(function (s) { tot += r[s[0]].v || 0; });
    o.splitTot = tot;
    if (tot > 100.0001) soft('The shares add up to more than 100%.', 'ptSchool');
    o.rise = r.ptRise.v !== undefined ? r.ptRise.v / 100 : null;
    o.cap = r.ptCap.v !== undefined ? r.ptCap.v / 100 : null;
    o.n = r.ptYears.v !== undefined ? Math.round(r.ptYears.v) : 10;
    o.start = r.ptStart.v !== undefined ? Math.round(r.ptStart.v) : null;
    o.ins = r.ptIns.v || 0;
    o.seller = r.ptSeller.v > 0 ? r.ptSeller.v : null;
    return o;
  }

  function tbl(id, head, body, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + body.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function fit() {
    [].forEach.call(document.querySelectorAll('#ptBody table.dtable'), function (t) {
      t.classList.remove('pt-tight', 'pt-stack');
      var w = t.parentNode.clientWidth; if (!w) return;
      if (t.offsetWidth > w + 1) t.classList.add('pt-tight');
      var tall = [].some.call(t.querySelectorAll('tbody td:first-child'), function (c) { return c.offsetHeight > 72; });
      if (tall || t.offsetWidth > w + 1) {
        var hd = [].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent; });
        [].forEach.call(t.querySelectorAll('tbody tr'), function (r) { [].forEach.call(r.children, function (c, i) { if (hd[i]) c.setAttribute('data-l', hd[i]); }); });
        t.classList.add('pt-stack');
      }
    });
  }

  /* ---------- picture 1: from home value to bill ---------- */
  function flow(o) {
    var rows = [['Home value', o.value, 'home']];
    if (o.mode === 'est') {
      if (o.ratio < 1) rows.push(['Assessed value (' + pct(o.ratio) + ')', o.assessed, 'assessed']);
      if (o.exempt > 0) rows.push(['Taxable after exemptions', o.taxable, 'taxable']);
    }
    var s = rows.map(function (r) { return '<div class="pt-row" data-k="' + r[2] + '"><p><span>' + r[0] + '</span><b>' + money(r[1]) + '</b></p><i><u style="width:' + (r[1] / o.value * 100).toFixed(2) + '%"></u></i></div>'; }).join('');
    var share = o.tax / o.value;
    s += '<div class="pt-row pt-tax" data-k="tax"><p><span>Yearly tax, ' + pct(share) + ' of the value</span><b>' + money(o.tax) + '</b></p><i><u style="width:' + Math.min(100, share * 100).toFixed(2) + '%"></u></i></div>';
    $('ptFlow').innerHTML = s;
  }
  /* ---------- picture 2: where the rate sits among counties (or states) ---------- */
  function strip(o) {
    if (!DATA) { show('ptStripWrap', false); return; }
    show('ptStripWrap', true);
    var list = o.place ? (BY[o.place.code] || []).map(function (c) { return E.typical(c[2], c[3]).rate; }) : CODES.map(function (c) { var s = DATA.states[c]; return E.typical(s[1], s[2]).rate; });
    var us = usRate(), mine = o.eff, top = Math.max.apply(null, list.concat([us, mine]));
    var max = Math.max(0.005, Math.ceil(top * 200 - 1e-9) / 200);
    var W = 340, L = 8, R = 8, pw = W - L - R, X = function (r) { return L + r / max * pw; };
    var s = '<svg class="pt-svg" viewBox="0 0 ' + W + ' 92" role="img" aria-label="Your rate among ' + (o.place ? 'the counties of ' + NAMES[o.place.code] : 'all states') + '">';
    s += '<line x1="' + L + '" y1="50" x2="' + (W - R) + '" y2="50" stroke="#E5DCCB" stroke-width="2"/>';
    list.forEach(function (r) { s += '<line class="pt-tick" x1="' + X(r).toFixed(1) + '" y1="38" x2="' + X(r).toFixed(1) + '" y2="62" stroke="#9C8F7D" stroke-width="1" opacity=".55"/>'; });
    s += '<line class="pt-us" x1="' + X(us).toFixed(1) + '" y1="26" x2="' + X(us).toFixed(1) + '" y2="74" stroke="#37503F" stroke-width="2" stroke-dasharray="5 3"/>';
    if (o.place) s += '<line class="pt-place" x1="' + X(o.place.rate).toFixed(1) + '" y1="30" x2="' + X(o.place.rate).toFixed(1) + '" y2="70" stroke="#B5761F" stroke-width="3"/>';
    var mx = X(mine);
    s += '<path class="pt-you" d="M' + mx.toFixed(1) + ' 36 l-7 -13 h14 z" fill="#2A2118"/>';
    s += '<text x="' + Math.min(W - 18, Math.max(18, mx)).toFixed(1) + '" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#2A2118">You</text>';
    s += '<text x="' + L + '" y="88" font-size="14" fill="#6B5F52">0%</text><text x="' + (L + pw / 2) + '" y="88" text-anchor="middle" font-size="14" fill="#6B5F52">' + pct(max / 2) + '</text><text x="' + (W - R) + '" y="88" text-anchor="end" font-size="14" fill="#6B5F52">' + pct(max) + '</text></svg>';
    s += '<div class="pt-key"><span><b class="pt-sw pt-k-tick"></b>' + (o.place ? 'Each county in ' + NAMES[o.place.code] : 'Each state') + '</span>' + (o.place ? '<span><b class="pt-sw pt-k-place"></b>' + esc(o.place.short) + '</span>' : '') + '<span><b class="pt-sw pt-k-us"></b>United States</span></div>';
    $('ptStrip').innerHTML = s;
    var higher = list.filter(function (r) { return r < mine - 1e-12; }).length;
    setNote('ptStripKey', 'Your rate of ' + pct(mine) + ' is higher than the typical rate in ' + higher + ' of ' + list.length + (o.place ? ' counties in ' + NAMES[o.place.code] : ' states, counting DC') + '.');
  }

  /* ---------- notes under every field ---------- */
  function notes(o) {
    var r = o.r, ok = !o.empty, pl = o.place;
    setNote('ptModeNote', o.mode === 'est' ? 'What a home would pay in a year.' : 'Turns the tax on your bill into a rate and compares it.');
    setNote('ptStateNote', !DATA ? 'County data could not be loaded. Type your own tax rate.' : pl ? '' : 'Optional. Fills in the typical rate and compares you with it.');
    setNote('ptCountyNote', pl ? (pl.county ? 'Homeowners here typically pay ' + (pl.floor ? 'at least ' : '') + pct(pl.rate) + ' of the home value.' : 'Typical for the whole state: ' + pct(pl.rate) + '. Pick a county to be closer.') : '');
    setNote('ptValueNote', r.ptValue.v > 0 ? money(r.ptValue.v) + ' home value.' : 'What the home would sell for. With your own rate you can type the assessed value.');
    setNote('ptPaidNote', r.ptPaid.v > 0 ? money(r.ptPaid.v) + ' a year, ' + money(r.ptPaid.v / 12) + ' a month.' : 'The total for one year.');
    var rn = $('ptRate').value.trim();
    setNote('ptRateNote', rn ? (r.ptRate.v !== undefined ? (st.unit === 'mills' ? n2(r.ptRate.v) + ' mills is ' + n2(r.ptRate.v / 10, 4) + '%.' : n2(r.ptRate.v, 4) + '% is ' + n2(r.ptRate.v * 10) + ' mills.') : '') : pl ? 'Empty uses the typical rate for ' + pl.short + ': ' + pct(pl.rate) + '.' : 'From your bill or assessor. Or leave empty and choose a state.');
    var needRate = o.mode === 'chk' ? 'Used when you estimate a bill, not when you check one.' : 'Type your own tax rate to use this. The county figure already reflects typical exemptions.';
    function legalNote(id, filled, idle) { setNote(id + 'Note', $(id).value.trim() ? (r[id].v === undefined ? '' : !(o.mode === 'est' && r.ptRate.v !== undefined) ? needRate : filled) : idle); }
    legalNote('ptRatio', n2(r.ptRatio.v || 0) + '% of the home value is assessed.', 'Empty means 100%.');
    legalNote('ptHome', money(r.ptHome.v || 0) + ' taken off the assessed value.', 'For a home you live in. Ask your assessor.');
    legalNote('ptOther', money(r.ptOther.v || 0) + ' taken off the assessed value.', 'Such as senior, veteran or disability.');
    legalNote('ptCredit', money(r.ptCredit.v || 0) + ' taken off the tax itself.', 'Comes off the tax, not the value.');
    SPLIT.forEach(function (s) { var v = r[s[0]].v; setNote(s[0] + 'Note', $(s[0]).value.trim() ? (v === undefined ? '' : ok ? money(o.tax * v / 100) + (o.splitTot > 100.0001 ? '' : ' a year') : n2(v) + '% of the bill.') : ''); });
    setNote('ptSplitNote', ok && o.splitTot > 100.0001 ? 'Shares total ' + n2(o.splitTot) + '%. Keep them at 100% or less.' : 'Optional. Each share of your bill, in percent.');
    function opt(id, filled, idle) { setNote(id + 'Note', $(id).value.trim() ? (r[id].v === undefined ? '' : !ok ? 'Fill the main fields above to use this.' : filled) : idle); }
    opt('ptRise', 'Shown in the table of future years.', 'Optional. A minus sign for a fall.');
    opt('ptCap', r.ptRise.v === undefined ? 'Type a yearly value change to see the cap work.' : 'Assessed value rises no faster than this.', 'Optional. Some places limit the yearly rise.');
    opt('ptYears', 'Table covers ' + n2(o.n || 10) + (o.n === 1 ? ' year.' : ' years.'), 'Empty means 10.');
    opt('ptStart', r.ptRise.v === undefined ? 'Type a yearly value change to see the table of years.' : 'The table starts in ' + Math.round(r.ptStart.v) + '.', 'Optional. Shows calendar years in the table.');
    opt('ptSeller', 'Compared in “After you buy”.', 'Optional. From the listing or tax record.');
    opt('ptIns', 'Added to the monthly escrow.', 'Optional. Home insurance for one year.');
    var sb = PICK.ptStateB.value;
    setNote('ptCountyBNote', sb ? (o.other ? (ok ? 'Compared in the results.' : 'Fill the main fields above to use this.') : '') : '');
  }

  /* ---------- result ---------- */
  function render() {
    show('ptPaidF', st.mode === 'chk'); show('ptRateF', st.mode === 'est');
    show('ptCountyF', !!PICK.ptState.value); show('ptCountyBF', !!PICK.ptStateB.value);
    var o = readAll();
    var lab = st.mode === 'est' ? 'Property tax a year' : 'Your effective tax rate';
    if (o.empty) {
      $('ptLab').textContent = lab; $('ptBig').textContent = '—'; $('ptBig').parentNode.classList.remove('cc-long'); $('ptSub').textContent = o.empty; $('ptBody').style.display = 'none';
      $('ptMLab').textContent = lab; $('ptMVal').textContent = '—';
      var hh = o.req || o.soft; if (hh) setHint(hh.msg, hh.at); else setHint('');
      notes(o); return;
    }
    var pl = o.place, big = st.mode === 'est' ? money(o.tax) : pct(o.eff);
    $('ptLab').textContent = lab; $('ptBig').textContent = big; $('ptBig').parentNode.classList.toggle('cc-long', big.length > 13);
    $('ptSub').textContent = st.mode === 'est' ? money(o.tax / 12) + ' a month · ' + pct(o.eff) + ' of the home value' : money(o.tax) + ' a year on a home worth ' + money(o.value);
    $('ptBody').style.display = ''; $('ptMLab').textContent = lab; $('ptMVal').textContent = big;
    if (o.soft) setHint(o.soft.msg, o.soft.at); else setHint('');

    var tip;
    if (st.mode === 'chk') {
      var base = pl ? pl.rate : usRate(), who = pl ? pl.name : 'the United States';
      if (base === null) tip = 'You pay ' + pct(o.eff) + ' of your home value each year.';
      else { var d = o.tax - base * o.value, fl = !!(pl && pl.floor); tip = Math.abs(d) < 0.5 ? 'You pay about the same as ' + (fl ? 'the lowest the typical bill can be in ' : 'is typical in ') + who + '.' : 'You pay ' + (fl ? (d > 0 ? 'up to ' : 'at least ') : '') + money(Math.abs(d)) + ' a year ' + (d > 0 ? 'more' : 'less') + ' than the typical rate in ' + who + ' would charge on your home.'; }
    } else if (o.typed) tip = 'Put aside ' + money(o.tax / 12) + ' a month for this bill.';
    else tip = pl.floor ? 'Read this as a minimum. The Census reports no typical tax above $10,000, so bills in ' + pl.name + ' usually run higher.' : 'An estimate from what homeowners in ' + pl.name + ' typically pay. Your own bill can differ.';
    $('ptTip').textContent = tip;

    flow(o);
    strip(o);

    var num = [['A year', money(o.tax)], ['A month', money(o.tax / 12)], ['Every six months', money(o.tax / 2)], ['A day', money(o.tax / 365)], ['Share of the home value', pct(o.eff) + ' (' + mills(o.eff) + ')']];
    if (o.legal && (o.ratio < 1 || o.exempt > 0 || o.credit > 0)) { num.push(['Assessed value', money(o.assessed)], ['Taxable value', money(o.taxable)]); if (o.credit > 0) num.push(['Tax before the credit', money(o.gross)]); }
    if (o.ins > 0) num.push(['Monthly escrow, tax and insurance', money((o.tax + o.ins) / 12)]);
    tbl('ptNumT', null, num);

    var cmp = [];
    if (DATA) {
      cmp.push(['Your home', pct(o.eff), money(o.tax)]);
      if (pl && pl.county) cmp.push([esc(pl.name), (pl.floor ? 'at least ' : '') + pct(pl.rate), (pl.floor ? 'at least ' : '') + money(pl.rate * o.value)]);
      if (pl) { var s2 = DATA.states[pl.code], ts = E.typical(s2[1], s2[2]); cmp.push([NAMES[pl.code], pct(ts.rate), money(ts.rate * o.value)]); }
      cmp.push(['United States', pct(usRate()), money(usRate() * o.value)]);
      if (o.other) cmp.push([esc(o.other.name), (o.other.floor ? 'at least ' : '') + pct(o.other.rate), (o.other.floor ? 'at least ' : '') + money(o.other.rate * o.value)]);
      tbl('ptCmpT', ['Place', 'Rate', 'On your home'], cmp);
    }
    show('ptCmpWrap', !!DATA);
    var cmpKey = '';
    if (pl) cmpKey = 'Typical homeowner in ' + pl.name + ' (2020–2024): a ' + usd(pl.home) + ' home, ' + (pl.floor ? 'more than ' + usd(10000) : usd(pl.tax)) + ' of tax (Census figures, in US dollars).';
    var baseFloor = !!(pl && pl.floor && (st.mode === 'chk' || !o.typed));
    if (o.other && pl && !(baseFloor && o.other.floor)) { var dd = (o.other.rate - (st.mode === 'chk' ? pl.rate : o.eff)) * o.value; cmpKey += ' The same home in ' + o.other.name + ' would typically pay ' + (o.other.floor ? (dd >= 0 ? 'at least ' : 'up to ') : baseFloor ? (dd >= 0 ? 'up to ' : 'at least ') : '') + money(Math.abs(dd)) + (dd >= 0 ? ' more' : ' less') + ' a year than ' + (st.mode === 'chk' ? 'in ' + pl.name : 'your figure') + '.'; }
    setNote('ptCmpKey', cmpKey);

    var sp = SPLIT.filter(function (s) { return o.r[s[0]].v > 0; });
    var spOn = sp.length > 0 && o.splitTot <= 100.0001;
    show('ptSplitWrap', spOn);
    if (spOn) {
      var sr = sp.map(function (s) { var v = o.r[s[0]].v; return [s[1], n2(v) + '%', money(o.tax * v / 100)]; });
      if (100 - o.splitTot > 0.005) sr.push(['Not split', n2(100 - o.splitTot) + '%', money(o.tax * (100 - o.splitTot) / 100)]);
      tbl('ptSplitT', ['Goes to', 'Share', 'A year'], sr);
    }

    var sale = o.seller !== null && st.mode === 'est';
    show('ptSaleWrap', sale);
    if (sale) {
      var before = E.bill(o.seller, o.exempt, o.rate, o.credit).tax;
      tbl('ptSaleT', ['', 'Assessed value', 'Tax a year'], [['Seller today', money(o.seller), money(before)], ['If reset to your value', money(o.assessed), money(o.tax)]]);
      var dx = o.tax - before;
      setNote('ptSaleKey', (Math.abs(dx) < 0.5 ? 'No change in the bill.' : money(Math.abs(dx)) + ' a year ' + (dx > 0 ? 'more' : 'less') + ' than the seller, at the same rate.') + ' Check whether your area resets the value on a sale.');
    }

    var yrs = o.rise !== null;
    show('ptYearWrap', yrs);
    if (yrs) {
      var ys = E.years(o.value, o.ratio, o.rise, o.cap, o.n, o.exempt, o.rate, o.credit);
      if (st.mode === 'chk') ys = E.years(o.value, 1, o.rise, o.cap, o.n, 0, o.eff, 0);
      var sum = ys.reduce(function (a, y) { return a + y.tax; }, 0), free = ys.reduce(function (a, y) { return a + y.free; }, 0);
      tbl('ptYearT', ['Year', 'Home value', 'Assessed', 'Tax'], ys.map(function (y) { return [o.start === null ? y.year : o.start + y.year - 1, money(y.value), money(y.assessed), money(y.tax)]; }).concat([['All', '', '', money(sum)]]));
      setNote('ptYearKey', 'Total over ' + o.n + (o.n === 1 ? ' year: ' : ' years: ') + money(sum) + (o.cap !== null && free - sum > 0.5 ? '. Without the cap it would be ' + money(free) + ', so the cap saves ' + money(free - sum) + '.' : '.') + ' The rate and exemptions are held the same.');
    }

    $('ptCopyTxt').textContent = lab + ': ' + big + '. ' + $('ptSub').textContent + '. calcthis.co/property-tax-calculator/';
    var how = [];
    if (st.mode === 'chk') how.push('Effective rate = ' + money(o.tax) + ' ÷ ' + money(o.value) + ' = ' + pct(o.eff) + '.');
    else {
      if (o.ratio < 1) how.push('Assessed value = ' + money(o.value) + ' × ' + pct(o.ratio) + ' = ' + money(o.assessed) + '.');
      if (o.exempt > 0) how.push('Taxable value = ' + money(o.assessed) + ' − ' + money(o.exempt) + ', never below zero, = ' + money(o.taxable) + '.');
      how.push('Tax = ' + money(o.exempt > 0 || o.ratio < 1 ? o.taxable : o.value) + ' × ' + (o.typed ? (st.unit === 'mills' ? n2(o.r.ptRate.v) + ' mills' : n2(o.r.ptRate.v, 4) + '%') : pct(o.rate)) + ' = ' + money(o.legal ? o.gross : o.tax) + '.');
      if (o.credit > 0) how.push('After the credit: ' + money(o.gross) + ' − ' + money(o.credit) + ', never below zero, = ' + money(o.tax) + '.');
    }
    how.push('A month: ' + money(o.tax) + ' ÷ 12 = ' + money(o.tax / 12) + '.');
    $('ptSteps').innerHTML = how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    notes(o);
    fit();
  }

  /* ---------- controls ---------- */
  function segSet(id, v) { [].forEach.call($(id).children, function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  [].forEach.call($('ptMode').children, function (b) { b.addEventListener('click', function () { st.mode = b.getAttribute('data-v'); segSet('ptMode', st.mode); render(); }); });
  [].forEach.call($('ptUnit').children, function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-v'); if (v === st.unit) return;
      /* only a valid rate is converted; anything else is cleared so it can never turn into a believable number */
      if ($('ptRate').value.trim()) {
        var q = read('ptRate', { name: 'r', ex: '1', pc: true, max: st.unit === 'mills' ? 200 : 20 });
        $('ptRate').value = q.v === undefined ? '' : String(Math.round(q.v * (v === 'mills' ? 10 : 0.1) * 1e8) / 1e8);
      }
      st.unit = v; segSet('ptUnit', v);
      $('ptRateU').textContent = v === 'mills' ? 'mills' : '%'; $('ptRate').placeholder = v === 'mills' ? 'e.g. 11' : 'e.g. 1.1';
      render();
    });
  });
  (function () {
    var opt = function (c, pop) { var n = curName(c); return '<button type="button" class="csel-opt' + (pop ? ' csel-pop' : '') + (c === 'USD' ? ' on' : '') + '" role="option" aria-selected="' + (c === 'USD') + '" data-value="' + c + '" data-p="' + (SE.RANK.indexOf(c) + 1) + '" data-s="' + (c + ' ' + n + ' ' + sym(c)).toLowerCase() + '"><span class="n">' + n + '</span><span class="c">' + c + '</span></button>'; };
    var all = SE.CURRENCIES.slice().sort(function (a, b) { return curName(a) < curName(b) ? -1 : 1; });
    $('ptCur').querySelector('.csel-panel').innerHTML = '<div class="csel-sbox"><input class="csel-search" type="text" placeholder="Search currency" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><div class="csel-group">Popular</div>' +
      SE.POPULAR.map(function (c) { return opt(c, true); }).join('') + '<div class="csel-group">All currencies</div>' + all.map(function (c) { return opt(c, false); }).join('') + '<div class="csel-none" style="display:none">No currency found</div>';
    CalcThis.initCsel($('ptCur'));
    $('ptCur').querySelector('.csel-val').textContent = 'USD';
  })();
  $('ptCur').addEventListener('change', function () { st.cur = $('ptCur').value || 'USD'; st.dec = decOf(st.cur); $('ptCur').querySelector('.csel-val').textContent = st.cur; render(); });
  $('ptValue').closest('.card').addEventListener('input', function (ev) { if (!ev.target.closest('.csel') && !ev.target.closest('.st-ta')) render(); });
  function resetAdv() { ADVIDS.forEach(function (id) { $(id).value = ''; }); PICK.ptStateB.value = ''; PICK.ptCountyB.value = ''; }
  $('ptClear').addEventListener('click', function () {
    ['ptValue', 'ptPaid', 'ptRate'].forEach(function (id) { $(id).value = ''; });
    PICK.ptState.value = ''; PICK.ptCounty.value = '';
    st.mode = 'est'; segSet('ptMode', 'est');
    st.unit = 'pct'; segSet('ptUnit', 'pct'); $('ptRateU').textContent = '%'; $('ptRate').placeholder = 'e.g. 1.1';
    resetAdv(); render();
  });
  $('ptAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('ptAdvBtn').classList.toggle('open', st.adv); $('ptAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('ptAdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  window.addEventListener('resize', fit);
  if (CalcThis.syncFieldSymbols) CalcThis.syncFieldSymbols();
  render();
};
/* PROPTAX:END */
