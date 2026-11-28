/* ORACLE for income-tax-calculator/california: an INDEPENDENT re-implementation (never CalcThis.itEngine / payEngine). Typed again from the sources in
   md-files/calcthis-incometax-sources.md (rate tables written as bracket widths; forms followed line by line). Random returns for 2025 and 2026,
   all filing statuses, with random added items, driven through the real inputs and compared with what the page DISPLAYS (headline, key figures,
   line-by-line table, California table, take-home). State estimates other than California are only checked for the nine no-wage-tax states. */
module.exports = async function (ctx) {
  const PAGE = 'CA';
  let seed = 77001; const R = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1)), chance = (p) => R() < p;
  const fails = []; let runs = 0, cmp = 0;
  const bad = (m) => { if (fails.length < 40) fails.push(m); };
  const money = (t) => { const m = String(t).replace(/,/g, '').match(/(−|-)?\+?\$([\d.]+)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : NaN; };
  const near = (got, exp, tag, tol) => { cmp++; if (!(Math.abs(got - exp) <= (tol === undefined ? 0.0101 : tol))) bad(tag + ' got ' + got + ' expected ' + (+exp).toFixed(4)); };
  const pos = (x) => Math.max(0, x), mn = Math.min, mx = Math.max, ceilE = (x) => Math.ceil(x - 1e-9);

  /* ---------- own federal figures ---------- */
  const W = {
    2025: { single: [11925, 36550, 54875, 93950, 53225, 375825], mfj: [23850, 73100, 109750, 187900, 106450, 250550], mfs: [11925, 36550, 54875, 93950, 53225, 125275], hoh: [17000, 47850, 38500, 93950, 53200, 375850] },
    2026: { single: [12400, 38000, 55300, 96075, 54450, 384375], mfj: [24800, 76000, 110600, 192150, 108900, 256250], mfs: [12400, 38000, 55300, 96075, 54450, 128125], hoh: [17700, 49750, 38250, 96050, 54450, 384400] }
  };
  const PCT = [10, 12, 22, 24, 32, 35, 37];
  const sk = (s) => s === 'qss' ? 'mfj' : s;
  const ordinary = (y, s, x) => { let t = 0, left = pos(x); const w = W[y][sk(s)]; for (let i = 0; i < 7 && left > 0; i++) { const p = i < 6 ? mn(left, w[i]) : left; t += p * PCT[i] / 100; left -= p; } return t; };
  const topStart = (y, s) => W[y][sk(s)].reduce((a, b) => a + b, 0);
  const byS = (s, single, mfj, mfs, hoh, qss) => ({ single: single, mfj: mfj, mfs: mfs, hoh: hoh, qss: qss === undefined ? mfj : qss })[s];
  const gainTops = (y, s) => y === 2025 ? byS(s, [48350, 533400], [96700, 600050], [48350, 300000], [64750, 566700]) : byS(s, [49450, 545500], [98900, 613700], [49450, 306850], [66200, 579600]);
  const stdBase = (y, s) => y === 2025 ? byS(s, 15750, 31500, 15750, 23625) : byS(s, 16100, 32200, 16100, 24150);
  const gainTax = (y, s, ti, pref) => {
    const p = mn(ti, pref), o = ti - p, [a, b] = gainTops(y, s);
    const at0 = mx(0, mn(ti, a) - o), at15 = mx(0, mn(ti, b) - mx(o, a)), at20 = p - at0 - at15;
    return mn(ordinary(y, s, o) + 0.15 * at15 + 0.2 * at20, ordinary(y, s, ti));
  };
  const EIC = {
    2025: { inv: 11950, earn: [8490, 12730, 17880, 17880], max: [649, 4328, 7152, 8046], start: [10620, 23350, 23350, 23350], startJ: [17730, 30470, 30470, 30470], end: [19104, 50434, 57310, 61555], endJ: [26214, 57554, 64430, 68675] },
    2026: { inv: 12200, earn: [8680, 13020, 18290, 18290], max: [664, 4427, 7316, 8231], start: [10860, 23890, 23890, 23890], startJ: [18140, 31160, 31160, 31160], end: [19540, 51593, 58629, 62974], endJ: [26820, 58863, 65899, 70244] }
  };
  const fedCalc = (i) => {
    const y = i.year, s = i.status, J = s === 'mfj', n = (v) => v || 0;
    const age = i.age === undefined ? 35 : i.age, sAge = i.spAge === undefined ? 35 : i.spAge;
    const defer = (a) => (y === 2025 ? 23500 : 24500) + (a >= 60 && a <= 63 ? 11250 : a >= 50 ? (y === 2025 ? 7500 : 8000) : 0);
    const w1 = n(i.wages), w2 = J || s === 'mfs' ? n(i.spWages) : 0, wS = J ? w2 : 0;
    const k1 = mn(n(i.k401), defer(age), w1), k2 = J ? mn(n(i.spK401), defer(sAge), wS) : 0;
    const wages = w1 - k1 + wS - k2;
    const base = y === 2025 ? 176100 : 184500;
    const biz1 = n(i.biz), farm = n(i.farm), net = biz1 + farm;
    let e = net > 0 ? net * 0.9235 : 0; if (e < 400) e = 0;
    const seSS = mn(e, pos(base - mn(w1, base))) * 0.124, se = seSS + e * 0.029, half = se / 2;
    const bizInc = biz1 + farm;
    const qd = n(i.divQual), od = mx(n(i.divOrd), qd), st = n(i.gainST), lt = n(i.gainLT), nc = st + lt;
    const cap = nc >= 0 ? nc : -mn(-nc, s === 'mfs' ? 1500 : 3000), ltg = nc > 0 ? pos(mn(lt, nc)) : 0;
    const intT = n(i.intTax), intE = n(i.intExempt), other = n(i.gainOther) + n(i.rental) + n(i.iraDist) + n(i.pension) + n(i.unemp) + n(i.stateRefund) + n(i.alimonyIn) + n(i.otherInc);
    const pre = wages + intT + od + cap + bizInc + other;
    const hsa = i.dependent ? 0 : mn(n(i.hsa), (y === 2025 ? (i.hsaFam ? 8550 : 4300) : (i.hsaFam ? 8750 : 4400)) + (age >= 55 ? 1000 : 0));
    const comp = pos(bizInc - half), sep = mn(n(i.sep), 0.2 * comp, y === 2025 ? 70000 : 72000), health = mn(n(i.health), pos(comp - sep));
    const edAdj = mn(n(i.educator), y === 2025 ? 300 : 350), flat = n(i.earlyPen) + n(i.alimonyOut) + n(i.reservist) + n(i.otherAdj);
    const a0 = hsa + sep + health + half + edAdj + flat;
    const ssT = (adj) => { const b = n(i.ss); if (!b) return 0; const prov = b / 2 + pre + intE - adj; if (prov <= 0) return 0; if (s === 'mfs') return 0.85 * mn(prov, b); const t1 = J ? 32000 : 25000, t2 = J ? 44000 : 34000; if (prov <= t1) return 0; if (prov <= t2) return mn(0.5 * b, (prov - t1) / 2); return mn(0.85 * b, 0.85 * (prov - t2) + mn(0.5 * b, (t2 - t1) / 2)); };
    const magi = pre + ssT(a0) - a0;
    const iraOne = (put, ageX, covered, spCov, compX) => {
      const lim = (y === 2025 ? 7000 : 7500) + (ageX >= 50 ? (y === 2025 ? 1000 : 1100) : 0);
      let rng = null;
      if (s === 'mfs') { if (covered || spCov) rng = [0, 10000]; }
      else if (covered) rng = J || s === 'qss' ? (y === 2025 ? [126000, 146000] : [129000, 149000]) : (y === 2025 ? [79000, 89000] : [81000, 91000]);
      else if (J && spCov) rng = y === 2025 ? [236000, 246000] : [242000, 252000];
      let room = lim;
      if (rng) { if (magi >= rng[1]) room = 0; else if (magi > rng[0]) room = mx(200, 10 * ceilE(lim * (rng[1] - magi) / (rng[1] - rng[0]) / 10)); }
      return mn(put, lim, pos(compX), room);
    };
    const cov1 = i.covered === undefined ? k1 > 0 : i.covered, cov2 = i.spCovered === undefined ? k2 > 0 : i.spCovered;
    const comp1 = w1 + pos(net - half);
    const ira1 = iraOne(n(i.ira), age, cov1, J && cov2, J ? comp1 + wS : comp1);
    const ira2 = J ? iraOne(n(i.spIra), sAge, cov2, cov1, comp1 + wS - mn(n(i.ira), comp1 + wS)) : 0;
    const ira = ira1 + ira2;
    const tss = ssT(a0 + ira);
    const magiSL = pre + tss - a0 - ira;
    let sl = 0; if (n(i.student) && s !== 'mfs' && !i.dependent) { const lo = J ? (y === 2025 ? 170000 : 175000) : 85000, wd = J ? 30000 : 15000; sl = mn(n(i.student), 2500) * (1 - mn(1, pos(magiSL - lo) / wd)); }
    const adj = a0 + ira + sl, total = pre + tss, agi = total - adj;
    const earnedDed = pos(wages + pos(bizInc) - half);
    const boxes = (age >= 65 ? 1 : 0) + (i.blind ? 1 : 0) + (J ? (sAge >= 65 ? 1 : 0) + (i.spBlind ? 1 : 0) : 0);
    const perBox = s === 'single' || s === 'hoh' ? (y === 2025 ? 2000 : 2050) : (y === 2025 ? 1600 : 1650);
    let sb = stdBase(y, s); if (i.dependent) sb = mn(sb, mx(1350, earnedDed + 450));
    const std = sb + boxes * perBox;
    const med = pos(n(i.medical) - 0.075 * pos(agi));
    const saltPaid = (i.saltIncome === undefined ? n(i.stW) + n(i.locW) : i.saltIncome) + n(i.saltProp);
    const capS = y === 2025 ? 40000 : 40400, thrS = y === 2025 ? 500000 : 505000;
    let sc = mx(10000, capS - 0.3 * pos(agi - (s === 'mfs' ? thrS / 2 : thrS))); if (s === 'mfs') sc /= 2;
    const salt = mn(saltPaid, sc);
    const mLim = s === 'mfs' ? 375000 : 750000, mort = n(i.mortBal) > mLim ? n(i.mortgage) * mLim / i.mortBal : n(i.mortgage);
    let gifts = mn(n(i.charCash), 0.6 * pos(agi)) + mn(n(i.charOther), 0.3 * pos(agi)); if (y === 2026) gifts = pos(gifts - 0.005 * pos(agi));
    const itemized = med + salt + mort + gifts;
    const over = (a, b) => pos(agi - (J ? b : a)), notS = s !== 'mfs';
    const tips = notS && n(i.tips) ? pos(mn(n(i.tips), 25000) - 100 * Math.floor(over(150000, 300000) / 1000)) : 0;
    const ot = notS && n(i.overtime) ? pos(mn(n(i.overtime), J ? 25000 : 12500) - 100 * Math.floor(over(150000, 300000) / 1000)) : 0;
    const car = n(i.carInt) ? pos(mn(n(i.carInt), 10000) - 200 * ceilE(over(100000, 200000) / 1000)) : 0;
    const seniors = (age >= 65 ? 1 : 0) + (J && sAge >= 65 ? 1 : 0), senior = notS ? seniors * pos(6000 - 0.06 * over(75000, 150000)) : 0;
    const s1a = tips + ot + car + senior;
    const nonItem = y === 2026 ? mn(n(i.charCash), J ? 2000 : 1000) : 0;
    const qbiBase = pos(bizInc - half - health - sep), pref = qd + ltg, pre62 = n(i.iso) + n(i.pab) + n(i.idc);
    /* premium credit */
    let ptcC = 0, ptcNet = 0, repay = 0;
    if (i.ptcPrem || i.ptcAptc) {
      const fam = i.ptcSize || (1 + (J ? 1 : 0) + n(i.kids) + n(i.deps));
      const line = (y === 2025 ? 15060 + 5380 * (fam - 1) : 15650 + 5500 * (fam - 1));
      const inc = pos(agi + intE + (n(i.ss) - tss)), p = Math.floor(inc / line * 100 + 1e-9);
      if (s !== 'mfs' && !i.dependent && p >= 100 && !(y === 2026 && inc > 4 * line)) {
        let fig;
        if (y === 2025) { const q = mn(p, 400); const pts = [[150, 0], [200, 2], [250, 4], [300, 6], [400, 8.5]]; fig = 0; for (let k = 1; k < pts.length; k++) if (q > pts[k - 1][0]) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; fig = y0 + (y1 - y0) * (mn(q, x1) - x0) / (x1 - x0); } if (q >= 400) fig = 8.5; fig = Math.round(fig * 100 + 1e-7) / 10000; }
        else { const bands = [[0, 133, 2.1, 2.1], [133, 150, 3.14, 4.19], [150, 200, 4.19, 6.6], [200, 250, 6.6, 8.44], [250, 300, 8.44, 9.96], [300, 100000, 9.96, 9.96]]; const b = bands.find((x) => p >= x[0] && p < x[1]); fig = Math.round((b[2] + (b[3] - b[2]) * (p - b[0]) / (b[1] - b[0])) * 100) / 10000; }
        ptcC = pos(mn(n(i.ptcPrem), n(i.ptcBench) - Math.round(fig * inc * 100) / 100));
      }
      const d = ptcC - n(i.ptcAptc);
      if (d >= 0) ptcNet = d; else { repay = -d; if (y === 2025 && p < 400) repay = mn(repay, (p < 200 ? 375 : p < 300 ? 975 : 1625) * (s === 'single' ? 1 : 2)); }
    }
    const scen = (item) => {
      let ded = item ? itemized : std; const below = s1a + (item ? 0 : nonItem);
      const tib = pos(agi - ded - below);
      const thr = byS(s, y === 2025 ? 197300 : 201750, y === 2025 ? 394600 : 403500, y === 2025 ? 197300 : 201775, y === 2025 ? 197300 : 201750), range = (y === 2025 ? 50000 : 75000) * (sk(s) === 'mfj' ? 2 : 1);
      const ph = mx(0, mn(1, (tib - thr) / range));
      let q = 0.2 * qbiBase; if (ph > 0) q *= (1 - ph) * (i.sstb ? 1 - ph : 1);
      q = mn(q, 0.2 * pos(tib - pref));
      if (y === 2026 && qbiBase >= 1000 && !(i.sstb && ph >= 1) && q < 400) q = mn(400, tib);
      if (!(tib > 0)) q = 0;
      if (item && y === 2026) ded -= 2 / 37 * mn(ded, pos(agi - below - q - topStart(y, s)));
      const ti = pos(agi - ded - below - q);
      const reg = gainTax(y, s, ti, pref);
      /* Form 6251 */
      let amti = agi - ded - below - q + senior + (item ? salt : std) - n(i.stateRefund) + pre62;
      const T = y === 2025 ? { ex: byS(s, 88100, 137000, 68500, 88100), at: byS(s, 626350, 1252700, 626350, 626350), r: 0.25, bp: 239100, add: 900350 } : { ex: byS(s, 90100, 140200, 70100, 90100), at: byS(s, 500000, 1000000, 500000, 500000), r: 0.5, bp: 244500, add: 640200 };
      if (s === 'mfs' && amti > T.add) amti += mn(T.ex, T.r * (amti - T.add));
      const base6 = pos(amti - pos(T.ex - T.r * pos(amti - T.at)));
      const bp = s === 'mfs' ? T.bp / 2 : T.bp, flat2 = (x) => x <= bp ? 0.26 * x : 0.26 * bp + 0.28 * (x - bp);
      let tmt = flat2(base6);
      if (pref > 0 && base6 > 0) { const [c0, c15] = gainTops(y, s), g = mn(base6, pref), o = base6 - g, ro = pos(ti - pref); const r0 = pos(c0 - ro), z = mn(g, r0), f = mn(g - z, pos(c15 - (r0 + ro))); tmt = mn(tmt, flat2(o) + 0.15 * f + 0.2 * (g - z - f)); }
      const amt = pos(tmt - (reg + repay));
      return { item: item, ded: ded, ti: ti, reg: reg, amt: amt, q: q };
    };
    let pickS;
    if (i.dedMode === 'std') pickS = scen(false); else if (i.dedMode === 'item') pickS = scen(true);
    else { const a = scen(false), b = itemized > 0 ? scen(true) : null; pickS = b && (b.reg + b.amt < a.reg + a.amt - 0.005 || (Math.abs(b.reg + b.amt - a.reg - a.amt) < 0.005 && b.ti < a.ti - 0.005)) ? b : a; }
    const ti = pickS.ti, pool = pickS.reg + pickS.amt + repay; let left = pool;
    const take = (x) => { const u = mn(pos(x), left); left -= u; return u; };
    if (i.ftcPaid) { const small = i.ftcPaid <= (J ? 600 : 300); take(mn(i.ftcPaid, small ? i.ftcPaid : (ti > 0 ? pickS.reg * mn(1, n(i.ftcInc) / ti) : 0))); }
    const earn1 = w1 - k1 + pos(net - half), low = J ? mn(earn1, wS - k2) : earn1;
    if (i.careExp && s !== 'mfs' && i.careNum > 0 && low > 0) {
      const limit = pos((i.careNum >= 2 ? 6000 : 3000) - mn(n(i.careBen), 5000)), x = mn(i.careExp, limit, low);
      let pc; if (y === 2025) pc = mx(20, 35 - ceilE(pos(agi - 15000) / 2000)); else { pc = mx(35, 50 - ceilE(pos(agi - 15000) / 2000)); const h = J ? 150000 : 75000; if (agi > h) pc = mx(20, pc - ceilE((agi - h) / (J ? 4000 : 2000))); }
      take(x * pc / 100);
    }
    let eduRef = 0;
    if (i.edu1) { const ex = i.edu1, ao = mn(ex, 2000) + 0.25 * pos(mn(ex, 4000) - 2000), ll = 0.2 * mn(ex, 10000), useA = ao >= ll; const rt = Math.round(mx(0, mn(1, ((J ? 180000 : 90000) - agi) / (J ? 20000 : 10000))) * 1000) / 1000; if (s !== 'mfs' && !i.dependent && rt > 0) { eduRef = useA ? 0.4 * ao * rt : 0; take((useA ? 0.6 * ao : ll) * rt); } }
    const sv1 = k1 + mn(n(i.ira), (y === 2025 ? 7000 : 7500) + (age >= 50 ? (y === 2025 ? 1000 : 1100) : 0)), sv2 = J ? k2 + mn(n(i.spIra), (y === 2025 ? 7000 : 7500) + (sAge >= 50 ? (y === 2025 ? 1000 : 1100) : 0)) : 0;
    if (sv1 + sv2 > 0 && !i.dependent) { const tiers = byS(s, y === 2025 ? [23750, 25500, 39500] : [24250, 26250, 40250], y === 2025 ? [47500, 51000, 79000] : [48500, 52500, 80500], y === 2025 ? [23750, 25500, 39500] : [24250, 26250, 40250], y === 2025 ? [35625, 38250, 59250] : [36375, 39375, 60375], y === 2025 ? [23750, 25500, 39500] : [24250, 26250, 40250]); const rr = agi <= tiers[0] ? 0.5 : agi <= tiers[1] ? 0.2 : agi <= tiers[2] ? 0.1 : 0; take(rr * ((age >= 18 ? mn(2000, sv1) : 0) + (J && sAge >= 18 ? mn(2000, sv2) : 0))); }
    let imp = 0, clean = 0;
    if (y === 2025) { imp = mn(1200, mn(0.3 * n(i.windows), 600) + mn(0.3 * n(i.insul), 1200)) + mn(0.3 * n(i.heatpump), 2000); clean = 0.3 * n(i.solar); take(imp); }
    if (y === 2025 && i.evUsed) { const lim = sk(s) === 'mfj' ? 150000 : s === 'hoh' ? 112500 : 75000; if (agi <= lim && i.evUsed <= 25000 && !i.dependent) take(mn(4000, 0.3 * i.evUsed)); }
    const kids = n(i.kids), deps = n(i.deps);
    let ct = i.dependent ? 0 : 2200 * kids + 500 * deps; ct = pos(ct - 50 * ceilE(pos(agi - (J ? 400000 : 200000)) / 1000));
    const ctUsed = take(ct);
    take(n(i.otherCredit)); if (y === 2025) take(clean);
    const afterCr = left;
    const medT = w1 + wS, aT = J ? 250000 : s === 'mfs' ? 125000 : 200000;
    const addl = 0.009 * pos(medT - aT) + 0.009 * pos(e - pos(aT - medT)), held = 0.009 * (pos(w1 - 200000) + pos(wS - 200000));
    const nii = pos(intT + od + cap + n(i.rental)), niit = 0.038 * pos(mn(nii, agi - byS(s, 200000, 250000, 125000, 200000, 250000)));
    let hh = 0; if (i.hhW) hh = (i.hhW >= (y === 2025 ? 2800 : 3000) ? 0.153 * mn(i.hhW, base) : 0) + (i.hhQ ? 0.006 * mn(i.hhW, 7000) : 0);
    const totalTax = afterCr + se + addl + niit + hh + n(i.hbr) + n(i.otherTax);
    const earned = wages + (e || bizInc ? bizInc - half : 0), invest = intT + intE + od + pos(cap) + n(i.rental);
    const nk = mn(3, kids);
    let eic = 0;
    if (!i.dependent && s !== 'mfs' && invest <= EIC[y].inv && (nk > 0 || (age >= 25 && age < 65) || (J && sAge >= 25 && sAge < 65)) && earned > 0) {
      const E = EIC[y], inP = mn(E.max[nk], E.max[nk] * earned / E.earn[nk]), st0 = J ? E.startJ[nk] : E.start[nk], en = J ? E.endJ[nk] : E.end[nk];
      eic = pos(mn(inP, E.max[nk] * (1 - pos(mx(agi, earned) - st0) / (en - st0))));
    }
    let actc = 0; const unused = ct - ctUsed;
    if (!i.dependent && kids && unused > 0) { const c = mn(unused, 1700 * kids), f15 = 0.15 * pos(pos(earned) - 2500); actc = mn(c, f15); if (kids >= 3 && f15 < c) actc = mn(c, mx(f15, pos(0.062 * (mn(w1, base) + mn(wS, base)) + 0.0145 * medT + held + half - eic))); }
    const refundable = actc + eic + eduRef + ptcNet;
    const payments = n(i.fedW) + held + n(i.estPaid) + refundable;
    return { y: y, total: total, agi: agi, ded: pickS.ded, item: pickS.item, ti: ti, totalTax: totalTax, fedNet: totalTax - refundable, refund: payments - totalTax, amt: pickS.amt, afterCr: afterCr, se: se, eic: eic, actc: actc, wages: wages, bizInc: bizInc, half: half, earned: earned, invest: invest, hsa: hsa, edAdj: edAdj, tss: tss, k1: k1, k2: k2, w1: w1, wS: wS, medT: medT, age: age, sAge: sAge,
      cashIn: w1 + wS + bizInc + intT + intE + od + nc + n(i.gainOther) + n(i.rental) + n(i.iraDist) + n(i.pension) + n(i.unemp) + n(i.ss) + n(i.stateRefund) + n(i.alimonyIn) + n(i.otherInc), fica: 0.062 * (mn(w1, base) + mn(wS, base)) + 0.0145 * medT, earn1: earn1, low: low, med: n(i.medical), prop: n(i.saltProp), mortgage: n(i.mortgage), mortBal: n(i.mortBal) };
  };
  /* ---------- own California figures ---------- */
  const CAW = {
    2025: { single: [11079, 15185, 15188, 16090, 15182, 298755, 74292, 297182], mfj: [22158, 30370, 30376, 32180, 30364, 597510, 148584, 594364], hoh: [22173, 30357, 15186, 16089, 15185, 406218, 101043, 404166] },
    2026: { single: [11456, 15701, 15704, 16637, 15699, 308912, 76818, 307286], mfj: [22912, 31402, 31408, 33274, 31398, 617824, 153636, 614572], hoh: [22927, 31389, 15702, 16636, 15702, 420029, 104479, 417907] }
  };
  const CAP = [1, 2, 4, 6, 8, 9.3, 10.3, 11.3, 12.3];
  const caSch = (y, s, x) => { const w = CAW[y][s === 'qss' ? 'mfj' : s === 'mfs' ? 'single' : s]; let t = 0, left = pos(x); for (let k = 0; k < 9 && left > 0; k++) { const p = k < 8 ? mn(left, w[k]) : left; t += p * CAP[k] / 100; left -= p; } return t; };
  const caCalc = (i, f) => {
    const y = i.year, s = i.status, J = s === 'mfj', n = (v) => v || 0;
    const agi = f.agi - f.tss - n(i.unemp) - n(i.stateRefund) + f.hsa + f.edAdj;
    let std = byS(s, y === 2025 ? 5706 : 5900, y === 2025 ? 11412 : 11800, y === 2025 ? 5706 : 5900, y === 2025 ? 11412 : 11800);
    if (i.dependent) std = mn(std, mx(1350, pos(f.wages + pos(f.bizInc) - f.half) + 450));
    const fa = pos(f.agi), med = pos(f.med - 0.075 * fa), lim = s === 'mfs' ? 500000 : 1000000;
    const mort = f.mortBal > lim ? f.mortgage * lim / f.mortBal : f.mortgage;
    let item = med + f.prop + mort + mn(n(i.charCash), 0.5 * fa) + mn(n(i.charOther), 0.3 * fa);
    const thr = byS(s, 252203, 504411, 252203, 378310);
    if (f.agi > thr && item > med) item -= mn(0.8 * (item - med), 0.06 * (f.agi - thr));
    const useI = i.dedMode === 'std' ? false : i.dedMode === 'item' ? true : item > std;
    const ti = pos(agi - (useI ? item : std)), tax = caSch(y, s, ti);
    const per = i.dependent ? 0 : (sk(s) === 'mfj' ? 2 : 1);
    const nb = i.dependent ? 0 : per + (i.blind ? 1 : 0) + (J && i.spBlind ? 1 : 0) + (f.age >= 65 ? 1 : 0) + (J && f.sAge >= 65 ? 1 : 0);
    const nd = i.dependent ? 0 : n(i.kids) + n(i.deps), steps = f.agi > thr ? ceilE((f.agi - thr) / (s === 'mfs' ? 1250 : 2500)) : 0;
    const ex = pos((y === 2025 ? 153 : 158) * nb - 6 * steps * nb) + pos((y === 2025 ? 475 : 491) * nd - 6 * steps * nd);
    let left = pos(tax - ex);
    if (i.careExp && i.careNum > 0 && f.agi <= 100000 && s !== 'mfs') { const limit = pos((i.careNum >= 2 ? 6000 : 3000) - mn(n(i.careBen), 5000)), x = mn(i.careExp, limit, pos(f.low)); const fr = mx(20, 35 - ceilE(pos(f.agi - 15000) / 2000)) / 100, cr = f.agi <= 40000 ? 0.5 : f.agi <= 70000 ? 0.43 : 0.34; left = pos(left - x * fr * cr); }
    if (i.caRent && !i.dependent) { const rl = s === 'single' || s === 'mfs' ? (y === 2025 ? 53994 : 55830) : (y === 2025 ? 107988 : 111660); if (agi <= rl) left = pos(left - (s === 'single' || s === 'mfs' ? 60 : 120)); }
    const amti = ti + (useI ? f.prop : std) + n(i.iso) + n(i.idc);
    const exA = pos(byS(s, 92749, 123667, 61830, 92749) - 0.25 * pos(amti - byS(s, 347808, 463745, 231868, 347808)));
    const amt = pos(0.07 * pos(amti - exA) - tax), bhs = 0.01 * pos(ti - 1000000);
    return { agi: agi, ti: ti, tax: left + amt + bhs, sdi: (y === 2025 ? 0.012 : 0.013) * f.medT, kidsE: mn(3, n(i.kids)) };
  };

  /* ---------- drive the page ---------- */
  const READ = 'JSON.stringify((function(){var g=function(i){var e=document.getElementById(i);return e?e.textContent.replace(/\\s+/g," ").trim():""};var rows=function(i){return [].map.call(document.querySelectorAll("#"+i+" tr"),function(r){return [].map.call(r.children,function(c){return c.textContent.replace(/\\s+/g," ").trim()})})};var b=document.getElementById("itBody");return {body:!!b.offsetParent||b.style.display!=="none",lab:g("itLab"),big:g("itBig"),hint:g("itHint"),key:rows("itKey"),steps:rows("itSteps"),ca:rows("itCa"),take:rows("itTake"),tip:g("itTip")}})())';
  const read = async () => JSON.parse(await ctx.eval(READ));
  const row = (rows, name) => { const r = rows.find((x) => x[0].indexOf(name) === 0); return r ? money(r[1]) : 0; };
  const apply = async (i, items) => {
    const js = ['__qa.click("itClear")', '(function(){var a=document.getElementById("itAdvBtn");if(!/Go simple/.test(a.textContent))a.click()})()', '__qa.seg("itYear","' + i.year + '")', '__qa.set("itStatus","' + i.status + '")', '__qa.seg("itDed","' + (i.dedMode || 'auto') + '")', '__qa.seg("itSstb","' + (i.sstb ? 'yes' : 'no') + '")'];
    if (i.state !== undefined) js.push('__qa.set("itState","' + i.state + '")');
    items.forEach((k) => js.push('(function(){if(document.getElementById("itAddW").style.display==="none")document.getElementById("itAddBtn").click();document.getElementById("itOpt_' + k + '").click()})()'));
    const MAP = { age: 'itAge', spAge: 'itSpAge', kids: 'itKids', deps: 'itDeps', wages: 'itPay', spWages: 'itSpPay', fedW: 'itFedW', stW: 'itStW', k401: 'itK401', spK401: 'itSpK401', biz: 'itBiz', farm: 'itFarm', intTax: 'itInt', intExempt: 'itExInt', divOrd: 'itDivO', divQual: 'itDivQ', gainST: 'itGainS', gainLT: 'itGainL', gainOther: 'itGainO', rental: 'itRent2', iraDist: 'itIraD', pension: 'itPension', unemp: 'itUnemp', ss: 'itSS', stateRefund: 'itRefundSt', alimonyIn: 'itAlimIn', otherInc: 'itOther', estPaid: 'itEst',
      careExp: 'itCareExp', careNum: 'itCareNum', careBen: 'itCareBen', edu1: 'itEdu1', student: 'itStudent', ira: 'itIra', spIra: 'itSpIra', hsa: 'itHsa', sep: 'itSep', health: 'itHealth', ptcPrem: 'itPtcPrem', ptcBench: 'itPtcBench', ptcAptc: 'itPtcAptc', ptcSize: 'itPtcSize', medical: 'itMedical', mortgage: 'itMort', mortBal: 'itMortBal', saltProp: 'itProp', saltIncome: 'itSaltInc', charCash: 'itCash', charOther: 'itNoncash', tips: 'itTips', overtime: 'itOt', carInt: 'itCarInt', ftcPaid: 'itFtcPaid', ftcInc: 'itFtcInc', iso: 'itIso', pab: 'itPab', idc: 'itIdc', hhW: 'itHhW', hbr: 'itHbr', otherCredit: 'itOtherCredit', otherTax: 'itOtherTax', reservist: 'itReservist', earlyPen: 'itEarly', alimonyOut: 'itAlimOut', otherAdj: 'itOtherAdj', educator: 'itEducator', solar: 'itSolar', windows: 'itWindows', insul: 'itInsul', heatpump: 'itHeatpump', evUsed: 'itEvUsed' };
    Object.keys(MAP).forEach((k) => { if (i[k] !== undefined) js.push('__qa.set("' + MAP[k] + '","' + i[k] + '")'); });
    [['hsaFam', 'itHsaFam'], ['hhQ', 'itHhQ'], ['blind', 'itBlind'], ['spBlind', 'itSpBlind'], ['dependent', 'itDependent'], ['caRent', 'itRent']].forEach((t) => { if (i[t[0]] !== undefined) js.push('__qa.seg("' + t[1] + '","' + (i[t[0]] ? 'yes' : 'no') + '")'); });
    await ctx.eval(js.join(';') + ';1');
  };
  const gen = (k) => {
    const y = k % 2 ? 2025 : 2026, status = pick(['single', 'single', 'mfj', 'mfj', 'mfs', 'hoh', 'qss']), J = status === 'mfj';
    const scale = pick([20000, 45000, 90000, 180000, 420000, 1600000]);
    const i = { year: y, status: status, wages: ri(0, scale) }, items = [];
    const states = PAGE === 'CA' ? ['', '', '', 'TX', 'NONE'] : PAGE === 'TX' ? ['', '', '', 'CA', 'FL'] : ['', 'CA', 'CA', 'TX', 'FL'];
    i.state = pick(states);
    if (chance(0.7)) i.age = chance(0.2) ? ri(65, 90) : ri(17, 64);
    if (J && chance(0.6)) i.spAge = ri(20, 80);
    if (chance(0.45)) i.kids = ri(0, 4); if (chance(0.2)) i.deps = ri(0, 2);
    if (J && chance(0.7)) i.spWages = ri(0, scale);
    if (chance(0.5)) i.fedW = ri(0, Math.round(scale / 5));
    if (chance(0.3)) i.stW = ri(0, Math.round(scale / 15));
    if (chance(0.35)) i.k401 = ri(0, 40000); if (J && chance(0.2)) i.spK401 = ri(0, 30000);
    if (chance(0.25)) i.biz = ri(-20000, scale); if (chance(0.08)) i.farm = ri(-5000, 30000);
    if (chance(0.25)) i.intTax = ri(0, 15000); if (chance(0.1)) i.intExempt = ri(0, 9000);
    if (chance(0.25)) { i.divOrd = ri(0, 20000); i.divQual = ri(0, 20000); }
    if (chance(0.2)) i.gainST = ri(-20000, 40000); if (chance(0.3)) i.gainLT = ri(-20000, scale);
    if (chance(0.06)) i.gainOther = ri(-5000, 20000); if (chance(0.08)) i.rental = ri(0, 30000);
    if (chance(0.1)) i.iraDist = ri(0, 30000); if (chance(0.15)) i.pension = ri(0, 60000); if (chance(0.08)) i.unemp = ri(0, 15000);
    if (chance(0.18)) i.ss = ri(0, 50000); if (chance(0.06)) i.stateRefund = ri(0, 3000); if (chance(0.04)) i.alimonyIn = ri(0, 20000); if (chance(0.05)) i.otherInc = ri(-3000, 9000); if (chance(0.1)) i.estPaid = ri(0, 20000);
    const add = (key, p, vals) => { if (chance(p)) { items.push(key); Object.assign(i, vals()); } };
    add('care', 0.18, () => { const o = { careExp: ri(0, 14000) }; o.careNum = ri(1, 3); if (chance(0.3)) o.careBen = ri(0, 6000); return o; });
    add('edu', 0.15, () => ({ edu1: ri(100, 16000) }));
    add('student', 0.15, () => ({ student: ri(0, 4000) }));
    add('ira', 0.22, () => { const o = { ira: ri(0, 10000) }; if (J && chance(0.4)) o.spIra = ri(0, 9000); return o; });
    add('hsa', 0.1, () => ({ hsa: ri(0, 10000), hsaFam: chance(0.5) }));
    add('sep', 0.08, () => ({ sep: ri(0, 30000) }));
    add('health', 0.08, () => ({ health: ri(0, 20000) }));
    add('ptc', 0.12, () => { const o = { ptcPrem: ri(1000, 18000), ptcBench: ri(1000, 20000), ptcAptc: chance(0.6) ? ri(0, 15000) : 0 }; if (chance(0.5)) o.ptcSize = ri(1, 6); return o; });
    add('medical', 0.15, () => ({ medical: ri(0, Math.round(scale / 3)) }));
    add('mortgage', 0.2, () => ({ mortgage: ri(0, 60000), mortBal: chance(0.4) ? ri(100000, 1800000) : undefined }));
    add('salt', 0.2, () => ({ saltProp: ri(0, 45000), saltIncome: chance(0.4) ? ri(0, 60000) : undefined }));
    add('charity', 0.2, () => ({ charCash: ri(0, Math.round(scale / 2)), charOther: chance(0.4) ? ri(0, 20000) : undefined }));
    add('tips', 0.1, () => ({ tips: ri(0, 32000) }));
    add('overtime', 0.1, () => ({ overtime: ri(0, 30000) }));
    add('carInt', 0.1, () => ({ carInt: ri(0, 13000) }));
    add('ftc', 0.1, () => ({ ftcPaid: ri(1, 4000), ftcInc: chance(0.7) ? ri(0, 40000) : undefined }));
    add('iso', 0.08, () => ({ iso: ri(0, 500000) }));
    add('pab', 0.04, () => ({ pab: ri(0, 40000) }));
    add('idc', 0.04, () => ({ idc: ri(0, 40000) }));
    add('household', 0.08, () => ({ hhW: ri(500, 30000), hhQ: chance(0.5) }));
    add('hbr', 0.04, () => ({ hbr: ri(0, 700) }));
    add('othercredit', 0.05, () => ({ otherCredit: ri(0, 4000) }));
    add('othertax', 0.05, () => ({ otherTax: ri(0, 4000) }));
    add('reservist', 0.03, () => ({ reservist: ri(0, 3000) }));
    add('earlyPen', 0.03, () => ({ earlyPen: ri(0, 800) }));
    add('alimonyOut', 0.03, () => ({ alimonyOut: ri(0, 20000) }));
    add('otherAdj', 0.03, () => ({ otherAdj: ri(0, 5000) }));
    add('educator', 0.05, () => ({ educator: ri(0, 600) }));
    add('energy', 0.1, () => ({ solar: ri(0, 30000), windows: ri(0, 5000), insul: ri(0, 6000), heatpump: ri(0, 12000) }));
    add('ev', 0.06, () => ({ evUsed: ri(5000, 30000) }));
    add('blind', 0.05, () => ({ blind: true, spBlind: J ? chance(0.5) : undefined }));
    add('dependent', 0.04, () => ({ dependent: true }));
    if ((i.state === 'CA' || (PAGE === 'CA' && i.state === '')) && chance(0.4)) { items.push('carent'); i.caRent = true; }
    if (chance(0.1)) i.dedMode = pick(['std', 'item']); if (chance(0.1)) i.sstb = true;
    Object.keys(i).forEach((q) => { if (i[q] === undefined) delete i[q]; });
    return { i: i, items: items };
  };

  await ctx.fill();
  for (let k = 0; k < 120; k++) {
    const G = gen(k), i = G.i;
    await apply(i, G.items);
    const o = await read(); runs++;
    const code = i.state === 'NONE' ? '' : (i.state || PAGE);
    /* values the page ignores for this status */
    const x = Object.assign({}, i); if (x.status !== 'mfj') { delete x.spIra; delete x.spBlind; delete x.spK401; if (x.status !== 'mfs') { delete x.spWages; delete x.spAge; } }
    if (code && ['TX', 'FL'].includes(code)) delete x.stW;
    const f = fedCalc(x), tag = 'run' + k + ' ' + JSON.stringify({ i: x, it: G.items }).slice(0, 700);
    if (!o.body) { bad(tag + ' no result: ' + o.hint); continue; }
    near(money(o.big), Math.abs(f.refund), tag + ' headline'); cmp++; if ((f.refund < -0.005) !== /to pay/.test(o.lab)) bad(tag + ' label ' + o.lab + ' refund ' + f.refund);
    near(money(o.key[0][1]), f.total, tag + ' total income'); near(money(o.key[1][1]), f.agi, tag + ' AGI'); near(money(o.key[2][1]), f.ded, tag + ' deduction'); near(money(o.key[3][1]), f.ti, tag + ' taxable');
    near(row(o.steps, 'Total federal tax'), f.totalTax, tag + ' total tax'); near(row(o.steps, 'Alternative minimum tax'), f.amt, tag + ' AMT'); near(row(o.steps, 'Income tax after credits'), f.afterCr, tag + ' after credits'); near(row(o.steps, 'Earned income credit'), f.eic, tag + ' EIC'); near(row(o.steps, 'Additional child tax credit'), f.actc, tag + ' ACTC');
    let stNet = 0, sdi = 0;
    if (code === 'CA') {
      const c = caCalc(x, f);
      near(row(o.ca, 'California adjusted'), c.agi, tag + ' CA AGI'); near(row(o.ca, 'California taxable'), c.ti, tag + ' CA taxable'); near(row(o.ca, 'California income tax'), c.tax, tag + ' CA tax');
      const credits = row(o.ca, 'California earned income credit') + row(o.ca, 'Young child') + row(o.ca, 'Foster');
      const paid = (x.stW || 0) + credits, bal = paid - c.tax;
      const last = o.ca[o.ca.length - 1]; near(money(last[1]), Math.abs(bal), tag + ' CA balance'); cmp++; if (bal >= 0 ? !/refund/.test(last[0]) : !/to pay/.test(last[0])) bad(tag + ' CA balance label ' + last[0]);
      if (x.year === 2026 && credits !== 0) bad(tag + ' no 2026 refundable CA credit expected');
      stNet = c.tax - credits; sdi = c.sdi;
    } else { cmp++; if (o.ca.length && /California/.test(o.tip) && code !== 'CA') bad(tag + ' California table shown for ' + code); }
    const take = f.cashIn - f.fica - sdi - f.fedNet - stNet;
    near(row(o.take, 'Take-home a year'), take, tag + ' take-home', 0.0201);
  }
  /* currency: the same return in another currency */
  for (let k = 0; k < 12; k++) {
    const rate = pick([0.27, 0.0067, 1.08, 1.31]), pay = ri(10000, 200000);
    await ctx.eval('__qa.click("itClear");__qa.set("itCur","EUR");__qa.set("itFx","' + rate + '");__qa.set("itPay","' + pay + '");' + (PAGE ? '__qa.set("itState","NONE");' : '') + '1');
    const o = await read(); runs++;
    const f = fedCalc({ year: 2026, status: 'single', wages: pay * rate });
    near(parseFloat(String(o.big).replace(/[^\d.]/g, '')), Math.abs(f.refund) / rate, 'EUR run ' + k + ' pay ' + pay + ' rate ' + rate);
  }
  await ctx.eval('__qa.set("itCur","USD");1');
  /* pay by month, paycheck and month by month give the same year */
  for (let k = 0; k < 12; k++) {
    const fq = [['w', 52], ['b', 26], ['s', 24], ['m', 12], ['d', 260], ['h', 2080]][k % 6], amt = fq[0] === 'h' ? ri(12, 90) : fq[0] === 'd' ? ri(80, 900) : ri(500, 9000);
    await ctx.eval('__qa.click("itClear");__qa.seg("itPer","check");__qa.set("itFreq","' + fq[0] + '");__qa.set("itPay","' + amt + '");' + (PAGE ? '__qa.set("itState","NONE");' : '') + '1');
    let o = await read(); runs++; near(money(o.big), Math.abs(fedCalc({ year: 2026, status: 'single', wages: amt * fq[1] }).refund), 'paycheck ' + fq[0] + ' ' + amt);
    await ctx.eval('__qa.seg("itPer","month");1'); o = await read(); runs++; near(money(o.big), Math.abs(fedCalc({ year: 2026, status: 'single', wages: amt * 12 }).refund), 'month ' + amt);
    const a = ri(1000, 9000), b = ri(1000, 9000);
    await ctx.eval('__qa.click("itMoBtn");__qa.set("itMo2","' + a + '");__qa.set("itMo7","' + b + '");1'); o = await read(); runs++; near(money(o.big), Math.abs(fedCalc({ year: 2026, status: 'single', wages: a + b }).refund), 'months ' + a + '+' + b);
    await ctx.eval('__qa.seg("itMoFill","avg");1'); o = await read(); runs++; near(money(o.big), Math.abs(fedCalc({ year: 2026, status: 'single', wages: Math.round((a + b) * 6 * 100) / 100 }).refund), 'months average ' + a + '+' + b);
    await ctx.eval('__qa.click("itClear");1');
  }
  await ctx.fill();
  return { runs, fails, compared: cmp };
};
