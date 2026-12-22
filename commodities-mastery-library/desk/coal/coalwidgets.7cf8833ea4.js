/* Coal desk widgets. Loads after ../widgets.js. Market inputs default to readings dated 9-15 December 2026 (sources on the desk); everything else is illustrative. */
(function () {
  'use strict';
  const W = window.W, plot0 = window.DeskPlot;
  const plot = o => { const bx = (o.bars || []).map(b => b[0]).concat((o.dots || []).map(d => d[0])), by = (o.bars || []).map(b => b[1]).concat((o.dots || []).map(d => d[1])).filter(isFinite);
    const q = Object.assign({}, o); if (!q.ys) q.ys = by.concat((o.bars || []).length ? [0] : []);
    if (!q.xr && !(o.series || []).some(s => s.pts.length) && bx.length) q.xr = [Math.min(...bx) - .6, Math.max(...bx) + .6];
    return plot0(q); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d));
  const eur = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−€' : '€') + f(Math.abs(x), d));
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const mn = x => Math.abs(x) >= 1e9 ? usd(x / 1e9, 2) + 'bn' : Math.abs(x) >= 1e6 ? usd(x / 1e6, 1) + 'm' : usd(x);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), blue: css('--blue'), muted: css('--muted'), rule: css('--rule'), text: css('--text') });
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9 + 1) / (1e9 + 2); }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  const Ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const SRC = {
    rim: "<a href=\"https://eng.rim-intelligence.co.jp/news/summary/1841945.html\" target=\"_blank\" rel=\"noopener\">Rim Intelligence, 11 Dec 2026</a>",
    tv: "<a href=\"https://www.tradingview.com/symbols/ICEEUR-ATW1!/contracts/\" target=\"_blank\" rel=\"noopener\">TradingView ICE Rotterdam curve, 14 Dec 2026</a>",
    bc: "<a href=\"https://www.barchart.com/futures/quotes/LV*1\" target=\"_blank\" rel=\"noopener\">Barchart, ICE Richards Bay, 11 Dec 2026</a>",
    sh: "<a href=\"https://en.steelhome.com/news/3663109\" target=\"_blank\" rel=\"noopener\">SteelHome, 14 Dec 2026</a>",
    hba: "<a href=\"https://esdm.go.id/en/media-center/news-archives/hba-desember-2026-tembus-usd13648-per-ton-tertinggi-dalam-tiga-tahun-terakhir\" target=\"_blank\" rel=\"noopener\">ESDM, HBA second half of December 2026</a>",
    bd: "<a href=\"https://www.bairdmaritime.com/shipping/dry-cargo/bulkers/panamax-losses-pull-baltic-dry-bulk-index-to-over-a-one-week-low\" target=\"_blank\" rel=\"noopener\">Baird Maritime, 14 Dec 2026</a>",
    ttf: "<a href=\"https://tradealmanac.com/en/commodities/ttf\" target=\"_blank\" rel=\"noopener\">Trade Almanac, 14 Dec 2026</a>",
    pe: "<a href=\"https://www.purelyenergy.co.uk/tools/carbon/eu-ets\" target=\"_blank\" rel=\"noopener\">Purely Energy, 14 Dec 2026</a>",
    gl: "<a href=\"https://www.glencore.com/media-and-insights/news/december-2026-investor-update\" target=\"_blank\" rel=\"noopener\">Glencore December 2026 investor update</a>",
    cn: "<a href=\"https://www.mining.com/web/chinas-coal-output-recovers-in-november-but-first-annual-drop-in-a-decade-looms/\" target=\"_blank\" rel=\"noopener\">Mining.com (Reuters), Nov 2026 output</a>",
    ice: "<a href=\"https://www.ice.com/products/243/API2-Rotterdam-Coal-Futures\" target=\"_blank\" rel=\"noopener\">ICE Rotterdam coal futures specification</a>",
  };
  const NEWC = 159.80, API2 = 133.20, API4 = 130.00, QHD = 1035, HBA = 136.48, TTF = 69.93, EUA = 79.99, FX = 1.08, KCALMWH = 1 / 859.845;
  /* API2 curve, TradingView 14 Dec 2026 */
  const API2C = [['Dec 26', 133.20], ['Jan 27', 131.00], ['Mar 27', 129.10], ['Dec 27', 124.85], ['Dec 28', 115.15]];
  const avg = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);

  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) ? +i.value : 0)); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); run(); },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }
  const B76 = (F, K, v, T, cp) => { if (T <= 0 || v <= 0) return Math.max(cp === 'c' ? F - K : K - F, 0); const s = v * Math.sqrt(T), d1 = (Math.log(F / K) + s * s / 2) / s, d2 = d1 - s; return cp === 'c' ? F * Ncdf(d1) - K * Ncdf(d2) : K * Ncdf(-d2) - F * Ncdf(-d1); };
  const B76g = (F, K, v, T) => { const s = v * Math.sqrt(Math.max(T, 1e-6)), d1 = (Math.log(F / K) + s * s / 2) / s; return { d: Ncdf(d1), g: npdf(d1) / (F * s), vg: F * npdf(d1) * Math.sqrt(Math.max(T, 1e-6)) / 100 }; };

  /* ============ PHYSICAL AND QUALITY ============ */
  W.grade_conv = (h) => {
    const u = build(h, 'Coal grade converter: GAR, NAR and air-dried', [
      { k: 'v', l: 'Energy content, kcal/kg', type: 'num', v: 6300 },
      { k: 'b', l: 'Basis of that number', type: 'sel', v: 'gar', o: [['gar', 'Gross as received (GAR)'], ['nar', 'Net as received (NAR)'], ['adb', 'Gross air-dried (ADB)']] },
      { k: 'tm', l: 'Total moisture, %', min: 5, max: 45, s: .5, v: 12 },
      { k: 'im', l: 'Inherent (air-dried) moisture, %', min: 1, max: 20, s: .5, v: 3 },
      { k: 'hy', l: 'Hydrogen, % as received', min: 2.5, max: 6, s: .1, v: 4.5 },
      { k: 'px', l: 'Index price, $/t on a 6,000 NAR basis', min: 60, max: 300, s: .05, v: NEWC }],
      { ev: true, d: `NAR ≈ GAR − 50.7 × hydrogen − 5.83 × total moisture; ADB = GAR × (100 − inherent moisture) ÷ (100 − total moisture). Default price is NEWC December 2026 futures, $159.80 (${SRC.rim}).` });
    u.on(v => { const tm = Math.min(v.tm, 60), im = Math.min(v.im, tm);
      let gar = v.b === 'gar' ? v.v : v.b === 'nar' ? v.v + 50.7 * v.hy + 5.83 * tm : v.v * (100 - tm) / (100 - im);
      const nar = gar - 50.7 * v.hy - 5.83 * tm, adb = gar * (100 - im) / (100 - tm), gj = nar * 4.1868 / 1000, mwh = nar * KCALMWH, val = v.px * nar / 6000;
      u.out([[f(gar), 'kcal/kg GAR'], [f(nar), 'kcal/kg NAR'], [f(adb), 'kcal/kg ADB'], [f(gar - nar), 'GAR minus NAR'], [f(gj, 2) + ' GJ/t', 'net energy per tonne'], [f(mwh, 2) + ' MWh/t', 'heat per tonne'], [usd(val, 2), 'pro-rata value against the index'], [usd(v.px / (6000 * KCALMWH), 2), 'index price per MWh of heat']]);
      u.chart(plot({ h: 170, series: [], bars: [[1, adb, C().mid, 30], [2, gar, C().teal, 30], [3, nar, C().navy, 30]], xr: [.4, 3.6], yr: [0, Math.max(adb, gar) * 1.1], xt: 3, xf: x => ['', 'ADB', 'GAR', 'NAR'][Math.round(x)] || '', yl: 'kcal/kg', alt: 'Three bases' }));
      u.verdict(`A cargo described as ${f(v.v)} ${v.b.toUpperCase()} is about ${f(nar)} NAR. Priced off a 6,000 NAR index it earns ${f(nar / 60, 1)}% of the index, ${usd(val, 2)} a tonne before ash and sulphur penalties. Quoting the wrong basis would move the price by about ${f((gar - nar) / 60, 1)}%.`); });
  };

  W.freight_coal = (h) => {
    const u = build(h, 'Freight per tonne from a daily hire rate', [
      { k: 'sh', l: 'Ship', type: 'sel', v: 'pmx', o: [['pmx', 'Panamax, 75,000 t'], ['cape', 'Capesize, 170,000 t'], ['smx', 'Supramax, 55,000 t']] },
      { k: 'hire', l: 'Hire, $ a day', min: 5000, max: 80000, s: 100, v: 23683 },
      { k: 'days', l: 'Round-voyage days', min: 10, max: 90, s: 1, v: 30 },
      { k: 'fuel', l: 'Fuel cost for the voyage, $', min: 100000, max: 2000000, s: 10000, v: 350000 },
      { k: 'port', l: 'Port and canal costs, $', min: 50000, max: 1000000, s: 10000, v: 150000 },
      { k: 'fob', l: 'FOB coal price, $/t', min: 40, max: 250, s: .5, v: 82 }],
      { ev: true, d: `Default hire is the Panamax P5 Indonesia round voyage, $23,683 a day in week 49 of 2026; Capesize 5TC averaged $46,003 on 11 December. Baltic indices from ${SRC.bd}.` });
    const cg = { pmx: 75000, cape: 170000, smx: 55000 };
    u.on(v => { const c = cg[v.sh], hire = v.hire * v.days, tot = hire + v.fuel + v.port, pt = tot / c, cfr = v.fob + pt;
      u.out([[usd(hire), 'hire for the voyage'], [usd(tot), 'total voyage cost'], [usd(pt, 2), 'freight per tonne', 'up'], [usd(cfr, 2), 'delivered (CFR) price per tonne'], [f(pt / cfr * 100, 1) + '%', 'freight share of the delivered price']]);
      u.chart(plot({ h: 160, series: [], bars: [[1, hire / c, C().navy, 30], [2, v.fuel / c, C().gold, 30], [3, v.port / c, C().mid, 30], [4, pt, C().teal, 30]], xr: [.4, 4.6], xt: 4, xf: x => ['', 'Hire', 'Fuel', 'Port', 'Total'][Math.round(x)] || '', yl: '$/t', alt: 'Freight build-up' }));
      u.verdict(`A $10,000 a day rise in hire adds ${usd(10000 * v.days / c, 2)} a tonne on this voyage. Capesizes carry more than twice a Panamax cargo, which is why long routes from Colombia or South Africa to Asia use them when the ports allow.`); });
  };

  W.plant_burn = (h) => {
    const u = build(h, 'Power station coal burn, stockpile and carbon', [
      { k: 'mw', l: 'Net capacity, MW', min: 100, max: 4000, s: 10, v: 1000 },
      { k: 'lf', l: 'Load factor, %', min: 10, max: 95, s: 1, v: 60 },
      { k: 'eff', l: 'Net efficiency, %', min: 28, max: 48, s: .5, v: 36 },
      { k: 'kc', l: 'Coal energy, kcal/kg NAR', min: 3000, max: 6500, s: 50, v: 6000 },
      { k: 'st', l: 'Stockpile, thousand tonnes', min: 0, max: 2000, s: 10, v: 300 }],
      { ev: true, d: 'Coal per MWh = 1 ÷ (efficiency × MWh of heat per tonne). CO₂ is about 0.341 t per MWh of heat for bituminous coal. Illustrative plant.' });
    u.on(v => { const mwhT = v.kc * KCALMWH, tpm = 1 / (v.eff / 100 * mwhT), gen = v.mw * 24 * v.lf / 100, tday = gen * tpm, co2 = 0.341 / (v.eff / 100), days = tday > 0 ? v.st * 1000 / tday : 0;
      u.out([[f(tpm, 3) + ' t', 'coal per MWh of power'], [f(tday, 0) + ' t', 'coal burned per day'], [f(tday * 365 / 1e6, 2) + ' Mt', 'coal a year'], [f(days, 1), 'days of burn in the stockpile', days < 15 ? 'down' : 'up'], [f(co2, 3) + ' t', 'CO₂ per MWh'], [f(gen * 365 * co2 / 1e6, 2) + ' Mt', 'CO₂ a year'], [f(tday / 75000, 2), 'Panamax cargoes a day']]);
      u.chart(plot({ h: 160, series: [{ pts: Array.from({ length: 21 }, (_, i) => [28 + i, 1 / ((28 + i) / 100 * mwhT)]), c: C().navy }], dots: [[v.eff, tpm, C().gold, 5]], xl: 'efficiency, %', yl: 't per MWh', alt: 'Coal per MWh by efficiency' }));
      u.verdict(`A ${f(v.mw)} MW unit at ${f(v.lf)}% load burns about ${f(tday / 1000, 1)} kt a day: one Panamax every ${f(75000 / Math.max(tday, 1), 1)} days. ${days < 15 ? 'Below about 15 days, utilities in India and China are on regulators’ critical lists.' : 'A stock of 20 days or more is comfortable for most utilities.'}`); });
  };

  W.blend_coal = (h) => {
    const u = build(h, 'Blending two coals to meet a contract specification', [
      { k: 'a', l: 'Share of coal A (high energy, high ash), %', min: 0, max: 100, s: 1, v: 60 },
      { k: 'ka', l: 'Coal A energy, kcal NAR', min: 4500, max: 6500, s: 50, v: 6000 }, { k: 'aa', l: 'Coal A ash, %', min: 5, max: 30, s: .5, v: 22 }, { k: 'pa', l: 'Coal A price, $/t', min: 50, max: 250, s: .5, v: 140 },
      { k: 'kb', l: 'Coal B energy, kcal NAR', min: 3000, max: 6000, s: 50, v: 4600 }, { k: 'ab', l: 'Coal B ash, %', min: 2, max: 20, s: .5, v: 6 }, { k: 'pb', l: 'Coal B price, $/t', min: 30, max: 200, s: .5, v: 82 },
      { k: 'tk', l: 'Target energy, kcal NAR', min: 4500, max: 6000, s: 50, v: 5500 }, { k: 'ta', l: 'Maximum ash, %', min: 8, max: 25, s: .5, v: 16 }],
      { d: 'Illustrative: a trader blends high-ash Hunter coal with low-ash Indonesian coal at a terminal. Energy and ash blend by weight (a close approximation).' });
    u.on(v => { const x = v.a / 100, k = x * v.ka + (1 - x) * v.kb, a = x * v.aa + (1 - x) * v.ab, p = x * v.pa + (1 - x) * v.pb, ok = k >= v.tk && a <= v.ta;
      const xmin = v.ka !== v.kb ? (v.tk - v.kb) / (v.ka - v.kb) : 0, xmax = v.aa !== v.ab ? (v.ta - v.ab) / (v.aa - v.ab) : 1;
      u.out([[f(k), 'blend kcal NAR', k >= v.tk ? 'up' : 'down'], [f(a, 1) + '%', 'blend ash', a <= v.ta ? 'up' : 'down'], [usd(p, 2), 'blend cost per tonne'], [usd(p / k * 6000, 2), 'cost per tonne of 6,000 equivalent'], [ok ? 'Meets spec' : 'Fails spec', 'against the target', ok ? 'up' : 'down']]);
      u.chart(plot({ h: 160, series: [{ pts: Array.from({ length: 11 }, (_, i) => [i * 10, (i / 10 * v.ka + (1 - i / 10) * v.kb)]), c: C().navy }, { pts: [[0, v.tk], [100, v.tk]], c: C().gold }], dots: [[v.a, k, C().teal, 5]], xr: [0, 100], xl: 'share of coal A, %', yl: 'kcal NAR', alt: 'Blend energy' }));
      u.verdict(xmin <= xmax && xmin <= 1 && xmax >= 0 ? `Any share of A between ${f(Math.max(xmin, 0) * 100)}% and ${f(Math.min(xmax, 1) * 100)}% meets both limits. The cheapest feasible blend uses ${f(Math.max(xmin, 0) * 100)}% of A, because B is cheaper per tonne.` : 'No blend of these two coals meets both limits: add a third coal or relax the specification.'); });
  };

  W.qual_adj = (h) => {
    const u = build(h, 'Quality adjustment: price a cargo that misses the specification', [
      { k: 'px', l: 'Index price, $/t', min: 60, max: 300, s: .05, v: API2 },
      { k: 'base', l: 'Contract base energy, kcal NAR', min: 5000, max: 6300, s: 50, v: 6000 },
      { k: 'act', l: 'Tested energy, kcal NAR', min: 4800, max: 6400, s: 10, v: 5850 },
      { k: 'ash', l: 'Tested ash, % air-dried', min: 5, max: 25, s: .1, v: 16.5 }, { k: 'al', l: 'Ash limit, %', min: 8, max: 20, s: .5, v: 15 }, { k: 'ap', l: 'Ash penalty, $ per point', min: 0, max: 5, s: .1, v: 1.5 },
      { k: 's', l: 'Tested sulphur, %', min: .2, max: 1.5, s: .01, v: .85 }, { k: 'sl', l: 'Sulphur limit, %', min: .4, max: 1.2, s: .05, v: .75 }, { k: 'sp', l: 'Sulphur penalty, $ per 0.1%', min: 0, max: 5, s: .1, v: 1.0 },
      { k: 't', l: 'Cargo, thousand tonnes', min: 25, max: 200, s: 1, v: 75 }],
      { ev: true, d: `Energy is pro-rated; ash and sulphur penalties per contract (illustrative). Rejection limits often sit a few points above the penalty threshold. API2 default $133.20 (${SRC.tv}).` });
    u.on(v => { const e = v.px * v.act / v.base, pa = Math.max(v.ash - v.al, 0) * v.ap, ps = Math.max(v.s - v.sl, 0) * 10 * v.sp, net = e - pa - ps;
      u.out([[usd(e, 2), 'price after energy pro-rata'], [usd(-pa, 2), 'ash penalty', pa ? 'down' : ''], [usd(-ps, 2), 'sulphur penalty', ps ? 'down' : ''], [usd(net, 2), 'net price per tonne', 'up'], [mn((net - v.px) * v.t * 1000), 'change in cargo value vs index', net < v.px ? 'down' : 'up']]);
      u.verdict(`The cargo earns ${f(net / v.px * 100, 1)}% of the index. Sampling and analysis at load by an independent inspector (P.9) decides this, so the choice of inspector and the umpire-sample clause matter as much as the price.`); });
  };

  W.units_coal = (h) => {
    const u = build(h, 'Coal price units: $/t, $/GJ, $/MMBtu, €/MWh and yuan', [
      { k: 'p', l: 'Price, $/t', min: 30, max: 400, s: .05, v: NEWC },
      { k: 'kc', l: 'Energy, kcal/kg NAR', min: 3000, max: 7000, s: 50, v: 6000 },
      { k: 'fx', l: 'Dollars per euro (illustrative)', min: .95, max: 1.25, s: .01, v: FX },
      { k: 'cny', l: 'Yuan per dollar (illustrative)', min: 6.5, max: 7.6, s: .01, v: 7.1 },
      { k: 't', l: 'Volume, thousand tonnes', min: 1, max: 2000, s: 1, v: 75 }],
      { ev: true, d: `1 kcal/kg = 4.1868 kJ/kg; 1 MMBtu = 1.0551 GJ; 1 tonne of coal equivalent = 7,000 kcal/kg. NEWC $159.80 (${SRC.rim}).` });
    u.on(v => { const gj = v.kc * 4.1868 / 1000, pgj = v.p / gj, mm = pgj * 1.0551, mwh = v.p / (v.kc * KCALMWH);
      u.out([[usd(pgj, 2), 'per GJ'], [usd(mm, 2), 'per MMBtu'], [usd(mwh, 2), 'per MWh of heat'], [eur(mwh / v.fx, 2), 'euros per MWh of heat'], [f(v.p * v.cny * 5500 / v.kc, 0) + ' yuan', 'per tonne at 5,500 kcal, before VAT'], [usd(v.p * 7000 / v.kc, 2), 'per tonne of coal equivalent'], [mn(v.p * v.t * 1000), 'value of the volume']]);
      u.verdict(`At ${usd(mm, 2)} per MMBtu, coal is far cheaper than gas per unit of heat (TTF €69.93/MWh ≈ ${usd(TTF * v.fx / 3.412, 2)} per MMBtu; ${SRC.ttf}), but it emits about 1.7 times as much CO₂ per unit of heat, so carbon decides the race (E.2).`); });
  };

  W.stock_days = (h) => {
    const u = build(h, 'Days of burn: utility and port stocks', [
      { k: 'st', l: 'Stocks, Mt', min: 1, max: 200, s: .01, v: 92.87 },
      { k: 'b', l: 'Daily burn, Mt a day', min: .05, max: 10, s: .01, v: 4.15 },
      { k: 'ch', l: 'Change in burn in a cold snap, %', min: -30, max: 40, s: 1, v: 15 },
      { k: 'in', l: 'Deliveries, Mt a day', min: 0, max: 10, s: .01, v: 4.0 },
      { k: 'wk', l: 'Weeks ahead', min: 1, max: 12, s: 1, v: 4 }],
      { ev: true, d: 'China power plant stocks of 92.87 Mt were 22.4 days of burn in December 2026 (SMM), implying burn of about 4.15 Mt a day. Deliveries and the cold snap are illustrative.' });
    u.on(v => { const b2 = v.b * (1 + v.ch / 100), pts = []; let s = v.st; for (let d = 0; d <= v.wk * 7; d++) { pts.push([d, s / b2]); s = Math.max(s + v.in - b2, 0); }
      const end = pts[pts.length - 1][1];
      u.out([[f(v.st / v.b, 1), 'days of burn today'], [f(b2, 2) + ' Mt', 'burn in the cold snap'], [f(end, 1), 'days of burn at the end', end < 15 ? 'down' : 'up'], [f((v.in - b2) * 7, 2) + ' Mt', 'stock change a week']]);
      u.chart(plot({ h: 160, series: [{ pts, c: C().navy }, { pts: [[0, 15], [v.wk * 7, 15]], c: C().bad }], xl: 'days ahead', yl: 'days of burn', alt: 'Days of burn' }));
      u.verdict(end < 15 ? 'Stocks fall towards the 15-day alarm level: expect buyers to step up imports and the government to push domestic output, as in autumn 2021 (X.4).' : 'Stocks stay comfortable: buyers can wait, which weighs on prompt seaborne prices.'); });
  };

  /* ============ MARKETS ============ */
  W.curve_coal = (h) => {
    const u = build(h, 'The API2 forward curve: roll and hedge value', [
      { k: 'i', l: 'Hedge month', type: 'sel', v: '3', o: API2C.map((c, i) => [String(i), c[0] + ' · $' + c[1].toFixed(2)]) },
      { k: 's', l: 'Spot price assumed at expiry, $/t', min: 60, max: 250, s: .5, v: 125 },
      { k: 't', l: 'Tonnes hedged, thousand', min: 10, max: 2000, s: 10, v: 400 }],
      { ev: true, d: `API2 settlements on 14 December 2026: Dec 26 $133.20 to Dec 28 $115.15 (${SRC.tv}).` });
    u.on(v => { const i = +v.i, c = API2C[i], months = [0, 1, 3, 12, 24][i], bk = API2 - c[1], ry = months ? bk / API2 / (months / 12) * 100 : 0, pnl = (c[1] - v.s) * v.t * 1000;
      u.out([[usd(c[1], 2), 'forward price locked'], [usd(bk, 2), 'below the front month'], [f(ry, 1) + '% a year', 'implied roll yield for a long'], [mn(pnl), 'seller’s hedge gain at the spot assumed', pnl >= 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 170, series: [{ pts: API2C.map((c, k) => [[0, 1, 3, 12, 24][k], c[1]]), c: C().teal }], dots: [[months, c[1], C().gold, 5]], xl: 'months ahead', yl: '$/t', alt: 'API2 curve' }));
      u.verdict(`The curve is backwardated by $${f(API2 - 115.15, 2)} over two years: the market pays producers less for later coal. A buyer who hedges ${c[0]} locks ${usd(c[1], 2)}; a long index investor rolling forward earns the roll as prices converge upward if spot stays flat.`); });
  };

  W.contract_coal = (h) => {
    const I = { ATW: ['ICE Rotterdam (API2)', API2], NCF: ['ICE Newcastle (globalCOAL NEWC)', NEWC], AFR: ['ICE Richards Bay (API4)', API4] };
    const u = build(h, 'ICE coal futures: lots, ticks and margin', [
      { k: 'i', l: 'Contract', type: 'sel', v: 'NCF', o: Object.keys(I).map(k => [k, I[k][0]]) },
      { k: 'n', l: 'Lots (1,000 t each)', min: 1, max: 600, s: 1, v: 50 },
      { k: 'mv', l: 'Price move, $/t', min: -60, max: 60, s: .05, v: -10 },
      { k: 'im', l: 'Initial margin per lot, $ (illustrative)', min: 2000, max: 60000, s: 500, v: 15000 },
      { k: 'acc', l: 'Account equity, $', type: 'num', v: 1000000 }],
      { ev: true, d: `Each lot is 1,000 tonnes a month; the tick is $0.05 a tonne, $50 a lot (${SRC.ice}). Margins vary by month and are set by ICE Clear Europe; the default here is illustrative.` });
    u.on(v => { const px = I[v.i][1], not = px * 1000 * v.n, pnl = v.mv * 1000 * v.n, mg = v.im * v.n, mm = mg * .9, eq = v.acc + pnl;
      u.out([[usd(px, 2), 'price, mid-December'], [mn(not), 'notional'], [usd(50 * v.n), 'value of one tick on the position'], [mn(pnl), 'P&L for a long on the move', pnl < 0 ? 'down' : 'up'], [mn(mg), 'initial margin'], [f(not / Math.max(mg, 1), 1) + '×', 'leverage']]);
      u.verdict(eq < mm ? `Margin call: equity of ${mn(eq)} is below maintenance (assumed 90% of initial, ${mn(mm)}). Top it back up to ${mn(mg)}.` : `Equity after the move is ${mn(eq)}, above maintenance of ${mn(mm)}. Headroom ${usd((eq - mm) / (1000 * v.n), 2)} a tonne.`); });
  };

  W.parity_cn = (h) => {
    const u = build(h, 'China import parity: QHD 5500 against imported coal', [
      { k: 'q', l: 'QHD 5500 port price, yuan/t (incl. VAT)', min: 500, max: 2500, s: 5, v: QHD },
      { k: 'cfr', l: 'Imported coal CFR South China, $/t (5,500 NAR)', min: 50, max: 250, s: .5, v: 120 },
      { k: 'fx', l: 'Yuan per dollar (illustrative)', min: 6.5, max: 7.6, s: .01, v: 7.1 },
      { k: 'vat', l: 'Import VAT, %', min: 0, max: 17, s: 1, v: 13 },
      { k: 'pc', l: 'Port and handling, yuan/t', min: 0, max: 100, s: 1, v: 30 },
      { k: 'dom', l: 'Northern port to South China freight, yuan/t', min: 20, max: 150, s: 1, v: 60 }],
      { ev: true, d: `QHD 5500 at 1,035 yuan on 14 December (${SRC.sh}). The long-term contract band is 570–770 yuan. CFR price and exchange rate are illustrative.` });
    u.on(v => { const land = v.cfr * v.fx * (1 + v.vat / 100) + v.pc, domS = v.q + v.dom, gap = domS - land;
      u.out([[f(land, 0) + ' yuan', 'imported coal landed in the south'], [f(domS, 0) + ' yuan', 'domestic coal delivered south'], [f(gap, 0) + ' yuan', 'import advantage', gap > 0 ? 'up' : 'down'], [usd(gap / v.fx / (1 + v.vat / 100), 2), 'advantage in dollars before VAT'], [f(v.q - 770, 0) + ' yuan', 'QHD above the top of the policy band', v.q > 770 ? 'down' : '']]);
      u.verdict(gap > 0 ? `Imports are ${f(gap, 0)} yuan a tonne cheaper in the south: coastal utilities buy seaborne coal, supporting Indonesian and Australian prices. Watch for import curbs or quotas, which Beijing has used before (M.6).` : 'Domestic coal is cheaper: imports slow and seaborne prices must fall to win back Chinese buyers.'); });
  };

  W.costcurve_coal = (h) => {
    const G = [['Mongolia', 40, 45], ['Colombia', 50, 60], ['South Africa', 55, 70], ['Australia', 110, 75], ['Indonesia', 300, 80], ['Russia', 130, 95], ['United States', 35, 105], ['High-cost', 60, 125]];
    const u = build(h, 'Seaborne cost curve: where demand meets the marginal mine', [
      { k: 'd', l: 'Seaborne demand, Mt (illustrative)', min: 300, max: 780, s: 5, v: 720 },
      { k: 'cut', l: 'Supply lost, Mt (export ban, flood)', min: 0, max: 200, s: 5, v: 0 },
      { k: 'who', l: 'Who loses it', type: 'sel', v: 'Indonesia', o: G.map(g => [g[0], g[0]]) }],
      { d: 'Illustrative cash costs FOB, $/t, energy-adjusted, built from the primer. Glencore guides energy coal FOB cost about $74.9/t (' + SRC.gl + ').' });
    u.on(v => { const g = G.map(x => [x[0], Math.max(x[1] - (x[0] === v.who ? v.cut : 0), 0), x[2]]); let cum = 0, marg = null; const bars = [];
      g.forEach(x => { bars.push([cum + x[1] / 2, x[2], x[0] === v.who ? C().gold : C().teal, Math.max(x[1] / 3.2, 2)]); cum += x[1]; if (marg === null && cum >= v.d) marg = x; });
      const short = v.d > cum; const pr = short ? 'above the curve' : usd(marg[2]);
      u.out([[f(cum), 'Mt of seaborne supply'], [short ? 'none' : marg[0], 'marginal supplier'], [pr, 'cost floor for FOB prices', short ? 'down' : 'up']]);
      u.chart(plot({ h: 190, series: [{ pts: [[v.d, 0], [v.d, 140]], c: C().navy }], bars, xr: [0, Math.max(cum, v.d) + 10], yr: [0, 140], xl: 'cumulative supply, Mt', yl: '$/t', alt: 'Cost curve' }));
      u.verdict(short ? 'Demand exceeds all seaborne supply: price must rise until demand is destroyed or gas and stocks fill the gap, which is how NEWC reached about $440 in 2022 (X.6).' : `The marginal tonne comes from ${marg[0]} at about ${usd(marg[2])}. Prices can sit far above this in a shortage, but over time they gravitate towards it.`); });
  };

  W.margin_coal = (h) => {
    const u = build(h, 'Hedger liquidity: variation margin in a price spike', [
      { k: 't', l: 'Futures sold by the producer, thousand tonnes', min: 50, max: 6000, s: 50, v: 600 },
      { k: 'p0', l: 'Price at hedge, $/t', min: 60, max: 300, s: .5, v: 147 },
      { k: 'p1', l: 'Price after the spike, $/t', min: 60, max: 450, s: 1, v: 300 },
      { k: 'im', l: 'Initial margin, % of notional', min: 5, max: 50, s: 1, v: 15 },
      { k: 'cash', l: 'Cash and credit lines, $m', min: 5, max: 500, s: 1, v: 60 }],
      { d: 'Illustrative. In 2022 coal futures rose from about $150 to over $400 and exchanges raised margins; hedgers short futures faced cash calls before they could sell the physical coal (X.6, Q.4).' });
    u.on(v => { const vm = (v.p1 - v.p0) * v.t * 1000, im0 = v.p0 * v.t * 1000 * v.im / 100, im1 = v.p1 * v.t * 1000 * v.im / 100, need = Math.max(vm, 0) + (im1 - im0), gap = need - v.cash * 1e6;
      u.out([[mn(vm), 'variation margin paid'], [mn(im1 - im0), 'extra initial margin'], [mn(need), 'cash needed', 'down'], [gap > 0 ? mn(gap) : 'none', 'funding shortfall', gap > 0 ? 'down' : 'up']]);
      u.verdict(gap > 0 ? `The hedge is economically sound, since physical coal gains as much, but the producer is short ${mn(gap)} of cash. This is why many hedgers moved to bilateral swaps with banks under credit lines, and why banks price that credit and liquidity risk (B.1).` : 'Liquidity covers the margin calls in this scenario.'); });
  };

  /* ============ POWER ============ */
  W.darkspread = (h) => {
    const u = build(h, 'Clean dark and clean spark spreads', [
      { k: 'pw', l: 'Power price, €/MWh (illustrative)', min: 40, max: 400, s: 1, v: 150 },
      { k: 'c', l: 'API2 coal, $/t', min: 50, max: 450, s: .05, v: API2 },
      { k: 'fx', l: 'Dollars per euro (illustrative)', min: .95, max: 1.25, s: .01, v: FX },
      { k: 'ec', l: 'Coal plant efficiency, %', min: 30, max: 47, s: .5, v: 36 },
      { k: 'g', l: 'TTF gas, €/MWh', min: 10, max: 300, s: .01, v: TTF },
      { k: 'eg', l: 'Gas plant efficiency, %', min: 40, max: 62, s: .5, v: 50 },
      { k: 'co2', l: 'EU carbon, €/t', min: 0, max: 200, s: .01, v: EUA }],
      { ev: true, d: `API2 $133.20 (${SRC.tv}), TTF €69.93 (${SRC.ttf}) and EUA €79.99 (${SRC.pe}), 14 December 2026. CO₂: 0.341 t per MWh of coal heat, 0.202 t per MWh of gas heat.` });
    u.on(v => { const fc = v.c / v.fx / 6.978 / (v.ec / 100), cc = .341 / (v.ec / 100) * v.co2, fg = v.g / (v.eg / 100), cg = .202 / (v.eg / 100) * v.co2;
      const ds = v.pw - fc, cds = ds - cc, ss = v.pw - fg, css2 = ss - cg;
      u.out([[eur(fc, 1), 'coal fuel per MWh'], [eur(cc, 1), 'carbon per MWh (coal)'], [eur(ds, 1), 'dark spread'], [eur(cds, 1), 'clean dark spread', cds >= 0 ? 'up' : 'down'], [eur(fg + cg, 1), 'gas short-run cost'], [eur(css2, 1), 'clean spark spread', css2 >= 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 170, series: [], bars: [[1, fc, C().navy, 24], [2, cc, C().mid, 24], [3, cds, cds >= 0 ? C().teal : C().bad, 24], [4, fg, C().gold, 24], [5, cg, C().mid, 24], [6, css2, css2 >= 0 ? C().teal : C().bad, 24]], xr: [.4, 6.6], xt: 6, xf: x => ['', 'Coal fuel', 'Coal CO₂', 'CDS', 'Gas fuel', 'Gas CO₂', 'CSS'][Math.round(x)] || '', yl: '€/MWh', alt: 'Spreads' }));
      u.verdict(cds > css2 ? `Coal is ahead of gas by ${eur(cds - css2, 1)} per MWh: coal runs first in the merit order.` : `Gas is ahead of coal by ${eur(css2 - cds, 1)} per MWh: coal units run only when gas units are already on.`); });
  };

  W.switching = (h) => {
    const u = build(h, 'Gas-to-coal switching: the carbon price that flips the merit order', [
      { k: 'c', l: 'API2 coal, $/t', min: 50, max: 450, s: .05, v: API2 },
      { k: 'g', l: 'TTF gas, €/MWh', min: 10, max: 300, s: .01, v: TTF },
      { k: 'fx', l: 'Dollars per euro (illustrative)', min: .95, max: 1.25, s: .01, v: FX },
      { k: 'ec', l: 'Coal efficiency, %', min: 30, max: 47, s: .5, v: 38 },
      { k: 'eg', l: 'Gas efficiency, %', min: 40, max: 62, s: .5, v: 55 }],
      { ev: true, d: `Switching price = (coal fuel cost − gas fuel cost) ÷ (gas CO₂ − coal CO₂), all per MWh of power. Market readings of 14 December 2026: ${SRC.tv}, ${SRC.ttf}, ${SRC.pe}.` });
    u.on(v => { const fc = v.c / v.fx / 6.978 / (v.ec / 100), fg = v.g / (v.eg / 100), ec = .341 / (v.ec / 100), eg = .202 / (v.eg / 100), sw = (fg - fc) / (ec - eg);
      const gasSw = fc + (ec - eg) * EUA; const gasMWh = gasSw * (v.eg / 100);
      u.out([[eur(fc, 1), 'coal fuel per MWh'], [eur(fg, 1), 'gas fuel per MWh'], [eur(sw, 2), 'carbon price at which gas and coal cost the same', 'up'], [eur(EUA, 2), 'EUA settlement, 14 Dec'], [eur(gasMWh, 2), 'TTF at which gas matches coal at today’s carbon']]);
      u.chart(plot({ h: 170, series: [{ pts: [[0, fc], [200, fc + ec * 200]], c: C().navy }, { pts: [[0, fg], [200, fg + eg * 200]], c: C().gold }], dots: [[EUA, fc + ec * EUA, C().navy, 4], [EUA, fg + eg * EUA, C().gold, 4]], xr: [0, 200], xl: 'carbon, €/t (navy coal, gold gas)', yl: '€/MWh', alt: 'Switching' }));
      u.verdict(sw < EUA ? `With carbon at ${eur(EUA, 2)}, above the switching price of ${eur(sw, 2)}, gas is cheaper: European coal burn is squeezed. Gas would have to rise above about ${eur(gasMWh, 2)} per MWh to bring coal back.` : `Carbon at ${eur(EUA, 2)} is below the switching price of ${eur(sw, 2)}: coal is cheaper, as in 2022 when gas went above €300.`); });
  };

  /* ============ QUANT ============ */
  W.option_coal = (h) => {
    const u = build(h, 'Coal options and the producer collar', [
      { k: 'F', l: 'Forward, $/t', min: 50, max: 300, s: .05, v: 147.78 },
      { k: 'kp', l: 'Put strike (producer buys), $/t', min: 40, max: 250, s: 1, v: 125 },
      { k: 'kc', l: 'Call strike (producer sells), $/t', min: 60, max: 350, s: 1, v: 175 },
      { k: 'v', l: 'Implied volatility, %', min: 10, max: 150, s: 1, v: 35 },
      { k: 'T', l: 'Time to expiry, years', min: .05, max: 2, s: .05, v: .5 },
      { k: 't', l: 'Tonnes, thousand', min: 10, max: 2000, s: 10, v: 600 }],
      { ev: true, d: `Black-76 on the forward, no discounting. Default forward is NEWC Cal-27 at $147.78 (${SRC.rim}). Volatility illustrative; coal ran above 100% in 2022.` });
    u.on(v => { const p = B76(v.F, v.kp, v.v / 100, v.T, 'p'), c = B76(v.F, v.kc, v.v / 100, v.T, 'c'), net = p - c;
      const pts = Array.from({ length: 41 }, (_, i) => { const S = v.F * (.4 + i * .04); return [S, S + Math.max(v.kp - S, 0) - Math.max(S - v.kc, 0) - net]; });
      u.out([[usd(p, 2), 'put premium per tonne'], [usd(c, 2), 'call premium per tonne'], [usd(net, 2), net > 0 ? 'net cost of the collar' : 'net credit of the collar', net > 0 ? 'down' : 'up'], [mn(net * v.t * 1000), 'on the volume'], [usd(v.kp - net, 2) + ' – ' + usd(v.kc - net, 2), 'effective price range']]);
      u.chart(plot({ h: 170, series: [{ pts, c: C().navy }, { pts: pts.map(q => [q[0], q[0]]), c: C().mid }], xl: 'coal price at expiry, $/t', yl: 'realised price, $/t', alt: 'Collar' }));
      u.verdict(Math.abs(net) < .5 ? 'Close to zero cost: the call sold pays for the put. Raise volatility to see both legs grow.' : `To make it zero-cost, move the call strike ${net > 0 ? 'down' : 'up'} or the put strike ${net > 0 ? 'down' : 'up'}. Call skew in coal makes calls dearer, which helps producers fund puts.`); });
  };

  W.var_coal = (h) => {
    const u = build(h, 'Value at risk and stress for a coal position', [
      { k: 't', l: 'Net position, thousand tonnes (negative = short)', min: -3000, max: 3000, s: 10, v: 600 },
      { k: 'p', l: 'Price, $/t', min: 50, max: 300, s: .05, v: NEWC },
      { k: 'v', l: 'Volatility, % a year', min: 10, max: 150, s: 1, v: 35 },
      { k: 'd', l: 'Horizon, days', min: 1, max: 20, s: 1, v: 1 },
      { k: 'cl', l: 'Confidence', type: 'sel', v: '2.326', o: [['1.645', '95%'], ['2.326', '99%']] },
      { k: 'sh', l: 'Stress move, % (2022-style)', min: -70, max: 200, s: 1, v: 100 }],
      { d: 'Parametric VaR = position × price × volatility × √(days ÷ 252) × z. Historical VaR misses policy shocks such as export bans; stress tests fill the gap (Q.8).' });
    u.on(v => { const x = v.t * 1000 * v.p, sd = Math.abs(x) * v.v / 100 * Math.sqrt(v.d / 252), vr = sd * +v.cl, es = sd * npdf(+v.cl) / (1 - Ncdf(+v.cl)), st = x * v.sh / 100;
      u.out([[mn(x), 'position value'], [mn(vr), 'value at risk', 'down'], [mn(es), 'expected shortfall'], [mn(st), 'stress P&L', st < 0 ? 'down' : 'up']]);
      u.verdict(`The stress loss is ${f(Math.abs(st) / Math.max(vr, 1), 1)} times the VaR. Coal’s fat tails mean daily VaR understates risk; desks hold limits on both and on liquidity in each contract month.`); });
  };

  /* ============ TRADING ============ */
  W.arb_coal = (h) => {
    const u = build(h, 'The basin arbitrage: where should a Colombian or South African cargo go', [
      { k: 'o', l: 'Origin', type: 'sel', v: 'rb', o: [['rb', 'Richards Bay (API4)'], ['co', 'Colombia']] },
      { k: 'eu', l: 'Europe CIF ARA (API2), $/t', min: 50, max: 400, s: .05, v: API2 },
      { k: 'as', l: 'Asia CFR (India or Japan), $/t', min: 50, max: 400, s: .5, v: 150 },
      { k: 'fe', l: 'Freight to ARA, $/t', min: 5, max: 60, s: .5, v: 14 },
      { k: 'fa', l: 'Freight to Asia, $/t', min: 5, max: 60, s: .5, v: 18 }],
      { d: `Netback = delivered price − freight. API2 $133.20 (${SRC.tv}); API4 $130.00 (${SRC.bc}). Asian price and freight are illustrative.` });
    u.on(v => { const nE = v.eu - v.fe, nA = v.as - v.fa, best = nE >= nA ? 'Europe' : 'Asia';
      u.out([[usd(nE, 2), 'FOB netback via Europe'], [usd(nA, 2), 'FOB netback via Asia'], [best, 'better destination', 'up'], [usd(Math.abs(nE - nA), 2), 'advantage per tonne'], [v.o === 'rb' ? usd(API4, 2) : '–', 'API4 FOB for comparison']]);
      u.verdict(`${best} pays ${usd(Math.abs(nE - nA), 2)} a tonne more. ${v.o === 'rb' ? 'Richards Bay sits between basins, so its price follows whichever pays more: API4 near $130 against an API2 netback near $119 says Asia is winning.' : 'Colombian coal normally flows to Europe and the Mediterranean; after the 2022 EU ban on Russian coal it gained there, and long hauls to Asia need Capesizes and the Cape or Panama.'}`); });
  };

  W.netback_coal = (h) => {
    const u = build(h, 'Offtake netback: the Colombian mine contract (trade K6)', [
      { k: 'api', l: 'API2 monthly average, $/t', min: 50, max: 400, s: .05, v: API2 },
      { k: 'disc', l: 'Contract discount (freight), $/t', min: 0, max: 40, s: .5, v: 18 },
      { k: 'q', l: 'Quality adjustment, $/t', min: -10, max: 10, s: .5, v: -4 },
      { k: 'cost', l: 'Mine cash cost incl. rail and port, $/t', min: 30, max: 150, s: 1, v: 75 },
      { k: 'vol', l: 'Volume, Mt a year', min: .5, max: 5, s: .1, v: 2 },
      { k: 'fee', l: 'Trader marketing fee, $/t', min: 0, max: 5, s: .1, v: 1.5 }],
      { ev: true, d: `Offtake at API2 minus $18 for 2 Mt a year (trade K6). API2 December 2026 $133.20 (${SRC.tv}). Cost and fee illustrative.` });
    u.on(v => { const fob = v.api - v.disc + v.q, mine = fob - v.fee, mg = mine - v.cost;
      u.out([[usd(fob, 2), 'FOB price under the formula'], [usd(mine, 2), 'mine receives after fee'], [usd(mg, 2), 'mine margin per tonne', mg >= 0 ? 'up' : 'down'], [mn(mg * v.vol * 1e6), 'mine margin a year'], [mn(v.fee * v.vol * 1e6), 'trader fee a year']]);
      u.verdict(mg < 0 ? 'The mine loses money at this price: it will ask for prepayment, cut output or invoke the price-review clause.' : `API2 could fall ${usd(mg, 2)} before the mine stops covering cash cost. The trader adds value by optimising destination: if Asia pays more than API2 minus freight, the trader keeps the arbitrage.`); });
  };

  /* ============ BANK ============ */
  W.swap_coal = (h) => {
    const u = build(h, 'Producer swap and collar: Hunter Ridge Coal (trade K1)', [
      { k: 'x', l: 'Structure', type: 'sel', v: 'sw', o: [['sw', 'Swap at a fixed price'], ['cl', 'Zero-cost collar']] },
      { k: 'k', l: 'Swap fixed price, $/t', min: 60, max: 300, s: .5, v: 147 },
      { k: 'kp', l: 'Collar floor, $/t', min: 60, max: 250, s: 1, v: 125 }, { k: 'kc', l: 'Collar cap, $/t', min: 80, max: 350, s: 1, v: 175 },
      { k: 'a', l: 'NEWC monthly average, $/t', min: 50, max: 450, s: 1, v: 120 },
      { k: 't', l: 'Volume per month, thousand tonnes', min: 10, max: 200, s: 5, v: 50 }],
      { ev: true, d: `600,000 t over Cal-27, 50,000 t a month, settled in cash against the NEWC monthly average. Cal-27 near $147.78 (${SRC.rim}).` });
    u.on(v => { const pay = v.x === 'sw' ? (v.k - v.a) : (Math.max(v.kp - v.a, 0) - Math.max(v.a - v.kc, 0)), m = pay * v.t * 1000, real = v.a + pay;
      const pts = Array.from({ length: 41 }, (_, i) => { const S = 60 + i * 7; return [S, S + (v.x === 'sw' ? v.k - S : Math.max(v.kp - S, 0) - Math.max(S - v.kc, 0))]; });
      u.out([[usd(pay, 2), 'bank pays the miner per tonne', pay >= 0 ? 'up' : 'down'], [mn(m), 'monthly settlement'], [mn(m * 12), 'annualised at this average'], [usd(real, 2), 'realised price per tonne']]);
      u.chart(plot({ h: 170, series: [{ pts, c: C().navy }, { pts: pts.map(q => [q[0], q[0]]), c: C().mid }], xl: 'NEWC average, $/t', yl: 'realised, $/t', alt: 'Hedge payoff' }));
      u.verdict(pay < 0 ? `The miner pays the bank ${mn(-m)} this month, funded from higher physical sales. The bank holds the miner’s credit risk on this flow, priced as CVA (B.8).` : `The bank pays the miner ${mn(m)}; the bank hedges by selling ICE Newcastle futures, so it keeps a spread and the credit risk, not the price risk.`); });
  };

  W.asian_coal = (h) => {
    const u = build(h, 'Asian (average price) calls: Konkan Power (trade K4)', [
      { k: 'F', l: 'API4 forward, $/t', min: 50, max: 300, s: .05, v: API4 },
      { k: 'K', l: 'Strike, $/t', min: 50, max: 300, s: 1, v: 140 },
      { k: 'v', l: 'Volatility, %', min: 10, max: 150, s: 1, v: 35 },
      { k: 'T', l: 'Months to the averaging month', min: 1, max: 24, s: 1, v: 6 },
      { k: 't', l: 'Tonnes per month, thousand', min: 10, max: 200, s: 5, v: 50 }],
      { ev: true, d: `Monthly averaging: effective variance ≈ σ²(T − 2τ/3) with τ the averaging period of one month, so the last month counts about a third. API4 December 2026 futures $130.00 (${SRC.bc}).` });
    u.on(v => { const T = v.T / 12, tau = 1 / 12, te = Math.max(T - 2 * tau / 3, .01), a = B76(v.F, v.K, v.v / 100, te, 'c'), e = B76(v.F, v.K, v.v / 100, T, 'c');
      const r = rng(7); let s = 0, n = 2000; for (let i = 0; i < n; i++) { let S = v.F, sum = 0; const dt = (T - tau) > 0 ? (T - tau) : 0; S *= Math.exp(-v.v * v.v / 2e4 * dt + v.v / 100 * Math.sqrt(dt) * gauss(r)); for (let d = 0; d < 21; d++) { S *= Math.exp(-v.v * v.v / 2e4 * tau / 21 + v.v / 100 * Math.sqrt(tau / 21) * gauss(r)); sum += S; } s += Math.max(sum / 21 - v.K, 0); }
      const mc = s / n;
      u.out([[usd(a, 2), 'Asian call premium per tonne'], [usd(mc, 2), 'Monte Carlo check (2,000 paths)'], [usd(e, 2), 'European call on the same month'], [mn(a * v.t * 1000), 'premium for one month'], [mn(a * v.t * 1000 * 12), 'for twelve months at this tenor']]);
      u.verdict(`The averaging option is ${f((1 - a / Math.max(e, 1e-9)) * 100, 0)}% cheaper than the European call, because one month of averaging smooths spikes. For an Indian power producer buying coal through the month, the average is the right hedge (B.4).`); });
  };

  W.prepay_coal = (h) => {
    const u = build(h, 'Prepayment finance: Mahakam Bara (trade K5)', [
      { k: 'amt', l: 'Prepayment, $m', min: 10, max: 500, s: 5, v: 100 },
      { k: 'r', l: 'All-in interest rate, % a year', min: 3, max: 15, s: .1, v: 9 },
      { k: 'n', l: 'Tenor, months', min: 6, max: 60, s: 1, v: 24 },
      { k: 'p', l: 'FOB price at drawdown, $/t', min: 30, max: 200, s: .5, v: 70 },
      { k: 'fall', l: 'Price fall scenario, %', min: 0, max: 60, s: 1, v: 30 },
      { k: 'cap', l: 'Committed deliveries, Mt', min: .5, max: 5, s: .05, v: 2.0 }],
      { ev: true, d: 'Illustrative: a trader or bank advances cash against future deliveries of 4,200 GAR Kalimantan coal at $70 FOB; repaid by deducting from invoices. At 9% over two years, $100m plus interest (about $109.6m) needs about 1.57 Mt.' });
    u.on(v => { const i = v.r / 100 / 12, pm = i ? v.amt * 1e6 * i / (1 - Math.pow(1 + i, -v.n)) : v.amt * 1e6 / v.n, tot = pm * v.n, t0 = tot / v.p, p1 = v.p * (1 - v.fall / 100), t1 = tot / p1;
      u.out([[mn(tot), 'principal plus interest'], [f(t0 / 1e6, 2) + ' Mt', 'tonnes needed at drawdown price'], [f(t1 / 1e6, 2) + ' Mt', 'tonnes needed after the fall', t1 > v.cap * 1e6 ? 'down' : 'up'], [f(v.cap * 1e6 / t1, 2) + '×', 'coverage of committed tonnes'], [f(t1 / v.n / 1000, 0) + ' kt', 'monthly tonnes needed after the fall']]);
      u.verdict(t1 > v.cap * 1e6 ? 'Committed tonnes no longer repay the prepay: the lender calls for extra tonnes, a top-up or security. Structures add a price floor, a tonnage cushion of 120–150% and, since 2022, export-ban clauses.' : 'Committed tonnes still cover the debt with room to spare.'); });
  };

  W.repo_coal = (h) => {
    const u = build(h, 'Inventory repo at ARA: Lowlands Bulk (trade K7)', [
      { k: 't', l: 'Stock, thousand tonnes', min: 10, max: 500, s: 5, v: 150 },
      { k: 'p', l: 'Coal price, $/t', min: 50, max: 300, s: .05, v: 134 },
      { k: 'hc', l: 'Haircut, %', min: 5, max: 40, s: 1, v: 15 },
      { k: 'r', l: 'Repo rate, % a year', min: 2, max: 15, s: .1, v: 7 },
      { k: 'd', l: 'Days', min: 30, max: 365, s: 1, v: 90 },
      { k: 'p1', l: 'Price at repurchase, $/t', min: 40, max: 300, s: .5, v: 115 }],
      { ev: true, d: 'Bank buys the coal stock and sells it back later at a fixed price (repo, actual/360). 150,000 t × $134 less 15% haircut = $17.085m paid; back at about $17.38m after 90 days.' });
    u.on(v => { const val = v.t * 1000 * v.p, cash = val * (1 - v.hc / 100), back = cash * (1 + v.r / 100 * v.d / 360), cov = v.t * 1000 * v.p1;
      u.out([[mn(val), 'stock value'], [mn(cash), 'cash advanced'], [mn(back), 'repurchase price'], [mn(back - cash), 'financing cost'], [mn(cov), 'stock value at the end'], [f(cov / back * 100, 0) + '%', 'collateral cover at the end', cov < back ? 'down' : 'up']]);
      u.verdict(cov < back ? 'The coal is worth less than the repurchase amount: the bank makes a margin call or sells the stock. Haircuts, daily marks and terminal warrants protect it (B.7).' : `Cover stays above 100%. The trader keeps the economic risk and carries the stock off a ${usd(v.p, 2)} purchase while its cash is freed.`); });
  };

  W.hedge_acct = (h) => {
    const u = build(h, 'Hedge accounting: cash flow hedge of a forecast coal purchase', [
      { k: 'std', l: 'Standard', type: 'sel', v: 'ifrs', o: [['ifrs', 'IFRS 9'], ['us', 'US GAAP (ASC 815)']] },
      { k: 'dv', l: 'Change in fair value of the API2 swap, $m', min: -50, max: 50, s: .1, v: 8.0 },
      { k: 'hi', l: 'Change in value of the hedged purchase (opposite sign), $m', min: -50, max: 50, s: .1, v: -7.2 },
      { k: 'des', l: 'Designated and documented', type: 'sel', v: 'y', o: [['y', 'Yes'], ['n', 'No']] }],
      { ev: true, d: 'IFRS 9: the effective part goes to other comprehensive income (OCI), measured as the lower of the cumulative change in the derivative and in the hedged item; the rest goes to profit or loss. ASC 815 since 2017 puts the whole change in OCI for a highly effective hedge.' });
    u.on(v => { let oci = 0, pl = v.dv; const ratio = v.hi ? Math.abs(v.dv / v.hi) : 0;
      if (v.des === 'y') { if (v.std === 'ifrs') { oci = Math.sign(v.dv) * Math.min(Math.abs(v.dv), Math.abs(v.hi)); pl = v.dv - oci; } else if (ratio >= .8 && ratio <= 1.25) { oci = v.dv; pl = 0; } }
      u.out([[mn(oci * 1e6), 'to other comprehensive income'], [mn(pl * 1e6), 'to profit or loss now', pl ? 'down' : 'up'], [f(ratio, 2), 'dollar-offset ratio']]);
      u.verdict(v.des === 'n' ? 'Without designation, the whole fair value change hits profit or loss each quarter: earnings swing although the economics are hedged.' : v.std === 'ifrs' ? 'The OCI amount is recycled to the cost of coal when the purchase happens. Basis between API2 and the plant’s actual coal causes the ineffective part.' : (ratio >= .8 && ratio <= 1.25 ? 'Highly effective: the whole change waits in OCI until the coal is burned.' : 'Outside 80–125%: the hedge fails the effectiveness test this period.')); });
  };

  W.greeks_coal = (h) => {
    const u = build(h, 'Desk Greeks: miner swap plus utility calls', [
      { k: 'sw', l: 'Swaps bought from miners, thousand tonnes', min: 0, max: 2000, s: 10, v: 600 },
      { k: 'cs', l: 'Calls sold to utilities, thousand tonnes', min: 0, max: 2000, s: 10, v: 600 },
      { k: 'F', l: 'Forward, $/t', min: 50, max: 300, s: .05, v: 147.78 },
      { k: 'K', l: 'Call strike, $/t', min: 50, max: 300, s: 1, v: 160 },
      { k: 'v', l: 'Volatility, %', min: 10, max: 150, s: 1, v: 35 },
      { k: 'T', l: 'Years to expiry', min: .05, max: 2, s: .05, v: .5 }],
      { d: 'Illustrative book. The bank is long the swap it bought from the miner and short calls it sold. Hedge with ICE futures of 1,000 t a lot.' });
    u.on(v => { const g = B76g(v.F, v.K, v.v / 100, v.T), d = v.sw * 1000 - v.cs * 1000 * g.d, gm = -v.cs * 1000 * g.g, vg = -v.cs * 1000 * g.vg;
      u.out([[f(d / 1000, 0) + ' kt', 'net delta'], [f(-d / 1000, 0) + ' lots', 'futures to trade (negative = sell)'], [f(gm * 1000 / 1000, 1) + ' kt per $', 'gamma: delta change per $1'], [mn(vg), 'vega: P&L per volatility point', vg < 0 ? 'down' : 'up']]);
      u.verdict(`The desk is ${vg < 0 ? 'short' : 'flat'} volatility. If coal spikes, short gamma forces it to buy futures into a rising market, which is how option sellers lost in 2021–22. Basis (NEWC against API2 or API4), credit and liquidity sit on top of these Greeks (B.10).`); });
  };

  /* ============ PART 0: FOUNDATIONS (show the working + calculators) ============ */
  const FX0 = 1.05; /* illustrative EUR/USD, the same as Power Part 0 */
  W.maths_coal = (h, p) => {
    const D = (p.deriv || []), WK = (p.worked || []), FM = (p.forms || []), PF = (p.pitfalls || []);
    h.innerHTML = `<h3><span>Show the working</span><span class="tag ev">From the primer</span></h3>
      <p class="small muted">Derivation step by step, the intuition, how to say it aloud, two worked examples with sourced numbers, and the usual mistakes. Cover the right-hand column and redo each step on paper.</p>
      ${D.map(d => `<h4>${esc(d.t)}</h4><div class="tblwrap"><table class="t"><thead><tr><th>#</th><th>Step</th><th>Why</th></tr></thead><tbody>${d.steps.map((st, i) => `<tr><td>${i + 1}</td><td><b>${esc(st[0])}</b></td><td>${md(st[1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="small"><b>Intuition.</b> ${md(d.intuit)}</p><p class="small"><b>Say it aloud.</b> “${md(d.spoken)}”</p>`).join('')}
      ${FM.length ? `<p class="small">${FM.map(x => `<b>${esc(x[0])}.</b> ${md(x[1] || '')}`).join(' ')}</p>` : ''}
      ${WK.map((w, j) => `<details ${j === 0 ? 'open' : ''}><summary><b>Worked example ${j + 1}: ${esc(w[0])}</b></summary><ol class="small">${w[1].map(l => `<li>${md(l)}</li>`).join('')}</ol></details>`).join('')}
      ${PF.length ? `<h4>Common mistakes</h4><ul class="small">${PF.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}`;
  };
  W.co2_coal = (h) => {
    const u = build(h, 'CO₂, SO₂ and air from the ultimate analysis', [
      { k: 'c', l: 'Carbon, % as received', min: 30, max: 85, s: .5, v: 65 },
      { k: 'hh', l: 'Hydrogen, % as received', min: 2, max: 6, s: .1, v: 4.5 },
      { k: 'sl', l: 'Sulphur, %', min: .1, max: 3, s: .05, v: .6 },
      { k: 'o', l: 'Oxygen, %', min: 2, max: 20, s: .5, v: 8 },
      { k: 'kc', l: 'Net CV, kcal/kg NAR', min: 3000, max: 7000, s: 50, v: 6000 },
      { k: 'eff', l: 'Plant net efficiency, %', min: 28, max: 50, s: .5, v: 38 },
      { k: 'ea', l: 'Excess air, %', min: 0, max: 40, s: 1, v: 20 }],
      { ev: true, d: 'C + O₂ → CO₂ (×44/12); S + O₂ → SO₂ (×2); air is 23.2% oxygen by mass. IPCC default for bituminous coal: 94.6 kg CO₂/GJ.' });
    u.on(v => { const co2t = v.c / 100 * 44 / 12, gj = v.kc * 4.1868 / 1000, ef = co2t * 1000 / gj, mwhe = gj / 3.6 * v.eff / 100, perMWh = co2t / mwhe,
      o2 = 2.667 * v.c / 100 + 8 * v.hh / 100 + v.sl / 100 - v.o / 100, air = o2 / 0.232 * (1 + v.ea / 100);
      u.out([[f(co2t, 3) + ' t', 'CO₂ per tonne of coal = C × 44/12'], [f(ef, 1) + ' kg/GJ', 'CO₂ per GJ (IPCC bituminous 94.6)'], [f(perMWh, 3) + ' t', 'CO₂ per MWh of electricity'], [eur(perMWh * EUA, 1), 'carbon cost per MWh at EUA ' + eur(EUA, 2)], [f(2 * v.sl * 10, 1) + ' kg', 'SO₂ per tonne = S × 2'], [f(air, 2) + ' kg', 'air per kg of coal, with excess']]);
      u.chart(plot({ h: 150, series: [], bars: [[1, ef, C().navy], [2, 94.6, C().gold], [3, 56.1, C().teal]], xl: 'this coal · IPCC bituminous · natural gas', yl: 'kg CO₂/GJ', alt: 'Emission factor comparison' }));
      u.verdict(`Working: ${f(v.c, 1)}% C × 44/12 = ${f(co2t, 3)} t CO₂/t. ${f(co2t * 1000, 0)} kg ÷ ${f(gj, 2)} GJ/t = ${f(ef, 1)} kg/GJ. At ${f(v.eff, 1)}% efficiency one tonne makes ${f(mwhe, 2)} MWh, so ${f(perMWh, 3)} t/MWh. Source for the EUA price: ${SRC.pe}.`); });
  };
  W.rankine_coal = (h) => {
    const u = build(h, 'Carnot limit, heat rate and coal burn', [
      { k: 'th', l: 'Steam temperature, °C', min: 450, max: 720, s: 5, v: 600 },
      { k: 'tc', l: 'Condenser temperature, °C', min: 15, max: 50, s: 1, v: 30 },
      { k: 'eff', l: 'Actual net efficiency, %', min: 28, max: 50, s: .5, v: 45 },
      { k: 'kc', l: 'Coal, kcal/kg NAR', min: 3500, max: 6500, s: 50, v: 6000 },
      { k: 'mw', l: 'Unit size, MW', min: 100, max: 1200, s: 10, v: 600 },
      { k: 'lf', l: 'Load factor, %', min: 10, max: 95, s: 1, v: 85 }],
      { ev: true, d: 'η_max = 1 − Tc/Th in kelvin (Britannica). Heat rate = 3.6/η GJ/MWh = 3,412/η Btu/kWh. Isogo: 600/620 °C, 45% (APEC).' });
    u.on(v => { const Th = v.th + 273.15, Tc = v.tc + 273.15, car = 1 - Tc / Th, e = v.eff / 100, hr = 3.6 / e, gj = v.kc * 4.1868 / 1000, tpm = hr / gj, twh = v.mw * 8760 * v.lf / 100 / 1e6, mt = twh * 1e6 * tpm / 1e6;
      u.out([[f(car * 100, 1) + '%', 'Carnot limit'], [f(e / car * 100, 0) + '%', 'share of the Carnot limit achieved'], [f(hr, 2) + ' GJ/MWh', 'heat rate'], [f(3412 / e, 0) + ' Btu/kWh', 'heat rate, US units'], [f(tpm, 3) + ' t', 'coal per MWh'], [f(mt, 2) + ' Mt', 'coal a year for the unit']]);
      u.chart(plot({ h: 150, series: [{ pts: Array.from({ length: 28 }, (_, i) => [450 + i * 10, 100 * (1 - Tc / (450 + i * 10 + 273.15))]), c: C().navy }], dots: [[v.th, car * 100, C().gold, 5]], xl: 'steam temperature, °C', yl: 'Carnot limit, %', alt: 'Carnot limit against steam temperature' }));
      u.verdict(`Working: 1 − ${f(Tc, 1)}/${f(Th, 1)} = ${f(car * 100, 1)}%. Heat rate 3.6 ÷ ${f(e, 3)} = ${f(hr, 2)} GJ/MWh; ÷ ${f(gj, 2)} GJ/t = ${f(tpm, 3)} t/MWh. ${f(v.mw)} MW × 8,760 h × ${f(v.lf)}% = ${f(twh, 2)} TWh a year.`); });
  };
  W.strip_coal = (h) => {
    const u = build(h, 'Strip ratio, cost per product tonne and breakeven', [
      { k: 'sr', l: 'Strip ratio, bcm per ROM t', min: 1, max: 30, s: .5, v: 9 },
      { k: 'cw', l: 'Waste removal, $/bcm', min: 1, max: 8, s: .01, v: 2.98 },
      { k: 'cm', l: 'Coal mining + processing, $/ROM t', min: 5, max: 40, s: .01, v: 15.66 },
      { k: 'y', l: 'Wash yield, %', min: 40, max: 100, s: .5, v: 64.5 },
      { k: 'oth', l: 'Rail, port, site, admin and royalty, $/product t', min: 10, max: 80, s: .01, v: 42.95 },
      { k: 'p', l: 'Price, $/product t', min: 50, max: 300, s: .1, v: 159.8 }],
      { ev: true, d: 'Defaults: Stanmore Isaac Downs cost lines (A$) and 64.5% yield; the price is illustrative. Cost = (SR × c_w + c_m+p)/Y + other.' });
    u.on(v => { const Y = v.y / 100, rom = v.sr * v.cw + v.cm, cost = rom / Y + v.oth, be = ((v.p - v.oth) * Y - v.cm) / v.cw;
      u.out([[usd(rom, 2), 'cost per ROM tonne'], [usd(cost, 2), 'cost per product tonne'], [usd(v.p - cost, 2), 'margin per product tonne', v.p > cost ? 'up' : 'down'], [f(be, 1) + ' bcm/t', 'breakeven strip ratio'], [f(v.sr * v.cw / rom * 100, 0) + '%', 'share of ROM cost that is waste']]);
      u.chart(plot({ h: 150, series: [{ pts: Array.from({ length: 30 }, (_, i) => [i + 1, ((i + 1) * v.cw + v.cm) / Y + v.oth]), c: C().navy }, { pts: [[1, v.p], [30, v.p]], c: C().gold }], dots: [[v.sr, cost, C().gold, 5]], xl: 'strip ratio, bcm/t', yl: '$ per product t', alt: 'Cost against strip ratio' }));
      u.verdict(`Working: (${f(v.sr, 1)} × ${f(v.cw, 2)} + ${f(v.cm, 2)}) ÷ ${f(Y, 3)} + ${f(v.oth, 2)} = ${usd(cost, 2)}. Breakeven: ((${f(v.p, 2)} − ${f(v.oth, 2)}) × ${f(Y, 3)} − ${f(v.cm, 2)}) ÷ ${f(v.cw, 2)} = ${f(be, 1)} bcm/t.`); });
  };
  W.wash_coal = (h) => {
    const u = build(h, 'Dense medium density and yield from the ash balance', [
      { k: 'm', l: 'Magnetite in suspension, % by mass', min: 10, max: 60, s: .5, v: 40 },
      { k: 'rm', l: 'Magnetite RD', min: 4.5, max: 5.2, s: .05, v: 4.8 },
      { k: 'af', l: 'Feed ash, %', min: 5, max: 60, s: .1, v: 40.3 },
      { k: 'ac', l: 'Clean coal ash, %', min: 2, max: 30, s: .1, v: 8.82 },
      { k: 'ar', l: 'Reject ash, %', min: 30, max: 90, s: .1, v: 58.28 }],
      { ev: true, d: 'RD = 100 / ((100 − M) + M/ρm). Yield Y = (a_r − a_f)/(a_r − a_c). Defaults: NML (40% magnetite) and University of Kentucky cyclone test.' });
    u.on(v => { const rd = 100 / ((100 - v.m) + v.m / v.rm), Y = (v.ar - v.af) / (v.ar - v.ac);
      u.out([[f(rd, 3), 'suspension relative density'], [f(Y * 100, 1) + '%', 'clean coal yield'], [f((1 - Y) * 100, 1) + '%', 'reject'], [f(Y * 1e6 / 1000, 0) + ' kt', 'clean coal per 1 Mt of feed']]);
      u.chart(plot({ h: 140, series: [{ pts: Array.from({ length: 26 }, (_, i) => [10 + i * 2, 100 / ((100 - (10 + i * 2)) + (10 + i * 2) / v.rm)]), c: C().navy }], dots: [[v.m, rd, C().gold, 5]], xl: 'magnetite, % by mass', yl: 'suspension RD', alt: 'Suspension density' }));
      u.verdict(`Working: 100 ÷ (${f(100 - v.m, 1)} + ${f(v.m, 1)}/${f(v.rm, 2)}) = ${f(rd, 3)}. Yield: (${f(v.ar, 2)} − ${f(v.af, 2)}) ÷ (${f(v.ar, 2)} − ${f(v.ac, 2)}) = ${f(Y * 100, 1)}%. ${Y < 0 || Y > 1 ? 'Check the inputs: feed ash must lie between clean and reject ash.' : ''}`); });
  };
  W.queue_coal = (h) => {
    const u = build(h, 'Trains, ships and Little’s law', [
      { k: 'mt', l: 'Port exports, Mt a year', min: 10, max: 250, s: .1, v: 149.1 },
      { k: 'tp', l: 'Train payload, t', min: 3000, max: 12000, s: 1, v: 8541 },
      { k: 'cy', l: 'Train cycle, hours', min: 4, max: 48, s: .5, v: 12 },
      { k: 'cg', l: 'Average cargo, t', min: 30000, max: 180000, s: 1000, v: 85000 },
      { k: 'q', l: 'Ships waiting', min: 0, max: 120, s: 1, v: 30 },
      { k: 'rho', l: 'Berth utilisation, %', min: 30, max: 98, s: 1, v: 80 }],
      { ev: true, d: 'Defaults: Port of Newcastle 149.1 Mt (2025) and BITRE average train 8,541 t; cycle, cargo and queue illustrative. L = λW; M/M/1 wait = ρ/(μ − λ) with μ = 1 ship a day.' });
    u.on(v => { const trains = v.mt * 1e6 / 365 / v.tp, sets = trains / (24 / v.cy), lam = v.mt * 1e6 / v.cg / 365, W_ = v.q / lam, r = v.rho / 100, wq = r / (1 - r);
      u.out([[f(trains, 1), 'loaded trains a day'], [f(sets, 1), 'train sets working'], [f(lam, 2), 'ships arriving a day (λ)'], [f(W_, 1) + ' days', 'wait implied by the queue (W = L/λ)'], [f(wq, 1) + ' days', 'M/M/1 wait at this utilisation', wq > 6 ? 'down' : 'up']]);
      u.chart(plot({ h: 150, series: [{ pts: Array.from({ length: 34 }, (_, i) => [30 + i * 2, (30 + i * 2) / 100 / (1 - (30 + i * 2) / 100)]), c: C().navy }], dots: [[v.rho, wq, C().gold, 5]], xl: 'utilisation, %', yl: 'wait, days', alt: 'Queue wait against utilisation' }));
      u.verdict(`Working: ${f(v.mt, 1)} Mt ÷ 365 ÷ ${f(v.tp)} t = ${f(trains, 1)} trains a day. Little: ${f(v.q)} ships ÷ ${f(lam, 2)} a day = ${f(W_, 1)} days. Queue maths: ${f(r, 2)} ÷ (1 − ${f(r, 2)}) = ${f(wq, 1)} days.`); });
  };
  W.tce_coal = (h) => {
    const u = build(h, 'Draft survey and time-charter equivalent', [
      { k: 'dt', l: 'Table displacement at 1.025, t', min: 10000, max: 250000, s: .1, v: 28271.1 },
      { k: 'rho', l: 'Dock water density, t/m³', min: 1.000, max: 1.030, s: .001, v: 1.018 },
      { k: 'q', l: 'Cargo, t', min: 20000, max: 200000, s: 1000, v: 75000 },
      { k: 'fr', l: 'Freight, $/t', min: 3, max: 60, s: .5, v: 18 },
      { k: 'nm', l: 'Distance, nautical miles', min: 500, max: 12000, s: 50, v: 4500 },
      { k: 'sp', l: 'Speed, knots', min: 9, max: 16, s: .5, v: 14 },
      { k: 'bp', l: 'Bunker price, $/t', min: 300, max: 1000, s: 5, v: 550 },
      { k: 'pc', l: 'Port costs, $', min: 0, max: 500000, s: 5000, v: 150000 }],
      { d: 'Density correction from Engineering Bible; fuel 30 t/day at 14 knots (Oeko-Institut, Panamax) with the cube law. Freight, distance, bunker price and port costs illustrative.' });
    u.on(v => { const dtrue = v.dt * v.rho / 1.025, days = v.nm / v.sp / 24, fuel = 30 * Math.pow(v.sp / 14, 3), bunk = fuel * days * v.bp, tce = (v.fr * v.q - bunk - v.pc) / days;
      u.out([[f(dtrue, 1) + ' t', 'corrected displacement'], [f(dtrue - v.dt, 1) + ' t', 'density correction'], [f(days, 1), 'sea days'], [f(fuel, 1) + ' t', 'fuel per day (cube law)'], [usd(bunk), 'bunker bill'], [usd(tce), 'TCE per day (sea days only)', tce > 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 150, series: [{ pts: Array.from({ length: 15 }, (_, i) => { const s_ = 9 + i * .5, d_ = v.nm / s_ / 24; return [s_, (v.fr * v.q - 30 * Math.pow(s_ / 14, 3) * d_ * v.bp - v.pc) / d_]; }), c: C().navy }], dots: [[v.sp, tce, C().gold, 5]], xl: 'speed, knots', yl: 'TCE, $/day', alt: 'TCE against speed' }));
      u.verdict(`Working: ${f(v.dt, 1)} × ${f(v.rho, 3)} ÷ 1.025 = ${f(dtrue, 1)} t. Fuel 30 × (${f(v.sp, 1)}/14)³ = ${f(fuel, 1)} t/day × ${f(days, 1)} days × ${usd(v.bp)} = ${usd(bunk)}. TCE = (${usd(v.fr * v.q)} − ${usd(bunk)} − ${usd(v.pc)}) ÷ ${f(days, 1)} = ${usd(tce)} a day.`); });
  };
  W.balance_coal = (h) => {
    const u = build(h, 'Balance, coal burn and implied convenience yield', [
      { k: 'gap', l: 'Lost hydro or extra demand, GWh a day', min: 0, max: 1000, s: 5, v: 460 },
      { k: 'eff', l: 'Coal plant efficiency, %', min: 28, max: 48, s: .5, v: 38 },
      { k: 'kc', l: 'Coal, kcal/kg NAR', min: 3500, max: 6500, s: 50, v: 5500 },
      { k: 's', l: 'Spot (front month), $/t', min: 50, max: 400, s: .01, v: 159.8 },
      { k: 'F', l: 'Forward, $/t', min: 50, max: 400, s: .01, v: 147.78 },
      { k: 'T', l: 'Years between them', min: .1, max: 3, s: .01, v: .54 },
      { k: 'r', l: 'Interest rate, %', min: 0, max: 10, s: .1, v: 4 },
      { k: 'u', l: 'Storage cost, % a year', min: 0, max: 10, s: .1, v: 2 }],
      { ev: true, d: 'Defaults: Sichuan 2022 shortfall 460 GWh/day (CREA); NEWC Dec-26 $159.80 (Rim) and Cal-27 $147.78; r and u illustrative. y = r + u − ln(F/S)/T.' });
    u.on(v => { const gj = v.kc * 4.1868 / 1000, tday = v.gap * 1000 * 3.6 / (v.eff / 100) / gj, y = v.r / 100 + v.u / 100 - Math.log(v.F / v.s) / v.T;
      u.out([[f(tday / 1000, 0) + ' kt', 'coal a day to fill the gap'], [f(tday * 30 / 1e6, 2) + ' Mt', 'coal a month'], [f(Math.log(v.F / v.s) / v.T * 100, 1) + '%', 'curve slope ln(F/S)/T a year'], [f(y * 100, 1) + '%', 'implied convenience yield', y > .1 ? 'up' : '']]);
      u.verdict(`Working: ${f(v.gap)} GWh × 3.6 ÷ ${f(v.eff / 100, 3)} ÷ ${f(gj, 2)} GJ/t = ${f(tday / 1000, 0)} kt a day. Convenience yield: ${f(v.r / 100 + v.u / 100, 3)} − ln(${f(v.F, 2)}/${f(v.s, 2)}) ÷ ${f(v.T, 2)} = ${f(y * 100, 1)}% a year. Source for NEWC: ${SRC.rim}.`); });
  };

})();
