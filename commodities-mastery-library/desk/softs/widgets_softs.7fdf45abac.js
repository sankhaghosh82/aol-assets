/* Softs widgets. Loaded after ../widgets.js and before ../engine.js. Readings are mid-December 2026 from the primer; other inputs are illustrative. */
(function () {
  'use strict';
  const W = window.W, plot = window.DeskPlot;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d));
  const sgn = (x, d = 0) => (!isFinite(x) ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d));
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold') || '#D4A129', navy: css('--navy') || '#12305A', teal: css('--teal') || '#0F4C5C', bad: css('--bad') || '#A33B2B', good: css('--good') || '#5B7F3A', muted: css('--muted') || '#6B7280' });
  const safe = (a, b) => (b === 0 || !isFinite(b)) ? 0 : a / b;
  const LB = 22.0462; // 1 c/lb = $22.0462 a tonne
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const nd = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}${note && note.m ? `<p class="small math">${note.m}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => { o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) ? +i.value : 0); }); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    const api = {
      get, on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); host.addEventListener('change', run); run(); if (window.renderMathInElement) try { window.renderMathInElement(host, KX); } catch (e) { } },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; },
      set(k, v) { const i = host.querySelector(`[data-k="${k}"]`); if (i) i.value = v; }
    };
    return api;
  }
  const KX = { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false };
  /* simple horizontal bar chart */
  function hbars(items, o = {}) {
    const c = C(), w = 640, rh = 30, L = o.L || 170, h = items.length * rh + 20;
    const vals = items.map(i => i[1]), mx = Math.max(...vals.map(Math.abs), 1e-9), neg = vals.some(v => v < 0);
    const x0 = neg ? L + (w - L - 90) / 2 : L, sc = (neg ? (w - L - 90) / 2 : (w - L - 90)) / mx;
    let s = `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Bar chart')}">`;
    items.forEach((it, i) => { const y = 10 + i * rh, v = it[1], bw = Math.abs(v) * sc, x = v >= 0 ? x0 : x0 - bw;
      s += `<text x="${L - 8}" y="${y + 17}" text-anchor="end">${esc(it[0])}</text><rect x="${x}" y="${y + 4}" width="${bw}" height="${rh - 10}" fill="${it[2] || (v >= 0 ? c.teal : c.bad)}" rx="3"/><text x="${v >= 0 ? x + bw + 6 : x0 + 6}" y="${y + 17}">${esc(it[3] || f(v, o.d || 0))}</text>`; });
    if (neg) s += `<line x1="${x0}" x2="${x0}" y1="6" y2="${h - 6}" stroke="${c.muted}"/>`;
    return s + '</svg>';
  }

  /* ---------- contract data (mid-December 2026 readings from the primer) ---------- */
  const K = {
    sb: { n: 'Sugar No.11', size: 112000, unit: 'c/lb', mult: 1120, tick: .01, px: 17.45, cur: '$', lot: 'lb' },
    sw: { n: 'White Sugar No.5', size: 50, unit: '$/t', mult: 50, tick: .10, px: 501.90, cur: '$', lot: 't' },
    kc: { n: 'Coffee C arabica', size: 37500, unit: 'c/lb', mult: 375, tick: .05, px: 270.70, cur: '$', lot: 'lb' },
    rc: { n: 'Robusta London', size: 10, unit: '$/t', mult: 10, tick: 1, px: 2629, cur: '$', lot: 't' },
    cc: { n: 'Cocoa New York', size: 10, unit: '$/t', mult: 10, tick: 1, px: 5167, cur: '$', lot: 't' },
    c: { n: 'Cocoa London', size: 10, unit: '£/t', mult: 10, tick: 1, px: 4261, cur: '£', lot: 't' },
    ct: { n: 'Cotton No.2', size: 50000, unit: 'c/lb', mult: 500, tick: .01, px: 92.39, cur: '$', lot: 'lb' },
    oj: { n: 'FCOJ-A', size: 15000, unit: 'c/lb', mult: 150, tick: .05, px: 116.15, cur: '$', lot: 'lb solids' }
  };
  const tonnesPerLot = k => K[k].lot === 't' ? K[k].size : K[k].size * 0.45359237 / 1000;

  W.units_softs = (h) => {
    const u = build(h, 'Softs unit converter', [
      { k: 'q', l: 'Quantity', type: 'num', v: 1000 },
      { k: 'u', l: 'Unit', type: 'sel', v: 't', o: [['t', 'Tonnes'], ['lb', 'Pounds'], ['bag', 'Coffee bags (60 kg)'], ['cbag', 'Cocoa bags (64 kg)'], ['bale', 'Cotton bales (480 lb)'], ['kg', 'Kilograms']] },
      { k: 'p', l: 'Price, cents a pound', min: 5, max: 400, s: .05, v: 17.45 }], { d: 'One tonne is 2,204.62 lb, so 1 cent a pound is $22.0462 a tonne. A coffee bag is 60 kg, a cocoa bag 64 kg and a US cotton bale 480 lb.', m: '\\(P_{\\$/t} = P_{c/lb} \\times 22.0462\\)', ev: true });
    const KG = { t: 1000, lb: .45359237, bag: 60, cbag: 64, bale: 480 * .45359237, kg: 1 };
    u.on(v => { const kg = v.q * KG[v.u], t = kg / 1000;
      u.out([[f(t, 2), 'tonnes'], [f(kg / .45359237, 0), 'pounds'], [f(kg / 60, 0), 'coffee bags'], [f(kg / (480 * .45359237), 0), 'cotton bales'], [usd(v.p * LB, 2), 'price a tonne'], [usd(t * v.p * LB, 0), 'value of the quantity'],
        [f(t / tonnesPerLot('sb'), 2), 'No.11 lots (50.8 t)'], [f(t / tonnesPerLot('kc'), 2), 'Coffee C lots (17.0 t)'], [f(t / 10, 2), 'cocoa or robusta lots (10 t)'], [f(t / tonnesPerLot('ct'), 2), 'cotton lots (22.7 t)']]); });
  };

  W.contract_softs = (h, p) => {
    const ks = p.mkt === 'all' ? Object.keys(K) : p.mkt === 'sb' ? ['sb', 'sw'] : p.mkt === 'kc' ? ['kc', 'rc'] : p.mkt === 'cc' ? ['cc', 'c'] : [p.mkt in K ? p.mkt : 'sb'];
    const u = build(h, 'Contract notional and tick calculator', [
      { k: 'm', l: 'Contract', type: 'sel', v: ks[0], o: ks.map(k => [k, K[k].n]) },
      { k: 'n', l: 'Lots', min: 1, max: 500, s: 1, v: 10 },
      { k: 'mv', l: 'Price move, in price units', min: -500, max: 500, s: .05, v: 1 }], { d: 'Notional = price × multiplier × lots. The multiplier turns one price unit into money: for No.11 one cent a pound on 112,000 lb is $1,120.', m: '\\(\\text{P\\&L} = \\Delta P \\times \\text{multiplier} \\times \\text{lots}\\)', ev: true });
    u.on(v => { const k = K[v.m]; const not = k.px * k.mult * v.n;
      u.out([[f(k.px, 2) + ' ' + k.unit, 'settlement, mid-December 2026'], [k.cur + f(not, 0), 'notional'], [k.cur + f(k.mult, 0), 'value of one price unit a lot'], [k.cur + f(k.mult * k.tick, 2), 'value of one tick a lot'], [f(tonnesPerLot(v.m) * v.n, 1), 'tonnes'], [(v.mv * k.mult * v.n >= 0 ? '' : '−') + k.cur + f(Math.abs(v.mv * k.mult * v.n), 0), 'profit or loss for a long', v.mv >= 0 ? 'up' : 'down']]);
      u.verdict(`${k.n}: ${f(k.size, 0)} ${k.lot} a lot, minimum tick ${f(k.tick, 2)} ${k.unit}. A move of ${sgn(v.mv, 2)} is ${sgn(safe(v.mv, k.px) * 100, 2)}% of the price.`); });
  };

  W.cot_softs = (h) => {
    const M = { sb: ['Sugar No.11', 139431, -250000, 300000], ct: ['Cotton No.2', 69846, -80000, 110000], kc: ['Coffee C', 1701, -30000, 70000], cc: ['New York cocoa', -15365, -50000, 60000] };
    const u = build(h, 'Positioning gauge (COT index)', [
      { k: 'm', l: 'Market', type: 'sel', v: 'sb', o: Object.keys(M).map(k => [k, M[k][0]]) },
      { k: 'net', l: 'Managed-money net, lots', type: 'num', v: 139431 },
      { k: 'lo', l: 'Lowest net over the look-back', type: 'num', v: -250000 },
      { k: 'hi', l: 'Highest net over the look-back', type: 'num', v: 300000 }], { d: 'Net positions on 8 December 2026 are from the CFTC; the look-back range is illustrative. Above 80 is crowded long, below 20 crowded short.', m: '\\(\\text{COT index} = 100 \\times \\dfrac{\\text{net} - \\min}{\\max - \\min}\\)' });
    let last = 'sb';
    u.on(v => { if (v.m !== last) { last = v.m; u.set('net', M[v.m][1]); u.set('lo', M[v.m][2]); u.set('hi', M[v.m][3]); v = u.get(); }
      const idx = Math.max(0, Math.min(100, 100 * safe(v.net - v.lo, v.hi - v.lo)));
      u.out([[f(idx, 0), 'COT index, 0 to 100', idx > 80 ? 'down' : idx < 20 ? 'up' : ''], [sgn(v.net, 0), 'net lots'], [idx > 80 ? 'Crowded long' : idx < 20 ? 'Crowded short' : 'Neutral', 'reading']]);
      u.chart(hbars(Object.keys(M).map(k => [M[k][0], k === v.m ? v.net : M[k][1]]), { alt: 'Managed-money net positions' }));
      u.verdict(idx > 80 ? 'Funds are crowded long: bad news can force selling.' : idx < 20 ? 'Funds are crowded short: a supply scare can force short covering, as in cocoa in 2024.' : 'Positioning is not extreme, so it adds little to a directional view.'); });
  };

  W.chain_value = (h) => {
    const u = build(h, 'Value along the chain: a 100 g chocolate bar', [
      { k: 'rp', l: 'Retail price of the bar, $', min: 1, max: 8, s: .05, v: 3.5 },
      { k: 'cg', l: 'Cocoa beans in the bar, grams', min: 5, max: 90, s: 1, v: 40 },
      { k: 'bp', l: 'Bean price, $ a tonne', min: 1500, max: 12000, s: 10, v: 5167 },
      { k: 'fs', l: 'Farmgate share of the export price, %', min: 30, max: 90, s: 1, v: 60 }], { d: 'Bean cost in the bar = grams ÷ 1,000,000 × price a tonne. The farmer receives the farmgate share of the export value; the rest of the retail price pays grinding, manufacturing, brand and shop.', m: '\\(\\text{bean cost} = \\frac{g}{10^6} \\times P_{\\$/t}\\)' });
    u.on(v => { const bean = v.cg / 1e6 * v.bp, farm = bean * v.fs / 100, rest = v.rp - bean;
      u.out([[usd(bean, 3), 'cocoa bean cost in the bar'], [f(safe(bean, v.rp) * 100, 1) + '%', 'of the retail price'], [usd(farm, 3), 'reaching the farmer'], [f(safe(farm, v.rp) * 100, 1) + '%', 'farmer share of retail'], [usd(rest, 2), 'processing, brand, retail and tax']]);
      u.chart(hbars([['Farmer', farm, C().good, usd(farm, 3)], ['Origin, export', bean - farm, C().teal, usd(bean - farm, 3)], ['Grind, make, brand, retail', Math.max(rest, 0), C().navy, usd(rest, 2)]], { alt: 'Value split' }));
      u.verdict(`At $${f(v.bp, 0)} a tonne beans are ${f(safe(bean, v.rp) * 100, 0)}% of the shelf price, which is why brands could absorb part of the 2024 spike for months before raising prices.`); });
  };

  W.mill_mix = (h) => {
    const u = build(h, 'Mill mix and crop calculator: Centre-South Brazil', [
      { k: 'cane', l: 'Cane crushed, million tonnes', min: 450, max: 700, s: 1, v: 600 },
      { k: 'atr', l: 'ATR, kg of recoverable sugar a tonne of cane', min: 120, max: 160, s: .5, v: 140 },
      { k: 'mix', l: 'Sugar mix, % of ATR', min: 35, max: 55, s: .1, v: 52 },
      { k: 'af', l: 'kg ATR per kg sugar', min: 1.03, max: 1.07, s: .001, v: 1.047 },
      { k: 'ae', l: 'kg ATR per litre hydrous ethanol', min: 1.6, max: 1.8, s: .001, v: 1.691 }], { d: 'UNICA reports cane, ATR and mix every fortnight. The crop equation turns them into sugar and ethanol output. Conversion factors are standard approximations from the primer; cane and ATR inputs are illustrative.', m: '\\(\\text{sugar} = \\dfrac{\\text{cane} \\times ATR \\times \\text{mix}}{1.047}\\), \\(\\text{ethanol} = \\dfrac{\\text{cane} \\times ATR \\times (1-\\text{mix})}{1.691}\\)', ev: true });
    u.on(v => { const atrT = v.cane * v.atr / 1000, sug = atrT * v.mix / 100 / v.af, eth = atrT * (1 - v.mix / 100) / v.ae;
      const d1 = (v.cane * v.atr / 1000) * .01 / v.af;
      u.out([[f(atrT, 1) + ' Mt', 'total recoverable sugar'], [f(sug, 2) + ' Mt', 'sugar output'], [f(eth, 1) + ' bn L', 'ethanol output'], [f(d1, 2) + ' Mt', 'sugar per point of mix']]);
      const pts = Array.from({ length: 21 }, (_, i) => [35 + i, atrT * (35 + i) / 100 / v.af]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, wd: 2.5 }], dots: [[v.mix, sug, C().gold, 5, f(sug, 1) + ' Mt']], xl: 'sugar mix, %', yl: 'sugar, Mt', alt: 'Sugar output against mix' }));
      u.verdict(`Each point of mix moves about ${f(d1, 2)} Mt of sugar. That is why the market watches the mix in every UNICA report and why ethanol parity matters.`); });
  };

  W.white_premium = (h) => {
    const u = build(h, 'White premium and refining margin', [
      { k: 'w', l: 'No.5 white sugar, $ a tonne', min: 300, max: 800, s: .1, v: 501.9 },
      { k: 'r', l: 'No.11 raw sugar, cents a pound', min: 10, max: 30, s: .01, v: 17.45 },
      { k: 'pol', l: 'Polarisation and loss factor (raws per tonne of whites)', min: 1.03, max: 1.10, s: .005, v: 1.05 },
      { k: 'c', l: 'Refining cost, $ a tonne', min: 50, max: 150, s: 1, v: 95 }], { d: 'March No.5 and March No.11 settled at $501.90 and 17.45 cents on 15 December 2026 (Czapp). Refining cost and the loss factor are approximations from the primer.', m: '\\(WP = P_{No.5} - 22.0462\\,P_{No.11}\\); margin \\(= P_{No.5} - k\\,22.0462\\,P_{No.11} - c\\)', ev: true });
    u.on(v => { const raw = v.r * LB, wp = v.w - raw, m = v.w - raw * v.pol - v.c;
      u.out([[usd(raw, 2), 'raws in $ a tonne'], [usd(wp, 2), 'white premium', wp > v.c ? 'up' : 'down'], [usd(m, 2), 'refining margin after losses and cost', m > 0 ? 'up' : 'down'], [m > 0 ? 'Run' : 'Slow down', 'refiner decision']]);
      const pts = Array.from({ length: 41 }, (_, i) => { const r = 12 + i * .4; return [r, v.w - r * LB * v.pol - v.c]; });
      u.chart(plot({ h: 200, series: [{ pts, c: C().teal, wd: 2.5 }], dots: [[v.r, m, C().gold, 5, usd(m, 0)]], xl: 'No.11, c/lb', yl: 'margin, $/t', alt: 'Margin against raws' }));
      u.verdict(m > 0 ? 'Standalone refiners are paid to melt raws: they support the No.11 and add white supply, which tends to narrow the premium.' : 'Refiners lose money: they slow runs, raws lose a buyer and the premium tends to widen again.'); });
  };

  W.container = (h) => {
    const P = { kc: ['Green coffee, 60 kg bags', 320, 60, 'kc'], rc: ['Robusta, 60 kg bags', 320, 60, 'rc'], cc: ['Cocoa beans, 64 kg bags', 390, 64, 'cc'], ct: ['Cotton, 480 lb bales', 88, 217.72, 'ct'] };
    const u = build(h, 'Container and lot calculator', [
      { k: 'p', l: 'Product', type: 'sel', v: 'kc', o: Object.keys(P).map(k => [k, P[k][0]]) },
      { k: 'n', l: 'Containers (20-foot for coffee and cocoa, 40-foot for cotton)', min: 1, max: 200, s: 1, v: 20 },
      { k: 'b', l: 'Bags or bales per container', min: 50, max: 420, s: 1, v: 320 }], { d: 'Loads per container are typical approximations; check the actual booking. Futures lots: Coffee C 37,500 lb (17.0 t), robusta and cocoa 10 t, cotton 50,000 lb (22.7 t).', m: '\\(\\text{lots} = \\dfrac{n \\times b \\times w}{\\text{tonnes a lot}}\\)' });
    let last = 'kc';
    u.on(v => { if (v.p !== last) { last = v.p; u.set('b', P[v.p][1]); v = u.get(); }
      const t = v.n * v.b * P[v.p][2] / 1000, lots = t / tonnesPerLot(P[v.p][3]);
      u.out([[f(t, 1), 'tonnes'], [f(v.n * v.b, 0), 'bags or bales'], [f(lots, 1), K[P[v.p][3]].n + ' lots to hedge'], [f(Math.round(lots), 0), 'lots, rounded'], [f((Math.round(lots) - lots) * tonnesPerLot(P[v.p][3]), 1) + ' t', 'over or under hedge']]); });
  };

  W.cocoa_ratio = (h) => {
    const u = build(h, 'Cocoa ratios and grinding margin', [
      { k: 'bean', l: 'Bean price, $ a tonne', min: 2000, max: 12000, s: 10, v: 5167 },
      { k: 'br', l: 'Butter ratio (× bean price)', min: .8, max: 4, s: .05, v: 2.0 },
      { k: 'pr', l: 'Powder ratio (× bean price)', min: .2, max: 2, s: .05, v: .6 },
      { k: 'yb', l: 'Butter yield, t per t of beans', min: .3, max: .5, s: .01, v: .40 },
      { k: 'yp', l: 'Powder yield, t per t of beans', min: .3, max: .5, s: .01, v: .40 },
      { k: 'cost', l: 'Processing cost, $ a tonne of beans', min: 200, max: 1200, s: 10, v: 600 }], { d: 'Butter and powder are priced as ratios to the futures. Yields and costs are approximate; the ratio method is from the primer.', m: '\\(\\text{margin} = P_{bean}(y_b R_b + y_p R_p) - P_{bean} - c\\), combined ratio \\(= R_b + R_p\\)' });
    u.on(v => { const rev = v.bean * (v.yb * v.br + v.yp * v.pr), m = rev - v.bean - v.cost, be = safe(v.bean + v.cost, v.bean * v.yb) / 1 - v.yp * v.pr / v.yb;
      u.out([[f(v.br + v.pr, 2), 'combined ratio'], [usd(rev, 0), 'product revenue a tonne of beans'], [usd(m, 0), 'grinding margin a tonne', m > 0 ? 'up' : 'down'], [f(be, 2), 'butter ratio for zero margin']]);
      u.verdict(m > 0 ? 'Grinders are paid to grind: grind data should rise, supporting bean demand.' : 'Negative margin: grinders cut runs, grind data fall and bean demand weakens.'); });
  };

  W.gin = (h) => {
    const u = build(h, 'Gin turnout and bale calculator', [
      { k: 'sc', l: 'Seed cotton, tonnes', min: 100, max: 20000, s: 10, v: 5000 },
      { k: 'to', l: 'Lint turnout, %', min: 28, max: 42, s: .5, v: 35 },
      { k: 'sd', l: 'Seed share, %', min: 45, max: 60, s: .5, v: 55 },
      { k: 'px', l: 'Lint price, cents a pound', min: 50, max: 150, s: .01, v: 92.39 }], { d: 'Turnout is about a third lint and over half seed (from the primer). A US bale is 480 lb net, so 1 tonne of lint is 4.59 bales.', m: '\\(\\text{bales} = \\dfrac{\\text{seed cotton} \\times \\text{turnout} \\times 2{,}204.62}{480}\\)', ev: true });
    u.on(v => { const lint = v.sc * v.to / 100, bales = lint * 2204.62 / 480;
      u.out([[f(lint, 0) + ' t', 'lint'], [f(bales, 0), 'bales of 480 lb'], [f(v.sc * v.sd / 100, 0) + ' t', 'cottonseed'], [f(v.sc * (1 - v.to / 100 - v.sd / 100), 0) + ' t', 'trash and moisture'], [usd(lint * v.px * LB, 0), 'lint value'], [f(lint / tonnesPerLot('ct'), 1), 'cotton lots to hedge']]); });
  };

  W.freight_softs = (h) => {
    const u = build(h, 'Freight and arbitrage calculator', [
      { k: 'fob', l: 'FOB origin price, $ a tonne', min: 200, max: 8000, s: 1, v: 400 },
      { k: 'fr', l: 'Freight, $ a tonne', min: 5, max: 150, s: 1, v: 30 },
      { k: 'ins', l: 'Insurance, finance and port costs, $ a tonne', min: 0, max: 100, s: 1, v: 12 },
      { k: 'dest', l: 'Delivered price at destination, $ a tonne', min: 200, max: 8000, s: 1, v: 455 }], { d: 'An arbitrage is open when the destination price covers the origin price, freight and costs. Inputs are illustrative.', m: '\\(\\text{arb} = P_{dest} - (P_{FOB} + F + c)\\); in c/lb divide by 22.0462' });
    u.on(v => { const cfr = v.fob + v.fr + v.ins, arb = v.dest - cfr;
      u.out([[usd(cfr, 2), 'landed cost (CFR plus costs)'], [usd(arb, 2), 'arbitrage a tonne', arb > 0 ? 'up' : 'down'], [f(arb / LB, 2) + ' c/lb', 'arbitrage in cents a pound'], [f(safe(v.fr, v.fob) * 100, 1) + '%', 'freight as share of FOB'], [arb > 0 ? 'Open' : 'Closed', 'arbitrage']]);
      const pts = Array.from({ length: 31 }, (_, i) => [i * 5, v.dest - v.fob - i * 5 - v.ins]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().teal, wd: 2.5 }], dots: [[v.fr, arb, C().gold, 5, usd(arb, 0)]], xl: 'freight, $/t', yl: 'arbitrage, $/t', alt: 'Arbitrage against freight' })); });
  };

  W.eth_parity = (h) => {
    const u = build(h, 'Ethanol parity calculator', [
      { k: 'e', l: 'Hydrous ethanol FOB Santos, $ a gallon', min: 1, max: 4, s: .001, v: 2.097 },
      { k: 'l', l: 'Litres of hydrous per tonne of sugar (same ATR)', min: 560, max: 660, s: .5, v: 620.5 },
      { k: 'r', l: 'No.11 raw sugar, cents a pound', min: 10, max: 30, s: .01, v: 17.45 }], { d: 'Hydrous FOB Santos $2.097 a gallon on 2 December 2026 (US Grains Council). The litre factor is the ATR equivalence from the primer.', m: '\\(\\text{parity}_{c/lb} = \\dfrac{(E_{\\$/gal}/3.7854) \\times L}{22.0462}\\)', ev: true });
    u.on(v => { const pl = v.e / 3.785411784, pt = pl * v.l, par = pt / LB, prem = v.r - par;
      u.out([[usd(pl, 3), 'per litre'], [usd(pt, 1), 'ethanol value per tonne of sugar equivalent'], [f(par, 2) + ' c/lb', 'ethanol parity'], [sgn(prem, 2) + ' c/lb', 'sugar premium over ethanol', prem > 0 ? 'up' : 'down'], [prem > 0 ? 'Sugar' : 'Ethanol', 'mills favour']]);
      const pts = Array.from({ length: 31 }, (_, i) => { const e = 1.2 + i * .08; return [e, e / 3.785411784 * v.l / LB]; });
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy, wd: 2.5 }], hlines: [[v.r, 'No.11 ' + f(v.r, 2), C().gold]], dots: [[v.e, par, C().teal, 5]], xl: 'hydrous, $/gal', yl: 'parity, c/lb', alt: 'Parity against ethanol price' })); });
  };

  W.import_parity = (h) => {
    const u = build(h, 'Indian import parity calculator', [
      { k: 'r', l: 'No.11 raw sugar, cents a pound', min: 10, max: 30, s: .01, v: 17.45 },
      { k: 'pr', l: 'Origin premium and freight to India, $ a tonne', min: 0, max: 120, s: 1, v: 45 },
      { k: 'fx', l: 'Rupees per dollar', min: 75, max: 100, s: .1, v: 88 },
      { k: 'rc', l: 'Refining, port and transport, rupees a tonne', min: 2000, max: 9000, s: 100, v: 5000 },
      { k: 'dom', l: 'Domestic ex-mill white price, rupees a quintal', min: 3000, max: 5000, s: 10, v: 4000 }], { d: 'India allowed duty-free raw sugar imports with no volume cap until 31 July 2027 (DGFT, 12 December 2026). Exchange rate, costs and domestic price are illustrative.', m: '\\(\\text{landed} = (22.0462\\,P_{No.11} + p) \\times FX + c\\); a quintal is 100 kg' });
    u.on(v => { const cfr = v.r * LB + v.pr, land = cfr * v.fx + v.rc, perq = land / 10, gap = v.dom - perq;
      u.out([[usd(cfr, 1), 'CFR India a tonne'], ['₹' + f(land, 0), 'landed white cost a tonne'], ['₹' + f(perq, 0), 'landed cost a quintal'], [sgn(gap, 0), 'domestic minus landed, ₹ a quintal', gap > 0 ? 'up' : 'down'], [gap > 0 ? 'Imports pay' : 'Imports do not pay', 'reading']]);
      u.verdict(gap > 0 ? 'Refiners on the coast can import raws profitably: India becomes a buyer, supporting No.11.' : 'Duty-free access alone is not enough: the world price must fall or the domestic price rise before Indian imports flow.'); });
  };

  const BAL = {
    cotton: ['World cotton 2026/27, million bales (December WASDE)', 74.72, 115.90, 122.90, 0, true],
    sugar: ['World sugar, million tonnes (illustrative)', 90, 182, 179, 0, false],
    cocoa: ['World cocoa, thousand tonnes (illustrative)', 1700, 4900, 4964, 0, false]
  };
  W.balance = (h, p) => {
    const b = BAL[p.mkt] || BAL.cotton;
    const u = build(h, 'Balance sheet and stocks-to-use', [
      { k: 'o', l: 'Opening stocks', type: 'num', v: b[1] },
      { k: 'pr', l: 'Production', type: 'num', v: b[2] },
      { k: 'u', l: 'Consumption', type: 'num', v: b[3] },
      { k: 'nt', l: 'Net trade or statistical adjustment', type: 'num', v: b[4] },
      { k: 'el', l: 'Price sensitivity: % price change per point of stocks-to-use', min: 1, max: 8, s: .1, v: 3 }], { d: b[0] + '. World trade nets to zero, so world opening stocks are implied from the reported closing stocks.', m: '\\(E = O + Q - U + T\\), \\(STU = E/U\\), \\(\\Delta \\ln P \\approx -\\beta\\,\\Delta STU\\)', ev: b[5] });
    u.on(v => { const e = v.o + v.pr - v.u + v.nt, stu = safe(e, v.u) * 100, stu0 = safe(v.o, v.u) * 100, dp = (Math.exp(-v.el / 100 * (stu - stu0)) - 1) * 100;
      u.out([[f(e, 2), 'ending stocks'], [f(stu, 1) + '%', 'stocks-to-use'], [sgn(v.pr - v.u, 2), v.pr >= v.u ? 'surplus' : 'deficit', v.pr >= v.u ? 'down' : 'up'], [sgn(stu - stu0, 1) + ' pts', 'change in stocks-to-use'], [sgn(dp, 1) + '%', 'implied price change (illustrative)', dp >= 0 ? 'up' : 'down']]);
      u.chart(hbars([['Opening', v.o], ['Production', v.pr], ['Consumption', -v.u], ['Ending', e, C().gold]], { d: 1, alt: 'Balance' })); });
  };

  W.diff_price = (h) => {
    const u = build(h, 'Futures plus differential price builder', [
      { k: 'fu', l: 'Coffee C futures, cents a pound', min: 150, max: 450, s: .05, v: 270.70 },
      { k: 'df', l: 'Differential, cents a pound', min: -40, max: 80, s: .5, v: 35 },
      { k: 'bags', l: 'Bags of 60 kg', min: 1, max: 5000, s: 1, v: 320 }], { d: 'March Coffee C settled 270.70 on 14 December 2026 (StoneX). The differential is illustrative: Colombian washed arabica trades at a premium, Brazilian naturals near or below futures.', m: '\\(P = F + D\\); value \\(= (F + D)/100 \\times 132.276\\,\\text{lb} \\times \\text{bags}\\)', ev: true });
    u.on(v => { const px = v.fu + v.df, lb = v.bags * 132.277;
      u.out([[f(px, 2) + ' c/lb', 'invoice price'], [usd(px / 100 * 132.277, 2), 'per 60 kg bag'], [usd(px / 100 * lb, 0), 'value of the lot'], [f(lb / 37500, 2), 'Coffee C lots to hedge'], [usd(px * LB, 0), 'per tonne']]); });
  };

  W.certified = (h) => {
    const u = build(h, 'Certified stocks and spread reader', [
      { k: 's', l: 'Certified arabica stocks, bags', type: 'num', v: 413877 },
      { k: 'pend', l: 'Bags pending grading', type: 'num', v: 20000 },
      { k: 'use', l: 'Monthly draw from exchange stocks, bags', min: 0, max: 100000, s: 1000, v: 30000 },
      { k: 'sp', l: 'Front over second month, cents a pound', min: -15, max: 30, s: .05, v: 8 }], { d: 'ICE certified arabica stocks were 413,877 bags on 11 December 2026; December over March was 8.00 cents. Pending bags and the draw rate are illustrative.', m: '\\(\\text{months of cover} = \\dfrac{S + \\text{pending}}{\\text{draw}}\\)', ev: true });
    u.on(v => { const cov = safe(v.s + v.pend, v.use);
      u.out([[f(v.s + v.pend, 0), 'bags available or coming'], [v.use > 0 ? f(cov, 1) : '–', 'months of cover'], [f(v.s * 60 / 1000, 0) + ' t', 'certified tonnes'], [v.sp > 0 ? 'Backwardation' : 'Contango', 'spread']]);
      u.verdict(v.sp > 0 && cov < 6 ? 'Low stocks and backwardation agree: the nearby is tight and a squeeze into delivery is possible.' : v.sp > 0 ? 'Backwardation with ample stocks: demand for specific qualities, or holders unwilling to deliver.' : 'Contango with stocks: the market pays storage; carry trades are attractive.'); });
  };

  W.arb_kc_rc = (h) => {
    const u = build(h, 'Arabica–robusta arbitrage', [
      { k: 'kc', l: 'Coffee C March, cents a pound', min: 150, max: 450, s: .05, v: 270.70 },
      { k: 'rc', l: 'Robusta March, $ a tonne', min: 1500, max: 6000, s: 1, v: 2629 }], { d: 'Settlements of 14 December 2026 (StoneX). Roasters move between the two when the gap is wide. One Coffee C lot is worth 375 × price; one robusta lot is 10 t.', m: '\\(\\text{arb} = KC - RC/22.0462\\), ratio \\(= 22.0462\\,KC/RC\\)', ev: true });
    u.on(v => { const rcc = v.rc / LB, arb = v.kc - rcc, ratio = safe(v.kc * LB, v.rc), lotK = v.kc * 375, lotR = v.rc * 10;
      u.out([[f(rcc, 2) + ' c/lb', 'robusta in cents a pound'], [f(arb, 2) + ' c/lb', 'arbitrage'], [f(ratio, 2), 'price ratio'], [f(safe(lotK, lotR), 2), 'robusta lots per arabica lot (dollar neutral)'], [usd(lotK, 0), 'one arabica lot'], [usd(lotR, 0), 'one robusta lot']]);
      u.verdict(ratio > 2 ? 'Arabica is dear relative to robusta: roasters raise robusta shares in blends, which supports robusta and caps arabica over time.' : 'The ratio is narrow: arabica regains share in blends.'); });
  };

  W.gbp_arb = (h) => {
    const u = build(h, 'London premium calculator', [
      { k: 'l', l: 'London cocoa, pounds a tonne', min: 1500, max: 10000, s: 1, v: 4261 },
      { k: 'fx', l: 'Dollars per pound', min: 1.1, max: 1.5, s: .0001, v: 1.2840 },
      { k: 'ny', l: 'New York cocoa, dollars a tonne', min: 1500, max: 12000, s: 1, v: 5167 }], { d: 'London March £4,261 on 14 December; New York March $5,167 on 15 December (TradingView); GBP at $1.2840. London deliverable beans are typically West African main crop, so London usually trades at a premium.', m: '\\(\\text{premium} = L \\times FX - NY\\)', ev: true });
    u.on(v => { const lu = v.l * v.fx, pr = lu - v.ny;
      u.out([[usd(lu, 0), 'London in dollars'], [usd(pr, 0), 'London premium over New York', pr > 0 ? 'up' : 'down'], [f(safe(pr, v.ny) * 100, 1) + '%', 'premium as share of New York']]);
      u.verdict('A London-over-New York spread trade needs a currency hedge: buy London, sell New York and sell sterling forward for the London notional.'); });
  };

  W.farmgate = (h) => {
    const u = build(h, 'Farmgate price against world price', [
      { k: 'fg', l: 'Ivorian farmgate price, CFA francs a kilogram', min: 500, max: 3500, s: 10, v: 1200 },
      { k: 'eur', l: 'Dollars per euro', min: .9, max: 1.3, s: .001, v: 1.05 },
      { k: 'w', l: 'World price, $ a tonne', min: 2000, max: 12000, s: 10, v: 5167 }], { d: 'The CFA franc is fixed at 655.957 to the euro. The farmgate price of 1,200 CFA a kilogram is from the primer; the euro rate is illustrative.', m: '\\(P_{\\$/t} = \\dfrac{FG \\times 1000}{655.957} \\times \\frac{\\$}{€}\\), share \\(= P_{\\$/t}/W\\)', ev: true });
    u.on(v => { const ft = v.fg * 1000 / 655.957 * v.eur, sh = safe(ft, v.w) * 100;
      u.out([[usd(ft, 0), 'farmgate in dollars a tonne'], [f(sh, 0) + '%', 'farmgate share of the world price'], [usd(v.w - ft, 0), 'gap: board costs, margins, smuggling incentive']]);
      u.verdict(sh < 50 ? 'Low share: farmers have an incentive to sell across the border and less to invest in trees.' : 'A high share leaves the board with little margin if prices fall after it has fixed the farmgate.'); });
  };

  W.oncall = (h) => {
    const u = build(h, 'On-call fixing calculator', [
      { k: 'b', l: 'Basis agreed, cents over March', min: -10, max: 30, s: .25, v: 12 },
      { k: 'fx', l: 'March futures when the mill fixes, cents a pound', min: 50, max: 150, s: .01, v: 90 },
      { k: 'h0', l: 'Futures when the merchant hedged, cents a pound', min: 50, max: 150, s: .01, v: 92.39 },
      { k: 'n', l: 'Lots (50,000 lb each)', min: 1, max: 500, s: 1, v: 10 }], { d: 'The merchant sells on call and hedges by buying futures; the mill fixes the price later. March settled 92.39 on 11 December 2026. The fixing is completed by an exchange for physical.', m: '\\(P_{invoice} = F_{fix} + B\\); merchant hedge P\\&L \\(= (F_{fix} - F_0) \\times 500 \\times n\\)' });
    u.on(v => { const inv = v.fx + v.b, hp = (v.fx - v.h0) * 500 * v.n;
      u.out([[f(inv, 2) + ' c/lb', 'invoice price'], [usd(inv * 500 * v.n, 0), 'invoice value'], [usd(hp, 0), 'merchant futures P&L', hp >= 0 ? 'up' : 'down'], [usd(v.b * 500 * v.n, 0), 'basis the merchant keeps']]);
      u.verdict('The merchant is long futures against the unfixed sale, so its profit is the basis less costs, whatever the futures price. The mill carries the flat-price risk until it fixes.'); });
  };

  W.import_margin = (h) => {
    const u = build(h, 'Chinese cotton import margin', [
      { k: 'cci', l: 'China cotton index, cents a pound', min: 70, max: 160, s: .1, v: 113.8 },
      { k: 'a', l: 'A Index (CFR Far East), cents a pound', min: 60, max: 150, s: .1, v: 97.9 },
      { k: 't', l: 'Tariff, %', min: 1, max: 40, s: .5, v: 1 },
      { k: 'v', l: 'Value added tax, %', min: 0, max: 13, s: .5, v: 9 },
      { k: 'c', l: 'Port and inland costs, cents a pound', min: 0, max: 10, s: .1, v: 3 }], { d: 'Early December 2026: China index 113.8 and A Index 97.9 cents. Quota imports of 894,000 t pay 1%; out-of-quota imports pay a sliding duty. VAT and costs are illustrative.', m: '\\(\\text{landed} = A(1+t)(1+v) + c\\); margin \\(= CCI - \\text{landed}\\)', ev: true });
    u.on(v => { const land = v.a * (1 + v.t / 100) * (1 + v.v / 100) + v.c, m = v.cci - land;
      u.out([[f(land, 2) + ' c/lb', 'landed cost'], [sgn(m, 2) + ' c/lb', 'import margin', m > 0 ? 'up' : 'down'], [usd(m * LB, 0), 'margin a tonne'], [m > 0 ? 'Import' : 'Buy domestic', 'mill decision']]); });
  };

  const CAL = {
    cs: ['Cane, Centre-South Brazil', [4, 5, 6, 7, 8, 9, 10, 11], 'Crush April to November; UNICA reports fortnightly; frost and dry weather from May to August are the risks.'],
    in: ['Cane, India', [11, 12, 1, 2, 3, 4], 'Crush November to April; monsoon June to September sets next year’s cane.'],
    ar: ['Arabica, Brazil', [5, 6, 7, 8, 9], 'Harvest May to September; frost risk June to August; flowering September to October after rains.'],
    rb: ['Robusta, Vietnam', [10, 11, 12, 1], 'Harvest October to January in the Central Highlands; farmer selling at Tet.'],
    cm: ['Cocoa main crop', [10, 11, 12, 1, 2, 3], 'Main crop October to March in West Africa; Harmattan December to February.'],
    cd: ['Cocoa mid crop', [4, 5, 6, 7, 8, 9], 'Mid crop April to September; smaller beans.'],
    us: ['Cotton, United States', [9, 10, 11, 12], 'Planting April to June; Texas drought and Gulf hurricanes in summer; harvest September to December.'],
    br: ['Cotton, Brazil', [6, 7, 8, 9], 'Second-crop cotton after soybeans; harvest June to September in Mato Grosso.'],
    or: ['Oranges, São Paulo', [5, 6, 7, 8, 9, 10, 11, 12, 1], 'Season July to June; Fundecitrus estimate in May; greening and drought risks.']
  };
  W.cropcal = (h) => {
    const u = build(h, 'Crop calendar explorer', [
      { k: 'c', l: 'Crop', type: 'sel', v: 'cs', o: Object.keys(CAL).map(k => [k, CAL[k][0]]) },
      { k: 'm', l: 'Month', min: 1, max: 12, s: 1, v: 12, f: x => 'JFMAMJJASOND'[x - 1] + ' (month ' + x + ')' }], { d: 'From the primer’s crop calendar (module N.1).', ev: true });
    u.on(v => { const c = CAL[v.c], on = c[1].includes(v.m);
      let s = '<svg class="ch" viewBox="0 0 640 70" role="img" aria-label="Crop months">';
      for (let i = 1; i <= 12; i++) s += `<rect x="${10 + (i - 1) * 52}" y="10" width="48" height="34" rx="4" fill="${c[1].includes(i) ? C().teal : '#E9E3D0'}" stroke="${i === v.m ? C().gold : 'none'}" stroke-width="3"/><text x="${34 + (i - 1) * 52}" y="32" text-anchor="middle" fill="${c[1].includes(i) ? '#FBF9F2' : '#12305A'}">${'JFMAMJJASOND'[i - 1]}</text>`;
      u.chart(s + '<text x="10" y="64">Shaded months: harvest or crush</text></svg>');
      u.out([[on ? 'Harvest' : 'Growing or idle', 'in the selected month', on ? 'up' : ''], [f(c[1].length, 0), 'months of harvest']]);
      u.verdict(c[2]); });
  };

  W.enso_map = (h) => {
    const R = [['West Africa cocoa', -2.0], ['Vietnam and Indonesia robusta', -2.5], ['India sugar cane', -2.0], ['Thailand cane', -2.5], ['Northern Brazil', -1.0], ['Southern Brazil cane, coffee', 1.0], ['Australian cotton', -2.0], ['US southern cotton', 1.0]];
    const u = build(h, 'El Niño impact map', [{ k: 'a', l: 'Niño-3.4 anomaly, °C', min: -2.5, max: 3, s: .1, v: 2.3 }], { d: 'NOAA reported a Niño-3.4 anomaly of +2.3°C on 10 December 2026. The yield sensitivities a degree are illustrative signs and orders of magnitude, not estimates.', m: '\\(\\Delta \\text{yield}_i \\approx \\beta_i \\times \\text{anomaly}\\)' });
    u.on(v => { const it = R.map(r => [r[0], r[1] * v.a]);
      u.out([[sgn(v.a, 1) + '°C', v.a >= .5 ? 'El Niño' : v.a <= -.5 ? 'La Niña' : 'Neutral']]);
      u.chart(hbars(it.map(x => [x[0], x[1], null, sgn(x[1], 1) + '%']), { L: 220, alt: 'Yield impact' })); });
  };

  W.surprise = (h) => {
    const u = build(h, 'Report surprise calculator', [
      { k: 'a', l: 'Reported number (for example US cotton output, million bales)', min: 10, max: 16, s: .01, v: 12.65 },
      { k: 'c', l: 'Analyst consensus', min: 10, max: 16, s: .01, v: 13.0 },
      { k: 'sd', l: 'Standard deviation of analyst estimates', min: .05, max: 1, s: .01, v: .2 },
      { k: 'b', l: 'Price response, % per standard deviation', min: .2, max: 4, s: .1, v: 1.5 }], { d: 'The December 2026 WASDE cut US cotton output to 12.65 million bales. The consensus and response coefficient are illustrative.', m: '\\(z = \\dfrac{A - E}{\\sigma_E}\\), \\(\\Delta P/P \\approx -\\beta z\\) for a supply number' });
    u.on(v => { const z = safe(v.a - v.c, v.sd), dp = -v.b * z;
      u.out([[sgn(v.a - v.c, 2), 'surprise'], [sgn(z, 2), 'standardised surprise'], [sgn(dp, 2) + '%', 'expected price reaction', dp > 0 ? 'up' : 'down']]);
      u.verdict(Math.abs(z) < 1 ? 'Within the range of estimates: little reaction expected.' : 'A large surprise: expect a strong move and a reassessment of the balance sheet.'); });
  };

  W.yield_model = (h) => {
    const u = build(h, 'Condition ratings to yield model', [
      { k: 'ge', l: 'Good or excellent rating, %', min: 10, max: 80, s: 1, v: 45 },
      { k: 'a', l: 'Intercept, lb an acre', min: 500, max: 800, s: 1, v: 620 },
      { k: 'b', l: 'Slope, lb an acre per point', min: 1, max: 8, s: .1, v: 3 },
      { k: 'ac', l: 'Harvested area, million acres', min: 5, max: 12, s: .1, v: 8 }], { d: 'Crop Progress publishes weekly condition ratings. A simple regression links the share rated good or excellent to yield. Coefficients are illustrative.', m: '\\(Y = a + b \\times GE\\), output \\(= Y \\times \\text{area} / 480\\)' });
    u.on(v => { const y = v.a + v.b * v.ge, out = y * v.ac / 480;
      u.out([[f(y, 0) + ' lb/acre', 'yield'], [f(out, 2) + ' M bales', 'production'], [f(v.b * v.ac / 480, 3) + ' M bales', 'per point of rating']]);
      const pts = Array.from({ length: 15 }, (_, i) => [10 + i * 5, v.a + v.b * (10 + i * 5)]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().teal, wd: 2.5 }], dots: [[v.ge, y, C().gold, 5]], xl: 'good or excellent, %', yl: 'yield, lb/acre', alt: 'Yield model' })); });
  };

  W.fx_pass = (h) => {
    const u = build(h, 'Sugar in reais calculator', [
      { k: 'p', l: 'No.11, cents a pound', min: 10, max: 30, s: .01, v: 17.45 },
      { k: 'fx', l: 'Reais per dollar', min: 4, max: 8, s: .0001, v: 5.7868 },
      { k: 'cost', l: 'Mill cost of production, reais a tonne', min: 1200, max: 3000, s: 10, v: 2000 }], { d: 'USD/BRL PTAX 5.7868 on 15 December 2026. The cost of production is illustrative. A weaker real raises the reais price with no change in the dollar price, which encourages Brazilian hedging and selling.', m: '\\(P_{R\\$/t} = P_{c/lb} \\times 22.0462 \\times FX\\)', ev: true });
    u.on(v => { const r = v.p * LB * v.fx, m = r - v.cost, be = safe(v.cost, LB * v.fx);
      u.out([['R$' + f(r, 0), 'sugar in reais a tonne'], ['R$' + f(m, 0), 'margin over cost', m > 0 ? 'up' : 'down'], [f(be, 2) + ' c/lb', 'break-even No.11 at this exchange rate'], ['R$' + f(LB * v.fx * .01 * 100, 0), 'per cent a pound']]);
      const pts = Array.from({ length: 21 }, (_, i) => { const x = 4.5 + i * .15; return [x, v.p * LB * x]; });
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy, wd: 2.5 }], hlines: [[v.cost, 'cost', C().bad]], dots: [[v.fx, r, C().gold, 5]], xl: 'reais per dollar', yl: 'R$ a tonne', alt: 'Reais price against FX' })); });
  };

  W.basis_softs = (h) => {
    const u = build(h, 'Basis and hedge ratio calculator', [
      { k: 'cash', l: 'Local cash price, cents a pound', min: 50, max: 150, s: .01, v: 86.04 },
      { k: 'fut', l: 'Futures price, cents a pound', min: 50, max: 150, s: .01, v: 92.39 },
      { k: 'sc', l: 'Volatility of cash, %', min: 10, max: 60, s: .5, v: 30 },
      { k: 'sf', l: 'Volatility of futures, %', min: 10, max: 60, s: .5, v: 29.8 },
      { k: 'rho', l: 'Correlation of cash and futures changes', min: 0, max: 1, s: .01, v: .9 },
      { k: 'q', l: 'Physical exposure, lots equivalent', min: 1, max: 1000, s: 1, v: 100 }], { d: 'Seven-market cotton spot 86.04 and March 92.39 on 11 December 2026. Volatilities and correlation are illustrative.', m: '\\(B = S - F\\), \\(h^* = \\rho\\,\\sigma_S/\\sigma_F\\), effectiveness \\(= \\rho^2\\)', ev: true });
    u.on(v => { const b = v.cash - v.fut, hs = v.rho * safe(v.sc, v.sf);
      u.out([[sgn(b * 100, 0) + ' points', 'basis'], [f(hs, 3), 'minimum-variance hedge ratio'], [f(Math.round(hs * v.q), 0), 'futures lots'], [f(v.rho * v.rho * 100, 0) + '%', 'variance removed'], [f(v.sc * Math.sqrt(1 - v.rho * v.rho), 1) + '%', 'residual (basis) volatility']]); });
  };

  W.spread_sigma = (h) => {
    const u = build(h, 'Spread volatility calculator', [
      { k: 'p1', l: 'Front price', min: 5, max: 10000, s: .01, v: 17.45 },
      { k: 'p2', l: 'Second price', min: 5, max: 10000, s: .01, v: 16.83 },
      { k: 's1', l: 'Front volatility, %', min: 5, max: 80, s: .5, v: 31.6 },
      { k: 's2', l: 'Second volatility, %', min: 5, max: 80, s: .5, v: 29 },
      { k: 'rho', l: 'Correlation', min: .5, max: 1, s: .005, v: .95 }], { d: 'Sugar March 17.45 and May 16.83 on 15 December 2026; front volatility 31.6% from Kinzan daily data. Second-month volatility and correlation are illustrative.', m: '\\(\\sigma_{spread} = \\sqrt{(\\sigma_1 P_1)^2 + (\\sigma_2 P_2)^2 - 2\\rho\\,\\sigma_1 P_1\\,\\sigma_2 P_2}\\)', ev: true });
    u.on(v => { const a = v.s1 / 100 * v.p1, b = v.s2 / 100 * v.p2, sd = Math.sqrt(Math.max(a * a + b * b - 2 * v.rho * a * b, 0));
      u.out([[f(v.p1 - v.p2, 2), 'spread'], [f(sd, 3), 'annual spread volatility, price units'], [f(sd / Math.sqrt(252), 4), 'daily'], [f(safe(sd, a) * 100, 0) + '%', 'spread risk as share of outright']]); });
  };

  W.b76_softs = (h) => {
    const u = build(h, 'Black-76 option and call spread pricer', [
      { k: 'F', l: 'Futures price', min: 5, max: 10000, s: .01, v: 270.70 },
      { k: 'K1', l: 'Lower strike', min: 5, max: 12000, s: .01, v: 300 },
      { k: 'K2', l: 'Upper strike (0 for a single option)', min: 0, max: 12000, s: .01, v: 350 },
      { k: 'sig', l: 'Implied volatility, %', min: 5, max: 90, s: .5, v: 32 },
      { k: 'T', l: 'Years to expiry', min: .05, max: 2, s: .01, v: .75 },
      { k: 'r', l: 'Interest rate, %', min: 0, max: 8, s: .01, v: 4.14 },
      { k: 't', l: 'Type', type: 'sel', v: 'c', o: [['c', 'Call'], ['p', 'Put']] }], { d: 'Futures options are priced with Black-76. Defaults follow the roaster call spread in the primer (300/350 on Coffee C). Volatility is illustrative; SOFR 4.14% on 14 December 2026.', m: '\\(C = e^{-rT}[F N(d_1) - K N(d_2)]\\), \\(d_{1,2} = \\dfrac{\\ln(F/K) \\pm \\sigma^2 T/2}{\\sigma\\sqrt T}\\)', ev: true });
    const px = (F, K, s, T, r, t) => { if (K <= 0 || F <= 0) return [0, 0, 0, 0]; const sq = s * Math.sqrt(T), d1 = (Math.log(F / K) + sq * sq / 2) / sq, d2 = d1 - sq, df = Math.exp(-r * T);
      const p = t === 'c' ? df * (F * N(d1) - K * N(d2)) : df * (K * N(-d2) - F * N(-d1)); const de = t === 'c' ? df * N(d1) : -df * N(-d1); return [p, de, df * nd(d1) / (F * sq), df * F * nd(d1) * Math.sqrt(T) / 100]; };
    u.on(v => { const s = v.sig / 100, r = v.r / 100, a = px(v.F, v.K1, s, v.T, r, v.t), b = v.K2 > 0 ? px(v.F, v.K2, s, v.T, r, v.t) : [0, 0, 0, 0], sp = v.K2 > 0 ? -1 : 0;
      const p = a[0] + sp * b[0], de = a[1] + sp * b[1], ga = a[2] + sp * b[2], ve = a[3] + sp * b[3];
      u.out([[f(p, 3), v.K2 > 0 ? 'spread premium' : 'option premium'], [f(de, 3), 'delta'], [f(ga, 5), 'gamma'], [f(ve, 3), 'vega per volatility point'], [f(safe(p, v.F) * 100, 2) + '%', 'premium as share of futures']]);
      const pts = Array.from({ length: 41 }, (_, i) => { const F = v.F * (.6 + i * .02); const q = px(F, v.K1, s, v.T, r, v.t)[0] + sp * (v.K2 > 0 ? px(F, v.K2, s, v.T, r, v.t)[0] : 0); return [F, q]; });
      const pay = pts.map(([F]) => [F, (v.t === 'c' ? Math.max(F - v.K1, 0) - (v.K2 > 0 ? Math.max(F - v.K2, 0) : 0) : Math.max(v.K1 - F, 0) - (v.K2 > 0 ? Math.max(v.K2 - F, 0) : 0))]);
      u.chart(plot({ h: 210, legend: true, series: [{ pts, c: C().navy, l: 'Value now', wd: 2.5 }, { pts: pay, c: C().gold, l: 'Payoff at expiry', dash: '5 4' }], xl: 'futures price', alt: 'Option value' })); });
  };

  W.season_lab = (h) => {
    const u = build(h, 'Seasonality tester', [
      { k: 'yrs', l: 'Years of history', min: 5, max: 40, s: 1, v: 15 },
      { k: 'mu', l: 'True seasonal drift in the month, %', min: -3, max: 3, s: .1, v: .8 },
      { k: 'sd', l: 'Monthly volatility, %', min: 3, max: 15, s: .5, v: 9 },
      { k: 'seed', l: 'Simulation seed', min: 1, max: 50, s: 1, v: 7 }], { d: 'Simulated monthly returns. A seasonal pattern needs a t-statistic above about 2 and an economic reason, such as harvest pressure, before it is traded.', m: '\\(t = \\dfrac{\\bar r}{s/\\sqrt n}\\)' });
    u.on(v => { const r = rng(v.seed * 17), x = Array.from({ length: v.yrs }, () => v.mu + v.sd * gauss(r)), m = x.reduce((a, b) => a + b, 0) / x.length, s = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(x.length - 1, 1)), t = safe(m, s / Math.sqrt(x.length));
      u.out([[sgn(m, 2) + '%', 'sample mean'], [f(s, 2) + '%', 'sample standard deviation'], [sgn(t, 2), 't-statistic', Math.abs(t) > 2 ? 'up' : ''], [f(x.filter(y => y > 0).length / x.length * 100, 0) + '%', 'years positive'], [f(Math.pow(2 * v.sd / Math.max(Math.abs(v.mu), .1), 2), 0), 'years needed for t = 2']]);
      u.chart(plot({ h: 190, series: [{ pts: [[0, 0]], c: 'none' }], ys: x.concat([0]), bars: x.map((y, i) => [i + 1, y, y >= 0 ? C().teal : C().bad, 5]), xr: [0, v.yrs + 1], xl: 'year', yl: 'return, %', alt: 'Simulated returns' })); });
  };

  W.merchant_pnl = (h) => {
    const u = build(h, 'Merchant trade profit and loss builder', [
      { k: 'buy', l: 'Purchase price at origin, $ a tonne', min: 200, max: 10000, s: 1, v: 5000 },
      { k: 'sell', l: 'Sale price delivered, $ a tonne', min: 200, max: 10000, s: 1, v: 5250 },
      { k: 'fr', l: 'Freight and insurance, $ a tonne', min: 0, max: 200, s: 1, v: 60 },
      { k: 'st', l: 'Storage and handling, $ a tonne', min: 0, max: 200, s: 1, v: 30 },
      { k: 'r', l: 'Finance rate, %', min: 0, max: 12, s: .05, v: 6 },
      { k: 'd', l: 'Days financed', min: 0, max: 365, s: 1, v: 90 },
      { k: 'loss', l: 'Weight and quality loss, %', min: 0, max: 3, s: .05, v: .5 },
      { k: 't', l: 'Tonnes', min: 100, max: 100000, s: 100, v: 10000 }], { d: 'A hedged merchant earns the gap between sale and purchase less costs; the futures hedge removes flat-price risk. Inputs are illustrative.', m: '\\(m = P_s - P_b - F - S - P_b\\,r\\,d/360 - \\ell P_b\\)' });
    u.on(v => { const fin = v.buy * v.r / 100 * v.d / 360, lo = v.buy * v.loss / 100, m = v.sell - v.buy - v.fr - v.st - fin - lo;
      u.out([[usd(m, 2), 'margin a tonne', m > 0 ? 'up' : 'down'], [usd(m * v.t, 0), 'trade profit'], [f(safe(m, v.sell) * 100, 2) + '%', 'margin on sales'], [usd(fin, 2), 'finance cost a tonne'], [usd(v.buy * v.t, 0), 'working capital']]);
      u.chart(hbars([['Gross spread', v.sell - v.buy], ['Freight', -v.fr], ['Storage', -v.st], ['Finance', -fin], ['Losses', -lo], ['Margin', m, C().gold]], { d: 1, alt: 'Margin waterfall' })); });
  };

  W.var_softs = (h) => {
    const u = build(h, 'Value at risk and stress for a softs book', [
      { k: 'sb', l: 'Sugar position, $ million (long +)', min: -100, max: 100, s: 1, v: 40 },
      { k: 'kc', l: 'Coffee position, $ million', min: -100, max: 100, s: 1, v: -20 },
      { k: 'cc', l: 'Cocoa position, $ million', min: -100, max: 100, s: 1, v: 15 },
      { k: 'ct', l: 'Cotton position, $ million', min: -100, max: 100, s: 1, v: 10 },
      { k: 'rho', l: 'Average correlation', min: -.2, max: .8, s: .05, v: .2 },
      { k: 'sh', l: 'Stress move, standard deviations', min: 2, max: 10, s: .5, v: 5 }], { d: 'Annual volatilities from Kinzan daily data: sugar 31.6%, coffee 29.5%, cocoa 39.7%, cotton 29.8%. Correlation and positions are illustrative.', m: '\\(\\text{VaR}_{99\\%,1d} = 2.326\\,\\sqrt{w^\\top \\Sigma w}/\\sqrt{252}\\)', ev: true });
    const vol = [31.6, 29.5, 39.7, 29.8];
    u.on(v => { const w = [v.sb, v.kc, v.cc, v.ct], s = w.map((x, i) => x * vol[i] / 100); let va = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) va += s[i] * s[j] * (i === j ? 1 : v.rho);
      const sd = Math.sqrt(Math.max(va, 0)), d1 = sd / Math.sqrt(252), vr = 2.326 * d1, und = s.reduce((a, b) => a + Math.abs(b), 0) / Math.sqrt(252) * 2.326;
      u.out([['$' + f(vr, 2) + 'm', '1-day 99% value at risk'], ['$' + f(vr * Math.sqrt(10), 2) + 'm', '10-day 99%'], ['$' + f(und, 2) + 'm', 'sum of standalone VaR'], [f(safe(und - vr, und) * 100, 0) + '%', 'diversification benefit'], ['$' + f(d1 * v.sh, 2) + 'm', 'stress loss, ' + v.sh + ' daily sigmas']]);
      u.chart(hbars([['Sugar', s[0] / Math.sqrt(252) * 2.326], ['Coffee', s[1] / Math.sqrt(252) * 2.326], ['Cocoa', s[2] / Math.sqrt(252) * 2.326], ['Cotton', s[3] / Math.sqrt(252) * 2.326]], { d: 2, alt: 'Standalone VaR' })); });
  };

  W.carry_lab = (h) => {
    const P = { sb: ['Sugar No.11 March/May', 17.45, 16.83, 2], kc: ['Arabica December/March', 278.70, 270.70, 3], c: ['London cocoa March/May', 4261, 4233, 2], rc: ['Robusta January/March', 2607, 2629, 2], cc: ['New York cocoa March/May', 5167, 5212, 2] };
    const u = build(h, 'Carry and roll-yield lab', [
      { k: 'm', l: 'Market (mid-December 2026)', type: 'sel', v: 'sb', o: Object.keys(P).map(k => [k, P[k][0]]) },
      { k: 'f1', l: 'Near contract', type: 'num', v: 17.45 },
      { k: 'f2', l: 'Far contract', type: 'num', v: 16.83 },
      { k: 'mo', l: 'Months apart', min: 1, max: 12, s: 1, v: 2 },
      { k: 'r', l: 'Interest rate, %', min: 0, max: 8, s: .01, v: 4.14 },
      { k: 'u', l: 'Storage, % a year', min: 0, max: 15, s: .5, v: 4 }], { d: 'Curves from Czapp, StoneX and TradingView, 14–15 December 2026. Carry is the annualised log return from holding the far contract as it rolls up the curve if spot is unchanged.', m: '\\(c = \\ln(F_1/F_2) \\times 12/m\\); implied convenience yield \\(y = c + r + u\\)', ev: true });
    let last = 'sb';
    u.on(v => { if (v.m !== last) { last = v.m; u.set('f1', P[v.m][1]); u.set('f2', P[v.m][2]); u.set('mo', P[v.m][3]); v = u.get(); }
      const c = v.f1 > 0 && v.f2 > 0 ? Math.log(v.f1 / v.f2) * 12 / v.mo * 100 : 0, y = c + v.r + v.u;
      u.out([[sgn(c, 1) + '%', 'annualised carry', c >= 0 ? 'up' : 'down'], [c > 0 ? 'Backwardation' : 'Contango', 'curve shape'], [sgn(y, 1) + '%', 'implied convenience yield'], [c > 0 ? 'Long' : 'Short', 'carry signal'], [f(v.r + v.u, 1) + '%', 'full-carry contango limit']]);
      const all = Object.keys(P).map(k => [P[k][0], Math.log(P[k][1] / P[k][2]) * 12 / P[k][3] * 100]).sort((a, b) => b[1] - a[1]);
      u.chart(hbars(all.map(a => [a[0], a[1], null, sgn(a[1], 1) + '%']), { L: 210, alt: 'Carry ranking' })); });
  };

  W.prepay_softs = (h) => {
    const u = build(h, 'Prepay sizing and cover calculator', [
      { k: 'a', l: 'Prepayment, $ million', min: 10, max: 1000, s: 1, v: 80 },
      { k: 'r', l: 'All-in rate, %', min: 3, max: 12, s: .01, v: 6.5 },
      { k: 'y', l: 'Tenor, years', min: .5, max: 5, s: .5, v: 2 },
      { k: 't', l: 'Contracted delivery, thousand tonnes', min: 5, max: 500, s: 1, v: 60 },
      { k: 'p', l: 'Hedged price, cents a pound', min: 50, max: 150, s: .01, v: 90 }], { d: 'Defaults follow the cotton prepay S6 in the primer ($80m against 60,000 t). The rate is illustrative.', m: '\\(\\text{cover} = \\dfrac{Q \\times 22.0462\\,P}{A(1 + rT)}\\)', ev: true });
    u.on(v => { const val = v.t * 1000 * v.p * LB / 1e6, debt = v.a * (1 + v.r / 100 * v.y), cov = safe(val, debt);
      u.out([['$' + f(val, 1) + 'm', 'value of contracted deliveries'], ['$' + f(debt, 1) + 'm', 'principal plus interest'], [f(cov, 2) + '×', 'cover ratio', cov >= 1.2 ? 'up' : 'down'], [f(safe(debt * 1e6, v.t * 1000 * LB), 2) + ' c/lb', 'price at which cover is 1.0']]);
      u.verdict(cov >= 1.2 ? 'Cover is comfortable: a price fall or a short crop is absorbed before the lender is exposed.' : 'Thin cover: require more tonnes, a lower advance or a price floor.'); });
  };

  W.repo_softs = (h) => {
    const u = build(h, 'Repo and inventory finance calculator', [
      { k: 'v', l: 'Inventory market value, $ million', min: 5, max: 500, s: .1, v: 176.5 },
      { k: 'hc', l: 'Haircut, %', min: 0, max: 40, s: .5, v: 15 },
      { k: 's', l: 'SOFR, %', min: 0, max: 8, s: .01, v: 4.14 },
      { k: 'm', l: 'Spread, %', min: 0, max: 5, s: .05, v: 1.75 },
      { k: 'd', l: 'Days', min: 7, max: 365, s: 1, v: 90 }], { d: 'Defaults follow the coffee repo S5 in the primer: about 493,000 bags worth $176.5m at 270.70 cents, 15% haircut, 90 days. SOFR 4.14% on 14 December 2026; the spread is illustrative.', m: '\\(\\text{cash} = V(1-h)\\), repurchase \\(= \\text{cash}\\,(1 + (s+m)\\,d/360)\\)', ev: true });
    u.on(v => { const cash = v.v * (1 - v.hc / 100), rep = cash * (1 + (v.s + v.m) / 100 * v.d / 360), fall = safe(v.v - rep, v.v) * 100;
      u.out([['$' + f(cash, 2) + 'm', 'cash advanced'], ['$' + f(rep, 2) + 'm', 'repurchase price'], ['$' + f(rep - cash, 2) + 'm', 'finance cost'], [f(fall, 1) + '%', 'price fall before the bank is under-collateralised']]); });
  };

  W.xva_softs = (h) => {
    const u = build(h, 'XVA on an unmargined softs hedge', [
      { k: 'ee', l: 'Average expected exposure, $ million', min: .5, max: 50, s: .1, v: 3 },
      { k: 'pd', l: 'Client default probability, % a year', min: .1, max: 10, s: .1, v: 2 },
      { k: 'lgd', l: 'Loss given default, %', min: 10, max: 100, s: 1, v: 60 },
      { k: 'fs', l: 'Bank funding spread, %', min: 0, max: 3, s: .05, v: .8 },
      { k: 't', l: 'Years', min: .5, max: 10, s: .5, v: 2 }], { d: 'Primer example: a two-year unmargined sugar swap with $3m average exposure, 2% annual default probability and 60% loss given default has a CVA of about $72,000. The funding spread is illustrative.', m: '\\(\\text{CVA} \\approx LGD \\times \\overline{EE} \\times PD \\times T\\), \\(\\text{FVA} \\approx \\overline{EE} \\times s_F \\times T\\)', ev: true });
    u.on(v => { const cva = v.lgd / 100 * v.ee * v.pd / 100 * v.t * 1e6, fva = v.ee * v.fs / 100 * v.t * 1e6;
      u.out([[usd(cva, 0), 'credit valuation adjustment'], [usd(fva, 0), 'funding valuation adjustment'], [usd(cva + fva, 0), 'charged to the client'], [f((cva + fva) / (300000 * LB) * 100, 3) + ' c/lb', 'on 300,000 t of sugar']]); });
  };

  W.margin_call = (h, p) => {
    if (p && p.mkt === 'ct') return W.margin_ct(h);
    const u = build(h, 'Margin call on a short hedge', [
      { k: 'n', l: 'Short futures, lots of 10 t', min: 100, max: 20000, s: 100, v: 5000 },
      { k: 'p0', l: 'Price when hedged, $ a tonne', min: 1000, max: 12000, s: 10, v: 4000 },
      { k: 'p1', l: 'Price now, $ a tonne', min: 1000, max: 13000, s: 10, v: 11675 },
      { k: 'im', l: 'Initial margin a lot, $', min: 1000, max: 30000, s: 100, v: 10000 }], { d: 'Cocoa closed December 2024 at $11,675 a tonne after starting the year near $4,000. A hedger who is short futures against unsold beans must pay variation margin in cash before the beans are sold. Lots and margins are illustrative.', m: '\\(VM = (P_1 - P_0) \\times 10 \\times n\\)', ev: true });
    u.on(v => { const vm = (v.p1 - v.p0) * 10 * v.n, im = v.im * v.n;
      u.out([[usd(vm, 0), 'cumulative variation margin paid', vm > 0 ? 'down' : 'up'], [usd(im, 0), 'initial margin posted'], [usd(vm + im, 0), 'cash tied up'], [f(v.n * 10 / 1000, 0) + ' kt', 'beans hedged']]);
      u.verdict('The hedge is economically sound but drains cash: the physical gain arrives only when the beans are sold. This liquidity gap pushed merchants and grinders to cut hedges in 2024, which made the rally worse.'); });
  };

  W.margin_ct = (h) => {
    const u = build(h, 'Margin call on a short cotton hedge', [
      { k: 'n', l: 'Short futures, lots of 50,000 lb', min: 100, max: 20000, s: 100, v: 2000 },
      { k: 'p0', l: 'Price when hedged, cents a pound', min: 50, max: 120, s: .01, v: 75 },
      { k: 'p1', l: 'Price at the peak, cents a pound', min: 50, max: 130, s: .01, v: 93.90 },
      { k: 'im', l: 'Initial margin a lot, $', min: 500, max: 10000, s: 100, v: 3000 }], { d: 'In early March 2008 cotton rose from the mid-70s to about 93 cents; the CFTC staff report cites an option-implied mark of 93.90. Merchants held 68–70% of short open interest in May futures. Lots and margins are illustrative.', m: '\\(VM = (P_1 - P_0)/100 \\times 50{,}000 \\times n\\)', ev: true });
    u.on(v => { const vm = (v.p1 - v.p0) * 500 * v.n, im = v.im * v.n;
      u.out([[usd(vm, 0), 'variation margin paid', vm > 0 ? 'down' : 'up'], [usd(im, 0), 'initial margin posted'], [usd(vm + im, 0), 'cash tied up'], [f(v.n * 50000 / 480, 0), 'bales hedged']]);
      u.verdict('Merchants short futures against on-call sales were economically hedged, but the mills had not fixed, so the physical gain was not yet cash. Banks cut credit lines and some merchants were forced to buy back hedges, which pushed prices higher still.'); });
  };

  /* Mnemonic pictures: data holds image paths, so turn them into images. */
  function picFix(root) { (root || document).querySelectorAll('.pc').forEach(e => { const t = (e.textContent || '').trim(); if (/^img\/[\w\-]+\.(webp|png|svg)$/.test(t) && !e.querySelector('img')) { e.textContent = ''; const im = document.createElement('img'); im.src = t; im.alt = ''; im.loading = 'lazy'; im.style.cssText = 'width:100%;max-width:220px;height:auto;border-radius:8px;display:block'; e.appendChild(im); } }); }
  function mathFix(root) { if (window.renderMathInElement) try { window.renderMathInElement(root || document.body, KX); } catch (e) { }
    (root || document).querySelectorAll('.katex').forEach(k => { if (k.parentElement && !k.parentElement.classList.contains('kx')) { const w = document.createElement('span'); w.className = 'kx scroll'; k.parentNode.insertBefore(w, k); w.appendChild(k); } }); }
  let pend = false;
  const mo = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; mo.disconnect(); picFix(); mathFix(document.getElementById('main')); mathFix(document.querySelector('header')); mo.observe(document.body, { childList: true, subtree: true }); }); });
  document.addEventListener('DOMContentLoaded', () => { picFix(); mathFix(); mo.observe(document.body, { childList: true, subtree: true }); });
})();
