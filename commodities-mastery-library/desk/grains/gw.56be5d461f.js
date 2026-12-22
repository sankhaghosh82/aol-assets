/* Grains desk widgets. Each calculator shows its formula; defaults marked "From the primer" use sourced December 2026 readings, the rest are illustrative. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const plot = window.DeskPlot;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d));
  const sgn = (x, d = 0) => (!isFinite(x) ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d));
  const ct = (x, d = 2) => sgn(x, d) + '¢';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold') || '#D4A129', navy: css('--navy') || '#12305A', teal: css('--teal') || '#0F4C5C', bad: css('--bad') || '#A23B2A', good: css('--good') || '#2E7D4F', muted: css('--muted') || '#6B6B6B', rule: css('--rule') || '#ddd' });
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const B76 = (F, K, s, T, r, cp) => { const v = Math.max(s * Math.sqrt(T), 1e-9), d1 = (Math.log(F / K) + v * v / 2) / v, d2 = d1 - v, df = Math.exp(-r * T);
    const pr = cp > 0 ? df * (F * N(d1) - K * N(d2)) : df * (K * N(-d2) - F * N(-d1));
    return { p: pr, d: cp > 0 ? df * N(d1) : -df * N(-d1), g: df * npdf(d1) / (F * v), v: df * F * npdf(d1) * Math.sqrt(T) / 100, th: -df * F * npdf(d1) * s / (2 * Math.sqrt(T)) / 365 }; };

  /* generic builder, same contract as the shared desk widgets, plus a formula line */
  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}${note && note.fx ? `<p class="fxline">${note.fx}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => { o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) ? +i.value : 0); }); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); host.addEventListener('change', run); run(); },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }
  /* horizontal bar chart */
  function hbars(rows, o = {}) {
    const c = C(), w = 640, rh = 30, h = rows.length * rh + 20, L = o.L || 170;
    const mx = Math.max(...rows.map(r => Math.abs(r[1])), 1e-9), mn = Math.min(0, ...rows.map(r => r[1]));
    const span = mx - (mn < 0 ? mn : 0) || 1, X0 = L + (mn < 0 ? (-mn / span) * (w - L - 90) : 0), sc = (w - L - 90) / span;
    let s = `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Bar chart')}">`;
    rows.forEach((r, i) => { const y = 10 + i * rh, x = r[1] >= 0 ? X0 : X0 + r[1] * sc, ww = Math.abs(r[1]) * sc;
      s += `<text x="${L - 8}" y="${y + 18}" text-anchor="end">${esc(r[0])}</text><rect x="${x}" y="${y + 5}" width="${Math.max(ww, 1)}" height="18" fill="${r[2] || c.navy}" opacity=".88"/><text x="${(r[1] >= 0 ? x + ww : x) + (r[1] >= 0 ? 6 : -6)}" y="${y + 18}" text-anchor="${r[1] >= 0 ? 'start' : 'end'}">${esc(r[3] != null ? r[3] : f(r[1], 1))}</text>`; });
    return s + `<line x1="${X0}" x2="${X0}" y1="6" y2="${h - 6}" stroke="${c.muted}"/></svg>`;
  }
  /* month timeline bars */
  function tline(rows) {
    const c = C(), w = 640, L = 150, rh = 26, h = rows.length * rh + 34, cw = (w - L - 10) / 12, M = 'JFMAMJJASOND';
    let s = `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="Crop calendar">`;
    for (let m = 0; m < 12; m++) s += `<text x="${L + m * cw + cw / 2}" y="14" text-anchor="middle">${M[m]}</text><line x1="${L + m * cw}" x2="${L + m * cw}" y1="20" y2="${h - 6}" stroke="${c.rule}"/>`;
    rows.forEach((r, i) => { const y = 24 + i * rh; s += `<text x="${L - 8}" y="${y + 16}" text-anchor="end">${esc(r[0])}</text>`;
      r[1].forEach(b => { const a = b[0], e = b[1] < b[0] ? b[1] + 12 : b[1]; for (const [x0, x1] of e > 12 ? [[a, 12], [0, e - 12]] : [[a, e]]) s += `<rect x="${L + x0 * cw}" y="${y + 4}" width="${(x1 - x0) * cw}" height="16" rx="3" fill="${b[2]}" opacity=".9"/>`; }); });
    return s + '</svg>';
  }
  const legend = items => `<p class="tiny muted">${items.map(i => `<span style="display:inline-block;width:.8rem;height:.6rem;background:${i[0]};margin:0 .3rem 0 .6rem;border-radius:2px"></span>${esc(i[1])}`).join('')}</p>`;
  const LB = { corn: 56, soy: 60, wheat: 60, oats: 32, barley: 48, sorghum: 56, canola: 50 };
  const CROPS = [['corn', 'Corn (56 lb)'], ['soy', 'Soybeans (60 lb)'], ['wheat', 'Wheat (60 lb)'], ['oats', 'Oats (32 lb)'], ['barley', 'Barley (48 lb)'], ['sorghum', 'Sorghum (56 lb)'], ['canola', 'Canola (50 lb)']];
  const T2L = 2204.62;

  /* ===== system and physical chain ===== */
  W.units_g = h => {
    const u = build(h, 'Unit converter: bushels, tonnes and prices', [{ k: 'c', l: 'Crop', type: 'sel', v: 'corn', o: CROPS }, { k: 'q', l: 'Quantity, bushels', type: 'num', v: 5000 }, { k: 'px', l: 'Price, cents a bushel', min: 200, max: 1800, s: .25, v: 445 }],
      { ev: true, d: 'A tonne is 2,204.62 lb: 39.37 bushels of corn, 36.74 of soybeans or wheat. CBOT March corn settled at 445.00 cents on 14 December 2026 (USDA AMS).', fx: 'tonnes = bushels × lb a bushel ÷ 2,204.62 · $/t = ¢/bu ÷ 100 × 2,204.62 ÷ lb a bushel' });
    u.on(v => { const lb = LB[v.c], t = v.q * lb / T2L, pt = v.px / 100 * T2L / lb;
      u.out([[f(t, 2), 'tonnes'], [f(T2L / lb, 3), 'bushels a tonne'], [usd(pt, 2), 'dollars a tonne'], [f(v.q / 5000, 2), 'CBOT contracts of 5,000 bushels'], [usd(v.q * v.px / 100, 0), 'value']]);
      u.verdict(`One cent a bushel is ${usd(T2L / lb / 100, 3)} a tonne for this crop.`); });
  };
  W.freight_arb = h => {
    const u = build(h, 'Origin competition: delivered cost', [{ k: 'us', l: 'US Gulf FOB, $ a tonne', min: 150, max: 600, s: 1, v: 210 }, { k: 'br', l: 'Brazil (Santos) FOB, $ a tonne', min: 150, max: 600, s: 1, v: 205 }, { k: 'ar', l: 'Argentina (Up-River) FOB, $ a tonne', min: 150, max: 600, s: 1, v: 200 }, { k: 'bs', l: 'Black Sea FOB, $ a tonne', min: 150, max: 600, s: 1, v: 212 },
      { k: 'd', l: 'Destination', type: 'sel', v: 'cn', o: [['cn', 'North China'], ['eg', 'Egypt'], ['jp', 'Japan'], ['sea', 'South-East Asia']] }],
      { d: 'The buyer takes the origin with the lowest export price plus freight. Freight differences of $10 to $25 a tonne decide most trade flows.', fx: 'winner = arg min (FOB + freight to destination)' });
    const FR = { cn: { us: 52, br: 38, ar: 42, bs: 44 }, eg: { us: 30, br: 34, ar: 36, bs: 14 }, jp: { us: 34, br: 45, ar: 48, bs: 46 }, sea: { us: 48, br: 40, ar: 44, bs: 36 } };
    const NM = { us: 'US Gulf', br: 'Brazil', ar: 'Argentina', bs: 'Black Sea' };
    u.on(v => { const fr = FR[v.d], rows = Object.keys(NM).map(k => [NM[k], v[k] + fr[k]]); const best = rows.reduce((a, b) => b[1] < a[1] ? b : a);
      u.out(rows.map(r => [usd(r[1], 0), r[0] + ' delivered', r === best ? 'up' : '']));
      u.chart(hbars(rows.map(r => [r[0], r[1], r === best ? C().gold : C().navy, usd(r[1])]), { alt: 'Delivered cost by origin' }));
      u.verdict(`<b>${best[0]}</b> wins. Freight assumptions are illustrative Panamax rates for the route.`); });
  };
  W.tender = h => {
    const u = build(h, 'State tender: lowest landed cost', [{ k: 'a', l: 'Offer A (Russia), C&F $ a tonne', min: 180, max: 400, s: .5, v: 238 }, { k: 'b', l: 'Offer B (France), C&F', min: 180, max: 400, s: .5, v: 244 }, { k: 'c', l: 'Offer C (Romania), C&F', min: 180, max: 400, s: .5, v: 240 }, { k: 'q', l: 'Quality discount on offer C, $', min: 0, max: 15, s: .5, v: 3 }, { k: 'pay', l: 'Payment terms cost on offer A, $', min: 0, max: 15, s: .5, v: 4 }, { k: 'duty', l: 'Import duty, %', min: 0, max: 20, s: .5, v: 0 }],
      { d: 'Egypt’s Mostakbal Misr, Algeria’s OAIC and Saudi Arabia’s GFSA compare offers on landed cost after adjusting for quality, payment terms and duty.', fx: 'landed = C&F × (1 + duty) + adjustments' });
    u.on(v => { const k = 1 + v.duty / 100, r = [['A Russia', v.a * k + v.pay], ['B France', v.b * k], ['C Romania', v.c * k + v.q]]; const best = r.reduce((x, y) => y[1] < x[1] ? y : x);
      u.out(r.map(x => [usd(x[1], 2), x[0] + ' landed', x === best ? 'up' : '']));
      u.chart(hbars(r.map(x => [x[0], x[1], x === best ? C().gold : C().navy, usd(x[1], 2)]), { alt: 'Tender offers' }));
      u.verdict(`Award to <b>${best[0]}</b>. A cheap headline offer can lose once payment and quality are priced.`); });
  };
  W.ethanol = h => {
    const u = build(h, 'Ethanol margin a bushel', [{ k: 'c', l: 'Corn, $ a bushel (cash)', min: 2.5, max: 9, s: .01, v: 4.11 }, { k: 'e', l: 'Ethanol, $ a gallon', min: 1, max: 4, s: .01, v: 1.84 }, { k: 'dd', l: 'Distillers grains, $ a short ton', min: 80, max: 350, s: 1, v: 150 }, { k: 'co', l: 'Distillers corn oil, cents a lb', min: 20, max: 80, s: .5, v: 50 }, { k: 'gas', l: 'Natural gas and other costs, $ a gallon', min: .1, max: 1, s: .01, v: .45 }],
      { ev: true, d: 'One bushel gives about 2.9 gallons of ethanol, 17 lb of distillers grains and 0.7 lb of corn oil. Iowa cash corn was $4.11 and ethanol about $1.84 a gallon in mid-December 2026 (USDA AMS); co-product prices here are illustrative.', fx: 'margin = 2.9 × P(eth) + 0.0085 × P(DDGS) + 0.7 × P(DCO) − P(corn) − 2.9 × cost' });
    u.on(v => { const rev = 2.9 * v.e + .0085 * v.dd + .7 * v.co / 100, m = rev - v.c - 2.9 * v.gas;
      u.out([[usd(rev, 2), 'revenue a bushel'], [usd(m, 2), 'margin a bushel', m > 0 ? 'up' : 'down'], [usd(m / 2.9, 3), 'margin a gallon'], [usd(m * 100e6 / 2.9 / 1e6, 1) + 'm', 'a year for a 100 million gallon plant']]);
      u.chart(hbars([['Ethanol', 2.9 * v.e, C().navy, usd(2.9 * v.e, 2)], ['Distillers grains', .0085 * v.dd, C().teal, usd(.0085 * v.dd, 2)], ['Corn oil', .7 * v.co / 100, C().teal, usd(.7 * v.co / 100, 2)], ['Corn', -v.c, C().bad, usd(-v.c, 2)], ['Energy and costs', -2.9 * v.gas, C().bad, usd(-2.9 * v.gas, 2)]], { alt: 'Ethanol margin build' }));
      u.verdict(m < 0 ? 'Negative margins: plants slow grind, which weakens corn basis near the plants.' : 'Positive margins: plants run hard and bid for corn.'); });
  };
  W.shockmap = h => {
    const S = { bs: ['Black Sea port attacks', { Wheat: 8, Corn: 4, 'Sunflower oil': 12, Soybeans: 1, 'Palm oil': 3 }], hz: ['Hormuz closure: energy and urea', { Wheat: 3, Corn: 5, 'Sunflower oil': 4, Soybeans: 2, 'Palm oil': 6 }], en: ['Strong El Niño', { Wheat: 4, Corn: 1, 'Sunflower oil': 2, Soybeans: -2, 'Palm oil': 10 }], dr: ['US Midwest drought', { Wheat: 6, Corn: 25, 'Sunflower oil': 3, Soybeans: 15, 'Palm oil': 4 }], tf: ['China tariff on US soybeans', { Wheat: 0, Corn: -2, 'Sunflower oil': 0, Soybeans: -6, 'Palm oil': 1 }] };
    const u = build(h, 'Shock scenario explorer', [{ k: 's', l: 'Shock', type: 'sel', v: 'bs', o: Object.keys(S).map(k => [k, S[k][0]]) }, { k: 'x', l: 'Severity, 1 = typical', min: .25, max: 3, s: .25, v: 1 }],
      { d: 'Typical first-month price responses, scaled by severity. Illustrative: elasticities differ by season and stocks.', fx: 'ΔP ÷ P ≈ −(1 ÷ ε) × ΔQ ÷ Q' });
    u.on(v => { const m = S[v.s][1], rows = Object.keys(m).map(k => [k, m[k] * v.x, m[k] * v.x >= 0 ? C().gold : C().teal, sgn(m[k] * v.x, 1) + '%']);
      u.out(rows.map(r => [r[3], r[0]]));
      u.chart(hbars(rows, { alt: 'Price response by market' }));
      u.verdict('The 2026 lesson: with large US and South American stocks, shocks moved spreads, freight and vegetable oils more than Chicago flat price.'); });
  };
  W.basis_g = h => {
    const u = build(h, 'Basis and the hedged price', [{ k: 'f', l: 'Futures now, cents', min: 300, max: 800, s: .25, v: 445 }, { k: 'c', l: 'Cash bid now, cents', min: 250, max: 800, s: .25, v: 411 }, { k: 'fh', l: 'Futures when the hedge was placed, cents', min: 300, max: 800, s: .25, v: 470 }, { k: 'bl', l: 'Basis when the hedge is lifted, cents', min: -100, max: 50, s: .25, v: -20 }],
      { ev: true, d: 'Iowa cash corn was $4.11 against March at 445.00, a basis of 34 under (USDA AMS, 14 December 2026). A short hedge locks the futures price but leaves basis open.', fx: 'basis = cash − futures · hedged price = F(at hedge) + basis(at lift)' });
    u.on(v => { const b = v.c - v.f, hp = v.fh + v.bl;
      u.out([[ct(b), 'basis now', b < 0 ? 'down' : 'up'], [f(hp, 2) + '¢', 'hedged price for a short hedger'], [ct(v.bl - b), 'basis gain if lifted as assumed']]);
      u.chart(plot({ h: 190, series: [{ pts: [[0, -45], [2, -40], [4, -34], [6, -25], [8, -18], [10, -22], [12, -34]].map(p => [p[0], p[1]]), c: C().navy, l: 'Typical seasonal basis (illustrative)' }], dots: [[4, b, C().gold, 5, 'now']], xl: 'months from harvest', yf: x => f(x, 0) + '¢', legend: 1, alt: 'Seasonal basis' }));
      u.verdict(b < -30 ? 'Wide harvest basis: the market pays to store. Sell futures, keep the grain and wait for basis to narrow.' : 'Narrow basis: the market wants grain now. Sell cash.'); });
  };
  W.breakeven = h => {
    const u = build(h, 'Farm break-even and revenue protection', [{ k: 'cost', l: 'Cost an acre, $ (including land)', min: 400, max: 1200, s: 5, v: 870 }, { k: 'y', l: 'Expected yield, bushels an acre', min: 120, max: 260, s: 1, v: 186 }, { k: 'pp', l: 'Projected price (February average), $', min: 3, max: 8, s: .01, v: 4.6 }, { k: 'cov', l: 'Insurance coverage level, %', min: 50, max: 85, s: 5, v: 80 }, { k: 'ah', l: 'Actual production history, bushels an acre', min: 120, max: 240, s: 1, v: 180 }],
      { d: 'Revenue protection guarantees coverage × history × the higher of projected and harvest price. Costs are illustrative for Iowa corn.', fx: 'break-even = cost an acre ÷ yield · guarantee = coverage × APH × max(P proj, P harv)' });
    u.on(v => { const be = v.cost / v.y, g = v.cov / 100 * v.ah * v.pp;
      u.out([[usd(be, 2), 'break-even a bushel'], [usd(g, 0), 'revenue guarantee an acre'], [usd(g - v.cost, 0), 'guarantee less cost', g - v.cost >= 0 ? 'up' : 'down']]);
      u.verdict(be > v.pp ? 'Below break-even at the projected price: a farmer needs basis, yield or a rally to cover land costs.' : 'Above break-even: hedge some of the crop to lock it in.'); });
  };
  W.gdd = h => {
    const u = build(h, 'Growing degree days and heat stress', [{ k: 'tx', l: 'Daily maximum, °F', min: 50, max: 110, s: 1, v: 92 }, { k: 'tn', l: 'Daily minimum, °F', min: 30, max: 85, s: 1, v: 68 }, { k: 'd', l: 'Days at these temperatures', min: 1, max: 60, s: 1, v: 10 }, { k: 'acc', l: 'Degree days accumulated so far', min: 0, max: 3000, s: 10, v: 1400 }],
      { d: 'Corn degree days cap the maximum at 86 °F and floor the minimum at 50 °F; about 2,700 are needed from planting to maturity for a typical hybrid. Days above 86 °F at pollination add stress, not growth.', fx: 'GDD = (min(Tmax, 86) + max(Tmin, 50)) ÷ 2 − 50' });
    u.on(v => { const g = (Math.min(v.tx, 86) + Math.max(Math.min(v.tn, 86), 50)) / 2 - 50, tot = v.acc + g * v.d, hot = Math.max(0, v.tx - 86);
      u.out([[f(g, 1), 'degree days a day'], [f(tot, 0), 'accumulated after the period'], [f(Math.max(0, 2700 - tot), 0), 'to maturity'], [f(hot, 0) + ' °F', 'above the 86 °F cap', hot > 0 ? 'down' : '']]);
      u.chart(plot({ h: 170, series: [{ pts: Array.from({ length: 41 }, (_, i) => { const tx = 60 + i; return [tx, Math.max(0, (Math.min(tx, 86) + Math.max(v.tn, 50)) / 2 - 50)]; }), c: C().navy }], vlines: [[86, '86 °F cap'], [v.tx, 'today', C().gold, 14]], xl: 'daily maximum, °F', yl: 'GDD', alt: 'Degree days by temperature' }));
      u.verdict(hot > 6 && v.acc > 1200 && v.acc < 1600 ? 'Heat at pollination: this is the window where yield is made or lost.' : 'Heat outside pollination matters less.'); });
  };
  W.shrink = h => {
    const u = build(h, 'Shrink and drying cost', [{ k: 'q', l: 'Wet bushels delivered', type: 'num', v: 10000 }, { k: 'mi', l: 'Moisture at delivery, %', min: 13, max: 30, s: .5, v: 20 }, { k: 'mf', l: 'Target moisture, %', min: 12, max: 16, s: .5, v: 15 }, { k: 'hd', l: 'Handling allowance, %', min: 0, max: 2, s: .1, v: .5 }, { k: 'dc', l: 'Drying charge, cents a point a bushel', min: 0, max: 6, s: .25, v: 3 }],
      { ev: true, d: 'Water lost is (Mi − Mf) ÷ (100 − Mf) of the wet weight; elevators add a handling allowance and charge for each point of drying.', fx: 'shrink = (Mi − Mf) ÷ (100 − Mf) + handling' });
    u.on(v => { const s = Math.max(0, (v.mi - v.mf) / (100 - v.mf)) + v.hd / 100, dry = v.q * (1 - s), dc = Math.max(0, v.mi - v.mf) * v.dc;
      u.out([[f(s * 100, 2) + '%', 'shrink'], [f(dry, 0), 'dry bushels paid'], [f(v.q - dry, 0), 'bushels lost'], [f(dc, 2) + '¢', 'drying charge a wet bushel'], [usd(v.q * dc / 100, 0), 'drying charge total']]);
      u.verdict(`From ${v.mi}% to ${v.mf}%: about ${f((v.mi - v.mf) / (100 - v.mf) * 100, 2)}% water shrink plus ${v.hd}% handling.`); });
  };
  W.elevator = h => {
    const u = build(h, 'Elevator position and margin', [{ k: 'q', l: 'Bushels bought', type: 'num', v: 2000000 }, { k: 'bb', l: 'Purchase basis, cents', min: -80, max: 20, s: .25, v: -34 }, { k: 'bs', l: 'Expected sale basis, cents', min: -60, max: 40, s: .25, v: -12 }, { k: 'sp', l: 'Futures carry captured, cents', min: -20, max: 25, s: .25, v: 8.75 }, { k: 'hc', l: 'Handling, shrink and interest, cents', min: 0, max: 30, s: .25, v: 9 }],
      { ev: true, d: 'The elevator is long basis and short futures. It earns basis appreciation plus carry, less costs. Iowa basis 34 under and March–May carry 8.75 cents were readings of 14 December 2026.', fx: 'margin = (B sell − B buy) + carry − handling − shrink − interest' });
    u.on(v => { const m = v.bs - v.bb + v.sp - v.hc;
      u.out([[ct(m), 'margin a bushel', m > 0 ? 'up' : 'down'], [usd(m * v.q / 100, 0), 'on the position'], [f(v.q / 5000, 0), 'futures contracts short']]);
      u.chart(hbars([['Basis gain', v.bs - v.bb, C().navy, ct(v.bs - v.bb)], ['Carry', v.sp, C().teal, ct(v.sp)], ['Costs', -v.hc, C().bad, ct(-v.hc)], ['Margin', m, C().gold, ct(m)]], { alt: 'Elevator margin' }));
      u.verdict('An elevator does not need price to rise: it needs basis to narrow and the curve to pay carry.'); });
  };
  W.barge = h => {
    const u = build(h, 'Barge rate to cents a bushel', [{ k: 'pct', l: 'Rate, % of tariff', min: 150, max: 1200, s: 5, v: 628 }, { k: 'tar', l: 'Benchmark tariff, $ a short ton', min: 3, max: 8, s: .01, v: 4.64 }, { k: 'c', l: 'Crop', type: 'sel', v: 'corn', o: CROPS.slice(0, 3) }],
      { ev: true, d: 'Illinois River barge freight was 628% of tariff, $29.14 a short ton, on 1 December 2026 (USDA AMS Grain Transportation Report). A short ton holds 35.7 bushels of corn.', fx: '$/short ton = % of tariff ÷ 100 × tariff · ¢/bu = $/short ton × lb a bushel ÷ 2,000 × 100' });
    u.on(v => { const st = v.pct / 100 * v.tar, cb = st * LB[v.c] / 2000 * 100;
      u.out([[usd(st, 2), 'dollars a short ton'], [f(cb, 1) + '¢', 'cents a bushel'], [usd(st * 1.10231, 2), 'dollars a metric tonne']]);
      u.verdict(cb > 60 ? 'Expensive river freight: interior basis widens because the Gulf bid is unchanged.' : 'Normal freight.'); });
  };
  W.grade = h => {
    const u = build(h, 'Quality discounts', [{ k: 'tw', l: 'Test weight, lb a bushel', min: 48, max: 60, s: .5, v: 54 }, { k: 'dk', l: 'Damaged kernels, %', min: 0, max: 15, s: .5, v: 5 }, { k: 'fm', l: 'Broken corn and foreign material, %', min: 0, max: 10, s: .5, v: 3 }, { k: 'mo', l: 'Moisture, %', min: 12, max: 25, s: .5, v: 15.5 }, { k: 'p', l: 'Base price, cents', min: 300, max: 700, s: .25, v: 411 }],
      { d: 'US No. 2 yellow corn: test weight at least 54 lb, damage at most 5%, broken corn and foreign material at most 3%. Discount schedules vary by buyer; these are illustrative.', fx: 'price = base − Σ discount × max(0, factor − limit)' });
    u.on(v => { const d = [['Test weight', Math.max(0, 54 - v.tw) * 2 * 1], ['Damage', Math.max(0, v.dk - 5) * 2 * 1.5], ['Foreign material', Math.max(0, v.fm - 3) * 2 * 1], ['Moisture', Math.max(0, v.mo - 15) * 2 * 2]], t = d.reduce((a, x) => a + x[1], 0);
      u.out([[f(t, 1) + '¢', 'total discount'], [f(v.p - t, 2) + '¢', 'net price'], [v.tw >= 54 && v.dk <= 5 && v.fm <= 3 ? 'No. 2' : v.tw >= 52 && v.dk <= 7 && v.fm <= 4 ? 'No. 3' : 'No. 4 or lower', 'grade']]);
      u.chart(hbars(d.map(x => [x[0], -x[1], C().bad, f(-x[1], 1) + '¢']), { alt: 'Discounts' })); });
  };
  W.crush = h => {
    const u = build(h, 'Board crush and oil share', [{ k: 'm', l: 'Soybean meal, $ a short ton', min: 200, max: 600, s: .1, v: 342.8 }, { k: 'o', l: 'Soybean oil, cents a lb', min: 25, max: 90, s: .01, v: 55.67 }, { k: 'b', l: 'Soybeans, cents a bushel', min: 800, max: 1800, s: .25, v: 1254 }, { k: 'cost', l: 'Plant cash cost, cents a bushel', min: 20, max: 80, s: 1, v: 45 }],
      { ev: true, d: 'A 60 lb bushel yields about 44 lb of meal and 11 lb of oil. On 14 December 2026: meal $342.80, oil 55.67 cents, beans 1,254.00 cents, board crush $1.13 a bushel (CME settlements via USDA AMS).', fx: 'crush = 0.022 × P(meal) + 11 × P(oil) − P(beans) · oil share = 11 P(oil) ÷ (11 P(oil) + 0.022 P(meal))' });
    u.on(v => { const ml = .022 * v.m, ol = 11 * v.o / 100, cr = ml + ol - v.b / 100, sh = ol / (ml + ol);
      u.out([[usd(cr, 2), 'board crush a bushel', cr > 0 ? 'up' : 'down'], [f(sh * 100, 1) + '%', 'oil share of product value'], [usd(cr - v.cost / 100, 2), 'margin after cash cost'], [usd((cr - v.cost / 100) * 110000 * 365 / 1e6, 1) + 'm', 'a year at 110,000 bushels a day']]);
      u.chart(hbars([['Meal value', ml, C().navy, usd(ml, 2)], ['Oil value', ol, C().gold, usd(ol, 2)], ['Soybeans', -v.b / 100, C().bad, usd(-v.b / 100, 2)], ['Board crush', cr, C().teal, usd(cr, 2)]], { alt: 'Crush build' }));
      u.verdict(sh > .45 ? 'Oil-led crush: renewable diesel demand pays for the plant, and meal is the by-product that must find a home.' : 'Meal-led crush.'); });
  };
  W.wheatspread = h => {
    const u = build(h, 'Wheat classes in one currency', [{ k: 'srw', l: 'Chicago SRW, cents', min: 400, max: 1000, s: .25, v: 556.5 }, { k: 'hrw', l: 'Kansas City HRW, cents', min: 400, max: 1000, s: .25, v: 540 }, { k: 'hrs', l: 'Minneapolis spring, cents', min: 450, max: 1100, s: .25, v: 600 }, { k: 'eu', l: 'Euronext milling, € a tonne', min: 150, max: 400, s: .25, v: 235.75 }, { k: 'fx', l: 'Euro in dollars', min: .9, max: 1.4, s: .001, v: 1.17 }],
      { d: 'Chicago March settled at 556.50 cents and Euronext March at €235.75 on 14 December 2026; Kansas City, Minneapolis and the exchange rate here are illustrative inputs.', fx: '$/t = ¢/bu ÷ 100 × 36.744 · spread = HRW − SRW ≈ protein premium' });
    u.on(v => { const k = 36.7437 / 100, r = [['Chicago SRW', v.srw * k], ['Kansas City HRW', v.hrw * k], ['Minneapolis spring', v.hrs * k], ['Euronext milling', v.eu * v.fx]];
      u.out([...r.map(x => [usd(x[1], 2), x[0] + ', $ a tonne']), [ct(v.hrw - v.srw), 'KC minus Chicago'], [ct(v.hrs - v.hrw), 'Minneapolis minus KC']]);
      u.chart(hbars(r.map(x => [x[0], x[1], C().navy, usd(x[1], 0)]), { alt: 'Wheat prices in dollars a tonne' })); });
  };
  W.palm = h => {
    const u = build(h, 'Palm oil spreads', [{ k: 'p', l: 'Bursa palm, ringgit a tonne', min: 2500, max: 6000, s: 1, v: 4314 }, { k: 'fx', l: 'Ringgit per dollar', min: 3.5, max: 5, s: .001, v: 4.1 }, { k: 'so', l: 'Soybean oil, cents a lb', min: 30, max: 90, s: .01, v: 55.67 }, { k: 'go', l: 'Gasoil, $ a tonne', min: 400, max: 1300, s: 1, v: 780 }],
      { ev: true, d: 'Bursa February palm was RM4,314 on 15 December 2026 and CBOT soybean oil 55.67 cents on 14 December. The exchange rate and gasoil are illustrative.', fx: 'palm $/t = RM ÷ (RM per $) · soy oil $/t = ¢/lb × 22.046 · POGO = palm − gasoil' });
    u.on(v => { const pu = v.p / v.fx, su = v.so * 22.0462, po = pu - v.go;
      u.out([[usd(pu, 0), 'palm, $ a tonne'], [usd(su, 0), 'soybean oil, $ a tonne'], [usd(su - pu, 0), 'soy oil premium over palm'], [usd(po, 0), 'palm over gasoil (POGO)']]);
      u.verdict(su - pu > 150 ? 'Palm is cheap against soybean oil: India and Pakistan switch to palm.' : 'Palm is near soybean oil: buyers turn back to soy and sunflower.'); });
  };
  W.canola = h => {
    const u = build(h, 'Canola crush margin a tonne', [{ k: 's', l: 'Canola seed, C$ a tonne', min: 400, max: 1000, s: 1, v: 640 }, { k: 'o', l: 'Canola oil, C$ a tonne', min: 800, max: 2500, s: 1, v: 1500 }, { k: 'm', l: 'Canola meal, C$ a tonne', min: 200, max: 600, s: 1, v: 330 }, { k: 'oc', l: 'Oil content, %', min: 38, max: 46, s: .5, v: 42 }, { k: 'cost', l: 'Crushing cost, C$ a tonne', min: 20, max: 80, s: 1, v: 40 }],
      { d: 'Canola is about 42% oil against about 19% for soybeans, so canola margins follow vegetable oil. ICE canola trades in Canadian dollars a tonne; prices are illustrative.', fx: 'margin = oil% × P(oil) + (1 − oil% − 1%) × P(meal) − P(seed) − cost' });
    u.on(v => { const ol = v.oc / 100 * v.o, ml = (1 - v.oc / 100 - .01) * v.m, mg = ol + ml - v.s - v.cost;
      u.out([[f(ol, 0), 'oil value, C$'], [f(ml, 0), 'meal value, C$'], [f(mg, 0), 'margin, C$ a tonne', mg > 0 ? 'up' : 'down'], [f(ol / (ol + ml) * 100, 1) + '%', 'oil share']]); });
  };
  W.ration = h => {
    const u = build(h, 'Least-cost feed ration', [{ k: 'c', l: 'Corn, $ a tonne', min: 120, max: 350, s: 1, v: 175 }, { k: 'w', l: 'Feed wheat, $ a tonne', min: 120, max: 350, s: 1, v: 200 }, { k: 'sbm', l: 'Soybean meal, $ a tonne', min: 250, max: 600, s: 1, v: 378 }, { k: 'dd', l: 'Distillers grains, $ a tonne', min: 100, max: 350, s: 1, v: 165 }, { k: 'pr', l: 'Protein required, %', min: 14, max: 22, s: .5, v: 17 }],
      { d: 'A feed mill minimises cost subject to nutrient constraints. Two-ingredient blends of an energy grain and a protein source show the logic; protein: corn 8.5%, wheat 12%, meal 47%, distillers grains 28%. Illustrative prices.', fx: 'min Σ pᵢxᵢ subject to Σ aᵢⱼxᵢ ≥ bⱼ, Σ xᵢ = 1, xᵢ ≥ 0' });
    const P = { c: 8.5, w: 12, sbm: 47, dd: 28 }, NM = { c: 'Corn', w: 'Wheat', sbm: 'Soybean meal', dd: 'Distillers grains' };
    u.on(v => { const res = [];
      for (const e of ['c', 'w']) for (const q of ['sbm', 'dd']) { const x = Math.min(1, Math.max(0, (v.pr - P[e]) / (P[q] - P[e]))), cost = (1 - x) * v[e] + x * v[q]; res.push([NM[e] + ' + ' + NM[q], cost, x]); }
      res.sort((a, b) => a[1] - b[1]);
      u.out([[usd(res[0][1], 2), 'cheapest ration a tonne', 'up'], [res[0][0], 'blend'], [f(res[0][2] * 100, 1) + '%', 'protein source in the blend']]);
      u.chart(hbars(res.map((r, i) => [r[0], r[1], i ? C().navy : C().gold, usd(r[1], 2)]), { L: 230, alt: 'Ration cost' }));
      u.verdict('When wheat falls close to corn, feed mills switch: that is how wheat prices are tied to corn.'); });
  };
  W.merchant = h => {
    const u = build(h, 'Merchant margin builder', [{ k: 'q', l: 'Volume, million tonnes a year', min: 1, max: 120, s: 1, v: 40 }, { k: 'b', l: 'Origination margin, $ a tonne', min: 0, max: 20, s: .5, v: 6 }, { k: 'l', l: 'Logistics and elevation margin, $ a tonne', min: 0, max: 15, s: .5, v: 4 }, { k: 'p', l: 'Processing margin, $ a tonne processed', min: 0, max: 60, s: 1, v: 25 }, { k: 'sh', l: 'Share processed, %', min: 0, max: 60, s: 1, v: 25 }, { k: 'fc', l: 'Fixed costs, $ billion', min: 0, max: 5, s: .1, v: .9 }, { k: 'eq', l: 'Equity, $ billion', min: 1, max: 40, s: .5, v: 8 }],
      { d: 'Merchants earn a few dollars a tonne on large volumes, more on processing, and profit from owning the assets that create options. Illustrative.', fx: 'P&L = Q × (margin per tonne) − fixed costs · ROE = P&L ÷ equity' });
    u.on(v => { const g = v.q * (v.b + v.l + v.sh / 100 * v.p) / 1000, n = g - v.fc;
      u.out([[usd(g, 2) + 'bn', 'gross margin'], [usd(n, 2) + 'bn', 'after fixed costs', n > 0 ? 'up' : 'down'], [f(n / v.eq * 100, 1) + '%', 'return on equity']]); });
  };
  W.soycorn = h => {
    const u = build(h, 'Soybean-to-corn price ratio', [{ k: 's', l: 'November soybeans, cents', min: 800, max: 1800, s: .25, v: 1117 }, { k: 'c', l: 'December corn, cents', min: 300, max: 800, s: .25, v: 445 }],
      { ev: true, d: 'Above about 2.5 the ratio favours soybean planting; below about 2.3 it favours corn. The ratio was about 2.51 in mid-December 2026.', fx: 'R = P(Nov soybeans) ÷ P(Dec corn)' });
    u.on(v => { const r = v.s / v.c;
      u.out([[f(r, 2), 'ratio', r > 2.5 ? 'up' : r < 2.3 ? 'down' : ''], [r > 2.5 ? 'Soybeans' : r < 2.3 ? 'Corn' : 'Neutral', 'acreage tilt']]);
      u.chart(plot({ h: 160, series: [{ pts: [[2, 0], [3, 0]], c: 'transparent' }], bands: [[2, 2.3, C().navy, .12], [2.5, 3, C().gold, .15]], vlines: [[r, 'today ' + f(r, 2), C().teal]], xl: 'soybean-to-corn ratio', yr: [0, 1], yf: () => '', alt: 'Ratio zones' })); });
  };
  W.calendar_g = h => {
    const R = { corn: [['US', [[3, 5, '#3E6E8E'], [6, 7, '#A23B2A'], [8, 11, '#D4A129']]], ['Brazil first crop', [[8, 11, '#3E6E8E'], [11, 0, '#A23B2A'], [1, 3, '#D4A129']]], ['Brazil safrinha', [[1, 3, '#3E6E8E'], [3, 5, '#A23B2A'], [5, 8, '#D4A129']]], ['Argentina', [[8, 11, '#3E6E8E'], [11, 1, '#A23B2A'], [2, 7, '#D4A129']]], ['Ukraine', [[3, 5, '#3E6E8E'], [6, 7, '#A23B2A'], [8, 11, '#D4A129']]]],
      soy: [['US', [[4, 6, '#3E6E8E'], [7, 8, '#A23B2A'], [8, 10, '#D4A129']]], ['Brazil', [[8, 12, '#3E6E8E'], [11, 1, '#A23B2A'], [0, 4, '#D4A129']]], ['Argentina', [[9, 0, '#3E6E8E'], [0, 2, '#A23B2A'], [3, 6, '#D4A129']]]],
      wheat: [['US winter wheat', [[8, 10, '#3E6E8E'], [3, 5, '#A23B2A'], [5, 7, '#D4A129']]], ['EU and Black Sea', [[8, 11, '#3E6E8E'], [4, 6, '#A23B2A'], [6, 8, '#D4A129']]], ['Canada spring', [[4, 6, '#3E6E8E'], [6, 7, '#A23B2A'], [7, 9, '#D4A129']]], ['Australia', [[3, 6, '#3E6E8E'], [8, 10, '#A23B2A'], [10, 0, '#D4A129']]], ['Argentina', [[4, 7, '#3E6E8E'], [9, 10, '#A23B2A'], [10, 0, '#D4A129']]]],
      palm: [['Malaysia and Indonesia', [[0, 2, '#7A7A7A'], [2, 5, '#3E6E8E'], [7, 10, '#D4A129']]]] };
    const u = build(h, 'Crop calendar explorer', [{ k: 'c', l: 'Crop', type: 'sel', v: 'corn', o: [['corn', 'Corn'], ['soy', 'Soybeans'], ['wheat', 'Wheat'], ['palm', 'Palm oil']] }],
      { ev: true, d: 'The two hemispheres alternate, so the world has a new crop every six months. Blue is planting, red the critical window, gold the harvest (palm: grey is the low season, gold the peak).', fx: 'world exportable supply(t) = Σ hemispheres harvest(t) + stocks' });
    u.on(v => { u.chart(tline(R[v.c]) + legend([['#3E6E8E', 'Planting or rising output'], ['#A23B2A', 'Critical weather window'], ['#D4A129', 'Harvest or peak']])); u.out([]); });
  };
  W.contract_g = h => {
    const K = { ZC: ['CBOT corn', 5000, .25, 50, 'bu'], ZS: ['CBOT soybeans', 5000, .25, 50, 'bu'], ZW: ['CBOT SRW wheat', 5000, .25, 50, 'bu'], KE: ['KC HRW wheat', 5000, .25, 50, 'bu'], MWE: ['MIAX Minneapolis spring wheat', 5000, .25, 50, 'bu'], ZM: ['CBOT soybean meal', 100, .1, 100, 'short tons'], ZL: ['CBOT soybean oil', 60000, .01, 600, 'lb'], EBM: ['Euronext milling wheat', 50, .25, 50, 't'], FCPO: ['Bursa crude palm oil', 25, 1, 25, 't'], RS: ['ICE canola', 20, .1, 20, 't'] };
    const u = build(h, 'Contract, margin and leverage', [{ k: 'k', l: 'Contract', type: 'sel', v: 'ZC', o: Object.keys(K).map(k => [k, K[k][0]]) }, { k: 'n', l: 'Contracts', type: 'num', v: 10 }, { k: 'px', l: 'Price in contract units (cents, $, € or RM)', type: 'num', v: 445 }, { k: 'mg', l: 'Initial margin a contract (local currency)', type: 'num', v: 1100 }, { k: 'mv', l: 'Price move in contract units', type: 'num', v: 10 }],
      { ev: true, d: 'Sizes and ticks from exchange specifications: CBOT grains 5,000 bushels at a quarter-cent ($12.50); meal 100 short tons; oil 60,000 lb; Euronext 50 t; Bursa 25 t; ICE canola 20 t. Margins are illustrative.', fx: 'notional = N × size × P · P&L = N × size × ΔP · leverage = notional ÷ margin' });
    u.on(v => { const c = K[v.k], cents = ['ZC', 'ZS', 'ZW', 'KE', 'MWE', 'ZL'].includes(v.k), val = cents ? v.px / 100 : v.px, mvv = cents ? v.mv / 100 : v.mv, nt = v.n * c[1] * val, pl = v.n * c[1] * mvv;
      u.out([[f(c[1], 0) + ' ' + c[4], 'contract size'], [f(c[2], 2) + (cents ? '¢' : ''), 'tick'], [f(c[1] * c[2] / (cents ? 100 : 1), 2), 'tick value (local)'], [f(nt, 0), 'notional (local)'], [f(pl, 0), 'P&L for the move'], [f(nt / (v.n * v.mg || 1), 1) + '×', 'leverage on initial margin']]); });
  };
  W.curve_g = h => {
    const u = build(h, 'Curve and spread explorer', [{ k: 'a', l: 'March, cents', min: 300, max: 900, s: .25, v: 445 }, { k: 'b', l: 'May', min: 300, max: 900, s: .25, v: 453.75 }, { k: 'c', l: 'July', min: 300, max: 900, s: .25, v: 460.5 }, { k: 'd', l: 'September', min: 300, max: 900, s: .25, v: 464 }, { k: 'e', l: 'December (new crop)', min: 300, max: 900, s: .25, v: 475.25 }, { k: 'fc', l: 'Full carry a month, cents', min: 2, max: 12, s: .01, v: 6.92 }],
      { ev: true, d: 'March–May corn was 8.75 cents on 14 December 2026, about 63% of full carry of 13.84 cents (USDA AMS settlements; full carry from storage plus interest). Later months are illustrative.', fx: 'spread = F(near) − F(far) · % of full carry = (F far − F near) ÷ (full carry × months)' });
    u.on(v => { const m = [[3, v.a], [5, v.b], [7, v.c], [9, v.d], [12, v.e]], sp = v.a - v.b, pc = (v.b - v.a) / (v.fc * 2) * 100;
      u.out([[ct(sp), 'March minus May', sp > 0 ? 'up' : 'down'], [f(pc, 0) + '%', 'of full carry'], [ct(v.c - v.e), 'July minus December (old crop against new)'], [sp > 0 ? 'Inverted' : 'Carry', 'shape']]);
      u.chart(plot({ h: 200, series: [{ pts: m, c: C().navy, l: 'Futures curve' }, { pts: m.map(p => [p[0], v.a + v.fc * (p[0] - 3)]), c: C().gold, dash: '5 4', l: 'Full-carry line' }], legend: 1, xl: 'delivery month', yf: x => f(x, 0) + '¢', alt: 'Corn curve' }));
      u.verdict(pc > 80 ? 'Near full carry: plenty of grain, storage pays.' : pc < 50 ? 'Well below full carry: the market is asking for grain now.' : 'Partial carry: comfortable but not glutted.'); });
  };
  W.hedge_ratio = h => {
    const u = build(h, 'Minimum-variance hedge ratio', [{ k: 'r', l: 'Correlation of cash and futures changes', min: 0, max: 1, s: .01, v: .85 }, { k: 'sc', l: 'Cash volatility, %', min: 5, max: 60, s: .5, v: 22 }, { k: 'sf', l: 'Futures volatility, %', min: 5, max: 60, s: .5, v: 17 }, { k: 'q', l: 'Exposure, bushels', type: 'num', v: 2000000 }],
      { d: 'For the same crop at a delivery point the ratio is close to one; for a cross hedge (sorghum with corn, feed wheat with corn) it is lower and basis risk is larger. Illustrative.', fx: 'h* = ρ × σ(cash) ÷ σ(futures) · N = h* × Q ÷ 5,000 · hedge effectiveness = ρ²' });
    u.on(v => { const hs = v.r * v.sc / v.sf, n = hs * v.q / 5000;
      u.out([[f(hs, 2), 'hedge ratio'], [f(n, 0), 'contracts'], [f(v.r * v.r * 100, 0) + '%', 'variance removed (R²)'], [f(v.sc * Math.sqrt(1 - v.r * v.r), 1) + '%', 'residual volatility']]); });
  };
  W.clock_g = h => {
    const E = [['Daily', '08:30–13:20 Chicago', 'CBOT grain day session; overnight 19:00–07:45'], ['Monday', '15:00 Chicago', 'USDA export inspections (11:00) and crop progress (15:00)'], ['Thursday', '07:30 Chicago', 'USDA weekly export sales'], ['Friday', '14:30 Chicago', 'CFTC Commitments of Traders, data as of Tuesday'], ['Monthly', '11:00 Chicago', 'WASDE, around the 9th to 12th'], ['Quarterly', '11:00 Chicago', 'Grain Stocks (Jan, Mar, Jun, Sep)'], ['31 March', '11:00 Chicago', 'Prospective Plantings'], ['30 June', '11:00 Chicago', 'Acreage and June Grain Stocks'], ['Monthly', 'Brasília', 'Conab Brazil crop report'], ['Monthly, about the 10th', 'Kuala Lumpur', 'MPOB palm oil stocks']];
    const u = build(h, 'The report clock', [{ k: 'tz', l: 'Show times in', type: 'sel', v: 'ch', o: [['ch', 'Chicago'], ['ln', 'London (+6 hours)'], ['sg', 'Singapore (+14 hours)']] }],
      { ev: true, d: 'Liquidity and volatility cluster around the opening and the 11:00 Chicago reports. Weekly flows arrive on Monday, Thursday and Friday.', fx: 'expected report-day move ≈ F × σ(event) ÷ √252' });
    u.on(v => { const sh = { ch: 0, ln: 6, sg: 14 }[v.tz]; const adj = t => t.replace(/(\d\d):(\d\d)/g, (m, a, b) => String((+a + sh) % 24).padStart(2, '0') + ':' + b).replace('Chicago', { ch: 'Chicago', ln: 'London', sg: 'Singapore' }[v.tz]);
      h.querySelector('[data-out]').innerHTML = ''; u.chart(`<div class="tblwrap"><table class="t"><thead><tr><th>When</th><th>Time</th><th>What</th></tr></thead><tbody>${E.map(e => `<tr><td>${esc(e[0])}</td><td>${esc(/Chicago/.test(e[1]) ? adj(e[1]) : e[1])}</td><td>${esc(e[2])}</td></tr>`).join('')}</tbody></table></div>`); });
  };
  W.ledger = h => {
    const u = build(h, 'Balance-sheet builder: US corn', [{ k: 'bs', l: 'Beginning stocks, million bushels', min: 500, max: 3000, s: 10, v: 1550 }, { k: 'ar', l: 'Harvested area, million acres', min: 70, max: 95, s: .1, v: 87 }, { k: 'y', l: 'Yield, bushels an acre', min: 140, max: 200, s: .1, v: 181 }, { k: 'im', l: 'Imports', min: 0, max: 100, s: 5, v: 25 }, { k: 'fd', l: 'Feed and residual', min: 4000, max: 7500, s: 25, v: 6100 }, { k: 'fsi', l: 'Food, seed and industrial (ethanol about 5,500)', min: 6000, max: 7500, s: 25, v: 6900 }, { k: 'ex', l: 'Exports', min: 1000, max: 3500, s: 25, v: 2650 }],
      { d: 'Illustrative lines chosen to sum near the December 2026 WASDE ending stocks of 1,858 million bushels (USDA). Move any line and watch stocks-to-use.', fx: 'E = B + P + I − D − X · STU = E ÷ (D + X)' });
    u.on(v => { const p = v.ar * v.y, sup = v.bs + p + v.im, use = v.fd + v.fsi + v.ex, e = sup - use, stu = e / use;
      u.out([[f(p, 0), 'production, million bushels'], [f(sup, 0), 'total supply'], [f(use, 0), 'total use'], [f(e, 0), 'ending stocks', e > 1800 ? 'down' : 'up'], [f(stu * 100, 1) + '%', 'stocks-to-use']]);
      u.chart(hbars([['Beginning stocks', v.bs, C().navy, f(v.bs)], ['Production', p, C().navy, f(p)], ['Imports', v.im, C().navy, f(v.im)], ['Feed', -v.fd, C().bad, f(-v.fd)], ['FSI', -v.fsi, C().bad, f(-v.fsi)], ['Exports', -v.ex, C().bad, f(-v.ex)], ['Ending stocks', e, C().gold, f(e)]], { alt: 'Balance sheet' }));
      u.verdict(`A one bushel an acre yield change moves stocks by about ${f(v.ar, 0)} million bushels.`); });
  };
  W.surprise = h => {
    const u = build(h, 'Report surprise', [{ k: 'ta', l: 'Trade average estimate', type: 'num', v: 1900 }, { k: 'us', l: 'USDA number', type: 'num', v: 1858 }, { k: 'sd', l: 'Standard deviation of trade estimates', min: 5, max: 150, s: 1, v: 40 }, { k: 'b', l: 'Cents per unit of surprise (beta)', min: 1, max: 20, s: .5, v: 6 }],
      { d: 'Prices react to the gap between the USDA and the trade, scaled by how sure the trade was. A stocks number below expectations is bullish, so the sign is reversed. Illustrative.', fx: 'z = (USDA − trade average) ÷ σ(trade) · ΔP ≈ −β × z' });
    u.on(v => { const z = (v.us - v.ta) / v.sd, dp = -v.b * z;
      u.out([[sgn(z, 2), 'surprise score'], [ct(dp), 'expected price reaction', dp > 0 ? 'up' : 'down']]);
      u.verdict(Math.abs(z) > 2 ? 'A large surprise: expect a limit-type move and wide spreads.' : 'Within the range: the market absorbs it quickly.'); });
  };
  W.stu = h => {
    const u = build(h, 'Stocks-to-use pricing curve', [{ k: 's', l: 'Stocks-to-use, %', min: 5, max: 25, s: .1, v: 11.9 }, { k: 'b', l: 'Curvature b', min: .4, max: 1.6, s: .05, v: .8 }, { k: 'p0', l: 'Calibration price at 11.9%, cents', min: 300, max: 700, s: 1, v: 445 }],
      { d: 'A power curve P = k × STU^(−b), calibrated to 445 cents at 11.9%: prices rise faster as stocks fall. The curve shape is illustrative.', fx: 'P = k × STU^(−b) · ΔP ÷ P ≈ −b × ΔSTU ÷ STU' });
    u.on(v => { const k = v.p0 * Math.pow(11.9, v.b), P = s => k * Math.pow(s, -v.b), pts = []; for (let s = 5; s <= 25; s += .25) pts.push([s, P(s)]);
      u.out([[f(P(v.s), 0) + '¢', 'model price'], [sgn((P(v.s - 1) / P(v.s) - 1) * 100, 1) + '%', 'price change for one point less stocks-to-use']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy }], dots: [[v.s, P(v.s), C().gold, 5]], xl: 'stocks-to-use, %', yf: x => f(x, 0) + '¢', alt: 'Price against stocks-to-use' })); });
  };
  W.safrinha = h => {
    const u = build(h, 'Safrinha frost window', [{ k: 'pd', l: 'Planting date, days after 1 January', min: 15, max: 90, s: 1, v: 45 }, { k: 'mat', l: 'Days to physiological maturity', min: 110, max: 160, s: 1, v: 130 }, { k: 'fr', l: 'Start of frost risk, days after 1 January (Paraná about 1 June)', min: 140, max: 200, s: 1, v: 152 }],
      { d: 'Second-crop corn is planted after the soybean harvest. Each week of delay pushes grain fill into the dry season and the frost window. Illustrative dates.', fx: 'margin = d(frost risk) − (d(plant) + days to maturity)' });
    u.on(v => { const m = v.fr - (v.pd + v.mat);
      u.out([[f(m, 0) + ' days', 'margin before frost risk', m > 0 ? 'up' : 'down'], [m > 0 ? 'Safe' : 'Exposed', 'grain fill']]);
      u.chart(tline([['Planting to maturity', [[v.pd / 30.4, (v.pd + v.mat) / 30.4, '#3E6E8E']]], ['Frost risk', [[v.fr / 30.4, 7.5, '#A23B2A']]]])); });
  };
  W.enso = h => {
    const I = { nino: { 'Australia wheat': -2, 'South-East Asia palm (lagged)': -2, 'India monsoon': -1, 'Argentina soybeans': 2, 'Southern Brazil': 1, 'Northern Brazil': -1, 'US Midwest summer': 0 }, nina: { 'Australia wheat': 2, 'South-East Asia palm (lagged)': 1, 'India monsoon': 1, 'Argentina soybeans': -2, 'Southern Brazil': -2, 'Northern Brazil': 1, 'US Midwest summer': -1 } };
    const u = build(h, 'ENSO impact map', [{ k: 'p', l: 'Phase', type: 'sel', v: 'nino', o: [['nino', 'El Niño'], ['nina', 'La Niña']] }, { k: 'oni', l: 'Oceanic Niño Index, °C', min: .5, max: 3, s: .05, v: 2.75 }],
      { ev: true, d: 'The Niño 3.4 anomaly was about +2.75 °C in December 2026 (NOAA): a strong El Niño likely through early 2027. Bars show the usual direction of yield effects, scaled by strength.', fx: 'ONI = 3-month mean of the Niño 3.4 sea-surface temperature anomaly' });
    u.on(v => { const s = Math.min(1.5, v.oni / 1.5), m = I[v.p];
      u.chart(hbars(Object.keys(m).map(k => [k, m[k] * s, m[k] >= 0 ? C().good : C().bad, m[k] > 0 ? 'better yields' : m[k] < 0 ? 'worse yields' : 'little effect']), { L: 230, alt: 'ENSO effects' }));
      u.out([[v.oni >= 1.5 ? 'Strong' : v.oni >= 1 ? 'Moderate' : 'Weak', 'event strength']]); });
  };
  W.hydrous = h => {
    const u = build(h, 'Hydrous ethanol parity', [{ k: 'e', l: 'Hydrous ethanol at the pump, reais a litre', min: 2, max: 7, s: .01, v: 4.2 }, { k: 'g', l: 'Gasoline at the pump, reais a litre', min: 4, max: 9, s: .01, v: 6.3 }],
      { d: 'A litre of hydrous ethanol gives about 70% of the distance of a litre of gasoline, so flex-fuel drivers switch when the price ratio falls below 0.70. Prices are illustrative.', fx: 'P(hydrous) ÷ P(gasoline) ≤ 0.70 → ethanol wins' });
    u.on(v => { const r = v.e / v.g; u.out([[f(r, 3), 'price ratio', r <= .7 ? 'up' : 'down'], [r <= .7 ? 'Ethanol' : 'Gasoline', 'cheaper per kilometre'], [f(.7 * v.g, 2), 'break-even ethanol price, reais']]);
      u.verdict('Higher hydrous demand pulls Brazilian cane and corn ethanol, which competes with sugar for cane and with feed for corn.'); });
  };
  W.voyage = h => {
    const u = build(h, 'Voyage freight a tonne', [{ k: 'tce', l: 'Time-charter equivalent, $ a day', min: 5000, max: 40000, s: 100, v: 14000 }, { k: 'd', l: 'Voyage days (with ballast and port)', min: 10, max: 80, s: 1, v: 48 }, { k: 'bt', l: 'Bunkers burned, tonnes', min: 300, max: 2000, s: 10, v: 1100 }, { k: 'bp', l: 'Bunker price, $ a tonne', min: 300, max: 900, s: 5, v: 560 }, { k: 'pc', l: 'Port and canal costs, $', min: 50000, max: 800000, s: 10000, v: 250000 }, { k: 'q', l: 'Cargo, tonnes', min: 25000, max: 82000, s: 500, v: 66000 }],
      { d: 'Panamax grain voyage from the US Gulf to North China, with a Panama Canal transit. Inputs are illustrative.', fx: '$/t = (TCE × days + bunkers + port costs) ÷ cargo tonnes' });
    u.on(v => { const c = v.tce * v.d + v.bt * v.bp + v.pc, pt = c / v.q;
      u.out([[usd(pt, 2), 'freight a tonne'], [usd(c / 1e6, 2) + 'm', 'voyage cost'], [f(pt / 39.37 * 100, 1) + '¢', 'cents a bushel of corn']]);
      u.chart(hbars([['Hire', v.tce * v.d / v.q, C().navy, usd(v.tce * v.d / v.q, 2)], ['Bunkers', v.bt * v.bp / v.q, C().teal, usd(v.bt * v.bp / v.q, 2)], ['Port and canal', v.pc / v.q, C().gold, usd(v.pc / v.q, 2)]], { alt: 'Freight build' })); });
  };
  W.carry_g = h => {
    const u = build(h, 'Full carry and roll yield', [{ k: 'f', l: 'Nearby futures, cents', min: 300, max: 900, s: .25, v: 445 }, { k: 's', l: 'Storage, cents a bushel a month', min: 2, max: 10, s: .05, v: 5 }, { k: 'r', l: 'Interest rate, %', min: 0, max: 10, s: .05, v: 5.1 }, { k: 'm', l: 'Months between contracts', min: 1, max: 6, s: 1, v: 2 }, { k: 'sp', l: 'Observed spread (far − near), cents', min: -40, max: 40, s: .25, v: 8.75 }],
      { ev: true, d: 'March–May corn was 8.75 cents against full carry of about 13.84 cents (63%) on 14 December 2026. Storage and rate inputs are the desk’s assumptions.', fx: 'FFC = s × m + F × r × days ÷ 360 · roll yield ≈ −spread ÷ F × 12 ÷ m' });
    u.on(v => { const ffc = v.s * v.m + v.f * v.r / 100 * v.m * 30 / 360, pc = v.sp / ffc * 100, ry = -v.sp / v.f * 12 / v.m * 100;
      u.out([[f(ffc, 2) + '¢', 'full carry'], [f(pc, 0) + '%', 'of full carry', pc > 80 ? 'down' : pc < 50 ? 'up' : ''], [sgn(ry, 1) + '%', 'annualised roll yield for a long']]);
      u.verdict(pc >= 80 ? 'Variable storage rate trigger: at 80% or more of full carry, the CBOT storage rate steps up.' : pc <= 50 ? 'At 50% or less, the variable storage rate can step down.' : 'Inside the band: storage rate unchanged.'); });
  };
  W.black76 = h => {
    const u = build(h, 'Black-76 option pricer', [{ k: 'F', l: 'Futures, cents', min: 300, max: 900, s: .25, v: 445 }, { k: 'K', l: 'Strike, cents', min: 300, max: 900, s: 5, v: 460 }, { k: 'v', l: 'Implied volatility, %', min: 8, max: 60, s: .5, v: 18 }, { k: 'd', l: 'Days to expiry', min: 5, max: 365, s: 1, v: 60 }, { k: 'r', l: 'Rate, %', min: 0, max: 8, s: .05, v: 0 }],
      { d: 'Options on grain futures are priced with Black-76. The worked example: a 460 call on 445 March corn, 60 days, 18% volatility.', fx: 'C = e^(−rT)[F N(d₁) − K N(d₂)] · d₁,₂ = (ln(F/K) ± σ²T/2) ÷ σ√T' });
    u.on(v => { const T = v.d / 365, c = B76(v.F, v.K, v.v / 100, T, v.r / 100, 1), p = B76(v.F, v.K, v.v / 100, T, v.r / 100, -1);
      u.out([[f(c.p, 2) + '¢', 'call'], [f(p.p, 2) + '¢', 'put'], [f(c.d, 3), 'call delta'], [f(c.g * 100, 3), 'gamma per 100 cents'], [f(c.v, 2) + '¢', 'vega per vol point'], [f(c.th, 3) + '¢', 'theta a day'], [usd(c.p * 50, 0), 'call per contract']]);
      const pts = []; for (let x = v.F * .7; x <= v.F * 1.3; x += v.F / 60) pts.push([x, Math.max(0, x - v.K) - c.p]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy, l: 'Call profit at expiry' }], vlines: [[v.K, 'strike']], xl: 'futures at expiry, cents', yf: x => f(x, 0) + '¢', alt: 'Call payoff' })); });
  };
  W.sdnc = h => {
    const u = build(h, 'Short-dated against standard options', [{ k: 'F', l: 'December corn, cents', min: 300, max: 900, s: .25, v: 475.25 }, { k: 'v', l: 'Implied volatility, %', min: 8, max: 60, s: .5, v: 20 }, { k: 'd1', l: 'Short-dated new-crop option, days', min: 3, max: 60, s: 1, v: 21 }, { k: 'd2', l: 'Standard December option, days', min: 60, max: 360, s: 1, v: 330 }],
      { d: 'Short-dated new-crop options settle into the December future but expire early, so they isolate one window (for example the June Acreage report) at a fraction of the premium. Illustrative.', fx: 'ATM ≈ 0.4 × F × σ × √T · C₁ ÷ C₂ = √(T₁ ÷ T₂)' });
    u.on(v => { const a = .4 * v.F * v.v / 100 * Math.sqrt(v.d1 / 365), b = .4 * v.F * v.v / 100 * Math.sqrt(v.d2 / 365);
      u.out([[f(a, 2) + '¢', 'short-dated at the money'], [f(b, 2) + '¢', 'standard at the money'], [f(a / b * 100, 0) + '%', 'cost ratio']]); });
  };
  W.accumulator = h => {
    const u = build(h, 'Accumulator path simulator', [{ k: 'S', l: 'Corn now, cents', min: 300, max: 800, s: .25, v: 445 }, { k: 'A', l: 'Accumulation price, cents', min: 300, max: 900, s: 1, v: 480 }, { k: 'KO', l: 'Knock-out (price below which it ends), cents', min: 250, max: 600, s: 1, v: 410 }, { k: 'v', l: 'Volatility, %', min: 8, max: 50, s: .5, v: 18 }, { k: 'seed', l: 'Scenario', min: 1, max: 20, s: 1, v: 3 }],
      { d: 'A farmer sells 1,000 bushels a day at the accumulation price while corn is below it, 2,000 a day when corn is above it, and nothing after a knock-out. Selling double into a rally is the hidden cost. Simulated paths, illustrative.', fx: 'sold(t) = q if S ≤ A; 2q if S > A; 0 after S ≤ KO' });
    u.on(v => { const r = rng(v.seed * 7919), path = [[0, v.S]]; let s = v.S, q = 0, ko = false, val = 0;
      for (let t = 1; t <= 120; t++) { s *= Math.exp(v.v / 100 / Math.sqrt(252) * gauss(r)); path.push([t, s]); if (!ko && s <= v.KO) ko = true; if (!ko) { const n = s > v.A ? 2000 : 1000; q += n; val += n * (v.A - s); } }
      u.out([[f(q, 0), 'bushels sold'], [ko ? 'Yes' : 'No', 'knocked out'], [usd(val / 100, 0), 'value against selling at market', val >= 0 ? 'up' : 'down'], [f(s, 0) + '¢', 'final price']]);
      u.chart(plot({ h: 200, series: [{ pts: path, c: C().navy }], hlines: [[v.A, 'accumulation'], [v.KO, 'knock-out', C().bad]], xl: 'trading days', yf: x => f(x, 0) + '¢', alt: 'Price path' })); });
  };
  W.cot = h => {
    const u = build(h, 'Positioning extreme gauge', [{ k: 'n', l: 'Managed-money net, contracts', type: 'num', v: -85425 }, { k: 'lo', l: 'Three-year low', type: 'num', v: -350000 }, { k: 'hi', l: 'Three-year high', type: 'num', v: 400000 }, { k: 'oi', l: 'Open interest', type: 'num', v: 1550000 }],
      { ev: true, d: 'Managed money was net short 85,425 CBOT corn contracts on 1 December 2026 (CFTC Commitments of Traders). The range and open interest are illustrative.', fx: 'percentile = (net − low) ÷ (high − low) · share = net ÷ open interest' });
    u.on(v => { const p = (v.n - v.lo) / ((v.hi - v.lo) || 1) * 100;
      u.out([[f(p, 0) + '%', 'position in its range'], [sgn(v.n / (v.oi || 1) * 100, 1) + '%', 'of open interest']]);
      u.chart(hbars([['Net position', v.n, v.n < 0 ? C().bad : C().good, f(v.n)]], { alt: 'Net position' }));
      u.verdict(p < 15 ? 'Extreme short: a bullish surprise can force short covering.' : p > 85 ? 'Extreme long: vulnerable to a bearish surprise.' : 'Not extreme.'); });
  };
  W.fnd = h => {
    const u = build(h, 'Delivery and certificate carrying cost', [{ k: 'r', l: 'Storage rate, cents a bushel a day', min: .1, max: .5, s: .005, v: .165 }, { k: 'd', l: 'Days held', min: 1, max: 120, s: 1, v: 30 }, { k: 'n', l: 'Certificates (5,000 bushels each)', type: 'num', v: 20 }, { k: 'sp', l: 'Next spread paid (far − near), cents', min: -20, max: 30, s: .25, v: 8.75 }],
      { d: 'A long who stops a shipping certificate owns grain in store and pays daily storage. First notice day is the business day before the delivery month; longs who do not want grain exit before it. The storage rate is illustrative.', fx: 'cost = rate × days × 5,000 × N · convergence: F(T) = cash at delivery points' });
    u.on(v => { const c = v.r * v.d, tot = c * 5000 * v.n / 100;
      u.out([[f(c, 2) + '¢', 'storage a bushel'], [usd(tot, 0), 'storage on the position'], [ct(v.sp - c), 'spread earned less storage', v.sp - c > 0 ? 'up' : 'down']]); });
  };
  W.synthetic = h => {
    const u = build(h, 'Synthetic futures from options', [{ k: 'K', l: 'Strike, cents', min: 300, max: 900, s: 5, v: 450 }, { k: 'c', l: 'Call, cents', min: 0, max: 100, s: .125, v: 14.5 }, { k: 'p', l: 'Put, cents', min: 0, max: 100, s: .125, v: 19.25 }, { k: 'F', l: 'Futures (if trading), cents', min: 300, max: 900, s: .25, v: 445 }, { k: 'd', l: 'Days to expiry', min: 1, max: 200, s: 1, v: 60 }, { k: 'r', l: 'Rate, %', min: 0, max: 8, s: .05, v: 4 }],
      { d: 'When futures lock limit, options keep trading. A long call and short put at the same strike replicate a long future, so options reveal the price the market would trade. Illustrative.', fx: 'F(syn) = K + e^(rT) (C − P)' });
    u.on(v => { const fs = v.K + Math.exp(v.r / 100 * v.d / 365) * (v.c - v.p);
      u.out([[f(fs, 2) + '¢', 'synthetic futures price'], [ct(fs - v.F), 'synthetic minus quoted futures', Math.abs(fs - v.F) > 1 ? 'up' : '']]);
      u.verdict(Math.abs(fs - v.F) > 5 ? 'Large gap: futures are probably locked at the limit, and the synthetic shows where they would trade.' : 'Parity holds.'); });
  };
  W.ndvi = h => {
    const u = build(h, 'Vegetation index and the season curve', [{ k: 'nir', l: 'Near-infrared reflectance', min: .1, max: .7, s: .01, v: .48 }, { k: 'red', l: 'Red reflectance', min: .02, max: .3, s: .01, v: .06 }, { k: 'wk', l: 'Week of season', min: 1, max: 24, s: 1, v: 12 }],
      { d: 'Healthy leaves reflect near-infrared strongly and absorb red. NDVI near 0.8 at the July peak marks a strong canopy; a low peak or early decline signals stress. The season curve is illustrative.', fx: 'NDVI = (NIR − Red) ÷ (NIR + Red)' });
    u.on(v => { const n = (v.nir - v.red) / (v.nir + v.red), curve = Array.from({ length: 24 }, (_, i) => [i + 1, .2 + .62 * Math.exp(-Math.pow((i + 1 - 12) / 5, 2))]);
      u.out([[f(n, 3), 'NDVI'], [f(curve[v.wk - 1][1], 2), 'normal for this week'], [sgn(n - curve[v.wk - 1][1], 2), 'anomaly', n >= curve[v.wk - 1][1] ? 'up' : 'down']]);
      u.chart(plot({ h: 180, series: [{ pts: curve, c: C().navy, l: 'Normal season' }], dots: [[v.wk, n, C().gold, 5, 'observed']], legend: 1, xl: 'week', yr: [0, 1], yf: x => f(x, 1), alt: 'NDVI season' })); });
  };
  W.yieldmodel = h => {
    const u = build(h, 'Trend-plus-weather yield model', [{ k: 'yr', l: 'Year', min: 2010, max: 2030, s: 1, v: 2026 }, { k: 'hd', l: 'July heat degree days above normal', min: -20, max: 60, s: 1, v: 0 }, { k: 'rn', l: 'July rainfall, % of normal', min: 30, max: 160, s: 1, v: 100 }, { k: 'nd', l: 'August NDVI anomaly', min: -.15, max: .1, s: .005, v: 0 }],
      { d: 'Yield = trend + heat penalty + rain effect + canopy signal. Coefficients are illustrative, in the style of published models; a real model is fitted and tested out of sample.', fx: 'Y = β₀ + β₁t + β₂ GDD(heat) + β₃ rain(Jul) + β₄ NDVI(Aug) + ε' });
    u.on(v => { const tr = 152 + 1.9 * (v.yr - 2010), y = tr - .45 * v.hd + .12 * (v.rn - 100) - (v.rn < 70 ? .3 * (70 - v.rn) : 0) + 90 * v.nd;
      u.out([[f(tr, 1), 'trend yield, bushels an acre'], [f(y, 1), 'model yield', y >= tr ? 'up' : 'down'], [f((y - tr) * 87, 0), 'production change, million bushels on 87 million acres']]); });
  };
  W.zscore = h => {
    const u = build(h, 'Relative-value z-score lab', [{ k: 'x', l: 'Spread today', type: 'num', v: 0.42 }, { k: 'mu', l: 'Rolling mean', type: 'num', v: 0.30 }, { k: 'sd', l: 'Rolling standard deviation', type: 'num', v: 0.05 }, { k: 'n', l: 'Years in the seasonal sample', min: 5, max: 30, s: 1, v: 15 }, { k: 'ret', l: 'Average seasonal return, %', min: -10, max: 10, s: .1, v: 2.4 }, { k: 'sdr', l: 'Standard deviation of seasonal return, %', min: .5, max: 20, s: .1, v: 4.5 }],
      { d: 'Enter at |z| above 2 and exit near zero; trade a seasonal pattern only if its t-statistic is above about 2. The example is the oil share of the crush. Illustrative.', fx: 'z = (x − μ) ÷ σ · t = r̄ ÷ (s ÷ √N)' });
    u.on(v => { const z = (v.x - v.mu) / (v.sd || 1e-9), t = v.ret / (v.sdr / Math.sqrt(v.n));
      u.out([[sgn(z, 2), 'z-score', Math.abs(z) > 2 ? 'up' : ''], [z > 2 ? 'Sell the spread' : z < -2 ? 'Buy the spread' : 'No trade', 'signal'], [f(t, 2), 'seasonal t-statistic', Math.abs(t) > 2 ? 'up' : 'down']]); });
  };
  W.banmult = h => {
    const u = build(h, 'Export restriction multiplier', [{ k: 's', l: 'Share of world trade restricted, %', min: 0, max: 40, s: .5, v: 10 }, { k: 'e', l: 'Residual demand elasticity', min: .1, max: 1.5, s: .05, v: .4 }, { k: 'p', l: 'World price before, $ a tonne', min: 150, max: 500, s: 1, v: 230 }],
      { d: 'A ban removes supply from the world market; with inelastic residual demand, the world price must rise until buyers cut use. Other exporters then copy the ban, which multiplies the effect, as in 2007–08 and 2010. Illustrative.', fx: 'ΔP ÷ P ≈ s ÷ ε(residual)' });
    u.on(v => { const d = v.s / 100 / v.e; u.out([[sgn(d * 100, 1) + '%', 'world price change'], [usd(v.p * (1 + d), 0), 'new world price']]); });
  };
  W.var_g = h => {
    const u = build(h, 'Value at risk and margin stress', [{ k: 'v', l: 'Position value, $ million', min: 1, max: 500, s: 1, v: 50 }, { k: 's', l: 'Annual volatility, %', min: 8, max: 60, s: .5, v: 16 }, { k: 'cl', l: 'Confidence', type: 'sel', v: '2.326', o: [['1.645', '95%'], ['2.326', '99%']] }, { k: 'hd', l: 'Holding period, days', min: 1, max: 10, s: 1, v: 1 }, { k: 'lim', l: 'Limit moves in a row (corn limit about 30 cents)', min: 1, max: 5, s: 1, v: 3 }],
      { ev: true, d: 'Corn implied volatility (CVOL) was about 16% in mid-December 2026 (CME). Parametric value at risk understates limit-move risk, so stress tests add consecutive limit days.', fx: 'VaR = z × V × σ × √(h ÷ 252)' });
    u.on(v => { const z = +v.cl, varv = z * v.v * v.s / 100 * Math.sqrt(v.hd / 252), st = v.v * v.lim * 30 / 445;
      u.out([[usd(varv, 2) + 'm', 'value at risk'], [usd(st, 2) + 'm', `stress loss: ${v.lim} limit days`], [f(st / varv, 1) + '×', 'stress over value at risk']]); });
  };
  W.threshold = h => {
    const u = build(h, 'Exchange margin against a swap threshold', [{ k: 'mv', l: 'Corn rally, cents', min: 0, max: 300, s: 5, v: 120 }, { k: 'q', l: 'Hedged, million bushels', min: 1, max: 50, s: 1, v: 10 }, { k: 'th', l: 'Unsecured threshold, $ million', min: 0, max: 40, s: 1, v: 15 }, { k: 'mta', l: 'Minimum transfer, $ million', min: 0, max: 2, s: .1, v: .5 }],
      { ev: true, d: 'Dossier G1: a co-operative short 10 million bushels. On an exchange it pays variation margin in cash for every cent; under a swap with a $15m threshold it posts only above the threshold.', fx: 'call = max(0, MtM − threshold) − collateral held, if ≥ MTA' });
    u.on(v => { const mtm = v.mv / 100 * v.q, call = Math.max(0, mtm - v.th), c2 = call >= v.mta ? call : 0;
      u.out([[usd(mtm, 1) + 'm', 'exchange variation margin'], [usd(c2, 1) + 'm', 'swap collateral call'], [usd(mtm - c2, 1) + 'm', 'funding saved (credit taken by the bank)', 'up']]);
      const pts = []; for (let m = 0; m <= 300; m += 10) pts.push([m, m / 100 * v.q]);
      u.chart(plot({ h: 180, series: [{ pts, c: C().bad, l: 'Exchange margin' }, { pts: pts.map(p => [p[0], Math.max(0, p[1] - v.th)]), c: C().navy, l: 'Swap call' }], legend: 1, xl: 'rally, cents', yf: x => '$' + f(x, 0) + 'm', alt: 'Margin comparison' })); });
  };
  W.prepay = h => {
    const u = build(h, 'Pre-export finance coverage', [{ k: 't', l: 'Tonnes assigned a year', min: 50000, max: 1000000, s: 10000, v: 400000 }, { k: 'p', l: 'FOB soybean price, $ a tonne', min: 250, max: 650, s: 1, v: 420 }, { k: 'pr', l: 'Principal due this year, $ million', min: 10, max: 200, s: 1, v: 100 }, { k: 'r', l: 'Interest rate, %', min: 2, max: 12, s: .1, v: 6.5 }, { k: 'o', l: 'Outstanding, $ million', min: 50, max: 600, s: 5, v: 250 }],
      { d: 'Dossier G3 style: export receivables from assigned tonnes repay the loan through an offshore collection account. Lenders want cover of 1.3 to 1.5 times. Illustrative.', fx: 'DSCR = tonnes assigned × P(FOB) ÷ (principal + interest)' });
    u.on(v => { const cf = v.t * v.p / 1e6, ds = v.pr + v.o * v.r / 100, d = cf / ds;
      u.out([[usd(cf, 1) + 'm', 'assigned receivables'], [usd(ds, 1) + 'm', 'debt service'], [f(d, 2) + '×', 'cover', d >= 1.3 ? 'up' : 'down'], [usd(ds * 1.3 / (v.t / 1e6), 0), 'price at which cover is 1.3×']]); });
  };
  W.asian = h => {
    const u = build(h, 'Asian option programme', [{ k: 'F', l: 'Futures, cents', min: 300, max: 900, s: .25, v: 556.5 }, { k: 'K', l: 'Cap strike, cents', min: 300, max: 1000, s: 5, v: 600 }, { k: 'v', l: 'Volatility, %', min: 8, max: 60, s: .5, v: 24 }, { k: 'T', l: 'Averaging period, months', min: 1, max: 24, s: 1, v: 12 }, { k: 'q', l: 'Tonnes', min: 50000, max: 3000000, s: 50000, v: 500000 }],
      { d: 'State buyers and food companies cap the average price over a year. Averaging cuts effective volatility to about σ ÷ √3, so a monthly Asian cap costs much less than a vanilla. Illustrative.', fx: 'σ(A) ≈ σ ÷ √3 · premium = Black-76 with σ(A)' });
    u.on(v => { const T = v.T / 12, a = B76(v.F, v.K, v.v / 100 / Math.sqrt(3), T, 0, 1).p, b = B76(v.F, v.K, v.v / 100, T, 0, 1).p, tot = a / 100 * v.q * 36.7437;
      u.out([[f(a, 2) + '¢', 'Asian call a bushel'], [f(b, 2) + '¢', 'vanilla call a bushel'], [f(a / b * 100, 0) + '%', 'cost ratio'], [usd(tot / 1e6, 2) + 'm', 'programme premium']]); });
  };
  W.haircut = h => {
    const u = build(h, 'Repo haircut and margin', [{ k: 'q', l: 'Tonnes in store', min: 10000, max: 500000, s: 5000, v: 120000 }, { k: 'p', l: 'Price, $ a tonne', min: 150, max: 600, s: 1, v: 175 }, { k: 'h', l: 'Haircut, %', min: 5, max: 40, s: 1, v: 15 }, { k: 'hm', l: 'Margin call trigger: minimum haircut, %', min: 0, max: 30, s: 1, v: 8 }, { k: 'dp', l: 'Price fall, %', min: 0, max: 40, s: 1, v: 10 }],
      { d: 'Dossier G6 style: a bank buys warehouse receipts and sells them back forward. The haircut protects the bank against price falls and fraud; a call comes when cover drops below the minimum. Illustrative.', fx: 'advance = Q × P × (1 − h) · call if Q × P(t) < advance ÷ (1 − h(min))' });
    u.on(v => { const adv = v.q * v.p * (1 - v.h / 100), pt = v.p * (1 - v.dp / 100), val = v.q * pt, trig = adv / (1 - v.hm / 100), call = Math.max(0, trig - val);
      u.out([[usd(adv / 1e6, 2) + 'm', 'advance'], [usd(val / 1e6, 2) + 'm', 'collateral after the fall'], [usd(call / 1e6, 2) + 'm', 'margin call', call > 0 ? 'down' : 'up'], [f((1 - trig / (v.q * v.p)) * 100, 1) + '%', 'price fall that triggers a call']]); });
  };
  W.indexret = h => {
    const u = build(h, 'Index return decomposition', [{ k: 's', l: 'Spot return, %', min: -40, max: 60, s: .5, v: 0 }, { k: 'r', l: 'Roll return, %', min: -30, max: 30, s: .5, v: -18 }, { k: 'c', l: 'Collateral (Treasury bill) return, %', min: 0, max: 8, s: .1, v: 4.4 }],
      { d: 'A long-only grains index earns spot plus roll plus collateral. Corn in carry costs a long about 18% a year from roll; an inverted market pays it. From the primer’s QIS worked example.', fx: 'R(total) = R(spot) + R(roll) + R(collateral)' });
    u.on(v => { const t = v.s + v.r + v.c; u.out([[sgn(v.s + v.r, 1) + '%', 'excess return'], [sgn(t, 1) + '%', 'total return', t >= 0 ? 'up' : 'down']]);
      u.chart(hbars([['Spot', v.s, C().navy, sgn(v.s, 1) + '%'], ['Roll', v.r, v.r >= 0 ? C().good : C().bad, sgn(v.r, 1) + '%'], ['Collateral', v.c, C().teal, sgn(v.c, 1) + '%'], ['Total', t, C().gold, sgn(t, 1) + '%']], { alt: 'Return decomposition' })); });
  };
  W.acctree = h => {
    const Q = [['Is the contract for the entity’s own purchase, sale or usage needs, and settled physically?', 'Own-use exemption: not a derivative. Accrual accounting: inventory at cost or lower of cost and net realisable value (IAS 2, ASC 330); revenue under IFRS 15 or ASC 606.', 1],
      ['Is the entity a commodity broker-trader holding inventory to profit from price changes?', 'Inventory at fair value less costs to sell (IAS 2 exemption); forward contracts at fair value through profit or loss.', 2],
      ['Is the derivative designated as a hedge with documentation at inception (risk, item, method)?', 'No hedge accounting: the derivative is at fair value through profit or loss, and earnings are volatile (IFRS 9, ASC 815).', 3],
      ['Is the hedged item a forecast purchase or sale (a cash-flow risk)?', 'Fair-value hedge: derivative and the hedged item’s risk component both at fair value through profit or loss, offsetting.', 4],
      ['Is there an economic relationship and is credit risk not dominant (IFRS 9), or is the hedge highly effective, 80% to 125% (ASC 815)?', 'Hedge accounting fails or must be discontinued; gains and losses to profit or loss.', 5]];
    h.innerHTML = `<h3><span>Accounting decision tree</span><span class="tag ev">From the primer</span></h3><p class="small muted">Answer each question for a grains contract and see where it lands. IFRS 9 and ASC 815 for the hedge, IAS 2 and IFRS 15 for inventory and revenue.</p><p class="fxline">effective if 80% ≤ |ΔV hedge| ÷ |ΔV item| ≤ 125% · OCI = min(|Σ ΔV hedge|, |Σ ΔV item|)</p><div data-q></div>`;
    let i = 0; const go = () => { const box = h.querySelector('[data-q]');
      if (i >= Q.length) { box.innerHTML = `<div class="verdict">Cash-flow hedge: the effective part of the derivative goes to other comprehensive income and is recycled when the grain is bought or sold; any ineffectiveness goes to profit or loss.</div><div class="filmrow"><button class="btn" data-r>Start again</button></div>`; return; }
      box.innerHTML = `<p><b>${i + 1}. ${esc(Q[i][0])}</b></p><div class="filmrow"><button class="btn pri" data-y>Yes</button><button class="btn" data-n>No</button></div>`; };
    h.addEventListener('click', e => { const b = h.querySelector('[data-q]');
      if (e.target.closest('[data-r]')) { i = 0; return go(); }
      if (e.target.closest('[data-y]')) { if (i === 0 || i === 1) { b.innerHTML = `<div class="verdict">${esc(Q[i][1])}</div><div class="filmrow"><button class="btn" data-r>Start again</button></div>`; return; } i++; return go(); }
      if (e.target.closest('[data-n]')) { if (i >= 2) { b.innerHTML = `<div class="verdict">${esc(Q[i][1])}</div><div class="filmrow"><button class="btn" data-r>Start again</button></div>`; return; } i++; return go(); } });
    go();
  };
  W.frtb_g = h => {
    const u = build(h, 'FRTB grains bucket capital', [{ k: 'c', l: 'Corn sensitivity to a 1% move, $ thousand', min: -1000, max: 1000, s: 10, v: 400 }, { k: 's', l: 'Soybeans, $ thousand', min: -1000, max: 1000, s: 10, v: -250 }, { k: 'w', l: 'Wheat, $ thousand', min: -1000, max: 1000, s: 10, v: 150 }, { k: 'rw', l: 'Risk weight, %', min: 10, max: 80, s: 1, v: 35 }, { k: 'rho', l: 'Correlation within the bucket', min: 0, max: 1, s: .01, v: .55 }],
      { d: 'Under the FRTB standardised approach, net delta sensitivities are multiplied by the bucket risk weight and aggregated with a within-bucket correlation. Inputs are illustrative; the worked example in the primer uses 35%.', fx: 'K(b) = √max(0, Σ WS² + Σ Σ ρ WS(k) WS(l)) · WS = RW × s' });
    u.on(v => { const ws = [v.c, v.s, v.w].map(x => x * v.rw / 100 * 100); let a = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a += (i === j ? 1 : v.rho) * ws[i] * ws[j];
      const k = Math.sqrt(Math.max(0, a)), gross = ws.reduce((x, y) => x + Math.abs(y), 0);
      u.out([[usd(k / 1000, 2) + 'm', 'bucket capital'], [usd(gross / 1000, 2) + 'm', 'gross without offsets'], [f((1 - k / gross) * 100, 0) + '%', 'diversification benefit']]); });
  };
  W.greeks = h => {
    const u = build(h, 'Option Greeks explorer', [{ k: 'K', l: 'Strike, cents', min: 300, max: 900, s: 5, v: 450 }, { k: 'v', l: 'Volatility, %', min: 8, max: 60, s: .5, v: 18 }, { k: 'd', l: 'Days to expiry', min: 2, max: 365, s: 1, v: 45 }, { k: 'g', l: 'Show', type: 'sel', v: 'd', o: [['d', 'Delta'], ['g', 'Gamma'], ['v', 'Vega'], ['th', 'Theta']] }],
      { d: 'How a call’s risk changes with the futures price. Gamma and theta peak at the strike just before expiry, when weather news hits hardest. Illustrative.', fx: 'Δ = e^(−rT) N(d₁) · Γ = n(d₁) ÷ (F σ √T) · vega = F n(d₁) √T' });
    u.on(v => { const pts = []; for (let F = v.K * .7; F <= v.K * 1.3; F += v.K / 80) { const g = B76(F, v.K, v.v / 100, v.d / 365, 0, 1); pts.push([F, v.g === 'g' ? g.g * 100 : g[v.g]]); }
      const at = B76(v.K, v.K, v.v / 100, v.d / 365, 0, 1);
      u.out([[f(at.d, 3), 'delta at the money'], [f(at.g * 100, 3), 'gamma per 100 cents'], [f(at.v, 2) + '¢', 'vega'], [f(at.th, 3) + '¢', 'theta a day']]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().navy }], vlines: [[v.K, 'strike']], xl: 'futures, cents', alt: 'Greek profile' })); });
  };
  W.dealmap = h => {
    const R = { us: ['United States', 'Co-operative and elevator swaps (G1), accumulators (G7), ethanol margin hedges (G4), inventory repo'], br: ['Brazil', 'Pre-export finance and CPR prepays (G3), soybean and corn export hedges, BRL hedges'], ar: ['Argentina', 'Export prepayments, crusher margin hedges, retenciones and peso risk'], eu: ['European Union', 'Euronext milling wheat hedges for millers (G8), rapeseed crush, food-company collars'], bs: ['Black Sea', 'Wheat and sunflower oil trade finance with war-risk cover, Euronext and CBOT proxy hedges'], na: ['North Africa and Middle East', 'State-buyer price programmes with Asian options (G5), tender finance'], cn: ['China', 'Soybean import hedges on CBOT, Dalian and Zhengzhou spreads, state buyer flows'], sea: ['South-East Asia', 'Palm oil plantation hedges on Bursa (G9), biodiesel blending links'], au: ['Australia', 'Wheat pools and ASX or CBOT hedges, Australian dollar risk'], idx: ['Global investors', 'Index and QIS swaps and notes (G10), roll and carry strategies'] };
    h.innerHTML = `<h3><span>Regional deal map</span><span class="tag ev">From the primer</span></h3><p class="small muted">Pick a region to see the grain transactions banks run there and the dossier that shows each one in full.</p><p class="fxline">P(local) = P($) × FX(local per $)</p><div class="pill-row">${Object.keys(R).map((k, i) => `<button class="btn sm ${i ? '' : 'pri'}" data-r="${k}">${esc(R[k][0])}</button>`).join('')}</div><div class="verdict" data-o style="margin-top:.6rem"></div>`;
    const sh = k => { h.querySelector('[data-o]').innerHTML = `<b>${esc(R[k][0])}.</b> ${esc(R[k][1])}.`; h.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('pri', b.dataset.r === k)); };
    h.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) sh(b.dataset.r); }); sh('us');
  };
  W.impact = h => {
    const u = build(h, 'Market impact estimator', [{ k: 'q', l: 'Order, contracts', type: 'num', v: 2000 }, { k: 'adv', l: 'Average daily volume, contracts', type: 'num', v: 250000 }, { k: 'sd', l: 'Daily volatility, %', min: .3, max: 4, s: .05, v: 1 }, { k: 'px', l: 'Price, cents', min: 300, max: 900, s: .25, v: 445 }],
      { d: 'The square-root law: impact grows with the square root of the order as a share of daily volume. Corn trades a few hundred thousand contracts a day; volume here is illustrative.', fx: 'impact ≈ Y × σ(daily) × √(Q ÷ V), Y ≈ 1' });
    u.on(v => { const imp = v.sd / 100 * Math.sqrt(v.q / (v.adv || 1)), c = imp * v.px;
      u.out([[f(imp * 1e4, 1), 'basis points'], [f(c, 2) + '¢', 'cents a bushel'], [usd(c / 100 * 5000 * v.q, 0), 'cost on the order'], [f(v.q / (v.adv || 1) * 100, 2) + '%', 'of daily volume']]); });
  };
  W.premia = h => {
    const P = [['Carry', 4, 9], ['Trend', 3, 11], ['Value', 2, 10], ['Seasonality', 2.5, 7], ['Short volatility', 3, 8], ['Curve (spread)', 2, 6]];
    const u = build(h, 'Six premia portfolio', P.map((p, i) => ({ k: 'w' + i, l: p[0] + ' weight, %', min: 0, max: 50, s: 1, v: [25, 20, 15, 15, 10, 15][i] })).concat([{ k: 'rho', l: 'Average correlation', min: -.2, max: .8, s: .05, v: .15 }]),
      { d: 'Six rule-based premia in grains. Expected returns and volatilities are illustrative assumptions, not forecasts; the point is that low correlation lifts the portfolio Sharpe ratio.', fx: 'Sharpe = (r̄ − r(f)) ÷ σ × √12 · σ(p)² = Σ Σ wᵢ wⱼ ρ σᵢ σⱼ' });
    u.on(v => { const w = P.map((_, i) => v['w' + i] / 100); const tw = w.reduce((a, b) => a + b, 0) || 1; const ws = w.map(x => x / tw);
      const r = ws.reduce((a, x, i) => a + x * P[i][1], 0); let var_ = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) var_ += ws[i] * ws[j] * (i === j ? 1 : v.rho) * P[i][2] * P[j][2];
      const sd = Math.sqrt(var_); u.out([[f(r, 2) + '%', 'expected excess return'], [f(sd, 2) + '%', 'volatility'], [f(r / sd, 2), 'Sharpe ratio']]);
      u.chart(hbars(P.map((p, i) => [p[0], ws[i] * 100, C().navy, f(ws[i] * 100, 0) + '%']), { alt: 'Weights' })); });
  };

  /* crisis stress lab: one per crisis module; the default shock is the sourced move where the primer has one */
  W.crisis = (h, p) => {
    const ev = !!p.ev;
    const u = build(h, p.t || 'Crisis stress lab', [{ k: 'sh', l: 'Price shock, %', min: -60, max: 150, s: 1, v: p.sh || 30 }, { k: 'q', l: 'Net position, million bushels (negative = short)', min: -50, max: 50, s: 1, v: p.q == null ? -10 : p.q }, { k: 'px', l: 'Starting price, cents a bushel', min: 150, max: 1800, s: 1, v: p.px || 445 }, { k: 'liq', l: 'Committed funding line, $ million', min: 0, max: 200, s: 1, v: 40 }, { k: 'd', l: 'Days over which the move happens', min: 1, max: 60, s: 1, v: p.d || 20 }],
      { ev, d: (p.d0 || 'Stress a hedged or speculative grain book through a crisis-sized move and ask whether the funding survives the margin calls.') + (ev ? '' : ' Illustrative shock size.'), fx: 'P&L = q × P₀ × shock · margin call per day ≈ |P&L| ÷ days · survival if Σ calls ≤ funding line' });
    u.on(v => { const pl = v.q * 1e6 * v.px / 100 * v.sh / 100 / 1e6, per = Math.abs(pl) / v.d, ok = pl >= 0 || -pl <= v.liq, dd = pl < 0 && per > 0 ? v.liq / per : Infinity;
      u.out([[usd(pl, 1) + 'm', 'mark-to-market on the book', pl >= 0 ? 'up' : 'down'], [usd(per, 2) + 'm', 'average variation margin a day'], [isFinite(dd) ? f(Math.min(dd, 999), 1) + ' days' : 'not needed', 'days of margin the funding line covers'], [ok ? 'Survives' : 'Breaches', 'funding test', ok ? 'up' : 'down']]);
      const pts = []; for (let k = 0; k <= v.d; k++) pts.push([k, v.q * v.px / 100 * v.sh / 100 * k / v.d]);
      u.chart(plot({ h: 170, series: [{ pts, c: C().navy, l: 'Cumulative P&L, $m' }, { pts: [[0, -v.liq], [v.d, -v.liq]], c: C().bad, l: 'Funding line' }], legend: 1, xl: 'day', yf: x => '$' + f(x, 0) + 'm', alt: 'Cumulative stress loss against the funding line' }));
      u.verdict(ok ? 'The book survives on its committed lines. The playbook still asks whether the client can pay, and whether basis and spreads moved with the flat price.' : 'The margin calls exceed the committed line: cut size, buy options instead of futures, or move to an OTC hedge with a credit threshold (dossier G1).'); });
  };
  /* documentation and compliance map: pick a deal, see which documents, regimes and checks apply */
  W.docs = (h, p) => {
    const DEALS = {
      swap: ['OTC corn swap with a co-operative', ['ISDA Master Agreement and Schedule', 'Commodity Definitions (2005 ISDA)', 'Credit Support Annex with threshold and minimum transfer', 'Confirmation: price source, market disruption, limit-day fallbacks'], ['CFTC swap reporting and position limits', 'EMIR reporting if a European entity', 'Know your customer and suitability'], 'Credit threshold sized to the client; disruption fallback for limit days.'],
      fob: ['FOB wheat sale, Black Sea to Egypt', ['GAFTA contract form (for example GAFTA 49 or 100)', 'Charter party (voyage) and bills of lading', 'Letter of credit and inspection certificates'], ['Sanctions screening of vessel, owner, port and bank', 'War-risk insurance and Joint War Committee listed areas', 'Origin certificates'], 'GAFTA arbitration in London; demurrage and war-risk clauses decide who carries the delay.'],
      palm: ['CIF palm oil to Rotterdam', ['FOSFA contract form', 'Charter party and tank cleanliness certificates', 'Sustainability certificates (for example RSPO)'], ['EU Deforestation Regulation due diligence statement', 'Geolocation of plantations and cut-off date 31 Dec 2020', 'Sanctions and anti-money-laundering checks'], 'No deforestation-free proof, no EU market: traceability is a condition of sale.'],
      us: ['US domestic corn purchase from an elevator', ['NGFA Grain Trade Rules', 'Warehouse receipts or shipping certificates', 'Grade and weight certificates'], ['CFTC large-trader reporting', 'Bona fide hedge exemption records', 'State warehouse licensing'], 'NGFA arbitration settles US domestic grain disputes.'],
      ppf: ['Pre-export finance to a Brazilian crusher', ['Facility agreement', 'Offtake contracts and assignment of receivables', 'Offshore collection account and security'], ['Sanctions and anti-money-laundering on borrower and buyers', 'Soy Moratorium and deforestation checks on supply', 'Export credit and country risk limits'], 'Lenders lend against the export flow, so the offtake and traceability files are the collateral.']
    };
    h.innerHTML = `<h3><span>${esc(p.t || 'Documentation and compliance map')}</span><span class="tag ev">From the primer</span></h3><p class="small muted">Pick a deal to see the documents that govern it and the compliance checks that must clear before it trades.</p><p class="fxline">deal → contract form → transport and payment documents → regulatory and sanctions checks → dispute forum</p><div class="pill-row">${Object.keys(DEALS).map((k, i) => `<button class="btn sm ${k === (p.k || 'swap') ? 'pri' : ''}" data-d="${k}">${esc(DEALS[k][0])}</button>`).join('')}</div><div data-o style="margin-top:.6rem"></div>`;
    const show = k => { const d = DEALS[k]; h.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('pri', b.dataset.d === k));
      h.querySelector('[data-o]').innerHTML = `<div class="flow"><div class="st hi"><b>Deal</b>${esc(d[0])}</div><span class="ar" aria-hidden="true">→</span><div class="st"><b>Documents</b>${d[1].map(esc).join('<br>')}</div><span class="ar" aria-hidden="true">→</span><div class="st"><b>Checks</b>${d[2].map(esc).join('<br>')}</div></div><div class="verdict" style="margin-top:.5rem">${esc(d[3])}</div>`; };
    h.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) show(b.dataset.d); }); show(p.k || 'swap');
  };

  /* ===== Part 0 generic lab: same expressions as the primer and deck; shows every computation line ===== */
  /* typeset one working line as HTML maths: stacked fractions for a ÷ b, italic single-letter symbols, superscripts */
  const mathH = line => line.split(/;\s+/).map(seg => {
    const T = seg.match(/\$?\d[\d,]*(?:\.\d+)?%?|[A-Za-zÀ-ÖØ-öø-ɏ][A-Za-zÀ-ÖØ-öø-ɏ\u0304'’\- ]*[A-Za-zÀ-ÖØ-öø-ɏ\u0304]|[A-Za-zȳŷ]\u0304?|\s+|./g) || [];
    let o = [];
    for (const t0 of T) {
      const t = t0.trim(); if (!t) continue;
      if (t === '²' || t === '³') { if (o.length) o[o.length - 1] += '<sup>' + (t === '²' ? 2 : 3) + '</sup>'; continue; }
      if (t === ',' && o.length) { o[o.length - 1] += ','; continue; }
      if (/^[A-Za-z]$/.test(t)) o.push('<i>' + t + '</i>');
      else if (t === '÷') o.push('÷');
      else o.push(esc(t));
    }
    const OP = new Set(['÷', '×', '−', '+', '=', '(', ')', '≈', '<', '>', '/']);
    for (let i = 1; i < o.length - 1;) {
      if (o[i] === '÷' && !OP.has(o[i - 1]) && !OP.has(o[i + 1])) o.splice(i - 1, 3, '<span class="fr"><span>' + o[i - 1] + '</span><span>' + o[i + 1] + '</span></span>');
      else if (o[i] === '÷' && !OP.has(o[i - 1]) && o[i + 1] === '(') {
        let d = 0, j = i + 1; for (; j < o.length; j++) { d += (o[j] === '(') - (o[j] === ')'); if (!d) break; }
        if (j < o.length) o.splice(i - 1, j - i + 2, '<span class="fr"><span>' + o[i - 1] + '</span><span>' + o.slice(i + 2, j).join(' ') + '</span></span>'); else i++;
      } else i++;
    }
    return o.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/(^|= |\()− /g, '$1−');
  }).join('<span class="sep">;</span>');
  W.lab = (h, L) => {
    const keys = L.in.map(x => x[0]);
    const ev = (e, v) => { try { const r = Function(...keys, '"use strict"; return (' + e + ');')(...keys.map(k => v[k])); return isFinite(r) ? r : NaN; } catch (err) { return NaN; } };
    const num = (x, d) => !isFinite(x) ? '–' : (x < 0 ? '−' : '') + f(Math.abs(x), d);
    const fin = v => { const a = Math.abs(v); return Number.isInteger(v) && a >= 1000 ? num(v, 0) : (v < 0 ? '−' : '') + String(+a.toFixed(6)); };
    const u = build(h, L.t, L.in.map(x => ({ k: x[0], l: x[1], type: 'num', v: x[2], s: x[3] })), { d: esc(L.note) + ' Change any input: every line below recomputes.' });
    const box = document.createElement('ol'); box.className = 'steps labsteps'; h.querySelector('[data-chart]').appendChild(box);
    u.on(v => {
      u.out(L.out.map(o => [num(ev(o[1], v), o[3]) + (o[2] || ''), o[0]]));
      box.innerHTML = L.show.map(t => '<li class="mx">' + mathH(t.replace(/\{=([^}]*)\}/g, (m, g) => { const i = g.lastIndexOf('|'); return num(ev(g.slice(0, i), v), +g.slice(i + 1)); }).replace(/\{(\w+)\}/g, (m, k) => fin(v[k])).replace(/\$−/g, '−$')) + '</li>').join('');
    });
  };
})();
