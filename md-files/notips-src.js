/* NOTIPS:BEGIN */
/* ==== No Tax on Tips Calculator (/no-tax-on-tips-calculator/) ====
   Engine: CalcThis.ntEngine (built on CalcThis.itEngine: federal 2025 + 2026, Schedule 1-A qualified tips deduction, $25,000 cap, $100 per $1,000 phase-out).
   Occupation list: the 71 Treasury Tipped Occupation Codes of the final regulations (TD 10044, 91 FR 19026, April 13 2026; read on govinfo.gov 2026-12-03).
   Page: CalcThis.initNoTipsCalc (ids nt*). Sources and figures: md-files/calcthis-notaxontips-research.md. */
/* NOTIPS-ENGINE:START */
CalcThis.ntEngine = (function () {
  var IT = CalcThis.itEngine;
  var GROUPS = ['Beverage and food service', 'Entertainment and events', 'Hospitality and guest services', 'Home services', 'Personal services', 'Personal appearance and wellness', 'Recreation and instruction', 'Transportation and delivery'];
  var RAW = [
    '101|Bartenders|Barkeep, mixologist, taproom attendant, sommelier.', '102|Wait Staff|Cocktail waitress, dining car server, banquet staff.', '103|Food or Beverage Servers, Non-restaurant|Room service food server, boat hop, beer cart server.',
    '104|Dining Room and Cafeteria Attendants and Bartender Helpers|Bar back, bar helper, busser.', '105|Chefs and Cooks|Executive chef, pastry chef, sous chef, fast food cook, private chef, restaurant cook, saucier, food truck cook, banquet cook, caterer, chocolatier, confectioner.',
    '106|Food Preparation Workers|Salad maker, sandwich maker, fruit and vegetable parer, kitchen steward.', '107|Fast Food and Counter Workers|Barista, ice cream server, cafeteria server.', '108|Dishwashers|Dish room worker, silverware cleaner.',
    '109|Host Staff, Restaurant, Lounge, and Coffee Shop|Maître d\'hôtel, dining room host.', '110|Bakers|Bread baker, cake baker, bagel baker, pastry finisher.',
    '201|Gambling Dealers|Blackjack dealer, craps dealer, poker dealer, roulette dealer, pit clerk.', '202|Gambling Change Persons and Booth Cashiers|Slot attendant, mutuel teller.', '203|Gambling Cage Workers|Casino cashier, cage cashier.',
    '204|Gambling and Sports Book Writers and Runners|Betting runner, bingo worker, keno runner, race book writer.', '205|Dancers|Club dancer, dance artist.', '206|Musicians and Singers|Instrumentalist, accompanist, lounge singer.',
    '207|Disc Jockeys, Except Radio|Deejay, club DJ.', '208|Entertainers and Performers|Comedian, clown, magician, street performer.', '209|Digital Content Creators|Streamer, online video creator, social media influencer, podcaster.',
    '210|Ushers, Lobby Attendants, and Ticket Takers|Ticket collector, theater usher.', '211|Locker Room, Coatroom, and Dressing Room Attendants|Coat checker, washroom attendant, bathhouse attendant.',
    '301|Baggage Porters and Bellhops|Hotel baggage handler, curbside airport check-in assistant, doorman.', '302|Concierges|Hotel guest service agent, activities concierge.', '303|Hotel, Motel, and Resort Desk Clerks|Front desk clerk, registration clerk.', '304|Maids and Housekeeping Cleaners|Hotel maid, housekeeping staff.',
    '401|Home Maintenance and Repair Workers|Handyman, roofer, window repairer, house painter (interior or exterior), flooring installer, piano tuner, furniture restorer, antique repairer.', '402|Home Landscaping and Groundskeeping Workers|Lawn mower, gardener, tree trimmer, weed sprayer.',
    '403|Home Electricians|Electrician.', '404|Home Plumbers|Plumber, pipefitter, steamfitter, sprinkler installer.', '405|Home Heating and Air Conditioning Mechanics and Installers|Air conditioning repairer, heating system installer, chimney sweep.',
    '406|Home Appliance Installers and Repairers|Washing machine installer, dishwasher repairer.', '407|Home Cleaning Service Workers|House cleaner, pool cleaner, carpet cleaner, window washer.', '408|Locksmiths|Safe installer, key maker.',
    '409|Roadside Assistance Workers|Tow truck driver, car battery technician, tire repairer, tire changer, car fuel deliverer.',
    '501|Personal Care and Service Workers|Elderly companion, personal care aide, butler, house sitter, personal valet.', '502|Private Event Planners|Wedding planner, party planner.', '503|Private Event and Portrait Photographers|Wedding photographer, headshot photographer.',
    '504|Private Event Videographers|Wedding videographer.', '505|Event Officiants|Wedding officiant, funeral celebrant, clergy, vow renewal officiant.', '506|Pet and Show Animal Caretakers|Pet groomer, pet sitter, pet walker, kennel worker, pet trainer, horse groomer.',
    '507|Tutors|Reading tutor, math tutor, language tutor.', '508|Nannies and Babysitters|Au pair, child sitter at hotels and gyms.', '509|Visual Artists|Ice sculptor, caricature sketch artist.', '510|Floral Designers|Corsage maker, florist, flower arranger, event florist.',
    '601|Skincare Specialists|Facialist, electrologist, spa esthetician.', '602|Massage Therapists|Masseuse, deep tissue massage therapist, sports massage therapist.', '603|Barbers, Hairdressers, Hairstylists, and Cosmetologists|Wig stylist, beautician, hair colorist, hair cutter.',
    '604|Shampooers|Scalp treatment specialist, shampoo assistant.', '605|Manicurists and Pedicurists|Nail technician, fingernail sculptor, nail painter.', '606|Eyebrow and Eyelash Technicians|Eyebrow waxer.', '607|Makeup Artists|Wedding makeup artist, party makeup artist.',
    '608|Exercise Trainers and Group Fitness Instructors|Aerobics trainer, yoga instructor, personal trainer.', '609|Tattoo Artists and Piercers|Tattoo artist, ear piercer, nose piercer.', '610|Tailors|Tailor, seamstress, clothing alterations worker.', '611|Shoe and Leather Workers and Repairers|Cobbler, shoe shiner.',
    '701|Golf Caddies|Golf caddie, golf cart attendant.', '702|Self-Enrichment Teachers|Knitting instructor, piano teacher, art instructor, dance teacher.', '703|Recreational and Tour Pilots|Helicopter tour pilot, hot air balloon aeronaut, skydiving pilot.',
    '704|Tour Guides|Museum guide, sightseeing guide.', '705|Travel Guides|Cruise director, river expedition guide.', '706|Sports and Recreation Instructors|Diving instructor, ski instructor, tennis teacher, surfing instructor.',
    '801|Parking and Valet Attendants|Parking garage attendant, valet parker.', '802|Taxi and Rideshare Drivers and Chauffeurs|Cab driver, personal driver, platform/app-based rideshare driver.', '803|Shuttle Drivers|Airport shuttle driver, hotel shuttle driver, rental car shuttle driver.',
    '804|Goods Delivery People|Pizza delivery driver, grocery delivery driver, floral delivery, bicycle courier, package delivery person, appliance delivery driver, furniture delivery person, app/platform-based delivery person.',
    '805|Personal Vehicle and Equipment Cleaners|Car wash attendant, auto detailer, boat waxer.', '806|Private and Charter Bus Drivers|Motor coach bus driver, tour bus driver.', '807|Water Taxi Operators and Charter Boat Workers|Water taxi captain, air boat operator, charter boat deckhand, charter boat steward.',
    '808|Rickshaw, Pedicab, and Carriage Drivers|Horse drawn carriage driver, bike taxi driver.', '809|Home Movers|Furniture mover, packer, piano mover, art mover.', '810|Gas Pump Attendant|Gas pumper.'
  ];
  var OCC = RAW.map(function (l) { var a = l.split('|'); return { code: +a[0], title: a[1], ex: a[2], group: Math.floor(+a[0] / 100) - 1 }; });
  var CAP = 25000, STEP = 100;
  function n(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function p(x) { return Math.max(0, n(x)); }
  function cp(o, add) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in add) r[k] = add[k]; return r; }
  function occOf(code) { for (var i = 0; i < OCC.length; i++) if (String(OCC[i].code) === String(code)) return OCC[i]; return null; }
  function usd0(x) { x = Math.round(x) || 0; return (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US'); }

  /* one run: the checks from the final regulations, then the return with and without the deduction. level 0 = only what the curve needs */
  function run(inp, level) {
    var year = +inp.year === 2025 ? 2025 : 2026, st = /^(single|mfj|mfs|hoh)$/.test(inp.status) ? inp.status : 'single', joint = st === 'mfj';
    var self = inp.work === 'self', tips = p(inp.tips), svc = Math.min(tips, p(inp.svc)), kids = Math.floor(p(inp.kids));
    var other = p(inp.other), steps = [], qual = tips;
    function cut(k, amt, why) { amt = Math.min(qual, amt); if (amt > 0.004) { steps.push({ k: k, amt: amt, why: why }); qual -= amt; } }
    var occ = inp.occ === 'none' ? 'none' : (inp.occ ? occOf(inp.occ) : null);
    cut('svc', svc, 'Automatic service charges you cannot change are not tips.');
    if (occ === 'none') cut('occ', qual, 'Your job is not on the IRS list of occupations that customarily receive tips.');
    if (inp.reported === 'no') cut('rep', qual, 'Tips only count when they are shown on a W-2, 1099 or Form 4137.');
    if (inp.sstb === 'yes' && year === 2026) cut('sstb', qual, 'Tips earned in a specified service business (health, law, consulting and similar) do not count.');
    if (inp.ssn === 'no') cut('ssn', qual, 'A Social Security number on the return is required.');
    if (st === 'mfs') cut('mfs', qual, 'Married people must file jointly to claim this deduction.');
    var bizEmpty = self && (inp.bizNet === undefined || inp.bizNet === null || inp.bizNet === '' || (typeof inp.bizNet === 'number' && isNaN(inp.bizNet)));
    var bizEff = self ? (bizEmpty ? tips : n(inp.bizNet)) : 0;
    if (self && !bizEmpty) cut('net', Math.max(0, qual - Math.max(0, bizEff)), 'Self-employed: the deduction cannot be more than the business earns after expenses.');
    function itp(tipsDed, over) {
      var o = { year: year, status: st, age: 35, kids: kids, wages: other + (self ? 0 : tips), biz: self ? bizEff : 0, tips: tipsDed };
      return over ? cp(o, over) : o;
    }
    var base = IT.all(itp(0));
    var withD = qual > 0 ? IT.all(itp(qual)) : base;
    var ded = qual > 0 ? withD.f.tips : 0, afterCap = Math.min(qual, CAP);
    if (qual - afterCap > 0.004) steps.push({ k: 'cap', amt: qual - afterCap, why: 'The deduction is limited to $25,000.' });
    if (afterCap - ded > 0.004) steps.push({ k: 'phase', amt: afterCap - ded, why: 'The deduction shrinks by $100 for every $1,000 of income over ' + usd0(joint ? 300000 : 150000) + '.' });
    var thr = joint ? 300000 : 150000, agi = base.f.agi;
    var fedSaved = base.f.fedNet - withD.f.fedNet;
    var code = inp.state || '', stateKind = '', stateSaved = 0, rate = p(inp.stRate);
    if (code) {
      if (IT.NOTAX[code]) stateKind = 'none';
      else if (code === 'CA') stateKind = 'ca';
      else if (rate > 0) { stateKind = 'typed'; stateSaved = ded * rate / 100; } else stateKind = 'ask';
    }
    var out = { year: year, status: st, joint: joint, self: self, tips: tips, svc: svc, qual: qual, ded: ded, steps: steps, occ: occ, bizEmpty: bizEmpty, bizEff: bizEff, other: other,
      base: base, withD: withD, agi: agi, thr: thr, over: Math.max(0, agi - thr), cap: CAP, fedSaved: fedSaved, stateKind: stateKind, stateSaved: stateSaved, stateCode: code, rate: rate,
      totalSaved: fedSaved + stateSaved, effective: ded > 0 ? fedSaved / ded : 0, ficaDue: 0, next: null };
    if (level === 0) return out;
    if (tips > 0) {
      if (!self) out.ficaDue = IT.all(itp(0, { wages: other + tips })).fica - IT.all(itp(0, { wages: other })).fica;
      else out.ficaDue = IT.all(itp(0, { biz: bizEff })).f.seTax - IT.all(itp(0, { biz: Math.max(0, bizEff - tips) })).f.seTax;
      var r2 = run(cp(inp, { tips: tips + 1000, bizNet: self && !bizEmpty ? n(inp.bizNet) + 1000 : inp.bizNet }), 0);
      out.next = { dedMore: r2.ded - ded, taxMore: r2.withD.f.fedNet - withD.f.fedNet, taxMoreNoDed: r2.base.f.fedNet - base.f.fedNet };
    }
    return out;
  }
  /* federal tax saved at other tip amounts (the same checks applied) */
  function curve(inp, xs) {
    var self = inp.work === 'self', t0 = p(inp.tips), bn = inp.bizNet;
    return xs.map(function (x) {
      var o = cp(inp, { tips: x, svc: Math.min(p(inp.svc), x) });
      if (self && !(bn === undefined || bn === null || bn === '')) o.bizNet = n(bn) + (x - t0);
      var r = run(o, 0);
      return { x: x, ded: r.ded, saved: r.fedSaved };
    });
  }
  function search(q) {
    q = String(q || '').toLowerCase().trim(); if (!q) return OCC.slice();
    return OCC.filter(function (o) { return (o.title + ' ' + o.ex + ' ' + o.code).toLowerCase().indexOf(q) >= 0; });
  }
  return { OCC: OCC, GROUPS: GROUPS, CAP: CAP, STEP: STEP, run: run, curve: curve, occOf: occOf, search: search };
})();
/* NOTIPS-ENGINE:END */

CalcThis.initNoTipsCalc = function () {
  var E = CalcThis.ntEngine, IT = CalcThis.itEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ntTips')) return;
  var st = { year: 2026, work: 'emp', rep: 'yes', sstb: 'no', ssn: 'yes', adv: false };
  var NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  var ADV = ['ntSvc', 'ntKids'];
  var H = $('ntHint');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function setNote(id, t) { var e = $(id); if (!e) return; if (e.textContent !== (t || '')) e.textContent = t || ''; e.style.display = t ? '' : 'none'; }
  function show(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function setHint(m, at) {
    H.textContent = m || ''; H.style.display = m ? 'block' : 'none';
    if (m && at) { var el = $(at), f = el ? (el.closest('.fld') || el) : null; if (f && f.nextSibling !== H && f.parentNode) f.parentNode.insertBefore(H, f.nextSibling); }
  }
  function usd(x) { if (Math.abs(x) < 0.005) x = 0; return (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function mon0(x) { x = Math.round(x) || 0; return (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US'); }
  function read(id, o) {
    o = o || {};
    var el = $(id), s = el ? el.value.trim() : '';
    if (!s) return { e: true };
    var t = s.replace(/[$,\s]/g, '').replace(/^−/, '-');
    if (o.pc) t = t.replace(/%$/, '');
    if (/^[-+]?\.?$/.test(t)) return { e: true, partial: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { msg: (o.name || 'This box') + ' needs a plain number, such as ' + (o.ex || '1000') + '.' };
    var v = Number(t), max = o.max === undefined ? 1e9 : o.max;
    if (v < 0 && !o.neg) return { msg: (o.name || 'This box') + ' cannot be negative.' };
    if (Math.abs(v) > max) return { msg: (o.name || 'This box') + ' must be ' + (o.maxText || 'no more than 1,000,000,000') + '.' };
    if (o.int && v % 1 !== 0) return { msg: (o.name || 'This box') + ' must be a whole number.' };
    return { v: v };
  }
  var SPEC = {
    ntTips: { name: 'Tips', ex: '12000' }, ntSvc: { name: 'Service charges', ex: '800' }, ntBiz: { name: 'Business income', ex: '30000' }, ntOther: { name: 'Other pay', ex: '35000' },
    ntKids: { name: 'Children under 17', ex: '2', int: true, max: 20, maxText: 'a whole number up to 20' }, ntStRate: { name: 'State tax rate', ex: '4.5', pc: true, max: 20, maxText: 'no more than 20%' }
  };
  var KEY = { ntTips: 'tips', ntSvc: 'svc', ntBiz: 'bizNet', ntOther: 'other', ntKids: 'kids' };
  function stateVal() { return $('ntState').value || ''; }
  function occVal() { return $('ntOcc').value || ''; }
  function readAll() {
    var inp = { year: st.year, status: $('ntStatus').value || 'single', work: st.work, reported: st.rep, sstb: st.sstb, ssn: st.ssn, occ: occVal(), state: stateVal(), stRate: 0 }, soft = null;
    Object.keys(KEY).forEach(function (id) {
      if (id === 'ntBiz' && st.work !== 'self') return;
      var r = read(id, SPEC[id]);
      if (r.msg && !soft) soft = { msg: r.msg + ' It is left out for now.', at: id };
      if (r.v !== undefined) inp[KEY[id]] = r.v;
    });
    var c = stateVal();
    if (c && c !== 'CA' && !IT.NOTAX[c]) { var rr = read('ntStRate', SPEC.ntStRate); if (rr.msg && !soft) soft = { msg: rr.msg + ' It is left out for now.', at: 'ntStRate' }; else if (rr.v !== undefined) inp.stRate = rr.v; }
    return { inp: inp, soft: soft };
  }
  function tbl(id, head, rows, cls) {
    $(id).innerHTML = (head ? '<thead><tr>' + head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  var KIND = { svc: 'nt-no', occ: 'nt-no', rep: 'nt-no', sstb: 'nt-no', ssn: 'nt-no', mfs: 'nt-no', net: 'nt-no', cap: 'nt-cap', phase: 'nt-ph' };
  var LAB = { svc: 'Service charges (not tips)', occ: 'Job not on the IRS list', rep: 'Tips not reported on a form', sstb: 'Specified service business', ssn: 'No Social Security number', mfs: 'Married filing separately', net: 'Above what the business earns', cap: 'Over the $25,000 limit', phase: 'Lost to the income limit' };

  /* ---------- pictures ---------- */
  function drawFlow(r) {
    var tot = Math.max(r.tips, 0.01), h = '', run = r.tips;
    function bar(a, b, kind) { var x = Math.min(a, b) / tot * 100, w = Math.abs(b - a) / tot * 100; return '<span class="nt-track"><i class="' + kind + '" style="left:' + x.toFixed(4) + '%;width:' + w.toFixed(4) + '%"></i></span>'; }
    function row(k, v, a, b, kind, end) { return '<div class="nt-row' + (end ? ' nt-end' : '') + '" data-v="' + v.toFixed(2) + '"><span class="nt-k">' + esc(k) + '</span><span class="nt-v">' + v_(v) + '</span>' + bar(a, b, kind) + '</div>'; }
    function v_(v) { return mon0(v); }
    h += row('Tips you received', r.tips, 0, r.tips, 'nt-in');
    r.steps.forEach(function (s) { h += row(LAB[s.k], -s.amt, run - s.amt, run, KIND[s.k]); run -= s.amt; });
    h += row('Tips deduction', r.ded, 0, r.ded, 'nt-ded', true);
    h += '<div class="nt-row" data-v="' + r.fedSaved.toFixed(2) + '"><span class="nt-k">Federal tax you save</span><span class="nt-v">' + usd(r.fedSaved) + '</span>' + bar(0, Math.max(0, r.fedSaved), 'nt-tax') + '</div>';
    if (r.stateKind === 'typed') h += '<div class="nt-row" data-v="' + r.stateSaved.toFixed(2) + '"><span class="nt-k">State tax you save</span><span class="nt-v">' + usd(r.stateSaved) + '</span>' + bar(0, r.stateSaved, 'nt-st') + '</div>';
    h += '<div class="nt-row" data-v="' + r.ficaDue.toFixed(2) + '"><span class="nt-k">' + (r.self ? 'Self-employment tax still due on the tips' : 'Social Security and Medicare still due on the tips') + '</span><span class="nt-v">' + usd(r.ficaDue) + '</span>' + bar(0, r.ficaDue, 'nt-fica') + '</div>';
    $('ntFlow').innerHTML = h;
    setNote('ntFlowKey', 'All bars are on the same dollar scale, so the tax saved looks small next to the tips: the deduction lowers taxable income, it does not remove tax dollar for dollar.');
  }
  function drawCurve(r, inp) {
    var xmax = Math.max(30000, Math.ceil(r.tips * 1.25 / 5000) * 5000), N = 24, xs = [], i;
    for (i = 0; i <= N; i++) xs.push(xmax * i / N);
    var pts = E.curve(inp, xs), ymax = 1;
    pts.forEach(function (q) { ymax = Math.max(ymax, q.saved); });
    ymax = Math.max(100, Math.ceil(ymax * 1.15 / 100) * 100);
    var W = 340, Ht = 230, L = 52, R = 10, T = 14, B = 34, pw = W - L - R, ph = Ht - T - B;
    function X(x) { return L + x / xmax * pw; }
    function Y(y) { return T + ph - Math.max(0, y) / ymax * ph; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Federal tax saved by tips received" class="nt-svg">';
    [0, 0.5, 1].forEach(function (f) { var y = ymax * f; s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '" stroke="#E5DCCB" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (Y(y) + 4).toFixed(1) + '" text-anchor="end" font-size="12" fill="#6B5F52">' + mon0(y) + '</text>'; });
    [0, 0.5, 1].forEach(function (f) { var x = xmax * f; s += '<text x="' + X(x).toFixed(1) + '" y="' + (Ht - 10) + '" text-anchor="' + (f === 0 ? 'start' : f === 1 ? 'end' : 'middle') + '" font-size="12" fill="#6B5F52">' + mon0(x) + '</text>'; });
    if (xmax >= E.CAP) s += '<line x1="' + X(E.CAP).toFixed(1) + '" x2="' + X(E.CAP).toFixed(1) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#8A8F99" stroke-width="1.5" stroke-dasharray="4 3"/><text x="' + (X(E.CAP) - 4).toFixed(1) + '" y="' + (T + 11) + '" text-anchor="end" font-size="12" fill="#5C616B">$25,000 limit</text>';
    s += '<polyline fill="none" stroke="#B5761F" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(function (q) { return X(q.x).toFixed(1) + ',' + Y(q.saved).toFixed(1); }).join(' ') + '"/>';
    s += '<circle cx="' + X(r.tips).toFixed(1) + '" cy="' + Y(r.fedSaved).toFixed(1) + '" r="5.5" fill="#37503F" stroke="#fff" stroke-width="2"/></svg>';
    $('ntCurve').innerHTML = s;
    setNote('ntCurveKey', 'Federal tax saved at each amount of tips, with your other entries unchanged. The dot is you: ' + mon0(r.tips) + ' of tips saves ' + usd(r.fedSaved) + '.');
  }

  function notes(r, A) {
    var v = A.inp, t = $('ntTips').value.trim();
    var yr = st.year;
    setNote('ntYearNote', 'The deduction has the same rules and limits for 2025 and 2026. It exists for tax years 2025 to 2028.');
    var joint = v.status === 'mfj', thr = joint ? 300000 : 150000;
    setNote('ntStatusNote', v.status === 'mfs' ? 'Married filing separately cannot claim this deduction.' : 'The deduction starts to shrink above ' + mon0(thr) + ' of income.');
    setNote('ntWorkNote', st.work === 'self' ? 'Self-employed people can claim it too, up to what the business earns after expenses.' : 'Your tips are in the pay on your W-2 and are part of your income.');
    var o = v.occ ? (v.occ === 'none' ? 'none' : E.occOf(v.occ)) : null;
    setNote('ntOccNote', o === 'none' ? 'Tips only qualify for jobs on the IRS list, so nothing counts here.' : o ? 'On the IRS list: ' + o.title + ' (code ' + o.code + '). Examples: ' + o.ex : 'Optional. Pick your job to check it is on the IRS list of 71 occupations.');
    if (!r) {
      setNote('ntTipsNote', '');
      setNote('ntOtherNote', $('ntOther').value.trim() ? 'Type your tips to see the saving.' : '');
      setNote('ntBizNote', st.work === 'self' && $('ntBiz').value.trim() ? 'Type your tips to see the saving.' : '');
      setNote('ntSvcNote', $('ntSvc').value.trim() ? 'Type your tips first.' : '');
      setNote('ntKidsNote', $('ntKids').value.trim() ? 'Type your tips to see the saving.' : '');
      setNote('ntStRateNote', '');
    } else {
      var svc = r.steps.filter(function (s) { return s.k === 'svc'; })[0];
      setNote('ntTipsNote', r.ded > 0 ? mon0(r.ded) + ' of your ' + mon0(r.tips) + ' counts as a deduction.' : 'None of your tips count as a deduction: ' + (r.steps[0] ? r.steps[0].why : 'see the checks below.'));
      setNote('ntOtherNote', 'Your income before the deduction: ' + mon0(r.agi) + (r.over > 0 ? ', ' + mon0(r.over) + ' over the ' + mon0(r.thr) + ' where the deduction starts to shrink.' : ', under the ' + mon0(r.thr) + ' where the deduction starts to shrink.'));
      setNote('ntBizNote', st.work === 'self' ? (r.bizEmpty ? 'Empty: your tips are counted as all of the business income. Type it to apply the limit.' : 'The deduction cannot be more than ' + mon0(Math.max(0, r.bizEff)) + '.') : '');
      setNote('ntSvcNote', $('ntSvc').value.trim() ? (svc ? mon0(svc.amt) + ' is left out' + (v.svc > r.tips ? ' (all of your tips, since it was more than your tips)' : '') + '; the rest can count.' : 'Nothing is left out.') : '');
      setNote('ntKidsNote', $('ntKids').value.trim() ? 'Counted in the federal tax before and after the deduction.' : '');
      var c = v.state;
      setNote('ntStRateNote', !c || c === 'CA' || IT.NOTAX[c] ? '' : r.rate > 0 ? mon0(r.ded) + ' × ' + r.rate + '% = ' + usd(r.stateSaved) + ' of state tax saved, if your state also exempts tips.' : 'Leave empty if your state taxes tips.');
    }
    var sc = v.state;
    setNote('ntStateNote', !sc ? 'Optional. Pick a state to see what it does with tips.' : IT.NOTAX[sc] ? NAMES[sc] + ' has no state income tax on wages, so there is no state saving.' : sc === 'CA' ? 'California taxes tips in full: no state saving.' : NAMES[sc] + ' is not checked here. If it also exempts tips, type its tax rate below.');
    show('ntRateFld', !!sc && sc !== 'CA' && !IT.NOTAX[sc]);
    setNote('ntRepNote', st.rep === 'no' ? 'Report cash tips on Form 4137 and they count.' : 'The deduction needs them on a W-2, 1099 or Form 4137.');
    setNote('ntSstbNote', st.sstb === 'yes' ? (yr === 2026 ? 'Tips in these businesses do not count from 2026.' : 'No effect for 2025: the IRS gave transition relief (Notice 2025-69).') : 'Health, law, accounting, consulting, performing arts, athletics, financial services and similar businesses.');
    setNote('ntSsnNote', st.ssn === 'no' ? 'The deduction is not allowed without one.' : 'A Social Security number is required on the return.');
  }

  function render() {
    var A = readAll(), inp = A.inp, soft = A.soft, empty = null, req = null;
    var rt = read('ntTips', SPEC.ntTips);
    if (rt.msg) { empty = 'Fix your tips to see the result.'; req = { msg: rt.msg, at: 'ntTips' }; }
    else if (rt.partial) { empty = 'Finish typing your tips.'; req = { msg: 'Finish the number: digits only, such as 12000.', at: 'ntTips' }; }
    else if (rt.e) empty = 'Type the tips you received to see your saving.';
    else if (!(rt.v > 0)) { empty = 'Type an amount above 0.'; req = { msg: 'Your tips must be above 0.', at: 'ntTips' }; }
    $('ntTipsLab').textContent = 'Tips you received in ' + st.year;
    var yrLab = String(st.year);
    if (empty) {
      $('ntLab').textContent = 'Tax you save on ' + yrLab + ' tips'; $('ntBig').textContent = '—'; $('ntBig').parentNode.classList.remove('cc-long'); $('ntSub').textContent = empty; $('ntBody').style.display = 'none';
      $('ntMLab').textContent = 'Tax saved'; $('ntMVal').textContent = '—';
      var hh = req || soft; if (hh) setHint(hh.msg, hh.at); else setHint('');
      notes(null, A); return;
    }
    var r = E.run(inp, 1), big = usd(r.totalSaved);
    $('ntLab').textContent = 'Tax you save on ' + yrLab + ' tips'; $('ntBig').textContent = big; $('ntBig').parentNode.classList.toggle('cc-long', big.length > 14);
    $('ntSub').textContent = 'Tips deduction ' + mon0(r.ded) + ' on ' + mon0(r.tips) + ' of tips · federal ' + usd(r.fedSaved) + (r.stateKind === 'typed' ? ' · state ' + usd(r.stateSaved) : '');
    $('ntBody').style.display = ''; $('ntMLab').textContent = 'Tax saved'; $('ntMVal').textContent = big;
    var tip;
    if (r.ded > 0) tip = 'Your qualified tips lower your taxable income by ' + mon0(r.ded) + ' and your federal tax by ' + usd(r.fedSaved) + '. ' + (r.self ? 'Self-employment tax' : 'Social Security and Medicare') + ' of ' + usd(r.ficaDue) + ' is still due on the same tips.';
    else tip = 'No deduction: ' + (r.steps.length ? r.steps[r.steps.length - 1].why.replace(/\.$/, '') : 'check the entries') + '. Social Security and Medicare are still due on your tips.';
    if (r.steps.length && r.ded > 0) tip += ' ' + mon0(r.tips - r.ded) + ' of your tips did not count: see below.';
    $('ntTip').textContent = tip; $('ntTip').style.display = '';
    var hh2 = soft; if (hh2) setHint(hh2.msg, hh2.at); else setHint('');

    drawFlow(r); drawCurve(r, inp);

    /* the checks */
    var by = {}; r.steps.forEach(function (s) { by[s.k] = s; });
    function row(name, ok, text, flag) { return [name, text, flag ? 'cc-flag' : '']; }
    var rows = [];
    rows.push(['Job on the IRS list', r.occ === 'none' ? 'No: nothing qualifies' : r.occ ? 'Yes: ' + esc(r.occ.title) : 'Not checked: pick your job'], ['Voluntary tips, not service charges', by.svc ? 'Removed ' + mon0(by.svc.amt) : 'All counted'], ['Shown on a W-2, 1099 or Form 4137', by.rep ? 'Removed ' + mon0(by.rep.amt) : 'Yes'],
      ['Not in a specified service business', by.sstb ? 'Removed ' + mon0(by.sstb.amt) : (inp.sstb === 'yes' ? 'Not applied for 2025 (transition relief)' : 'Yes')], ['Social Security number on the return', by.ssn ? 'Removed ' + mon0(by.ssn.amt) : 'Yes'], ['Filing status allowed', by.mfs ? 'Removed ' + mon0(by.mfs.amt) : 'Yes']);
    if (r.self) rows.push(['Within what the business earns', by.net ? 'Removed ' + mon0(by.net.amt) : r.bizEmpty ? 'Not applied: type your business income' : 'Yes']);
    rows.push(['Under the $25,000 limit', by.cap ? 'Over by ' + mon0(by.cap.amt) : 'Yes: room left ' + mon0(Math.max(0, E.CAP - r.qual))], ['Income below the shrink point', by.phase ? 'Shrinks by ' + mon0(by.phase.amt) : 'Yes: ' + mon0(r.agi) + ' against ' + mon0(r.thr)]);
    var flags = rows.map(function (q) { return /^(Removed|Over by|Shrinks|No:)/.test(q[1]) ? 'cc-flag' : ''; });
    tbl('ntChk', ['Check', 'Result'], rows.map(function (q) { return q.slice(0, 2); }), flags);

    /* the return with and without */
    var b = r.base.f, w = r.withD.f;
    tbl('ntRet', ['', 'Without the deduction', 'With it'], [
      ['Income (AGI)', mon0(b.agi), mon0(w.agi)], ['Taxable income', mon0(b.taxable), mon0(w.taxable)], ['Federal income tax', usd(b.fedNet), usd(w.fedNet)], ['You save', '', usd(r.fedSaved)]
    ], ['', '', '', 'nt-sum']);
    setNote('ntRetKey', 'Federal income tax after credits. The deduction is claimed on Schedule 1-A of your return, so the saving arrives when you file: a smaller bill or a bigger refund.');

    /* what the next tips are worth */
    if (r.next) {
      $('ntNext').textContent = 'Another $1,000 of tips adds ' + usd(r.next.taxMore) + ' to your federal tax instead of ' + usd(r.next.taxMoreNoDed) + (r.next.dedMore > 0.5 ? ': ' + mon0(r.next.dedMore) + ' more of it is deducted.' : r.ded > 0 ? ': the deduction is already at its limit.' : '.');
      show('ntNextWrap', true);
    } else show('ntNextWrap', false);

    /* saving at other tip amounts */
    var xs = [5000, 10000, 15000, 20000, 25000, 30000, 40000], pts = E.curve(inp, xs);
    tbl('ntTab', ['Tips', 'Deduction', 'Federal tax saved'], pts.map(function (q) { return [mon0(q.x), mon0(q.ded), usd(q.saved)]; }));
    setNote('ntTabKey', 'Same entries, different amounts of tips. The deduction stops growing at $25,000.');

    $('ntCopyTxt').textContent = 'No tax on tips, ' + yrLab + ': ' + mon0(r.tips) + ' of tips, deduction ' + mon0(r.ded) + ', federal tax saved ' + usd(r.fedSaved) + (r.stateKind === 'typed' ? ', state tax saved ' + usd(r.stateSaved) : '') + '. Social Security and Medicare still due on the tips: ' + usd(r.ficaDue) + '. Estimate from calcthis.co/no-tax-on-tips-calculator/.';
    var how = ['Tips received ' + mon0(r.tips) + (r.steps.filter(function (s) { return s.k !== 'cap' && s.k !== 'phase'; }).length ? ', minus the amounts that do not qualify = ' + mon0(r.qual) + ' of qualified tips.' : ', all qualified.'),
      'The deduction is limited to $25,000, minus $100 for every $1,000 of income over ' + mon0(r.thr) + ' (yours is ' + mon0(r.agi) + '): ' + mon0(r.ded) + '.',
      'Taxable income falls from ' + mon0(b.taxable) + ' to ' + mon0(w.taxable) + ', and the ' + st.year + ' federal tax from ' + usd(b.fedNet) + ' to ' + usd(w.fedNet) + ': ' + usd(r.fedSaved) + ' saved.'];
    $('ntHow').innerHTML = how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    notes(r, A);
    [].forEach.call(document.querySelectorAll('#ntBody table'), function (t) { t.classList.remove('nt-tight'); var wd = t.parentNode.clientWidth; if (wd && t.getBoundingClientRect().width > wd + 0.5) t.classList.add('nt-tight'); });
  }

  /* ---------- typeahead (same behaviour as the paycheck State field) ---------- */
  function typeahead(hidId, inId, listId, opts, label, onPick, none) {
    var el = $(hidId), input = $(inId), box = $(listId), val = '', hits = [], act = -1;
    Object.defineProperty(el, 'value', { configurable: true, get: function () { return val; }, set: function (v) { val = v || ''; input.value = label(val); } });
    function rank(o, q) { if (o.label.toLowerCase().indexOf(q) === 0) return 0; if ((' ' + o.s).indexOf(' ' + q) >= 0) return 1; return o.s.indexOf(q) >= 0 ? 2 : -1; }
    function close() { box.style.display = 'none'; input.setAttribute('aria-expanded', 'false'); act = -1; }
    function open(full) {
      var q = full ? '' : input.value.trim().toLowerCase(), found = [];
      opts().forEach(function (o, i) { var rk = q ? rank(o, q) : 0; if (rk >= 0) found.push({ o: o, r: rk, i: i }); });
      found.sort(function (x, y) { return x.r - y.r || x.i - y.i; });
      hits = found.map(function (h) { return h.o; });
      act = q && hits.length ? 0 : -1;
      box.innerHTML = hits.length ? hits.map(function (o, i) { return '<button type="button" class="st-ta-opt' + (!q && o.v === val ? ' on' : '') + (q && i === act ? ' kb' : '') + '" role="option" data-i="' + i + '"><span>' + esc(o.label) + '</span>' + (o.tag ? '<b>' + esc(o.tag) + '</b>' : '') + '</button>'; }).join('') : '<div class="st-ta-none">' + none + ' “' + esc(input.value) + '”.</div>';
      box.style.display = 'block'; input.setAttribute('aria-expanded', 'true');
      var cur = box.querySelector('.st-ta-opt.on'); box.scrollTop = cur && !q ? Math.max(0, cur.offsetTop - 60) : 0;
    }
    function pick(o) { if (!o) return; var changed = o.v !== val; close(); el.value = o.v; input.blur(); if (changed) onPick(); }
    input.addEventListener('focus', function () { input.select(); open(true); });
    input.addEventListener('input', function (e) { e.stopPropagation(); if (!input.value.trim() && val) { val = ''; onPick(); } open(!input.value.trim()); });
    input.addEventListener('blur', function () { setTimeout(function () { close(); input.value = label(val); }, 150); });
    input.addEventListener('keydown', function (e) {
      var os = box.querySelectorAll('.st-ta-opt');
      if (e.key === 'Escape') { close(); input.value = label(val); return; }
      if (!os.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = e.key === 'ArrowDown' ? Math.min(os.length - 1, act + 1) : Math.max(0, act - 1); [].forEach.call(os, function (o, i) { o.classList.toggle('kb', i === act); }); os[act].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(hits[act >= 0 ? act : 0]); }
    });
    box.addEventListener('mousedown', function (e) { e.preventDefault(); var bt = e.target.closest('.st-ta-opt'); if (bt) pick(hits[+bt.getAttribute('data-i')]); });
  }
  var ST_OPTS = [{ v: '', label: 'Federal taxes only', s: 'federal taxes only no state' }];
  Object.keys(NAMES).sort(function (x, y) { return NAMES[x] < NAMES[y] ? -1 : 1; }).forEach(function (cd) { ST_OPTS.push({ v: cd, label: NAMES[cd], s: (NAMES[cd] + ' ' + cd).toLowerCase() }); });
  var OC_OPTS = [{ v: '', label: 'Not checked', s: 'not checked skip' }, { v: 'none', label: 'My job is not on the list', s: 'my job is not on the list none other' }];
  E.OCC.forEach(function (o) { OC_OPTS.push({ v: String(o.code), label: o.title, tag: String(o.code), s: (o.title + ' ' + o.ex + ' ' + o.code + ' ' + E.GROUPS[o.group]).toLowerCase() }); });
  typeahead('ntState', 'ntStateIn', 'ntStateList', function () { return ST_OPTS; }, function (v) { if (!v) return ''; for (var i = 0; i < ST_OPTS.length; i++) if (ST_OPTS[i].v === v) return ST_OPTS[i].label; return ''; }, function () { $('ntStRate').value = ''; render(); }, 'No state matches');
  typeahead('ntOcc', 'ntOccIn', 'ntOccList', function () { return OC_OPTS; }, function (v) { if (!v) return ''; for (var i = 0; i < OC_OPTS.length; i++) if (OC_OPTS[i].v === v) return OC_OPTS[i].label; return ''; }, function () { render(); }, 'No job matches');

  /* ---------- controls ---------- */
  function segSet(id, key, v) { st[key] = v; [].forEach.call($(id).children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); }
  function workUI() { show('ntBizW', st.work === 'self'); }
  [['ntYear', 'year'], ['ntWork', 'work'], ['ntRep', 'rep'], ['ntSstb', 'sstb'], ['ntSsn', 'ssn']].forEach(function (q) {
    [].forEach.call($(q[0]).children, function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-v'); segSet(q[0], q[1], q[1] === 'year' ? +v : v); workUI(); render(); }); });
  });
  $('ntTips').closest('.card').addEventListener('input', function () { render(); });
  $('ntStatus').addEventListener('change', render);
  $('ntEx').addEventListener('click', function () { $('ntTips').value = '12,000'; $('ntOther').value = '30,000'; render(); });
  function pickFirst(id, v) { var o = document.querySelector('#' + id + ' .csel-opt[data-value="' + v + '"]'); if (o && $(id).value !== v) o.click(); }
  function resetAdv() { ADV.forEach(function (id) { $(id).value = ''; }); segSet('ntRep', 'rep', 'yes'); segSet('ntSstb', 'sstb', 'no'); segSet('ntSsn', 'ssn', 'yes'); }
  $('ntClear').addEventListener('click', function () {
    ['ntTips', 'ntOther', 'ntBiz', 'ntStRate'].forEach(function (id) { $(id).value = ''; });
    resetAdv(); segSet('ntWork', 'work', 'emp'); workUI(); $('ntState').value = ''; $('ntOcc').value = ''; pickFirst('ntStatus', 'single'); render();
  });
  $('ntAdvBtn').addEventListener('click', function () {
    st.adv = !st.adv; $('ntAdvBtn').classList.toggle('open', st.adv); $('ntAdvBtnLab').textContent = st.adv ? 'Go simple' : 'Go advanced'; $('ntAdvIn').style.display = st.adv ? '' : 'none';
    if (!st.adv) resetAdv();
    render();
  });
  window.addEventListener('resize', function () { [].forEach.call(document.querySelectorAll('#ntBody table'), function (t) { t.classList.remove('nt-tight'); var wd = t.parentNode.clientWidth; if (wd && t.getBoundingClientRect().width > wd + 0.5) t.classList.add('nt-tight'); }); });
  workUI(); render();
};
/* NOTIPS:END */
