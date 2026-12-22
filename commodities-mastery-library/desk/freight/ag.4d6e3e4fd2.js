/* Freight desk widgets (fr*). Loaded after ../widgets.js and before ../engine.js. Defaults match the running book as of mid-December 2026; illustrative unless marked "From the primer". */
(function () {
  'use strict';
  const W = window.W || (window.W = {});
  const plot = (o) => window.DeskPlot(o), b76 = (...a) => window.B76(...a);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const pc = (x, d = 1) => f(x, d) + '%';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), muted: css('--muted') });
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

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
  const num = (k, l, v) => ({ k, l, type: 'num', v });

  const bar = (items, alt, yf) => plot({ h: 210, series: [{ pts: [[0, 0], [items.length + 1, 0]], c: 'transparent' }], bars: items.map((b, i) => [i + 1, b[1], b[2] || C().navy, 16]), xr: [0.3, items.length + 0.7], ys: items.map(b => b[1]).concat([0]), xt: items.length + 1, xf: x => (items[Math.round(x) - 1] || [''])[0], yf: yf, alt });
  const voyage = v => { const lad = v.d / (v.sl * 24), bal = v.d / (v.sb * 24), fuel = lad * v.fl + bal * v.fb + v.port * v.fp, days = lad + bal + v.port, gross = v.q * v.fr, cost = fuel * v.bp + v.pc, comm = gross * v.cm / 100, net = gross - cost - comm; return { lad, bal, fuel, days, gross, comm, net, tce: net / days }; };
  const C5 = { q: 170000, fr: 14.5, d: 3560, sl: 12.5, sb: 13, fl: 38, fb: 33, port: 5.5, fp: 4, bp: 779.5, pc: 280000, cm: 3.75 };
  const asian = (F, K, T, tau, sig, r, cp) => { const ta = Math.min(tau, T), se = sig * Math.sqrt(Math.max(1e-6, (T - 2 * ta / 3) / T)); return Object.assign(b76(F, K, T, se, r, cp), { se }); };

  /* ---------- Prologue: the physical ship ---------- */
  W.frships = (h) => {
    const S = { cape: ['Capesize', 180000, 'iron ore, coal', 'C5TC'], pmx: ['Panamax and Kamsarmax', 82000, 'coal, grain', 'P5TC'], smx: ['Supramax and Ultramax', 63500, 'minor bulks, grain', 'S11TC'], hs: ['Handysize', 38000, 'steel, logs, fertiliser', 'HS7TC'], vlcc: ['VLCC', 300000, 'crude oil (about 2m barrels)', 'TD3C'], lr2: ['LR2 product tanker', 115000, 'naphtha, diesel', 'TC1'] };
    const u = build(h, 'Ship sizes and what they carry', [sel('s', 'Ship class', 'cape', Object.keys(S).map(k => [k, S[k][0]])), rg('fill', 'Cargo as % of deadweight', 80, 100, 1, 94), rg('hold', 'Bunkers, stores and water, % of deadweight', 2, 10, .5, 4)], { ev: true, d: 'Deadweight is everything a ship can carry: cargo plus fuel, stores and water. A Capesize loads about 170,000 t of ore; trains of 200 wagons would be needed to fill one.' });
    u.on(v => { const s = S[v.s], cargo = s[1] * Math.min(v.fill, 100 - v.hold) / 100;
      u.out([[f(s[1]) + ' dwt', 'deadweight'], [f(cargo) + ' t', 'cargo on one voyage'], [s[2], 'typical cargoes'], [s[3], 'benchmark index'], [f(cargo / 100) + ' wagons', 'equivalent 100 t rail wagons']]);
      u.verdict(`One ${s[0]} carries about ${f(cargo)} t. Bigger ships are cheaper per tonne, but fewer ports can take them, which is why each size has its own market and its own index.`); });
  };
  W.frport = (h) => {
    const u = build(h, 'Port time: loading rate, queue and cost', [rg('q', 'Cargo, t', 50000, 300000, 5000, 170000), rg('rate', 'Loading rate, t a day', 10000, 120000, 1000, 30000), rg('wait', 'Days waiting at anchor', 0, 15, .5, 2), rg('hire', 'Ship cost, $ a day', 5000, 80000, 500, 45000)], { d: 'Every day in port is a day the ship is not sailing. Queues at anchor take ships out of the effective fleet and push rates up for everyone.' });
    u.on(v => { const load = v.q / v.rate, tot = load + v.wait;
      u.out([[f(load, 2) + ' days', 'to load'], [f(tot, 2) + ' days', 'in port including the queue'], [usd(tot * v.hire), 'cost of port time'], [usd(v.wait * v.hire), 'cost of the queue alone', v.wait > 3 ? 'down' : '']]);
      u.verdict(v.wait > 3 ? 'Long queues: congestion is removing ships from the market, a classic driver of sudden rate spikes.' : 'Short queues: ships turn quickly and the effective fleet is close to the nominal fleet.'); });
  };
  W.frvoyage = (h) => {
    const u = build(h, 'One voyage: ballast, laden and port', [rg('d', 'Distance each way, nautical miles', 1000, 12000, 10, 3560), rg('sl', 'Laden speed, knots', 9, 15, .1, 12.5), rg('sb', 'Ballast speed, knots', 9, 15, .1, 13), rg('port', 'Port days', 1, 15, .5, 5.5), rg('fl', 'Fuel laden, t a day', 20, 70, 1, 38), rg('fb', 'Fuel ballast, t a day', 20, 70, 1, 33)], { ev: true, d: 'Defaults are the C5 round voyage, Port Hedland to Qingdao and back: 28.78 days and 849 t of fuel.' });
    u.on(v => { const lad = v.d / (v.sl * 24), bal = v.d / (v.sb * 24), fuel = lad * v.fl + bal * v.fb + v.port * 4;
      u.out([[f(lad, 2) + ' d', 'laden'], [f(bal, 2) + ' d', 'ballast'], [f(lad + bal + v.port, 2) + ' d', 'round voyage'], [f(fuel, 0) + ' t', 'fuel'], [f(365 / (lad + bal + v.port), 1), 'voyages a year']]);
      u.verdict('Fuel burn rises roughly with the cube of speed, so slow steaming saves fuel but takes ships out of the market. Faster ships mean more effective supply.'); });
  };
  W.frbunker = (h) => {
    const u = build(h, 'Bunkers: compliant fuel or a scrubber', [rg('v', 'VLSFO, $ a tonne', 400, 1200, .5, 779.5), rg('hs', 'HSFO, $ a tonne', 300, 900, .5, 566.5), rg('t', 'Fuel per voyage, t', 200, 3000, 1, 849), rg('d', 'Voyage days', 10, 80, .01, 28.78), rg('capex', 'Scrubber cost, $m', 1, 6, .1, 3)], { ev: true, d: 'Since IMO 2020 ships burn 0.5% sulphur fuel unless they fit a scrubber and burn cheaper high-sulphur fuel. Singapore prices on 14 December 2026.' });
    u.on(v => { const sp = v.v - v.hs, s = v.t * sp, pd = s / v.d;
      u.out([[usd(sp, 1), 'spread per tonne'], [usd(s), 'saving per voyage'], [usd(pd) + '/day', 'saving per day'], [f(v.capex * 1e6 / (pd * 355), 1) + ' yrs', 'payback']]);
      u.verdict(pd > 5000 ? 'A wide spread: scrubber ships earn a premium and command higher charter rates.' : 'A narrow spread: the scrubber premium shrinks and payback lengthens.'); });
  };
  W.frlife = (h) => {
    const u = build(h, 'A ship\'s life: newbuild, second-hand, scrap', [rg('nb', 'Newbuilding price, $m', 40, 150, .5, 75), rg('life', 'Economic life, years', 15, 30, 1, 25), rg('ldt', 'Lightweight, t', 10000, 45000, 500, 24000), rg('scr', 'Scrap price, $ a lightweight tonne', 300, 700, 5, 450), rg('age', 'Age, years', 0, 25, 1, 5)], { d: 'A ship is built in two to three years, trades for about 25 years and is sold for steel by the lightweight tonne. Illustrative straight-line value.' });
    u.on(v => { const sc = v.ldt * v.scr / 1e6, val = sc + (v.nb - sc) * Math.max(0, 1 - v.age / v.life);
      u.out([[usd(sc, 1) + 'm', 'scrap value'], [usd(val, 1) + 'm', 'book value at this age'], [pc(val / v.nb * 100, 0), 'of newbuild']]);
      u.verdict('Market values swing far more than book values: in a boom a resale can cost more than a newbuild because it trades now; in a slump old ships go to the scrapyard early, which tightens supply.'); });
  };
  W.frinsure = (h) => {
    const u = build(h, 'Running costs and insurance', [rg('crew', 'Crew, $ a day', 2000, 6000, 50, 3500), rg('rm', 'Repairs and stores, $ a day', 1000, 4000, 50, 2200), rg('hm', 'Hull and machinery, $ a day', 300, 1500, 10, 700), rg('pi', 'P&I club, $ a day', 200, 1200, 10, 600), rg('war', 'War-risk, % of hull per voyage', 0, 1, .005, 0), rg('hull', 'Hull value, $m', 20, 220, 1, 75)], { d: 'Operating costs near $8,000 a day for a Capesize. War-risk cover is priced per voyage as a share of hull value; in 2026 Gulf rates rose from 0.125% to 0.2–0.4%.' });
    u.on(v => { const op = v.crew + v.rm + v.hm + v.pi + 1000, wr = v.war / 100 * v.hull * 1e6;
      u.out([[usd(op) + '/day', 'operating cost including admin'], [usd(op * 365), 'a year'], [usd(wr), 'war-risk premium for one voyage', wr > 0 ? 'down' : '']]);
      u.verdict(wr > 200000 ? 'At this war-risk rate one voyage costs as much insurance as months of normal cover: owners demand much higher freight for the route.' : 'Running costs set the floor for owners: below about $8,000 a day a Capesize loses cash.'); });
  };
  W.frchain = (h) => {
    const u = build(h, 'End to end: ore from the Pilbara to a mill', [rg('fob', 'Iron ore FOB Port Hedland, $ a tonne', 60, 140, .5, 92), rg('fr', 'C5 freight, $ a tonne', 5, 30, .1, 14.5), rg('ins', 'Insurance and finance, $ a tonne', 0, 3, .1, .6), rg('q', 'Cargo, t', 100000, 200000, 1000, 170000)], { d: 'CFR China = FOB + freight. Who carries freight risk depends on the sale terms: under FOB the buyer charters the ship; under CFR the miner does and hedges with FFAs (F1).' });
    u.on(v => { const cfr = v.fob + v.fr + v.ins;
      u.out([[usd(cfr, 2), 'delivered price per tonne'], [pc(v.fr / cfr * 100, 1), 'freight share of delivered price'], [usd(v.q * v.fr), 'freight on one cargo'], [usd(v.q * 1), 'P&L per $1 a tonne of freight']]);
      u.verdict('Freight is a small share of ore value in calm years and a large one in spikes. A miner selling CFR is short freight and buys FFAs to hedge it.'); });
  };

  /* ---------- Level 1 ---------- */
  W.frcycle = (h) => {
    const u = build(h, 'The shipping cycle', [rg('dem', 'Demand growth, % a year', -5, 10, .5, 3), rg('ob', 'Orderbook, % of fleet', 0, 60, .5, 16.1), rg('scr', 'Scrapping, % of fleet a year', 0, 5, .1, 1), rg('yrs', 'Years to deliver the orderbook', 1, 4, .5, 3)], { ev: true, d: 'High rates bring orders; ships arrive two to three years later, often into weaker demand. Dry orderbook 16.1% in late 2026 against 55% in 2008.' });
    u.on(v => { const g = v.ob / v.yrs - v.scr, bal = v.dem - g;
      u.out([[sgn(g, 1) + '%', 'net fleet growth a year'], [sgn(bal, 1) + ' pts', 'demand minus supply growth', bal > 0 ? 'up' : 'down'], [bal > 1 ? 'tightening' : bal < -1 ? 'loosening' : 'balanced', 'market direction']]);
      u.verdict(bal > 1 ? 'Demand outpaces ships: utilisation rises and rates can climb steeply on the convex supply curve.' : bal < -1 ? 'The fleet grows faster than cargoes: the 2009–16 path. Rates sink towards operating cost.' : 'A balanced market: rates follow seasons and shocks rather than a trend.'); });
  };
  W.frtonmile = (h) => {
    const R = { c5: ['Australia (C5)', 3560], c3: ['Brazil (C3)', 11000], gn: ['Guinea', 10500] };
    const u = build(h, 'Tonne-miles: the route matters more than the tonnes', [rg('mt', 'Ore switched, million t a year', 0, 60, 1, 10), sel('from', 'From', 'c5', Object.keys(R).map(k => [k, R[k][0]])), sel('to', 'To', 'c3', Object.keys(R).map(k => [k, R[k][0]]))], { ev: true, d: 'C5 Port Hedland–Qingdao 3,560 nm; C3 Tubarão–Qingdao about 11,000 nm. The round voyage on C5 takes 28.78 days for 170,000 t.' });
    u.on(v => { const k = R[v.to][1] / R[v.from][1], v0 = v.mt * 1e6 / 170000, sd0 = v0 * 28.78 * R[v.from][1] / 3560, sd1 = sd0 * k * 0.98;
      u.out([[f(k, 2) + '×', 'haul ratio'], [f(sd0, 0), 'ship-days before'], [f(sd1, 0), 'ship-days after'], [sgn((sd1 - sd0) / 365, 1), 'Capesizes needed for a full year', sd1 > sd0 ? 'up' : 'down']]);
      u.verdict('Ship demand is tonnes times distance. Simandou in Guinea and Brazilian growth lengthen China\'s average haul, adding Capesize demand even if total imports are flat.'); });
  };
  W.frfleet = (h) => {
    const u = build(h, 'Fleet supply: deliveries, scrapping, speed', [rg('fleet', 'Fleet, million dwt', 800, 1200, 5, 1040), rg('del', 'Deliveries, % a year', 0, 15, .1, 5.4), rg('scr', 'Scrapping, % a year', 0, 5, .1, 1), rg('spd', 'Change in average speed, %', -10, 10, .5, 0), rg('cong', 'Change in port congestion, % of fleet', -5, 5, .5, 0)], { d: 'Effective supply = fleet × speed × days at sea. Slow steaming and queues remove ships just as surely as scrapping does. Fleet size illustrative.' });
    u.on(v => { const g = v.del - v.scr, eff = (1 + g / 100) * (1 + v.spd / 100) * (1 - v.cong / 100) - 1;
      u.out([[sgn(g, 1) + '%', 'nominal fleet growth'], [sgn(eff * 100, 1) + '%', 'effective supply growth'], [f(v.fleet * (1 + g / 100), 0) + 'm dwt', 'fleet next year']]);
      u.verdict(Math.abs(eff * 100 - g) > 1 ? 'Speed and congestion matter as much as deliveries this year: watch ship-tracking data, not just the orderbook.' : 'Effective supply moves with the fleet; deliveries and scrapping are the story.'); });
  };
  W.frdemand = (h) => {
    const u = build(h, 'Demand drivers by cargo', [rg('ore', 'Iron ore, % change', -10, 10, .5, 2), rg('coal', 'Coal, % change', -15, 10, .5, -3), rg('grain', 'Grain, % change', -10, 15, .5, 4), rg('minor', 'Minor bulks, % change', -10, 10, .5, 3)], { d: 'Approximate dry-bulk tonne-mile shares: iron ore 30%, coal 22%, grain 12%, minor bulks 36% (illustrative).' });
    u.on(v => { const t = .30 * v.ore + .22 * v.coal + .12 * v.grain + .36 * v.minor;
      u.out([[sgn(t, 2) + '%', 'dry-bulk demand growth'], [sgn(.3 * v.ore, 2) + ' pts', 'from iron ore'], [sgn(.22 * v.coal, 2) + ' pts', 'from coal']]);
      u.chart(bar([['Ore', .3 * v.ore, C().navy], ['Coal', .22 * v.coal, C().teal], ['Grain', .12 * v.grain, C().gold], ['Minor', .36 * v.minor, C().mid]], 'Contribution by cargo', x => f(x, 1)));
      u.verdict('Capesizes depend on ore and coal; Panamaxes on coal and grain; Supramaxes on minor bulks. Read the cargo mix before reading the index.'); });
  };
  W.frcharter = (h) => {
    const u = build(h, 'Voyage or time charter: who carries what', [rg('fr', 'Voyage freight, $ a tonne', 5, 30, .1, 14.5), rg('tc', 'Time-charter hire, $ a day', 10000, 80000, 100, 45000), rg('bp', 'Bunker price, $ a tonne', 400, 1200, .5, 779.5), rg('wait', 'Extra waiting days', 0, 10, .5, 0)], { ev: true, d: 'Voyage charter: the owner pays fuel and port costs and takes delay risk (cushioned by demurrage). Time charter: the charterer pays fuel and takes delay risk. C5 voyage defaults.' });
    u.on(v => { const x = voyage(Object.assign({}, C5, { fr: v.fr, bp: v.bp, port: 5.5 + v.wait })), tcCost = v.tc * x.days + x.fuel * v.bp + C5.pc;
      u.out([[usd(x.tce) + '/day', 'owner TCE on the voyage charter'], [usd(tcCost / C5.q, 2), 'charterer cost per tonne on time charter'], [x.tce > v.tc ? 'voyage' : 'time charter', 'better for the owner', x.tce > v.tc ? 'up' : 'down']]);
      u.verdict('Compare a voyage rate with a time-charter rate only through the TCE. Delay and fuel risk move between owner and charterer with the contract form.'); });
  };
  W.frlaytime = (h) => {
    const u = build(h, 'Laytime, demurrage and despatch', [rg('q', 'Cargo, t', 50000, 300000, 1000, 170000), rg('rate', 'Agreed rate, t a day', 10000, 100000, 1000, 30000), rg('act', 'Actual time used, days', 1, 15, .05, 7.5), rg('dem', 'Demurrage, $ a day', 5000, 100000, 500, 45000), rg('desp', 'Despatch as % of demurrage', 0, 100, 5, 50)], { ev: true, d: 'Laytime = cargo ÷ agreed rate (here Sundays and holidays included). Over it the charterer pays demurrage; under it, despatch if the charter party allows.' });
    u.on(v => { const lt = v.q / v.rate, x = v.act - lt, amt = x > 0 ? x * v.dem : x * v.dem * v.desp / 100;
      u.out([[f(lt, 2) + ' d', 'laytime allowed'], [sgn(x, 2) + ' d', 'over (+) or under (−)'], [usd(Math.abs(amt)), x > 0 ? 'demurrage owed to owner' : 'despatch owed to charterer', x > 0 ? 'down' : 'up']]);
      u.verdict(x > 0 ? 'Demurrage claims are the largest everyday dispute in shipping: notice of readiness, weather and shifting time all decide when laytime starts.' : 'Fast loading earns despatch; many charter parties set it at half the demurrage rate.'); });
  };
  W.frbaltic = (h) => {
    const u = build(h, 'Build the Baltic Dry Index', [rg('c', 'C5TC, $ a day', 5000, 100000, 1, 46003), rg('p', 'P5TC, $ a day', 3000, 60000, 1, 22256), rg('s', 'S11TC, $ a day', 3000, 60000, 1, 24650)], { ev: true, d: 'BDI = 0.1 × (0.4 × C5TC + 0.3 × P5TC + 0.3 × S11TC). Defaults are the 11 December 2026 prints, giving 3,247.3.' });
    u.on(v => { const a = .4 * v.c, b = .3 * v.p, c = .3 * v.s, bdi = .1 * (a + b + c);
      u.out([[f(bdi, 1), 'Baltic Dry Index'], [pc(a / (a + b + c) * 100, 0), 'Capesize share of the value'], [f(v.p - 1336, 0), 'P4TC equivalent (P5TC − 1,336)'], [f(v.s - 2034, 0), 'S10TC equivalent (S11TC − 2,034)']]);
      u.verdict('The BDI is a headline, not a tradable contract. FFAs settle on the time-charter averages of each size, so trade C5TC, P5TC or S10TC, not the BDI.'); });
  };
  W.frws = (h) => {
    const u = build(h, 'Worldscale to dollars', [rg('ws', 'Worldscale points', 30, 1100, .1, 798.6), rg('flat', 'Flat rate, $ a tonne', 5, 40, .01, 20.21), rg('q', 'Cargo, t', 50000, 300000, 1000, 270000), rg('brent', 'Brent, $ a barrel', 40, 140, .01, 83.31)], { ev: true, d: 'Freight per tonne = WS ÷ 100 × flat rate. TD3C on 15 December 2026: WS798.6, $161.40 a tonne. About 7.33 barrels a tonne.' });
    u.on(v => { const pt = v.ws / 100 * v.flat, tot = pt * v.q, bbl = pt / 7.33;
      u.out([[usd(pt, 2), 'per tonne'], [usd(tot / 1e6, 2) + 'm', 'per cargo'], [usd(bbl, 2), 'per barrel'], [pc(bbl / v.brent * 100, 1), 'of Brent']]);
      u.verdict(bbl / v.brent > .1 ? 'Freight above 10% of the oil price changes trade: buyers switch to nearer crudes and arbitrage windows shut.' : 'Normal freight: a few percent of the barrel.'); });
  };
  W.frbox = (h) => {
    const u = build(h, 'Container freight per box and per item', [rg('feu', 'Rate, $ per forty-foot box', 1000, 12000, 10, 4358), rg('val', 'Cargo value per box, $', 20000, 400000, 1000, 100000), rg('items', 'Items per box', 1000, 20000, 100, 5000)], { ev: true, d: 'Drewry World Container Index composite, 10 December 2026: $4,358 per forty-foot box.' });
    u.on(v => { u.out([[usd(v.feu / v.items, 2), 'freight per item'], [pc(v.feu / v.val * 100, 1), 'of cargo value'], [usd(v.feu / 2), 'per twenty-foot box (roughly)']]);
      u.verdict('Box freight is small per item even at peaks, which is why demand barely falls when rates jump and why container rates spike so far in shortages.'); });
  };
  W.frplayers = (h) => {
    const P = { owner: ['Owner', 'Long ships, short freight', 'Sell FFAs or buy puts'], char: ['Charterer (miner, grain house)', 'Short freight', 'Buy FFAs or calls'], op: ['Operator', 'Long or short by book', 'Hedge the net position'], fund: ['Fund', 'Directional or spread', 'Trades for return'], bank: ['Bank', 'Client flow, financing', 'Hedges and clears']};
    const u = build(h, 'Who is on the other side', [sel('p', 'Player', 'owner', Object.keys(P).map(k => [k, P[k][0]])), rg('days', 'Days a year exposed', 0, 3650, 10, 720), rg('move', 'Rate move, $ a day', -20000, 20000, 500, 5000)], { d: 'Every FFA has a buyer and a seller. Owners and charterers hedge opposite sides; operators and funds supply liquidity.' });
    u.on(v => { const p = P[v.p], s = v.p === 'owner' ? 1 : v.p === 'char' ? -1 : 0;
      u.out([[p[1], 'natural exposure'], [p[2], 'typical hedge'], [s ? sgn(s * v.days * v.move) : '–', 'unhedged P&L for the move, $', s * v.move > 0 ? 'up' : s ? 'down' : '']]);
      u.verdict(s ? 'Natural hedgers sit on opposite sides; when one side is missing, funds and operators take the risk and charge for it.' : 'Without a physical exposure the player is speculating or intermediating: size by risk limit, not by need.'); });
  };
  W.frtce = (h) => {
    const u = build(h, 'Voyage estimate and time-charter equivalent', [rg('fr', 'Freight, $ a tonne', 5, 30, .05, 14.5), rg('q', 'Cargo, t', 100000, 200000, 1000, 170000), rg('bp', 'VLSFO, $ a tonne', 400, 1200, .5, 779.5), rg('port', 'Port days', 2, 15, .5, 5.5), rg('pc', 'Port costs, $', 50000, 600000, 5000, 280000), rg('cm', 'Commission, %', 0, 6.25, .25, 3.75)], { ev: true, d: 'C5 defaults: freight $2,465,000, fuel 849 t, net $1,430,399, TCE $49,706 a day.' });
    u.on(v => { const x = voyage(Object.assign({}, C5, v));
      u.out([[usd(x.gross), 'gross freight'], [f(x.fuel, 0) + ' t', 'fuel'], [usd(x.net), 'net'], [f(x.days, 2) + ' d', 'voyage'], [usd(x.tce) + '/day', 'TCE']]);
      u.chart(bar([['Freight', x.gross / 1e6, C().teal], ['Fuel', -x.fuel * v.bp / 1e6, C().bad], ['Port', -v.pc / 1e6, C().bad], ['Comm.', -x.comm / 1e6, C().bad], ['Net', x.net / 1e6, C().gold]], 'Voyage estimate', y => f(y, 1) + 'm'));
      u.verdict(`Each $1 a tonne is worth about ${usd(v.q * (1 - v.cm / 100) / x.days)} a day of TCE. Compare the TCE with the time-charter market to decide whether to fix this voyage.`); });
  };
  W.frffa = (h) => {
    const u = build(h, 'FFA contract and settlement', [sel('c', 'Contract', 'tc', [['tc', 'Time charter (days)'], ['vy', 'Voyage route ($ a tonne)']]), rg('lots', 'Lots (days or 1,000 t)', 1, 300, 1, 30), rg('k', 'Trade price', 5, 60000, .05, 28400), rg('avg', 'Settlement average', 5, 80000, .05, 32000), rg('im', 'Initial margin, % of notional', 5, 40, 1, 15)], { d: 'A time-charter lot is one day; a voyage lot is 1,000 t. Settlement is the average of the Baltic prints over the contract period.' });
    u.on(v => { const mult = v.c === 'tc' ? 1 : 1000, pnl = v.lots * mult * (v.avg - v.k), notl = v.lots * mult * v.k;
      u.out([[usd(notl), 'notional'], [usd(notl * v.im / 100), 'initial margin'], [usd(pnl), 'P&L for a buyer', pnl >= 0 ? 'up' : 'down']]);
      u.verdict('Margin is charged on the forward curve, not on the spot index: a position can lose cash for weeks even if spot is moving your way.'); });
  };
  W.frclock = (h) => {
    const u = build(h, 'The freight trading clock', [rg('tz', 'Your time zone, hours from London', -8, 10, 1, 0)], { d: 'Simplified London times: Asian screen trade in the morning, Baltic dry indices about 13:00, tanker routes later in the afternoon, curves marked at the close.' });
    const ev = [[1, 'Singapore FFA screens open'], [8, 'London broking desks in'], [11, 'Baltic panel assessment cut-off'], [13, 'Baltic dry indices published'], [16.5, 'tanker route assessments'], [17.5, 'curves marked, margin set']];
    u.on(v => { u.out(ev.map(e => { const t = (e[0] + v.tz + 24) % 24; return [String(Math.floor(t)).padStart(2, '0') + ':' + (t % 1 ? '30' : '00'), e[1]]; }));
      u.verdict('Liquidity peaks around the Baltic publication and in the London afternoon. Asian hours are thinner, so size orders accordingly.'); });
  };

  /* ---------- Level 2 ---------- */
  W.frdrivers = (h) => {
    const u = build(h, 'The convex supply curve', [rg('u', 'Fleet utilisation, %', 80, 98, .5, 90), rg('c', 'Floor (operating cost), $ a day', 4000, 12000, 100, 8000), rg('a', 'Curvature constant, $', 200, 3000, 50, 1000)], { d: 'Illustrative: TCE ≈ floor + a ÷ (1 − utilisation). Defaults give $18,000 at 90%, $28,000 at 95% and about $41,300 at 97%.' });
    u.on(v => { const tce = x => v.c + v.a / (1 - x / 100), pts = []; for (let x = 80; x <= 98; x += .5) pts.push([x, tce(x)]);
      u.out([[usd(tce(v.u)) + '/day', 'rate at this utilisation'], [usd(tce(v.u + 1) - tce(v.u)) + '/day', 'gain from one more point']]);
      u.chart(plot({ h: 220, series: [{ pts, c: C().navy }], dots: [[v.u, tce(v.u), C().gold]], xl: 'utilisation, %', alt: 'Supply curve' }));
      u.verdict(v.u > 94 ? 'On the steep part: a small extra cargo or delay moves rates a lot. Volatility is highest here.' : 'On the flat part: rates sit near cost and react little to news.'); });
  };
  W.frchina = (h) => {
    const u = build(h, 'China, sanctions and war: segment impact', [rg('ore', 'China ore imports, % change', -10, 10, .5, 2), rg('crude', 'China crude imports, % change', -20, 10, .5, -13.7), rg('dark', 'Share of tankers in sanctioned trade, %', 0, 30, 1, 20), rg('choke', 'Extra sailing from detours, %', 0, 40, 1, 0)], { ev: true, d: 'China imported 1.17bn t of ore in January–November 2026; crude imports fell 13.7%. Shadow-fleet estimates run to about one fifth of tankers.' });
    u.on(v => { const cape = .6 * v.ore + .3 * v.choke, vl = .5 * v.crude + .3 * v.dark * .5 + .5 * v.choke;
      u.out([[sgn(cape, 1) + '%', 'Capesize demand impulse'], [sgn(vl, 1) + '%', 'crude tanker demand impulse'], [f(100 - v.dark, 0) + '%', 'tankers available to mainstream trade']]);
      u.verdict('Sanctions split the tanker fleet into two markets; detours add tonne-miles to every segment. A weak China crude year can still see high tanker rates if supply is cut.'); });
  };
  W.frseason = (h) => {
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], S = [60, 50, 70, 85, 95, 100, 95, 90, 105, 110, 100, 85];
    const u = build(h, 'The freight calendar', [rg('m', 'Month', 1, 12, 1, 12), rg('base', 'Average C5TC, $ a day', 10000, 40000, 500, 22000)], { d: 'Illustrative Capesize seasonal index (June = 100): Lunar New Year and the Australian and Brazilian wet seasons weigh in Q1; ore and South American grain lift Q2–Q4.' });
    u.on(v => { const k = S[v.m - 1] / 89.6;
      u.out([[M[v.m - 1], 'month'], [f(S[v.m - 1]), 'seasonal index'], [usd(v.base * k) + '/day', 'seasonally expected C5TC']]);
      u.chart(bar(M.map((m, i) => [m.slice(0, 1), S[i], i === v.m - 1 ? C().gold : C().navy]), 'Seasonal shape', x => f(x)));
      u.verdict('Seasonality is already in the forward curve. Trade it only when the curve misprices the season, not because the season exists.'); });
  };
  W.frwindow = (h) => {
    const u = build(h, 'Index window: the known part of the month', [rg('n', 'Publication days in the month', 15, 23, 1, 21), rg('k', 'Days already printed', 0, 22, 1, 11), rg('known', 'Average so far, $ a day', 10000, 80000, 50, 45000), rg('ffa', 'Month FFA, $ a day', 10000, 80000, 50, 40850)], { ev: true, d: 'Rest = (n × FFA − k × known) ÷ (n − k). December 2026 Capesize: about $36,300 implied for the rest of the month.' });
    u.on(v => { const k = Math.min(v.k, v.n - 1), rest = (v.n * v.ffa - k * v.known) / (v.n - k);
      u.out([[f(k) + ' of ' + f(v.n), 'days known'], [usd(rest) + '/day', 'implied rest of month'], [pc(k / v.n * 100, 0), 'of the settlement fixed']]);
      u.verdict(rest < 0 ? 'A negative implied rest means the FFA and the known average are inconsistent: check the inputs.' : 'As the month ages, the contract becomes less sensitive to spot: a late-month FFA is mostly already settled.'); });
  };
  W.fratr = (h) => {
    const u = build(h, 'Freight volatility: daily and weekly moves', [rg('i', 'Index level', 1000, 80000, 1, 46003), rg('vol', 'Annual volatility, %', 10, 150, 1, 65), rg('k', 'Range width, standard deviations', .5, 3, .1, 1.5)], { ev: true, d: 'σ day = level × vol ÷ √252; σ week = level × vol ÷ √52. C5TC at $46,003 and 65%: about $1,880 a day and $4,150 a week.' });
    u.on(v => { const d = v.i * v.vol / 100 / Math.sqrt(252), w = v.i * v.vol / 100 / Math.sqrt(52);
      u.out([[f(d, 0), 'one standard deviation a day'], [f(w, 0), 'a week'], [f(v.i - v.k * w, 0) + '–' + f(v.i + v.k * w, 0), 'weekly range']]);
      u.verdict('Freight moves several times faster than oil or metals: stops that suit crude are far too tight here.'); });
  };
  W.frsizing = (h) => {
    const u = build(h, 'Position sizer in day-lots', [rg('eq', 'Book, $m', 1, 100, .5, 10), rg('r', 'Risk per trade, %', .25, 3, .25, 1), rg('stop', 'Stop, $ a day', 500, 10000, 100, 3000), rg('m', 'Months in the contract', 1, 12, 1, 3)], { ev: true, d: 'Size = equity × risk ÷ stop. $10m at 1% with a $3,000 stop: 33 day-lots, about 11 days a month for a quarter.' });
    u.on(v => { const n = Math.floor(v.eq * 1e6 * v.r / 100 / v.stop);
      u.out([[f(n) + ' day-lots', 'size'], [f(n / v.m, 1) + ' days a month', 'per month'], [usd(n * v.stop), 'risk at the stop']]);
      u.verdict('Size in days at risk, not in tonnes or ships. A gap through the stop is common in freight; keep one trade well under 2% of the book.'); });
  };
  W.frspread = (h) => {
    const u = build(h, 'Size spread: Capesize against Panamax', [rg('c', 'C5TC, $ a day', 5000, 80000, 1, 46003), rg('p', 'P5TC, $ a day', 5000, 60000, 1, 22256), rg('corr', 'Correlation', 0, 1, .05, .6), rg('vc', 'Capesize vol, %', 20, 120, 1, 65), rg('vp', 'Panamax vol, %', 20, 120, 1, 50)], { ev: true, d: 'Ratio 2.07 on 11 December 2026. Spread risk = √(σc² + σp² − 2ρσcσp) in dollar terms.' });
    u.on(v => { const sc = v.c * v.vc / 100, sp = v.p * v.vp / 100, s = Math.sqrt(sc * sc + sp * sp - 2 * v.corr * sc * sp);
      u.out([[f(v.c / v.p, 2), 'Cape/Panamax ratio'], [usd(v.c - v.p) + '/day', 'spread'], [usd(s) + '/day', 'annual risk of a one-for-one spread'], [pc(s / sc * 100, 0), 'of outright Capesize risk']]);
      u.verdict('Spreads cut risk only when correlation is high. Capesize and Panamax decouple in ore- or grain-specific shocks.'); });
  };
  W.frcurve = (h) => {
    const u = build(h, 'The FFA curve and the period premium', [rg('sp', 'Spot C5TC', 10000, 80000, 1, 46003), rg('dec', 'December 2026', 10000, 80000, 50, 40850), rg('q1', 'Q1 2027', 10000, 60000, 50, 28400), rg('cal', 'Cal 2027', 10000, 60000, 5, 30195), rg('tc', 'One-year time charter', 10000, 60000, 100, 36000)], { ev: true, d: 'Mid-December 2026 Capesize curve and the one-year period rate.' });
    u.on(v => { u.out([[usd(v.sp - v.q1) + '/day', 'spot over Q1 (backwardation)'], [usd(v.tc - v.cal) + '/day', 'period premium over Cal 27'], [v.sp > v.cal ? 'backwardation' : 'contango', 'curve shape']]);
      u.chart(plot({ h: 210, series: [{ pts: [[0, v.sp], [1, v.dec], [2, v.q1], [3, v.cal]], c: C().navy }], hlines: [[v.tc, 'one-year time charter', C().gold]], xf: x => ['Spot', 'Dec', 'Q1', 'Cal'][Math.round(x)] || '', xt: 4, alt: 'Curve' }));
      u.verdict('A steep backwardation says the market expects spot to fall. The period premium pays for a real ship with relet, route and timing options.'); });
  };
  W.frscrubber = (h) => {
    const u = build(h, 'Fuel cost, sensitivity and the scrubber spread', [rg('t', 'Fuel per voyage, t', 200, 3000, 1, 849), rg('d', 'Voyage days', 10, 80, .01, 28.78), rg('v', 'VLSFO, $ a tonne', 400, 1200, .5, 779.5), rg('hs', 'HSFO, $ a tonne', 300, 900, .5, 566.5), rg('dp', 'Fuel price shock, $ a tonne', -200, 200, 5, 50)], { ev: true, d: '$50 a tonne on 849 t over 28.78 days is about $1,500 a day of TCE; the scrubber spread of $213 is about $6,300 a day.' });
    u.on(v => { u.out([[usd(v.t * v.dp / v.d) + '/day', 'TCE change from the fuel shock', v.dp > 0 ? 'down' : 'up'], [usd(v.t * (v.v - v.hs) / v.d) + '/day', 'scrubber advantage'], [usd(v.t * v.v), 'fuel bill per voyage']]);
      u.verdict('Owners on voyage charters are short fuel; time charterers pay it. Hedge fuel with bunker swaps (F7) on the side that pays.'); });
  };
  W.frcarbon = (h) => {
    const u = build(h, 'EU emissions cost on a voyage', [rg('t', 'Fuel burned, t', 100, 5000, 10, 1000), rg('ef', 'Carbon dioxide per tonne of fuel', 3, 3.3, .001, 3.151), rg('share', 'Share covered, %', 0, 100, 50, 50), rg('ph', 'Phase-in, %', 0, 100, 10, 100), rg('eua', 'EU allowance, € a tonne', 20, 150, .1, 80.4)], { ev: true, d: 'Voyages into or out of the EU are 50% covered; within the EU 100%. Phase-in 40% for 2024, 70% for 2025, 100% from 2026. Default: €126,670.' });
    u.on(v => { const co2 = v.t * v.ef * v.share / 100 * v.ph / 100, c = co2 * v.eua;
      u.out([[f(co2, 0) + ' t', 'allowances to surrender'], ['€' + f(c, 0), 'cost'], ['€' + f(c / v.t, 1), 'per tonne of fuel']]);
      u.verdict('Carbon is now a voyage cost like fuel. Charter parties decide who pays; older, less efficient ships also fall down the CII ratings.'); });
  };
  W.frais = (h) => {
    const u = build(h, 'Ship-tracking: ballasters and congestion', [rg('bal', 'Capesizes ballasting to Brazil', 50, 250, 1, 140), rg('norm', 'Normal count', 50, 250, 1, 120), rg('q', 'Ships queuing in China, % of fleet', 0, 15, .5, 4), rg('qn', 'Normal queue, %', 0, 15, .5, 5)], { d: 'Automatic identification system (AIS) signals show where empty ships are heading and how many wait at ports. Illustrative counts.' });
    u.on(v => { const s = (v.norm - v.bal) / v.norm * 50 + (v.q - v.qn) * 8;
      u.out([[sgn(v.bal - v.norm), 'ballasters versus normal'], [sgn(v.q - v.qn, 1) + ' pts', 'congestion versus normal'], [sgn(s, 0), 'tightness score', s > 0 ? 'up' : 'down']]);
      u.verdict(s > 0 ? 'Fewer ships heading to load areas and more stuck in queues: tonnage tightness ahead, supportive for rates.' : 'Plenty of ballasters and short queues: tonnage is ample and rates are vulnerable.'); });
  };
  W.frasset = (h) => {
    const u = build(h, 'Vessel value as an earnings multiple', [rg('val', 'Ship value, $m', 10, 250, .1, 75), rg('tc', 'One-year time charter, $ a day', 5000, 300000, 500, 36000), rg('op', 'Operating cost, $ a day', 4000, 15000, 100, 8000), rg('yrs', 'Remaining life, years', 5, 25, 1, 20)], { ev: true, d: 'Capesize 5-year $75m on $36,000: 7.5×. VLCC 5-year $214.2m on $253,500: 2.5×.' });
    u.on(v => { const e = (v.tc - v.op) * 355 / 1e6, m = v.val / e;
      u.out([[usd(e, 2) + 'm', 'earnings a year'], [f(m, 1) + '×', 'multiple'], [pc(e / v.val * 100, 1), 'earnings yield']]);
      u.verdict(m < 4 ? 'A low multiple: the market expects these earnings to fall soon.' : m > 10 ? 'A high multiple: buyers expect earnings to rise or are paying for long life.' : 'A normal multiple for a mid-cycle market.'); });
  };
  W.frratio = (h) => {
    const u = build(h, 'Ratios freight traders watch', [rg('c', 'C5TC', 5000, 80000, 1, 46003), rg('p', 'P5TC', 3000, 60000, 1, 22256), rg('s', 'S11TC', 3000, 60000, 1, 24650), rg('lo', 'Long-run Cape/Panamax low', .5, 1.5, .05, 1), rg('hi', 'Long-run high', 1.5, 3.5, .05, 2.5)], { ev: true, d: '11 December 2026 prints. The Cape/Panamax ratio has mostly ranged between about 1 and 2.5 (illustrative range).' });
    u.on(v => { const r = v.c / v.p;
      u.out([[f(r, 2), 'Cape/Panamax'], [f(v.c / v.s, 2), 'Cape/Supramax'], [f(v.p / v.s, 2), 'Panamax/Supramax']]);
      u.verdict(r > v.hi ? 'Capesizes are rich against Panamaxes: a short Cape, long Panamax spread fades the ore story.' : r < v.lo ? 'Capesizes are cheap: a long Cape spread bets on ore recovery.' : 'Inside the normal range: no ratio signal on its own.'); });
  };
  W.frsurface = (h) => {
    const u = build(h, 'Freight volatility by tenor', [rg('front', 'Front-month vol, %', 30, 150, 1, 80), rg('back', 'Calendar-year vol, %', 15, 80, 1, 40), rg('t', 'Tenor, months', 1, 24, 1, 6)], { d: 'Freight implied volatility falls steeply with tenor because averages over longer periods move less. Illustrative term structure.' });
    u.on(v => { const vol = m => v.back + (v.front - v.back) * Math.exp(-(m - 1) / 6), pts = []; for (let m = 1; m <= 24; m++) pts.push([m, vol(m)]);
      u.out([[pc(vol(v.t), 0), 'implied vol at this tenor'], [pc(v.front - v.back, 0), 'front minus back']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy }], dots: [[v.t, vol(v.t), C().gold]], xl: 'months', alt: 'Vol term structure' }));
      u.verdict('Sell front volatility only with a hedge: spikes come from chokepoints and congestion with little warning.'); });
  };
  W.froptions = (h) => {
    const u = build(h, 'Asian freight option pricer and Greeks', [rg('F', 'Forward, $ a day', 5000, 80000, 50, 30000), rg('K', 'Strike, $ a day', 5000, 80000, 50, 35000), rg('vol', 'Volatility, %', 10, 150, 1, 65), rg('T', 'Time to end of averaging, years', .05, 2, .01, .54), rg('tau', 'Averaging period, years', .02, 1, .01, .25), rg('r', 'Rate, %', 0, 8, .1, 4), sel('cp', 'Type', '1', [['1', 'Call (cap)'], ['-1', 'Put (floor)']]), rg('n', 'Day-lots', 1, 500, 1, 60)], { ev: true, d: 'Black-76 with effective volatility σ√((T − 2τ/3)/T). Default $35,000 Q2 2027 call: about $2,939 a day, delta 0.416.' });
    u.on(v => { const cp = +v.cp, a = asian(v.F, v.K, v.T, v.tau, v.vol / 100, v.r / 100, cp), e = b76(v.F, v.K, v.T, v.vol / 100, v.r / 100, cp);
      u.out([[usd(a.p) + '/day', 'Asian premium'], [usd(e.p) + '/day', 'European premium'], [pc(a.se * 100, 1), 'effective vol'], [f(a.d, 3), 'delta'], [f(a.d * v.n, 1) + ' days', 'position delta'], [usd(a.ve * v.n), 'position vega per vol point'], [usd(a.p * v.n), 'total premium']]);
      u.verdict('The average moves less than the spot index, so Asian options are cheaper than European ones; the discount grows the larger the averaging share of the life.'); });
  };
  W.frcollar = (h) => {
    const u = build(h, 'Zero-cost collar solver', [rg('F', 'Forward, $ a day', 5000, 80000, 5, 30000), rg('kp', 'Put strike, $ a day', 5000, 60000, 100, 24000), rg('vol', 'Implied volatility of the average, %', 10, 120, .5, 45), rg('T', 'Time to end of averaging, years', .1, 2, .01, 1.04), rg('r', 'Rate, %', 0, 8, .1, 4)], { ev: true, d: 'Owner buys a put and sells a call of equal premium. F4 on Cal 2027: forward $30,000, average volatility 45%, put $24,000 for about $2,355 a day against a call near $40,400.' });
    u.on(v => { const put = b76(v.F, v.kp, v.T, v.vol / 100, v.r / 100, -1).p; let lo = v.F, hi = v.F * 4; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; b76(v.F, m, v.T, v.vol / 100, v.r / 100, 1).p > put ? lo = m : hi = m; }
      u.out([[usd(put) + '/day', 'put premium'], [usd((lo + hi) / 2), 'zero-cost call strike'], [usd(v.kp) + '–' + usd((lo + hi) / 2), 'earnings band']]);
      u.verdict('The higher the floor, the lower the cap. The fat right tail of freight makes calls valuable, which helps owners selling them.'); });
  };

  /* ---------- Level 4 ---------- */
  W.frdepth = (h) => {
    const u = build(h, 'Brokers\' screen: depth and slippage', [rg('size', 'Order, day-lots', 5, 300, 5, 90), rg('tick', 'Price step between levels, $', 50, 1000, 50, 250), rg('depth', 'Days shown per level', 5, 60, 5, 25)], { d: 'Freight trades through voice brokers and screens with a few levels of depth. Large orders walk the book. Illustrative.' });
    u.on(v => { const lv = Math.ceil(v.size / v.depth), avg = v.tick * (lv - 1) / 2;
      u.out([[f(lv), 'levels taken'], [usd(avg) + '/day', 'average slippage'], [usd(avg * v.size), 'slippage cost']]);
      u.verdict(lv > 3 ? 'Too big for the screen: work it through a broker over hours or days, or split across periods.' : 'Fits the visible book.'); });
  };
  W.frclear = (h) => {
    const u = build(h, 'Clearing and margin calls', [rg('lots', 'Day-lots', 10, 2000, 10, 720), rg('px', 'Price, $ a day', 5000, 80000, 50, 30000), rg('im', 'Initial margin, %', 5, 40, 1, 15), rg('mv', 'Adverse curve move, $ a day', 0, 20000, 100, 5000)], { ev: true, d: 'F3: 720 day-lots at $30,000 is $21.6m notional; at an illustrative 15% the margin is $3.24m and each $1,000 is $720,000 of variation margin.' });
    u.on(v => { const n = v.lots * v.px, vm = v.lots * v.mv;
      u.out([[usd(n), 'notional'], [usd(n * v.im / 100), 'initial margin'], [usd(vm), 'variation margin call'], [f(vm / (n * v.im / 100), 2) + '×', 'call as multiple of initial', vm > n * v.im / 100 ? 'down' : '']]);
      u.verdict('Clearing removes counterparty risk but creates liquidity risk: hedgers must fund margin before the physical gain arrives.'); });
  };
  W.frliq = (h) => {
    const u = build(h, 'Liquidity and open interest', [rg('oi', 'Open interest, lots', 50000, 800000, 1000, 380105), rg('vol', 'Monthly volume, lots', 10000, 300000, 1000, 108427), rg('pos', 'Your position, lots', 100, 20000, 100, 2000)], { ev: true, d: 'SGX open interest 380,105 lots in September 2026; Capesize volume 108,427 lots in August 2026.' });
    u.on(v => { const daily = v.vol / 21;
      u.out([[pc(v.pos / v.oi * 100, 2), 'of open interest'], [f(daily, 0), 'lots a day'], [f(v.pos / (daily * .1), 1) + ' days', 'to exit at 10% of volume']]);
      u.verdict(v.pos / daily > 1 ? 'Larger than a day\'s volume: exit risk dominates price risk in a crisis.' : 'Comfortably inside daily liquidity.'); });
  };
  W.frfair = (h) => {
    const u = build(h, 'Fair-value model and residual', [rg('dem', 'Demand growth, %', -5, 10, .5, 3), rg('sup', 'Effective supply growth, %', -5, 10, .5, 3), rg('u0', 'Last year\'s utilisation, %', 80, 96, .5, 90), rg('px', 'Market C5TC, $ a day', 5000, 80000, 100, 46003), rg('sig', 'Residual sd, $ a day', 2000, 20000, 500, 8000)], { d: 'Utilisation follows demand minus supply growth; the model rate comes from the convex curve. Illustrative calibration.' });
    u.on(v => { const u1 = Math.min(98, v.u0 + (v.dem - v.sup) * .9), fv = 8000 + 1000 / (1 - u1 / 100) * 1.4, z = (v.px - fv) / v.sig;
      u.out([[pc(u1, 1), 'model utilisation'], [usd(fv) + '/day', 'model rate'], [f(z, 2), 'z-score', z > 2 ? 'down' : z < -2 ? 'up' : '']]);
      u.verdict(Math.abs(z) > 2 ? 'A large residual: either a trade, or a sign of something the model misses, such as a chokepoint or congestion.' : 'Market close to fair value.'); });
  };
  W.frsys = (h) => {
    const u = build(h, 'Systematic freight strategy lab', [sel('s', 'Strategy', 'trend', [['trend', 'Trend'], ['carry', 'Carry (roll)'], ['season', 'Seasonality']]), rg('seed', 'History (seed)', 1, 30, 1, 7), rg('cost', 'Cost per turn, $ a day', 0, 1000, 50, 250)], { d: 'Synthetic mean-reverting freight with spikes. Shows how each signal behaves; not a forecast.' });
    u.on(v => { const r = rng(v.seed), x = [20000]; for (let t = 1; t < 520; t++) { const j = r() < .02 ? (r() < .5 ? 1.25 : .8) : 1; x.push(Math.max(4000, x[t - 1] * j + .05 * (20000 - x[t - 1]) + 1200 * gauss(r))); }
      let pos = 0, pnl = 0, eq = [], hits = 0, tr = 0; for (let t = 20; t < 520; t++) { const sig = v.s === 'trend' ? Math.sign(x[t - 1] - x[t - 20]) : v.s === 'carry' ? Math.sign(x[t - 1] - 20000) * -1 : ((t % 52) > 13 && (t % 52) < 45 ? 1 : -1); if (sig !== pos) { pnl -= v.cost; tr++; } const d = sig * (x[t] - x[t - 1]); if (d > 0) hits++; pnl += d; pos = sig; eq.push([t, pnl]); }
      u.out([[usd(pnl), 'cumulative P&L per day-lot', pnl > 0 ? 'up' : 'down'], [pc(hits / 500 * 100, 0), 'hit rate'], [f(tr), 'trades']]);
      u.chart(plot({ h: 210, series: [{ pts: eq, c: C().gold }], xl: 'week (synthetic)', alt: 'Equity' }));
      u.verdict('Freight mean-reverts, so pure trend works in long runs but bleeds in chop; carry pays until spot collapses on schedule.'); });
  };
  W.frexec = (h) => {
    const u = build(h, 'Backtest honesty: costs and look-ahead', [rg('gross', 'Gross edge, $ a day per trade', 0, 3000, 50, 900), rg('spread', 'Bid-offer, $ a day', 50, 2000, 50, 500), rg('fee', 'Broker and clearing, $ a day', 0, 300, 10, 60), rg('look', 'Look-ahead bias, % of edge', 0, 80, 5, 20)], { d: 'Subtract half the bid-offer each way, fees and any look-ahead from publication timing. Illustrative.' });
    u.on(v => { const net = v.gross * (1 - v.look / 100) - v.spread - v.fee;
      u.out([[usd(net) + '/day', 'net edge', net > 0 ? 'up' : 'down'], [pc(net / v.gross * 100, 0), 'of gross kept']]);
      u.verdict(net > 0 ? 'Edge survives costs. Now test it out of sample and in 2008, 2021 and 2026.' : 'Costs eat the edge: the backtest was a mirage.'); });
  };
  W.frhouse = (h) => {
    const u = build(h, 'Trading house: charter in, relet, hedge', [rg('in', 'Charter-in rate, $ a day', 10000, 60000, 100, 36000), rg('out', 'Average relet or cargo TCE, $ a day', 10000, 80000, 100, 38500), rg('ffa', 'FFA hedge price, $ a day', 10000, 60000, 5, 30195), rg('days', 'Days', 30, 730, 5, 365), rg('h', 'Hedge ratio, %', 0, 100, 5, 50)], { d: 'Illustrative: a house takes a ship for a year and earns the spread between what it pays and what the ship earns, hedging part with FFAs.' });
    u.on(v => { const pl = (v.out - v.in) * v.days;
      u.out([[usd(pl), 'charter margin', pl > 0 ? 'up' : 'down'], [f(v.days * v.h / 100, 0) + ' days', 'FFA days to sell'], [usd(v.in - v.ffa) + '/day', 'paid over the paper curve']]);
      u.verdict('Houses pay over the curve for control of ships: routing, timing and cargo optionality are worth more to them than to a pure investor.'); });
  };
  W.frfinance = (h) => {
    const u = build(h, 'Ship loan covenants', [rg('val', 'Ship value, $m', 20, 150, .5, 75), rg('ltv', 'Loan to value, %', 30, 80, 1, 60), rg('rate', 'Interest, %', 2, 12, .1, 6.1), rg('am', 'Amortisation, $m a year', 0, 10, .25, 3), rg('tc', 'Earnings, $ a day', 5000, 80000, 100, 36000), rg('op', 'Operating cost, $ a day', 4000, 15000, 100, 8000), rg('mvc', 'Value clause, %', 100, 160, 5, 130)], { ev: true, d: 'F8: $45m at 6.1%, $5.745m a year of debt service, DSCR 1.73, breakeven $24,183 a day; value clause 130% needs $58.5m.' });
    u.on(v => { const L = v.val * v.ltv / 100, ds = v.am + L * v.rate / 100, e = (v.tc - v.op) * 355 / 1e6, be = v.op + ds * 1e6 / 355, need = L * v.mvc / 100;
      u.out([[usd(L, 1) + 'm', 'loan'], [usd(ds, 3) + 'm', 'debt service a year'], [f(e / ds, 2), 'DSCR', e / ds < 1.2 ? 'down' : 'up'], [usd(be) + '/day', 'cash breakeven'], [usd(need, 1) + 'm', 'minimum value under the clause'], [pc((1 - need / v.val) * 100, 0), 'value fall that triggers a cure']]);
      u.verdict('Covenants bite on value as well as cash: in a slump the value clause trips before the ship runs out of money.'); });
  };
  W.frtail = (h) => {
    const u = build(h, 'Tail regimes: how freight breaks', [sel('s', 'Regime', 'crash', [['crash', '2008 demand stop'], ['glut', '2016 supply flood'], ['choke', 'Chokepoint closure'], ['sanc', 'Sanctions shock']]), rg('lots', 'Short day-lots', 0, 2000, 10, 720), rg('px', 'Entry, $ a day', 5000, 80000, 100, 30000)], { d: 'Stress moves are stylised from history: −90%, −60%, +80% and +150% respectively.' });
    const M = { crash: -.9, glut: -.6, choke: .8, sanc: 1.5 };
    u.on(v => { const m = M[v.s], pl = -v.lots * v.px * m;
      u.out([[sgn(m * 100, 0) + '%', 'stress move'], [usd(pl), 'P&L on the short', pl >= 0 ? 'up' : 'down']]);
      u.verdict('Freight tails are two-sided: owners fear the crash, charterers and short books fear the spike. Stress both.'); });
  };

  /* ---------- Bank book ---------- */
  W.frminer = (h) => {
    const u = build(h, 'F1: miner buys C5 freight forward', [rg('q', 'Tonnes hedged, million', .5, 10, .1, 3.6), rg('k', 'FFA price, $ a tonne', 5, 25, .05, 10), rg('avg', 'Route average, $ a tonne', 3, 40, .05, 12), rg('hr', 'Hedge ratio, %', 0, 100, 5, 100)], { ev: true, d: 'A miner selling CFR is short freight. 3.6m t at $10 is $36m; at $12 the FFA pays $7.2m.' });
    u.on(v => { const ffa = v.q * 1e6 * (v.avg - v.k) * v.hr / 100, phys = -v.q * 1e6 * (v.avg - v.k);
      u.out([[usd(v.q * v.k, 1) + 'm', 'hedged freight'], [usd(ffa), 'FFA P&L', ffa >= 0 ? 'up' : 'down'], [usd(phys), 'physical freight versus budget'], [usd(ffa + phys), 'net']]);
      u.verdict('Hedged freight is fixed freight. The residual risk is basis: the ship actually chartered rarely earns exactly the C5 average.'); });
  };
  W.frownerhedge = (h) => {
    const u = build(h, 'F3 and F4: owner sells forward or buys a collar', [rg('lots', 'Day-lots', 30, 2000, 10, 720), rg('k', 'Sale price, $ a day', 10000, 60000, 5, 30000), rg('avg', 'Settlement average, $ a day', 5000, 80000, 100, 22000), rg('kp', 'Collar floor', 10000, 40000, 100, 24000), rg('kc', 'Collar cap', 25000, 70000, 100, 40400)], { ev: true, d: 'F3: 720 day-lots at $30,000 lock $21.6m. F4: floor $24,000, cap $40,400 at zero cost.' });
    u.on(v => { const sw = v.lots * (v.k - v.avg), col = v.lots * (Math.max(0, v.kp - v.avg) - Math.max(0, v.avg - v.kc));
      u.out([[usd(v.lots * v.avg), 'earnings unhedged'], [usd(v.lots * v.avg + sw), 'with the swap'], [usd(v.lots * v.avg + col), 'with the collar']]);
      u.chart(bar([['Unhedged', v.lots * v.avg / 1e6, C().mid], ['Swap', (v.lots * v.avg + sw) / 1e6, C().navy], ['Collar', (v.lots * v.avg + col) / 1e6, C().gold]], 'Earnings', y => f(y, 1) + 'm'));
      u.verdict('The swap gives certainty and gives up upside; the collar keeps a band of upside and protects the loan covenants.'); });
  };
  W.frasian = (h) => {
    const u = build(h, 'F5: charterer caps Q2 2027 freight', [rg('n', 'Day-lots', 10, 300, 1, 60), rg('k', 'Cap strike, $ a day', 20000, 60000, 500, 35000), rg('F', 'Q2 forward', 10000, 60000, 50, 30000), rg('vol', 'Volatility, %', 20, 120, 1, 65), rg('avg', 'Outcome average', 5000, 90000, 500, 45000)], { ev: true, d: 'Premium about $2,939 a day, $176,340 for 60 day-lots; delta about 25 days.' });
    u.on(v => { const a = asian(v.F, v.k, .54, .25, v.vol / 100, .04, 1), pay = v.n * Math.max(0, v.avg - v.k);
      u.out([[usd(a.p * v.n), 'premium'], [usd(pay), 'payout at this outcome'], [usd(pay - a.p * v.n), 'net', pay > a.p * v.n ? 'up' : 'down'], [f(a.d * v.n, 1) + ' days', 'delta']]);
      u.verdict('A cap in a backwardated curve is cheap protection against a spike. In 2026 Hormuz-style events it pays many times the premium.'); });
  };
  W.frtd3c = (h) => {
    const u = build(h, 'F6: refiner hedges TD3C', [rg('q', 'Tonnes hedged, thousand', 100, 2000, 10, 540), rg('k', 'Hedge price, $ a tonne', 10, 200, .5, 95), rg('avg', 'Route average, $ a tonne', 5, 250, .5, 130), rg('war', 'War-risk, % of $214m hull per voyage', 0, 1, .01, .3)], { ev: true, d: 'Illustrative $95 a tonne on 540,000 t ($51.3m); at $130 the hedge pays $18.9m. War risk is not in the FFA.' });
    u.on(v => { const g = v.q * 1000 * (v.avg - v.k), wr = v.war / 100 * 214.2e6 * v.q / 270;
      u.out([[usd(g), 'FFA P&L', g >= 0 ? 'up' : 'down'], [usd(wr), 'war-risk premiums on the cargoes (unhedged)'], [usd(v.avg / 7.33, 2), 'freight per barrel']]);
      u.verdict('An FFA hedges the Baltic route rate, not the war-risk surcharge or the specific ship: price both.'); });
  };
  W.frbunkerswap = (h) => {
    const u = build(h, 'F7: bunker swap and carbon', [rg('t', 'Fuel hedged, t', 1000, 50000, 500, 12000), rg('k', 'Swap price, $ a tonne', 400, 900, .5, 573.5), rg('px', 'Average outturn, $ a tonne', 300, 1000, .5, 650), rg('eua', 'EU allowance, € a tonne', 20, 150, .5, 80.4), rg('co2', 'Allowances needed, t', 0, 20000, 100, 11300)], { ev: true, d: 'F7: 12,000 t of fuel swaps (about $6.9m) plus EU allowances for about 11,300 t of carbon dioxide. Swap level from the Cal 27 curve.' });
    u.on(v => { const g = v.t * (v.px - v.k);
      u.out([[usd(v.t * v.k), 'notional'], [usd(g), 'swap P&L for the buyer', g >= 0 ? 'up' : 'down'], ['€' + f(v.co2 * v.eua, 0), 'carbon cost to hedge']]);
      u.verdict('Fuel and carbon are now the two biggest voyage costs after hire; both can be fixed months ahead.'); });
  };
  W.frlease = W.frfinance;
  W.frrelet = (h) => {
    const u = build(h, 'F9 and F10: index-linked hire and container FFAs', [rg('idx', 'Index average, $ a day', 10000, 60000, 100, 30000), rg('m', 'Hire, % of index', 90, 115, 1, 105), rg('out', 'Relet fixed, $ a day', 10000, 60000, 100, 33000), rg('feu', 'Box FFA buyer, $ per box', 1000, 8000, 10, 3900), rg('feuavg', 'Box outturn, $ per box', 1000, 10000, 10, 4500), rg('boxes', 'Boxes', 100, 10000, 100, 3000)], { ev: true, d: 'F9: 105% of a $30,000 index is $31,500 against a $33,000 relet: $547,500 a year. F10: 3,000 boxes at $3,900; at $4,500, +$1.8m.' });
    u.on(v => { const hire = v.idx * v.m / 100;
      u.out([[usd(hire) + '/day', 'index-linked hire'], [usd((v.out - hire) * 365), 'relet margin a year', v.out > hire ? 'up' : 'down'], [usd(v.boxes * (v.feuavg - v.feu)), 'container FFA P&L']]);
      u.verdict('Index-linked hire moves rate risk to the charterer; the house hedges the index with FFAs and keeps the fixed relet margin.'); });
  };
  W.fracct = (h) => {
    const u = build(h, 'Accounting: hedge or trading book', [rg('mtm', 'FFA mark-to-market, $m', -20, 20, .1, 3), rg('eff', 'Hedge effectiveness, %', 0, 100, 5, 85)], { d: 'Under IFRS 9 a designated cash-flow hedge puts the effective part in reserves until the voyage hits profit and loss. Banks hold FFAs at fair value through profit and loss.' });
    u.on(v => { const oci = v.mtm * v.eff / 100;
      u.out([[usd(oci, 2) + 'm', 'client: to hedge reserve'], [usd(v.mtm - oci, 2) + 'm', 'client: to profit and loss now'], [usd(-v.mtm, 2) + 'm', 'bank: profit and loss (other side, before hedges)']]);
      u.verdict('Without hedge accounting a perfectly hedged miner shows volatile profits. Document the hedge at inception.'); });
  };
  W.frvar = (h) => {
    const u = build(h, 'VaR and stress for a freight book', [rg('lots', 'Day-lots (short)', 10, 3000, 10, 720), rg('px', 'Price, $ a day', 5000, 80000, 100, 30000), rg('vol', 'Volatility, %', 10, 150, 1, 45), rg('up', 'Up stress, %', 0, 200, 5, 80), rg('rw', 'FRTB risk weight, %', 0, 100, 5, 80)], { ev: true, d: '720 day-lots at $30,000 and 45%: VaR about $1.43m; a +80% spike loses $17.28m. FRTB freight risk weight 80%.' });
    u.on(v => { const n = v.lots * v.px, var99 = 2.326 * n * v.vol / 100 / Math.sqrt(252);
      u.out([[usd(n), 'exposure'], [usd(var99), 'one-day 99% VaR'], [usd(-n * v.up / 100), 'up-stress P&L', 'down'], [usd(n * v.rw / 100), 'standardised capital charge (single position)'], [f(n * v.up / 100 / var99, 1) + '×', 'stress over VaR']]);
      u.verdict('Freight stress losses run ten times VaR or more. Limits and capital should follow the stress.'); });
  };

  /* ---------- Crises and QIS ---------- */
  W.frcrisis = (h) => {
    const E = { 1: ['2008 crash', 11793, 663], 2: ['2016 trough', 1200, 290], 3: ['2019 COSCO spike (VLCC)', 30000, 300391], 4: ['2021 BDI high', 1300, 5650], 5: ['2026 TD3C record', 50000, 1413000] };
    const u = build(h, 'Freight crises compared', [sel('e', 'Episode', '1', Object.keys(E).map(k => [k, E[k][0]]))], { ev: true, d: 'Start and peak or trough levels (BDI points or $ a day). Start levels for 2016, 2019, 2021 and 2026 are approximate.' });
    u.on(v => { const e = E[v.e];
      u.out([[f(e[1]), 'start'], [f(e[2]), 'peak or trough'], [sgn((e[2] / e[1] - 1) * 100, 0) + '%', 'move', e[2] > e[1] ? 'up' : 'down']]);
      u.verdict('Every crisis came from a mismatch the supply curve could not absorb: demand stopping, ships arriving, or capacity removed overnight.'); });
  };
  W.frcrash = (h) => {
    const u = build(h, '2008: replay the crash', [rg('lots', 'Long Capesize day-lots', 0, 2000, 10, 360), rg('ent', 'Entry, $ a day', 50000, 230000, 1000, 180000), rg('ex', 'Exit, $ a day', 2000, 200000, 1000, 8000)], { ev: true, d: 'The BDI fell from 11,793 on 20 May to 663 on 5 December 2008. Capesize rates near $200,000 fell below $10,000 (illustrative levels).' });
    u.on(v => { u.out([[usd(v.lots * (v.ex - v.ent)), 'P&L on the long', 'down'], [pc((v.ex / v.ent - 1) * 100, 0), 'move']]);
      u.verdict('Credit and letters of credit froze, cargoes stopped and a record orderbook kept delivering. Counterparties to FFAs and charters also defaulted: clearing grew from here.'); });
  };
  W.frglut = (h) => {
    const u = build(h, '2016: when the glut arrived', [rg('g', 'Fleet growth, %', 0, 15, .5, 10), rg('d', 'Demand growth, %', -3, 10, .5, 2), rg('scr', 'Scrapping, %', 0, 6, .5, 3.5)], { d: 'Ships ordered 2007–11 delivered into weak demand; the BDI hit 290 on 10 February 2016. Illustrative growth rates.' });
    u.on(v => { const gap = v.d - (v.g - v.scr);
      u.out([[sgn(gap, 1) + ' pts', 'demand minus net supply', gap > 0 ? 'up' : 'down'], [gap < -3 ? 'deep glut' : gap < 0 ? 'oversupply' : 'balance', 'state']]);
      u.verdict('Only scrapping and an end to ordering cleared the glut, setting up the 2021 boom.'); });
  };
  W.frcosco = (h) => {
    const u = build(h, '2019 and 2020: sanctions and floating storage', [rg('cut', 'VLCC fleet removed, %', 0, 20, .5, 5), rg('stor', 'Fleet used as floating storage, %', 0, 20, .5, 0), rg('u0', 'Utilisation before, %', 80, 95, .5, 89)], { ev: true, d: 'US sanctions on COSCO units on 25 September 2019 sent VLCC earnings to about $300,000 a day by 11 October. In April 2020 storage demand did the same.' });
    u.on(v => { const u1 = Math.min(99, v.u0 / (1 - (v.cut + v.stor) / 100)), r = x => 15000 + 2500 / (1 - x / 100);
      u.out([[pc(u1, 1), 'new utilisation'], [usd(r(v.u0)) + '/day', 'rate before (illustrative)'], [usd(r(u1)) + '/day', 'rate after', 'up']]);
      u.verdict('Remove a few percent of a tight fleet and rates multiply. Sanctions and storage act like instant scrapping.'); });
  };
  W.frbox21 = (h) => {
    const u = build(h, '2021: the container boom', [rg('dem', 'Demand rise, %', 0, 20, .5, 8), rg('cong', 'Ships stuck in congestion, %', 0, 20, .5, 10), rg('base', 'Pre-crisis rate, $ per box', 1000, 3000, 50, 1500)], { d: 'Goods demand rose in lockdown while port congestion idled ships; the Ever Given blocked Suez for six days in March 2021. Illustrative.' });
    u.on(v => { const tight = v.dem + v.cong, rate = v.base * Math.exp(tight / 8);
      u.out([[pc(tight, 1), 'effective shortage'], [usd(rate), 'rate per box'], [f(rate / v.base, 1) + '×', 'multiple']]);
      u.verdict('Container rates rose several-fold and collapsed in 2022–23 as congestion cleared and new ships arrived.'); });
  };
  W.frhormuz = (h) => {
    const u = build(h, '2026 Hormuz: war risk and the million-dollar VLCC', [rg('ws', 'TD3C Worldscale', 50, 1300, 1, 798.6), rg('war', 'War-risk, % of hull', 0, 1, .005, .3), rg('hull', 'Hull value, $m', 100, 250, 1, 214.2), rg('q', 'Cargo, t', 200000, 300000, 1000, 270000)], { ev: true, d: 'Strait closed 28 February 2026; blockade 13 April; lifted 18 June and reinstated 14 July. TD3C record about $1.413m a day on 15 October; war risk rose from 0.125% to 0.2–0.4%.' });
    u.on(v => { const fr = v.ws / 100 * 20.21 * v.q, wr = v.war / 100 * v.hull * 1e6;
      u.out([[usd(fr / 1e6, 2) + 'm', 'freight per cargo'], [usd(wr), 'war-risk premium'], [usd((fr + wr) / v.q / 7.33, 2), 'all-in per barrel']]);
      u.verdict('Closure cut flows from 21.6 to 4.9m barrels a day and stranded about 1,000 ships: capacity vanished and rates went vertical.'); });
  };
  W.frstress = (h) => {
    const u = build(h, 'Crisis playbook: test your book', [rg('lng', 'Net day-lots (+ long, − short)', -2000, 2000, 10, -720), rg('px', 'Price, $ a day', 5000, 80000, 100, 30000), rg('cash', 'Cash for margin, $m', 0, 50, .5, 5)], { d: 'Run the four stresses and compare with available cash for margin.' });
    u.on(v => { const s = [-.6, .3, .8, -.9].map(m => v.lng * v.px * m), worst = Math.min(...s);
      u.out([[usd(s[0]), '−60%'], [usd(s[1]), '+30%'], [usd(s[2]), '+80%'], [usd(worst), 'worst case'], [worst + v.cash * 1e6 < 0 ? 'short of cash' : 'survives', 'margin check', worst + v.cash * 1e6 < 0 ? 'down' : 'up']]);
      u.verdict('Survival is about funding the margin through the move, not about being right at the end.'); });
  };
  W.frqis = (h) => {
    const u = build(h, 'Freight index: roll yield', [rg('sp', 'Spot, $ a day', 5000, 80000, 1, 46003), rg('fw', 'Next quarter FFA, $ a day', 5000, 80000, 50, 28400), rg('real', 'Spot in three months, $ a day', 5000, 80000, 100, 30000)], { ev: true, d: 'Long FFA index rolled quarterly. Mid-December 2026: spot $46,003, Q1 $28,400.' });
    u.on(v => { const roll = v.sp - v.fw, pl = v.real - v.fw;
      u.out([[usd(roll) + '/day', 'backwardation'], [usd(pl) + '/day', 'long FFA P&L', pl >= 0 ? 'up' : 'down'], [pc(pl / v.fw * 100, 1), 'return on the quarter']]);
      u.verdict('Long freight earns the backwardation only if spot falls less than the curve predicts.'); });
  };
})();
