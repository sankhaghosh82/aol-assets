/* Uranium desk widgets (ur*). Loaded after ../widgets.js and before ../engine.js. Defaults match the primer and the running book U1–U10 as of mid-December 2026; illustrative unless marked "From the primer". */
(function () {
  'use strict';
  const W = window.W || (window.W = {});
  const plot = (o) => window.DeskPlot(o), b76 = (...a) => window.B76(...a);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const pc = (x, d = 1) => f(x, d) + '%';
  const m = (x, d = 1) => usd(x / 1e6, d) + 'm';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), muted: css('--muted') });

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
  const rg = (k, l, min, max, s, v) => ({ k, l, min, max, s, v });
  const sel = (k, l, v, o) => ({ k, l, type: 'sel', v, o });
  const bar = (items, alt, yf) => plot({ h: 210, series: [{ pts: [[0, 0], [items.length + 1, 0]], c: 'transparent' }], bars: items.map((b, i) => [i + 1, b[1], b[2] || C().navy, 16]), xr: [0.3, items.length + 0.7], ys: items.map(b => b[1]).concat([0]), xt: items.length + 1, xf: x => (items[Math.round(x) - 1] || [''])[0], yf: yf, alt });

  /* Fuel-cycle maths */
  const LB = 2.59978;                       // lb U3O8 per kgU
  const V = x => (2 * x - 1) * Math.log(x / (1 - x));
  const enr = (xp, xf, xt) => { const p = xp / 100, fd = xf / 100, t = xt / 100, F = (p - t) / (fd - t), T = F - 1; return { F, T, S: V(p) + T * V(t) - F * V(fd) }; };
  const fuel = (u, cv, sw, fab, xp, xt) => { const e = enr(xp, 0.711, xt), a = e.F * LB * u, b = e.F * cv, c = e.S * sw; return { e, a, b, c, fab, tot: a + b + c + fab }; };
  const asian = (F, K, T, tau, sig, r, cp) => { const ta = Math.min(tau, T), se = sig * Math.sqrt(Math.max(1e-6, (T - 2 * ta / 3) / T)); return Object.assign(b76(F, K, T, se, r, cp), { se }); };

  /* ---------- Prologue: the physical fuel cycle ---------- */
  W.urgrade = (h) => {
    const u = build(h, 'Ore grade and recovery', [rg('t', 'Ore milled, tonnes a year', 50000, 1000000, 5000, 120000), rg('g', 'Grade, % U₃O₈', 0.02, 20, 0.01, 14.5), rg('r', 'Mill recovery, %', 70, 99, 0.5, 98.5)], { ev: true, d: 'Pounds = tonnes × grade × 2,204.6 × recovery. Cigar Lake ore averages about 15–17% U₃O₈; most of the world mines below 0.2%. One tonne at 1% holds 22 lb.' });
    u.on(v => { const lb = v.t * v.g / 100 * 2204.62 * v.r / 100;
      u.out([[f(lb / 1e6, 2) + ' Mlb', 'U₃O₈ a year'], [f(lb / LB / 1000, 0) + ' tU', 'uranium a year'], [f(v.g / 100 * 2204.62 * v.r / 100, 1) + ' lb', 'per tonne of ore'], [f(1e6 / (v.g / 100 * 2204.62 * v.r / 100), 0) + ' t', 'ore moved per million pounds']]);
      u.verdict(v.g > 5 ? 'High grade: a small mine moves little rock for a lot of uranium, so costs per pound are low even underground.' : v.g < 0.1 ? 'Low grade: the mine must move huge tonnages; only bulk open pits or in-situ recovery work at this grade.' : 'Mid grade: cost depends on depth, ground conditions and mill recovery as much as on grade.'); });
  };
  W.urmine = (h) => {
    const u = build(h, 'Mine cost per pound', [rg('t', 'Ore mined, tonnes a year', 50000, 5000000, 5000, 1500000), rg('g', 'Grade, % U₃O₈', 0.02, 20, 0.01, 0.1), rg('r', 'Recovery, %', 70, 99, 0.5, 90), rg('oc', 'Mining and milling cost, $ a tonne of ore', 10, 2000, 5, 60), rg('sc', 'Sustaining capital, $m a year', 0, 200, 1, 25), rg('ry', 'Royalty, % of price', 0, 20, 0.5, 5), rg('p', 'Uranium price, $/lb', 20, 150, 0.05, 89.85)], { d: 'Cash cost per pound = ore cost ÷ pounds recovered; all-in sustaining adds sustaining capital and royalties. Illustrative open-pit defaults.' });
    u.on(v => { const lb = v.t * v.g / 100 * 2204.62 * v.r / 100, cash = v.t * v.oc / lb, aisc = cash + v.sc * 1e6 / lb + v.ry / 100 * v.p, mg = v.p - aisc;
      u.out([[f(lb / 1e6, 2) + ' Mlb', 'output a year'], [usd(cash, 2), 'cash cost per lb'], [usd(aisc, 2), 'all-in sustaining cost per lb'], [usd(mg, 2), 'margin per lb at this price', mg >= 0 ? 'up' : 'down']]);
      u.verdict(mg < 0 ? 'Below cost: this mine would cut output or go on care and maintenance, as many did in 2016–18.' : mg < 15 ? 'Thin margin: the mine runs but would not justify new capital.' : 'Healthy margin: the mine runs at capacity and may expand.'); });
  };
  W.urisr = (h) => {
    const u = build(h, 'In-situ recovery wellfield economics', [rg('q', 'Flow through the plant, litres a second', 100, 2000, 10, 600), rg('c', 'Uranium in solution, mg a litre', 20, 300, 1, 80), rg('acid', 'Acid use, kg per kg U', 20, 150, 1, 70), rg('ap', 'Sulphuric acid, $ a tonne', 50, 400, 5, 180), rg('oth', 'Other cash costs, $/lb', 5, 40, 0.5, 15)], { d: 'Uranium a year = flow × head grade × seconds in a year. In Kazakhstan acid is the biggest variable cost; Kazatomprom reported acid costs up 38.7% in 2026. Illustrative.' });
    u.on(v => { const kgU = v.q * v.c / 1e6 * 3.1536e7 * 0.95, lb = kgU * LB, ac = kgU * v.acid / 1000 * v.ap / lb, cash = ac + v.oth;
      u.out([[f(kgU / 1000, 0) + ' tU', 'uranium a year'], [f(lb / 1e6, 2) + ' Mlb', 'U₃O₈ a year'], [usd(ac, 2), 'acid cost per lb'], [usd(cash, 2), 'cash cost per lb']]);
      u.verdict(v.c < 50 ? 'Head grade is falling: the wellfield is ageing and more acid is needed per pound. New wellfields must be drilled to hold output.' : 'A healthy head grade: in-situ recovery is the cheapest way to produce uranium, which is why Kazakhstan sits at the bottom of the cost curve.'); });
  };
  W.urunits = (h) => {
    const u = build(h, 'Unit converter: lb U₃O₈, kgU and tU', [rg('lb', 'Pounds of U₃O₈', 1000, 100000000, 1000, 1000000)], { ev: true, d: '1 kgU = 2.59978 lb U₃O₈; 1 lb U₃O₈ = 0.3847 kgU; 1 tU = 2,599.78 lb. Prices quote $ per lb U₃O₈; conversion quotes $ per kgU; enrichment quotes $ per SWU.' });
    u.on(v => { const kg = v.lb / LB;
      u.out([[f(kg, 0) + ' kgU', 'kilograms of uranium'], [f(kg / 1000, 1) + ' tU', 'tonnes of uranium'], [f(kg * 1.1792, 0) + ' kg', 'U₃O₈ by weight'], [f(kg * 1.4793, 0) + ' kg', 'as UF₆'], [f(v.lb / 250, 0), 'CME UX contracts (250 lb)'], [f(v.lb / 836, 0), 'drums of about 380 kg']]);
      u.verdict('Always check the unit: a utility contract in tU and a futures hedge in pounds differ by a factor of 2,600.'); });
  };
  W.uruf6 = (h) => {
    const u = build(h, 'Conversion: kgU to UF₆', [rg('kg', 'Uranium to convert, kgU', 10000, 5000000, 1000, 191000), rg('cp', 'Conversion price, $/kgU', 10, 120, 0.5, 64), rg('lt', 'Long-term conversion, $/kgU', 10, 120, 0.5, 51)], { ev: true, d: 'Converters turn U₃O₈ into UF₆. 1 kgU makes 1.479 kg of UF₆. North American spot was $60–64 and long-term $51–53 at end-November 2026 (UxC, TradeTech).' });
    u.on(v => { u.out([[f(v.kg * 1.4793 / 1000, 1) + ' t', 'UF₆ produced'], [m(v.kg * v.cp, 2), 'bill at spot'], [m(v.kg * v.lt, 2), 'bill at long-term'], [usd(v.cp / LB, 2) + '/lb', 'conversion per lb U₃O₈']]);
      u.verdict(v.cp > v.lt ? 'Spot above term: converters are sold out; utilities without contracts pay up. Conversion is the tightest step in the Western fuel cycle.' : 'Term above spot: a normal market where buyers pay for security.'); });
  };
  W.urfeed = (h) => {
    const u = build(h, 'Feed and SWU calculator', [rg('xp', 'Product assay, % U-235', 2, 19.75, 0.05, 4.5), rg('xf', 'Feed assay, %', 0.5, 1, 0.001, 0.711), rg('xt', 'Tails assay, %', 0.1, 0.4, 0.01, 0.22), rg('kg', 'Product, kgU', 1, 100000, 1, 1)], { ev: true, d: 'F/P = (xp − xt) ÷ (xf − xt); SWU = P·V(xp) + T·V(xt) − F·V(xf), with V(x) = (2x − 1)·ln(x ÷ (1 − x)). 4.5% at 0.22% tails: 8.72 kgU of feed and 7.34 SWU per kg.' });
    u.on(v => { const p = v.xp / 100, fd = v.xf / 100, t = v.xt / 100, F = (p - t) / (fd - t), S = V(p) + (F - 1) * V(t) - F * V(fd);
      u.out([[f(F, 2) + ' kgU', 'feed per kg of product'], [f(S, 2) + ' SWU', 'separative work per kg'], [f(F * v.kg, 0) + ' kgU', 'feed for this order'], [f(F * v.kg * LB, 0) + ' lb', 'U₃O₈ for this order'], [f(S * v.kg, 0) + ' SWU', 'SWU for this order']]);
      u.verdict(v.xp > 10 ? 'HALEU: at 19.75% each kilogram needs about 42 kgU of feed and 41 SWU, which is why advanced-reactor fuel is so costly.' : 'Lower tails save feed but use more SWU: the trade-off the next calculator optimises.'); });
  };
  W.urfuelcost = (h) => {
    const u = build(h, 'Fuel cost per kilogram and per MWh', [rg('u', 'Uranium, $/lb', 20, 200, 0.05, 89.75), rg('cv', 'Conversion, $/kgU', 10, 120, 0.5, 64), rg('sw', 'SWU, $', 50, 400, 1, 203), rg('fab', 'Fabrication, $/kg', 200, 800, 10, 300), rg('xp', 'Enrichment, %', 3, 5, 0.05, 4.5), rg('xt', 'Tails, %', 0.15, 0.35, 0.01, 0.22), rg('bu', 'Burn-up, GWd per tonne', 30, 65, 1, 45)], { ev: true, d: 'Cost per kg of 4.5% fuel at November spot: uranium $2,034, conversion $558, SWU $1,489, fabrication $300, total $4,381, about $12.20 per MWh at 45 GWd/t and 33.25% efficiency.' });
    u.on(v => { const x = fuel(v.u, v.cv, v.sw, v.fab, v.xp, v.xt), mwh = v.bu * 24 * 0.3325;
      u.out([[usd(x.a), 'uranium'], [usd(x.b), 'conversion'], [usd(x.c), 'enrichment'], [usd(x.fab), 'fabrication'], [usd(x.tot), 'per kg of fuel'], [usd(x.tot / mwh, 2), 'per MWh of electricity']]);
      u.chart(bar([['Uranium', x.a, C().navy], ['Conversion', x.b, C().teal], ['SWU', x.c, C().gold], ['Fabrication', x.fab, C().mid]], 'Fuel cost stack, $ per kg', z => f(z, 0)));
      u.verdict(`Uranium is ${pc(x.a / x.tot * 100, 0)} of fuel cost and fuel is a few dollars per MWh, so doubling the uranium price raises a reactor's generating cost only modestly. That is why utilities buy for security, not price.`); });
  };
  W.urreactor = (h) => {
    const u = build(h, 'Reactor annual fuel needs', [rg('gw', 'Capacity, GWe', 0.3, 10, 0.1, 1), rg('cf', 'Capacity factor, %', 50, 98, 1, 90), rg('bu', 'Burn-up, GWd per tonne', 30, 65, 1, 45), rg('xp', 'Enrichment, %', 3, 5, 0.05, 4.5), rg('xt', 'Tails, %', 0.15, 0.35, 0.01, 0.22)], { ev: true, d: 'A 1 GWe reactor at 90% makes 7.884 TWh a year. At 359 MWh per kg it needs about 21,961 kg of 4.5% fuel: 191 tU or 0.498 Mlb of U₃O₈ and about 161,000 SWU.' });
    u.on(v => { const mwh = v.gw * 1000 * 8760 * v.cf / 100, kg = mwh / (v.bu * 24 * 0.3325), e = enr(v.xp, 0.711, v.xt);
      u.out([[f(mwh / 1e6, 3) + ' TWh', 'electricity a year'], [f(kg, 0) + ' kg', 'enriched fuel a year'], [f(kg * e.F / 1000, 0) + ' tU', 'natural uranium feed'], [f(kg * e.F * LB / 1e6, 3) + ' Mlb', 'U₃O₈ a year'], [f(kg * e.S, 0) + ' SWU', 'enrichment a year']]);
      u.verdict('A first core needs about three times an annual reload. New reactors therefore add a burst of demand before they make any power.'); });
  };
  W.urback = (h) => {
    const u = build(h, 'Back end: spent fuel and tails', [rg('kg', 'Fuel discharged, kg a year', 5000, 50000, 100, 21961), rg('yrs', 'Years of operation', 1, 80, 1, 40), rg('xp', 'Enrichment, %', 3, 5, 0.05, 4.5), rg('xt', 'Tails, %', 0.15, 0.35, 0.01, 0.22)], { d: 'Every kg of fuel leaves a kg of spent fuel and about 7 kg of depleted tails. Spent fuel is about 95% uranium, 1% plutonium and 4% fission products.' });
    u.on(v => { const e = enr(v.xp, 0.711, v.xt), sf = v.kg * v.yrs / 1000;
      u.out([[f(sf, 0) + ' tHM', 'spent fuel over the life'], [f(sf * 0.95, 0) + ' t', 'uranium in spent fuel'], [f(sf * 0.01, 1) + ' t', 'plutonium'], [f(v.kg * e.T * v.yrs / 1000, 0) + ' t', 'depleted tails left at the enricher']]);
      u.verdict('Tails are a strategic stock: when SWU is cheap and uranium dear, enrichers re-enrich tails, adding secondary supply.'); });
  };

  /* ---------- Level 1 ---------- */
  W.urcycle = (h) => {
    const E = { b: ['Bubble 2003–07', 10.1, 136, 4.5], c: ['Collapse 2007–16', 136, 18, 9.4], r: ['Recovery 2016–24', 18, 100.25, 7.2], f: ['Fall 2024', 100.25, 72.63, 0.9], n: ['Now: 2024 low to Dec 2026', 63.5, 89.85, 1.8] };
    const u = build(h, 'Uranium price cycles', [sel('e', 'Episode', 'b', Object.keys(E).map(k => [k, E[k][0]]))], { ev: true, d: 'Spot from TradeTech and Cameco month-end series: $7.10 in December 2000, $136 in June 2007, $18 in November 2016, $100.25 in January 2024, $89.85 on 11 December 2026.' });
    u.on(v => { const e = E[v.e], r = e[2] / e[1], cagr = (Math.pow(r, 1 / e[3]) - 1) * 100;
      u.out([[usd(e[1], 2) + ' → ' + usd(e[2], 2), 'start and end, $/lb'], [f(r, 2) + '×', 'multiple', r >= 1 ? 'up' : 'down'], [sgn(cagr, 1) + '%', 'a year'], [f(e[3], 1) + ' yrs', 'duration']]);
      u.chart(plot({ h: 200, series: [{ pts: [[2000, 7.1], [2003, 10.1], [2007.45, 136], [2007.8, 75], [2011.1, 73], [2016.9, 18], [2021.7, 50], [2024.05, 100.25], [2024.95, 72.63], [2026.95, 89.85]], c: C().navy, wd: 2.5 }], xr: [2000, 2027], yf: z => '$' + f(z, 0), alt: 'Spot uranium turning points' }));
      u.verdict('Long slumps and short spikes: supply takes a decade to build, so prices stay low until inventories run out, then overshoot.'); });
  };
  W.urtails = (h, p) => {
    const swap = p && p.mode === 'u7';
    const u = build(h, swap ? 'U7 SWU swap: tails flex' : 'Optimal tails assay', [rg('u', 'Uranium, $/lb', 20, 200, 0.05, 89.75), rg('cv', 'Conversion, $/kgU', 10, 120, 0.5, 64), rg('sw', swap ? 'Swap SWU price, $' : 'SWU, $', 50, 400, 1, swap ? 190 : 203), rg('xt', 'Chosen tails, %', 0.15, 0.35, 0.01, swap ? 0.25 : 0.22)].concat(swap ? [rg('q', 'SWU a year under the swap', 50000, 500000, 1000, 200000)] : []), { ev: true, d: swap ? 'U7: 200,000 SWU a year for 2028–30 at $190 fixed ($114m notional). The utility may choose tails of 0.20–0.25%, moving SWU about ±7% and feed the other way.' : 'Lower tails use less uranium but more SWU. The optimum minimises feed cost plus SWU cost per kg of 4.5% product.' });
    u.on(v => { const cost = t => { const e = enr(4.5, 0.711, t); return e.F * (LB * v.u + v.cv) + e.S * v.sw; };
      let best = 0.15, bc = 1e12; const pts = []; for (let t = 0.12; t <= 0.351; t += 0.005) { const c = cost(t); pts.push([t, c]); if (c < bc) { bc = c; best = t; } }
      const e = enr(4.5, 0.711, v.xt), out = [[pc(best, 3), 'optimal tails'], [usd(bc), 'feed plus SWU at the optimum, per kg'], [usd(cost(v.xt)), 'at the chosen tails'], [f(e.F, 2) + ' kgU / ' + f(e.S, 2) + ' SWU', 'feed and SWU per kg at chosen tails']];
      if (swap) { const r = enr(4.5, 0.711, 0.22).S, sc = e.S / r; out.push([f(v.q * sc, 0) + ' SWU', 'SWU called at these tails'], [m(v.q * sc * v.sw * 3), 'notional over 2028–30']); }
      u.out(out);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, wd: 2.5 }], vlines: [[best, 'optimum'], [v.xt, 'chosen', C().gold, 14]], xf: z => f(z, 2) + '%', yf: z => '$' + f(z, 0), alt: 'Cost per kg against tails assay' }));
      u.verdict(best < 0.2 ? 'Uranium is dear relative to SWU: enrichers underfeed (low tails) and become a source of extra supply.' : best > 0.28 ? 'SWU is dear relative to uranium: overfeed (high tails) and buy more uranium.' : 'A balanced ratio: tails near 0.2–0.25%.'); });
  };
  W.ursupply = (h) => {
    const u = build(h, 'Supply by country', [rg('kz', 'Kazakhstan, % of supply', 20, 50, 1, 39), rg('ca', 'Canada, %', 5, 30, 1, 20), rg('na', 'Namibia, %', 3, 20, 1, 13), rg('cut', 'Disruption to one country, % of its output', 0, 100, 5, 10), sel('who', 'Country disrupted', 'kz', [['kz', 'Kazakhstan'], ['ca', 'Canada'], ['na', 'Namibia']]), rg('tot', 'World mine supply, Mlb', 100, 200, 1, 157)], { ev: true, d: 'World Nuclear Association 2025 mine supply shares: Kazakhstan about 39%, Canada 20%, Namibia 13%, all others 28%. World production about 60,213 tU, roughly 157 Mlb.' });
    u.on(v => { const oth = Math.max(0, 100 - v.kz - v.ca - v.na), lost = v.tot * v[v.who] / 100 * v.cut / 100;
      u.out([[pc(oth, 0), 'all others'], [f(lost, 1) + ' Mlb', 'pounds lost a year', lost > 5 ? 'down' : ''], [pc(lost / 50.6 * 100, 0), 'of the 2026 spot volume to November']]);
      u.chart(bar([['Kazakhstan', v.kz, C().navy], ['Canada', v.ca, C().teal], ['Namibia', v.na, C().gold], ['Others', oth, C().mid]], 'Supply shares, %', z => f(z, 0)));
      u.verdict('A small cut in a big supplier is a large share of the spot market. That is why one Kazatomprom guidance change can move spot by 10%.'); });
  };
  W.urdemand = (h) => {
    const u = build(h, 'Demand scenario builder', [rg('gw', 'Operating capacity today, GWe', 350, 450, 1, 420), rg('new', 'New build to 2035, GWe', 0, 300, 5, 120), rg('ret', 'Retirements to 2035, GWe', 0, 100, 5, 30), rg('dc', 'Extra capacity for data centres, GWe', 0, 100, 5, 15), rg('lb', 'Pounds per GWe a year, Mlb', 0.35, 0.55, 0.01, 0.45)], { d: 'Requirements are roughly capacity × pounds per GWe. Capacity of about 420 GWe needs about 180–190 Mlb a year. Scenario values are illustrative.' });
    u.on(v => { const g = v.gw + v.new - v.ret + v.dc, now = v.gw * v.lb, fut = g * v.lb;
      u.out([[f(g, 0) + ' GWe', 'capacity in 2035'], [f(now, 0) + ' Mlb', 'requirements today'], [f(fut, 0) + ' Mlb', 'requirements in 2035', fut > now ? 'up' : 'down'], [sgn((Math.pow(fut / now, 1 / 9) - 1) * 100, 1) + '%', 'growth a year']]);
      u.verdict(fut - now > 40 ? 'Demand growth of this size needs several new Cigar Lakes: the incentive price must rise.' : 'Modest growth: existing mines and restarts can cover it.'); });
  };
  W.urplayers = (h) => {
    const u = build(h, 'Term against spot: who is on each side', [rg('t', 'Term volume, Mlb', 40, 200, 1, 82), rg('s', 'Spot volume, Mlb', 10, 100, 0.5, 50.6), rg('fin', 'Financial buyers share of spot, %', 0, 60, 1, 25)], { ev: true, d: 'Year to November 2026: spot about 50.6 Mlb, term about 82 Mlb to early November (UxC). Spot is where traders, funds and producers buying back meet; term is where utilities buy.' });
    u.on(v => { u.out([[pc(v.s / (v.s + v.t) * 100, 0), 'spot share of all volume'], [f(v.s * v.fin / 100, 1) + ' Mlb', 'bought by funds and trusts'], [f(v.t / 180 * 100, 0) + '%', 'term volume against about 180 Mlb of annual needs', v.t < 140 ? 'down' : 'up']]);
      u.verdict(v.t < 140 ? 'Utilities are contracting below replacement rate: the uncovered gap builds and term prices tend to rise.' : 'Utilities are contracting at or above replacement rate.'); });
  };
  W.urprice = (h) => {
    const u = build(h, 'Price reporter dashboard', [rg('s', 'TradeTech spot, $/lb', 40, 150, 0.05, 89.85), rg('mt', 'TradeTech mid-term, $/lb', 40, 150, 0.5, 93), rg('lt', 'TradeTech long-term, $/lb', 40, 150, 0.5, 99), rg('us', 'UxC spot, $/lb', 40, 150, 0.05, 89.8), rg('ul', 'UxC long-term, $/lb', 40, 150, 0.5, 98)], { ev: true, d: 'TradeTech 11 December 2026: spot $89.85, mid-term $93, long-term $99. UxC end-November: spot $89.80, long-term $98.' });
    u.on(v => { u.out([[usd(v.lt - v.s, 2), 'long-term minus spot', v.lt > v.s ? 'up' : 'down'], [usd(v.mt - v.s, 2), 'mid-term minus spot'], [usd(v.s - v.us, 2), 'TradeTech minus UxC spot'], [usd((v.s + v.us) / 2, 3), 'average spot, the usual contract reference']]);
      u.verdict(v.lt > v.s + 5 ? 'Term above spot: utilities pay for security; producers prefer to sell term and traders can carry inventory.' : 'Spot at or above term: a squeeze or a fund-led rally.'); });
  };
  W.urcontract = (h, p) => {
    const mode = (p && p.mode) || 'mr';
    if (mode === 'be') {
      const u = build(h, 'U3 base-escalated contract at $99', [rg('b', 'Base price, 2026 dollars, $/lb', 60, 140, 0.5, 99), rg('e', 'Escalation, % a year', 0, 6, 0.1, 2.5), rg('fw', 'Forward price growth, % a year', 0, 10, 0.1, 6), rg('q', 'Pounds a year', 100000, 1000000, 10000, 300000)], { ev: true, d: 'U3: 300,000 lb a year for 2029–33 at $99 in 2026 dollars escalated 2.5% a year: $106.61 in 2029 rising to $117.68. UxC forwards imply about 6% carry from $89.85 spot.' });
      u.on(v => { let val = 0; const rows = []; for (let y = 2029; y <= 2033; y++) { const t = y + 0.5 - 2026.96, pr = v.b * Math.pow(1 + v.e / 100, y - 2026), fw = 89.85 * Math.pow(1 + v.fw / 100, t); val += (pr - fw) * v.q / Math.pow(1.04, t); rows.push([y, pr, fw]); }
        u.out([[usd(rows[0][1], 2) + ' → ' + usd(rows[4][1], 2), 'contract price 2029 to 2033'], [usd(rows[0][2], 2) + ' → ' + usd(rows[4][2], 2), 'forward price 2029 to 2033'], [m(val), 'value to the seller against the curve', val >= 0 ? 'up' : 'down']]);
        u.verdict(val < 0 ? 'The forward curve rises faster than the escalator, so the seller gives value away; the buyer has locked a cheap supply.' : 'The escalator beats the curve: the seller is ahead.'); });
      return;
    }
    const u = build(h, mode === 'u2' ? 'U2 market-related contract: price paths' : 'Term contract pricer', [rg('s', 'Spot at delivery, $/lb', 30, 200, 0.5, 89.85), rg('fl', 'Floor, $/lb', 40, 120, 0.5, 84.87), rg('cl', 'Ceiling, $/lb', 80, 200, 0.5, 148.53), rg('d', 'Discount to the index, %', 0, 10, 0.5, 0), rg('b', 'Base-escalated price for comparison, $/lb', 60, 140, 0.5, 106.61)], { ev: true, d: 'Market-related price = spot × (1 − discount), held between the floor and the ceiling. U2 floor $80 and ceiling $140 in 2026 dollars, escalated 3%: $84.87 and $148.53 in 2028.' });
    u.on(v => { const pr = Math.min(v.cl, Math.max(v.fl, v.s * (1 - v.d / 100)));
      u.out([[usd(pr, 2), 'market-related price paid'], [pr === v.fl ? 'floor' : pr === v.cl ? 'ceiling' : 'index', 'what binds', pr === v.fl ? 'up' : pr === v.cl ? 'down' : ''], [usd(v.b, 2), 'base-escalated price'], [usd(pr - v.b, 2), 'market-related minus base-escalated']]);
      const pts = [], fx = []; for (let s = 30; s <= 200; s += 5) { pts.push([s, Math.min(v.cl, Math.max(v.fl, s * (1 - v.d / 100)))]); fx.push([s, v.b]); }
      u.chart(plot({ h: 200, legend: true, series: [{ pts, c: C().navy, wd: 2.5, l: 'Market-related' }, { pts: fx, c: C().gold, dash: '5 4', l: 'Base-escalated' }], xl: 'Spot, $/lb', yf: z => '$' + f(z, 0), alt: 'Contract price against spot' }));
      u.verdict('The floor is a put the seller owns; the ceiling is a call the buyer owns. Price them before agreeing them (see Floors and ceilings as options).'); });
  };
  W.urlocation = (h, p) => {
    const u10 = p && p.mode === 'u10';
    const u = build(h, u10 ? 'U10 location and origin swap' : 'Location and origin value', [rg('q', 'Pounds swapped', 10000, 1000000, 10000, 100000), rg('fee', 'Location fee, $/lb', 0, 3, 0.05, 0.5), rg('or', 'Origin premium for non-Russian material, $/lb', 0, 10, 0.25, 2), rg('tr', 'Cost of physical transport instead, $/lb', 0.5, 6, 0.1, 2.5)], { ev: true, d: 'Material sits at converters (Cameco Port Hope, ConverDyn Metropolis, Orano Malvési). Title moves by book transfer. U10: deliver 100,000 lb at Orano, receive at ConverDyn, $0.50 a lb fee.' });
    u.on(v => { u.out([[usd(v.q * v.fee), 'location fee paid'], [usd(v.q * v.or), 'value of the origin premium'], [usd(v.q * (v.tr - v.fee)), 'saved against shipping', v.tr > v.fee ? 'up' : 'down']]);
      u.verdict('Uranium is fungible only within a facility and an origin class. A swap is cheaper than shipping and keeps obligations clean for a US utility.'); });
  };

  /* ---------- Level 2 ---------- */
  W.urcostcurve = (h) => {
    const u = build(h, 'Cost curve and incentive price', [rg('cap', 'Initial capital, $m', 100, 3000, 10, 600), rg('q', 'Output, Mlb a year', 1, 20, 0.1, 4), rg('n', 'Mine life, years', 5, 30, 1, 12), rg('r', 'Required return, %', 5, 20, 0.5, 10), rg('oc', 'Operating cost, $/lb', 10, 80, 0.5, 40), rg('t', 'Royalties and taxes, % of price', 0, 30, 1, 20)], { ev: true, d: 'Incentive price = operating cost + capital charge per lb. $600m, 4 Mlb a year for 12 years at 10%: capital recovery factor 0.147, $88m a year, $22/lb, so about $62/lb before taxes and about $75/lb with 20% royalties and taxes.' });
    u.on(v => { const r = v.r / 100, crf = r / (1 - Math.pow(1 + r, -v.n)), cc = v.cap * crf / v.q, pre = v.oc + cc, post = pre / (1 - v.t / 100);
      u.out([[f(crf, 3), 'capital recovery factor'], [usd(cc, 2), 'capital charge per lb'], [usd(pre, 2), 'incentive price before taxes'], [usd(post, 2), 'incentive price with royalties and taxes', post > 99 ? 'down' : 'up']]);
      u.verdict(post > 99 ? 'Above the $99 term price: this project is not yet financeable. Term prices must rise or costs fall.' : 'Below the term price: a utility contract at today’s levels could underwrite this mine.'); });
  };
  W.urbalance = (h) => {
    const u = build(h, 'Supply–demand balance', [rg('mine', 'Mine supply, Mlb', 120, 200, 1, 157), rg('sec', 'Secondary supply, Mlb', 0, 40, 1, 15), rg('req', 'Reactor requirements, Mlb', 150, 230, 1, 180), rg('fin', 'Financial buying, Mlb', 0, 40, 1, 5), rg('inv', 'Utility inventory, years of needs', 0.5, 4, 0.1, 2)], { ev: true, d: 'Mines met about 90% (World Nuclear Association) to 96% (Red Book) of 2024 requirements; secondary supply filled about 7–17 Mlb. SPUT and Yellow Cake hold about 106 Mlb.' });
    u.on(v => { const bal = v.mine + v.sec - v.req - v.fin;
      u.out([[sgn(bal, 0) + ' Mlb', 'surplus (+) or deficit (−)', bal >= 0 ? 'up' : 'down'], [pc(v.mine / v.req * 100, 0), 'mine cover of requirements'], [f(v.inv * v.req, 0) + ' Mlb', 'utility inventory']]);
      u.verdict(bal < -10 ? 'A structural deficit: inventories are drawn and the price must rise to the incentive level.' : bal > 10 ? 'A surplus: inventories build and spot sags.' : 'Roughly balanced: contracting behaviour sets the tone.'); });
  };
  W.urcoverage = (h) => {
    const u = build(h, 'Utility coverage and the contracting gap', [rg('y', 'Year', 2026, 2035, 1, 2030), rg('need', 'US needs that year, Mlb', 30, 70, 1, 48), rg('cov', 'Covered, %', 0, 100, 1, 60), rg('rr', 'Replacement rate of term contracting, %', 40, 150, 5, 75)], { ev: true, d: 'Sprott and EIA: US utilities had covered 98% of 2026 needs, about 60% of 2030 and 9% of 2033. Needs are illustrative.' });
    u.on(v => { const gap = v.need * (1 - v.cov / 100);
      u.out([[f(gap, 1) + ' Mlb', `uncovered for ${v.y}`], [pc(100 - v.cov, 0), 'open'], [v.rr < 100 ? 'building' : 'shrinking', 'gap trend', v.rr < 100 ? 'down' : 'up']]);
      u.verdict(v.rr < 100 ? 'Utilities are contracting below replacement: the gap rolls forward and eventually meets a supply shortfall. This is the classic setup for a term price rise.' : 'Contracting at or above replacement: the gap is closing.'); });
  };
  W.urkaz = (h) => {
    const u = build(h, 'Kazakhstan acid and tax sensitivity', [rg('q', 'Production, tU (100% basis)', 20000, 32000, 100, 28250), rg('ac', 'Acid cost change, %', -20, 80, 1, 38.7), rg('aisc', 'All-in sustaining cost, $/lb before the acid change', 25, 60, 0.5, 33), rg('ash', 'Acid share of cost, %', 5, 40, 1, 20), rg('met', 'Mineral extraction tax, %', 6, 20, 0.5, 9), rg('p', 'Realised price, $/lb', 40, 120, 0.01, 67.88)], { ev: true, d: 'Kazatomprom 2026: guidance 27,500–29,000 tU, all-in sustaining cost $39.00–40.50/lb, acid cost up 38.7%, realised price $67.88 in the first half. The tax rises with price from 2025.' });
    u.on(v => { const c = v.aisc * (1 + v.ash / 100 * v.ac / 100) + v.met / 100 * v.p, mg = v.p - c;
      u.out([[f(v.q * LB / 1e6, 1) + ' Mlb', 'output'], [usd(c, 2), 'cost per lb with acid and tax'], [usd(mg, 2), 'margin', mg > 0 ? 'up' : 'down'], [m(mg * v.q * LB), 'margin on the whole output']]);
      u.verdict('Acid shortages and the price-linked tax push Kazakh costs up, so even the cheapest supplier needs higher prices to grow.'); });
  };
  W.urwaiver = (h) => {
    const u = build(h, 'Russian LEU ban and waiver tracker', [rg('cap', 'Waiver cap for the year, kg of LEU', 0, 600000, 1000, 464183), rg('sh', 'Russian share of US SWU purchases, %', 0, 40, 1, 26), rg('us', 'US SWU needs, million SWU', 10, 20, 0.1, 15), rg('sw', 'Western SWU price, $', 100, 400, 1, 203)], { ev: true, d: 'The Prohibiting Russian Uranium Imports Act took effect on 11 August 2024; waivers capped at 464,183 kg for 2026 and end on 1 January 2028. Russia supplied 26% of US SWU purchases in 2025, about $1bn.' });
    u.on(v => { const gap = v.us * v.sh / 100;
      u.out([[f(gap, 2) + 'm SWU', 'Russian SWU to replace'], [m(gap * 1e6 * v.sw, 0), 'cost at Western prices'], [v.cap > 0 ? 'open' : 'closed', 'waiver route', v.cap > 0 ? 'up' : 'down']]);
      u.verdict('When waivers end, US utilities must replace Russian SWU with Urenco, Orano or new US capacity: that is why SWU spot rose above $200.'); });
  };
  W.urgeo = (h) => {
    const u = build(h, 'Geopolitical supply shock', [rg('lost', 'Supply lost, Mlb a year', 0, 30, 0.5, 5), rg('yrs', 'Duration, years', 0.5, 5, 0.5, 2), rg('inv', 'Free inventory available, Mlb', 0, 100, 1, 30), rg('el', 'Price elasticity: % move per 1% of supply lost', 1, 10, 0.5, 4)], { d: 'A simple rule of thumb: spot moves several percent for each 1% of world supply lost, less if inventories can fill the gap. Niger’s SOMAÏR (960 tU in 2024) was nationalised in June 2025.' });
    u.on(v => { const net = Math.max(0, v.lost * v.yrs - v.inv), sh = net / v.yrs / 157 * 100, mv = sh * v.el;
      u.out([[f(net, 1) + ' Mlb', 'shortfall after inventory'], [pc(sh, 1), 'of world supply a year'], [sgn(mv, 0) + '%', 'indicative spot move', mv > 0 ? 'up' : '']]);
      u.verdict(net === 0 ? 'Inventories absorb the shock: spot may twitch, but term prices barely move.' : 'Inventories cannot fill the gap: spot must rise to ration demand or pull out secondary supply.'); });
  };
  W.urpolicy = (h) => {
    const u = build(h, 'US policy and origin premium', [rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('t', 'Tariff on imported uranium, %', 0, 50, 1, 0), rg('sh', 'Share of US supply imported, %', 50, 100, 1, 95), rg('res', 'Reserve purchases, Mlb', 0, 20, 0.5, 0)], { d: 'Section 232 reviews, the strategic uranium reserve and executive orders to quadruple US nuclear capacity by 2050 all change the value of US or allied origin. Illustrative.' });
    u.on(v => { const pr = v.s * (1 + v.t / 100 * v.sh / 100);
      u.out([[usd(pr, 2), 'effective US price'], [usd(pr - v.s, 2), 'origin premium', pr > v.s ? 'up' : ''], [f(v.res, 1) + ' Mlb', 'reserve demand']]);
      u.verdict(v.t > 0 ? 'A tariff splits the market: US-origin and allied material trades above the world price.' : 'No tariff: origin matters only through sanctions and utility policy.'); });
  };
  W.urchina = (h) => {
    const u = build(h, 'China demand and imports', [rg('op', 'Operating capacity, GWe', 50, 200, 1, 60), rg('uc', 'Under construction, GWe', 0, 80, 1, 45), rg('lb', 'Pounds per GWe a year, Mlb', 0.35, 0.55, 0.01, 0.45), rg('imp', 'Imports, $bn', 0, 10, 0.1, 3.5), rg('p', 'Average import price, $/lb', 40, 120, 1, 75)], { ev: true, d: 'China has 39 reactors (45 GWe) under construction. Natural uranium imports were $3.5bn in 2025 (Kazakhstan $2.35bn, Namibia $1.08bn; World Bank WITS).' });
    u.on(v => { const now = v.op * v.lb, fut = (v.op + v.uc) * v.lb, ib = v.imp * 1e3 / v.p;
      u.out([[f(now, 0) + ' Mlb', 'needs today'], [f(fut, 0) + ' Mlb', 'needs once current builds run', 'up'], [f(ib, 0) + ' Mlb', 'imports implied by value'], [f(ib - now, 0) + ' Mlb', 'stockpiling (imports minus needs)', ib > now ? 'up' : '']]);
      u.verdict('China imports more than it burns and is building inventory: it is the swing buyer of Kazakh and Namibian pounds.'); });
  };

  /* ---------- Level 3 ---------- */
  W.urterm = (h) => {
    const u = build(h, 'Term–spot spread and carry', [rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('lt', 'Term price for delivery in three years, $/lb', 40, 160, 0.5, 99), rg('r', 'Funding, % a year', 2, 9, 0.1, 5.5), rg('st', 'Storage and insurance, $/lb a year', 0, 1, 0.05, 0.25), rg('y', 'Years to delivery', 1, 5, 0.5, 3)], { ev: true, d: 'Cash-and-carry: buy spot, store and sell term. Spot $89.85 and term $99, funding and storage at 5.5–6% a year: carry to three years is about $107, so there is no arbitrage today.' });
    u.on(v => { const c = v.s * Math.pow(1 + v.r / 100, v.y) + v.st * v.y, pr = v.lt - c;
      u.out([[usd(v.lt - v.s, 2), 'term minus spot'], [usd(c, 2), 'cost to carry to delivery'], [usd(pr, 2), 'cash-and-carry profit per lb', pr > 0 ? 'up' : 'down']]);
      u.verdict(pr > 0 ? 'Carry profit: traders buy spot and sell term, lifting spot. This is what pulled SPUT and traders into the market in 2021.' : 'No free carry: term premium reflects escalation risk and security, not a free lunch.'); });
  };
  W.urcurve = (h) => {
    const u = build(h, 'Forward curve and carry', [rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.8), rg('c', 'Implied carry, % a year', -5, 15, 0.1, 6.3), rg('f3', 'Quoted three-year forward, $/lb', 60, 160, 0.5, 108), rg('f5', 'Quoted five-year forward, $/lb', 60, 180, 0.5, 118)], { ev: true, d: 'UxC end-November: spot $89.80, three-year forward $108, five-year $118, an implied carry of about 6% a year.' });
    u.on(v => { const pts = [], q = [[0, v.s], [3, v.f3], [5, v.f5]]; for (let t = 0; t <= 5; t += 0.25) pts.push([t, v.s * Math.pow(1 + v.c / 100, t)]);
      const i3 = (Math.pow(v.f3 / v.s, 1 / 3) - 1) * 100, i5 = (Math.pow(v.f5 / v.s, 1 / 5) - 1) * 100;
      u.out([[pc(i3, 1), 'carry implied by the three-year'], [pc(i5, 1), 'carry implied by the five-year'], [usd(v.s * Math.pow(1 + v.c / 100, 3), 2), 'three-year at your carry']]);
      u.chart(plot({ h: 200, legend: true, series: [{ pts, c: C().navy, wd: 2.5, l: 'Your carry' }], dots: q.map(z => [z[0], z[1], C().gold, 5]), xl: 'Years forward', yf: z => '$' + f(z, 0), alt: 'Forward curve' }));
      u.verdict(i3 > 5 ? 'Contango steeper than funding: the market prices future scarcity, not just carry.' : 'Contango near funding cost: a simple carry curve.'); });
  };
  W.urcollar = (h, p) => {
    const u1 = p && p.mode === 'u1';
    if (u1) {
      const u = build(h, 'U1 producer collar on 2027 averages', [rg('F', 'Calendar 2027 UX strip, $/lb', 60, 140, 0.5, 93), rg('kp', 'Put strike, $/lb', 50, 100, 0.5, 80), rg('kc', 'Call strike, $/lb', 90, 160, 0.5, 110.5), rg('v', 'Spot volatility, %', 15, 70, 1, 35), rg('q', 'Pounds', 100000, 3000000, 10000, 1000000), rg('s', 'Average 2027 price at settlement, $/lb', 40, 160, 0.5, 93)], { ev: true, d: 'U1: buy an $80 Asian put and sell a $110.50 Asian call on 1 Mlb of monthly UX averages for 2027. Averaging cuts 35% spot volatility to about 21%: put $2.50, call $2.46, near zero cost.' });
      u.on(v => { const T = 1.04, pu = asian(v.F, v.kp, T, 1, v.v / 100, 0.04, -1), ca = asian(v.F, v.kc, T, 1, v.v / 100, 0.04, 1), real = Math.min(v.kc, Math.max(v.kp, v.s));
        u.out([[pc(pu.se * 100, 1), 'effective volatility of the average'], [usd(pu.p, 2), 'put cost per lb'], [usd(ca.p, 2), 'call premium per lb'], [usd(pu.p - ca.p, 2), 'net cost per lb'], [usd(real, 2), 'realised price with the collar'], [m((real - v.s) * v.q, 2), 'hedge pay-off', real >= v.s ? 'up' : 'down']]);
        const pts = [], un = []; for (let s = 40; s <= 160; s += 5) { pts.push([s, Math.min(v.kc, Math.max(v.kp, s))]); un.push([s, s]); }
        u.chart(plot({ h: 200, legend: true, series: [{ pts: un, c: C().muted, dash: '5 4', l: 'Unhedged' }, { pts, c: C().navy, wd: 2.5, l: 'Collared' }], xl: 'Average price, $/lb', yf: z => '$' + f(z, 0), alt: 'Collar pay-off' }));
        u.verdict('The producer gives up upside above the call strike to lock a floor that covers its costs and debt service.'); });
      return;
    }
    const u = build(h, 'Floor and ceiling option values', [rg('F', 'Term price today (2026), $/lb', 60, 150, 0.5, 99), rg('fl', 'Floor, 2026 dollars, $/lb', 50, 110, 0.5, 80), rg('cl', 'Ceiling, 2026 dollars, $/lb', 100, 200, 0.5, 140), rg('e', 'Escalation, % a year', 0, 6, 0.1, 3), rg('v', 'Volatility, %', 15, 60, 1, 35), rg('q', 'Pounds a year', 100000, 1000000, 10000, 500000)], { ev: true, d: 'U2: 500,000 lb a year for 2028–34, floor $80 and ceiling $140 escalated 3%. Black-76 on the term forward at 35% volatility and 4% discounting: floors $7.88–23.63/lb, ceilings $5.81–22.64, net about +$5.3m to the trader.' });
    u.on(v => { let net = 0, fs = 0, cs = 0; const rows = [];
      for (let y = 2028; y <= 2034; y++) { const T = y + 0.5 - 2026.96, Fw = v.F * Math.pow(1.025, y - 2026), kf = v.fl * Math.pow(1 + v.e / 100, y - 2026), kc = v.cl * Math.pow(1 + v.e / 100, y - 2026), pf = b76(Fw, kf, T, v.v / 100, 0.04, -1).p, pcl = b76(Fw, kc, T, v.v / 100, 0.04, 1).p; fs += pf; cs += pcl; net += (pf - pcl) * v.q; rows.push([y, pf, pcl]); }
      u.out([[usd(rows[0][1], 2) + ' → ' + usd(rows[6][1], 2), 'floor value per lb, 2028 to 2034'], [usd(rows[0][2], 2) + ' → ' + usd(rows[6][2], 2), 'ceiling value per lb'], [m(fs * v.q, 1), 'floors received by the seller'], [m(cs * v.q, 1), 'ceilings given to the buyer'], [m(net, 2), 'net to the seller', net >= 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 200, legend: true, series: [{ pts: rows.map(r => [r[0], r[1]]), c: C().navy, wd: 2.5, l: 'Floor (put)' }, { pts: rows.map(r => [r[0], r[2]]), c: C().gold, wd: 2.5, l: 'Ceiling (call)' }], yf: z => '$' + f(z, 0), alt: 'Option values by delivery year' }));
      u.verdict(net > 0 ? 'The floors are worth more than the ceilings: the seller has won value in negotiation.' : 'The ceilings are worth more: the buyer has the better side of the options.'); });
  };
  W.ureup = (h) => {
    const u = build(h, 'Enriched uranium product cost', [rg('xp', 'Product assay, %', 3, 19.75, 0.05, 4.5), rg('xt', 'Tails, %', 0.15, 0.35, 0.01, 0.22), rg('u', 'Uranium, $/lb', 20, 200, 0.05, 89.75), rg('cv', 'Conversion, $/kgU', 10, 120, 0.5, 64), rg('sw', 'SWU, $', 50, 400, 1, 203)], { ev: true, d: 'EUP = feed × (U + conversion) + SWU × price. 4.5% at 0.22% tails costs about $4,081 per kg before fabrication; HALEU at 19.75% and 0.25% tails about $20,902.' });
    u.on(v => { const e = enr(v.xp, 0.711, v.xt), fd = e.F * (LB * v.u + v.cv), s = e.S * v.sw;
      u.out([[f(e.F, 2) + ' kgU', 'feed'], [f(e.S, 2) + ' SWU', 'separative work'], [usd(fd), 'feed and conversion'], [usd(s), 'enrichment'], [usd(fd + s), 'EUP per kg']]);
      u.verdict(v.xp > 10 ? 'HALEU costs about five times as much per kg as reactor-grade fuel, and only Russia sells it commercially today.' : 'For reactor-grade fuel, uranium and SWU are roughly equal parts of the bill.'); });
  };
  W.uratr = (h) => {
    const u = build(h, 'Volatility and range calculator', [rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('v', 'Annual volatility, %', 10, 80, 1, 35), rg('d', 'Horizon, trading days', 1, 252, 1, 21)], { ev: true, d: 'Expected one-standard-deviation move = price × volatility × √(days ÷ 252). Uranium can be quiet for months, then move 30% in weeks: $136 to $75 in June–October 2007.' });
    u.on(v => { const sd = v.s * v.v / 100 * Math.sqrt(v.d / 252);
      u.out([[usd(sd, 2), 'one standard deviation'], [usd(v.s - 1.96 * sd, 2) + ' – ' + usd(v.s + 1.96 * sd, 2), '95% range'], [usd(v.s * v.v / 100 / Math.sqrt(252), 2), 'typical daily move']]);
      u.verdict('Assessed spot moves in jumps when deals print, so realised volatility understates tail risk. Size positions for the jumps, not the quiet weeks.'); });
  };
  W.uroptions = (h) => {
    const u = build(h, 'Black-76 option pricer and Greeks', [rg('F', 'Forward, $/lb', 40, 160, 0.5, 99), rg('K', 'Strike, $/lb', 40, 160, 0.5, 99), rg('T', 'Years to expiry', 0.1, 5, 0.1, 1), rg('v', 'Volatility, %', 10, 80, 1, 35), rg('r', 'Discount rate, %', 0, 8, 0.1, 4), sel('cp', 'Type', '1', [['1', 'Call'], ['-1', 'Put']])], { ev: true, d: 'Black-76 on the forward. A one-year at-the-money call on $99 at 35% is worth about $13.21; a three-year $80 put about $11.60.' });
    u.on(v => { const o = b76(v.F, v.K, v.T, v.v / 100, v.r / 100, +v.cp);
      u.out([[usd(o.p, 2), 'premium per lb'], [f(o.d, 3), 'delta'], [f(o.g, 4), 'gamma'], [usd(o.ve, 3), 'vega per vol point'], [usd(o.th, 3), 'theta a day'], [usd(o.p * 250, 0), 'per UX contract']]);
      const pts = []; for (let k = 40; k <= 160; k += 5) pts.push([k, b76(v.F, k, v.T, v.v / 100, v.r / 100, +v.cp).p]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, wd: 2.5 }], vlines: [[v.K, 'strike']], xl: 'Strike, $/lb', yf: z => '$' + f(z, 0), alt: 'Premium against strike' }));
      u.verdict('Listed uranium options are thin, so most option risk sits inside term contracts. Banks price it with Black-76 and hedge delta with UX futures.'); });
  };

  /* ---------- Level 4 ---------- */
  W.urspot = (h) => {
    const u = build(h, 'Spot deal and price impact', [rg('q', 'Deal size, lb', 50000, 3000000, 50000, 500000), rg('mv', 'Monthly spot volume, Mlb', 1, 10, 0.1, 4.6), rg('imp', 'Impact, $ per lb for each 10% of monthly volume', 0.1, 3, 0.05, 0.75)], { ev: true, d: 'Spot deals are 50,000–500,000 lb, brokered by phone and screen. Spot volume was 50.6 Mlb in the eleven months to November 2026, about 4.6 Mlb a month.' });
    u.on(v => { const sh = v.q / (v.mv * 1e6) * 100, im = sh / 10 * v.imp;
      u.out([[pc(sh, 1), 'of a month’s spot volume'], [usd(im, 2), 'indicative price impact', im > 2 ? 'down' : ''], [m(v.q * im, 2), 'impact cost on the whole deal']]);
      u.verdict(sh > 20 ? 'A deal this size moves the assessed price: split it over weeks or buy term.' : 'A normal deal size: it should clear near the assessed price.'); });
  };
  W.urux = (h) => {
    const u = build(h, 'CME UX futures calculator', [rg('lb', 'Pounds to hedge', 10000, 3000000, 10000, 1000000), rg('px', 'UX price, $/lb', 40, 150, 0.05, 89.95), rg('mv', 'Price move, $/lb', -30, 30, 0.05, -5), rg('im', 'Initial margin, % of notional', 5, 30, 1, 15)], { ev: true, d: 'CME UX: 250 lb of U₃O₈, cash-settled on the UxC month-end spot, tick $0.05 = $12.50, spot-month limit 1,000 contracts (250,000 lb). December 2026 settled $89.95 on 11 December.' });
    u.on(v => { const n = Math.round(v.lb / 250);
      u.out([[f(n, 0), 'contracts'], [m(n * 250 * v.px, 2), 'notional'], [m(n * 250 * v.px * v.im / 100, 2), 'initial margin'], [usd(n * 250 * v.mv), 'P&L on a short hedge', -v.mv >= 0 ? 'up' : 'down'], [f(Math.ceil(n / 1000), 0), 'months needed to stay within the spot-month limit']]);
      u.verdict(n > 1000 ? 'Above the 1,000-contract spot-month limit: spread the hedge across delivery months or use over-the-counter swaps.' : 'Within the spot-month limit.'); });
  };
  W.ursput = (h, p) => {
    const u9 = p && p.mode === 'u9';
    const u = build(h, u9 ? 'U9 SPUT discount trade' : 'SPUT discount and implied price', [rg('px', 'Unit price, $', 8, 30, 0.01, 17.43), rg('nav', 'NAV per unit, $', 8, 30, 0.01, 21.54), rg('spot', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('n', 'Units bought, million', 0.1, 5, 0.1, 1), rg('close', 'Discount closed by exit, % of today’s discount', 0, 100, 5, 100)], { ev: true, d: 'Sprott Physical Uranium Trust, 15 December 2026: 81,697,348 lb; units $17.43 against NAV $21.54, a 19.1% discount, implying $73.42/lb. U9: buy 1m units and sell about 950 UX contracts against the 237,400 lb they hold.' });
    u.on(v => { const lbu = v.nav / v.spot, disc = (1 - v.px / v.nav) * 100, imp = v.px / lbu, lb = v.n * 1e6 * lbu, gain = lb * (v.spot - imp) * v.close / 100;
      u.out([[pc(disc, 1), 'discount to NAV', disc > 0 ? 'down' : 'up'], [usd(imp, 2), 'uranium price implied by the units'], [f(lbu, 4) + ' lb', 'per unit'], [f(lb, 0) + ' lb', 'uranium held through the units'], [f(lb / 250, 0), 'UX contracts to hedge'], [m(gain, 2), 'gain if the discount closes', 'up']]);
      u.verdict(disc > 0 ? 'At a discount the trust cannot issue units, so it stops buying spot. Buyers of units get uranium cheaper than spot.' : 'At a premium the trust issues units and buys pounds: a direct source of spot demand.'); });
  };
  W.urequity = (h) => {
    const u = build(h, 'Equity leverage to uranium', [rg('p', 'Realised price, $/lb', 40, 150, 0.5, 65.78), rg('c', 'All-in cost, $/lb', 20, 80, 0.5, 40), rg('q', 'Output, Mlb a year', 1, 80, 1, 30), rg('mv', 'Uranium price move, %', -40, 60, 1, 10), rg('pass', 'Share of the move passed to realised price, %', 0, 100, 5, 50)], { d: 'A producer’s profit moves more than the price because costs are fixed; term contracts dampen the effect. Cameco realised C$91.76 (US$65.78) in 2026. Illustrative output and cost.' });
    u.on(v => { const p1 = v.p * (1 + v.mv / 100 * v.pass / 100), m0 = (v.p - v.c) * v.q, m1 = (p1 - v.c) * v.q;
      u.out([[usd(m0, 0) + 'm', 'margin before'], [usd(m1, 0) + 'm', 'margin after'], [sgn((m1 / m0 - 1) * 100, 0) + '%', 'change in margin', m1 > m0 ? 'up' : 'down'], [f((m1 / m0 - 1) / (v.mv / 100 || 1e-9), 1) + '×', 'operating leverage']]);
      u.verdict('Equities and ETFs (URA, URNM) give leveraged and diluted exposure: leverage from fixed costs, dilution from term contracts and non-uranium businesses.'); });
  };
  W.urliq = (h) => {
    const u = build(h, 'Liquidity and hedge capacity', [rg('q', 'Position, lb', 100000, 10000000, 50000, 1000000), rg('mv', 'Monthly spot volume, Mlb', 1, 10, 0.1, 4.6), rg('sh', 'Share of volume you can take, %', 5, 50, 1, 15), rg('ux', 'UX open interest, contracts', 1000, 20000, 100, 6000)], { d: 'Uranium is thin: hedging or exiting takes weeks. UX open interest is a few thousand contracts. Illustrative.' });
    u.on(v => { const mo = v.q / (v.mv * 1e6 * v.sh / 100);
      u.out([[f(mo, 1) + ' months', 'to trade the position in spot'], [pc(v.q / 250 / v.ux * 100, 0), 'of UX open interest'], [f(v.q / 250, 0), 'UX contracts']]);
      u.verdict(mo > 3 ? 'Exit takes a quarter or more: liquidity risk dominates price risk. Haircuts and stress tests must assume a slow exit.' : 'Manageable: the position can be worked within weeks.'); });
  };
  W.urfair = (h) => {
    const u = build(h, 'Fair-value model', [rg('inc', 'Incentive price, $/lb', 50, 120, 1, 75), rg('bal', 'Deficit, Mlb a year', -20, 40, 1, 15), rg('k', 'Price response, % per 10 Mlb of deficit', 0, 20, 1, 8), rg('w', 'Weight on the incentive anchor, %', 0, 100, 5, 60), rg('sput', 'Price implied by SPUT, $/lb', 50, 120, 0.01, 73.42)], { d: 'A blend: anchor on the incentive price (term), adjust for the deficit, and check against the price implied by the trust. Not a forecast.' });
    u.on(v => { const fv = v.inc * (v.w / 100) + v.inc * (1 + v.bal / 10 * v.k / 100) * (1 - v.w / 100);
      u.out([[usd(fv, 2), 'model fair value'], [usd(fv - 89.85, 2), 'against spot $89.85', fv > 89.85 ? 'up' : 'down'], [usd(fv - 99, 2), 'against term $99'], [usd(fv - v.sput, 2), 'against the SPUT-implied price']]);
      u.verdict('Spot near $90, term $99 and SPUT at $73 bracket most fair-value estimates: the market disagrees about the price more than about the direction.'); });
  };

  /* ---------- Bank book ---------- */
  W.urprepay = (h) => {
    const u = build(h, 'Prepay coverage (U4)', [rg('adv', 'Advance, $m', 20, 400, 5, 150), rg('lb', 'Pounds delivered, Mlb', 0.5, 10, 0.1, 2.5), rg('fl', 'Valuation floor, $/lb', 40, 100, 0.5, 75), rg('s', 'Spot at delivery, $/lb', 30, 150, 0.5, 89.85), rg('r', 'Implied interest, %', 4, 15, 0.5, 9)], { ev: true, d: 'U4: $150m advanced to a developer in 2027, repaid by 500,000 lb a year for 2029–33 valued at the higher of spot and a $75 floor. Coverage 2.5 Mlb × $75 = $187.5m, 1.25 times.' });
    u.on(v => { const val = v.lb * 1e6 * Math.max(v.fl, v.s), cov = v.lb * 1e6 * v.fl / (v.adv * 1e6), need = v.adv * 1e6 * Math.pow(1 + v.r / 100, 4);
      u.out([[f(cov, 2) + '×', 'coverage at the floor', cov >= 1.2 ? 'up' : 'down'], [m(val, 1), 'value of deliveries'], [usd(v.adv * 1e6 / (v.lb * 1e6), 2), 'advance per lb'], [m(need, 1), 'advance plus interest to 2031'], [val >= need ? 'covered' : 'short', 'at this spot', val >= need ? 'up' : 'down']]);
      u.verdict('The lender’s risk is the mine, not the price: construction delay and political risk matter more than spot because the floor protects value.'); });
  };
  W.urrepo = (h) => {
    const u = build(h, 'Inventory repo (U5)', [rg('lb', 'Pounds, million', 0.1, 5, 0.1, 1), rg('s', 'Purchase price, $/lb', 40, 150, 0.05, 89.85), rg('r', 'All-in funding, %', 2, 10, 0.1, 5.5), rg('d', 'Term, days', 30, 730, 1, 365), rg('hc', 'Haircut, %', 0, 30, 1, 10), rg('mv', 'Spot move during the term, %', -40, 40, 1, 0)], { ev: true, d: 'U5: the bank buys 1 Mlb at $89.85 ($89.85m, cash $80.9m after a 10% haircut) and the trader repurchases in 12 months at $94.79 (5.5% all-in).' });
    u.on(v => { const rp = v.s * (1 + v.r / 100 * v.d / 365), cash = v.lb * 1e6 * v.s * (1 - v.hc / 100), sp = v.s * (1 + v.mv / 100), call = v.mv < -v.hc ? (v.s * (1 - v.hc / 100) - sp) * v.lb * 1e6 : 0;
      u.out([[usd(rp, 2), 'repurchase price per lb'], [m(cash, 1), 'cash to the trader'], [m((rp - v.s) * v.lb * 1e6, 2), 'funding cost'], [m(call, 2), 'margin call', call > 0 ? 'down' : '']]);
      u.verdict(call > 0 ? 'Spot has fallen through the haircut: the trader must post margin or the bank keeps the pounds.' : 'Within the haircut: no margin call.'); });
  };
  W.urloan = (h) => {
    const u = build(h, 'Uranium loan (U6)', [rg('lb', 'Pounds lent', 100000, 3000000, 10000, 500000), rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('fee', 'Loan fee, % a year', 0.25, 6, 0.05, 1.5), rg('y', 'Tenor, years', 1, 5, 1, 3), rg('lc', 'Collateral, % of value', 100, 130, 1, 110)], { ev: true, d: 'U6: a utility lends 500,000 lb through the bank for three years at 1.5% a year of market value, repaid in kind: about $673,875 a year at $89.85. Collateral is a letter of credit for 110%.' });
    u.on(v => { const val = v.lb * v.s, fee = val * v.fee / 100;
      u.out([[usd(fee), 'fee a year'], [usd(fee * v.y), 'fee over the tenor'], [m(val * v.lc / 100, 1), 'collateral required'], [usd(v.s * v.fee / 100, 3), 'fee per lb a year']]);
      u.verdict('The utility earns a yield on idle inventory; the borrower avoids buying spot. The risk is that the borrower cannot return the pounds in a squeeze.'); });
  };
  W.urnote = (h) => {
    const u = build(h, 'Capital-protected note (U8)', [rg('y', 'Tenor, years', 1, 7, 1, 3), rg('r', 'Zero-coupon rate, %', 1, 8, 0.1, 4), rg('v', 'Volatility, %', 15, 60, 1, 35), rg('fee', 'Fees, % of notional', 0, 3, 0.1, 1), rg('n', 'Notional, $m', 1, 100, 1, 10), rg('end', 'Uranium at maturity, % of start', 50, 250, 5, 140)], { ev: true, d: 'U8: three years, 100% protected. Zero-coupon bond 88.9, at-the-money call 21.1% (Black-76, 35%, 4%): participation about 53% before fees and about 48% after 1% fees.' });
    u.on(v => { const z = Math.exp(-v.r / 100 * v.y) * 100, c = b76(1, 1, v.y, v.v / 100, v.r / 100, 1).p * 100, p0 = (100 - z) / c * 100, p1 = (100 - z - v.fee) / c * 100, pay = v.n * (1 + p1 / 100 * Math.max(0, v.end / 100 - 1));
      u.out([[f(z, 1), 'zero-coupon bond price'], [pc(c, 1), 'call cost'], [pc(p0, 0), 'participation before fees'], [pc(p1, 0), 'participation after fees'], [usd(pay, 2) + 'm', 'paid at maturity']]);
      u.verdict('Higher rates and lower volatility raise participation. The investor takes the issuer’s credit risk; the bank hedges the call with UX futures and options.'); });
  };
  W.uracct = (h) => {
    const u = build(h, 'Hedge accounting split', [rg('dh', 'Fair-value change of the hedge, $m', -20, 20, 0.1, 5), rg('di', 'Change in the hedged cash flows, $m', -20, 20, 0.1, -4.6), sel('reg', 'Framework', 'ifrs', [['ifrs', 'IFRS 9'], ['gaap', 'US GAAP (ASC 815)']])], { d: 'Under IFRS 9 a cash-flow hedge books the effective part in other comprehensive income and any over-hedge in profit or loss. Under ASC 815 the whole change in a highly effective hedge goes to OCI. Illustrative.' });
    u.on(v => { const eff = Math.sign(v.dh) * Math.min(Math.abs(v.dh), Math.abs(v.di)), ineff = v.dh - eff, ratio = v.di ? Math.abs(v.dh / v.di) * 100 : 0;
      const oci = v.reg === 'gaap' ? v.dh : eff, pl = v.reg === 'gaap' ? 0 : ineff;
      u.out([[usd(oci, 2) + 'm', 'other comprehensive income'], [usd(pl, 2) + 'm', 'profit or loss'], [pc(ratio, 0), 'hedge ratio (hedge ÷ item)', ratio >= 80 && ratio <= 125 ? 'up' : 'down']]);
      u.verdict('Producers and utilities using physical contracts often claim own-use and skip derivative accounting altogether; traders and banks mark everything at fair value.'); });
  };
  W.urreg = (h) => {
    const u = build(h, 'Regulatory capital estimate', [rg('n', 'Net delta, Mlb', -5, 5, 0.1, 1), rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('rw', 'FRTB delta risk weight, %', 10, 80, 1, 30), rg('cr', 'Counterparty exposure, $m', 0, 200, 1, 50), rg('pd', 'Counterparty risk weight, %', 20, 150, 5, 100)], { d: 'Simplified FRTB standardised approach: capital for delta = |net delta| × price × risk weight; counterparty capital = exposure × risk weight × 8%. Bucket choice and the 30% weight are illustrative.' });
    u.on(v => { const mk = Math.abs(v.n) * 1e6 * v.s * v.rw / 100, cc = v.cr * 1e6 * v.pd / 100 * 0.08;
      u.out([[m(mk, 1), 'market-risk capital'], [m(cc, 1), 'counterparty capital'], [m(mk + cc, 1), 'total']]);
      u.verdict('Physical uranium on the balance sheet attracts the full commodity risk weight; that is why banks prefer repos, loans and swaps over owning pounds outright.'); });
  };
  W.urvar = (h) => {
    const u = build(h, 'VaR and stress for a uranium book', [rg('q', 'Net long, Mlb', -5, 5, 0.1, 1), rg('s', 'Spot, $/lb', 40, 150, 0.05, 89.85), rg('v', 'Volatility, %', 10, 80, 1, 35), rg('d', 'Holding period, days', 1, 20, 1, 1), rg('cash', 'Liquidity for margin, $m', 0, 100, 1, 30)], { ev: true, d: 'One-day 99% VaR on 1 Mlb at 35%: about $4.6m. Stresses: −45% (2007) loses $40.4m; −28% (2024) loses $25.2m; a +40% squeeze gains $35.9m.' });
    u.on(v => { const val = v.q * 1e6 * v.s, var99 = Math.abs(val) * v.v / 100 * 2.326 * Math.sqrt(v.d / 252), st = [['−45%', -0.45], ['−28%', -0.28], ['+40%', 0.4], ['−15%', -0.15]].map(x => [x[0], val * x[1]]), worst = Math.min(...st.map(x => x[1]));
      u.out([[m(var99, 1), `${v.d}-day 99% VaR`]].concat(st.map(x => [m(x[1], 1), x[0] + ' stress', x[1] >= 0 ? 'up' : 'down'])).concat([[worst + v.cash * 1e6 >= 0 ? 'survives' : 'short of cash', 'worst stress against liquidity', worst + v.cash * 1e6 >= 0 ? 'up' : 'down']]));
      u.chart(bar(st.map(x => [x[0], x[1] / 1e6, x[1] >= 0 ? C().good : C().bad]), 'Stress P&L, $m', z => f(z, 0)));
      u.verdict('VaR misses jumps: the 2007 fall was ten times a normal month’s VaR. Manage the book on stresses and liquidity.'); });
  };

  /* ---------- Crises and QIS ---------- */
  const CR = {
    w: ['Westinghouse 1975', 'Westinghouse had sold about 65 Mlb forward at fixed prices of $8–10; spot rose to about $40. It declared commercial impracticability on 17 contracts, an exposure of about $2bn.', 8, 40, 'Never sell physical you do not own at fixed prices without a hedge or a cap.'],
    b: ['The 2007 bubble', 'Cigar Lake flooded on 22 October 2006; funds and hedge funds bought a thin spot market. Spot hit $136 in June 2007 and fell to about $75 by October.', 47, 136, 'Thin spot plus fund buying gives spikes that term prices never confirm.'],
    f: ['Fukushima 2011–16', 'Japan’s fleet shut after March 2011; inventories flooded the market and spot fell to $18 by November 2016.', 73, 18, 'Demand shocks in nuclear last years because reactors restart slowly.'],
    s: ['Cuts and SPUT 2018–21', 'McArthur River was suspended in 2018 and Kazatomprom cut output; SPUT launched in July 2021 and bought spot. Spot ended 2021 at $42.05.', 24, 42.05, 'Producer discipline plus a buyer of physical can turn a market.'],
    r: ['Russia 2022 and SWU', 'After the invasion of Ukraine, Western utilities shunned Russian SWU; the US ban took effect in August 2024. SWU spot rose to $203–215 by end-November 2026.', 60, 215, 'Concentration in enrichment is the fuel cycle’s biggest single point of failure.'],
    n: ['Niger, acid and governance 2023–26', 'A coup in Niger led to SOMAÏR’s nationalisation in June 2025; Kazatomprom’s acid costs rose 38.7%; Cameco’s Q2 2026 output fell 15% after flooding.', 63.5, 89.85, 'Political and operational risks hit the lowest-cost supply first.']
  };
  W.urcrisis = (h, p) => {
    const def = (p && p.c) || 'w';
    const u = build(h, 'Uranium crises compared', [sel('c', 'Crisis', def, Object.keys(CR).map(k => [k, CR[k][0]])), rg('pos', 'Your position, Mlb (+ long, − short)', -3, 3, 0.1, 1)], { ev: true, d: 'Prices are spot uranium in $/lb, except Russia 2022, which shows SWU in $. Each case links to the primer chapter on crises.' });
    u.on(v => { const c = CR[v.c], mv = c[3] / c[2] - 1;
      u.out([[usd(c[2], 2) + ' → ' + usd(c[3], 2), 'price before and after'], [sgn(mv * 100, 0) + '%', 'move', mv >= 0 ? 'up' : 'down'], [m(v.pos * 1e6 * (c[3] - c[2]), 1), 'P&L on your position', v.pos * mv >= 0 ? 'up' : 'down']]);
      u.verdict(esc(c[1]) + ' Lesson: ' + esc(c[4])); });
  };
  W.urqis = (h) => {
    const u = build(h, 'Uranium index carry and roll', [rg('s', 'Front UX, $/lb', 40, 150, 0.05, 89.95), rg('n', 'Next UX contract one quarter out, $/lb', 40, 160, 0.05, 91.3), rg('real', 'Front price in three months, $/lb', 40, 160, 0.05, 89.95), rg('cy', 'Collateral yield, %', 0, 6, 0.1, 3.8)], { ev: true, d: 'A long index that rolls quarterly buys the next contract and sells it as it converges to spot. With a 6% a year carry curve the roll costs about 1.5% a quarter.' });
    u.on(v => { const roll = (v.s / v.n - 1) * 100, pl = (v.real / v.n - 1) * 100, tot = pl + v.cy / 4;
      u.out([[sgn(roll, 2) + '%', 'roll yield a quarter', roll >= 0 ? 'up' : 'down'], [sgn(roll * 4, 1) + '%', 'roll yield a year'], [sgn(pl, 2) + '%', 'excess return this quarter', pl >= 0 ? 'up' : 'down'], [sgn(tot, 2) + '%', 'total return with collateral']]);
      u.verdict(roll < 0 ? 'Contango: a long index pays to roll, so flat spot loses money. The SPUT discount is a cheaper long when it is wide.' : 'Backwardation: a long index earns the roll.'); });
  };
})();
