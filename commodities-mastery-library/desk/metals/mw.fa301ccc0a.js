/* Metals desk widgets. Defaults are mid-December 2026 readings cited in the primer; everything else is illustrative. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const plot = o => { if (!window.DeskPlot) return ''; const nw = window.innerWidth < 600, q = nw && !o.w ? Object.assign({}, o, { w: 360, h: Math.round((o.h || 260) * 1.1), xt: Math.min(o.xt || 6, 4), xf: o.xf || (x => Math.abs(x) >= 10000 ? f(x / 1000, Math.abs(x) % 1000 ? 1 : 0) + 'k' : f(x)) }) : o, W0 = q.w || 640;
    /* keep every label inside the chart box: labels that would cross the right edge are right-aligned to it */
    return window.DeskPlot(q).replace(/<text x="([\d.]+)" y="([\d.-]+)"( text-anchor="middle")?>([^<]*)<\/text>/g, (m, x, y, mid, t) => { const half = mid ? 0.5 : 1, wd = t.length * 6.6; return (+x + wd * half > W0 - 2) ? `<text x="${W0 - 2}" y="${y}" text-anchor="end">${t}</text>` : m; }); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d));
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), muted: css('--muted') });
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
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
      on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); host.addEventListener('change', run); run(); },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }
  const bars = (rows, unit) => { const mx = Math.max(...rows.map(r => Math.abs(r[1])), 1e-9); return `<div class="mtbars">${rows.map(r => `<div style="display:grid;grid-template-columns:minmax(6rem,34%) 1fr;gap:.5rem;align-items:center;margin:.25rem 0"><span class="small">${esc(r[0])}</span><span style="display:flex;align-items:center;gap:.4rem;min-width:0"><i style="display:block;height:.9rem;width:${Math.max(1, 70 * Math.abs(r[1]) / mx)}%;background:${r[2] || C().teal};border-radius:2px"></i><b class="small" style="white-space:nowrap">${r[3] || f(r[1]) + (unit || '')}</b></span></div>`).join('')}</div>`; };

  /* Units and contract conversion */
  W.mt_units = (h) => {
    const u = build(h, 'Units and contract sizes', [{ k: 'm', l: 'Metal', type: 'sel', v: 'cu', o: [['cu', 'Copper'], ['al', 'Aluminium'], ['ni', 'Nickel'], ['li', 'Lithium carbonate']] }, { k: 't', l: 'Tonnes to convert', type: 'num', v: 1000 }, { k: 'px', l: 'Price, $ a tonne (blank uses the reading)', type: 'num', v: 0 }],
      { ev: true, d: 'One tonne is 2,204.62 lb. LME lots: copper 25 t, aluminium 25 t, nickel 6 t. COMEX copper is 25,000 lb. GFEX lithium carbonate is 1 t a lot, CME lithium hydroxide 1 t. Readings: copper cash $11,696 (14 Dec), aluminium cash $3,071, nickel cash $15,025, carbonate $13,039 (87,250 yuan).' });
    const M = { cu: { px: 11696, lme: 25, x: 'COMEX 25,000 lb', xs: 25000 / 2204.62 }, al: { px: 3071, lme: 25, x: 'SHFE 5 t', xs: 5 }, ni: { px: 15025, lme: 6, x: 'SHFE 1 t', xs: 1 }, li: { px: 13039, lme: 0, x: 'GFEX 1 t', xs: 1 } };
    u.on(v => { const m = M[v.m], px = v.px > 0 ? v.px : m.px;
      u.out([[f(v.t * 2204.62, 0), 'pounds'], [usd(px / 2204.62, 4), 'price per pound'], [m.lme ? f(v.t / m.lme, 1) : 'n/a', 'LME lots'], [f(v.t / m.xs, 1), m.x + ' lots'], [usd(v.t * px / 1e6, 2) + 'm', 'notional']]);
      u.verdict(v.m === 'cu' ? `COMEX copper at $${f(px / 2204.62, 4)} a pound equals $${f(px)} a tonne. Always convert before comparing LME and COMEX.` : v.m === 'li' ? 'Lithium is quoted per tonne of carbonate or hydroxide, or per tonne of lithium carbonate equivalent (LCE); spodumene is quoted per tonne of SC6 concentrate.' : 'Check the lot size before sizing a hedge; nickel lots are a quarter of copper lots by weight.'); });
  };

  /* LME prompt dates */
  W.mt_prompt = (h) => {
    const u = build(h, 'LME prompt date finder', [{ k: 'd', l: 'Days from today to your prompt', min: 0, max: 400, s: 1, v: 92 }, { k: 'a', l: 'Long position, lots', type: 'num', v: 40 }, { k: 'b', l: 'Short position one day later, lots', type: 'num', v: 40 }],
      { ev: true, d: 'Daily prompts run from cash (T+2) to 3 months; weekly Wednesdays to 6 months; third Wednesdays to 123 months. Positions on different prompts do not net.' });
    u.on(v => { const today = new Date(Date.UTC(2026, 11, 16)); const p = new Date(today.getTime() + v.d * 864e5); const dow = p.getUTCDay();
      const zone = v.d <= 2 ? 'cash' : v.d <= 92 ? 'daily prompt zone' : v.d <= 183 ? 'weekly (Wednesday) zone' : 'monthly (third Wednesday) zone';
      let ok = dow > 0 && dow < 6; if (v.d > 92 && v.d <= 183) ok = dow === 3; if (v.d > 183) ok = dow === 3 && p.getUTCDate() >= 15 && p.getUTCDate() <= 21;
      const net = v.a - v.b;
      u.out([[p.toISOString().slice(0, 10), 'calendar date'], [zone, 'part of the curve'], [ok ? 'Yes' : 'No', 'valid prompt on that date', ok ? 'up' : 'down'], [f(v.a) + ' / ' + f(v.b), 'long / short lots'], [f(Math.abs(net)), 'net lots if on the same date']]);
      u.verdict(ok ? 'Valid prompt. To be flat, the opposite trade must sit on exactly this date; one day apart leaves two open positions and a spread exposure.' : 'Not a valid prompt: move to the nearest business day (daily zone), Wednesday (weekly zone) or third Wednesday (monthly zone).'); });
  };

  /* Arbitrage LME vs SHFE / COMEX */
  W.mt_arb = (h) => {
    const u = build(h, 'Import arbitrage: LME to Shanghai', [{ k: 'lme', l: 'LME 3M copper, $', min: 8000, max: 15000, s: 1, v: 11490 }, { k: 'fx', l: 'Yuan per dollar', min: 6.5, max: 7.6, s: .001, v: 7.04 }, { k: 'shfe', l: 'SHFE copper, yuan', min: 60000, max: 120000, s: 10, v: 92000 }, { k: 'prem', l: 'Yangshan premium, $', min: 0, max: 600, s: 1, v: 422 }, { k: 'vat', l: 'VAT, %', min: 0, max: 17, s: .5, v: 13 }],
      { ev: true, d: 'Import cost in yuan = (LME + Yangshan premium) × exchange rate × (1 + VAT) + charges. Yangshan was $420–425 in mid-December 2026; the primer quotes an arb of about $39. SHFE and exchange rate inputs are illustrative.' });
    u.on(v => { const cost = (v.lme + v.prem) * v.fx * (1 + v.vat / 100) + 200, arb = (v.shfe - cost) / v.fx / (1 + v.vat / 100);
      u.out([[f(cost, 0) + ' yuan', 'landed import cost'], [usd(arb, 0), 'arbitrage a tonne', arb > 0 ? 'up' : 'down'], [arb > 0 ? 'open' : 'closed', 'import window']]);
      u.chart(bars([['SHFE price', v.shfe, C().navy, f(v.shfe) + ' yuan'], ['Landed cost', cost, C().gold, f(cost, 0) + ' yuan']]));
      u.verdict(arb > 0 ? 'Shanghai pays more than landed cost: importers buy LME, sell SHFE and ship. Bonded stocks fall, LME stocks follow.' : 'Window shut: Chinese metal stays at home or is exported, and LME stocks can rise.'); });
  };

  /* Cost curve */
  W.mt_costcurve = (h, q) => {
    const u = build(h, 'Cost curve and price support', [{ k: 'm', l: 'Metal', type: 'sel', v: (q && q.m) || 'cu', o: [['cu', 'Copper'], ['ni', 'Nickel'], ['al', 'Aluminium']] }, { k: 'dem', l: 'Demand, % of capacity', min: 70, max: 100, s: 1, v: 92 }, { k: 'ch', l: 'Price change from the December reading, %', min: -50, max: 50, s: 1, v: 0 }],
      { d: 'Stylised cost curves: sites ranked from cheapest to dearest by all-in sustaining cost. The marginal tonne needed to meet demand sets the floor over the cycle. Starting prices are the mid-December 2026 cash readings: copper $11,696, nickel $15,025, aluminium $3,071.' });
    const CU = { cu: [[10, 3500], [25, 5000], [45, 6200], [65, 7300], [80, 8400], [90, 9500], [100, 12000]], ni: [[25, 9000], [50, 11500], [70, 13500], [85, 15500], [93, 17500], [100, 22000]], al: [[20, 1700], [45, 2000], [65, 2250], [80, 2450], [90, 2650], [100, 3000]] }, PX = { cu: 11696, ni: 15025, al: 3071 };
    u.on(v => { const c = CU[v.m], px = PX[v.m] * (1 + v.ch / 100), pts = []; let x0 = 0; c.forEach(s => { pts.push([x0, s[1]], [s[0], s[1]]); x0 = s[0]; });
      const marg = c.find(s => s[0] >= v.dem)[1]; let prev = 0, ok = 0; c.forEach(s => { if (s[1] <= px) ok = s[0]; prev = s[0]; });
      u.out([[usd(marg), 'cost of the marginal tonne'], [usd(px), 'price'], [usd(px - marg), 'margin of the marginal producer', px > marg ? 'up' : 'down'], [f(100 - ok, 0) + '%', 'capacity under water at this price']]);
      u.chart(plot({ h: 220, series: [{ pts, c: C().navy, l: 'Cost curve' }], hlines: [[px, 'price', C().gold]], vlines: [[v.dem, 'demand']], xl: 'cumulative capacity, %', yf: x => '$' + f(x / 1000, 1) + 'k', legend: 1, alt: 'Cost curve' }));
      u.verdict(px < marg ? 'Price below the marginal cost: expect curtailments, which is how the curve supports price. Indonesian nickel shows the floor itself can move down.' : 'Price above the marginal cost: high-cost supply is profitable and new projects are encouraged.'); });
  };

  /* Physical premiums */
  W.mt_premium = (h, q) => {
    const u = build(h, 'All-in delivered price', [{ k: 'r', l: 'Region', type: 'sel', v: (q && q.r) || 'mw', o: [['mw', 'US Midwest (aluminium)'], ['rd', 'Rotterdam duty-paid (aluminium)'], ['jp', 'Japan quarterly (aluminium)'], ['ys', 'Yangshan (copper)']] }, { k: 'lme', l: 'LME price, $ (copper for Yangshan)', min: 1500, max: 15000, s: 1, v: (q && q.r) === 'ys' ? 11696 : 3071 }, { k: 't', l: 'Tonnes a month', type: 'num', v: 2000 }],
      { ev: true, d: 'Delivered price = LME + regional premium. Mid-December 2026: Midwest $1,910.73 a tonne (about 86.7 c/lb), Rotterdam duty-paid $309.44, Japan Q4 $255, Yangshan copper $420–425.' });
    const P = { mw: 1910.73, rd: 309.44, jp: 255, ys: 422.5 };
    u.on(v => { const lme = v.r === 'ys' && v.lme < 5000 ? 11696 : v.r !== 'ys' && v.lme > 5000 ? 3071 : v.lme, p = P[v.r], all = lme + p;
      u.out([[usd(p, 2), 'premium a tonne'], [usd(all, 2), 'all-in price'], [f(100 * p / all, 1) + '%', 'premium share of cost'], [usd(all * v.t / 1e6, 2) + 'm', 'monthly bill']]);
      u.chart(bars([['LME', lme, C().navy, usd(lme)], ['Premium', p, C().gold, usd(p, 2)]]));
      u.verdict(v.r === 'mw' ? 'With the 50% US tariff, the Midwest premium is now more than half the LME price: an LME-only hedge leaves most of the cost open. Hedge it with CME AUP futures or a premium swap.' : 'The premium is a separate price; it moves with tariffs, freight, sanctions and local stocks, not with LME.'); });
  };

  /* TC/RC and concentrate payables */
  W.mt_tcrc = (h) => {
    const u = build(h, 'Concentrate invoice: TC/RCs and payables', [{ k: 'cu', l: 'Copper in concentrate, %', min: 15, max: 40, s: .5, v: 26 }, { k: 'px', l: 'LME copper, $', min: 6000, max: 15000, s: 1, v: 11696 }, { k: 'tc', l: 'Treatment charge, $ a dry tonne', min: -200, max: 120, s: 1, v: 0 }, { k: 'rc', l: 'Refining charge, c/lb', min: -20, max: 12, s: .1, v: 0 }, { k: 'pen', l: 'Penalties (arsenic etc.), $ a dmt', min: 0, max: 60, s: 1, v: 5 }],
      { ev: true, d: 'Value a dry tonne = payable copper × price − TC − RC − penalties. Payable is usually 96.5% of contained copper with a 1-unit minimum deduction. 2026 benchmark TC/RC was $0 and 0 c/lb; spot TCs fell to −$188.36 in December.' });
    u.on(v => { const pay = Math.min(v.cu * .965, v.cu - 1) / 100, rev = pay * v.px, rc = pay * 2204.62 * v.rc / 100, net = rev - v.tc - rc - v.pen;
      u.out([[f(pay * 1000, 1) + ' kg', 'payable copper a dmt'], [usd(rev, 0), 'gross value'], [usd(v.tc + rc, 0), 'TC plus RC to smelter', v.tc + rc > 0 ? 'up' : 'down'], [usd(net, 0), 'miner receives a dmt']]);
      u.verdict(v.tc <= 0 ? 'Zero or negative TCs mean the miner is paid more than the metal value: smelters live on by-products (sulphuric acid, gold, silver) and free metal. That is the 2024–2026 squeeze.' : 'Positive TCs pay the smelter. They rise when concentrate is plentiful.'); });
  };

  /* Smelter economics */
  W.mt_smelter = (h) => {
    const u = build(h, 'Aluminium smelter margin', [{ k: 'lme', l: 'LME aluminium, $', min: 1500, max: 4000, s: 1, v: 3071 }, { k: 'prem', l: 'Premium received, $', min: 0, max: 2000, s: 1, v: 309 }, { k: 'alu', l: 'Alumina, $ a tonne', min: 250, max: 800, s: 1, v: 403.59 }, { k: 'pw', l: 'Power, $ a MWh', min: 10, max: 200, s: 1, v: 45 }, { k: 'oth', l: 'Carbon, labour and other, $', min: 300, max: 1200, s: 10, v: 650 }],
      { ev: true, d: 'Per tonne: 1.93 t alumina and about 14.5 MWh of power, plus carbon anodes, labour and maintenance. Alumina was $403.59 in December 2026. Power price is illustrative.' });
    u.on(v => { const ca = 1.93 * v.alu, cp = 14.5 * v.pw, cost = ca + cp + v.oth, rev = v.lme + v.prem, m = rev - cost;
      u.out([[usd(ca), 'alumina'], [usd(cp), 'power'], [usd(cost), 'cash cost'], [usd(m), 'margin a tonne', m > 0 ? 'up' : 'down']]);
      u.chart(bars([['Alumina', ca, C().gold, usd(ca)], ['Power', cp, C().navy, usd(cp)], ['Other', v.oth, C().muted, usd(v.oth)], ['Revenue', rev, C().teal, usd(rev)]]));
      u.verdict(m < 0 ? 'Negative cash margin: expect pot-line curtailments, starting with smelters on spot power.' : `Each $10 a MWh adds about ${usd(145)} a tonne: aluminium is frozen electricity.`); });
  };

  /* Stainless steel and nickel units */
  W.mt_steel = (h) => {
    const u = build(h, 'Stainless steel and nickel demand', [{ k: 'ss', l: 'Stainless output, Mt', min: 40, max: 80, s: .5, v: 62 }, { k: 'sh', l: 'Share in 300 series, %', min: 30, max: 70, s: 1, v: 55 }, { k: 'ev', l: 'EV battery nickel, kt', min: 200, max: 900, s: 10, v: 480 }],
      { d: 'Rough sizing: 300-series stainless holds about 8% nickel, other grades about 1%. Most stainless nickel comes as class 2 (NPI, ferronickel), most battery nickel as class 1 or intermediates (MHP, matte).' });
    u.on(v => { const s3 = v.ss * v.sh / 100 * .08 * 1000, so = v.ss * (1 - v.sh / 100) * .01 * 1000, tot = s3 + so + v.ev + 450;
      u.out([[f(s3 + so, 0) + ' kt', 'nickel in stainless'], [f(v.ev, 0) + ' kt', 'batteries'], [f(tot, 0) + ' kt', 'total with alloys and plating (450 kt)'], [f(100 * (s3 + so) / tot, 0) + '%', 'stainless share']]);
      u.chart(bars([['Stainless', s3 + so, C().navy, f(s3 + so, 0) + ' kt'], ['Batteries', v.ev, C().teal, f(v.ev) + ' kt'], ['Other', 450, C().muted, '450 kt']]));
      u.verdict('Stainless still dominates, so Chinese steel mills set nickel demand; batteries set the growth and the class 1 premium.'); });
  };

  /* Stocks and days of use */
  W.mt_stocks = (h) => {
    const u = build(h, 'Visible stocks and days of use', [{ k: 'lme', l: 'LME copper stocks, t', type: 'num', v: 332850 }, { k: 'cx', l: 'COMEX copper, short tons', type: 'num', v: 753165 }, { k: 'sh', l: 'SHFE copper, t', type: 'num', v: 40060 }, { k: 'can', l: 'Cancelled warrants, % of LME', min: 0, max: 80, s: 1, v: 20 }, { k: 'use', l: 'World use, Mt a year', min: 20, max: 35, s: .1, v: 27.5 }],
      { ev: true, d: 'MetalPilot, 11 December 2026: LME 332,850 t, COMEX 753,165 short tons, SHFE 40,060 t, together 14.4 days of world use. Cancelled-warrant share and world use are illustrative inputs.' });
    u.on(v => { const cx = v.cx * .9072, tot = v.lme + cx + v.sh, days = tot / (v.use * 1e6 / 365), ow = v.lme * (1 - v.can / 100);
      u.out([[f(tot, 0) + ' t', 'visible stocks'], [f(days, 1), 'days of world use'], [f(ow, 0) + ' t', 'LME on-warrant (available)'], [f(100 * cx / tot, 0) + '%', 'share in COMEX']]);
      u.chart(bars([['COMEX', cx, C().bad, f(cx, 0) + ' t'], ['LME', v.lme, C().teal, f(v.lme) + ' t'], ['SHFE', v.sh, C().gold, f(v.sh) + ' t']]));
      u.verdict(v.can > 40 ? 'A high cancelled share means metal is queued to leave: the spread to cash tightens first.' : 'Days of use under three weeks is tight for copper, but most visible metal is in the US behind the tariff, not where China buys.'); });
  };

  /* Position size */
  W.mt_size = (h) => {
    const u = build(h, 'Volatility-based position size', [{ k: 'm', l: 'Contract', type: 'sel', v: 'cu', o: [['cu', 'LME copper (25 t)'], ['al', 'LME aluminium (25 t)'], ['ni', 'LME nickel (6 t)']] }, { k: 'lim', l: 'Daily risk limit, $', type: 'num', v: 250000 }, { k: 'vol', l: 'Implied volatility, %', min: 10, max: 80, s: .1, v: 29.6 }, { k: 'sd', l: 'Standard deviations', min: 1, max: 3, s: .5, v: 2 }],
      { ev: true, d: 'Daily move = price × volatility ÷ √252. Copper three-month at-the-money implied was 29.6% in mid-December 2026; CME copper CVOL 30.52.' });
    const M = { cu: [11490.5, 25], al: [2714.5, 25], ni: [15230, 6] };
    u.on(v => { const [px, lot] = M[v.m], dm = px * v.vol / 100 / Math.sqrt(252), n = v.lim / (v.sd * dm * lot);
      u.out([[usd(dm, 0), 'one-day move a tonne'], [f(n, 1), 'lots allowed'], [f(n * lot, 0) + ' t', 'tonnes'], [usd(n * lot * px / 1e6, 1) + 'm', 'notional']]);
      u.verdict(`Doubling volatility halves the size to ${f(n / 2, 1)} lots. In March 2022 nickel volatility exceeded 100%, so a fixed-lot book was many times oversized.`); });
  };

  /* Carry */
  W.mt_carry = (h) => {
    const u = build(h, 'Cash–3s spread and full carry', [{ k: 'c', l: 'Cash price, $', min: 1500, max: 16000, s: 1, v: 12007 }, { k: 'sp', l: 'Cash–3M spread, $ (− contango, + backwardation)', min: -400, max: 800, s: .5, v: -48.5 }, { k: 'r', l: 'Funding rate, %', min: 0, max: 8, s: .05, v: 4.15 }, { k: 'rent', l: 'Warehouse rent, $ a tonne a day', min: 0, max: 1, s: .01, v: .5 }],
      { ev: true, d: 'Full carry for 3 months = cash × rate × 91/360 + rent × 91. Copper cash–3M was −$48.5 on 11 December 2026; aluminium was in steep backwardation (cash $3,071, 3M $2,714.50).' });
    u.on(v => { const fc = v.c * v.r / 100 * 91 / 360 + v.rent * 91, cont = -v.sp, pct = 100 * cont / fc;
      u.out([[usd(fc, 1), 'full carry, 3 months'], [usd(cont, 1), 'contango paid'], [f(pct, 0) + '%', 'share of full carry'], [sgn(v.sp / v.c * 400, 2) + '%', 'annual roll yield for a long', v.sp > 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 200, series: [{ pts: [[0, v.c], [3, v.c - v.sp]], c: C().navy, l: 'Curve' }, { pts: [[0, v.c], [3, v.c + fc]], c: C().gold, dash: '5 4', l: 'Full carry' }], legend: 1, xl: 'months', yf: x => '$' + f(x, 0), alt: 'Carry' }));
      u.verdict(v.sp > 0 ? 'Backwardation: the market pays to have metal now. Lenders of metal earn the spread; shorts pay to roll.' : pct > 80 ? 'Near full carry: metal is plentiful and cash-and-carry trades are open.' : 'Mild contango below full carry: no free storage trade.'); });
  };

  /* Lending rules */
  W.mt_lending = (h) => {
    const u = build(h, 'LME lending rules and a squeeze', [{ k: 'dom', l: 'Dominant holding, % of stocks', min: 30, max: 100, s: 1, v: 80 }, { k: 'old', l: 'Use 2026 rule set', type: 'sel', v: 'new', o: [['new', 'New: lend at 30%+, cap 0.5% a day'], ['old', 'Old: lend at 50%+, cap 1% a day']] }, { k: 'px', l: 'Cash price, $', min: 1500, max: 15000, s: 1, v: 3071 }],
      { ev: true, d: 'The LME tightened its lending rules for aluminium in 2026: holders above 30% (previously 50%) of available stock must lend at a backwardation capped at 0.5% (previously 1%) of price a day.' });
    u.on(v => { const thr = v.old === 'new' ? 30 : 50, cap = v.old === 'new' ? .5 : 1, must = Math.max(0, v.dom - thr), mx = v.px * cap / 100;
      u.out([[f(thr) + '%', 'lending threshold'], [f(must) + '%', 'share of stock that must be lent'], [usd(mx, 2), 'maximum tom-next backwardation a day'], [usd(mx * 91, 0), 'maximum over 3 months']]);
      u.verdict(must > 0 ? 'The holder must lend overnight at no more than the cap: this limits how far a dominant long can squeeze shorts.' : 'Below the threshold: no lending obligation.'); });
  };

  /* COMEX–LME */
  W.mt_comex = (h) => {
    const u = build(h, 'COMEX–LME copper spread and the tariff', [{ k: 'hg', l: 'COMEX copper, $ a pound', min: 3, max: 7, s: .0005, v: 5.235 }, { k: 'lme', l: 'LME 3M, $ a tonne', min: 8000, max: 15000, s: 1, v: 11490.5 }, { k: 'tar', l: 'Expected tariff on refined copper, %', min: 0, max: 50, s: 1, v: 0 }, { k: 'fr', l: 'Freight and finance to US, $ a tonne', min: 50, max: 600, s: 5, v: 250 }],
      { ev: true, d: 'HGZ26 settled $5.2350 a pound, LME 3M $11,490.50 (mid-December 2026). COMEX stocks rose to 753,165 short tons as traders shipped metal ahead of possible tariffs. Tariff and freight inputs are illustrative.' });
    u.on(v => { const hg = v.hg * 2204.62, sp = hg - v.lme, fair = v.lme * v.tar / 100 + v.fr, edge = sp - fair;
      u.out([[usd(hg, 0), 'COMEX in $ a tonne'], [usd(sp, 0), 'COMEX premium over LME'], [usd(fair, 0), 'premium justified by tariff and freight'], [usd(edge, 0), 'arbitrage left', edge > 0 ? 'up' : 'down']]);
      u.verdict(edge > 0 ? 'Shipping to the US still pays: metal keeps flowing to COMEX and tightens the rest of the world.' : 'Spread below shipping cost: the flow stops and US stocks are stranded if tariffs do not arrive.'); });
  };

  /* TAPO / average pricing */
  W.mt_tapo = (h) => {
    const u = build(h, 'Monthly average price and TAPO', [{ k: 's', l: 'Starting price, $', min: 8000, max: 15000, s: 1, v: 11696 }, { k: 'vol', l: 'Volatility, %', min: 10, max: 60, s: 1, v: 30 }, { k: 'k', l: 'Option strike, $', min: 8000, max: 15000, s: 10, v: 11700 }, { k: 'seed', l: 'Scenario', min: 1, max: 30, s: 1, v: 7 }],
      { d: 'A TAPO (traded average price option) settles on the monthly average of LME cash official prices. Averaging cuts volatility by about √3, so an average option costs roughly 58% of a standard one.' });
    u.on(v => { const r = rng(v.seed * 97), pts = []; let p = v.s; for (let i = 1; i <= 21; i++) { p *= Math.exp(v.vol / 100 / Math.sqrt(252) * gauss(r)); pts.push([i, p]); }
      const avg = pts.reduce((a, b) => a + b[1], 0) / 21, last = pts[20][1];
      u.out([[usd(avg, 0), 'monthly average'], [usd(last, 0), 'last day'], [usd(Math.max(0, avg - v.k), 0), 'average call pays'], [usd(Math.max(0, last - v.k), 0), 'standard call pays']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'Cash official' }, { pts: [[1, avg], [21, avg]], c: C().gold, dash: '5 4', l: 'Average' }], hlines: [[v.k, 'strike']], legend: 1, xl: 'trading day', yf: x => '$' + f(x, 0), alt: 'Average price path' }));
      u.verdict('Fabricators and miners price on monthly averages, so averages, not last-day prices, are the natural hedge. Change the scenario to see how often the two differ.'); });
  };

  /* Black-76 */
  W.mt_b76 = (h) => {
    const u = build(h, 'LME option price (Black-76)', [{ k: 'F', l: 'Futures, $', min: 8000, max: 15000, s: 1, v: 11490.5 }, { k: 'K', l: 'Strike, $', min: 8000, max: 15000, s: 50, v: 11500 }, { k: 'v', l: 'Implied volatility, %', min: 10, max: 70, s: .1, v: 29.6 }, { k: 'T', l: 'Months to expiry', min: 1, max: 24, s: 1, v: 3 }, { k: 'r', l: 'Rate, %', min: 0, max: 8, s: .05, v: 4.15 }],
      { ev: true, d: 'LME options are on futures prompts and expire on the first Wednesday of the month, two weeks before the third-Wednesday prompt. Three-month at-the-money implied volatility was 29.6% in mid-December 2026.' });
    u.on(v => { const T = v.T / 12, s = v.v / 100, d1 = (Math.log(v.F / v.K) + s * s * T / 2) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T), df = Math.exp(-v.r / 100 * T);
      const c = df * (v.F * N(d1) - v.K * N(d2)), p = df * (v.K * N(-d2) - v.F * N(-d1)), g = df * Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI) / (v.F * s * Math.sqrt(T)), vg = df * v.F * Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI) * Math.sqrt(T) / 100;
      u.out([[usd(c, 0), 'call a tonne'], [usd(p, 0), 'put a tonne'], [f(df * N(d1), 2), 'call delta'], [f(g * 1000, 3), 'gamma per $1,000'], [usd(vg, 1), 'vega per vol point']]);
      u.verdict(`A 3-month at-the-money option costs about ${f(100 * c / v.F, 1)}% of the price. That premium is why miners prefer zero-cost collars.`); });
  };

  /* Quotational period */
  W.mt_qp = (h) => {
    const u = build(h, 'Quotational-period mismatch', [{ k: 'buy', l: 'Concentrate QP, months after arrival', min: 0, max: 4, s: 1, v: 3 }, { k: 'sell', l: 'Cathode QP, months after delivery', min: 0, max: 3, s: 1, v: 1 }, { k: 't', l: 'Payable copper a month, t', type: 'num', v: 10000 }, { k: 'mv', l: 'Price move per month, $', min: -800, max: 800, s: 10, v: -300 }, { k: 'hd', l: 'Hedge the spread', type: 'sel', v: 'n', o: [['n', 'No'], ['y', 'Yes: buy buying-QP average, sell selling-QP average']] }],
      { d: 'As in K2: a custom smelter that buys concentrate on M+3 and sells cathode on M+1. With a two-month gap, a falling market means the smelter sells cathode before its feed is priced. Price path and tonnage are illustrative.' });
    u.on(v => { const gap = v.buy - v.sell, unh = -gap * v.mv * v.t, pnl = v.hd === 'y' ? 0 : unh;
      u.out([[f(gap) + ' months', 'QP gap (buy minus sell)'], [usd(unh / 1e6, 2) + 'm', 'unhedged P&L a month', unh >= 0 ? 'up' : 'down'], [usd(pnl / 1e6, 2) + 'm', 'P&L after hedge']]);
      u.verdict(gap === 0 ? 'Matching QPs: only the TC/RC margin remains.' : v.hd === 'y' ? 'The QP hedge isolates the TC/RC margin. Many smelters put a fair-value hedge on the in-process metal at the same time.' : 'Smelters should earn TC/RCs, not bet on price. An unhedged QP gap can be larger than a year of TC income.'); });
  };

  /* CTA trend */
  W.mt_cta = (h) => {
    const u = build(h, 'Trend signal and fund flow', [{ k: 'f', l: 'Fast average, days', min: 5, max: 60, s: 1, v: 20 }, { k: 's', l: 'Slow average, days', min: 40, max: 250, s: 5, v: 100 }, { k: 'seed', l: 'Price scenario', min: 1, max: 30, s: 1, v: 3 }],
      { d: 'Simulated copper path. A CTA is long when the fast moving average is above the slow one. Copper managed money was net long 23,426 lots on COMEX in mid-December 2026.' });
    u.on(v => { const r = rng(v.seed * 31), px = []; let p = 11000, dr = (r() - .5) * .002; for (let i = 0; i < 300; i++) { if (i % 80 === 0) dr = (r() - .5) * .003; p *= Math.exp(dr + .016 * gauss(r)); px.push(p); }
      const ma = n => px.map((_, i) => i < n - 1 ? null : px.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n);
      const mf = ma(v.f), ms = ma(Math.max(v.s, v.f + 1)); let pos = 0, pnl = 0, flips = 0; for (let i = 1; i < 300; i++) { if (ms[i - 1] != null) { const np = mf[i - 1] > ms[i - 1] ? 1 : -1; if (np !== pos) flips++; pos = np; pnl += pos * (px[i] - px[i - 1]); } }
      const P = (a) => a.map((y, i) => [i, y]).filter(x => x[1] != null);
      u.out([[pos > 0 ? 'Long' : 'Short', 'signal today', pos > 0 ? 'up' : 'down'], [usd(pnl, 0), 'P&L a tonne over the path', pnl >= 0 ? 'up' : 'down'], [f(flips), 'signal changes']]);
      u.chart(plot({ h: 210, series: [{ pts: P(px), c: C().navy, l: 'Price', wd: 1.4 }, { pts: P(mf), c: C().gold, l: 'Fast' }, { pts: P(ms), c: C().teal, l: 'Slow' }], legend: 1, xl: 'day', yf: x => '$' + f(x / 1000, 1) + 'k', alt: 'Trend' }));
      u.verdict('Faster averages react sooner but flip more often. When many CTAs share a signal, their flows exaggerate moves around the crossing.'); });
  };

  /* Warrant repo */
  W.mt_repo = (h) => {
    const u = build(h, 'Warrant repo and loan-to-value', [{ k: 't', l: 'Metal on warrant, t', type: 'num', v: 50000 }, { k: 'px', l: 'Aluminium price, $', min: 1500, max: 4500, s: 1, v: 2950 }, { k: 'ad', l: 'Advance rate, %', min: 50, max: 95, s: 1, v: 85 }, { k: 'sh', l: 'Price shock, %', min: -40, max: 20, s: 1, v: -10 }, { k: 'r', l: 'SOFR + spread, %', min: 2, max: 10, s: .05, v: 5.9 }],
      { d: 'Illustrative warrant repo in the spirit of K3 and K4: metal on LME warrant, an advance rate, a price shock and a 90% loan-to-value trigger. K4 uses a 65% advance and haircuts of 23% to 32%. Qingdao in 2014 showed why the bank must hold title to genuine warrants.' });
    u.on(v => { const mv = v.t * v.px, loan = mv * v.ad / 100, mv2 = mv * (1 + v.sh / 100), ltv = 100 * loan / mv2, call = Math.max(0, loan - .9 * mv2), int = loan * v.r / 100 * 91 / 360;
      u.out([[usd(mv / 1e6, 1) + 'm', 'market value'], [usd(loan / 1e6, 1) + 'm', 'cash advanced'], [f(ltv, 1) + '%', 'loan-to-value after shock', ltv > 90 ? 'down' : 'up'], [usd(call / 1e6, 1) + 'm', 'margin call'], [usd(int / 1e6, 2) + 'm', 'interest a quarter']]);
      u.verdict(ltv > 100 ? 'Under water: the bank sells the warrants unless the client tops up.' : ltv > 90 ? 'Margin call triggered: the client posts cash or more warrants.' : 'Within limits. The haircut protects the bank against price, not against fake warrants; for that it needs LMEsword title and inspections.'); });
  };

  /* QIS factor scoring */
  W.mt_qis = (h, q) => {
    const u = build(h, 'QIS factor dashboard', [{ k: 'm', l: 'Metal', type: 'sel', v: (q && q.m) || 'cu', o: [['cu', 'Copper'], ['al', 'Aluminium'], ['ni', 'Nickel'], ['li', 'Lithium']] }, { k: 'w', l: 'Weight on carry vs trend, %', min: 0, max: 100, s: 5, v: 50 }],
      { d: 'Scores translate the primer factor tables (CU.11, AL.10, NI.10, LI.10) into −2 (strongly negative) to +2 (strongly positive), using mid-December 2026 curves and prices. Not a forecast.' });
    const S = { cu: { Carry: -.5, Trend: -1, Seasonality: .5, Value: 0, 'Volatility premium': 1 }, al: { Carry: 2, Trend: 0, Seasonality: 0, Value: 1, 'Volatility premium': 1 }, ni: { Carry: -1, Trend: -.5, Seasonality: 0, Value: 0, 'Volatility premium': .5 }, li: { Carry: 0, Trend: -1, Seasonality: 0, Value: .5, 'Volatility premium': .5 } };
    u.on(v => { const s = S[v.m], comb = s.Carry * v.w / 100 + s.Trend * (1 - v.w / 100);
      u.out([[sgn(s.Carry, 1), 'carry'], [sgn(s.Trend, 1), 'trend'], [sgn(comb, 2), 'blended signal', comb >= 0 ? 'up' : 'down']]);
      u.chart(bars(Object.entries(s).map(([k, x]) => [k, x || .02, x >= 0 ? C().teal : C().bad, sgn(x, 1)])));
      u.verdict(v.m === 'al' ? 'Aluminium has the strongest carry: a long collects a steep backwardation, but spreads are dangerous in a squeeze.' : v.m === 'li' ? 'Lithium futures are young and illiquid; capacity, not signal, is the binding limit.' : 'Mixed signals: diversify across factors rather than bet on one.'); });
  };

  /* Nickel: NPI vs class 1 */
  W.mt_npi = (h) => {
    const u = build(h, 'Indonesian NPI and HPAL cost', [{ k: 'ore', l: 'Laterite ore, $ a wet tonne', min: 20, max: 80, s: 1, v: 45 }, { k: 'gr', l: 'Ore grade, % Ni', min: 1.2, max: 2.2, s: .05, v: 1.6 }, { k: 'pw', l: 'Power, $ a MWh (coal)', min: 30, max: 120, s: 1, v: 60 }, { k: 'lme', l: 'LME nickel, $', min: 10000, max: 25000, s: 10, v: 15025 }],
      { ev: true, d: 'Rough unit costs for rotary-kiln electric furnace NPI in Indonesia: ore for one tonne of nickel at the stated grade (about 85% recovery), about 40 MWh of power, and $2,500 other costs. LME nickel cash $15,025 (14 Dec). RKAB ore quotas for 2026 were 225–250 Mt.' });
    u.on(v => { const ore = 1 / (v.gr / 100 * .85 * .7) * v.ore, pow = 40 * v.pw, cost = ore + pow + 2500, hpal = cost * .9 + 1500;
      u.out([[usd(ore, 0), 'ore a tonne of nickel'], [usd(pow, 0), 'power'], [usd(cost, 0), 'NPI cash cost'], [usd(hpal, 0), 'HPAL to MHP (rough)'], [usd(v.lme - cost, 0), 'NPI margin vs LME', v.lme > cost ? 'up' : 'down']]);
      u.chart(bars([['NPI', cost, C().gold, usd(cost)], ['HPAL', hpal, C().teal, usd(hpal)], ['LME', v.lme, C().navy, usd(v.lme)]]));
      u.verdict('Indonesian cost sits in the bottom half of the curve, so supply grows unless the government cuts ore quotas. Policy, not geology, now sets the nickel floor.'); });
  };

  /* Lithium conversion */
  W.mt_lce = (h) => {
    const u = build(h, 'Lithium units and conversion margin', [{ k: 'sc', l: 'Spodumene SC6, $ a tonne', min: 400, max: 6000, s: 5, v: 1135 }, { k: 'cb', l: 'Carbonate, $ a tonne', min: 6000, max: 80000, s: 10, v: 13039 }, { k: 'hy', l: 'Hydroxide, $ a tonne', min: 6000, max: 80000, s: 10, v: 11754 }, { k: 'cv', l: 'Conversion cost, $ a tonne LCE', min: 2000, max: 6000, s: 50, v: 3500 }],
      { ev: true, d: 'About 7.5 t of SC6 (6% Li₂O) makes 1 t of lithium carbonate equivalent (LCE); 1 t hydroxide monohydrate = 0.88 t LCE. Mid-December 2026: carbonate 87,250 yuan ($13,039), hydroxide $11,754, SC6 $1,135.' });
    u.on(v => { const feed = 7.5 * v.sc, m = v.cb - feed - v.cv, hyl = v.hy / .88;
      u.out([[usd(feed, 0), 'spodumene for 1 t LCE'], [usd(m, 0), 'carbonate converter margin', m > 0 ? 'up' : 'down'], [usd(hyl, 0), 'hydroxide per t LCE'], [usd(hyl - v.cb, 0), 'hydroxide minus carbonate (LCE basis)']]);
      u.verdict(m < 0 ? 'Converters lose money: spodumene must fall or mines must close. That was the 2023–25 bust.' : 'Positive conversion margin. In the bust, hydroxide traded below carbonate because LFP batteries (carbonate) won share from high-nickel cells (hydroxide).'); });
  };

  /* Miner collar */
  W.mt_collar = (h) => {
    const u = build(h, 'Miner zero-cost collar', [{ k: 'p', l: 'Put strike, $', min: 9000, max: 15000, s: 1, v: 13228 }, { k: 'c', l: 'Call strike, $', min: 13000, max: 19000, s: 1, v: 15961 }, { k: 'x', l: 'Monthly average, $', min: 8000, max: 20000, s: 1, v: 11696 }, { k: 't', l: 'Tonnes a month', type: 'num', v: 500 }],
      { ev: true, d: 'K1: Capstone Copper disclosed 2027 collars on about 6,000 t with a $6.00 a pound floor ($13,228 a tonne) and a $7.24 cap ($15,961), zero premium (Capstone Q3 2026 MD&A). The even 500 t a month split is a desk assumption; the default average is LME cash on 14 Dec 2026 (MeltValue).' });
    u.on(v => { const hp = x => Math.max(0, v.p - x) - Math.max(0, x - v.c), pts = []; for (let x = 8000; x <= 20000; x += 100) pts.push([x, x + hp(x)]);
      u.out([[usd(hp(v.x), 0), 'hedge pays a tonne', hp(v.x) >= 0 ? 'up' : 'down'], [usd(v.x + hp(v.x), 0), 'realised price'], [usd(hp(v.x) * v.t / 1e6, 2) + 'm', 'hedge cash a month'], [usd((v.x + hp(v.x)) / 2204.62, 2), 'realised price a pound']]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, l: 'Realised' }, { pts: [[8000, 8000], [20000, 20000]], c: C().muted, dash: '4 4', l: 'Unhedged' }], legend: 1, vlines: [[v.x, 'average']], xl: 'LME monthly average, $', yf: x => '$' + f(x / 1000, 1) + 'k', alt: 'Collar' }));
      u.verdict(v.x < v.p ? 'Floor in force: the bank pays the shortfall below the put.' : v.x > v.c ? 'Above the call: the miner pays away upside, but only on the hedged tonnes.' : 'Inside the collar: no cash changes hands.'); });
  };

  /* Average-price swap */
  W.mt_aps = (h) => {
    const u = build(h, 'Fabricator average-price and premium swap', [{ k: 'fx', l: 'Fixed LME price, $', min: 2000, max: 3500, s: 5, v: 2760 }, { k: 'avg', l: 'Monthly LME average, $', min: 1800, max: 4000, s: 5, v: 3000 }, { k: 'pf', l: 'Fixed Midwest premium, c/lb', min: 20, max: 110, s: .5, v: 85 }, { k: 'pa', l: 'Midwest average, c/lb', min: 20, max: 110, s: .5, v: 86.7 }, { k: 't', l: 'Tonnes a month', type: 'num', v: 2000 }],
      { d: 'Illustrative can maker that pays a fixed LME price and a fixed Midwest premium and receives the monthly averages; K7 is the premium leg on its own. The Midwest premium was $1,910.73 a tonne (about 86.7 c/lb) in December 2026; the fixed levels are illustrative.' });
    u.on(v => { const l1 = (v.avg - v.fx) * v.t, l2 = (v.pa - v.pf) / 100 * 2204.62 * v.t, cost = (v.fx + v.pf / 100 * 2204.62);
      u.out([[usd(l1 / 1e3, 0) + 'k', 'LME leg to client', l1 >= 0 ? 'up' : 'down'], [usd(l2 / 1e3, 0) + 'k', 'premium leg to client', l2 >= 0 ? 'up' : 'down'], [usd(cost, 0), 'locked metal cost a tonne'], [usd((l1 + l2) / 1e6, 2) + 'm', 'net settlement a month']]);
      u.verdict('Whatever the market does, metal costs the can maker the fixed LME plus fixed premium: its fixed-price sales are covered. Under IFRS 9 both legs can sit in a cash-flow hedge with the purchase forecast as the hedged item.'); });
  };

  /* VaR and stress */
  W.mt_var = (h) => {
    const u = build(h, 'Metals book VaR and stress', [{ k: 'cu', l: 'Copper delta, t', type: 'num', v: 20000 }, { k: 'al', l: 'Aluminium delta, t', type: 'num', v: -30000 }, { k: 'ni', l: 'Nickel delta, t', type: 'num', v: 3000 }, { k: 'rho', l: 'Copper–aluminium correlation', min: -1, max: 1, s: .05, v: .6 }, { k: 'sc', l: 'Stress', type: 'sel', v: 'n', o: [['n', 'None'], ['ni22', 'Nickel March 2022: nickel +250%'], ['gfc', '2008: all metals −50%'], ['cu', 'Copper tariff shock: copper −15%']] }],
      { d: 'One-day 99% VaR from daily volatilities of 1.9% (copper), 1.6% (aluminium) and 2.5% (nickel), using readings for prices. Correlations other than copper–aluminium set at 0.5. Illustrative.' });
    u.on(v => { const px = { cu: 11490.5, al: 2714.5, ni: 15230 }, sd = { cu: .019, al: .016, ni: .025 }, e = k => v[k] * px[k] * sd[k];
      const a = e('cu'), b = e('al'), c = e('ni'), vr = a * a + b * b + c * c + 2 * v.rho * a * b + 2 * .5 * a * c + 2 * .5 * b * c, VaR = 2.33 * Math.sqrt(Math.max(0, vr));
      const st = v.sc === 'ni22' ? v.ni * px.ni * 2.5 : v.sc === 'gfc' ? -.5 * (v.cu * px.cu + v.al * px.al + v.ni * px.ni) : v.sc === 'cu' ? -.15 * v.cu * px.cu : 0;
      u.out([[usd(VaR / 1e6, 2) + 'm', '1-day 99% VaR'], [usd(VaR * Math.sqrt(10) / 1e6, 2) + 'm', '10-day VaR'], [usd(st / 1e6, 1) + 'm', 'stress P&L', st >= 0 ? 'up' : 'down']]);
      u.verdict(v.sc === 'ni22' && v.ni < 0 ? 'A short nickel book on 8 March 2022 lost many times its VaR: VaR assumes liquidity and normal moves. Stress tests and concentration limits exist for exactly this.' : 'VaR is a normal-day number; stress scenarios and liquidity add-ons set the real limits.'); });
  };

  /* Nickel 2022 */
  W.mt_nickel22 = (h) => {
    const u = build(h, 'March 2022 nickel squeeze', [{ k: 'sh', l: 'Short position, t', type: 'num', v: 150000 }, { k: 'pk', l: 'Price reached, $', min: 25000, max: 101365, s: 5, v: 101365 }, { k: 'mg', l: 'Initial margin per tonne, $', min: 1000, max: 20000, s: 100, v: 4000 }],
      { ev: true, d: 'LME nickel three-month rose from about $29,000 at the close on 4 March 2022 to $48,078 on 7 March and an intraday $101,365 on 8 March. The LME suspended trading and cancelled about $3.9bn of trades done that morning. Tsingshan was reported short around 150,000 t. Margin input is illustrative.' });
    u.on(v => { const loss = v.sh * (v.pk - 29000), cut = v.sh * (v.pk - 48078);
      u.out([[usd(loss / 1e9, 1) + 'bn', 'mark-to-market loss from $29,000', 'down'], [usd(v.sh * v.mg / 1e9, 2) + 'bn', 'initial margin held'], [usd(Math.max(0, cut) / 1e9, 1) + 'bn', 'loss avoided by reverting to $48,078 close of 7 March']]);
      u.chart(plot({ h: 200, series: [{ pts: [[1, 29000], [2, 48078], [3, 101365]], c: C().bad, l: 'Nickel, $' }], legend: 1, xl: '4 March close, 7 March close, 8 March intraday high', xt: 3, yf: x => '$' + f(x / 1000, 0) + 'k', alt: 'Nickel 2022' }));
      u.verdict('Variation margin calls exceeded what members could pay. The LME chose disorderly-market powers over defaults; the High Court upheld the decision in 2023.'); });
  };

  /* ---------- Part K labs: fixed-price swaps, SA-CCR, XVA, prepayment, floor strip ---------- */
  const DFc = (t, r) => Math.exp(-r * t);
  const mfU = M => Math.sqrt(Math.min(Math.max(M, 10 / 250), 1));
  const MFM = 1.5 * Math.sqrt(10 / 250);
  const payT = m => (m + 1.2) / 12;   // pay date about five business days after each 2027 month end, from 14 Dec 2026

  W.mt_kswap = (h) => {
    const u = build(h, 'Fixed-price metal swap: copper in dollars or zinc in euros', [{ k: 'm', l: 'Trade', type: 'sel', v: 'cu', o: [['cu', 'K5 copper cable maker (USD)'], ['zn', 'K11 zinc galvaniser (EUR)']] }, { k: 'fx', l: 'Fixed swap price, $ a tonne', type: 'num', v: 11791 }, { k: 'avg', l: 'Monthly LME average at settlement, $', type: 'num', v: 11696 }, { k: 't', l: 'Tonnes a month', type: 'num', v: 1000 }, { k: 'fwd', l: 'EUR/USD forward locked (zinc only)', min: 1.00, max: 1.25, s: .0001, v: 1.0908 }, { k: 'sp', l: 'EUR/USD spot at settlement (zinc only)', min: .95, max: 1.30, s: .0001, v: 1.0790 }, { k: 'sh', l: 'Parallel curve move for the mark-to-market, %', min: -40, max: 40, s: 1, v: 0 }],
      { ev: true, d: 'Choosing a trade loads its Part K defaults. K5: client pays fixed $11,791 (average discounted forward $11,787 + $4 margin) on 1,000 t a month of 2027; LME cash $11,696 on 14 Dec 2026 (MeltValue). K11: client pays about $3,418 (curve + $5) on 500 t a month and buys dollars forward at an average 1.0908, giving about €3,134 a tonne; EUR/USD 1.0790 (FRED, Dec 2026). Discounting at 3M Term SOFR 4.29453%.' });
    const sel = h.querySelector('select[data-k="m"]'); sel.addEventListener('change', () => { const z = sel.value === 'zn', set = (k, x) => { h.querySelector(`input[data-k="${k}"]`).value = x; }; set('fx', z ? 3418 : 11791); set('avg', z ? 3413 : 11696); set('t', z ? 500 : 1000); });
    u.on(v => { const zn = v.m === 'zn', fx = v.fx > 0 ? v.fx : zn ? 3418 : 11791, avg = v.avg > 0 ? v.avg : zn ? 3413 : 11696, t = v.t > 0 ? v.t : zn ? 500 : 1000;
      const st = (avg - fx) * t, curve = (zn ? 3413 : 11787) * (1 + v.sh / 100); let mtm = 0; for (let m = 0; m < 12; m++) mtm += (curve - fx) * t * DFc(payT(m), .0429453);
      const rows = [[usd(st / 1e3, 0) + 'k', 'monthly settlement to client', st >= 0 ? 'up' : 'down'], [usd(fx, 0), 'locked metal cost a tonne'], [usd(mtm / 1e6, 2) + 'm', 'client mark-to-market, 12 months', mtm >= 0 ? 'up' : 'down']];
      if (zn) { const eur = fx / v.fwd, un = avg / v.sp; rows.push(['€' + f(eur, 0), 'hedged euro cost a tonne'], ['€' + f(un, 0), 'unhedged euro cost a tonne'], ['€' + f((un - eur) * t / 1e3, 0) + 'k', 'euro saving a month from the hedge', un >= eur ? 'up' : 'down']); }
      u.out(rows);
      const pts = []; for (let x = .6; x <= 1.4001; x += .05) { const a = (zn ? 3413 : 11696) * x; pts.push([a, ((a - fx) * t) / 1e6]); }
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'Settlement to client, $m a month' }], hlines: [[0, '', C().muted]], vlines: [[avg, 'average']], legend: 1, xl: 'LME monthly average, $', yf: x => f(x, 1), alt: 'Swap settlement' }));
      u.verdict(zn ? 'Two hedges, one result: the zinc swap fixes the dollar price and the FX forward fixes the dollar cost in euros. Leave out the FX leg and a stronger dollar raises the euro cost even when zinc is flat.' : 'The cable maker sold cable at a fixed price, so it pays fixed and receives floating: whatever copper does, its metal cost is the fixed swap price. Under IFRS 9 this is a cash-flow hedge of the forecast purchases.'); });
  };

  W.mt_saccr = (h) => {
    const u = build(h, 'SA-CCR exposure for a commodity netting set (CRE52)', [{ k: 'qa', l: 'Leg A tonnes a month (lithium hydroxide)', type: 'num', v: 500 }, { k: 'pa', l: 'Leg A price, $ a tonne', type: 'num', v: 11850 }, { k: 'qb', l: 'Leg B tonnes a month (nickel)', type: 'num', v: 200 }, { k: 'pb', l: 'Leg B price, $ a tonne', type: 'num', v: 15400 }, { k: 'n', l: 'Months of 2027 hedged', min: 1, max: 24, s: 1, v: 12 }, { k: 'sf', l: 'Supervisory factor, %', min: 9, max: 40, s: 1, v: 18 }, { k: 'rho', l: 'Correlation between commodity types', min: 0, max: 1, s: .05, v: .4 }, { k: 'V', l: 'Mark-to-market to the bank, $m', min: -40, max: 60, s: .1, v: 0 }, { k: 'Cc', l: 'Collateral held, $m', min: 0, max: 60, s: .1, v: 0 }, { k: 'mg', l: 'Margining', type: 'sel', v: 'n', o: [['n', 'Unmargined'], ['y', 'Margined, 10-day risk period']] }, { k: 'rw', l: 'Counterparty risk weight, %', min: 20, max: 150, s: 5, v: 100 }],
      { ev: true, d: 'Defaults are K10: a battery maker hedging 500 t a month of lithium hydroxide and 200 t a month of nickel through 2027 in one netting set. Supervisory factor 18% for metals; correlation 40% between commodity types; maturity factor √min(M, 1) per monthly leg, or 1.5 × √(10/250) if margined (Basel CRE52). Prices are the K10 curve averages (CME LTH and LME, Dec 2026).' });
    u.on(v => { let ea = 0, eb = 0; for (let m = 0; m < v.n; m++) { const mf = v.mg === 'y' ? MFM : mfU(payT(m)); ea += v.qa * v.pa * mf; eb += v.qb * v.pb * mf; }
      const a = ea * v.sf / 100, b = eb * v.sf / 100, A = Math.sqrt(Math.pow(v.rho * (a + b), 2) + (1 - v.rho * v.rho) * (a * a + b * b));
      const V = v.V * 1e6, Cc = v.Cc * 1e6, RC = Math.max(V - Cc, 0), mult = A > 0 ? Math.min(1, .05 + .95 * Math.exp((V - Cc) / (2 * .95 * A))) : 1, EAD = 1.4 * (RC + mult * A), RWA = EAD * v.rw / 100;
      u.out([[usd(a / 1e6, 2) + 'm', 'add-on, leg A'], [usd(b / 1e6, 2) + 'm', 'add-on, leg B'], [usd(A / 1e6, 2) + 'm', 'aggregate add-on'], [usd(RC / 1e6, 2) + 'm', 'replacement cost'], [f(mult, 3), 'multiplier'], [usd(EAD / 1e6, 2) + 'm', 'exposure at default'], [usd(RWA * .08 / 1e6, 2) + 'm', 'capital at 8% of RWA']]);
      u.chart(bars([['Leg A add-on', a / 1e6, C().teal, usd(a / 1e6, 1) + 'm'], ['Leg B add-on', b / 1e6, C().gold, usd(b / 1e6, 1) + 'm'], ['Aggregate', A / 1e6, C().navy, usd(A / 1e6, 1) + 'm'], ['EAD', EAD / 1e6, C().navy, usd(EAD / 1e6, 1) + 'm']]));
      u.verdict(v.mg === 'y' ? 'Margining cuts the maturity factor to about 0.30 for every leg: the main reason banks push large hedgers towards a credit support annex.' : V - Cc < 0 ? 'Out of the money to the bank: the multiplier falls below 1, so a negative mark-to-market reduces exposure, but never below 5% of the add-on.' : 'Two commodity types only partly offset: with a 40% correlation the aggregate add-on is well above the larger leg alone.'); });
  };

  W.mt_xva = (h) => {
    const u = build(h, 'Valuation adjustments on an uncollateralised metals swap', [{ k: 'N', l: 'Notional, $m', min: 5, max: 500, s: 1, v: 141 }, { k: 'sig', l: 'Price volatility, %', min: 10, max: 80, s: .1, v: 29.6 }, { k: 'T', l: 'Final maturity, years', min: .25, max: 5, s: .25, v: 1 }, { k: 'cs', l: 'Counterparty credit spread, %', min: .2, max: 8, s: .01, v: 1.26 }, { k: 'lgd', l: 'Loss given default, %', min: 20, max: 90, s: 5, v: 60 }, { k: 'fs', l: 'Bank funding spread, %', min: 0, max: 3, s: .01, v: .84 }, { k: 'hr', l: 'Hurdle rate on capital, %', min: 5, max: 20, s: .1, v: 10.1 }, { k: 'rw', l: 'Risk weight, %', min: 20, max: 150, s: 5, v: 100 }],
      { ev: true, d: 'Defaults echo K5: about 12,000 t of copper at $11,791 (≈$141m), 29.6% COMEX implied volatility (Trading-Commodity, 11 Dec 2026), BBB OAS 1.26% (FRED), bank funding 0.84% (single-A OAS, FRED) and a 10.1% hurdle (ECB SREP 2025). The exposure profile is the expected positive exposure of an amortising at-market swap, 0.4 × N × σ × √t × (1 − t/T): a textbook approximation, not the K-trade simulation.' });
    u.on(v => { const lam = v.cs / 100 / (v.lgd / 100); let cva = 0, fca = 0, kva = 0, pk = 0; const n = 48, pts = [];
      for (let i = 1; i <= n; i++) { const t = v.T * i / n, t0 = v.T * (i - 1) / n, dt = t - t0, epe = .4 * v.N * 1e6 * v.sig / 100 * Math.sqrt(t) * (1 - t / v.T + 1 / n), df = DFc(t, .0429453);
        pk = Math.max(pk, epe); pts.push([t, epe / 1e6]); cva += v.lgd / 100 * epe * df * (Math.exp(-lam * t0) - Math.exp(-lam * t)); fca += v.fs / 100 * epe * df * dt;
        const ead = 1.4 * .18 * v.N * 1e6 * (1 - t0 / v.T) * mfU(v.T - t0); kva += v.hr / 100 * .08 * v.rw / 100 * ead * df * dt; }
      u.out([[usd(pk / 1e6, 2) + 'm', 'peak expected exposure'], [usd(cva / 1e6, 3) + 'm', 'CVA'], [usd(fca / 1e6, 3) + 'm', 'FCA (funding cost)'], [usd(kva / 1e6, 3) + 'm', 'KVA (capital cost)'], [usd((cva + fca + kva) / 1e6, 3) + 'm', 'total charge to the client'], [f((cva + fca + kva) / (v.N * 1e6) * 1e4, 1) + ' bp', 'of notional']]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy, l: 'Expected positive exposure, $m' }], legend: 1, xl: 'years', xf: x => f(x, 2), yf: x => f(x, 1), alt: 'Exposure profile' }));
      u.verdict('CVA scales with the client spread, FCA with the bank funding spread and KVA with the capital the trade uses. A credit support annex removes most of all three; that is the trade-off a corporate hedger faces.'); });
  };

  W.mt_prepay = (h) => {
    const u = build(h, 'Offtake prepayment: capitalised balance and repayment cover', [{ k: 'd', l: 'Quarterly draw, $m (four draws in 2027)', min: 5, max: 40, s: .5, v: 20 }, { k: 'r', l: 'Interest rate, % (SOFR + margin)', min: 0, max: 12, s: .005, v: 7.245 }, { k: 'q', l: 'Deliveries, dmt a month', type: 'num', v: 4167 }, { k: 'p', l: 'SC6 price, $ a tonne', min: 500, max: 3000, s: 2.5, v: 1132.5 }, { k: 'n', l: 'Repayment months', min: 6, max: 48, s: 1, v: 24 }],
      { ev: true, d: 'Defaults are K9 on Rock Tech terms: up to US$80m at 3M Term SOFR + 2.95% (Rock Tech, 2026), here drawn $20m a quarter in 2027 (desk assumption), then set off against deliveries in 24 equal instalments of the capitalised balance from January 2028, as in K9. SC6 $1,132.50 (Market Index, 10 Dec 2026); 50,000 dmt a year is 4,167 a month.' });
    u.on(v => { const r = v.r / 100; let B = 0; const pts = [[0, 0]];
      for (let k = 1; k <= 4; k++) { B = B * (k > 1 ? (1 + r * 91 / 360) : 1) + v.d * 1e6; pts.push([k * 3, B / 1e6]); }
      B *= (1 + r * 31 / 360); pts.push([13, B / 1e6]);
      const inst = B / v.n, val = v.q * v.p, cover = val / inst; let bal = B, m = 0;
      while (bal > 1 && m < 240) { bal = bal - Math.min(val, inst); m++; if (m <= 60) pts.push([13 + m, Math.max(bal, 0) / 1e6]); }
      u.out([[usd(B / 1e6, 2) + 'm', 'balance at first delivery'], [usd(inst / 1e6, 2) + 'm', 'equal instalment a month (balance ÷ months)'], [usd(val / 1e6, 2) + 'm', 'value of a month of deliveries'], [f(cover, 2) + '×', 'cover', cover >= 1 ? 'up' : 'down'], [usd(inst / v.q, 0), 'break-even SC6 price'], [m >= 240 ? 'never' : f(m) + ' months', 'time to repay if set-off is capped by deliveries']]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy, l: 'Balance, $m' }], legend: 1, xl: 'months from first draw', yf: x => f(x, 0), alt: 'Prepayment balance' }));
      u.verdict(cover < 1 ? 'Deliveries no longer cover the instalment: the residual becomes a cash claim on a mine that is, by construction, short of cash. That is project-finance credit risk, not price risk.' : 'Deliveries cover the instalment. The lender is still exposed to the mine reaching production on time; price falls eat the cover first.'); });
  };

  W.mt_floor = (h) => {
    const u = build(h, 'Floor strip: twelve monthly average-price puts', [{ k: 'K', l: 'Floor (strike), $ a tonne', min: 500, max: 2000, s: 5, v: 1000 }, { k: 'F', l: 'Flat forward curve, $ a tonne', min: 500, max: 2500, s: 2.5, v: 1132.5 }, { k: 'sig', l: 'Volatility, %', min: 10, max: 100, s: .1, v: 54.1 }, { k: 'q', l: 'Tonnes a month', type: 'num', v: 12500 }, { k: 'x', l: 'Scenario: 2027 average SC6 price, $', min: 300, max: 2500, s: 5, v: 800 }],
      { ev: true, d: 'Defaults are K12: the PLS–Canmax $1,000 floor on SC6 (PLS, 10 Feb 2026), modelled as a strip of 2027 monthly average-price puts on 12,500 t a month. SC6 $1,132.50 (Market Index, 10 Dec 2026); the flat curve and 54.1% volatility are desk assumptions. Each month matches the first two moments of the average of its weekday fixings (Turnbull–Wakeman), then prices with Black-76, discounted at 4.29453% to three days after month end.' });
    u.on(v => { let tot = 0; const rows = [], s = v.sig / 100;
      const T0 = Date.UTC(2026, 11, 14), yfd = d => (d - T0) / 864e5 / 365;
      for (let m = 0; m < 12; m++) { const ts = []; for (let d = new Date(Date.UTC(2027, m, 1)); d.getUTCMonth() === m; d = new Date(d.getTime() + 864e5)) { const wd = d.getUTCDay(); if (wd > 0 && wd < 6) ts.push(yfd(d.getTime())); }
        let M2 = 0; for (const a of ts) for (const b of ts) M2 += Math.exp(s * s * Math.min(a, b)); M2 /= ts.length * ts.length;
        const T = ts[ts.length - 1], sa = Math.sqrt(Math.max(Math.log(M2), 1e-12) / T), tp = yfd(Date.UTC(2027, m + 1, 0) + 3 * 864e5);
        const d1 = (Math.log(v.F / v.K) + sa * sa * T / 2) / (sa * Math.sqrt(T)), d2 = d1 - sa * Math.sqrt(T);
        const p = DFc(tp, .0429453) * (v.K * N(-d2) - v.F * N(-d1)); tot += p * v.q; rows.push([m + 1, p]); }
      const pay = Math.max(v.K - v.x, 0) * v.q * 12;
      u.out([[usd(tot / 1e6, 2) + 'm', 'strip value at mid'], [usd(tot / (v.q * 12), 2), 'average premium a tonne'], [usd(rows[0][1], 2) + ' / ' + usd(rows[11][1], 2), 'January / December put a tonne'], [usd(pay / 1e6, 1) + 'm', 'floor payout in the scenario', pay > 0 ? 'up' : '']]);
      u.chart(plot({ h: 190, series: [{ pts: rows.map(r => [r[0], r[1]]), c: C().navy, l: 'Put value, $ a tonne' }], legend: 1, xl: 'month of 2027', yf: x => f(x, 0), alt: 'Floor strip' }));
      u.verdict('Later months are worth more: more time for the average to fall through the floor. A floor given free inside an offtake is a real option the buyer has written; K12 shows a bank taking that risk off the buyer for an upfront premium.'); });
  };
  /* Black-76 helpers for the K14 and K15 labs */
  const b76 = (F, K, v, T, cp) => { if (T <= 0 || v <= 0) return Math.max(cp * (F - K), 0); const d1 = (Math.log(F / K) + v * v * T / 2) / (v * Math.sqrt(T)), d2 = d1 - v * Math.sqrt(T); return cp > 0 ? F * N(d1) - K * N(d2) : K * N(-d2) - F * N(-d1); };

  /* K13 tri-exchange import arbitrage */
  W.mt_triarb = (h) => {
    const u = build(h, 'Tri-exchange arbitrage: LME, SHFE and COMEX', [{ k: 'shfe', l: 'SHFE copper, yuan a tonne', min: 70000, max: 110000, s: 10, v: 89200 }, { k: 'fx', l: 'Yuan per dollar (CNH)', min: 6.3, max: 7.6, s: .00001, v: 6.71476 }, { k: 'lme', l: 'LME cash copper, $', min: 8000, max: 15000, s: 1, v: 11511 }, { k: 'prem', l: 'Yangshan premium, $', min: 0, max: 600, s: 1, v: 420 }, { k: 'port', l: 'Port, finance and handling, $', min: 0, max: 200, s: 1, v: 60 }, { k: 'duty', l: 'Import duty, %', min: 0, max: 10, s: .5, v: 0 }, { k: 'vat', l: 'VAT, %', min: 0, max: 17, s: .5, v: 13 }, { k: 'cx', l: 'COMEX over LME, $ a tonne', min: -500, max: 3000, s: 1, v: 39 }, { k: 'tar', l: 'US tariff on refined copper, %', min: 0, max: 50, s: 1, v: 15 }, { k: 'frt', l: 'Freight to the US, $', min: 0, max: 600, s: 1, v: 250 }, { k: 'q', l: 'Swap volume, tonnes a month', min: 1000, max: 20000, s: 500, v: 5000 }],
      { ev: true, d: 'Defaults are the primer’s 11–15 December 2026 readings: SHFE 89,200 yuan, CNH 6.71476, LME cash $11,511, Yangshan $420 and a $39 COMEX spread. Duty 0%, port $60 and the 15% tariff test are labelled assumptions in the primer.' });
    u.on(v => { const sh = v.shfe / ((1 + v.vat / 100) * v.fx), cost = (v.lme + v.prem) * (1 + v.duty / 100) + v.port, arb = sh - cost,
      par = (v.lme + v.prem) * (1 + v.duty / 100) * (1 + v.vat / 100) * v.fx + v.port * (1 + v.vat / 100) * v.fx, need = v.tar / 100 * v.lme + v.frt, cxa = v.cx - need, K = arb - 10;
      u.out([[usd(sh, 0), 'SHFE ex-VAT in dollars'], [usd(cost, 0), 'landed import cost'], [usd(arb, 0), 'SHFE import margin a tonne', arb > 0 ? 'up' : 'down'], [f(par, 0) + ' yuan', 'SHFE price that breaks even'], [usd(cxa, 0), 'COMEX arbitrage after tariff and freight', cxa > 0 ? 'up' : 'down'], [usd(K * 3 * v.q / 1e6, 2) + 'm', 'margin locked by a 3-month swap at parity less $10']]);
      u.chart(bars([['SHFE ex-VAT', sh, C().navy, usd(sh, 0)], ['LME import cost', cost, C().gold, usd(cost, 0)], ['COMEX net of costs', v.lme + v.cx - need, C().teal, usd(v.lme + v.cx - need, 0)]]));
      u.verdict((arb > 0 ? 'Shanghai window open: buy LME, ship and sell SHFE; bonded stocks fall. ' : 'Shanghai window shut by ' + usd(-arb, 0) + ': metal stays in bonded or heads to LME sheds. ') + (cxa > 0 ? 'COMEX also pays after tariff and freight: metal flows to US registered stocks.' : 'COMEX spread does not cover the tariff and freight, so no US pull.')); });
  };

  /* K14 project-finance collar */
  W.mt_pfhedge = (h) => {
    const u = build(h, 'Project-finance hedge: zero-cost collar and cover ratio', [{ k: 'F', l: 'Copper forward 2028–2030, $/lb', min: 3, max: 8, s: .01, v: 5.38 }, { k: 'Kp', l: 'Floor, $/lb', min: 3, max: 6, s: .05, v: 4.75 }, { k: 'vol', l: 'Volatility, %', min: 10, max: 50, s: .1, v: 29.6 }, { k: 'q', l: 'Hedged tonnes a month', min: 250, max: 4000, s: 50, v: 1000 }, { k: 'cost', l: 'Cash cost, $/lb', min: 1, max: 5, s: .05, v: 2.5 }, { k: 'ds', l: 'Debt service a year, $m', min: 10, max: 200, s: 1, v: 45 }, { k: 'px', l: 'Scenario average price, $/lb', min: 2, max: 9, s: .05, v: 4 }],
      { ev: true, d: 'The floor of $4.75 is Taseko’s; the $11,865 forward and 29.6% volatility are the primer’s. Cash cost and debt service are illustrative. Monthly options priced with Black-76 at each settlement date from January 2028, discounted at 4.29%.' });
    u.on(v => { const LB = 2204.62, F = v.F * LB, Kp = v.Kp * LB, sg = v.vol / 100, Ts = []; for (let i = 0; i < 36; i++) Ts.push(13.5 / 12 + i / 12);
      const strip = (K, cp) => Ts.reduce((a, T) => a + b76(F, K, sg, T, cp) * Math.exp(-.0429 * T), 0) * v.q;
      const P = strip(Kp, -1); let lo = Kp, hi = F * 6; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (strip(m, 1) > P) lo = m; else hi = m; } const Kc = (lo + hi) / 2;
      const rev = p => 12 * v.q * Math.min(Math.max(p, v.Kp), Kc / LB) * LB, unh = p => 12 * v.q * p * LB, cst = 12 * v.q * v.cost * LB, dscr = p => (rev(p) - cst) / (v.ds * 1e6);
      u.out([[usd(Kc / LB, 2) + '/lb', 'zero-cost cap'], [usd(P / 1e6, 1) + 'm', 'put strip the cap pays for'], [f(dscr(0), 2) + '×', 'worst-case cover ratio with the floor', dscr(0) >= 1.3 ? 'up' : 'down'], [f((unh(v.px) - cst) / (v.ds * 1e6), 2) + '×', 'unhedged cover at the scenario price'], [f(dscr(v.px), 2) + '×', 'hedged cover at the scenario price']]);
      const pts = [], pu = []; for (let p = 2; p <= 9.001; p += .25) { pts.push([p, rev(p) / 1e6]); pu.push([p, unh(p) / 1e6]); }
      u.chart(plot({ h: 220, series: [{ pts, c: C().navy, l: 'Hedged' }, { pts: pu, c: C().gold, l: 'Unhedged' }], hlines: [[(cst + v.ds * 1e6) / 1e6, 'cost + debt service', C().bad]], vlines: [[v.px, 'scenario']], xl: 'average copper price, $/lb (revenue, $m a year)', yf: x => '$' + f(x, 0) + 'm', legend: 1, alt: 'Collar revenue' }));
      u.verdict(dscr(0) >= 1.3 ? 'The floor keeps the worst-case cover above 1.3×, a typical lender minimum, so the project can carry this debt.' : 'Even with the floor the worst-case cover is under 1.3×: lenders would cut the loan, raise the floor or hedge more tonnes.'); });
  };

  /* K15 iron ore swap */
  W.mt_fe = (h) => {
    const u = build(h, 'Iron ore swap for a steel mill: SGX 62% Fe', [{ k: 'K', l: 'Fixed price, $ a dry tonne', min: 60, max: 130, s: .01, v: 85.98 }, { k: 'q', l: 'Tonnes a month', min: 10000, max: 500000, s: 10000, v: 100000 }, { k: 'px', l: 'Scenario monthly average, $', min: 50, max: 160, s: .5, v: 100 }, { k: 'cap', l: 'Cap strike alternative, $', min: 80, max: 150, s: 1, v: 100 }, { k: 'vol', l: 'Volatility, %', min: 10, max: 50, s: .5, v: 25 }],
      { ev: true, d: 'The fixed price is the primer’s 2027 SGX curve average ($86.90 to $85.35) plus the $0.15 margin. The 25% volatility is a labelled assumption. Cap priced as twelve monthly Black-76 calls on a flat curve, so it differs slightly from the primer’s curve-based $2.13m.' });
    u.on(v => { let cap = 0; for (let i = 0; i < 12; i++) { const T = (i + 1.5) / 12; cap += b76(v.K - .15, v.cap, v.vol / 100, T, 1) * Math.exp(-.0429 * T); }
      const pay = (v.px - v.K) * v.q, cpt = cap / 12;
      u.out([[usd(pay / 1e6, 2) + 'm', 'monthly swap settlement to the mill', pay >= 0 ? 'up' : 'down'], [usd(pay * 12 / 1e6, 1) + 'm', 'over 12 months at this average'], [usd(cpt, 2), 'cap premium a tonne hedged'], [usd(cap * v.q / 1e6, 2) + 'm', 'cap cost up front for the year'], [usd(Math.min(v.px, v.cap) + cpt, 2), 'mill’s cost a tonne with the cap']]);
      const s = [], c = []; for (let p = 50; p <= 160; p += 5) { s.push([p, v.K]); c.push([p, Math.min(p, v.cap) + cpt]); }
      u.chart(plot({ h: 200, series: [{ pts: s, c: C().navy, l: 'Swap' }, { pts: c, c: C().gold, l: 'Cap' }], vlines: [[v.px, 'scenario']], xl: 'index average, $ (mill’s cost a tonne)', yf: x => '$' + f(x, 0), legend: 1, alt: 'Ore cost' }));
      u.verdict(v.px > v.K ? 'Ore above the fixed price: the bank pays the mill, offsetting its dearer cargoes.' : 'Ore below the fixed price: the mill pays the bank, but its cargoes are cheaper by the same amount. The cap keeps the downside at the price of a premium.'); });
  };

  /* K16 cobalt, green aluminium and CBAM */
  W.mt_greenal = (h) => {
    const u = build(h, 'Low-carbon aluminium and CBAM: what the carbon is worth', [{ k: 'lme', l: 'LME aluminium 2027 swap, $', min: 2000, max: 3800, s: 1, v: 2749 }, { k: 'rdp', l: 'Rotterdam duty-paid premium, $', min: 100, max: 600, s: .01, v: 309.44 }, { k: 'lcp', l: 'Low-carbon premium, $', min: 0, max: 200, s: .01, v: 25.71 }, { k: 'cbp', l: 'CBAM certificate, €/tCO₂e', min: 30, max: 150, s: .01, v: 82.32 }, { k: 'hi', l: 'High-carbon embedded emissions, t/t', min: 1, max: 6, s: .05, v: 3.3 }, { k: 'lo', l: 'Low-carbon embedded emissions, t/t', min: 0, max: 4, s: .05, v: 1.6 }, { k: 'bm', l: 'Free-allocation benchmark, t/t', min: 0, max: 2, s: .001, v: 1.387 }, { k: 'fx', l: 'Dollars per euro', min: .9, max: 1.4, s: .0001, v: 1.079 }, { k: 'cob', l: 'Cobalt swap, $/lb', min: 10, max: 40, s: .01, v: 23.57 }, { k: 'cq', l: 'Cobalt tonnes a month', min: 1, max: 100, s: 1, v: 20 }],
      { ev: true, d: 'Defaults from the primer: CBAM price €82.32, Chinese default 3.300 t, benchmark 0.975 × 1.423, RDP $309.44, SMM low-carbon premium $25.71 and the K16 swap levels. The 1.6 t hydro figure is illustrative.' });
    u.on(v => { const ch = Math.max(v.hi - v.bm, 0) * v.cbp * v.fx, cl = Math.max(v.lo - v.bm, 0) * v.cbp * v.fx, hiA = v.lme + v.rdp + ch, loA = v.lme + v.rdp + v.lcp + cl, be = ch - cl;
      u.out([[usd(ch, 2), 'CBAM cost on high-carbon metal a tonne'], [usd(cl, 2), 'CBAM cost on low-carbon metal'], [usd(hiA, 0), 'all-in high-carbon'], [usd(loA, 0), 'all-in low-carbon'], [usd(be, 2), 'premium at which green breaks even', v.lcp < be ? 'up' : 'down'], [usd(v.cob * 2204.62 * v.cq * 12 / 1e6, 2) + 'm', 'cobalt notional fixed for 2027']]);
      u.chart(bars([['High carbon', hiA, C().bad, usd(hiA, 0)], ['Low carbon', loA, C().teal, usd(loA, 0)]]));
      u.verdict(v.lcp < be ? 'Green metal is cheaper delivered into the EU: the CBAM saving of ' + usd(be, 0) + ' beats the ' + usd(v.lcp, 0) + ' premium.' : 'At these inputs the low-carbon premium exceeds the CBAM saving: the buyer pays for green on reporting grounds, not cost.'); });
  };

  /* K17 nickel margin-liquidity stress */
  W.mt_mstress = (h) => {
    const u = build(h, 'Nickel margin-liquidity stress test', [{ k: 'q', l: 'Short tonnes a month (12 months)', min: 100, max: 5000, s: 100, v: 2000 }, { k: 'K', l: 'Fixed price sold, $', min: 10000, max: 25000, s: 1, v: 15388 }, { k: 'mult', l: 'Stress: price multiple of today', min: .5, max: 4, s: .01, v: 1.65 }, { k: 'th', l: 'CSA threshold, $m', min: 0, max: 100, s: 1, v: 20 }, { k: 'inv', l: 'Inventory, tonnes of nickel', min: 0, max: 50000, s: 500, v: 15000 }, { k: 'hc', l: 'Haircut on inventory, %', min: 0, max: 80, s: 1, v: 25 }, { k: 'line', l: 'Committed margin line, $m', min: 0, max: 1000, s: 10, v: 150 }, { k: 'del', l: 'Brand LME-deliverable', type: 'sel', v: 'no', o: [['no', 'No: matte or NPI'], ['yes', 'Yes: registered brand']] }],
      { ev: true, d: 'Producer short 24,000 t at curve minus $10 against LME nickel of $14,940 (14 December 2026). 1.65× replays 4–7 March 2022 and 3.48× the 8 March intraday high. Threshold, inventory, haircut and line are labelled assumptions.' });
    u.on(v => { const F = 14940 * v.mult, mtm = 12 * v.q * (v.K + 10) * v.mult - 12 * v.q * v.K, vm = Math.max(mtm - v.th * 1e6, 0), hc = v.del === 'yes' ? Math.max(v.hc - 15, 0) : v.hc, cov = v.inv * 14940 * v.mult * (1 - hc / 100), gap = Math.max(vm - cov - v.line * 1e6, 0);
      u.out([[usd(F, 0), 'stressed nickel price'], [usd(vm / 1e6, 0) + 'm', 'variation margin owed', 'down'], [usd(cov / 1e6, 0) + 'm', 'inventory collateral after haircut'], [usd(v.line, 0) + 'm', 'margin line'], [usd(gap / 1e6, 0) + 'm', 'unfunded gap', gap > 0 ? 'down' : 'up']]);
      const a = [], b = []; for (let x = .5; x <= 4.001; x += .1) { const mt = 12 * v.q * ((v.K + 10) * x - v.K); a.push([x, Math.max(mt - v.th * 1e6, 0) / 1e6]); b.push([x, (v.inv * 14940 * x * (1 - hc / 100) + v.line * 1e6) / 1e6]); }
      u.chart(plot({ h: 220, series: [{ pts: a, c: C().bad, l: 'Margin owed' }, { pts: b, c: C().teal, l: 'Cover' }], vlines: [[v.mult, 'stress']], xl: 'price multiple (margin owed against collateral and line)', yf: x => '$' + f(x, 0) + 'm', legend: 1, alt: 'Margin stress' }));
      u.verdict(gap > 0 ? 'Unfunded gap of ' + usd(gap / 1e6, 0) + 'm: the hedge would force a fire sale or a default. Cut the size, raise the threshold or secure a bigger line before trading.' : 'Funded at this stress: collateral and the line cover the call. A deliverable brand earns a lower haircut because the bank can sell it on the LME.'); });
  };

  /* ---------- Part L, Part R, K18-K26 and casebook widgets ---------- */
  const CNH0 = 6.71476, GF0 = 85160;
  const opt = (h, title, html) => { h.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ev">From the primer</span></h3>` + html; };

  /* L.1 GFEX margin, limit and conversion */
  W.mt_gfex = (h) => {
    const u = build(h, 'GFEX lithium carbonate: margin, limit and dollar price', [{ k: 'p', l: 'GFEX price, yuan a tonne (VAT incl.)', min: 40000, max: 200000, s: 10, v: GF0 }, { k: 'fx', l: 'USD/CNH', min: 6.4, max: 7.4, s: .00001, v: CNH0 }, { k: 'n', l: 'Lots (1 t each)', min: 1, max: 2000, s: 1, v: 100 }, { k: 'm', l: 'Margin rate, %', min: 5, max: 25, s: 1, v: 13 }, { k: 'lim', l: 'Daily limit, %', min: 4, max: 20, s: 1, v: 11 }],
      { ev: true, d: 'Defaults: dominant contract 85,160 yuan (SunSirs, 15 Dec 2026), USD/CNH 6.71476, speculative margin 13% and daily limit 11% (GFEX notices). Change them to replay an intervention.' });
    u.on(v => { const usdpx = v.p / 1.13 / v.fx, im = v.n * v.m / 100 * v.p, mv = v.n * v.lim / 100 * v.p;
      u.out([[usd(usdpx, 0), 'dollar price ex-VAT a tonne'], [f(im, 0) + ' yuan', 'initial margin'], [usd(im / v.fx, 0), 'margin in dollars'], [f(mv, 0) + ' yuan', 'P&L on one limit day', 'down'], [f(mv / im * 100, 0) + '%', 'limit move as a share of margin']]);
      u.verdict(v.lim >= v.m ? 'The limit is at least as wide as the margin: one limit day can wipe out the whole deposit. Expect the exchange to raise margins when it widens limits.' : 'Margin exceeds the limit: one limit day uses ' + f(v.lim / v.m * 100, 0) + '% of the deposit.'); });
  };

  /* K18 quanto swap */
  W.mt_gfexq = (h) => {
    const u = build(h, 'GFEX quanto swap: fixed price for a dollar buyer', [{ k: 'F', l: 'GFEX forward, yuan', min: 40000, max: 200000, s: 10, v: GF0 }, { k: 'sp', l: 'Lithium volatility, %', min: 10, max: 90, s: 1, v: 45 }, { k: 'sx', l: 'USD/CNH volatility, %', min: 1, max: 12, s: .5, v: 4 }, { k: 'r', l: 'Correlation lithium vs USD/CNH', min: -.9, max: .9, s: .05, v: -.2 }, { k: 'T', l: 'Average time to fixing, years', min: .1, max: 3, s: .01, v: .59 }, { k: 'mg', l: 'Bank margin, yuan a tonne', min: 0, max: 1000, s: 10, v: 300 }, { k: 'fx', l: 'USD/CNH', min: 6.4, max: 7.4, s: .00001, v: CNH0 }],
      { ev: true, d: 'Defaults from K18: GFEX 85,160 yuan and USD/CNH 6.71476 (15 Dec 2026); twelve 2027 fixings average 0.59 years; margin 300 yuan. Volatilities, correlation and margin are desk assumptions.' });
    u.on(v => { const q = Math.exp(v.r * v.sp / 100 * v.sx / 100 * v.T), Fq = v.F * q, K = Fq + v.mg, d = K / 1.13 / v.fx;
      u.out([[q.toFixed(5), 'quanto factor'], [f(Fq, 0) + ' yuan', 'quanto forward'], [f(K, 0) + ' yuan', 'fixed price with margin'], [usd(d, 0), 'fixed dollar price ex-VAT'], [sgn(Fq - v.F, 0) + ' yuan', 'convexity adjustment']]);
      const pts = []; for (let r = -.9; r <= .901; r += .05) pts.push([r, v.F * Math.exp(r * v.sp / 100 * v.sx / 100 * v.T)]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'Quanto forward' }], vlines: [[v.r, 'now']], xl: 'correlation', yf: x => f(x, 0), alt: 'Quanto forward against correlation' })); });
  };

  /* L.2 and K19 basis */
  W.mt_libasis = (h) => {
    const u = build(h, 'GFEX against CIF Asia: the lithium basis', [{ k: 'L', l: 'CME lithium carbonate CIF CJK, $ a kg', min: 5, max: 30, s: .01, v: 12.33 }, { k: 'p', l: 'GFEX, yuan a tonne', min: 40000, max: 200000, s: 10, v: GF0 }, { k: 'fx', l: 'USD/CNH', min: 6.4, max: 7.4, s: .00001, v: CNH0 }, { k: 't', l: 'Tonnes a month', min: 0, max: 5000, s: 50, v: 500 }, { k: 'm', l: 'Months', min: 1, max: 24, s: 1, v: 12 }],
      { ev: true, d: 'Defaults: CME December 2026 $12.33/kg (Barchart), GFEX 85,160 yuan (SunSirs) and CNH 6.71476, as in L.2.' });
    u.on(v => { const g = v.p / 1.13 / v.fx, b = v.L * 1000 - g, ex = b * v.t * v.m;
      u.out([[usd(g, 0), 'GFEX in dollars ex-VAT'], [usd(v.L * 1000, 0), 'CIF Asia a tonne'], [usd(b, 0), 'basis a tonne', b >= 0 ? 'up' : 'down'], [usd(ex / 1e6, 1) + 'm', 'basis exposure over the period']]);
      u.chart(bars([['GFEX ex-VAT', g, C().navy, usd(g, 0)], ['CIF Asia', v.L * 1000, C().gold, usd(v.L * 1000, 0)]]));
      u.verdict('A buyer who pays GFEX but hedges on CME carries ' + usd(Math.abs(b), 0) + ' a tonne of basis risk: a basis swap fixes it.'); });
  };

  /* L.3 export-licence shortfall */
  W.mt_exctl = (h) => {
    const u = build(h, 'Export-licence shortfall', [{ k: 's', l: 'Chinese share of refined supply, %', min: 10, max: 100, s: 1, v: 85 }, { k: 'D', l: 'Annual demand outside China, t', min: 1000, max: 100000, s: 500, v: 20000 }, { k: 'd', l: 'Delay, days', min: 0, max: 365, s: 5, v: 60 }, { k: 'a', l: 'Share still licensed, %', min: 0, max: 100, s: 5, v: 30 }],
      { ev: true, d: 'China 85% of magnet rare-earth separation (IEA 2026). Demand and licensed share are illustrative.' });
    u.on(v => { const g = v.s / 100 * v.D * v.d / 365 * (1 - v.a / 100);
      u.out([[f(g, 0) + ' t', 'supply gap'], [f(g / v.D * 100, 1) + '%', 'of a year’s ex-China demand']]);
      const pts = []; for (let d = 0; d <= 365; d += 15) pts.push([d, v.s / 100 * v.D * d / 365 * (1 - v.a / 100)]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().bad, l: 'Gap' }], vlines: [[v.d, 'delay']], xl: 'days of delay', yf: x => f(x, 0) + ' t', alt: 'Gap against delay' })); });
  };

  /* L.4 NdPr */
  W.mt_ndpr = (h) => {
    const u = build(h, 'NdPr: China, ex-China and the US floor', [{ k: 'cn', l: 'China NdPr oxide, $ a kg ex-VAT', min: 40, max: 200, s: .01, v: 97.19 }, { k: 'fob', l: 'Ex-China price, $ a kg', min: 40, max: 250, s: 1, v: 121 }, { k: 'fl', l: 'Floor, $ a kg', min: 0, max: 200, s: 1, v: 110 }, { k: 't', l: 'Tonnes in the quarter', min: 0, max: 5000, s: 10, v: 1018 }],
      { ev: true, d: 'China $97.19/kg and ex-China $113–130/kg (mid $121) as in L.4; floor $110 (MP 8-K); 1,018 t is MP’s Q3 2026 output, indicative.' });
    u.on(v => { const pr = v.fob / v.cn - 1, pay = Math.max(v.fl - v.cn, 0);
      u.out([[f(pr * 100, 0) + '%', 'ex-China premium'], [usd(pay, 2), 'floor top-up a kg if paid on the China price'], [usd(pay * v.t * 1000 / 1e6, 1) + 'm', 'floor payment for the quarter']]);
      u.chart(bars([['China', v.cn, C().bad, usd(v.cn, 2)], ['Floor', v.fl, C().navy, usd(v.fl, 0)], ['Ex-China', v.fob, C().teal, usd(v.fob, 0)]])); });
  };

  /* R.2, K21, K24 floor payment */
  W.mt_floorpay = (h) => {
    const u = build(h, 'Price-floor payment with upside share', [{ k: 'P', l: 'Quarterly VWAP, $ a kg', min: 40, max: 250, s: 1, v: 95 }, { k: 'fl', l: 'Floor, $ a kg', min: 50, max: 200, s: 1, v: 110 }, { k: 'sh', l: 'Upside share above the floor, %', min: 0, max: 60, s: 1, v: 30 }, { k: 't', l: 'Tonnes a year', min: 0, max: 20000, s: 100, v: 4000 }],
      { ev: true, d: 'Floor $110 and 30% upside share from the MP–DoD agreement (MP 8-K); 4,000 t a year is illustrative.' });
    u.on(v => { const kg = v.t * 1000, pay = Math.max(v.fl - v.P, 0) * kg, back = v.sh / 100 * Math.max(v.P - v.fl, 0) * kg, net = Math.max(v.P, v.fl) - v.sh / 100 * Math.max(v.P - v.fl, 0);
      u.out([[usd(net, 2), 'net realised price a kg'], [usd(pay / 1e6, 1) + 'm', 'paid by the government a year'], [usd(back / 1e6, 1) + 'm', 'paid back to the government a year']]);
      const pts = []; for (let p = 40; p <= 250; p += 5) pts.push([p, Math.max(p, v.fl) - v.sh / 100 * Math.max(p - v.fl, 0)]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'Net price' }, { pts: [[40, 40], [250, 250]], c: C().muted, l: 'Market' }], vlines: [[v.P, 'VWAP']], xl: 'market price, $ a kg', yf: x => '$' + f(x, 0), legend: 1, alt: 'Net price against market' })); });
  };

  /* L.6, K25, K26 China access */
  W.mt_access = (h, p) => {
    const R = { qfii: ['QFII or RQFII licence', 'Direct onshore account; quota, custody and reporting; GFEX lithium open to QFII since 4 March 2025.'], ovs: ['Overseas trader via a futures broker', 'Internationalised contracts only; margin may be posted in dollars at a discount factor.'], trs: ['Offshore swap with a bank', 'No onshore account; the bank hedges under its licence and passes on cost, limits and disruption risk (K25).'], cdb: ['Policy-bank or ECA finance', 'For projects rather than price exposure: compare cost and strings (K26).'] };
    const u = build(h, 'China access: route and dollar margin', [{ k: 'rt', l: 'Route', type: 'sel', v: (p && p.rt) || 'ovs', o: Object.keys(R).map(k => [k, R[k][0]]) }, { k: 'n', l: 'Lots', min: 1, max: 5000, s: 1, v: 1000 }, { k: 'm', l: 'Margin rate, %', min: 5, max: 25, s: 1, v: 13 }, { k: 'p', l: 'GFEX price, yuan', min: 40000, max: 200000, s: 10, v: GF0 }, { k: 'fx', l: 'USD/CNH', min: 6.4, max: 7.4, s: .00001, v: CNH0 }, { k: 'df', l: 'Dollar discount factor', min: .8, max: 1, s: .01, v: .95 }],
      { ev: true, d: 'Defaults as in L.6: 1,000 lots, 13% margin, 85,160 yuan, CNH 6.71476 and the exchange’s 0.95 factor for dollars.' });
    u.on(v => { const y = v.n * v.m / 100 * v.p, d = y / v.fx / v.df;
      u.out([[f(y, 0) + ' yuan', 'margin in yuan'], [usd(y / v.fx, 0), 'at the rate'], [usd(d, 0), 'dollars to post after the discount']]);
      u.verdict('<b>' + esc(R[v.rt][0]) + '.</b> ' + esc(R[v.rt][1])); });
  };

  /* R.6 and K22 RKAB */
  W.mt_rkab = (h) => {
    const u = build(h, 'RKAB quota and the nickel price', [{ k: 'q', l: 'RKAB quota, m wet tonnes', min: 150, max: 400, s: 5, v: 265 }, { k: 'D', l: 'Ore demand, m t', min: 200, max: 400, s: 5, v: 330 }, { k: 'sh', l: 'Indonesian share of world nickel, %', min: 30, max: 80, s: .1, v: 66.7 }, { k: 'e', l: 'Supply minus demand elasticity', min: .1, max: 1.5, s: .05, v: .25 }, { k: 'P', l: 'LME nickel, $', min: 10000, max: 30000, s: 10, v: 14940 }],
      { ev: true, d: 'Quota 260–270m wmt for 2026 and demand about 330m t (Argus), Indonesia 66.7% (USGS), nickel $14,940 (14 Dec). The elasticity is illustrative.' });
    u.on(v => { const gap = Math.max(v.D - v.q, 0) / v.D, g = gap * v.sh / 100, dp = g / v.e;
      u.out([[f(gap * 100, 1) + '%', 'ore shortfall against demand'], [f(g * 100, 1) + '%', 'world nickel supply at risk'], [sgn(dp * 100, 0) + '%', 'indicative price move', 'up'], [usd(v.P * (1 + dp), 0), 'indicative nickel price']]);
      u.verdict('Ore shortfalls are softened by stocks, Philippine imports and slower HPAL ramp-ups; treat the price move as an upper bound.'); });
  };

  /* R.9 and K23 cobalt */
  W.mt_cobquota = (h) => {
    const u = build(h, 'DRC cobalt quota and stockpile finance', [{ k: 'Q', l: 'National quota, t a year', min: 0, max: 230000, s: 100, v: 96600 }, { k: 'sh', l: 'Borrower’s share of quota, %', min: 1, max: 50, s: 1, v: 8 }, { k: 'stk', l: 'Stockpile, t of cobalt', min: 100, max: 20000, s: 100, v: 5000 }, { k: 'px', l: 'Hydroxide, $ a lb', min: 4, max: 30, s: .01, v: 12.7 }, { k: 'vol', l: 'Price volatility, %', min: 10, max: 90, s: 1, v: 45 }, { k: 'sus', l: 'Exports', type: 'sel', v: 'quota', o: [['quota', 'Under the quota'], ['sus', 'Suspended (12-month horizon)']] }],
      { ev: true, d: 'Quota 96,600 t, hydroxide $12.70/lb (S&P Global, 23 Nov 2026) and the 30 November 2026 suspension as in R.9 and K23. Share, stockpile and volatility are desk assumptions.' });
    u.on(v => { const val = v.stk * 2204.62 * v.px, mo = v.sus === 'sus' ? 12 : v.stk / (v.sh / 100 * v.Q / 12), hc = 1 - Math.exp(-2.33 * v.vol / 100 * Math.sqrt(Math.min(mo, 24) / 12)), adv = Math.floor((1 - hc) * 20) / 20;
      u.out([[usd(val / 1e6, 0) + 'm', 'stockpile value'], [f(mo, 1), 'months to export'], [f(hc * 100, 0) + '%', 'price haircut for that horizon'], [f(adv * 100, 0) + '%', 'advance rate (rounded down to 5%)'], [usd(val * adv / 1e6, 0) + 'm', 'loan available']]);
      const pts = []; for (let m = 1; m <= 24; m++) pts.push([m, 100 * (1 - Math.exp(-2.33 * v.vol / 100 * Math.sqrt(m / 12)))]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().bad, l: 'Haircut' }], vlines: [[Math.min(mo, 24), 'horizon']], xl: 'months to export', yf: x => f(x, 0) + '%', alt: 'Haircut against months' })); });
  };

  /* R.7 Latin American lithium state take */
  W.mt_latam = (h) => {
    const u = build(h, 'Lithium state take: Chile against Argentina', [{ k: 'P', l: 'Carbonate price, $ a tonne', min: 5000, max: 40000, s: 50, v: 11223 }, { k: 'c', l: 'Cash cost, $ a tonne', min: 3000, max: 15000, s: 10, v: 6108 }, { k: 'cl', l: 'Chile state share of operating margin, %', min: 40, max: 90, s: 1, v: 70 }, { k: 'roy', l: 'Argentina provincial royalty, % of revenue (assumption)', min: 0, max: 10, s: .5, v: 3 }, { k: 'tax', l: 'Argentina income tax under RIGI, % (assumption)', min: 0, max: 40, s: 1, v: 25 }],
      { ev: true, d: 'Price $11,223 is GFEX ex-VAT in dollars (L.1); cost $6,108 is Cauchari-Olaroz C1 (K20); Chile’s 70% share applies to new production in 2025–30 (R.7). Argentine royalty and tax are labelled assumptions.' });
    u.on(v => { const m = v.P - v.c, ch = m * (1 - v.cl / 100), ar = (m - v.roy / 100 * v.P) * (1 - v.tax / 100);
      u.out([[usd(m, 0), 'operating margin a tonne'], [usd(ch, 0), 'kept by the operator in Chile'], [usd(ar, 0), 'kept by the operator in Argentina']]);
      u.chart(bars([['Chile', ch, C().navy, usd(ch, 0)], ['Argentina', ar, C().teal, usd(ar, 0)]])); });
  };

  /* R.10 stockpile cost */
  W.mt_stock = (h) => {
    const u = build(h, 'Strategic stockpile: what it costs to hold', [{ k: 't', l: 'Tonnes held', min: 100, max: 100000, s: 100, v: 10000 }, { k: 'P', l: 'Price, $ a tonne', min: 1000, max: 100000, s: 100, v: 30000 }, { k: 'r', l: 'Funding rate, %', min: 0, max: 10, s: .01, v: 4.14 }, { k: 'st', l: 'Storage and insurance, $ a tonne a year', min: 0, max: 500, s: 5, v: 60 }],
      { ev: true, d: 'Funding at SOFR 4.14% (14 Dec 2026). Tonnage, price and storage are illustrative. The IEA puts the net cost of stockpiling 11 high-risk materials below $900m a year (R.10).' });
    u.on(v => { const val = v.t * v.P, fund = val * v.r / 100, sto = v.t * v.st;
      u.out([[usd(val / 1e6, 0) + 'm', 'value held'], [usd(fund / 1e6, 1) + 'm', 'funding cost a year'], [usd(sto / 1e6, 1) + 'm', 'storage a year'], [usd((fund + sto) / 1e6, 1) + 'm', 'total carry a year']]); });
  };

  /* R.1 and R.12 supply shock */
  W.mt_shock = (h, p) => {
    const PR = { co: ['DRC cobalt quota', 74.2, 58, 4], re: ['China rare-earth licences', 85, 50, 2], ni: ['Indonesian nickel quota cut', 66.7, 15, 2], cu: ['Chilean copper strike', 23, 10, 1] };
    const d0 = PR[(p && p.preset) || 'co'];
    const u = build(h, 'Supply-shock simulator', [{ k: 'pr', l: 'Preset', type: 'sel', v: (p && p.preset) || 'co', o: Object.keys(PR).map(k => [k, PR[k][0]]) }, { k: 's', l: 'Country share, %', min: 1, max: 100, s: .1, v: d0[1] }, { k: 'x', l: 'Cut, % of that country', min: 0, max: 100, s: 1, v: d0[2] }, { k: 'c', l: 'Months of stock cover', min: 0, max: 12, s: .5, v: d0[3] }, { k: 'ed', l: 'Demand elasticity', min: -1, max: 0, s: .05, v: -.15 }, { k: 'es', l: 'Supply elasticity', min: 0, max: 1, s: .05, v: .1 }],
      { ev: true, d: 'Shares from USGS and the IEA as in R.12; cuts, cover and elasticities are illustrative. Choosing a preset resets the sliders.' });
    let last = (p && p.preset) || 'co';
    u.on(v => { if (v.pr !== last) { last = v.pr; const d = PR[v.pr]; [['s', 1], ['x', 2], ['c', 3]].forEach(([k, i]) => { const e = h.querySelector(`[data-k="${k}"]`); e.value = d[i]; e.dispatchEvent(new Event('input', { bubbles: true })); }); return; }
      const g = v.s / 100 * v.x / 100 - v.c / 12, dp = Math.max(g, 0) / (v.es - v.ed);
      u.out([[f(g * 100, 1) + '%', 'net supply gap after stocks'], [sgn(dp * 100, 0) + '%', 'indicative price move', 'up']]);
      u.verdict(g <= 0 ? 'Stocks cover the cut: prices move on fear, not on shortage, until cover runs out.' : 'Gap of ' + f(g * 100, 1) + '% of world supply: with these elasticities the price must rise about ' + f(dp * 100, 0) + '% to ration demand.'); });
  };

  /* R.11 chokehold atlas */
  W.mt_atlas = (h, p) => {
    const A = (p && p.atlas) || []; const mins = [...new Set(A.map(r => r[0]))];
    const u = build(h, 'Chokehold atlas', [{ k: 'm', l: 'Mineral', type: 'sel', v: 'all', o: [['all', 'All minerals']].concat(mins.map(m => [m, m])) }, { k: 'th', l: 'Show shares above, %', min: 0, max: 90, s: 5, v: 0 }], { ev: true, d: 'Shares by mineral, stage and country from USGS and the IEA, as listed in R.11.' });
    u.on(v => { const rows = A.filter(r => (v.m === 'all' || r[0] === v.m) && r[3] >= v.th).sort((a, b) => b[3] - a[3]);
      u.out([[String(rows.length), 'choke points shown'], [rows.length ? rows[0][2] + ' ' + f(rows[0][3], 1) + '%' : '–', 'largest single share']]);
      u.chart(rows.map(r => `<div style="margin:.45rem 0"><div class="small"><b>${esc(r[0])} · ${esc(r[1])} · ${esc(r[2])}: ${f(r[3], 1)}%</b> <span class="muted">${esc(r[4])}</span></div><i style="display:block;height:.7rem;width:${Math.max(1, r[3])}%;background:${r[3] >= 50 ? C().bad : C().teal};border-radius:2px"></i></div>`).join('')); });
  };

  /* R.8 and R.13 producer map */
  W.mt_map = (h, p) => {
    const M = (p && p.map) || [];
    opt(h, 'Producer map: country by country', `<div class="ctrls"><div><label>Search country or company<input type="text" data-q placeholder="for example Chile or Zijin"></label></div></div><div data-g style="display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.6rem"></div><p class="small muted">Shares from USGS 2026 and producer reports, as in R.13.</p>`);
    const g = h.querySelector('[data-g]'), q = h.querySelector('[data-q]');
    const draw = () => { const t = q.value.toLowerCase(); g.innerHTML = M.filter(r => !t || r.join(' ').toLowerCase().includes(t)).map(r => `<div class="card" style="padding:.6rem;border:1px solid var(--line,#ccc);border-radius:6px"><b>${esc(r[0])}</b><div class="small">${esc(r[1])}</div><div class="small muted">${esc(r[2])}</div></div>`).join('') || '<p class="small">No match.</p>'; };
    q.addEventListener('input', draw); draw();
  };

  /* Producer cards (R.3-R.5) and casebook cards with the control quiz */
  W.mt_cards = (h, p) => {
    const cards = (p && p.cards) || [], quiz = p && p.quiz;
    let html = `<div class="ctrls"><div><label>Card<select data-c>${cards.map((c, i) => `<option value="${i}">${esc(c.t)}</option>`).join('')}</select></label></div></div><div data-body></div>`;
    if (quiz) html += `<h4 style="margin-top:1rem">Which control would have stopped it?</h4><div data-quiz></div><button type="button" data-check>Check answers</button><div class="verdict" data-res hidden></div>`;
    opt(h, (p && p.title) || 'Cards', html);
    const body = h.querySelector('[data-body]'), sel = h.querySelector('[data-c]');
    const draw = () => { const c = cards[+sel.value] || { rows: [] }; body.innerHTML = `<dl style="display:grid;grid-template-columns:minmax(7rem,30%) 1fr;gap:.3rem .8rem">${c.rows.map(r => `<dt class="small"><b>${esc(r[0])}</b></dt><dd class="small" style="margin:0">${esc(r[1])}</dd>`).join('')}</dl>`; };
    sel.addEventListener('change', draw); if (cards.length) draw(); else sel.parentNode.parentNode.hidden = true;
    if (quiz) { const ctl = quiz.map(q => q[1]), order = ctl.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % ctl.length) - ((b * 7 + 3) % ctl.length));
      h.querySelector('[data-quiz]').innerHTML = quiz.map((q, i) => `<div style="margin:.35rem 0"><label class="small"><b>${esc(q[0])}</b><select data-qi="${i}" style="display:block;width:100%;max-width:100%"><option value="">Choose a control</option>${order.map(j => `<option value="${j}">${esc(ctl[j])}</option>`).join('')}</select></label></div>`).join('');
      h.querySelector('[data-check]').addEventListener('click', () => { let ok = 0; h.querySelectorAll('[data-qi]').forEach(s => { const good = +s.value === +s.dataset.qi && s.value !== ''; ok += good; s.style.outline = '2px solid ' + (good ? C().good : C().bad); }); const r = h.querySelector('[data-res]'); r.hidden = false; r.textContent = ok + ' of ' + quiz.length + ' correct.' + (ok < quiz.length ? ' Red outlines mark the wrong matches; the answers are in the table above.' : ' Every blow-up had a cheap control.'); }); }
  };
})();
