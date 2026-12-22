/* Gas desk widgets. Loads after ../widgets.js. Market inputs default to readings dated 4-15 December 2026 (sources on the desk); everything else is illustrative. */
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
    cme: '<a href="https://www.cmegroup.com/markets/energy/natural-gas/natural-gas/settlements" target="_blank" rel="noopener">CME settlements, 14 Dec 2026</a>',
    see: '<a href="https://seeenergy.news/dutch-gas-falls-6-4-to-e69-90-mwh-austrias-cegh-premium-holds-at-e4-79/" target="_blank" rel="noopener">SEE Energy News, 14 Dec 2026</a>',
    enc: '<a href="https://enercast.com/daily-summary/category/lng-feedgas/" target="_blank" rel="noopener">Enercast, 15 Dec 2026</a>',
    eia: '<a href="https://natgaschart.com/storage-reports/2026-12-10-weekly-natural-gas-storage" target="_blank" rel="noopener">EIA storage report, 10 Dec 2026</a>',
    vs: '<a href="https://voltstack.energy/days-of-gas" target="_blank" rel="noopener">Voltstack, 13 Dec 2026</a>',
    melt: '<a href="https://meltvalue.com/cot-report/natural-gas" target="_blank" rel="noopener">MeltValue COT, 8 Dec 2026</a>',
    prof: '<a href="https://profiteia.io/en/nieuws/2026-12-04-lng-vracht-over-de-atlantische-oceaan-vierde-wee/?lang=en" target="_blank" rel="noopener">Profiteia, 4 Dec 2026</a>',
    eiauri: '<a href="https://www.eia.gov/todayinenergy/detail.php?id=47016" target="_blank" rel="noopener">EIA, 5 Mar 2021</a>',
    nyt: '<a href="https://www.nytimes.com/2006/09/29/business/betting-on-the-weather-and-taking-an-icecold-bath.html" target="_blank" rel="noopener">New York Times, 29 Sep 2006</a>',
    ttf22: '<a href="https://hostile.eco/insights/gb/ttf-gas-price-record-aug-2022/" target="_blank" rel="noopener">hostile.eco</a>'
  };
  /* Henry Hub settlements, 14 Dec 2026 */
  const HHM = ['Jan 27', 'Feb 27', 'Mar 27', 'Apr 27', 'May 27', 'Jun 27', 'Jul 27', 'Aug 27', 'Sep 27', 'Oct 27', 'Nov 27', 'Dec 27', 'Jan 28', 'Feb 28', 'Mar 28', 'Apr 28', 'May 28', 'Jun 28', 'Jul 28', 'Aug 28', 'Sep 28', 'Oct 28', 'Nov 28'];
  const HH = [3.939, 3.369, 2.470, 2.427, 2.478, 2.647, 2.893, 2.978, 2.968, 3.049, 3.325, 3.989, 4.542, 4.055, 3.289, 3.056, 3.082, 3.246, 3.451, 3.504, 3.480, 3.526, 3.696];
  const MWH = 3.412, FX = 1.082;
  const avg = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);

  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'Sourced' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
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
  const mSel = (k, l, v) => ({ k, l, type: 'sel', v, o: HHM.map((m, i) => [String(i), m + ' · $' + HH[i].toFixed(3)]) });

  /* ============ ENERGY FAMILY ============ */
  W.units_gas = (h) => {
    const u = build(h, 'Gas unit and price converter', [
      { k: 'p', l: 'Price', type: 'num', v: 69.90 },
      { k: 'u', l: 'Quoted in', type: 'sel', v: 'eur', o: [['eur', 'Euros per MWh (TTF, THE, PSV)'], ['usd', 'Dollars per MMBtu (Henry Hub, JKM)'], ['pth', 'Pence per therm (NBP)'], ['usdmwh', 'Dollars per MWh']] },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .001, v: FX },
      { k: 'gb', l: 'Dollars per pound (assumed)', min: 1.1, max: 1.5, s: .01, v: 1.34 },
      { k: 'vol', l: 'Volume, Bcf', min: .1, max: 100, s: .1, v: 3.7 }],
      { ev: true, d: `1 MWh = 3.412 MMBtu; 1 MMBtu = 10 therms; 1 Bcf ≈ 1.037 million MMBtu; 1 tonne of LNG ≈ 52 MMBtu. TTF €69.90 on 14 December (${SRC.see}).` });
    u.on(v => { const usdm = v.u === 'eur' ? v.p * v.fx / MWH : v.u === 'usd' ? v.p : v.u === 'pth' ? v.p / 100 * 10 * v.gb : v.p / MWH;
      const mm = v.vol * 1.037e6;
      u.out([[usd(usdm, 2), 'dollars per MMBtu'], [eur(usdm * MWH / v.fx, 2), 'euros per MWh'], [f(usdm / v.gb * 10, 1) + 'p', 'pence per therm'], [usd(usdm * MWH, 2), 'dollars per MWh'],
        [f(mm / 1e6, 2) + 'm', 'MMBtu in the volume set'], [f(mm / MWH / 1e3, 0) + ' GWh', 'energy'], [f(mm / 52 / 1e3, 0) + ' kt', 'tonnes of LNG equivalent'], [mn(mm * usdm), 'value at this price']]);
      u.verdict(`At this price one NYMEX contract-sized lot of 10,000 MMBtu is worth ${usd(usdm * 1e4)}, against ${usd(3.939 * 1e4)} at the Henry Hub January settlement of $3.939 (${SRC.cme}). Europe pays ${f(usdm / 3.939, 1)} times the US price.`); });
  };

  W.chokegas = (h) => {
    const R = { gr: ['US Gulf to Rotterdam', 5000, []], gtp: ['US Gulf to Tokyo via Panama', 9200, ['Panama Canal']], gtc: ['US Gulf to Tokyo via Cape of Good Hope', 14500, ['Cape of Good Hope']], qt: ['Qatar to Tokyo', 6500, ['Strait of Hormuz', 'Strait of Malacca']], qe: ['Qatar to Rotterdam via Suez', 6300, ['Strait of Hormuz', 'Bab el-Mandeb', 'Suez Canal']], qc: ['Qatar to Rotterdam via Cape', 11000, ['Strait of Hormuz', 'Cape of Good Hope']], at: ['Australia (Gladstone) to Tokyo', 3900, []] };
    const u = build(h, 'LNG route and chokepoint explorer', [
      { k: 'r', l: 'Route', type: 'sel', v: 'gtp', o: Object.keys(R).map(k => [k, R[k][0]]) },
      { k: 'kn', l: 'Speed, knots', min: 12, max: 19.5, s: .5, v: 17 },
      { k: 'dr', l: 'Charter rate, $ a day', min: 5000, max: 150000, s: 500, v: 11500 },
      { k: 'cg', l: 'Cargo, million MMBtu', min: 3, max: 4, s: .05, v: 3.7 }], { d: `Distances in nautical miles are rounded and illustrative. Charter default: Spark30S Atlantic $11,500 a day on 1 December (${SRC.prof}).` });
    u.on(v => { const r = R[v.r], days = r[1] / (v.kn * 24), rt = days * 2 + 4, ch = rt * v.dr, bo = days * .001 * v.cg * 1e6;
      u.out([[f(r[1]) + ' nm', 'one-way distance'], [f(days, 1) + ' days', 'laden voyage'], [f(rt, 0) + ' days', 'round trip incl. port time'], [usd(ch), 'charter cost of the round trip'], [usd(ch / v.cg / 1e6, 2), 'charter per MMBtu'], [f(bo / 1e3, 0) + 'k MMBtu', 'boil-off at 0.1% a day'], [r[2].length ? r[2].join(', ') : 'none', 'chokepoints on the route']]);
      u.verdict(r[2].includes('Strait of Hormuz') ? 'This route passes Hormuz: since March 2026 Qatari force majeure has removed 12.8 mtpa from the market, and every remaining cargo carries war-risk insurance.' : r[2].includes('Panama Canal') ? 'Panama has limited LNG transits; when it is congested, US cargoes go round the Cape and Asian netbacks fall.' : 'No major chokepoint: this is why Atlantic and Australian supply gained value in 2026.'); });
  };

  W.triangle = (h) => {
    const u = build(h, 'Henry Hub to TTF and JKM bridge', [
      { k: 'hh', l: 'Henry Hub, $/MMBtu', min: 1.5, max: 10, s: .001, v: 3.939 },
      { k: 'ttf', l: 'TTF, €/MWh', min: 20, max: 200, s: .1, v: 69.90 },
      { k: 'jkm', l: 'JKM, $/MMBtu', min: 5, max: 60, s: .05, v: 23.5 },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .001, v: FX },
      { k: 'fe', l: 'Shipping and regas to Europe, $', min: .5, max: 5, s: .05, v: 1.3 },
      { k: 'fa', l: 'Shipping and regas to Asia, $', min: 1, max: 8, s: .05, v: 2.5 }], { d: `Defaults: Henry Hub January and TTF settlements of 14 December (${SRC.cme}; ${SRC.see}); JKM in the high $23s on 11 December. Costs illustrative.` });
    u.on(v => { const ttf = v.ttf * v.fx / MWH, fob = 1.15 * v.hh + 2.5, ne = ttf - v.fe, na = v.jkm - v.fa;
      u.out([[usd(ttf, 2), 'TTF in dollars per MMBtu'], [usd(fob, 2), 'US FOB cost: 115% HH + $2.50'], [usd(ne - fob, 2), 'margin to Europe', ne > fob ? 'up' : 'down'], [usd(na - fob, 2), 'margin to Asia', na > fob ? 'up' : 'down'], [usd(v.jkm - ttf, 2), 'JKM over TTF'], [usd(ttf - v.hh, 2), 'TTF over Henry Hub']]);
      u.chart(plot({ h: 200, series: [], bars: [[1, v.hh, C().navy, 26], [2, fob, C().mid, 26], [3, ttf, C().teal, 26], [4, v.jkm, C().gold, 26]], xr: [.4, 4.6], yr: [0, Math.max(v.jkm, ttf) * 1.15], xt: 4, xf: x => ['', 'Henry Hub', 'US FOB', 'TTF', 'JKM'][Math.round(x)] || '', yl: '$/MMBtu', alt: 'Three benchmarks in dollars' }));
      u.verdict(Math.abs(na - ne) < .3 ? 'The Europe and Asia netbacks are within 30 cents: the inter-basin arbitrage is closed and cargoes are indifferent.' : na > ne ? `Asia pays ${usd(na - ne, 2)} more after costs: flexible US cargoes divert to Asia until JKM falls or TTF rises.` : `Europe pays ${usd(ne - na, 2)} more after costs: cargoes head to Europe.`); });
  };

  /* ============ LEVEL 1 ============ */
  W.heatvalue = (h) => {
    const u = build(h, 'Volume to energy with heating value', [
      { k: 'v', l: 'Volume, Bcf', min: .1, max: 50, s: .1, v: 10 },
      { k: 'hv', l: 'Heating value, Btu per cubic foot', min: 950, max: 1200, s: 1, v: 1037 },
      { k: 'p', l: 'Price, $/MMBtu', min: 1, max: 15, s: .001, v: 3.939 }], { d: 'Pipeline gas in the US averages about 1,037 Btu per cubic foot. Wet gas with ethane and propane has a higher heating value; buyers pay for energy, not volume.' });
    u.on(v => { const mm = v.v * 1e9 * v.hv / 1e6;
      u.out([[f(mm / 1e6, 2) + 'm', 'MMBtu'], [f(mm / MWH / 1e3, 0) + ' GWh', 'energy in MWh'], [mn(mm * v.p), 'value'], [f((v.hv / 1037 - 1) * 100, 1) + '%', 'energy uplift against 1,037 Btu']]);
      u.verdict(`A gas stream at ${v.hv} Btu per cubic foot is worth ${f(v.hv / 1037 * 100, 1)}% of a standard stream per cubic foot. Pipelines set quality limits; rich gas must be processed first (M1.3).`); });
  };

  W.decline = (h) => {
    const u = build(h, 'Shale well decline and the drilling treadmill', [
      { k: 'q0', l: 'Initial rate, million cubic feet a day', min: 5, max: 40, s: 1, v: 20 },
      { k: 'd', l: 'Initial annual decline, %', min: 30, max: 90, s: 1, v: 70 },
      { k: 'b', l: 'Arps b factor', min: .1, max: 1.8, s: .1, v: 1 },
      { k: 'w', l: 'Wells producing today', min: 10, max: 1000, s: 10, v: 100 }], { d: 'Hyperbolic (Arps) decline. Inputs are illustrative of Haynesville-type wells.' });
    u.on(v => { const D = -Math.log(1 - v.d / 100) || .01, q = t => v.q0 / Math.pow(1 + v.b * D * t, 1 / v.b), pts = []; for (let t = 0; t <= 10; t += .25) pts.push([t, q(t)]);
      const y1 = 1 - q(1) / v.q0, eur_ = pts.reduce((s, p) => s + p[1] * .25 * 365 / 1000, 0);
      u.out([[f(y1 * 100, 0) + '%', 'first-year decline'], [f(q(1), 1), 'rate after one year, MMcf/d'], [f(eur_, 1) + ' Bcf', 'ten-year recovery per well'], [f(v.w * y1, 0), 'new wells needed a year to stay flat']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy }], xl: 'years', yl: 'MMcf/d', alt: 'Decline curve' }));
      u.verdict('Shale fields need constant drilling to stand still, so supply responds to price with a lag of six to twelve months.'); });
  };

  W.fracspread = (h) => {
    const u = build(h, 'Frac spread and wet-gas uplift', [
      { k: 'ngl', l: 'NGL barrel price, $ per barrel', min: 10, max: 60, s: .5, v: 28 },
      { k: 'gpm', l: 'NGL yield, gallons per Mcf', min: 0, max: 8, s: .1, v: 4 },
      { k: 'sh', l: 'Shrink: energy removed, Btu per gallon', min: 70000, max: 110000, s: 1000, v: 90000 },
      { k: 'p', l: 'Gas price, $/MMBtu', min: 1, max: 10, s: .01, v: 3.94 }], { d: 'Processing removes liquids (ethane, propane, butanes, natural gasoline) from wet gas. The frac spread compares the value of the liquids with the gas energy they would have provided.' });
    u.on(v => { const liq = v.gpm * v.ngl / 42, lost = v.gpm * v.sh / 1e6 * v.p, up = liq - lost;
      u.out([[usd(liq, 2), 'value of liquids per Mcf'], [usd(lost, 2), 'gas value given up (shrink)'], [usd(up, 2), 'processing uplift per Mcf', up > 0 ? 'up' : 'down'], [usd(v.ngl / 42 / (v.sh / 1e6), 2), 'NGL value per MMBtu of shrink']]);
      u.verdict(up > 0 ? 'Processing pays: liquids are worth more as liquids. This is why producers chase wet gas when NGL prices are high.' : 'Ethane rejection: leaving ethane in the gas stream is better than extracting it.'); });
  };

  W.basislock = (h) => {
    const u = build(h, 'Locking a local price with futures and basis', [
      { k: 'f', l: 'Henry Hub swap price, $', min: 2, max: 6, s: .01, v: 3.04 },
      { k: 'b', l: 'Basis swap fixed, $', min: -4, max: 2, s: .01, v: -1 },
      { k: 'hs', l: 'Henry Hub at settlement, $', min: 1, max: 8, s: .01, v: 2.6 },
      { k: 'bs', l: 'Local basis at settlement, $', min: -8, max: 3, s: .01, v: -1.8 }], { d: 'A local price = Henry Hub + basis. A seller locks both pieces with a Henry Hub swap and a basis swap.' });
    u.on(v => { const phys = v.hs + v.bs, s1 = v.f - v.hs, net = phys + s1 + (v.b - v.bs);
      u.out([[usd(phys, 2), 'local physical sale price'], [usd(s1, 2), 'Henry Hub swap payoff'], [usd(v.b - v.bs, 2), 'basis swap payoff'], [usd(net, 2), 'net realised price', 'up'], [usd(v.f + v.b, 2), 'locked price (HH swap + fixed basis)']]);
      u.verdict(`Whatever Henry Hub and the basis do, the seller receives ${usd(v.f + v.b, 2)}. With only the Henry Hub swap it would receive ${usd(v.f + v.bs, 2)}: the basis is the unhedged hole.`); });
  };

  W.ngcontract = (h) => {
    const u = build(h, 'NG contract calculator', [mSel('m', 'Contract month', '0'),
      { k: 'n', l: 'Contracts', min: 1, max: 100, s: 1, v: 10 },
      { k: 'mv', l: 'Price move, $', min: -1.5, max: 1.5, s: .005, v: -.058 },
      { k: 'im', l: 'Initial margin per contract, $ (check CME)', type: 'num', v: 5000 },
      { k: 'eq', l: 'Account equity, $', type: 'num', v: 100000 }], { ev: true, d: `NYMEX Henry Hub: 10,000 MMBtu, tick $0.001 = $10. Settlements of 14 December (${SRC.cme}). The margin input is a placeholder: CME sets margins and changes them with volatility.` });
    u.on(v => { const p = HH[+v.m], not = v.n * 1e4 * p, pnl = v.n * 1e4 * v.mv, mg = v.n * v.im;
      u.out([[usd(not), 'notional'], [usd(10), 'one tick ($0.001) per contract'], [usd(v.n * 100), 'per one-cent move'], [usd(pnl), 'P&L on the move', pnl < 0 ? 'down' : 'up'], [usd(mg), 'initial margin'], [f(not / (mg || 1), 1) + '×', 'leverage on margin'], [usd(v.eq + pnl), 'equity after the move']]);
      u.verdict(`A one-dollar move on ${v.n} contracts is ${usd(v.n * 1e4)}. Gas can move more than 10% in a day around storage reports and cold snaps.`); });
  };

  W.ttfcontract = (h) => {
    const u = build(h, 'TTF, NBP and JKM lot calculator', [
      { k: 'c', l: 'Contract', type: 'sel', v: 'ttf', o: [['ttf', 'ICE TTF monthly: 1 MW each hour'], ['nbp', 'ICE NBP monthly: 1,000 therms a day'], ['jkm', 'JKM (Platts) swap: 10,000 MMBtu']] },
      { k: 'd', l: 'Days in delivery month', min: 28, max: 31, s: 1, v: 31 },
      { k: 'p', l: 'Price (€/MWh, p/therm or $/MMBtu)', type: 'num', v: 69.90 },
      { k: 'n', l: 'Lots', min: 1, max: 200, s: 1, v: 10 },
      { k: 'fx', l: 'Dollars per euro or pound', min: .9, max: 1.5, s: .001, v: FX }], { ev: true, d: 'Contract sizes from the exchange specifications summarised in the primer. A TTF lot is 1 MW for every hour of the month: 744 MWh in a 31-day month.' });
    u.on(v => { let q, ccy, mmb, val;
      if (v.c === 'ttf') { q = 24 * v.d; mmb = q * MWH; val = q * v.p; ccy = '€'; }
      else if (v.c === 'nbp') { q = 1000 * v.d; mmb = q / 10; val = q * v.p / 100; ccy = '£'; }
      else { q = 1e4; mmb = 1e4; val = q * v.p; ccy = '$'; }
      const usdv = ccy === '$' ? val : val * v.fx;
      u.out([[f(q) + (v.c === 'ttf' ? ' MWh' : v.c === 'nbp' ? ' therms' : ' MMBtu'), 'per lot'], [f(mmb) + ' MMBtu', 'energy per lot'], [ccy + f(val), 'value per lot'], [usd(usdv * v.n), 'value of the position in dollars'], [usd(usdv / mmb, 2), 'price in dollars per MMBtu']]);
      u.verdict(`${v.n} lots hold ${f(mmb * v.n / 1e6, 2)} million MMBtu, about ${f(mmb * v.n / 3.7e6, 2)} LNG cargoes.`); });
  };

  /* ============ LEVEL 2 ============ */
  W.storage_surprise = (h) => {
    const u = build(h, 'Thursday storage surprise and price impact', [
      { k: 'a', l: 'Reported change, Bcf', min: -400, max: 120, s: 1, v: -23 },
      { k: 'c', l: 'Consensus, Bcf', min: -400, max: 120, s: 1, v: -27 },
      { k: 'f', l: 'Five-year average, Bcf', min: -400, max: 120, s: 1, v: -96 },
      { k: 's', l: 'Price sensitivity, cents per Bcf of surprise', min: .2, max: 3, s: .1, v: 1 }], { d: `Default: the report of 10 December (${SRC.eia}). Sensitivity is an illustrative rule of thumb; it rises when storage is tight.` });
    u.on(v => { const sur = v.a - v.c, mv = -sur * v.s / 100, gap = v.a - v.f;
      u.out([[sgn(sur) + ' Bcf', 'surprise against consensus', sur > 0 ? 'down' : 'up'], [sgn(mv * 100, 1) + '¢', 'estimated price reaction'], [sgn(gap) + ' Bcf', 'change in surplus against the five-year average'], [f(169 + gap - (-23 - (-96))) + ' Bcf', 'new surplus (from +169 before this report)']]);
      u.verdict(sur > 0 ? 'Less gas withdrawn than expected (or more injected): bearish.' : sur < 0 ? 'More gas withdrawn than expected: bullish.' : 'In line: the price follows the weather forecast instead.'); });
  };

  W.hdd = (h) => {
    const u = build(h, 'Degree-day demand calculator', [
      { k: 't', l: 'Average temperature, °F (population-weighted)', min: 0, max: 70, s: 1, v: 32 },
      { k: 'n', l: 'Normal temperature for the week, °F', min: 10, max: 60, s: 1, v: 36 },
      { k: 'k', l: 'Demand per HDD, Bcf/d', min: .5, max: 2, s: .05, v: 1.1 },
      { k: 'base', l: 'Weather-insensitive demand, Bcf/d', min: 40, max: 80, s: 1, v: 60 }], { d: 'Heating degree days = 65°F minus the average temperature. Sensitivities are illustrative; desks fit them by region.' });
    u.on(v => { const hd = Math.max(0, 65 - v.t), hn = Math.max(0, 65 - v.n), d = v.base + v.k * hd, dn = v.base + v.k * hn;
      u.out([[f(hd), 'HDD a day'], [f(d, 1) + ' Bcf/d', 'estimated demand'], [sgn(d - dn, 1) + ' Bcf/d', 'against normal'], [sgn((d - dn) * 7, 0) + ' Bcf', 'effect on the weekly storage change']]);
      const pts = []; for (let t = 0; t <= 70; t += 2) pts.push([t, v.base + v.k * Math.max(0, 65 - t)]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy }], dots: [[v.t, d, C().gold]], xl: '°F', yl: 'Bcf/d', alt: 'Demand by temperature' }));
      u.verdict(`Each degree colder than normal over a week changes storage by about ${f(v.k * 7, 1)} Bcf: weather forecasts move the price before the storage report confirms it.`); });
  };

  W.switching = (h) => {
    const u = build(h, 'Coal-to-gas switching price', [
      { k: 'coal', l: 'Coal, $ per tonne (API2, assumed)', min: 60, max: 300, s: 1, v: 110 },
      { k: 'co2', l: 'Carbon, € per tonne (assumed)', min: 0, max: 150, s: 1, v: 80 },
      { k: 'eg', l: 'Gas plant efficiency, %', min: 40, max: 62, s: 1, v: 55 },
      { k: 'ec', l: 'Coal plant efficiency, %', min: 30, max: 46, s: 1, v: 38 },
      { k: 'ttf', l: 'TTF, €/MWh', min: 10, max: 150, s: .1, v: 69.90 },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .001, v: FX }], { d: 'Coal at 6.98 MWh of heat per tonne; emissions 0.34 tCO₂ per MWh of coal heat and 0.202 per MWh of gas heat. Coal and carbon inputs are assumptions.' });
    u.on(v => { const coalH = v.coal / v.fx / 6.98, cc = (coalH + v.co2 * .34) / (v.ec / 100), gc = (v.ttf + v.co2 * .202) / (v.eg / 100), sw = cc * (v.eg / 100) - v.co2 * .202;
      u.out([[eur(cc, 1), 'coal plant cost per MWh of power'], [eur(gc, 1), 'gas plant cost per MWh of power'], [eur(sw, 1), 'TTF at which gas and coal are equal', 'up'], [gc < cc ? 'gas' : 'coal', 'cheaper fuel today']]);
      u.verdict(gc < cc ? 'Gas is cheaper: utilities burn gas first, raising gas demand.' : `Coal is cheaper unless TTF falls below ${eur(sw, 1)}: European gas demand from power falls.`); });
  };

  W.intrinsic = (h) => {
    const u = build(h, 'Storage intrinsic value on the 14 December curve', [mSel('i', 'Inject in', '3'), mSel('j', 'Withdraw in', '12'),
      { k: 'ci', l: 'Injection cost, $', min: 0, max: .3, s: .01, v: .05 }, { k: 'cw', l: 'Withdrawal cost, $', min: 0, max: .3, s: .01, v: .05 },
      { k: 'r', l: 'Financing rate, %', min: 0, max: 10, s: .1, v: 5 }, { k: 'q', l: 'Working gas, Bcf', min: 1, max: 50, s: 1, v: 10 }], { ev: true, d: `Henry Hub settlements of 14 December (${SRC.cme}). Fuel loss of 1% of the injected value is included.` });
    u.on(v => { const i = +v.i, j = +v.j, ok = j > i, sp = HH[j] - HH[i], fin = HH[i] * v.r / 100 * (j - i) / 12, cost = v.ci + v.cw + .01 * HH[i] + fin, net = sp - cost;
      let best = [0, 0, -9]; for (let a = 0; a < HH.length; a++) for (let b = a + 1; b < HH.length; b++) { const nv = HH[b] - HH[a] - (v.ci + v.cw + .01 * HH[a] + HH[a] * v.r / 100 * (b - a) / 12); if (nv > best[2]) best = [a, b, nv]; }
      const mm = v.q * 1.037e6;
      u.out(ok ? [[usd(sp, 3), 'gross spread'], [usd(cost, 3), 'costs incl. fuel and financing'], [usd(net, 3), 'net intrinsic per MMBtu', net > 0 ? 'up' : 'down'], [mn(net * mm), 'value on the working gas'], [HHM[best[0]] + ' → ' + HHM[best[1]], 'best single pair on the curve'], [usd(best[2], 3), 'net of the best pair']] : [['–', 'withdrawal must be after injection']]);
      u.chart(plot({ h: 210, series: [{ pts: HH.map((p, k) => [k, p]), c: C().navy }], dots: ok ? [[i, HH[i], C().teal, 5, 'inject'], [j, HH[j], C().gold, 5, 'withdraw']] : [], xf: x => HHM[Math.round(x)] || '', xt: 6, yl: '$/MMBtu', alt: 'Henry Hub curve' }));
      u.verdict(ok ? `Buy ${HHM[i]} and sell ${HHM[j]} futures now to lock ${usd(net, 3)}; then re-optimise as the curve moves (extrinsic value, M5.2).` : 'Choose a withdrawal month after the injection month.'); });
  };

  W.storageopt = (h) => {
    const u = build(h, 'Storage option: intrinsic plus extrinsic by simulation', [
      { k: 'vol', l: 'Spread volatility, $ a year', min: .1, max: 3, s: .05, v: .8 },
      { k: 'n', l: 'Re-optimisations before injection', min: 1, max: 12, s: 1, v: 6 },
      { k: 'c', l: 'All-in cycle cost, $', min: 0, max: .8, s: .01, v: .22 },
      { k: 'q', l: 'Working gas, Bcf', min: 1, max: 50, s: 1, v: 10 }], { d: 'Simulates the summer-to-winter spread (April 2027 to January 2028 on the 14 December curve) as a random walk and lets the owner re-lock the spread whenever it widens. The gain above intrinsic is extrinsic value. Illustrative.' });
    u.on(v => { const s0 = HH[12] - HH[3], r = rng(7), N = 2000, dt = 1 / 12, out = [];
      for (let k = 0; k < N; k++) { let s = s0, mx = s0; for (let t = 0; t < v.n; t++) { s += v.vol * Math.sqrt(dt) * gauss(r); mx = Math.max(mx, s); } out.push(Math.max(0, mx - v.c)); }
      const intr = Math.max(0, s0 - v.c), tot = avg(out), mm = v.q * 1.037e6;
      const bins = new Array(12).fill(0), lo = 0, hi = Math.max(...out) || 1; out.forEach(x => bins[Math.min(11, Math.floor((x - lo) / (hi - lo) * 12))]++);
      u.out([[usd(intr, 3), 'intrinsic per MMBtu'], [usd(tot - intr, 3), 'extrinsic per MMBtu', 'up'], [usd(tot, 3), 'total'], [mn(tot * mm), 'value on the working gas']]);
      u.chart(plot({ h: 190, series: [], bars: bins.map((b, k) => [lo + (k + .5) * (hi - lo) / 12, b / N * 100, C().teal, 10]), xr: [lo, hi], yr: [0, Math.max(...bins) / N * 110], xl: 'value per MMBtu, $', yl: '% of paths', alt: 'Distribution of storage value' }));
      u.verdict('Extrinsic value grows with volatility and with the number of chances to re-optimise. Fast-cycle salt caverns capture far more of it than slow depleted-field storage.'); });
  };

  W.eudays = (h) => {
    const u = build(h, 'European days of cover', [
      { k: 's', l: 'EU storage, TWh', min: 200, max: 1100, s: 1, v: 651 },
      { k: 'd', l: 'Net draw, TWh a day', min: 1, max: 12, s: .1, v: 5.3 },
      { k: 'days', l: 'Days to 31 March', min: 30, max: 120, s: 1, v: 108 },
      { k: 'lng', l: 'Extra LNG sendout, TWh a day', min: 0, max: 3, s: .1, v: 0 }], { ev: true, d: `Defaults: 651 TWh (57.5% full) and a draw of 5.3 TWh a day on 13 December (${SRC.vs}). Capacity implied about 1,132 TWh.` });
    u.on(v => { const cap = 651 / .575, nd = Math.max(.1, v.d - v.lng), end = v.s - nd * v.days;
      u.out([[f(v.s / nd, 0) + ' days', 'days of cover at this draw'], [f(end, 0) + ' TWh', 'storage on 31 March'], [f(end / cap * 100, 1) + '%', 'fill on 31 March', end / cap < .25 ? 'down' : ''], [f(Math.max(0, cap * .9 - end), 0) + ' TWh', 'injection needed to reach 90% by 1 November']]);
      u.verdict(end < cap * .2 ? 'A thin end-winter cushion: summer injection demand will keep TTF summer contracts high and the summer–winter spread narrow.' : 'Comfortable end-winter storage: summer contracts can fall and the curve can return to contango.'); });
  };

  W.gascurve = (h) => {
    const u = build(h, 'Henry Hub curve and strip calculator', [{ k: 'st', l: 'Strip', type: 'sel', v: 'w', o: [['s', 'Summer 2027 (Apr–Oct)'], ['w', 'Winter 2027–28 (Nov–Mar)'], ['c', 'Calendar 2027'], ['q1', 'First quarter 2027']] }], { ev: true, d: `Settlements of 14 December 2026 (${SRC.cme}). Simple averages, not day-weighted.` });
    u.on(v => { const ix = { s: [3, 4, 5, 6, 7, 8, 9], w: [10, 11, 12, 13, 14], c: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], q1: [0, 1, 2] }[v.st], a = avg(ix.map(i => HH[i]));
      u.out([[usd(a, 3), 'strip average'], [usd(avg([10, 11, 12, 13, 14].map(i => HH[i])) - avg([3, 4, 5, 6, 7, 8, 9].map(i => HH[i])), 3), 'winter 2027–28 over summer 2027'], [usd(HH[0] - HH[2], 3), 'January over March 2027'], [usd(HH[12] - HH[0], 3), 'January 2028 over January 2027']]);
      u.chart(plot({ h: 220, series: [{ pts: HH.map((p, k) => [k, p]), c: C().navy }], bands: [[ix[0] - .4, ix[ix.length - 1] + .4, C().gold, .15]], xf: x => HHM[Math.round(x)] || '', xt: 6, yl: '$/MMBtu', alt: 'Henry Hub curve' }));
      u.verdict('The curve has a saw-tooth: winter months above summer. The winter premium pays for storage; when it is wider than storage costs, storage owners inject.'); });
  };

  W.hjspread = (h) => {
    const u = build(h, 'March–April spread by end-of-March storage', [
      { k: 's', l: 'Expected end-March US storage, Bcf', min: 900, max: 2400, s: 10, v: 1900 },
      { k: 'k', l: 'Stress threshold, Bcf', min: 1000, max: 1800, s: 10, v: 1400 },
      { k: 'n', l: 'Position, spreads (long March, short April)', min: -2000, max: 2000, s: 50, v: 1000 }], { d: `Illustrative relation: the March premium rises sharply as end-winter storage falls below a stress level. On 14 December March–April 2027 was +$0.043 and 2028 +$0.233 (${SRC.cme}). End-March 2026 storage was 1,818 Bcf at its low.` });
    u.on(v => { const fn = s => .05 + 2.5 * Math.max(0, (v.k - s) / 400) ** 2 + .1 * Math.max(0, (v.k + 400 - s) / 400), sp = fn(v.s);
      const pts = []; for (let s = 900; s <= 2400; s += 25) pts.push([s, fn(s)]);
      u.out([[usd(sp, 3), 'model March–April spread'], [mn((sp - .043) * v.n * 1e4), 'P&L against today\u2019s $0.043'], [usd(v.n * 1e4), 'P&L per $1 of spread move']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy }], dots: [[v.s, sp, C().gold]], hlines: [[.043, 'Mar–Apr 2027 today']], xl: 'end-March storage, Bcf', yl: '$', alt: 'Spread by storage' }));
      u.verdict('The widow-maker is a call option on a cold late winter: it pays a lot in a few years and bleeds in the rest.'); });
  };

  W.options_gas = (h) => {
    const u = build(h, 'Gas option pricer with skew', [
      { k: 'F', l: 'Futures, $', min: 1, max: 10, s: .001, v: 3.939 },
      { k: 'K', l: 'Strike, $', min: 1, max: 12, s: .05, v: 4.5 },
      { k: 'v', l: 'At-the-money volatility, %', min: 20, max: 200, s: 1, v: 70 },
      { k: 'sk', l: 'Skew: extra vol per 10% out of the money (calls), points', min: -10, max: 20, s: .5, v: 5 },
      { k: 'T', l: 'Days to expiry', min: 1, max: 365, s: 1, v: 30 }], { d: 'Black-76 with a simple linear skew in moneyness. Gas option skew is usually positive on calls: cold snaps and outages produce spikes. Volatility inputs are illustrative.' });
    u.on(v => { const vol = K => Math.max(5, v.v + v.sk * Math.log(K / v.F) / .1) / 100, t = v.T / 365, bs = (K, c) => { const s = vol(K), d1 = (Math.log(v.F / K) + s * s * t / 2) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return c ? v.F * Ncdf(d1) - K * Ncdf(d2) : K * Ncdf(-d2) - v.F * Ncdf(-d1); };
      const s = vol(v.K), d1 = (Math.log(v.F / v.K) + s * s * t / 2) / (s * Math.sqrt(t));
      u.out([[f(s * 100, 1) + '%', 'volatility at this strike'], [usd(bs(v.K, 1), 3), 'call premium per MMBtu'], [usd(bs(v.K, 0), 3), 'put premium per MMBtu'], [f(Ncdf(d1), 2), 'call delta'], [usd(bs(v.K, 1) * 1e4), 'call premium per contract'], [usd(v.F * npdf(d1) * Math.sqrt(t) / 100 * 1e4, 0), 'vega per contract per vol point']]);
      const pts = []; for (let k = .5; k <= 1.8; k += .05) pts.push([k * 100, vol(v.F * k) * 100]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy }], dots: [[v.K / v.F * 100, s * 100, C().gold]], xl: 'strike, % of futures', yl: 'vol %', alt: 'Volatility smile' }));
      u.verdict('Producers sell calls to buy puts (collars); utilities buy calls. The call skew is the price of winter insurance.'); });
  };

  /* ============ LEVEL 3 ============ */
  W.lngchain = (h) => {
    const u = build(h, 'LNG chain cost stack', [
      { k: 'hh', l: 'Henry Hub, $', min: 1.5, max: 10, s: .01, v: 3.94 },
      { k: 'fee', l: 'Liquefaction fee, $', min: 1.5, max: 4, s: .05, v: 2.5 },
      { k: 'sh', l: 'Shipping incl. boil-off, $', min: .3, max: 5, s: .05, v: .8 },
      { k: 'rg', l: 'Regasification, $', min: .2, max: 1.5, s: .05, v: .5 },
      { k: 'ttf', l: 'TTF, €/MWh', min: 15, max: 150, s: .1, v: 69.90 }], { d: `Typical US Gulf Coast structure: 115% of Henry Hub plus a fixed fee. Costs illustrative; TTF of 14 December (${SRC.see}).` });
    u.on(v => { const g = 1.15 * v.hh, tot = g + v.fee + v.sh + v.rg, ttf = v.ttf * FX / MWH;
      u.out([[usd(g, 2), 'gas (115% of Henry Hub)'], [usd(v.fee, 2), 'liquefaction fee'], [usd(v.sh + v.rg, 2), 'shipping and regas'], [usd(tot, 2), 'delivered cost in Europe'], [usd(ttf, 2), 'TTF in dollars'], [usd(ttf - tot, 2), 'margin per MMBtu', ttf > tot ? 'up' : 'down'], [mn((ttf - tot) * 3.7e6), 'margin per 3.7m MMBtu cargo']]);
      let acc = 0; const parts = [[g, C().navy], [v.fee, C().mid], [v.sh, C().teal], [v.rg, C().blue]];
      u.chart(plot({ h: 200, series: [], bars: parts.map((p, k) => { acc += p[0]; return [k + 1, acc, p[1], 26]; }).concat([[5, ttf, C().gold, 26]]), xr: [.4, 5.6], yr: [0, Math.max(ttf, tot) * 1.1], xt: 5, xf: x => ['', 'Gas', '+ Liquefaction', '+ Shipping', '+ Regas', 'TTF'][Math.round(x)] || '', yl: '$/MMBtu', alt: 'Cost stack' }));
      u.verdict(ttf - tot < v.fee ? 'If the margin fell below the fee, an offtaker could cancel the cargo and pay only the fee: the fee is a sunk cost, the rest is an option.' : 'Wide margin: every flexible US cargo loads, and plants run at full capacity.'); });
  };

  W.slope = (h) => {
    const u = build(h, 'Oil slope, S-curve and Henry Hub formula compared', [
      { k: 'b', l: 'Brent, $ per barrel', min: 30, max: 150, s: .01, v: 84.78 },
      { k: 's', l: 'Slope, %', min: 8, max: 16, s: .1, v: 12 },
      { k: 'k', l: 'Constant, $', min: 0, max: 1.5, s: .05, v: .5 },
      { k: 'hh', l: 'Henry Hub, $', min: 1.5, max: 10, s: .01, v: 3.94 },
      { k: 'fr', l: 'Shipping to Asia, $', min: .5, max: 5, s: .05, v: 2 }], { d: 'S-curve: the slope flattens below $50 and above $100 Brent (illustrative kinks), protecting both buyer and seller in extremes. Brent $84.78 on 14 December (crude desk).' });
    u.on(v => { const sl = v.s / 100, sc = b => b < 50 ? sl * 50 + sl * .5 * (b - 50) + v.k : b > 100 ? sl * 100 + sl * .5 * (b - 100) + v.k : sl * b + v.k;
      const oil = sl * v.b + v.k, us = 1.15 * v.hh + 2.5 + v.fr;
      u.out([[usd(oil, 2), 'oil-indexed price'], [usd(sc(v.b), 2), 'S-curve price'], [usd(us, 2), 'US Henry Hub-linked, delivered Asia'], [usd(oil - us, 2), 'oil-indexed minus US delivered']]);
      const pts = [], pts2 = [], pts3 = []; for (let b = 30; b <= 150; b += 5) { pts.push([b, sl * b + v.k]); pts2.push([b, sc(b)]); pts3.push([b, us]); }
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'straight slope' }, { pts: pts2, c: C().gold, l: 'S-curve', dash: '5 3' }, { pts: pts3, c: C().teal, l: 'US delivered' }], legend: 1, dots: [[v.b, oil, C().bad]], xl: 'Brent $/bbl', yl: '$/MMBtu', alt: 'Slope formulas' }));
      u.verdict(`Brent hedge for this contract: ${f(sl * 1e6)} barrels per million MMBtu.`); });
  };

  W.netback = (h) => {
    const u = build(h, 'Cargo netback: Europe or Asia', [
      { k: 'ttf', l: 'TTF, €/MWh', min: 15, max: 150, s: .1, v: 69.90 },
      { k: 'jkm', l: 'JKM, $', min: 5, max: 60, s: .05, v: 23.5 },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .001, v: FX },
      { k: 'fe', l: 'Voyage costs to Europe, $', min: .2, max: 4, s: .05, v: .8 },
      { k: 'fa', l: 'Voyage costs to Asia, $', min: .5, max: 6, s: .05, v: 2 },
      { k: 'rg', l: 'Regas, $', min: .2, max: 1.5, s: .05, v: .5 }], { d: 'Netback = destination price minus voyage costs and regas. Voyage costs include charter, fuel, boil-off, canal and port charges (illustrative).' });
    u.on(v => { const ne = v.ttf * v.fx / MWH - v.fe - v.rg, na = v.jkm - v.fa - v.rg, fob = 1.15 * 3.939 + 2.5;
      u.out([[usd(ne, 2), 'Europe netback'], [usd(na, 2), 'Asia netback'], [usd(na - ne, 2), 'Asia minus Europe', na > ne ? 'up' : 'down'], [usd(Math.max(ne, na) - fob, 2), 'margin over US FOB cost'], [mn((Math.max(ne, na) - fob) * 3.7e6), 'margin per cargo']]);
      u.verdict(na > ne ? `Send to Asia: ${usd(na - ne, 2)} better, ${mn((na - ne) * 3.7e6)} per cargo. A JKM fall of that size closes the arbitrage.` : `Send to Europe: ${usd(ne - na, 2)} better, ${mn((ne - na) * 3.7e6)} per cargo.`); });
  };

  W.freight_lng = (h) => {
    const u = build(h, 'LNG freight per MMBtu', [
      { k: 'dr', l: 'Charter rate, $ a day', min: 5000, max: 300000, s: 500, v: 11500 },
      { k: 'rt', l: 'Round-trip days', min: 10, max: 90, s: 1, v: 30 },
      { k: 'm3', l: 'Cargo, thousand m³', min: 125, max: 180, s: 1, v: 174 },
      { k: 'bo', l: 'Boil-off, % a day', min: .05, max: .2, s: .01, v: .1 },
      { k: 'fuel', l: 'Gas value of boil-off, $/MMBtu', min: 2, max: 40, s: .5, v: 7 }], { d: `Spark30S Atlantic was $11,500 a day on 1 December, down from $28,250 on 2 November (${SRC.prof}). One m³ of LNG holds about 21.5 MMBtu.` });
    u.on(v => { const mm = v.m3 * 1000 * 21.5, ch = v.dr * v.rt, boil = mm * v.bo / 100 * v.rt / 2 * v.fuel, tot = ch + boil;
      u.out([[f(mm / 1e6, 2) + 'm', 'MMBtu loaded'], [usd(ch / mm, 3), 'charter per MMBtu'], [usd(boil / mm, 3), 'boil-off per MMBtu'], [usd(tot / mm, 3), 'freight per MMBtu'], [mn(tot), 'per voyage']]);
      u.verdict('At low day rates the charter is a small part of the delivered cost; in a tight market (2022, or after Panama restrictions) rates above $200,000 a day can add more than $1 per MMBtu.'); });
  };

  W.swingtop = (h) => {
    const u = build(h, 'Swing contract: daily nominations against spot', [
      { k: 'K', l: 'Contract price, $', min: 2, max: 8, s: .05, v: 3.8 },
      { k: 'mn', l: 'Minimum daily, % of base', min: 0, max: 100, s: 5, v: 80 },
      { k: 'mx', l: 'Maximum daily, % of base', min: 100, max: 200, s: 5, v: 120 },
      { k: 'top', l: 'Take-or-pay, % of annual base', min: 50, max: 100, s: 5, v: 90 },
      { k: 'cold', l: 'Winter severity (spot spikes)', min: 0, max: 3, s: .1, v: 1 }], { d: 'One simulated winter of 150 days of spot prices; the buyer nominates the maximum when spot is above the contract price and the minimum otherwise, then tops up to meet the take-or-pay. Base 10,000 MMBtu a day. Illustrative.' });
    u.on(v => { const r = rng(11), D = 150, base = 1e4, sp = []; let x = 0; for (let d = 0; d < D; d++) { x = .9 * x + .25 * gauss(r); const spike = r() < .03 * v.cold ? 4 * v.cold * r() : 0; sp.push(Math.max(1, 3.6 + .6 * Math.sin(d / D * Math.PI) + x + spike)); }
      let q = sp.map(s => s > v.K ? base * v.mx / 100 : base * v.mn / 100); const need = base * D * v.top / 100 - q.reduce((a, b) => a + b, 0);
      if (need > 0) { const ord = sp.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]); let rem = need; for (const [, i] of ord) { if (rem <= 0) break; const add = Math.min(base * v.mx / 100 - q[i], rem); q[i] += add; rem -= add; } }
      const val = q.reduce((s, qq, i) => s + qq * (sp[i] - v.K), 0), flat = sp.reduce((s, p) => s + base * (p - v.K), 0);
      u.out([[mn(val), 'value of the swing contract against spot'], [mn(flat), 'value of a flat baseload contract'], [mn(val - flat), 'value of flexibility', 'up'], [f(q.reduce((a, b) => a + b, 0) / (base * D) * 100, 0) + '%', 'annual take as % of base']]);
      u.chart(plot({ h: 200, series: [{ pts: sp.map((p, i) => [i, p]), c: C().navy, l: 'spot' }], hlines: [[v.K, 'contract']], bars: q.map((qq, i) => [i, qq > base ? 1.2 : .8, qq > base ? C().gold : C().muted, 1]), legend: 1, xl: 'day of winter', yl: '$', alt: 'Spot and nominations' }));
      u.verdict('Swing is a strip of daily options; the take-or-pay forces the holder to take gas even on low-price days, which reduces its value.'); });
  };

  W.swingopt = (h) => {
    const u = build(h, 'Swing option by simulation', [
      { k: 'n', l: 'Exercise rights (days)', min: 1, max: 90, s: 1, v: 20 },
      { k: 'vol', l: 'Daily price volatility, %', min: 1, max: 15, s: .5, v: 5 },
      { k: 'K', l: 'Strike, $', min: 2, max: 8, s: .05, v: 4 },
      { k: 'S', l: 'Expected price, $', min: 2, max: 8, s: .05, v: 3.94 }], { d: 'Upper-bound estimate with perfect foresight of the best n days in a 90-day window, against the value if exercise is spread evenly. Real valuation uses least-squares Monte Carlo. Illustrative.' });
    u.on(v => { const r = rng(5), P = 600, res = [], even = []; for (let p = 0; p < P; p++) { let x = 0; const path = []; for (let d = 0; d < 90; d++) { x = .85 * x + v.vol / 100 * gauss(r); path.push(v.S * Math.exp(x)); } const pay = path.map(s => Math.max(0, s - v.K)).sort((a, b) => b - a); res.push(pay.slice(0, v.n).reduce((a, b) => a + b, 0)); even.push(path.filter((_, i) => i % Math.max(1, Math.floor(90 / v.n)) === 0).slice(0, v.n).reduce((a, s) => a + Math.max(0, s - v.K), 0)); }
      const a = avg(res), b = avg(even);
      u.out([[usd(a, 2), 'perfect-foresight value per MMBtu of daily volume'], [usd(b, 2), 'value of fixed exercise dates'], [usd((a - b) * .6, 2), 'realistic timing value (about 60% of the gap, rule of thumb)'], [usd(a / v.n, 3), 'per exercised day']]);
      u.verdict('More rights and higher volatility raise the value; each additional right adds less than the one before because the best days are used first.'); });
  };

  W.capacity = (h) => {
    const u = build(h, 'Pipeline capacity as a spread option', [
      { k: 'm', l: 'Expected spread (delivery minus receipt), $', min: -2, max: 5, s: .01, v: .5 },
      { k: 's', l: 'Spread volatility over the period, $', min: .05, max: 5, s: .05, v: .8 },
      { k: 'c', l: 'Variable cost (fuel and commodity charge), $', min: 0, max: .5, s: .01, v: .08 },
      { k: 'q', l: 'Capacity, thousand MMBtu a day', min: 10, max: 1000, s: 10, v: 200 },
      { k: 'd', l: 'Days', min: 30, max: 365, s: 1, v: 365 },
      { k: 'res', l: 'Reservation charge, $ per MMBtu a day', min: 0, max: 1.5, s: .01, v: .35 }], { d: 'Bachelier (normal) spread option: value = E[max(spread − variable cost, 0)]. Firm transport flows only when the spread pays. Illustrative.' });
    u.on(v => { const x = v.m - v.c, z = x / v.s, opt = x * Ncdf(z) + v.s * npdf(z), intr = Math.max(0, x), tot = opt * v.q * 1e3 * v.d, cost = v.res * v.q * 1e3 * v.d;
      u.out([[usd(intr, 3), 'intrinsic per MMBtu'], [usd(opt, 3), 'option value per MMBtu'], [usd(opt - intr, 3), 'extrinsic per MMBtu'], [mn(tot), 'value of the capacity'], [mn(cost), 'reservation cost'], [mn(tot - cost), 'net value', tot > cost ? 'up' : 'down']]);
      u.verdict('Capacity into constrained markets (Algonquin, out of the Permian) is worth most in volatile winters even when the average spread is small.'); });
  };

  /* ============ LEVEL 4 ============ */
  W.cot_gas = (h) => {
    const u = build(h, 'COT positioning and squeeze risk', [
      { k: 'l', l: 'Managed-money long, contracts', type: 'num', v: 161697 },
      { k: 's', l: 'Managed-money short, contracts', type: 'num', v: 419175 },
      { k: 'oi', l: 'Open interest', type: 'num', v: 1563022 },
      { k: 'cv', l: 'Shorts covered in a cold snap, %', min: 0, max: 60, s: 1, v: 20 },
      { k: 'im', l: 'Price impact per 10,000 contracts bought, cents', min: .5, max: 5, s: .1, v: 1.5 }], { ev: true, d: `NYMEX Henry Hub disaggregated COT, 8 December 2026 (${SRC.melt}). Price impact is illustrative.` });
    u.on(v => { const net = v.l - v.s, cov = v.s * v.cv / 100, mv = cov / 1e4 * v.im / 100;
      u.out([[sgn(net), 'net position', net < 0 ? 'down' : 'up'], [f(net / v.oi * 100, 1) + '%', 'net as % of open interest'], [f(cov), 'contracts bought if shorts cover'], [sgn(mv, 2) + ' $', 'estimated price impact', 'up']]);
      u.chart(plot({ h: 180, series: [], bars: [[1, -65547, C().muted, 24], [2, -250649, C().navy, 24], [3, net, C().gold, 24]], xr: [.4, 3.6], xt: 3, xf: x => ['', '22 Sep', '1 Dec', 'This input'][Math.round(x)] || '', yf: y => f(y / 1000) + 'k', alt: 'Managed money net' }));
      u.verdict('A record net short is fuel for a rally if January turns cold; it is not a signal by itself, because funds can stay short in a mild winter.'); });
  };

  W.vwap = (h) => {
    const u = build(h, 'Building a daily index from trades', [
      { k: 'n', l: 'Normal trades in the window', min: 5, max: 60, s: 1, v: 25 },
      { k: 'big', l: 'Large trade volume, thousand MMBtu', min: 0, max: 500, s: 10, v: 0 },
      { k: 'bp', l: 'Large trade price, $', min: 1.5, max: 4, s: .01, v: 2.5 }], { d: 'A price reporting agency computes a volume-weighted average of reported fixed-price trades. A single large trade at an off-market price can move a thin index; that is how index manipulation works (W.2). Illustrative Waha-type market near $2.06.' });
    u.on(v => { const r = rng(3); const tr = []; for (let i = 0; i < v.n; i++) tr.push([2.06 + .05 * gauss(r), 5 + 20 * r()]); const base = tr.reduce((s, t) => s + t[0] * t[1], 0), vol = tr.reduce((s, t) => s + t[1], 0);
      const vw0 = base / vol, vw1 = (base + v.big * v.bp) / (vol + v.big);
      u.out([[usd(vw0, 3), 'index without the large trade'], [usd(vw1, 3), 'index with it'], [sgn((vw1 - vw0) * 100, 1) + '¢', 'index move'], [mn((vw1 - vw0) * 1e6 * 30), 'gain on a 1 million MMBtu a day swap for a month']]);
      u.verdict(Math.abs(vw1 - vw0) > .02 ? 'Small physical trade, large index move, larger swap position: this is the pattern FERC and the CFTC prosecute.' : 'The index is robust to this trade.'); });
  };

  W.feedgas = (h) => {
    const P = [['Sabine Pass', 5.34], ['Plaquemines', 4.15], ['Corpus Christi', 2.74], ['Cameron', 2.31], ['Freeport', 2.01], ['Calcasieu Pass', 1.75], ['Cove Point', .91], ['Golden Pass', .87], ['Elba Island', .37]];
    const u = build(h, 'LNG feedgas by plant', [{ k: 't', l: 'Trip a plant', type: 'sel', v: 'none', o: [['none', 'No outage']].concat(P.map(p => [p[0], p[0] + ' (' + p[1] + ' Bcf/d)'])) }, { k: 'd', l: 'Outage days', min: 1, max: 60, s: 1, v: 7 }], { ev: true, d: `Gas day 15 December 2026 (${SRC.enc}). Record 21.2 Bcf/d on 27 November.` });
    u.on(v => { const tot = P.reduce((s, p) => s + p[1], 0), lost = (P.find(p => p[0] === v.t) || [0, 0])[1];
      u.out([[f(tot, 2) + ' Bcf/d', 'total feedgas'], [f(tot - lost, 2) + ' Bcf/d', 'after the outage'], [f(lost * v.d, 1) + ' Bcf', 'gas kept in the US (adds to storage)'], [f(lost * v.d * 1.037 / 3.7, 1), 'cargoes lost (3.7m MMBtu each)']]);
      u.chart(plot({ h: 210, series: [], bars: P.map((p, i) => [i + 1, p[0] === v.t ? 0 : p[1], p[0] === v.t ? C().bad : C().navy, 14]), xr: [.4, P.length + .6], yr: [0, 6], xt: 9, xf: x => (P[Math.round(x) - 1] || [''])[0].split(' ')[0], yl: 'Bcf/d', alt: 'Feedgas by plant' }));
      u.verdict(lost ? `A ${v.t} trip is bearish Henry Hub (more gas at home) and bullish TTF and JKM (fewer cargoes): the spread widens.` : 'Plants are running near capacity: the US export link is full, so Henry Hub and TTF can diverge.'); });
  };

  W.season_lab = (h) => {
    const u = build(h, 'Seasonality lab', [
      { k: 'amp', l: 'Seasonal amplitude, % of price', min: 0, max: 40, s: 1, v: 18 },
      { k: 'nz', l: 'Monthly noise, %', min: 2, max: 30, s: 1, v: 12 },
      { k: 'yrs', l: 'Years simulated', min: 5, max: 40, s: 1, v: 20 },
      { k: 'b', l: 'Buy in month', type: 'sel', v: '8', o: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => [String(i), m]) },
      { k: 's', l: 'Sell in month', type: 'sel', v: '11', o: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => [String(i), m]) }], { d: 'A synthetic spot series with a winter peak plus noise. Tests the classic "buy late summer, sell early winter" rule. Futures already price most of this seasonality, so spot seasonality is not a futures profit. Illustrative.' });
    u.on(v => { const r = rng(21), res = [], mo = new Array(12).fill(0); let prev = 3;
      for (let y = 0; y < v.yrs; y++) { const sp = []; for (let m = 0; m < 12; m++) { const s = 3 * (1 + v.amp / 100 * Math.cos((m - .5) / 12 * 2 * Math.PI)) * Math.exp(v.nz / 100 * gauss(r)); sp.push(s); mo[m] += (s / prev - 1) / v.yrs; prev = s; } const b = +v.b, s = +v.s; res.push(s > b ? sp[s] / sp[b] - 1 : NaN); }
      const ok = res.filter(isFinite), m = avg(ok), hit = ok.filter(x => x > 0).length / (ok.length || 1);
      u.out(ok.length ? [[f(m * 100, 1) + '%', 'average spot return of the rule'], [f(hit * 100, 0) + '%', 'years it worked'], [f(Math.min(...ok) * 100, 0) + '%', 'worst year']] : [['–', 'sell month must be after buy month']]);
      u.chart(plot({ h: 180, series: [], bars: mo.map((x, i) => [i + 1, x * 100, x > 0 ? C().teal : C().bad, 10]), xr: [.4, 12.6], xt: 12, xf: x => 'JFMAMJJASOND'[Math.round(x) - 1] || '', yl: '% m/m', alt: 'Average monthly change' }));
      u.verdict('In futures, the seasonal is already in the curve: the trade earns only if the winter turns out colder than the curve expected.'); });
  };

  W.carry_gas = (h) => {
    const u = build(h, 'Roll yield on the gas curve', [mSel('a', 'Hold', '0'), mSel('b', 'Roll into', '2')], { ev: true, d: `Roll yield if spot converges along today\u2019s curve: positive when the next contract is cheaper. Settlements of 14 December (${SRC.cme}).` });
    u.on(v => { const a = +v.a, b = +v.b, ok = b > a, ry = ok ? HH[a] / HH[b] - 1 : NaN, ann = ok ? Math.pow(1 + ry, 12 / (b - a)) - 1 : NaN;
      u.out(ok ? [[usd(HH[a] - HH[b], 3), 'spread'], [f(-(HH[b] / HH[a] - 1) * 100, 1) + '%', 'loss on a long if the held contract converges to the later price', HH[b] < HH[a] ? 'down' : 'up'], [f(ry * 100, 1) + '%', 'roll yield over the period (spot at the later price)'], [f(ann * 100, 0) + '%', 'annualised']] : [['–', 'choose a later month to roll into']]);
      u.chart(plot({ h: 190, series: [], bars: HH.slice(0, -1).map((p, i) => [i, (p / HH[i + 1] - 1) * 100, p > HH[i + 1] ? C().teal : C().bad, 6]), xf: x => HHM[Math.round(x)] || '', xt: 6, yl: 'month roll %', alt: 'Roll by month' }));
      u.verdict('Rolling out of winter months (January to March) earns in a falling curve only if you are short; rolling from autumn into winter costs a long holder.'); });
  };

  W.regress_gas = (h) => {
    const u = build(h, 'Storage fair-value regression', [
      { k: 'sur', l: 'Storage surplus against five-year average, Bcf', min: -600, max: 600, s: 1, v: 169 },
      { k: 'b', l: 'Slope: dollars per 100 Bcf of surplus', min: .05, max: .6, s: .01, v: .25 },
      { k: 'a', l: 'Intercept: price at zero surplus, $', min: 2, max: 6, s: .01, v: 4.1 },
      { k: 'px', l: 'Market price, $', min: 1, max: 8, s: .001, v: 3.939 }], { d: `Illustrative cross-sectional fit of front-month price against the storage surplus, with synthetic history. Today: surplus +169 Bcf (${SRC.eia}), January $3.939 (${SRC.cme}).` });
    u.on(v => { const r = rng(9), pts = []; for (let i = 0; i < 80; i++) { const s = -500 + 1000 * r(); pts.push([s, v.a - v.b * s / 100 + .45 * gauss(r)]); }
      const fv = v.a - v.b * v.sur / 100, res = v.px - fv;
      u.out([[usd(fv, 2), 'fair value'], [usd(res, 2), 'market minus fair value', res > 0 ? 'down' : 'up'], [f(res / .45, 1) + ' σ', 'residual in standard deviations']]);
      u.chart(plot({ h: 200, series: [{ pts: [[-500, v.a + 5 * v.b], [500, v.a - 5 * v.b]], c: C().navy }], dots: pts.map(p => [p[0], p[1], C().muted, 2]).concat([[v.sur, v.px, C().gold, 5, 'today']]), xl: 'surplus, Bcf', yl: '$', alt: 'Fair value scatter' }));
      u.verdict(Math.abs(res) < .45 ? 'Within one standard deviation: no strong value signal. The weather risk premium explains the gap.' : res > 0 ? 'Rich to storage: a value signal to be short, unless weather or LNG demand changes the balance.' : 'Cheap to storage: a value signal to be long.'); });
  };

  W.imbalance = (h) => {
    const u = build(h, 'Imbalance cash-out cost', [
      { k: 'nom', l: 'Nominated, thousand MMBtu', min: 10, max: 500, s: 5, v: 100 },
      { k: 'act', l: 'Actual flow, thousand MMBtu', min: 0, max: 600, s: 5, v: 88 },
      { k: 'tol', l: 'Tolerance band, %', min: 0, max: 15, s: .5, v: 5 },
      { k: 'p', l: 'Index price, $', min: 1, max: 30, s: .05, v: 3.94 },
      { k: 'pen', l: 'Penalty multiple outside tolerance', min: 1, max: 3, s: .05, v: 1.5 }], { d: 'Pipelines cash out imbalances: within tolerance at index, outside at a penalty. In a cold snap the index itself can spike. Illustrative.' });
    u.on(v => { const imb = v.act - v.nom, tolq = v.nom * v.tol / 100, out = Math.max(0, Math.abs(imb) - tolq), short = imb < 0, cost = short ? (Math.min(Math.abs(imb), tolq) * v.p + out * v.p * v.pen) * 1e3 : -(Math.min(imb, tolq) * v.p + out * v.p / v.pen) * 1e3;
      u.out([[sgn(imb) + 'k', 'imbalance, MMBtu', imb < 0 ? 'down' : 'up'], [f(out) + 'k', 'outside tolerance'], [short ? mn(cost) : mn(-cost), short ? 'cost to buy the shortfall' : 'proceeds for the excess (at a discount)']]);
      u.verdict(short ? 'Short imbalance: you pay a penalty price. During Uri, imbalances were cashed out at hundreds of dollars.' : 'Long imbalance: excess gas is bought from you below index.'); });
  };

  W.var_gas = (h) => {
    const u = build(h, 'Gas book VaR and stress', [
      { k: 'n', l: 'Position, NG contracts (negative = short)', min: -3000, max: 3000, s: 50, v: 1000 },
      { k: 'p', l: 'Price, $', min: 1, max: 10, s: .001, v: 3.939 },
      { k: 'v', l: 'Annual volatility, %', min: 20, max: 200, s: 1, v: 70 },
      { k: 'h', l: 'Horizon, days', min: 1, max: 10, s: 1, v: 1 },
      { k: 'c', l: 'Confidence', type: 'sel', v: '2.326', o: [['1.645', '95%'], ['2.326', '99%'], ['2.576', '99.5%']] }], { d: 'Parametric VaR assumes normal returns; gas has fat tails, so desks add stresses. Volatility is illustrative.' });
    u.on(v => { const not = v.n * 1e4 * v.p, va = Math.abs(not) * v.v / 100 * Math.sqrt(v.h / 252) * +v.c, st = [['Mild-winter collapse (−30%)', -.3], ['Cold snap (+40%)', .4], ['Uri-type week (+80%)', .8], ['2022-style rally (+150%)', 1.5]];
      u.out([[mn(not), 'notional'], [mn(va), 'value at risk']].concat(st.map(s => [mn(not * s[1]), s[0], not * s[1] < 0 ? 'down' : 'up'])));
      u.verdict(`Stress losses can be ${f(Math.abs(not) * 1.5 / (va || 1), 0)} times VaR: limits should be set on both.`); });
  };

  W.toll_spark = (h) => {
    const u = build(h, 'Spark spread and tolling value', [
      { k: 'pw', l: 'Power price, €/MWh', min: 20, max: 400, s: 1, v: 160 },
      { k: 'g', l: 'Gas, €/MWh', min: 10, max: 200, s: .1, v: 69.90 },
      { k: 'eff', l: 'Efficiency, %', min: 40, max: 62, s: 1, v: 55 },
      { k: 'co2', l: 'Carbon, €/t (assumed)', min: 0, max: 150, s: 1, v: 80 },
      { k: 'hr', l: 'Running hours a year', min: 0, max: 8760, s: 10, v: 4000 },
      { k: 'fee', l: 'Capacity fee, € per kW-year', min: 0, max: 150, s: 1, v: 60 },
      { k: 'mw', l: 'Plant size, MW', min: 100, max: 1500, s: 10, v: 800 }], { d: 'Clean spark = power − gas ÷ efficiency − carbon × 0.37 t per MWh. A toller pays a fixed fee for the right to run. Illustrative except TTF (14 December).' });
    u.on(v => { const css = v.pw - v.g / (v.eff / 100) - v.co2 * .37, mg = Math.max(0, css) * v.mw * v.hr, fee = v.fee * v.mw * 1e3;
      u.out([[eur(css, 1), 'clean spark spread per MWh', css > 0 ? 'up' : 'down'], [eur(v.g / (v.eff / 100), 1), 'fuel cost per MWh'], [eur(mg / 1e6, 1) + 'm', 'annual margin at these hours'], [eur(fee / 1e6, 1) + 'm', 'capacity fee'], [eur((mg - fee) / 1e6, 1) + 'm', 'toller profit', mg > fee ? 'up' : 'down']]);
      u.verdict('A toll is a strip of hourly spark-spread call options. The fee is worth paying only if volatile hours with high spreads are frequent enough.'); });
  };

  /* ============ BANK BOOK ============ */
  W.producer_hedge = (h) => {
    const u = build(h, 'Producer hedge: swap, collar and basis', [
      { k: 'st', l: 'Strategy', type: 'sel', v: 'sb', o: [['un', 'Unhedged'], ['sw', 'Henry Hub swap at $3.04'], ['co', 'Collar: $2.75 put, $3.60 call'], ['sb', 'Swap plus Waha basis swap at −$1.00']] },
      { k: 'hh', l: 'Henry Hub settlement, $', min: 1, max: 8, s: .01, v: 2.6 },
      { k: 'b', l: 'Waha basis at settlement, $', min: -8, max: 1, s: .01, v: -1.5 },
      { k: 'q', l: 'Volume, MMBtu a day', min: 10000, max: 300000, s: 10000, v: 100000 }], { d: 'Trade G1. Swap at the Cal-2027 average of 14 December settlements (about $3.04); collar and basis levels illustrative. Waha was $2.055 on 11 December and −$7.695 on 9 March 2026.' });
    const real = (st, hh, b) => { const phys = hh + b; if (st === 'un') return phys; if (st === 'sw') return phys + 3.04 - hh; if (st === 'co') return phys + Math.max(0, 2.75 - hh) - Math.max(0, hh - 3.6); return phys + 3.04 - hh + (-1 - b); };
    u.on(v => { const p = real(v.st, v.hh, v.b), yr = p * v.q * 365;
      u.out([[usd(p, 2), 'realised price per MMBtu'], [mn(yr), 'annual revenue'], [usd(v.hh + v.b, 2), 'Waha physical price']]);
      const pts = k => { const r = []; for (let x = 1; x <= 8; x += .25) r.push([x, real(k, x, v.b)]); return r; };
      u.chart(plot({ h: 210, series: [{ pts: pts('un'), c: C().muted, l: 'unhedged' }, { pts: pts('sw'), c: C().navy, l: 'swap' }, { pts: pts('co'), c: C().gold, l: 'collar' }, { pts: pts('sb'), c: C().teal, l: 'swap + basis' }], legend: 1, xl: 'Henry Hub, $', yl: 'realised $', alt: 'Hedge payoffs' }));
      u.verdict('Only the swap plus basis swap is flat across both Henry Hub and basis moves. The collar keeps upside to $3.60 but leaves the basis open.'); });
  };

  W.dscr = (h) => {
    const u = build(h, 'LNG project debt service coverage', [
      { k: 'mt', l: 'Contracted volume, mtpa', min: 1, max: 20, s: .5, v: 9.5 },
      { k: 'fee', l: 'Fee, $/MMBtu', min: 1.5, max: 4, s: .05, v: 3 },
      { k: 'ox', l: 'Operating cost, $bn a year', min: .05, max: 1, s: .01, v: .2 },
      { k: 'd', l: 'Debt, $bn', min: 1, max: 25, s: .5, v: 11 },
      { k: 'r', l: 'Interest rate, %', min: 2, max: 12, s: .1, v: 6 },
      { k: 'n', l: 'Amortisation, years', min: 5, max: 25, s: 1, v: 20 },
      { k: 'u', l: 'Share of offtakers paying (stress), %', min: 50, max: 100, s: 1, v: 100 }], { d: 'Trade G7. One million tonnes of LNG ≈ 52 million MMBtu. Fees are paid whether or not cargoes are lifted, unless an offtaker defaults. Illustrative.' });
    u.on(v => { const rev = v.mt * 52e6 * v.fee * v.u / 100 / 1e9, cf = rev - v.ox, r = v.r / 100, ds = v.d * r / (1 - Math.pow(1 + r, -v.n)), dscr = cf / ds;
      u.out([[usd(rev, 2) + 'bn', 'fee revenue'], [usd(cf, 2) + 'bn', 'cash available for debt service'], [usd(ds, 3) + 'bn', 'annual debt service'], [f(dscr, 2) + '×', 'DSCR', dscr >= 1.3 ? 'up' : 'down'], [usd(v.d * cf / ds / 1.3, 1) + 'bn', 'maximum debt at 1.30× DSCR']]);
      u.verdict(dscr >= 1.3 ? 'Bankable: coverage meets a typical 1.30× covenant.' : dscr >= 1 ? 'Thin: lenders would cut the debt or require more contracted volume.' : 'Default risk: cash flow does not cover debt service.'); });
  };

  W.margin = (h) => {
    const u = build(h, 'Margin call stress on a hedge book', [
      { k: 'q', l: 'Short hedge, GWh', min: 100, max: 20000, s: 100, v: 1000 },
      { k: 'p0', l: 'Hedge price, €/MWh', min: 20, max: 150, s: 1, v: 80 },
      { k: 'pk', l: 'Peak price, €/MWh', min: 20, max: 400, s: 1, v: 340 },
      { k: 'im', l: 'Initial margin, % of notional at peak', min: 5, max: 60, s: 1, v: 25 },
      { k: 'cash', l: 'Cash and committed lines, €m', min: 0, max: 5000, s: 10, v: 150 }], { d: `2022 benchmark: TTF settled at €338.07 on 26 August 2022 (${SRC.ttf22}). The hedge offsets fixed-price sales, so the loss on it is matched by future gains on customers, but the cash goes out now.` });
    u.on(v => { const vm = v.q * 1e3 * (v.pk - v.p0) / 1e6, im = v.q * 1e3 * v.pk * v.im / 100 / 1e6, need = vm + im, gap = need - v.cash;
      u.out([[eur(vm, 0) + 'm', 'variation margin paid'], [eur(im, 0) + 'm', 'initial margin at the peak'], [eur(need, 0) + 'm', 'total cash needed'], [eur(gap, 0) + 'm', gap > 0 ? 'liquidity gap' : 'headroom', gap > 0 ? 'down' : 'up']]);
      const pts = []; for (let d = 0; d <= 60; d++) { const p = v.p0 + (v.pk - v.p0) * Math.sin(Math.min(1, d / 45) * Math.PI / 2); pts.push([d, v.q * 1e3 * (p - v.p0) / 1e6 + v.q * 1e3 * p * v.im / 100 / 1e6]); }
      u.chart(plot({ h: 190, series: [{ pts, c: C().bad }], hlines: [[v.cash, 'cash and lines']], xl: 'days', yl: '€m', alt: 'Cash need over time' }));
      u.verdict(gap > 0 ? 'Solvent but illiquid: without new credit lines the utility must close hedges at the worst moment or seek state support, as in 2022.' : 'The liquidity buffer covers this stress.'); });
  };

  W.cargo_pnl = (h) => {
    const u = build(h, 'Cargo P&L from Sabine Pass to Rotterdam', [
      { k: 'hh', l: 'Henry Hub, $', min: 1.5, max: 10, s: .001, v: 3.939 },
      { k: 'fee', l: 'Liquefaction fee, $', min: 1.5, max: 4, s: .05, v: 2.5 },
      { k: 'ttf', l: 'TTF, €/MWh', min: 15, max: 150, s: .1, v: 69.90 },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .001, v: FX },
      { k: 'dr', l: 'Charter, $ a day', min: 5000, max: 300000, s: 500, v: 11500 },
      { k: 'days', l: 'Round-trip days', min: 15, max: 60, s: 1, v: 30 },
      { k: 'oth', l: 'Fuel, port, insurance and regas, $/MMBtu', min: .3, max: 2, s: .05, v: 1.2 }], { d: `Henry Hub January (${SRC.cme}), TTF (${SRC.see}) and Spark30S (${SRC.prof}); other costs illustrative. 3.7 million MMBtu loaded, 0.1% a day boil-off.` });
    u.on(v => { const Q = 3.7e6, buy = (1.15 * v.hh + v.fee) * Q, del = Q * (1 - .001 * v.days / 2), sell = del * v.ttf * v.fx / MWH, ch = v.dr * v.days, oth = v.oth * Q, pnl = sell - buy - ch - oth;
      u.out([[mn(buy), 'purchase at 115% HH + fee'], [mn(ch), 'charter'], [mn(oth), 'other costs'], [f(del / 1e6, 3) + 'm', 'MMBtu delivered after boil-off'], [mn(sell), 'sale at TTF'], [mn(pnl), 'cargo P&L', pnl > 0 ? 'up' : 'down']]);
      u.verdict(`Break-even TTF for this cargo: ${eur((buy + ch + oth) / del * MWH / v.fx, 1)} per MWh.`); });
  };

  /* ============ CRISES ============ */
  W.amaranth = (h) => {
    const u = build(h, 'Amaranth spread position simulator', [
      { k: 'n', l: 'Position, March–April spreads (thousand)', min: 10, max: 150, s: 5, v: 100 },
      { k: 'e', l: 'Entry spread, $', min: .5, max: 3, s: .01, v: 2 },
      { k: 'x', l: 'Exit spread, $', min: 0, max: 3, s: .01, v: .58 },
      { k: 'eq', l: 'Fund equity, $bn', min: 1, max: 12, s: .05, v: 9.25 }], { ev: true, d: `The March–April 2007 spread fell to $1.15 by 15 September 2006 and then to 58 cents (${SRC.nyt}). Amaranth\u2019s fund was about $9.25bn. Position size and entry are illustrative.` });
    u.on(v => { const loss = v.n * 1e3 * 1e4 * (v.e - v.x);
      u.out([[mn(loss), 'loss on the spread'], [f(loss / (v.eq * 1e9) * 100, 0) + '%', 'of fund equity', 'down'], [mn(v.n * 1e3 * 1e4), 'P&L per $1 of spread move'], [mn(v.n * 1e3 * 1e4 * .1), 'loss per 10-cent move']]);
      u.verdict('At this size the fund is the market: when it must sell, nobody is on the other side, and the exit price falls further.'); });
  };

  W.uri = (h) => {
    const u = build(h, 'Uri week: daily-index exposure', [
      { k: 'q', l: 'Daily purchases at daily index, MMBtu', min: 1000, max: 200000, s: 1000, v: 50000 },
      { k: 'n', l: 'Normal price, $', min: 1, max: 6, s: .01, v: 2.91 },
      { k: 'pk', l: 'Storm price, $', min: 10, max: 1200, s: 1, v: 1192 },
      { k: 'd', l: 'Storm days at that price', min: 1, max: 7, s: 1, v: 3 },
      { k: 'st', l: 'Share covered by own storage or fixed-price supply, %', min: 0, max: 100, s: 5, v: 0 }], { ev: true, d: `Oklahoma Gas Transmission averaged $1,192 on 17 February 2021 against $2.91 in early February (${SRC.eiauri}).` });
    u.on(v => { const exp = v.q * (1 - v.st / 100), cost = exp * v.pk * v.d, norm = exp * v.n * v.d;
      u.out([[mn(cost), 'cost of storm-day purchases'], [mn(norm), 'normal cost'], [mn(cost - norm), 'extra cost', 'down'], [f(cost / (norm || 1), 0) + '×', 'multiple of normal']]);
      u.verdict('Monthly swaps do not protect a daily-index buyer: the hedge must be daily calls, storage or firm fixed-price supply.'); });
  };

  /* ============ QIS ============ */
  W.qis_gas = (h) => {
    const u = build(h, 'Seasonal carry and roll decomposition', [
      { k: 'end', l: 'Spot when the held contract expires, $', min: 1.5, max: 6, s: .01, v: 2.47 },
      { k: 'tb', l: 'Collateral yield, % a year (assumed)', min: 0, max: 6, s: .1, v: 4 }], { ev: true, d: `Compares holding January 2027 (front-month rule) and May 2027 (seasonal rule) on the 14 December curve (${SRC.cme}). Collateral yield is an assumption.` });
    u.on(v => { const fm = v.end / HH[0] - 1, se = v.end / HH[4] - 1;
      u.out([[f(fm * 100, 1) + '%', 'front-month (January) excess return', fm < 0 ? 'down' : 'up'], [f(se * 100, 1) + '%', 'seasonal rule (May) excess return', se < 0 ? 'down' : 'up'], [f((se - fm) * 100, 1) + ' pts', 'difference from contract choice'], [f(v.tb / 12 * 2, 2) + '%', 'collateral yield over two months']]);
      u.verdict('Spot return is the same for both rules; the gap is roll and seasonality. In gas, the calendar is the return.'); });
  };

  /* ============ Generic renderers ============ */
  W.dossier = (h, p) => {
    const row = (k, x) => `<p class="small"><b>${esc(k)}.</b> ${md(x)}</p>`;
    h.innerHTML = `<h3><span>Trade file ${esc(p.code)}: ${esc(p.title)}</span><span class="tag il">Illustrative</span></h3>
      ${row('Rationale', p.rationale)}${row('Client', p.client)}
      <div class="tblwrap"><table class="t"><thead><tr><th>Term</th><th>Detail</th></tr></thead><tbody>${(p.terms || []).map(r => `<tr><td>${esc(r[0])}</td><td>${md(r[1])}</td></tr>`).join('')}</tbody></table></div>
      ${row('Cash flows and hedging', p.flows)}${row('Client accounting', p.acct_client)}${row('Bank accounting', p.acct_bank)}${row('Regulation and capital', p.reg)}${row('Risk', p.risk)}${row('What can go wrong', p.wrong)}
      <p class="small muted">Running-book trade: fictional client, realistic size, December 2026 prices where sourced; other terms are assumptions.</p>`;
  };
  W.worked = (h, p) => {
    h.innerHTML = `<h3><span>${esc(p.t || 'Formula and worked example')}</span><span class="tag ${p.ev ? 'ev' : 'il'}">${p.ev ? 'Sourced' : 'Illustrative'}</span></h3>
      ${(p.f || []).map(x => `<p class="small"><b>${esc(x[0])}:</b> <span class="fm">${esc(x[1])}</span><br><span class="muted">${esc(x[2])}</span></p>`).join('')}
      ${(p.w || []).map(x => `<p class="small"><b>${esc(x[0])}</b></p><ol class="pts small">${x[1].map(l => `<li>${md(l)}</li>`).join('')}</ol>`).join('')}`;
  };
  /* ============ PHYSICAL DEEP DIVE ============ */
  W.wellpad = (h) => {
    const u = build(h, 'Pad economics: lateral length, wells and break-even', [
      { k: 'n', l: 'Wells on the pad', min: 1, max: 12, s: 1, v: 6 },
      { k: 'lat', l: 'Lateral length, feet', min: 5000, max: 20000, s: 250, v: 10867 },
      { k: 'cpf', l: 'Drilling and completion cost, $ per lateral foot', min: 600, max: 2000, s: 10, v: 1100 },
      { k: 'eur', l: 'Gas recovered, Bcf per 1,000 lateral feet', min: .3, max: 3, s: .05, v: 1.5 },
      { k: 'hh', l: 'Henry Hub, $/MMBtu', min: 1.5, max: 8, s: .01, v: 3.94 },
      { k: 'diff', l: 'Basis plus gathering and royalty, $/MMBtu', min: 0, max: 3, s: .05, v: 1.2 }],
      { d: 'Default lateral 10,867 feet: the average new Permian horizontal well in 2025 (EIA from Enverus data). Cost per foot and recovery per foot are illustrative round numbers; gas basins (Haynesville, Appalachia) recover more gas per foot than oil-weighted Permian wells.' });
    u.on(v => { const capex = v.n * v.lat * v.cpf, bcf = v.n * v.lat / 1000 * v.eur, mm = bcf * 1.037e6, net = Math.max(v.hh - v.diff, 0), be = capex / mm / .55 + v.diff;
      u.out([[mn(capex), 'capital for the pad'], [f(v.n * v.lat / 5280, 1) + ' miles', 'total horizontal hole'], [f(bcf, 1) + ' Bcf', 'expected ultimate recovery'], [usd(capex / mm, 2), 'capital per MMBtu recovered'],
        [usd(be, 2), 'Henry Hub break-even (55% discount factor)', be < v.hh ? 'up' : 'down'], [mn(mm * net * .55 - capex), 'rough present value at this price']]);
      u.verdict(be < v.hh ? `At $${v.hh.toFixed(2)} the pad clears its break-even of ${usd(be, 2)}: a producer would drill it and hedge the first two years (trade G1).` : `Break-even ${usd(be, 2)} is above the strip: the pad waits, unless the gas is associated with oil and the oil pays for the well.`); });
  };

  W.flaring = (h) => {
    const u = build(h, 'Associated gas: oil wells that make gas whether you want it or not', [
      { k: 'oil', l: 'Oil output, thousand barrels a day', min: 10, max: 1000, s: 5, v: 250 },
      { k: 'gor', l: 'Gas-oil ratio, cubic feet per barrel', min: 500, max: 8000, s: 50, v: 4500 },
      { k: 'take', l: 'Pipeline takeaway available, %', min: 0, max: 100, s: 1, v: 92 },
      { k: 'waha', l: 'Local gas price (Waha), $/MMBtu', min: -8, max: 5, s: .05, v: 1.0 }],
      { d: 'World Bank satellite estimate: 167 bcm flared worldwide in 2025, up from 157 bcm in 2024. Gas-oil ratios and takeaway shares are illustrative; Permian ratios rise as wells age.' });
    u.on(v => { const g = v.oil * 1e3 * v.gor / 1e9, out = g * v.take / 100, fl = g - out;
      u.out([[f(g, 2) + ' Bcf/d', 'associated gas produced'], [f(out, 2) + ' Bcf/d', 'sold into pipes'], [f(fl, 2) + ' Bcf/d', 'flared or shut in', fl > .05 ? 'down' : 'up'],
        [mn(out * 1.037e6 * v.waha * 365), 'annual gas revenue at the local price'], [f(fl * 365 / 35.3, 1) + ' bcm', 'flared or deferred a year']]);
      u.verdict(v.waha < 0 ? `Negative Waha: the producer pays ${usd(-v.waha, 2)} per MMBtu to move gas away, yet keeps pumping because oil at $80 a barrel pays for everything. This is why Waha printed −$7.695 in March 2026 (section M2.2).` : `Gas is a by-product here: ${f(g, 2)} Bcf/d comes out with the oil regardless of the gas price. New Permian pipes, not price, decide how much is sold.`); });
  };

  W.compfuel = (h) => {
    const u = build(h, 'Long-haul pipeline: compressor stations and fuel', [
      { k: 'len', l: 'Pipeline length, miles', min: 100, max: 2000, s: 10, v: 1000 },
      { k: 'sp', l: 'Spacing between compressor stations, miles', min: 40, max: 100, s: 5, v: 70 },
      { k: 'q', l: 'Throughput, Bcf/d', min: .5, max: 4, s: .1, v: 2.0 },
      { k: 'fs', l: 'Fuel burned per station, % of throughput', min: .1, max: .6, s: .01, v: .3 },
      { k: 'hh', l: 'Gas price, $/MMBtu', min: 1.5, max: 10, s: .01, v: 3.94 }],
      { d: 'Spacing of 40 to 100 miles follows the EIA and EPA description of US interstate pipelines. Fuel per station is illustrative; tariffs recover it as a fuel retention percentage on every shipper.' });
    u.on(v => { const n = Math.max(Math.ceil(v.len / v.sp) - 1, 0), fuel = 1 - Math.pow(1 - v.fs / 100, n), d = v.q * (1 - fuel);
      u.out([[f(n), 'compressor stations'], [f(fuel * 100, 2) + '%', 'fuel retained end to end'], [f(d, 3) + ' Bcf/d', 'delivered'], [mn(v.q * fuel * 1.037e6 * v.hh * 365), 'fuel bill a year'], [usd(v.hh * fuel, 3), 'fuel cost per MMBtu delivered']]);
      u.chart(plot({ h: 160, series: [{ pts: Array.from({ length: n + 2 }, (_, i) => [i * v.sp, v.q * Math.pow(1 - v.fs / 100, i)]), c: C().teal }], xr: [0, v.len], yr: [v.q * (1 - fuel) * .98, v.q * 1.005], xl: 'miles', yl: 'Bcf/d' }));
      u.verdict(`Basis between two hubs must cover at least this fuel cost plus the variable tariff; when basis is narrower, shippers leave capacity empty (section M2.2).`); });
  };

  W.linepack = (h) => {
    const u = build(h, 'Linepack: gas stored inside the pipe itself', [
      { k: 'd', l: 'Inside diameter, inches', min: 24, max: 56, s: 1, v: 42 },
      { k: 'len', l: 'Length, miles', min: 50, max: 1500, s: 10, v: 500 },
      { k: 'p1', l: 'Average pressure at low pack, psi', min: 400, max: 1200, s: 10, v: 800 },
      { k: 'p2', l: 'Average pressure at high pack, psi', min: 500, max: 1440, s: 10, v: 1100 }],
      { d: 'Ideal-gas approximation with a compressibility factor of 0.85 and 60°F; illustrative. Operators swing linepack within the day to meet the morning and evening peaks of power stations.' });
    u.on(v => { const area = Math.PI * Math.pow(v.d / 24, 2), vol = area * v.len * 5280, sc = p => vol * (p + 14.7) / 14.73 / .85, pk = (sc(Math.max(v.p2, v.p1)) - sc(v.p1)) / 1e6;
      u.out([[f(vol / 1e6, 1) + 'm ft³', 'pipe volume'], [f(sc(v.p1) / 1e9, 2) + ' Bcf', 'gas held at low pack'], [f(sc(Math.max(v.p1, v.p2)) / 1e9, 2) + ' Bcf', 'gas held at high pack'], [f(pk, 0) + ' MMcf', 'usable linepack swing']]);
      u.verdict(`A swing of ${f(pk, 0)} million cubic feet lets a pipeline absorb a few hours of gas-plant ramping without new supply. When linepack runs out on a cold evening, the pipeline issues an operational flow order and intraday prices jump (section M12.1).`); });
  };

  W.storetype = (h) => {
    const T = { dep: ['Depleted field', 50, 1, 150], aq: ['Aquifer', 50, 1, 150], salt: ['Salt cavern', 30, 6, 10] };
    const u = build(h, 'Storage type: base gas, cycles and value', [
      { k: 't', l: 'Storage type', type: 'sel', v: 'salt', o: Object.keys(T).map(k => [k, T[k][0]]) },
      { k: 'tot', l: 'Total capacity, Bcf', min: 5, max: 200, s: 1, v: 20 },
      { k: 'spr', l: 'Average spread captured per cycle, $/MMBtu', min: .1, max: 2.5, s: .01, v: .60 },
      { k: 'cost', l: 'Capital cost, $ per Mcf of working gas', min: 5, max: 40, s: .5, v: 15 }],
      { d: 'Base gas shares follow EIA: about 30% of salt capacity, about 50% in non-salt reservoirs. EIA cites a typical salt cycle of 10 days to empty and 20 to refill, against about 150 days for depleted fields and aquifers. Cycles per year, spread and capital cost are illustrative.' });
    u.on(v => { const t = T[v.t], wg = v.tot * (1 - t[1] / 100), val = wg * 1.037e6 * v.spr * t[2], cap = wg * 1e6 * v.cost;
      u.out([[f(wg, 1) + ' Bcf', 'working gas'], [f(v.tot * t[1] / 100, 1) + ' Bcf', 'base (cushion) gas, never sold'], [f(wg / t[3], 2) + ' Bcf/d', 'deliverability if emptied in ' + t[3] + ' days'], [f(t[2]), 'turns a year (assumed)'], [mn(val), 'annual spread value'], [f(cap / Math.max(val, 1), 1) + ' years', 'simple payback', cap / val < 8 ? 'up' : 'down']]);
      u.verdict(v.t === 'salt' ? 'Salt caverns cost more per unit of space but turn several times a year: they earn from short spreads, weather spikes and the intrinsic plus extrinsic value of storage (M5.2, M9.2).' : 'A seasonal field earns the summer-to-winter spread once a year. Its value is mostly intrinsic: the curve shape you can lock in today.'); });
  };

  W.chainloss = (h) => {
    const u = build(h, 'Energy cost of the LNG chain: from feedgas to send-out', [
      { k: 'feed', l: 'Feedgas, MMBtu', min: 1e6, max: 5e6, s: 1e4, v: 4e6 },
      { k: 'liq', l: 'Liquefaction fuel, % of feed', min: 7, max: 15, s: .5, v: 10 },
      { k: 'bor', l: 'Boil-off, % a day', min: .05, max: .2, s: .005, v: .1 },
      { k: 'days', l: 'Laden voyage, days', min: 5, max: 40, s: 1, v: 14 },
      { k: 'heel', l: 'Heel kept for the ballast leg, %', min: 0, max: 5, s: .1, v: 2 },
      { k: 'reg', l: 'Regasification fuel, % of cargo', min: 0, max: 3, s: .1, v: 1.5 }],
      { d: 'EIA estimates that 7% to 15% of US feedgas is used in liquefaction. Boil-off of 0.07% to 0.15% a day follows Bureau Veritas on modern carrier designs. Heel and regasification fuel are illustrative.' });
    u.on(v => { const a = v.feed * (1 - v.liq / 100), b = a * Math.pow(1 - v.bor / 100, v.days), c = b * (1 - v.heel / 100), d = c * (1 - v.reg / 100);
      u.out([[f(a / 1e6, 2) + 'm', 'MMBtu loaded'], [f(b / 1e6, 2) + 'm', 'MMBtu arriving'], [f(d / 1e6, 2) + 'm', 'MMBtu sent into the grid'], [f(d / v.feed * 100, 1) + '%', 'of the feed reaches a burner', 'up']]);
      u.chart(plot({ h: 170, series: [], bars: [[1, v.feed / 1e6, C().navy, 26], [2, a / 1e6, C().mid, 26], [3, b / 1e6, C().teal, 26], [4, c / 1e6, C().gold, 26], [5, d / 1e6, C().good, 26]], yr: [0, v.feed / 1e6 * 1.08], yl: 'million MMBtu' }));
      u.verdict(`About ${f(100 - d / v.feed * 100, 0)}% of the energy is used up on the way. That is why a Henry Hub-linked contract charges 115% of Henry Hub, not 100%: the extra 15% pays for the gas burned in liquefaction (M7.2).`); });
  };

  W.boiloff = (h) => {
    const u = build(h, 'Boil-off, speed and what the buyer receives', [
      { k: 'cap', l: 'Cargo capacity, cubic metres', min: 125000, max: 266000, s: 1000, v: 174000 },
      { k: 'fill', l: 'Loaded, % of capacity', min: 90, max: 98.5, s: .5, v: 98 },
      { k: 'bor', l: 'Boil-off rate, % a day', min: .05, max: .2, s: .005, v: .085 },
      { k: 'days', l: 'Laden days', min: 5, max: 40, s: 1, v: 14 },
      { k: 'p', l: 'Delivered price, $/MMBtu', min: 3, max: 40, s: .1, v: 22 }],
      { d: 'One cubic metre of LNG holds about 22.5 MMBtu (about 0.45 tonnes at 52 MMBtu a tonne). Bureau Veritas quotes 0.15% a day for steam-turbine ships and 0.07% to 0.085% for modern two-stroke designs. Q-Max ships hold about 266,000 cubic metres.' });
    u.on(v => { const m3 = v.cap * v.fill / 100, mm = m3 * 22.5, lost = mm * (1 - Math.pow(1 - v.bor / 100, v.days));
      u.out([[f(mm / 1e6, 2) + 'm', 'MMBtu loaded'], [f(m3 * .45 * v.bor / 100, 0) + ' t', 'boil-off a day'], [f(lost / 1e6, 3) + 'm', 'MMBtu boiled off on the voyage'], [mn(lost * v.p), 'value of the boil-off'], [mn((mm - lost) * v.p), 'cargo value delivered']]);
      u.verdict(`On a modern ship most boil-off is burned as fuel in dual-fuel engines, so it is not wasted: it replaces oil bunkers. On an old steam ship at 0.15% the same voyage loses ${f(mm * (1 - Math.pow(.9985, v.days)) / 1e6, 3)} million MMBtu, which is why steam tonnage earns lower charter rates.`); });
  };

  W.regas_slot = (h) => {
    const u = build(h, 'Regasification terminal: slots, send-out and tank days', [
      { k: 'cap', l: 'Send-out capacity, mtpa', min: 2, max: 20, s: .1, v: 9.9 },
      { k: 'tank', l: 'Tank storage, thousand cubic metres', min: 100, max: 1000, s: 10, v: 480 },
      { k: 'cg', l: 'Cargo size, thousand cubic metres', min: 125, max: 266, s: 1, v: 170 },
      { k: 'util', l: 'Utilisation, %', min: 10, max: 100, s: 1, v: 70 }],
      { d: 'Default capacity 9.9 mtpa: Mukran in Germany with two floating units, the largest terminal opened in 2024 (IGU World LNG Report 2025). Tank size and cargo size are illustrative. 1 mtpa ≈ 0.13 Bcf/d.' });
    u.on(v => { const bcfd = v.cap * .13, cargoes = v.cap * 1e6 * v.util / 100 / (v.cg * 1e3 * .45), tdays = v.tank * 1e3 * .45 * 52 / (bcfd * 1.037e6);
      u.out([[f(bcfd, 2) + ' Bcf/d', 'peak send-out'], [f(bcfd * 28.3, 0) + ' million m³/d', 'peak send-out in cubic metres'], [f(cargoes, 0), 'cargoes a year at this utilisation'], [f(365 / Math.max(cargoes, 1), 1) + ' days', 'average gap between cargoes'], [f(tdays, 1) + ' days', 'tank cover at full send-out']]);
      u.verdict(`Terminal capacity is sold as slots (berthing windows plus send-out). With ${f(tdays, 1)} days of tank cover, a delayed cargo forces the terminal to cut send-out within the week: that is when European day-ahead prices react to shipping news.`); });
  };

  W.fsru_econ = (h) => {
    const u = build(h, 'FSRU against an onshore terminal: cost per MMBtu', [
      { k: 'ch', l: 'FSRU charter, $ thousand a day', min: 80, max: 450, s: 5, v: 200 },
      { k: 'op', l: 'Operating cost, $ thousand a day', min: 10, max: 100, s: 1, v: 40 },
      { k: 'cap', l: 'Send-out, mtpa', min: 2, max: 8, s: .1, v: 5 },
      { k: 'util', l: 'Utilisation, %', min: 10, max: 100, s: 1, v: 75 },
      { k: 'on', l: 'Onshore terminal capital, $bn', min: .5, max: 3, s: .05, v: 1.2 }],
      { d: 'All inputs illustrative. IGU counts 49 FSRUs in the 804-ship fleet at the end of 2025; floating terminals held about 20% of world regasification capacity at the end of 2024.' });
    u.on(v => { const mmy = v.cap * 1e6 * 52 * v.util / 100, fs = (v.ch + v.op) * 1e3 * 365 / mmy, onA = v.on * 1e9 * .1 + 25e6, on = onA / mmy;
      u.out([[usd(fs, 2), 'FSRU cost per MMBtu'], [usd(on, 2), 'onshore cost per MMBtu (10% capital charge)'], [f(mmy / 1e6, 0) + 'm', 'MMBtu a year'], [fs < on ? 'FSRU' : 'Onshore', 'cheaper at these inputs', 'up']]);
      u.verdict('An FSRU can be on station in 12 to 24 months against four years or more for an onshore terminal, and it can sail away. That speed is why Germany chartered floating units in 2022 instead of waiting for tanks (crisis X.7).'); });
  };

  W.citygate = (h) => {
    const u = build(h, 'City gate and design day: how much gas a cold morning needs', [
      { k: 'cust', l: 'Residential customers, thousands', min: 50, max: 3000, s: 10, v: 600 },
      { k: 'base', l: 'Base load per customer, therms a day', min: .2, max: 1.5, s: .05, v: .5 },
      { k: 'hs', l: 'Heating use per customer, therms per heating degree day', min: .05, max: .3, s: .01, v: .15 },
      { k: 'hdd', l: 'Heating degree days on the day', min: 0, max: 80, s: 1, v: 60 },
      { k: 'pipe', l: 'Firm pipeline capacity held, MMBtu a day', min: 50000, max: 1500000, s: 5000, v: 500000 }],
      { d: 'Illustrative utility. A heating degree day is 65°F minus the average temperature; a design day is the coldest day the utility plans for. 10 therms = 1 MMBtu.' });
    u.on(v => { const dem = v.cust * 1e3 * (v.base + v.hs * v.hdd) / 10, gap = dem - v.pipe;
      u.out([[f(dem, 0), 'MMBtu demanded on the day'], [f(v.pipe, 0), 'firm pipeline capacity'], [f(Math.max(gap, 0), 0), 'shortfall to cover from storage, peak shaving or the market', gap > 0 ? 'down' : 'up']]);
      u.chart(plot({ h: 160, series: [{ pts: Array.from({ length: 17 }, (_, i) => [i * 5, v.cust * 1e3 * (v.base + v.hs * i * 5) / 10 / 1e3]), c: C().navy }, { pts: [[0, v.pipe / 1e3], [80, v.pipe / 1e3]], c: C().gold }], xr: [0, 80], xl: 'heating degree days', yl: 'thousand MMBtu' }));
      u.verdict(gap > 0 ? `At ${v.hdd} degree days the utility is short ${f(gap, 0)} MMBtu: it calls storage, liquefied gas peak shavers or its asset manager (trade G2). Without them it buys at the day-ahead price, which is how Winter Storm Uri cost utilities billions (X.6).` : 'Firm capacity covers the day; the asset manager can release unused capacity and share the margin with the utility (trade G2).'); });
  };

  /* ---- added for trades T.16 to T.19 ---- */
  const b76 = (F, K, s, T, r, put) => { if (T <= 0 || s <= 0) return Math.max(0, put ? K - F : F - K); const d1 = (Math.log(F / K) + .5 * s * s * T) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T), df = Math.exp(-r * T);
    return put ? df * (K * Ncdf(-d2) - F * Ncdf(-d1)) : df * (F * Ncdf(d1) - K * Ncdf(d2)); };

  W.netbackopt = (h) => {
    const u = build(h, 'Cargo diversion: best-of netback option', [
      { k: 'hh', l: 'Henry Hub, $/MMBtu', min: 1, max: 10, s: .01, v: 2.78 },
      { k: 'ttf', l: 'TTF, $/MMBtu', min: 3, max: 40, s: .01, v: 18.97 },
      { k: 'jkm', l: 'JKM, $/MMBtu', min: 3, max: 40, s: .01, v: 20.56 },
      { k: 'vh', l: 'Henry Hub vol', min: .1, max: 1.2, s: .01, v: .75 },
      { k: 'vg', l: 'TTF and JKM vol', min: .1, max: 1.2, s: .01, v: .47 },
      { k: 'rho', l: 'TTF–JKM correlation', min: 0, max: 1, s: .01, v: .85 },
      { k: 'pan', l: 'Panama available, %', min: 0, max: 100, s: 1, v: 75 },
      { k: 'ch', l: 'Charter rate, $ a day', min: 5000, max: 150000, s: 500, v: 11500 },
      { k: 't', l: 'Months to the lifting decision', min: .5, max: 12, s: .5, v: 3.5 }],
      { ev: true, d: 'Defaults: Henry Hub summer 2027 strip (CME, 14 Dec 2026), TTF Cal-27 converted at $1.0754/€, JKM April 2027 futures (TradingView), 2024 vols (IGU World LNG Report 2025), Spark30S charter $11,500/day, Platts voyage days (27 days round trip to Europe, 53 to Japan via Panama, 79 via the Cape). Correlations, Panama availability, canal toll $0.9m and regas $0.40 illustrative. Trades T.3 and T.17.' });
    u.on(v => { const Q = 3.96e6, r = rng(11), N = 3000, T = v.t / 12, cr = Math.sqrt(1 - v.rho * v.rho), c2 = Math.sqrt(1 - .25 * .25);
      const cost = (e, j) => [v.ch * 27 / Q + .00085 * 12 * e + .4, v.ch * 53 / Q + .00085 * 24 * j + .9e6 / Q + .4, v.ch * 79 / Q + .00085 * 38 * j + .4];
      const c0 = cost(v.ttf, v.jkm), nA0 = v.ttf - c0[0], nP0 = v.jkm - (v.pan / 100 * c0[1] + (1 - v.pan / 100) * c0[2]);
      const intr = Math.max(0, Math.max(nA0, nP0) - 1.15 * v.hh);
      let tot = 0, eu = 0, as = 0, ca = 0;
      for (let k = 0; k < N; k++) { const z1 = gauss(r), z2 = gauss(r), z3 = gauss(r), zh = .25 * z1 + c2 * z3;
        const e = v.ttf * Math.exp(-.5 * v.vg * v.vg * T + v.vg * Math.sqrt(T) * z1), j = v.jkm * Math.exp(-.5 * v.vg * v.vg * T + v.vg * Math.sqrt(T) * (v.rho * z1 + cr * z2)), hh = v.hh * Math.exp(-.5 * v.vh * v.vh * T + v.vh * Math.sqrt(T) * zh);
        const c = cost(e, j), nA = e - c[0], nP = j - (r() < v.pan / 100 ? c[1] : c[2]), best = Math.max(nA, nP), pay = best - 1.15 * hh;
        if (pay <= 0) ca++; else if (nP > nA) as++; else eu++; tot += Math.max(0, pay); }
      tot /= N;
      u.out([[usd(intr, 2), 'intrinsic margin per MMBtu'], [usd(tot - intr, 2), 'time value per MMBtu', 'up'], [usd(tot, 2), 'option value per MMBtu'], [mn(tot * Q), 'value per cargo'], [f(as / N * 100, 0) + '% / ' + f(eu / N * 100, 0) + '% / ' + f(ca / N * 100, 0) + '%', 'Asia / Europe / cancel']]);
      u.chart(plot({ h: 190, series: [], bars: [[1, as / N * 100, C().gold, 30], [2, eu / N * 100, C().teal, 30], [3, ca / N * 100, C().bad, 30]], xr: [.4, 3.6], yr: [0, 105], xt: 3, xf: x => ['', 'Asia', 'Europe', 'Cancel'][Math.round(x)] || '', yl: '% of paths', alt: 'Where the cargo goes' }));
      u.verdict(ca / N > .3 ? 'The hubs are close to the US cost: many cargoes are cancelled and the option behaves like a floor at 115% of Henry Hub. This is convergence.' : Math.min(as, eu) / N > .2 ? 'Both destinations win on many paths: the choice itself has value, and it rises as the TTF–JKM correlation falls.' : 'One destination dominates: the option is mostly intrinsic and hedges like a forward spread over Henry Hub.'); });
  };

  W.threeway = (h) => {
    const u = build(h, 'Producer collars: two-way against three-way', [
      { k: 'F', l: 'Henry Hub Cal-27, $/MMBtu', min: 1.5, max: 6, s: .01, v: 3.04 },
      { k: 's', l: 'Implied vol', min: .2, max: 1.2, s: .01, v: .55 },
      { k: 'k2', l: 'Floor (bought put), $', min: 1.5, max: 5, s: .05, v: 3 },
      { k: 'k1', l: 'Sub-floor (sold put), $', min: .5, max: 4.5, s: .05, v: 2.25 }],
      { d: 'Monthly options January to December 2027, Black-76, SOFR 4.13%. Cal-27 strip from CME settlements of 14 December 2026; vol and strikes illustrative. Chart: grey line unhedged, teal line two-way collar, gold line three-way collar. Trade T.19.' });
    u.on(v => { const Tm = Array.from({ length: 12 }, (_, m) => (m + 1) / 12), k1 = Math.min(v.k1, v.k2 - .05);
      const st = (K, put) => avg(Tm.map(t => b76(v.F, K, v.s, t, .0413, put)));
      const solve = tgt => { let lo = .01, hi = 30; for (let i = 0; i < 70; i++) { const mid = (lo + hi) / 2; if (st(mid, false) > tgt) lo = mid; else hi = mid; } return (lo + hi) / 2; };
      const p2 = st(v.k2, true), p1 = st(k1, true), kw = solve(p2), k3 = solve(p2 - p1);
      const two = P => P + Math.max(v.k2 - P, 0) - Math.max(P - kw, 0), three = P => P + Math.max(v.k2 - P, 0) - Math.max(k1 - P, 0) - Math.max(P - k3, 0);
      const xs = []; for (let P = .5; P <= 8.001; P += .25) xs.push(P);
      u.out([[usd(p2, 3), 'cost of the floor'], [usd(p1, 3), 'premium from the sub-floor'], [usd(kw, 2), 'zero-cost cap, two-way'], [usd(k3, 2), 'zero-cost cap, three-way', 'up'], [usd(v.k2 - k1, 2), 'most the three-way pays below the sub-floor', 'down']]);
      u.chart(plot({ h: 220, series: [{ pts: xs.map(P => [P, P]), c: C().muted }, { pts: xs.map(P => [P, two(P)]), c: C().teal }, { pts: xs.map(P => [P, three(P)]), c: C().gold }], xl: 'Henry Hub average, $', yl: 'realised $/MMBtu', alt: 'Realised price under collars' }));
      u.verdict(`Selling the ${usd(k1, 2)} put raises the cap from ${usd(kw, 2)} to ${usd(k3, 2)}. The price is the hole in the floor: below ${usd(k1, 2)} the producer is exposed again, which is when its reserve-based loan is under most strain.`); });
  };

  W.amaval = (h) => {
    const u = build(h, 'Asset management agreement: value of free capacity in winter', [
      { k: 'sp', l: 'Winter spread, Algonquin over Dominion South, $', min: 0, max: 40, s: .01, v: 14.77 },
      { k: 'sd', l: 'Daily dispersion of the spread (log)', min: .1, max: 1.5, s: .01, v: .9 },
      { k: 'u', l: 'Average utility call, % of capacity', min: 0, max: 100, s: 1, v: 60 },
      { k: 'rho', l: 'Correlation of calls with the spread', min: 0, max: .95, s: .01, v: .8 },
      { k: 'c', l: 'Fuel and variable cost, $', min: 0, max: 1, s: .01, v: .16 },
      { k: 'fee', l: 'Fee paid to the utility, % of value', min: 50, max: 100, s: 1, v: 80 }],
      { d: 'Winter (90 days) on 100,000 MMBtu/d of firm capacity. Default spread: Algonquin December–February basis +$14.16 and Dominion South −$0.61 (Rise Energy Services, September 2026); behaviour inputs illustrative. FERC Order 712-A requires delivery of up to 100% of contract demand on any day in at least five months. Trade T.16.' });
    u.on(v => { const Q = 1e5, r = rng(5), N = 600, cr = Math.sqrt(1 - v.rho * v.rho); let a = 0, b = 0;
      for (let k = 0; k < N; k++) for (let d = 0; d < 90; d++) { const z = gauss(r), x = v.sp * Math.exp(v.sd * z - .5 * v.sd * v.sd), uu = Math.min(1, Math.max(0, v.u / 100 + .25 * (v.rho * z + cr * gauss(r)))), uin = Math.min(1, Math.max(0, v.u / 100 + .25 * gauss(r)));
        a += Q * (1 - uu) * Math.max(x - v.c, 0); b += Q * (1 - uin) * Math.max(x - v.c, 0); }
      a /= N; b /= N; const intr = Q * (1 - v.u / 100) * Math.max(v.sp - v.c, 0) * 90;
      u.out([[mn(intr), 'intrinsic at the average call'], [mn(b), 'with daily optionality, calls independent'], [mn(a), 'with calls tied to cold days', 'up'], [mn(b - a), 'wrong-way cost', 'down'], [mn(a * v.fee / 100), 'AMA fee to the utility']]);
      u.chart(plot({ h: 190, series: [], bars: [[1, intr / 1e6, C().muted, 30], [2, b / 1e6, C().teal, 30], [3, a / 1e6, C().gold, 30], [4, a * v.fee / 1e8, C().navy, 30]], xr: [.4, 4.6], xt: 4, xf: x => ['', 'Intrinsic', 'Independent', 'Correlated', 'Fee'][Math.round(x)] || '', yl: '$m, winter', alt: 'AMA value build-up' }));
      u.verdict('The utility takes the pipe on the coldest days, exactly when the spread is widest. The higher the correlation, the less the free capacity is worth and the lower the fee the bank can afford.'); });
  };

  W.jkmslope = (h) => {
    const u = build(h, 'Oil slope or hub price: the JKM float swap', [
      { k: 'j', l: 'JKM strip average, $/MMBtu', min: 3, max: 40, s: .01, v: 19.41 },
      { k: 'b', l: 'Brent, $/bbl', min: 30, max: 150, s: .01, v: 83.11 },
      { k: 'c', l: 'Constant in the oil formula, $', min: 0, max: 2, s: .05, v: .5 },
      { k: 'ls', l: 'Legacy term slope, %', min: 8, max: 18, s: .1, v: 12 },
      { k: 'q', l: 'Volume, million MMBtu', min: 1, max: 60, s: .1, v: 25.2 }],
      { ev: true, d: 'Defaults: JKM April to October 2027 futures average (TradingView, 12 Dec 2026), Brent front month $83.11 (EnergyReader, 16 Dec 2026). About 51% of LNG trades were hub-linked in 2024 (Energy Risk); about 70% of Japanese term volumes were crude-linked in FY2024 (IEF). Constant and legacy slope illustrative. Chart: teal line legacy slope, gold line equivalent slope, navy line JKM. Trades T.12 and T.18.' });
    u.on(v => { const s = (v.j - v.c) / v.b, oil = v.ls / 100 * v.b + v.c, xs = []; for (let B = 30; B <= 150; B += 5) xs.push(B);
      u.out([[f(s * 100, 2) + '%', 'equivalent slope'], [usd(oil, 2), 'oil-indexed price at the legacy slope'], [usd(v.j - oil, 2), 'hub over oil, per MMBtu', v.j > oil ? 'down' : 'up'], [mn((v.j - oil) * v.q * 1e6), 'on the volume'], [f(s * v.q, 2) + ' million bbl', 'Brent hedge for the swap']]);
      u.chart(plot({ h: 210, series: [{ pts: xs.map(B => [B, v.ls / 100 * B + v.c]), c: C().teal }, { pts: xs.map(B => [B, s * B + v.c]), c: C().gold }, { pts: [[30, v.j], [150, v.j]], c: C().navy }], dots: [[v.b, v.j, C().bad]], xl: 'Brent, $/bbl', yl: '$/MMBtu', alt: 'Oil formula against JKM' }));
      u.verdict(s > v.ls / 100 ? 'Spot LNG is dear against oil-indexed term LNG: buyers value their legacy contracts, and a utility that swaps JKM into a slope locks a high slope.' : 'Spot LNG is cheap against oil indexation: buyers push for hub-linked pricing, which is why the hub-indexed share passed half.'); });
  };


  /* ============ CASEBOOK (Part K) ============ */
  W.k_prepay = (h) => {
    const u = build(h, 'Prepay or loan: reading Enron\u2019s circle', [
      { k: 'c', l: 'Cash received up front, $bn', min: .1, max: 5, s: .05, v: 2.6 },
      { k: 'r', l: 'Fixed amount repaid through the swap, $bn', min: .1, max: 6, s: .01, v: 2.78 },
      { k: 't', l: 'Tenor, months', min: 3, max: 36, s: 1, v: 12 },
      { k: 'd', l: 'Reported debt, $bn', min: 1, max: 30, s: .1, v: 10 },
      { k: 'o', l: 'Reported operating cash flow, $bn', min: .1, max: 10, s: .1, v: 3 }],
      { d: 'Default cash: about $2.6bn lent through seven JPMorgan prepays, December 1997 to September 2001 (SEC Litigation Release 18252). Repayment, tenor and balance-sheet figures illustrative. Case K.1.' });
    u.on(v => { const rate = Math.pow(v.r / v.c, 12 / v.t) - 1, d2 = v.d + v.c, o2 = v.o - v.c;
      u.out([[f(rate * 100, 2) + '%', 'implied annual interest rate'], [usd(v.d, 1) + 'bn', 'debt as reported'], [usd(d2, 1) + 'bn', 'debt with prepays as loans', 'down'], [usd(v.o, 1) + 'bn', 'operating cash flow as reported'], [usd(o2, 1) + 'bn', 'operating cash flow without the prepay', o2 < 0 ? 'down' : '']]);
      u.chart(plot({ h: 180, series: [], bars: [[1, v.d, C().muted, 30], [2, d2, C().bad, 30], [3, v.o, C().muted, 30], [4, o2, C().gold, 30]], xr: [.4, 4.6], xt: 4, xf: x => ['', 'Debt reported', 'Debt true', 'Op. cash reported', 'Op. cash true'][Math.round(x)] || '', yl: '$bn', alt: 'Prepay recast as debt' }));
      u.verdict(`Paying back ${usd(v.r, 2)}bn for ${usd(v.c, 2)}bn after ${v.t} months, whatever gas prices do, is borrowing at ${f(rate * 100, 1)}% a year. Treated as a loan, debt rises by ${f(v.c / v.d * 100, 0)}% and operating cash flow falls by the same ${usd(v.c, 2)}bn.`); });
  };
  W.k_exit = (h) => {
    const u = build(h, 'You are the market: days to exit and the cost of leaving', [
      { k: 'sh', l: 'Your share of open interest, %', min: 1, max: 80, s: 1, v: 40 },
      { k: 'oi', l: 'Open interest in the spread, contracts', min: 10000, max: 300000, s: 1000, v: 100000 },
      { k: 'vol', l: 'Daily volume, contracts', min: 1000, max: 100000, s: 500, v: 20000 },
      { k: 'pr', l: 'Your share of daily volume, %', min: 5, max: 50, s: 1, v: 20 },
      { k: 'sg', l: 'Daily volatility of the spread, $/MMBtu', min: .02, max: 1, s: .01, v: .2 }],
      { d: 'Default share: Amaranth held about 40% of NYMEX open interest in winter 2006\u201307 contracts (US Senate PSI, 2007). Open interest, volume and volatility illustrative. Impact uses the square-root rule, cost per MMBtu = \u03c3 \u00d7 \u221a(Q/V). One contract is 10,000 MMBtu. Case K.2.' });
    u.on(v => { const Q = v.sh / 100 * v.oi, days = Q / (v.pr / 100 * v.vol), imp = v.sg * Math.sqrt(Q / v.vol), cost = Q * 1e4 * imp, risk = 1.65 * v.sg * Math.sqrt(days / 3) * Q * 1e4;
      const xs = []; for (let s_ = 1; s_ <= 80; s_ += 1) xs.push(s_);
      u.out([[f(Q, 0), 'contracts held'], [f(days, 1), 'trading days to exit', days > 10 ? 'down' : ''], [usd(imp, 3), 'price impact per MMBtu'], [mn(cost), 'cost of leaving', 'down'], [mn(risk), 'price risk while leaving (95%)', 'down']]);
      u.chart(plot({ h: 200, series: [{ pts: xs.map(s_ => [s_, s_ / 100 * v.oi * 1e4 * v.sg * Math.sqrt(s_ / 100 * v.oi / v.vol) / 1e6]), c: C().gold }], dots: [[v.sh, cost / 1e6, C().bad]], xl: 'share of open interest, %', yl: 'exit cost, $m', alt: 'Exit cost against position share' }));
      u.verdict(`Exit cost grows with the position to the power 1.5: doubling the share to ${f(v.sh * 2, 0)}% multiplies the cost of leaving by about 2.8. At ${f(days, 0)} days to exit, the market knows you are selling before you finish.`); });
  };
  W.k_marks = (h) => {
    const u = build(h, 'Independent price verification: one broker or several', [
      { k: 'v', l: 'True value of the options book, C$m', min: 50, max: 2000, s: 10, v: 1000 },
      { k: 'b', l: 'Trader\u2019s mark above true value, %', min: 0, max: 100, s: 1, v: 30 },
      { k: 'n', l: 'Number of quote sources', min: 1, max: 6, s: 1, v: 1 },
      { k: 'cf', l: 'Sources that echo the trader\u2019s marks', min: 0, max: 6, s: 1, v: 1 },
      { k: 'tol', l: 'Tolerance before escalation, %', min: 1, max: 20, s: 1, v: 5 }],
      { d: 'Illustrative book. BMO\u2019s natural gas options book was overvalued by about C$680m and Q1 FY2007 net income overstated by 68% (SEC Litigation Release 20811); the check relied on one broker whose quotes came from the trader (CFTC). Independent sources here quote the true value with a small seeded scatter. Case K.3.' });
    u.on(v => { const cf = Math.min(v.cf, v.n), r = rng(11), mark = v.v * (1 + v.b / 100), q = [];
      for (let i = 0; i < v.n; i++) q.push(i < cf ? mark * (1 + (r() - .5) * .01) : v.v * (1 + (r() - .5) * .06));
      const so = q.slice().sort((a, b) => a - b), med = so.length % 2 ? so[(so.length - 1) / 2] : (so[so.length / 2 - 1] + so[so.length / 2]) / 2, gap = (mark / med - 1) * 100, caught = Math.abs(gap) > v.tol;
      u.out([['C$' + f(mark, 0) + 'm', 'trader\u2019s mark'], ['C$' + f(med, 0) + 'm', 'median of the quotes'], [sgn(gap, 1) + '%', 'mark against the median', caught ? 'up' : 'down'], ['C$' + f(mark - v.v, 0) + 'm', 'overvaluation actually in the book', 'down'], [caught ? 'Escalated' : 'Passed', 'result of the check', caught ? 'up' : 'down']]);
      u.chart(plot({ h: 180, series: [], bars: q.map((x, i) => [i + 1, x, i < cf ? C().bad : C().teal, 24]).concat([[v.n + 1, mark, C().gold, 24]]), xr: [.4, v.n + 1.6], xt: v.n + 1, xf: x => Math.round(x) === v.n + 1 ? 'Mark' : 'Q' + Math.round(x), yl: 'C$m', alt: 'Quotes against the mark' }));
      u.verdict(caught ? `With ${v.n - cf} independent source${v.n - cf === 1 ? '' : 's'} the median sits near the true value and the ${f(v.b, 0)}% gap is escalated.` : `The check passes a mark C$${f(mark - v.v, 0)}m too high: ${cf >= v.n / 2 ? 'most quotes come from the trader, so the median agrees with him' : 'the tolerance is wider than the error'}.`); });
  };
  W.k_margin = (h) => {
    const u = build(h, 'The margin spiral: cash needed for a short hedge', [
      { k: 'q', l: 'Short hedge, TWh', min: .1, max: 50, s: .1, v: 1 },
      { k: 'p0', l: 'Price when hedged, \u20ac/MWh', min: 10, max: 150, s: .5, v: 80 },
      { k: 'p1', l: 'Price now, \u20ac/MWh', min: 10, max: 400, s: .1, v: 339.2 },
      { k: 'm0', l: 'Initial margin rate when hedged, %', min: 2, max: 40, s: .5, v: 10 },
      { k: 'm1', l: 'Initial margin rate now, %', min: 2, max: 60, s: .5, v: 25 },
      { k: 'fac', l: 'Committed funding, \u20acm', min: 0, max: 20000, s: 10, v: 300 }],
      { d: 'Default price: TTF front month settled at a record \u20ac339.20/MWh on 26 August 2022 (AleaSoft). Hedge size, entry price and margin rates illustrative. Variation margin = (P now \u2212 P hedged) \u00d7 volume; initial margin = rate \u00d7 price \u00d7 volume. Case K.4.' });
    u.on(v => { const V = v.q * 1e6, vm = (v.p1 - v.p0) * V, im0 = v.m0 / 100 * v.p0 * V, im1 = v.m1 / 100 * v.p1 * V, need = vm + im1 - im0, gap = need - v.fac * 1e6;
      const xs = []; for (let P = 10; P <= 400; P += 10) xs.push(P);
      const mr = P => v.m0 + (v.m1 - v.m0) * Math.min(1, Math.max(0, (P - v.p0) / Math.max(v.p1 - v.p0, 1)));
      u.out([[eur(vm / 1e6, 1) + 'm', 'variation margin'], [eur((im1 - im0) / 1e6, 1) + 'm', 'extra initial margin'], [eur(need / 1e6, 1) + 'm', 'total cash called', 'down'], [eur(gap / 1e6, 1) + 'm', gap > 0 ? 'funding shortfall' : 'funding headroom', gap > 0 ? 'down' : 'up'], [f(need / Math.max(vm, 1), 2) + '\u00d7', 'cash called per euro of price loss']]);
      u.chart(plot({ h: 210, series: [{ pts: xs.map(P => [P, ((P - v.p0) * V + mr(P) / 100 * P * V - im0) / 1e6]), c: C().bad }, { pts: [[10, v.fac], [400, v.fac]], c: C().teal }], dots: [[v.p1, need / 1e6, C().gold]], xl: 'TTF, \u20ac/MWh', yl: 'cash called, \u20acm', alt: 'Margin called against price' }));
      u.verdict(`The physical contract gains as much as the hedge loses, but only at delivery; the clearing house wants ${eur(need / 1e6, 0)}m now. ${gap > 0 ? `Funding falls ${eur(gap / 1e6, 0)}m short: this is where Uniper\u2019s KfW line went from \u20ac2bn to \u20ac18bn.` : 'Funding covers it, at this size.'}`); });
  };
  W.k_index = (h) => {
    const u = build(h, 'Monthly hedge, daily pain: the Uri index gap', [
      { k: 'q', l: 'Daily shortfall bought at spot, MMBtu/d', min: 1000, max: 500000, s: 1000, v: 100000 },
      { k: 'd', l: 'Days at the spike price', min: 1, max: 10, s: 1, v: 3 },
      { k: 'p', l: 'Daily spot price, $/MMBtu', min: 2, max: 1200, s: .01, v: 1192.86 },
      { k: 'hp', l: 'Monthly hedge price, $/MMBtu', min: 1, max: 10, s: .01, v: 3 },
      { k: 'dh', l: 'Share of the shortfall hedged on the daily index, %', min: 0, max: 100, s: 5, v: 0 }],
      { ev: true, d: 'Default spot: Oneok Gas Transmission $1,192.86/MMBtu on 17 February 2021, from $8.60 a week earlier (EIA Natural Gas Weekly Update). Volume, days, hedge price and daily-index share illustrative. Case K.5.' });
    u.on(v => { const gross = v.q * v.d * (v.p - v.hp), net = gross * (1 - v.dh / 100);
      const xs = []; for (let P = 2; P <= 1200; P += 20) xs.push(P);
      u.out([[usd(v.p / 8.6, 0).replace('$', '') + '\u00d7', 'spot against the week before ($8.60)'], [mn(v.q * v.d * v.p), 'cost of the daily gas'], [mn(gross), 'cost above the monthly hedge', 'down'], [mn(net), 'left after daily-index cover', net > 0 ? 'down' : 'up']]);
      u.chart(plot({ h: 200, series: [{ pts: xs.map(P => [P, v.q * v.d * (P - v.hp) * (1 - v.dh / 100) / 1e6]), c: C().bad }], dots: [[v.p, net / 1e6, C().gold]], xl: 'daily spot, $/MMBtu', yl: 'unhedged cost, $m', alt: 'Daily cost against spot price' }));
      u.verdict(`A monthly hedge fixes the bidweek price, not the daily one. ${f(v.d, 0)} days of ${f(v.q, 0)} MMBtu/d at ${usd(v.p, 2)} cost ${mn(net)} above the hedge; Texas spread such costs over years through $3.52bn of customer rate relief bonds.`); });
  };
  W.redflags = (h, p) => {
    const rows = (p && p.rows) || [];
    h.innerHTML = `<h3><span>Red-flag self-check for your desk</span><span class="tag il">Illustrative</span></h3><p class="small muted">Tick each warning sign you can see on your own book. The checklist names the control that catches it and the case where it was missed.</p>
      <div>${rows.map((r, i) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid rgba(18,48,90,.15)"><input type="checkbox" data-rf="${i}" style="margin-top:4px;flex:none"><span style="min-width:0;overflow-wrap:anywhere"><b>${esc(r[0])}</b> ${esc(r[1])}<br><span class="small muted">Control: ${esc(r[2])}. Case ${esc(r[3])}.</span></span></label>`).join('')}</div><div class="verdict" data-v></div>`;
    const run = () => { const on = [...h.querySelectorAll('[data-rf]')].filter(x => x.checked).map(x => rows[+x.dataset.rf]); const v = h.querySelector('[data-v]');
      v.innerHTML = on.length ? `<b>${on.length} of ${rows.length}</b> flags raised. Controls to put in place first: ${on.map(r => esc(r[2].toLowerCase())).join('; ')}.` : 'No flags ticked. Revisit the list after every new product, venue or funding change.'; };
    h.addEventListener('change', run); run();
  };
  W.cbmatch = (h, p) => {
    const cs = (p && p.cases) || [], ord = (p && p.order) || cs.map((_, i) => i);
    h.innerHTML = `<h3><span>Which control would have stopped it</span><span class="tag il">Quiz</span></h3><p class="small muted">Choose the control that would have stopped each case, then check.</p>
      <div>${cs.map((c, i) => `<div style="padding:8px 0;border-bottom:1px solid rgba(18,48,90,.15)"><b>${esc(c[0])}</b> ${esc(c[1])} <span class="small" data-r="${i}"></span><select data-q="${i}" aria-label="Control for ${esc(c[1])}" style="display:block;width:100%;max-width:100%;margin-top:6px"><option value="">Choose a control</option>${ord.map(j => `<option value="${j}">${esc(cs[j][2])}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="filmrow"><button class="btn pri" data-chk>Check</button><button class="btn" data-show>Show answers</button></div><div class="verdict" data-v></div>`;
    const v = h.querySelector('[data-v]');
    h.querySelector('[data-chk]').onclick = () => { let ok = 0; cs.forEach((c, i) => { const s = h.querySelector(`[data-q="${i}"]`), r = h.querySelector(`[data-r="${i}"]`), good = s.value === String(i); ok += good; r.textContent = s.value === '' ? '' : good ? 'Right' : 'Not this one'; });
      v.innerHTML = `<b>${ok} of ${cs.length}</b> matched.` + (ok === cs.length ? ' Each disaster maps to one missing control.' : ' Try again, or show the answers.'); };
    h.querySelector('[data-show]').onclick = () => { cs.forEach((c, i) => { h.querySelector(`[data-q="${i}"]`).value = String(i); h.querySelector(`[data-r="${i}"]`).textContent = 'Answer'; });
      v.innerHTML = cs.map(c => `<b>${esc(c[0])}</b> ${esc(c[2])}.`).join(' '); };
  };

})();
