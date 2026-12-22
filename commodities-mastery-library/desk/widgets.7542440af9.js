/* Widgets (W) and static visuals (V). Parameters come from each commodity's data file. Illustrative unless a source is shown. */
(function () {
  'use strict';
  const W = window.W = {}, V = window.V = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), blue: css('--blue'), muted: css('--muted'), rule: css('--rule'), text: css('--text') });

  /* seeded random */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const n = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

  /* ---- generic UI builder ---- */
  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : +i.value); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); run(); },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; },
      set(k, v) { const i = host.querySelector(`[data-k="${k}"]`); if (i) i.value = v; }
    };
  }

  /* ---- SVG plot ---- */
  function plot(o) {
    const c = C(), w = o.w || 640, h = o.h || 260, L = 52, R = 14, T = 14, B = 34;
    const xs = o.series.flatMap(s => s.pts.map(p => p[0])), ys = o.series.flatMap(s => s.pts.map(p => p[1])).concat(o.ys || []);
    let [x0, x1] = o.xr || [Math.min(...xs), Math.max(...xs)], [y0, y1] = o.yr || [Math.min(...ys), Math.max(...ys)];
    if (y0 === y1) { y0 -= 1; y1 += 1; } const pad = (y1 - y0) * .08; if (!o.yr) { y0 -= pad; y1 += pad; }
    const X = x => L + (x - x0) / (x1 - x0 || 1) * (w - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (h - T - B);
    const tk = (a, b, k) => { const st = Math.pow(10, Math.floor(Math.log10((b - a) / k))); const m = [1, 2, 2.5, 5, 10].find(m => (b - a) / (st * m) <= k) * st; const r = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) r.push(+v.toFixed(10)); return r; };
    let s = `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Chart')}">`;
    tk(y0, y1, 5).forEach(v => s += `<line class="ax" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${(o.yf || (v => f(v, Math.abs(y1 - y0) < 5 ? 2 : 0)))(v)}</text>`);
    tk(x0, x1, o.xt || 6).forEach(v => s += `<text x="${X(v)}" y="${h - B + 16}" text-anchor="middle">${(o.xf || (v => f(v)))(v)}</text>`);
    if (y0 < 0 && y1 > 0) s += `<line class="zero" x1="${L}" x2="${w - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    (o.bands || []).forEach(b => s += `<rect x="${X(b[0])}" width="${Math.max(0, X(b[1]) - X(b[0]))}" y="${T}" height="${h - T - B}" fill="${b[2] || c.gold}" opacity="${b[3] || .1}"/>`);
    (o.bars || []).forEach(b => s += `<rect x="${X(b[0]) - (b[3] || 4)}" width="${(b[3] || 4) * 2}" y="${Math.min(Y(b[1]), Y(0 > y0 ? 0 : y0))}" height="${Math.abs(Y(b[1]) - Y(0 > y0 ? 0 : y0))}" fill="${b[2] || c.navy}" opacity=".85"/>`);
    o.series.forEach(se => { if (!se.pts.length) return; const d = se.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''); s += `<path d="${d}" fill="none" stroke="${se.c || c.navy}" stroke-width="${se.wd || 2}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''}/>`; });
    (o.vlines || []).forEach(v => s += `<line x1="${X(v[0])}" x2="${X(v[0])}" y1="${T}" y2="${h - B}" stroke="${v[2] || c.muted}" stroke-dasharray="4 3"/><text x="${X(v[0]) + 4}" y="${T + (o.legend ? 28 : 11) + (v[3] || 0)}">${esc(v[1])}</text>`);
    (o.hlines || []).forEach(v => s += `<line x1="${L}" x2="${w - R}" y1="${Y(v[0])}" y2="${Y(v[0])}" stroke="${v[2] || c.muted}" stroke-dasharray="4 3"/><text x="${w - R - 4}" y="${Y(v[0]) - 4}" text-anchor="end">${esc(v[1])}</text>`);
    (o.dots || []).forEach(d => s += `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="${d[3] || 4}" fill="${d[2] || c.gold}"/>${d[4] ? `<text x="${X(d[0]) + 6}" y="${Y(d[1]) - 6}">${esc(d[4])}</text>` : ''}`);
    if (o.xl) s += `<text x="${(L + w - R) / 2}" y="${h - 4}" text-anchor="middle">${esc(o.xl)}</text>`;
    if (o.yl) s += `<text x="12" y="${T + (h - T - B) / 2}" transform="rotate(-90 12 ${T + (h - T - B) / 2})" text-anchor="middle">${esc(o.yl)}</text>`;
    if (o.legend) s += o.series.filter(x => x.l).map((x, i) => `<rect x="${L + 8 + i * 150}" y="${T + 2}" width="12" height="3" fill="${x.c || c.navy}"/><text x="${L + 24 + i * 150}" y="${T + 7}">${esc(x.l)}</text>`).join('');
    return s + '</svg>';
  }
  window.DeskPlot = plot;

  /* ===================== MODULE 1–3 ===================== */
  W.units = (h, p) => {
    const u = build(h, 'Units and purity converter', [
      { k: 'q', l: 'Quantity', type: 'num', v: p.q || 400 },
      { k: 'u', l: 'Unit', type: 'sel', v: 'oz', o: [['oz', 'Troy ounces'], ['g', 'Grams'], ['kg', 'Kilograms'], ['t', 'Tonnes'], ['tola', 'Tola (11.6638 g)'], ['tael', 'Hong Kong tael (37.429 g)']] },
      { k: 'pu', l: 'Fineness (parts per 1,000)', min: 916, max: 999.9, s: .1, v: 995 },
      { k: 'px', l: 'Price, $ per fine troy ounce', min: 1000, max: 6000, s: 1, v: p.px || 3663 }], { d: 'One troy ounce is 31.1035 grams; one tonne is 32,150.75 troy ounces. Price is always quoted per <b>fine</b> ounce, so gross weight times fineness gives the ounces you are paid for.' });
    const G = { oz: 31.1034768, g: 1, kg: 1000, t: 1e6, tola: 11.6638, tael: 37.429 };
    u.on(v => { const g = v.q * G[v.u], oz = g / G.oz, fine = oz * v.pu / 1000;
      u.out([[f(g, 1), 'grams gross'], [f(oz, 3), 'troy ounces gross'], [f(fine, 3), 'fine ounces'], [usd(fine * v.px), 'value at the price set'], [f(g / 1000 / 1000, 6), 'tonnes'], [f(fine / 400, 3), 'equivalent 400 oz Good Delivery bars']]);
      u.verdict(`A London Good Delivery bar weighs 350 to 430 fine ounces at a minimum fineness of 995. A kilobar is 32.15 ounces at 999.9. A 995 bar of 400 oz gross holds ${f(400 * .995, 1)} fine oz.`); });
  };

  W.contract = (h, p) => {
    const I = p.I || { GC: [100, .10, 22463 * 1.1, 'COMEX GC'], MGC: [10, .10, 2247 * 1.1, 'COMEX Micro MGC'], '1OZ': [1, .25, 225, 'COMEX 1-ounce'], QO: [50, .25, 11232, 'COMEX E-mini QO'], XAU: [100, .01, 3663 * 100 * .05, 'Spot XAU, 100 oz, 20:1 broker leverage'] };
    const u = build(h, 'Contract, tick and margin calculator (capstone gate 1)', [
      { k: 'i', l: 'Instrument', type: 'sel', v: 'GC', o: Object.keys(I).map(k => [k, I[k][3]]) },
      { k: 'px', l: 'Price, $/oz', min: 1500, max: 6000, s: .1, v: p.px || 3663 },
      { k: 'n', l: 'Number of contracts or lots', min: 1, max: 50, s: 1, v: 5 },
      { k: 'mv', l: 'Price move, $/oz', min: -200, max: 200, s: 1, v: -40 },
      { k: 'acc', l: 'Account equity, $', type: 'num', v: 250000 },
      { k: 'tn', l: 'Tom-next swap, % a year (spot only)', min: -2, max: 8, s: .05, v: 4.4 }], { ev: true, d: 'GC is 100 oz with a $0.10 tick, which is worth $10. MGC is 10 oz, so the same tick is worth $1. Maintenance margin is about $22,463 per GC (February 2027) and initial margin is 110% of that, per the <a href="https://www.cmegroup.com/CmeWS/mvc/Margins/OUTRIGHT.csv?sortField=exchange&sortAsc=true&exchange=CMX" target="_blank" rel="noopener">CME margin file</a> and <a href="https://www.cmegroup.com/markets/metals/precious/gold_contractSpecs_futures.html" target="_blank" rel="noopener">contract specification</a>.' });
    u.on(v => { const [oz, tick, im] = I[v.i], not = oz * v.px * v.n, tv = oz * tick, pnl = oz * v.mv * v.n, mg = im * v.n, mm = mg / 1.1, lev = not / mg;
      const roll = v.i === 'XAU' ? not * v.tn / 100 / 360 : 0;
      u.out([[usd(not), 'notional'], [usd(tv, 2), 'value of one tick per contract'], [usd(oz * v.n), 'P&L per $1 move'], [usd(pnl), 'P&L on the move set', pnl < 0 ? 'down' : 'up'], [usd(mg), 'initial margin posted'], [f(lev, 1) + '×', 'leverage on margin'], [f(mg / (oz * v.n), 1) + ' $/oz', 'move that wipes out initial margin'], [v.i === 'XAU' ? usd(roll, 0) + ' a day' : 'n/a', 'tom-next carry on a spot position']]);
      const eq = v.acc + pnl, call = eq < mm;
      u.verdict(call ? `Margin call: equity after the move is ${usd(eq)}, below maintenance of ${usd(mm)}. You must restore it to the initial margin of ${usd(mg)}, not just to maintenance.` : `Equity after the move is ${usd(eq)} against maintenance of ${usd(mm)}. Headroom before a call: ${usd(eq - mm)}, about ${f((eq - mm) / (oz * v.n), 1)} $/oz.`); });
  };

  W.s2f = (h, p) => {
    const d = p.d || [['Gold', 216000, 3650], ['Silver', 1750000, 26000], ['Copper', 700000, 23000], ['Oil (a year of output)', 1, 1]];
    const u = build(h, 'Stock-to-flow: why gold behaves like money', [{ k: 'flow', l: 'Gold mine supply, tonnes a year', min: 2500, max: 5000, s: 50, v: p.flow || 3650 }, { k: 'stock', l: 'Above-ground gold stock, tonnes', min: 180000, max: 240000, s: 1000, v: p.stock || 216000 }], { d: 'Stock-to-flow is the years of current production needed to rebuild the existing stock. Gold is high because almost every ounce ever mined still exists.' });
    u.on(v => { const s2f = v.stock / v.flow, g = 100 * v.flow / v.stock; u.out([[f(s2f, 0) + ' years', 'stock-to-flow for gold'], [f(g, 2) + '%', 'annual growth of the stock from mining'], [f(v.stock / 21.6, 0) + ' m³', 'volume: a cube about 22 m a side'], [f(v.stock * 32150.75 * 3663 / 1e12, 1) + ' tn $', 'value at $3,663 per ounce']]);
      const rows = [['Gold', s2f], ['Silver', 1750000 / 26000 * .2], ['Copper', 1.2], ['Crude oil', .1]];
      u.chart(plot({ h: 200, series: [], bars: rows.map((r, i) => [i + 1, r[1], i ? C().muted : C().gold, 28]), xr: [.4, 4.6], yr: [0, Math.max(70, s2f * 1.1)], xf: x => (rows[Math.round(x) - 1] || [''])[0], xt: 4, yl: 'years', alt: 'Stock-to-flow comparison' }));
      u.verdict('The silver, copper and oil bars are illustrative orders of magnitude. Industrial metals are consumed, so their stocks are small relative to output, and a supply shock moves price much more.'); });
  };

  W.balance = (h, p) => {
    const rows = p.rows || [['Mine output', 3650, 's'], ['Recycling', 1350, 's'], ['Jewellery', 1900, 'd'], ['Technology', 330, 'd'], ['Bars and coins', 1200, 'd'], ['ETFs (net)', 250, 'd'], ['Central banks', 850, 'd'], ['OTC and other', 470, 'd']];
    const u = build(h, 'Supply and demand balance and the price-sensitive pieces', [{ k: 'px', l: 'Price change versus last year, %', min: -30, max: 60, s: 1, v: 25 }, { k: 'cb', l: 'Central-bank buying, tonnes', min: 0, max: 1200, s: 10, v: 850 }, { k: 'aisc', l: 'Industry all-in sustaining cost, $/oz', min: 1000, max: 2500, s: 10, v: 1600 }], { d: 'Mine supply barely reacts to price for years. Recycling (scrap) and jewellery react fast in opposite directions. Central banks and investors swing the balance.' });
    u.on(v => { const scrap = 1350 * (1 + .012 * v.px), jew = 1900 * (1 - .009 * v.px), sup = 3650 + scrap, dem = jew + 330 + 1200 + 250 + v.cb + 470, gap = dem - sup;
      u.out([[f(sup, 0) + ' t', 'supply: mine plus recycling'], [f(dem, 0) + ' t', 'demand'], [sgn(gap, 0) + ' t', gap > 0 ? 'deficit that must be met by higher prices' : 'surplus that drags prices', gap > 0 ? 'up' : 'down'], [usd(3663 - v.aisc) + '/oz', 'miner margin over cost at $3,663']]);
      u.chart(plot({ h: 210, series: [], bars: [[1, 3650, C().navy, 22], [2, scrap, C().blue, 22], [3, jew, C().gold, 22], [4, 1200, C().mid, 22], [5, v.cb, C().teal, 22], [6, 250 + 470 + 330, C().muted, 22]], xr: [.4, 6.6], yr: [0, 4000], xt: 6, xf: x => ['', 'Mine', 'Scrap', 'Jewellery', 'Bars, coins', 'Central banks', 'Other'][Math.round(x)] || '', yl: 'tonnes', alt: 'Balance bars' }));
      u.verdict('Rule of thumb: a 10% price rise lifts recycling by roughly a tenth and cuts jewellery tonnage by roughly a tenth (illustrative elasticities). India buys into Akshaya Tritiya, the wedding season and Diwali; China buys before the Lunar New Year.'); });
  };

  W.clock = (h, p) => {
    h.innerHTML = `<h3><span>The 24-hour gold clock</span><span class="tag ev">From the primer</span></h3><div class="ctrls"><div><label>Show times in<select data-k="z"><option value="0">London (GMT)</option><option value="-5">New York (ET)</option><option value="7" selected>Bangkok (ICT)</option><option value="8">Shanghai and Singapore</option></select></label></div></div><div data-c></div><p class="small muted">Winter hours. Asia sets the overnight range, London makes the benchmark, and the London–New York overlap carries the most volume. Stop-hunts cluster at the Asian range edges, the London open and the COMEX 08:20 ET open.</p>`;
    const ev = [[23, 7.5, 'Asia: Sydney, Tokyo, Hong Kong, Shanghai SGE day session (01:00–07:30 GMT)', 'blue'], [7.5, 8, 'London open', 'mid'], [8, 13.3, 'London session', 'navy'], [13.33, 17, 'London–New York overlap', 'gold'], [17, 22, 'New York afternoon and Globex', 'teal']];
    const marks = [[10.5, 'LBMA AM auction 10:30'], [15, 'LBMA PM auction 15:00'], [13.33, 'COMEX 08:20 ET'], [13.5, 'US data 08:30 ET'], [1.5, 'SGE fix 10:15 Shanghai'], [6, 'SGE fix 14:15 Shanghai'], [22, 'Globex break 17:00 ET']];
    const draw = z => { const c = C(), R = 120, cx = 160, cy = 150, a = t => ((t + z) / 24) * 2 * Math.PI - Math.PI / 2, P = (t, r) => [cx + r * Math.cos(a(t)), cy + r * Math.sin(a(t))];
      let s = `<svg class="ch" viewBox="0 0 640 300" role="img" aria-label="24-hour clock">`;
      ev.forEach(e => { let [t0, t1] = e; if (t1 < t0) t1 += 24; const [x0, y0] = P(t0, R), [x1, y1] = P(t1, R); s += `<path d="M${x0} ${y0} A${R} ${R} 0 ${t1 - t0 > 12 ? 1 : 0} 1 ${x1} ${y1}" stroke="${c[e[3]]}" stroke-width="26" fill="none" opacity=".85"/>`; });
      for (let t = 0; t < 24; t += 3) { const [x, y] = P(t - z, R - 30); s += `<text x="${x}" y="${y + 4}" text-anchor="middle">${String(t).padStart(2, '0')}:00</text>`; }
      marks.forEach((m, i) => { const [x, y] = P(m[0], R + 16); s += `<circle cx="${x}" cy="${y}" r="4" fill="${c.bad}"/>`; });
      s += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" style="font-size:13px;fill:${c.text}">24 hours</text>`;
      ev.forEach((e, i) => s += `<rect x="330" y="${16 + i * 22}" width="12" height="12" fill="${c[e[3]]}"/><text x="348" y="${26 + i * 22}">${esc(e[2])}</text>`);
      marks.forEach((m, i) => { const hh = ((m[0] + z) % 24 + 24) % 24; s += `<circle cx="336" cy="${140 + i * 20}" r="4" fill="${c.bad}"/><text x="348" y="${144 + i * 20}">${String(Math.floor(hh)).padStart(2, '0')}:${String(Math.round(hh % 1 * 60)).padStart(2, '0')} · ${esc(m[1])}</text>`; });
      h.querySelector('[data-c]').innerHTML = s + '</svg>'; };
    h.querySelector('select').onchange = e => draw(+e.target.value); draw(7);
  };

  /* ===================== MODULE 4–6 ===================== */
  W.fairvalue = (h, p) => {
    const u = build(h, 'Real-yield and dollar fair value: old model versus new regime', [
      { k: 'ry', l: '10-year TIPS real yield, %', min: -1.5, max: 3.5, s: .01, v: p.ry || 2.79 },
      { k: 'dxy', l: 'Dollar index (DXY)', min: 85, max: 115, s: .1, v: p.dxy || 105.9 },
      { k: 'cb', l: 'Central-bank buying, tonnes a year', min: 0, max: 1200, s: 10, v: p.cb || 850 },
      { k: 'act', l: 'Actual gold price, $/oz', type: 'num', v: p.px || 3663 }], { d: 'Before 2022 a simple rule fitted well: each 1 point rise in real yields took roughly 15–20% off gold. After the 2022 reserve freezes, central-bank buying broke the link. This widget adds a central-bank term so you can see the residual. Coefficients are illustrative.' });
    u.on(v => { const old = 1800 * Math.exp(-.17 * (v.ry - .2)) * Math.exp(-.008 * (v.dxy - 95)), cbAdd = Math.exp(.0011 * Math.max(0, v.cb - 450)), mod = old * cbAdd, res = v.act - mod;
      u.out([[usd(old), 'old model: real yield and dollar only'], [usd(mod), 'with the central-bank term'], [sgn(res, 0) + ' $/oz', 'residual: actual minus model', Math.abs(res) / mod > .1 ? (res > 0 ? 'up' : 'down') : 'flat'], [f(-17 * 1, 0) + '%', 'gold change per +1 point real yield in the old model']]);
      const pts = []; for (let r = -1.5; r <= 3.5; r += .1) pts.push([r, 1800 * Math.exp(-.17 * (r - .2)) * Math.exp(-.008 * (v.dxy - 95))]);
      const pts2 = pts.map(q => [q[0], q[1] * cbAdd]);
      u.chart(plot({ h: 240, series: [{ pts, c: C().muted, dash: '5 4', l: 'Old model' }, { pts: pts2, c: C().gold, l: 'With central banks' }], dots: [[v.ry, v.act, C().navy, 5, 'Actual']], legend: 1, xl: '10-year real yield, %', yl: '$/oz', xf: x => f(x, 1), alt: 'Fair value curve' }));
      u.verdict(Math.abs(res) / mod < .1 ? 'Price sits within 10% of the model, so the macro story explains the level.' : res > 0 ? 'Gold trades rich to rates and the dollar: something else is supporting it (reserve buying, geopolitics, de-dollarisation). It is also vulnerable if that support fades.' : 'Gold trades cheap to the model: forced selling, a strong dollar spike or position liquidation. Look for capitulation signs in the positioning data.'); });
  };

  W.regime = (h) => {
    h.innerHTML = `<h3><span>Dollar regime map</span><span class="tag ev">From the primer</span></h3><div class="grid2"><div class="card" style="box-shadow:none;border-left:5px solid var(--navy)"><h4>Normal regime</h4><p class="small">The dollar strengthens on growth or higher US rates, so gold falls. Correlation is usually −0.3 to −0.6 on weekly returns. Gold is priced in dollars, so a stronger dollar makes it dearer for everyone else.</p></div><div class="card" style="box-shadow:none;border-left:5px solid var(--bad)"><h4>Stress regime</h4><p class="small">Sovereign or geopolitical stress (2008, 2011, 2022 sanctions, 2025–26 tariffs and the Iran war): both the dollar and gold rally as havens. The correlation turns positive. Treat a rally in both as a warning light, not an anomaly.</p></div><div class="card" style="box-shadow:none;border-left:5px solid var(--gold)"><h4>Event days</h4><p class="small">FOMC decisions, CPI, nonfarm payrolls, PCE inflation. Real yields jump on the print, and gold reprices within seconds. Implied volatility rises before the event and collapses after it.</p></div><div class="card" style="box-shadow:none;border-left:5px solid var(--teal)"><h4>Balance-sheet policy</h4><p class="small">Quantitative easing (QE) lowers real yields and weakens the dollar, which helps gold. Quantitative tightening (QT) does the opposite, slowly. Watch the Fed's balance sheet and the Treasury General Account for liquidity.</p></div></div>`;
  };

  W.atr = (h, p) => {
    const u = build(h, 'ATR, Bollinger and Keltner squeeze', [{ k: 'seed', l: 'Market path (seed)', min: 1, max: 40, s: 1, v: 7 }, { k: 'len', l: 'Look-back, days', min: 10, max: 30, s: 1, v: 20 }, { k: 'mult', l: 'Stop distance, ATR multiples', min: 1, max: 4, s: .5, v: 2 }], { d: 'Average true range (ATR) measures typical daily movement. A squeeze, when Bollinger bands sit inside Keltner channels, flags compressed volatility that tends to break out. The data is synthetic.' });
    u.on(v => { const r = rng(v.seed), px = [p.px || 3663]; let vol = .012;
      for (let i = 1; i < 160; i++) { vol = i > 70 && i < 105 ? .005 : i >= 105 && i < 120 ? .02 : .012; px.push(px[i - 1] * (1 + vol * gauss(r) + (i >= 105 && i < 120 ? .004 : 0))); }
      const L = v.len, mid = [], bu = [], bl = [], ku = [], kl = [], atr = []; const sq = [];
      for (let i = L; i < px.length; i++) { const w = px.slice(i - L, i), m = w.reduce((a, b) => a + b) / L, sd = Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / L);
        let tr = 0; for (let j = i - L + 1; j < i; j++) tr += Math.abs(px[j] - px[j - 1]) * 1.3; tr /= L - 1; atr.push(tr);
        mid.push([i, m]); bu.push([i, m + 2 * sd]); bl.push([i, m - 2 * sd]); ku.push([i, m + 1.5 * tr]); kl.push([i, m - 1.5 * tr]); if (2 * sd < 1.5 * tr) sq.push(i); }
      const bands = []; let s0 = null; sq.forEach((x, i) => { if (s0 == null) s0 = x; if (sq[i + 1] !== x + 1) { bands.push([s0, x, C().gold, .18]); s0 = null; } });
      const a = atr[atr.length - 1];
      u.out([[usd(a, 1), 'latest ATR, $/oz'], [usd(a * v.mult, 1), 'stop distance'], [usd(a * v.mult * 100), 'risk per GC contract'], [sq.length + ' days', 'in a squeeze']]);
      u.chart(plot({ h: 250, series: [{ pts: px.map((y, i) => [i, y]), c: C().text, wd: 1.4 }, { pts: bu, c: C().blue, wd: 1 }, { pts: bl, c: C().blue, wd: 1 }, { pts: ku, c: C().gold, wd: 1, dash: '4 3' }, { pts: kl, c: C().gold, wd: 1, dash: '4 3' }], bands, xl: 'trading days (synthetic)', alt: 'Squeeze chart' }));
      u.verdict('Shaded zones are squeezes. Experienced traders size from ATR rather than a fixed dollar stop, so one contract risks the same share of equity in quiet and wild markets.'); });
  };

  W.sizing = (h, p) => {
    const u = build(h, 'Volatility-adjusted position size', [{ k: 'eq', l: 'Account equity, $', type: 'num', v: 1000000 }, { k: 'rk', l: 'Risk per trade, % of equity', min: .25, max: 2, s: .05, v: .75 }, { k: 'atr', l: 'Daily ATR, $/oz', min: 10, max: 150, s: 1, v: p.atr || 62 }, { k: 'm', l: 'Stop, ATR multiples', min: 1, max: 4, s: .5, v: 2 }], { ev: true, d: 'Contracts = (Equity × Risk %) ÷ (Stop in ticks × Tick value). For GC a tick is $0.10 and is worth $10, so a $1 stop is 10 ticks or $100 per contract.' });
    u.on(v => { const stop = v.atr * v.m, ticks = stop / .1, risk = v.eq * v.rk / 100, gc = risk / (ticks * 10), mgc = risk / (ticks * 1);
      u.out([[usd(risk), 'cash at risk'], [f(ticks, 0), 'stop in ticks'], [f(gc, 2), 'GC contracts (exact)'], [f(Math.floor(gc), 0) + ' GC + ' + f(Math.round((gc - Math.floor(gc)) * 10), 0) + ' MGC', 'rounded mix'], [usd(Math.floor(gc) * 100 * 3663), 'notional on the GC part']]);
      u.verdict(`If ATR doubles to ${f(v.atr * 2)}, the same rule halves the size to ${f(gc / 2, 2)} GC. That is the point: constant risk, not constant contracts.`); });
  };

  W.usdrisk = (h) => {
    const u = build(h, 'Hidden dollar concentration', [{ k: 'xau', l: 'Long gold, $m notional', min: -50, max: 50, s: 1, v: 20 }, { k: 'xag', l: 'Long silver, $m', min: -50, max: 50, s: 1, v: 10 }, { k: 'eur', l: 'Long EURUSD, $m', min: -50, max: 50, s: 1, v: 15 }, { k: 'ust', l: 'Long 10-year Treasuries, $m', min: -50, max: 50, s: 1, v: 10 }], { d: 'Each position carries a beta to a 1% dollar rise. Gold about −0.6, silver −0.8, EURUSD −1.0, Treasuries about +0.1 in normal times (illustrative weekly betas).' });
    u.on(v => { const b = { xau: -.6, xag: -.8, eur: -1, ust: .1 }, e = Object.keys(b).reduce((a, k) => a + v[k] * b[k], 0) * 1e6 / 100;
      const gross = (Math.abs(v.xau) + Math.abs(v.xag) + Math.abs(v.eur) + Math.abs(v.ust)) * 1e6;
      u.out([[usd(e), 'P&L if the dollar rises 1%', e < 0 ? 'down' : 'up'], [usd(gross), 'gross notional'], [f(Math.abs(e) / (gross / 100) * 100, 0) + '%', 'share of book acting as one dollar bet']]);
      u.verdict(Math.abs(e) > gross / 100 * .5 ? 'Four tickets, one trade: most of the risk is a short-dollar position. Size the dollar exposure, not the tickets.' : 'The book is reasonably diversified against the dollar.'); });
  };

  W.journal = (h) => {
    const u = build(h, 'Expectancy, R-multiples and Monte Carlo drawdown', [{ k: 'wr', l: 'Win rate, %', min: 20, max: 80, s: 1, v: 42 }, { k: 'aw', l: 'Average win, R', min: .5, max: 5, s: .1, v: 2.1 }, { k: 'al', l: 'Average loss, R', min: .3, max: 2, s: .1, v: 1 }, { k: 'rk', l: 'Risk per trade, %', min: .25, max: 2, s: .25, v: 1 }, { k: 'seed', l: 'Simulation seed', min: 1, max: 50, s: 1, v: 3 }], { d: 'An R-multiple is profit divided by the initial risk. Expectancy = win rate × average win − loss rate × average loss. MAE (maximum adverse excursion) and MFE (maximum favourable excursion) show whether stops and targets fit how trades actually move.' });
    u.on(v => { const ex = v.wr / 100 * v.aw - (1 - v.wr / 100) * v.al, r = rng(v.seed), paths = []; let worst = [];
      for (let k = 0; k < 200; k++) { let eq = 100, pk = 100, dd = 0; const pt = [[0, 100]]; for (let i = 1; i <= 100; i++) { const w = r() < v.wr / 100; eq *= 1 + (w ? v.aw : -v.al) * v.rk / 100 * (0.6 + .8 * r()); pk = Math.max(pk, eq); dd = Math.max(dd, 1 - eq / pk); if (k < 12) pt.push([i, eq]); } worst.push(dd); if (k < 12) paths.push(pt); }
      worst.sort((a, b) => a - b);
      u.out([[sgn(ex, 2) + ' R', 'expectancy per trade', ex > 0 ? 'up' : 'down'], [sgn(ex * 50, 1) + ' R', 'expected over 50 paper trades (gate 2)'], [f(worst[100] * 100, 1) + '%', 'median maximum drawdown, 100 trades'], [f(worst[189] * 100, 1) + '%', '95th percentile drawdown']]);
      u.chart(plot({ h: 230, series: paths.map((pt, i) => ({ pts: pt, c: i ? C().muted : C().gold, wd: i ? 1 : 2 })), xl: 'trade number', yl: 'equity, start 100', alt: 'Monte Carlo equity paths' }));
      u.verdict(ex > 0 ? 'Positive edge. The drawdown range shows what a normal bad run looks like, so you do not abandon a working system at the worst moment.' : 'Negative expectancy: no sizing rule rescues this. Fix entries, exits or the regime filter.'); });
  };

  /* ===================== MODULE 7–9 ===================== */
  W.forward = (h, p) => {
    const u = build(h, 'Forward curve, lease rate and swap rate', [{ k: 's', l: 'Spot, $/oz', min: 1500, max: 6000, s: 1, v: p.px || 3663 }, { k: 'r', l: 'Dollar funding rate (SOFR), %', min: 0, max: 7, s: .01, v: p.r || 4.37 }, { k: 'l', l: 'Gold lease rate, %', min: -1, max: 10, s: .01, v: p.l || .1 }, { k: 'st', l: 'Storage and insurance, % a year', min: 0, max: .5, s: .01, v: .05 }], { ev: true, d: 'Forward = Spot × (1 + (dollar rate − lease rate + storage) × days ÷ 360). The swap rate (once called GOFO, the gold forward offered rate) equals the dollar rate minus the lease rate. London one-month swap was 4.37% and twelve-month 4.85% per <a href="https://limpidmarkets.co.uk/markets?view=gold-lease" target="_blank" rel="noopener">Limpid Markets</a>.' });
    u.on(v => { const c = v.r - v.l + v.st, pts = []; for (let m = 0; m <= 12; m++) pts.push([m, v.s * (1 + c / 100 * m * 30 / 360)]);
      u.out([[f(v.r - v.l, 2) + '%', 'swap (forward) rate'], [usd(pts[3][1], 2), '3-month forward'], [usd(pts[12][1], 2), '12-month forward'], [sgn(pts[3][1] - v.s, 2), '3-month spread, $/oz', c < 0 ? 'down' : '']]);
      u.chart(plot({ h: 220, series: [{ pts, c: C().gold, wd: 2.5 }], hlines: [[v.s, 'spot']], xl: 'months forward', yl: '$/oz', alt: 'Forward curve' }));
      u.verdict(c < 0 ? 'Backwardation: lease rates above the dollar rate mean metal is scarce now. In gold this is rare (1999, 2008, 2013 briefly, and the 2025 tariff squeeze in London) and signals a physical squeeze.' : v.l > 2 ? 'Contango persists but the lease rate is elevated, so London metal is tight. Expect EFP and location premiums to widen.' : 'Normal contango: the curve slopes up at roughly the cost of money. Holding metal and selling forward earns about cash rates.'); });
  };

  W.efp = (h, p) => {
    const u = build(h, 'EFP: London spot versus COMEX futures', [{ k: 's', l: 'London spot, $/oz', min: 1500, max: 6000, s: .1, v: p.px || 3663 }, { k: 'd', l: 'Days to futures delivery', min: 5, max: 180, s: 1, v: 62 }, { k: 'r', l: 'Dollar rate less lease, %', min: 0, max: 7, s: .01, v: 4.3 }, { k: 'obs', l: 'Observed EFP, $/oz', min: -10, max: 150, s: .1, v: 28 }, { k: 'log', l: 'Logistics (refine, ship, insure), $/oz', min: 0, max: 20, s: .5, v: 4 }, { k: 'n', l: 'Size, GC contracts', min: 10, max: 2000, s: 10, v: 100 }], { d: 'Exchange for physical (EFP) swaps a futures position for a London spot position. Its fair value is the carry. A blowout, as in March 2020 or the 2025 tariff scare, happens when metal cannot be moved to New York fast enough.' });
    u.on(v => { const fair = v.s * v.r / 100 * v.d / 360, ex = v.obs - fair, net = ex - v.log, pnl = net * v.n * 100;
      u.out([[usd(fair, 2), 'fair EFP (carry)'], [sgn(ex, 2), 'excess over carry, $/oz', ex > v.log ? 'up' : ''], [sgn(net, 2), 'after logistics, $/oz'], [usd(pnl), 'arbitrage P&L: sell futures, buy London, ship', pnl > 0 ? 'up' : 'down']]);
      u.verdict(net > 0 ? `Arbitrage: buy London 400 oz bars, recast them into 100 oz or kilobars in Switzerland, fly them to a COMEX vault and deliver against short futures. The constraints are refinery slots, flights, insurance and balance sheet, which is why the gap can stay open for weeks.` : 'No arbitrage after costs. The EFP sits within the band set by carry and logistics.'); });
  };

  W.sge = (h, p) => {
    const u = build(h, 'Shanghai premium converter', [{ k: 'cny', l: 'SGE Au99.99, yuan per gram', min: 400, max: 1300, s: .01, v: p.cny || 788.6 }, { k: 'fx', l: 'USDCNY', min: 6, max: 7.8, s: .0001, v: p.fx || 6.691 }, { k: 'ldn', l: 'London spot, $/oz', min: 1500, max: 6000, s: .1, v: p.px || 3663 }, { k: 'band', l: 'Import cost band, $/oz', min: 2, max: 15, s: .5, v: 7.5 }], { ev: true, d: 'USD/oz = (yuan per gram × 31.1035) ÷ USDCNY. The premium is the Shanghai price in dollars minus London. On 8 December 2026 it was about $3.50, against roughly $7–8 needed to pull in imports, per <a href="https://procurementinstitute.io/intel/china-third-largest-gold-holder-shanghai-premium" target="_blank" rel="noopener">Procurement Institute</a> and <a href="https://www.xauusdglobal.com/glossary/shanghai-gold-exchange/" target="_blank" rel="noopener">the SGE glossary</a>.' });
    u.on(v => { const usdoz = v.cny * 31.1035 / v.fx, pr = usdoz - v.ldn;
      u.out([[usd(usdoz, 2), 'Shanghai in $/oz'], [sgn(pr, 2) + ' $/oz', 'premium over London', pr > v.band ? 'up' : pr < 0 ? 'down' : 'flat'], [f(v.ldn * v.fx / 31.1035, 2), 'London price in yuan per gram'], [f(pr / v.ldn * 1e4, 0) + ' bp', 'premium in basis points']]);
      u.verdict(pr > v.band ? 'Above the import band: banks with Chinese import quotas fly kilobars from Switzerland to Shanghai. Strong Chinese demand.' : pr < 0 ? 'Discount: Chinese buyers are absent or selling; metal may even flow out via Hong Kong. Bearish for physical support.' : 'Inside the band: demand is soft to normal, with no import pull.'); });
  };

  W.cot = (h, p) => {
    const u = build(h, 'COT positioning gauge', [{ k: 'mm', l: 'Managed Money net, contracts', min: -100000, max: 300000, s: 100, v: p.mm || 98851 }, { k: 'oi', l: 'Open interest', min: 200000, max: 700000, s: 100, v: p.oi || 352525 }, { k: 'lo', l: '3-year low of MM net', type: 'num', v: p.lo || 35000 }, { k: 'hi', l: '3-year high of MM net', type: 'num', v: p.hi || 230000 }], { ev: true, d: 'From the CFTC disaggregated Commitments of Traders report: Managed Money (hedge funds and CTAs) net +98,851, Swap Dealers −181,784, Producer/Merchant +521, open interest 352,525 on 8 December 2026, per <a href="https://squawkdeck.com/sources/cftc/markets/gold" target="_blank" rel="noopener">SquawkDeck</a>. The 3-year range here is illustrative.' });
    u.on(v => { const pct = 100 * (v.mm - v.lo) / (v.hi - v.lo), sh = 100 * v.mm / v.oi;
      u.out([[f(pct, 0) + '%', 'position in its 3-year range'], [f(sh, 1) + '%', 'net long as a share of open interest'], [usd(v.mm * 100 * 3663 / 1e9, 1) + 'bn', 'dollar value of the net long']]);
      u.chart(`<div class="gauge" style="height:.8rem;margin:1rem 0 .3rem"><i style="left:calc(${Math.max(0, Math.min(100, pct))}% - .1rem);height:1.3rem"></i></div><p class="tiny muted">Short or light on the left · crowded long on the right</p>`);
      u.verdict(pct > 85 ? 'Crowded long: there are few buyers left, and a disappointing print can trigger liquidation.' : pct < 25 ? 'Light positioning: room to add. Contrarian support, but not a timing signal on its own.' : 'Middle of the range: positioning is not the story this week.'); });
  };

  W.oiquad = (h) => {
    h.innerHTML = `<h3><span>Open interest and price: the four quadrants</span><span class="tag ev">From the primer</span></h3><p class="small muted">Pick what happened this session.</p><div class="ctrls"><div><label>Price<select data-k="p"><option value="1">Up</option><option value="-1">Down</option></select></label></div><div><label>Open interest<select data-k="o"><option value="1">Up</option><option value="-1">Down</option></select></label></div></div><div class="verdict" data-v></div><div class="tblwrap"><table class="t"><thead><tr><th></th><th>Open interest up</th><th>Open interest down</th></tr></thead><tbody><tr><td><b>Price up</b></td><td>New longs: a strong trend</td><td>Short covering: a weaker rally</td></tr><tr><td><b>Price down</b></td><td>New shorts: a strong decline</td><td>Long liquidation: a weaker decline</td></tr></tbody></table></div>`;
    const M = { '1,1': 'New money is buying. Trend confirmation: fresh longs are funding the move.', '1,-1': 'Shorts are buying back. The rally may fade once covering ends; check whether Managed Money net rose.', '-1,1': 'New shorts are entering. This is a conviction sell-off; watch Swap Dealers and producers.', '-1,-1': 'Longs are giving up. Selling can exhaust itself; look for capitulation volume and a reversal at value.' };
    const r = () => { const g = k => h.querySelector(`[data-k="${k}"]`).value; h.querySelector('[data-v]').textContent = M[g('p') + ',' + g('o')]; };
    h.addEventListener('input', r); r();
  };

  W.ratios = (h, p) => {
    const u = build(h, 'Cross-asset ratios', [{ k: 'g', l: 'Gold, $/oz', min: 1500, max: 6000, s: 1, v: p.px || 3663 }, { k: 's', l: 'Silver, $/oz', min: 15, max: 120, s: .01, v: p.ag || 41.91 }, { k: 'cu', l: 'Copper, $/lb', min: 2.5, max: 7, s: .01, v: p.cu || 5.27 }, { k: 'jpy', l: 'USDJPY', min: 100, max: 170, s: .01, v: p.jpy || 161.88 }], { ev: true, d: 'The gold/silver ratio was 87.41 with silver at $41.91 on 14 December 2026, per <a href="https://goldprice.org/gold-price-today/2026-12-14" target="_blank" rel="noopener">goldprice.org</a>. USDJPY was 161.88 per <a href="https://nowflation.com/fx" target="_blank" rel="noopener">Nowflation</a>.' });
    u.on(v => { const gs = v.g / v.s, cg = v.cu / v.g * 1000;
      u.out([[f(gs, 1), 'gold/silver ratio (long-run 50–90)', gs > 85 ? 'up' : ''], [f(cg, 2), 'copper/gold ×1,000: a growth gauge'], [f(v.g * v.jpy / 1000, 0) + 'k ¥', 'gold in yen per ounce']]);
      u.verdict((gs > 85 ? 'Ratio above 85: silver is cheap to gold. Historically this is a fear signal (2020 peaked near 125), and mean reversion favours silver if growth improves. ' : gs < 60 ? 'Ratio below 60: silver is rich, which is typical late in bull runs. ' : '') + (cg < 1.5 ? 'Copper/gold is low: markets price weak growth, which often goes with lower long-dated yields.' : 'Copper/gold is firm: growth optimism, which usually goes with higher yields.')); });
  };

  /* Black-76 */
  function b76(F, K, T, v, r, cp) { if (T <= 0) return { p: Math.max(0, cp * (F - K)), d: (cp * (F - K) > 0 ? cp : 0), g: 0, ve: 0, th: 0 }; const s = v * Math.sqrt(T), d1 = (Math.log(F / K) + s * s / 2) / s, d2 = d1 - s, df = Math.exp(-r * T);
    const p = cp > 0 ? df * (F * N(d1) - K * N(d2)) : df * (K * N(-d2) - F * N(-d1)); return { p, d: df * (cp > 0 ? N(d1) : N(d1) - 1), g: df * n(d1) / (F * s), ve: df * F * n(d1) * Math.sqrt(T) / 100, th: -df * F * n(d1) * v / (2 * Math.sqrt(T)) / 365 }; }
  window.B76 = b76;
  W.options = (h, p) => {
    const S = p.px || 3663;
    const pre = { lc: [[1, 1, 0]], lp: [[-1, 1, 0]], cs: [[1, 1, 0], [1, -1, .05]], rr: [[1, 1, .06], [-1, -1, -.06]], st: [[1, 1, 0], [-1, 1, 0]], sg: [[1, 1, .06], [-1, 1, -.06]], zc: [[-1, 1, -.081], [1, -1, .175]], mc: [[-1, 1, -.081], [1, -1, .162]] };
    const u = build(h, 'Options strategy builder with Black-76 Greeks', [
      { k: 'st', l: 'Strategy', type: 'sel', v: p.st || 'zc', o: [['lc', 'Long call'], ['lp', 'Long put'], ['cs', 'Call spread (vertical)'], ['rr', 'Risk reversal: long call, short put'], ['st', 'Long straddle'], ['sg', 'Long strangle'], ['zc', 'Zero-cost collar (investor: long put, short call)'], ['mc', 'Miner collar G1: buy $3,400 put, sell $4,300 call']] },
      { k: 'F', l: 'Futures or forward, $/oz', min: 2000, max: 6000, s: 1, v: p.F || S }, { k: 'v', l: 'Implied volatility, %', min: 8, max: 60, s: .5, v: p.vol || 25 }, { k: 'd', l: 'Days to expiry', min: 1, max: 365, s: 1, v: p.days || 90 },
      { k: 'crush', l: 'Volatility after the event, %', min: 8, max: 60, s: .5, v: p.vol ? p.vol - 4 : 21 }, { k: 'oz', l: 'Ounces', type: 'num', v: p.oz || 200000 }], { d: 'Gold options (OG on COMEX, plus OTC) are priced off futures with Black-76. Gold skews toward upside calls, because crises lift both price and volatility. GVZ, the CBOE gold volatility index, was 30.58 on 14 December 2026 per <a href="https://fred.stlouisfed.org/series/GVZCLS/" target="_blank" rel="noopener">FRED</a>.' });
    u.on(v => { const T = v.d / 365, r = .043; let legs = pre[v.st].map(l => ({ cp: l[0], q: l[1], K: Math.round(S * (1 + l[2]) / 5) * 5 }));
      if (v.st === 'mc') legs = [{ cp: -1, q: 1, K: 3400 }, { cp: 1, q: -1, K: 4300 }];
      const sk = (K, cp) => v.v / 100 + .04 * Math.max(0, K / v.F - 1) - .01 * Math.max(0, 1 - K / v.F); // call skew
      const val = (F, TT, vv) => legs.reduce((a, l) => { const o = b76(F, l.K, TT, vv == null ? sk(l.K) : vv / 100 + (sk(l.K) - v.v / 100), r, l.cp); return { p: a.p + l.q * o.p, d: a.d + l.q * o.d, g: a.g + l.q * o.g, ve: a.ve + l.q * o.ve, th: a.th + l.q * o.th }; }, { p: 0, d: 0, g: 0, ve: 0, th: 0 });
      const now = val(v.F, T), post = val(v.F, Math.max(T - 1 / 365, 0), v.crush);
      const lo = S * .7, hi = S * 1.35, pay = [], cur = [];
      for (let x = lo; x <= hi; x += (hi - lo) / 80) { pay.push([x, (val(x, 0).p - now.p)]); cur.push([x, val(x, T).p - now.p]); }
      u.out([[sgn(now.p, 2), 'net premium per oz (+ paid)'], [usd(now.p * v.oz), 'total premium'], [f(now.d, 3), 'delta per oz'], [f(now.g * 1e4, 2), 'gamma ×10,000'], [usd(now.ve * v.oz), 'vega: per 1 vol point'], [usd(now.th * v.oz), 'theta per day'], [usd((post.p - now.p) * v.oz), 'P&L from the volatility crush', post.p - now.p < 0 ? 'down' : 'up']]);
      u.chart(plot({ h: 250, series: [{ pts: pay, c: C().gold, wd: 2.5, l: 'At expiry' }, { pts: cur, c: C().navy, dash: '5 4', l: 'Today' }], vlines: legs.map((l, i) => [l.K, (l.q > 0 ? 'long ' : 'short ') + (l.cp > 0 ? 'call ' : 'put ') + f(l.K), C().muted, i * 12]), legend: 1, xl: 'futures at expiry, $/oz', yl: 'P&L $/oz', alt: 'Payoff' }));
      let zk = null; if (v.st === 'mc' || v.st === 'zc') { const put = legs.find(l => l.cp < 0), pp = b76(v.F, put.K, T, sk(put.K), r, -1).p; let lo2 = v.F, hi2 = v.F * 2; for (let it = 0; it < 60; it++) { const m = (lo2 + hi2) / 2; if (b76(v.F, m, T, sk(m), r, 1).p > pp) lo2 = m; else hi2 = m; } zk = (lo2 + hi2) / 2; }
      u.verdict(v.st === 'mc' ? `Coolgardie Gold (G1) floors 200,000 oz at $3,400 and caps them at $4,300. At these inputs the collar costs ${sgn(now.p, 2)} $/oz; the zero-cost call strike is about $${f(zk, 0)}. The trade is struck off the one-year forward, not spot (about $3,866 at a 4.49% swap rate from $3,700), and upside call skew raises the value of the call the miner sells. Set futures to 3,866 to see it close to zero. The bank is long the call and short the put, and hedges in futures and options.` : v.st === 'zc' ? `Zero-cost call strike for this put: about $${f(zk, 0)}.` : v.st === 'st' || v.st === 'sg' ? 'Long volatility. Ahead of FOMC or CPI this pays only if the realised move beats what the premium implies; the crush figure shows the cost of being right on direction but wrong on size.' : 'Change the volatility after the event to see how much of the value is volatility rather than direction.'); });
  };

  /* ===================== MODULE 10–12 ===================== */
  W.dom = (h, p) => {
    h.innerHTML = `<h3><span>Depth of market: icebergs and spoofing</span><span class="tag il">Illustrative</span></h3><p class="small muted">An animated order book around a round number. Watch the 3,700 offer refill (an iceberg) and the large bid that vanishes before it can trade (a spoof). Spoofing is illegal: JPMorgan paid $920m in 2020 over precious-metals spoofing.</p><div class="filmrow"><button class="btn sm" data-a="go">Play</button><button class="btn sm" data-a="stop">Pause</button></div><div data-c></div><p class="small" data-log></p>`;
    const base = p.round || 3700; let t = 0, timer = null, ice = 0;
    const draw = () => { const c = C(); let s = `<svg class="ch" viewBox="0 0 640 300">`; const rows = 13;
      for (let i = 0; i < rows; i++) { const px = base + (6 - i) * .5, y = 10 + i * 21; let ask = 0, bid = 0;
        if (px > base - .01) ask = 40 + 25 * Math.abs(Math.sin(i + t / 3)) + (px === base ? 120 : 0); if (px < base) bid = 40 + 30 * Math.abs(Math.cos(i + t / 4)) + (px === base - 2 && t % 20 < 12 ? 260 : 0);
        s += `<text x="320" y="${y + 14}" text-anchor="middle" style="fill:${px === base ? c.gold : c.text};font-weight:${px === base ? 700 : 400}">${px.toFixed(1)}</text>`;
        if (ask) s += `<rect x="360" y="${y + 2}" width="${Math.min(260, ask)}" height="16" fill="${c.bad}" opacity=".7"/><text x="${366}" y="${y + 14}" style="fill:#fff">${Math.round(ask)}</text>`;
        if (bid) s += `<rect x="${280 - Math.min(260, bid)}" y="${y + 2}" width="${Math.min(260, bid)}" height="16" fill="${c.good}" opacity=".7"/><text x="${274}" y="${y + 14}" text-anchor="end" style="fill:#fff">${Math.round(bid)}</text>`; }
      s += `<text x="150" y="295" text-anchor="middle">Bids (lots)</text><text x="490" y="295" text-anchor="middle">Offers (lots)</text>`;
      h.querySelector('[data-c]').innerHTML = s + '</svg>';
      h.querySelector('[data-log]').textContent = t % 20 < 12 ? `A 300-lot bid shows at ${(base - 1).toFixed(1)}, pulling buyers' attention lower.` : `The large bid at ${(base - 1).toFixed(1)} is cancelled before price reaches it. Iceberg at ${base}: ${ice} lots traded, but only about 120 visible at any time.`; };
    const step = () => { t++; ice += 37; draw(); };
    h.onclick = e => { const a = e.target.dataset.a; if (a === 'go' && !timer) timer = setInterval(step, 600); if (a === 'stop') { clearInterval(timer); timer = null; } };
    draw();
  };

  W.vprofile = (h, p) => {
    const u = build(h, 'Volume profile: VPOC, value area, HVN and LVN', [{ k: 'seed', l: 'Session (seed)', min: 1, max: 40, s: 1, v: 4 }, { k: 'va', l: 'Value area, % of volume', min: 60, max: 80, s: 5, v: 70 }], { d: 'Volume at each price over a session. The volume point of control (VPOC) is the busiest price. The value area high and low (VAH, VAL) bracket 70% of volume. High-volume nodes (HVN) attract price; low-volume nodes (LVN) are fast-travel zones. Synthetic data.' });
    u.on(v => { const r = rng(v.seed), c0 = p.px || 3663, bins = {}; let x = c0;
      for (let i = 0; i < 3000; i++) { x += gauss(r) * 1.2 + (i > 1800 && i < 2100 ? .4 : 0); const b = Math.round(x); bins[b] = (bins[b] || 0) + 1 + (r() * 2 | 0); }
      const ks = Object.keys(bins).map(Number).sort((a, b) => a - b), tot = ks.reduce((a, k) => a + bins[k], 0); let poc = ks[0]; ks.forEach(k => { if (bins[k] > bins[poc]) poc = k; });
      let lo = ks.indexOf(poc), hi = lo, acc = bins[poc]; while (acc < tot * v.va / 100) { const a = ks[hi + 1] != null ? bins[ks[hi + 1]] : -1, b = ks[lo - 1] != null ? bins[ks[lo - 1]] : -1; if (a >= b) acc += bins[ks[++hi]]; else acc += bins[ks[--lo]]; }
      const max = Math.max(...ks.map(k => bins[k]));
      let s = `<svg class="ch" viewBox="0 0 640 ${Math.max(200, ks.length * 4 + 20)}">`; const c = C();
      ks.forEach((k, i) => { const y = 10 + (ks.length - 1 - i) * 4, w = bins[k] / max * 420, inva = i >= lo && i <= hi; s += `<rect x="120" y="${y}" width="${w}" height="3.4" fill="${k === poc ? c.gold : inva ? c.navy : c.muted}" opacity="${inva ? .85 : .5}"/>`; if (k === poc || i === lo || i === hi) s += `<text x="112" y="${y + 4}" text-anchor="end">${k === poc ? 'VPOC ' : i === hi ? 'VAH ' : 'VAL '}${k}</text>`; });
      u.chart(s + '</svg>');
      u.out([[f(poc), 'VPOC'], [f(ks[hi]), 'value area high'], [f(ks[lo]), 'value area low'], [f(ks[hi] - ks[lo]), 'value area width, $']]);
      u.verdict('Professional habit: fade moves back to value when the auction is balanced; trade breakouts that hold outside value with rising cumulative delta (buyers lifting offers). A single-print or unfinished auction at an extreme is often revisited.'); });
  };

  W.gamma = (h, p) => {
    const u = build(h, 'Dealer gamma exposure and OPEX pinning', [{ k: 'F', l: 'Futures, $/oz', min: 3300, max: 4100, s: 1, v: p.px || 3663 }, { k: 'pos', l: 'Dealer stance', type: 'sel', v: 'long', o: [['long', 'Dealers long gamma (clients sold options)'], ['short', 'Dealers short gamma (clients bought calls)']] }, { k: 'd', l: 'Days to options expiry', min: 1, max: 30, s: 1, v: 5 }], { d: 'Dealers hedge options by trading futures. If they are long gamma they sell rallies and buy dips, pinning price near big strikes into expiry (OPEX). If they are short gamma they must chase moves, which amplifies them. The open interest by strike is illustrative.' });
    u.on(v => { const strikes = [3500, 3550, 3600, 3650, 3700, 3750, 3800, 3900, 4000], oi = [6, 5, 9, 7, 14, 8, 10, 6, 12], sign = v.pos === 'long' ? 1 : -1, T = v.d / 365;
      const gex = x => strikes.reduce((a, K, i) => a + sign * oi[i] * 1000 * 100 * b76(x, K, T, .25, .043, 1).g * x * x * .01, 0) / 1e6;
      const pts = []; for (let x = 3400; x <= 4050; x += 5) pts.push([x, gex(x)]);
      const g = gex(v.F); let pin = strikes[0]; strikes.forEach((K, i) => { if (oi[i] > oi[strikes.indexOf(pin)] && Math.abs(K - v.F) < 120) pin = K; });
      u.out([[usd(g, 1) + 'm', 'dealer gamma, $ per 1% move'], [f(pin), 'nearest heavy strike (pin candidate)'], [sign > 0 ? 'Damped' : 'Amplified', 'expected intraday behaviour', sign > 0 ? 'flat' : 'down']]);
      u.chart(plot({ h: 220, series: [{ pts, c: sign > 0 ? C().good : C().bad, wd: 2.2 }], vlines: [[v.F, 'futures']], xl: 'futures, $/oz', yl: '$m per 1%', alt: 'Gamma profile' }));
      u.verdict(sign > 0 ? `Dealers are long gamma, so their hedging leans against moves. Expect a drift toward ${pin} into expiry unless news hits.` : 'Dealers are short gamma, so hedging chases the price. Breakouts run further, which is how call-buying sprees create squeezes, as in early 2026.'); });
  };

  W.regress = (h, p) => {
    const u = build(h, 'Rolling regression: regime residuals', [{ k: 'win', l: 'Window, weeks', min: 26, max: 156, s: 13, v: 52 }, { k: 'seed', l: 'History (seed)', min: 1, max: 30, s: 1, v: 5 }, { k: 'brk', l: 'Regime break, week', min: 60, max: 240, s: 1, v: 160 }], { d: 'Regress weekly gold returns on changes in real yields, the dollar, central-bank reserve velocity and sovereign credit default swaps (CDS). A rolling window shows betas drifting; residuals that stay one-sided flag a new regime. The data is synthetic, with a break built in.' });
    u.on(v => { const r = rng(v.seed), T = 300, ry = [], dx = [], y = [];
      for (let t = 0; t < T; t++) { const a = gauss(r), b = gauss(r), cbk = t > v.brk ? .35 : 0; ry.push(a); dx.push(b); y.push(-.7 * a - .4 * b + cbk + .5 * gauss(r)); }
      const beta = [], res = [];
      for (let t = v.win; t < T; t++) { let sxx = 0, sxy = 0; for (let i = t - v.win; i < t; i++) { sxx += ry[i] * ry[i]; sxy += ry[i] * y[i]; } const bb = sxy / sxx; beta.push([t, bb]); res.push([t, y[t] - bb * ry[t] + .4 * dx[t]]); }
      let cum = 0; const cres = res.map(q => [q[0], cum += q[1]]);
      u.chart(plot({ h: 220, series: [{ pts: beta, c: C().navy, l: 'Rolling real-yield beta' }, { pts: cres.map(q => [q[0], q[1] / 40]), c: C().gold, l: 'Cumulative residual ÷ 40' }], vlines: [[v.brk, 'break']], legend: 1, xl: 'week (synthetic)', alt: 'Rolling beta' }));
      u.out([[f(beta[beta.length - 1][1], 2), 'latest beta to real yields'], [f(cres[cres.length - 1][1], 1), 'cumulative residual']]);
      u.verdict('After the break the residual trends upward: gold keeps beating what rates and the dollar say. That is the 2022–26 pattern, when reserve buying was the missing variable.'); });
  };

  W.trend = (h, p) => {
    const u = build(h, 'Systematic trend: momentum, volatility target, walk-forward (capstone gate 4)', [{ k: 'fast', l: 'Fast average, days', min: 5, max: 60, s: 1, v: 20 }, { k: 'slow', l: 'Slow average, days', min: 40, max: 250, s: 5, v: 100 }, { k: 'vt', l: 'Volatility target, %', min: 5, max: 25, s: 1, v: 12 }, { k: 'seed', l: 'Market history (seed)', min: 1, max: 30, s: 1, v: 11 }, { k: 'cost', l: 'Cost per turn, bp', min: 0, max: 10, s: .5, v: 2 }], { d: 'Commodity trading advisers (CTAs) are long when the fast average is above the slow one, and scale position size to hit a volatility target. The first 60% is in-sample (fit), the last 40% out-of-sample (test). Synthetic data, with trending and choppy regimes.' });
    u.on(v => { const r = rng(v.seed), T = 1500, px = [100]; for (let t = 1; t < T; t++) { const reg = Math.floor(t / 250) % 3, mu = reg === 0 ? .0006 : reg === 1 ? -.0004 : 0, sg = reg === 2 ? .016 : .01; px.push(px[t - 1] * Math.exp(mu + sg * gauss(r))); }
      const ma = (t, k) => { let s = 0; for (let i = t - k + 1; i <= t; i++) s += px[i]; return s / k; };
      let eq = 1, pos = 0, rets = [], curve = [], hold = []; for (let t = v.slow + 21; t < T; t++) { let vs = 0; for (let i = t - 20; i < t; i++) vs += Math.log(px[i] / px[i - 1]) ** 2; const vol = Math.sqrt(vs / 20 * 252); const sig = ma(t - 1, v.fast) > ma(t - 1, v.slow) ? 1 : -1, np = sig * Math.min(3, v.vt / 100 / vol);
        const rr = np * Math.log(px[t] / px[t - 1]) - Math.abs(np - pos) * v.cost / 1e4; pos = np; eq *= Math.exp(rr); rets.push(rr); curve.push([t, eq]); hold.push([t, px[t] / px[v.slow + 21]]); }
      const split = Math.floor(rets.length * .6), stat = a => { const m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); let e = 1, pk = 1, dd = 0; a.forEach(q => { e *= Math.exp(q); pk = Math.max(pk, e); dd = Math.max(dd, 1 - e / pk); }); const cagr = Math.exp(m * 252) - 1; return { sh: m / sd * Math.sqrt(252), dd, cal: cagr / (dd || 1), cagr }; };
      const a = stat(rets.slice(0, split)), b = stat(rets.slice(split));
      u.out([[f(a.sh, 2), 'in-sample Sharpe'], [f(b.sh, 2), 'out-of-sample Sharpe', b.sh < a.sh * .5 ? 'down' : 'up'], [f(b.cal, 2), 'out-of-sample Calmar'], [f(b.dd * 100, 1) + '%', 'out-of-sample maximum drawdown']]);
      u.chart(plot({ h: 240, series: [{ pts: hold, c: C().muted, l: 'Buy and hold' }, { pts: curve, c: C().gold, wd: 2.2, l: 'Trend strategy' }], vlines: [[curve[split][0], 'out-of-sample starts']], legend: 1, xl: 'day (synthetic)', alt: 'Backtest' }));
      u.verdict('A pass at gate 4 needs an out-of-sample Sharpe that holds up versus in-sample, a Calmar above about 0.5, and survival in the stress window. If tuning the averages lifts in-sample results but not out-of-sample ones, you are fitting noise.'); });
  };

  W.backadj = (h) => {
    const u = build(h, 'Continuous futures: raw versus back-adjusted', [{ k: 'gap', l: 'Roll gap between contracts, $/oz', min: 0, max: 60, s: 1, v: 25 }, { k: 'rolls', l: 'Number of rolls shown', min: 2, max: 6, s: 1, v: 4 }], { d: 'Gold futures roll every two months (February, April, June, August, October, December). Splicing raw prices creates false jumps on each roll date that look like returns. Back-adjusting shifts history by the roll gaps so returns are clean, although old levels no longer match old prints.' });
    u.on(v => { const raw = [], adj = []; let p0 = 3600; const n = v.rolls * 40; for (let t = 0; t <= n; t++) { const roll = Math.floor(t / 40), drift = Math.sin(t / 9) * 8 + t * .3; raw.push([t, p0 + drift + roll * v.gap]); }
      for (let t = 0; t <= n; t++) { const roll = Math.floor(t / 40); adj.push([t, raw[t][1] - (v.rolls - roll) * v.gap + v.gap]); }
      u.chart(plot({ h: 220, series: [{ pts: raw, c: C().bad, l: 'Raw spliced (false jumps)' }, { pts: adj, c: C().navy, l: 'Back-adjusted' }], legend: 1, xl: 'days', yl: '$/oz', alt: 'Back-adjusted series' }));
      u.out([[usd(v.gap * v.rolls), 'false return in the raw series'], [usd(0), 'false return after adjustment']]); });
  };

  W.exec = (h) => {
    const u = build(h, 'Execution: TWAP and VWAP slicing with market impact', [{ k: 'q', l: 'Order size, GC contracts', min: 100, max: 5000, s: 50, v: 1500 }, { k: 'adv', l: 'Average daily volume, contracts', min: 50000, max: 400000, s: 5000, v: 180000 }, { k: 'hrs', l: 'Execution window, hours', min: .5, max: 8, s: .5, v: 3 }, { k: 'vol', l: 'Daily volatility, %', min: .5, max: 3, s: .1, v: 1.4 }], { d: 'Time-weighted average price (TWAP) slices evenly through time; volume-weighted (VWAP) follows the usual intraday volume curve, heavy at the London open and the COMEX open. Impact uses the square-root rule: cost ≈ 0.5 × daily volatility × √(order ÷ volume in the window). Illustrative.' });
    u.on(v => { const win = v.adv * v.hrs / 23 * 1.4, part = v.q / win, cost = .5 * v.vol / 100 * Math.sqrt(v.q / v.adv) * 1e4;
      u.out([[f(part * 100, 1) + '%', 'participation rate'], [f(cost, 1) + ' bp', 'expected impact'], [usd(cost / 1e4 * 3663 * 100 * v.q), 'impact in dollars'], [f(v.q / (v.hrs * 12), 0), 'contracts per 5-minute slice (TWAP)']]);
      u.verdict(part > .1 ? 'Above 10% participation the market will see you. Stretch the window, use the London–New York overlap and an EFP, or trade the 15:00 LBMA auction for size.' : 'Comfortable participation. A VWAP schedule hides the order in natural flow.'); });
  };

  W.nsfr = (h, p) => {
    const u = build(h, 'NSFR: allocated versus unallocated gold on a bank balance sheet', [{ k: 'un', l: 'Unallocated client deposits, tonnes', min: 0, max: 300, s: 5, v: 120 }, { k: 'inv', l: 'Bank-held physical gold stock, tonnes', min: 0, max: 300, s: 5, v: 150 }, { k: 'lend', l: 'Gold lent to clients over 1 year, tonnes', min: 0, max: 200, s: 5, v: 40 }, { k: 'al', l: 'Allocated custody, tonnes', min: 0, max: 500, s: 10, v: 250 }, { k: 'px', l: 'Price, $/oz', min: 1500, max: 6000, s: 1, v: p.px || 3663 }], { ev: true, d: 'Basel III gives gold an 85% required stable funding (RSF) factor in the Net Stable Funding Ratio (NSFR), and gold deposits count for 0% available stable funding. Unallocated metal sits on the bank balance sheet; allocated metal is client property held off balance sheet. In 2021 the UK regulator, the PRA, created an interdependent precious metals permission: unencumbered physical stock gets 0% RSF to the extent it matches customer deposits, per the <a href="https://www.lbma.org.uk/articles/net-stable-funding-ratio-update-1" target="_blank" rel="noopener">LBMA</a>.' });
    u.on(v => { const $t = v.px * 32150.75 / 1e9, matched = Math.min(v.inv, v.un), rsfStd = (v.inv + v.lend) * .85 * $t, rsfUK = ((v.inv - matched) + v.lend) * .85 * $t;
      u.out([[usd((v.inv + v.lend) * $t, 2) + 'bn', 'gold assets on the balance sheet'], [usd(rsfStd, 2) + 'bn', 'stable funding needed, plain Basel 85%'], [usd(rsfUK, 2) + 'bn', 'with the UK interdependent permission'], [f(matched, 0) + ' t', 'stock matched to client deposits (0% RSF)'], [usd(rsfUK * .005 * 1000, 1) + 'm', 'annual cost at a 50 bp term premium'], ['Off balance sheet', v.al + ' t allocated: no NSFR charge']]);
      u.verdict('Hence the business model: clearing banks hold unallocated metal against client deposits (matched, so 0% under the UK permission), keep allocated metal off balance sheet, and charge for gold lending and inventory, which still take the full 85%.'); });
  };

  W.hedgebook = (h) => {
    const u = build(h, 'Hedge book under a price spike', [{ k: 'oz', l: 'Ounces sold forward, million', min: 0.5, max: 12, s: 0.5, v: 6 }, { k: 'hp', l: 'Average hedge price, $/oz', min: 250, max: 400, s: 5, v: 300 }, { k: 'sp', l: 'Spot after the shock, $/oz', min: 250, max: 450, s: 5, v: 325 }, { k: 'ki', l: 'Extra ounces that knock in above the barrier, million', min: 0, max: 6, s: 0.5, v: 2 }, { k: 'bar', l: 'Knock-in barrier, $/oz', min: 260, max: 400, s: 5, v: 310 }, { k: 'th', l: 'Margin-free credit threshold, $m', min: 0, max: 500, s: 25, v: 100 }], { d: 'Illustrative, loosely modelled on the 1999 hedge-book failures. A producer that has sold gold forward loses mark-to-market value when the price rises. Banks that granted margin-free lines demand collateral above the threshold. Knock-in options add short ounces exactly when the price is rising.' });
    u.on(v => { const lin = -v.oz * (v.sp - v.hp); const kin = v.sp > v.bar ? -v.ki * (v.sp - v.bar) : 0; const mtm = lin + kin; const call = Math.max(0, -mtm - v.th);
      u.out([[usd(lin, 0) + 'm', 'forward sales mark-to-market', lin < 0 ? 'down' : 'up'], [usd(kin, 0) + 'm', 'knock-in options mark-to-market', kin < 0 ? 'down' : ''], [usd(mtm, 0) + 'm', 'total book value', mtm < 0 ? 'down' : 'up'], [usd(call, 0) + 'm', 'cash collateral the banks can call', call > 0 ? 'down' : '']]);
      u.verdict(call > 0 ? `A $${f(v.sp - v.hp)} move turns the hedge into a ${usd(call)}m cash call, payable now, while the gold that would offset it is still in the ground. That timing gap, not the hedge itself, is what broke Ashanti and Cambior in 1999.` : 'The loss sits inside the credit threshold, so no cash is due yet. Push spot higher or cut the threshold to see how quickly that changes.'); });
  };
  W.tail = (h) => {
    const R = { stag: [-12, 14, -9, 22, 8, 'Stagflation: inflation up, growth down (1970s, 2022)'], crunch: [-30, -8, 6, -10, 2, 'Liquidity crunch, first leg: margin selling hits even gold (Oct 2008, Mar 2020)'], pivot: [18, 25, 4, 14, 1, 'Policy pivot afterwards: rate cuts and QE (2009, Apr–Aug 2020)'], sov: [-15, 20, -12, 10, 5, 'Sovereign stress or restructuring: currency debasement fear (2011, 2025–26)'] };
    const u = build(h, 'Tail-risk weighting across regimes', [{ k: 'eq', l: 'Equities, % of portfolio', min: 0, max: 80, s: 5, v: 50 }, { k: 'au', l: 'Gold, %', min: 0, max: 40, s: 1, v: 10 }, { k: 'bd', l: 'Government bonds, %', min: 0, max: 60, s: 5, v: 30 }, { k: 'cm', l: 'Broad commodities, %', min: 0, max: 30, s: 1, v: 5 }], { d: 'Regime returns are illustrative round numbers in per cent (equities, gold, bonds, commodities, cash). Cash makes up the remainder. Look at the worst regime, not the average.' });
    u.on(v => { const cash = Math.max(0, 100 - v.eq - v.au - v.bd - v.cm); const rows = Object.keys(R).map(k => { const r = R[k]; return [r[5], (v.eq * r[0] + v.au * r[1] + v.bd * r[2] + v.cm * r[3] + cash * r[4]) / 100]; });
      u.out(rows.map(r => [sgn(r[1], 1) + '%', r[0], r[1] < 0 ? 'down' : 'up']).concat([[f(cash, 0) + '%', 'cash remainder']]));
      u.verdict(`Worst regime: ${sgn(Math.min(...rows.map(r => r[1])), 1)}%. Gold helps most in stagflation and sovereign stress; it can fall in the first leg of a crunch, when everything liquid is sold to meet margin, and then lead the rally after the pivot.`); });
  };

  /* ===================== BANK BOOK ===================== */
  W.goldswap = (h, p) => {
    const u = build(h, 'Gold swap: a central bank raises dollars (G3)', [{ k: 'oz', l: 'Ounces', type: 'num', v: 100000 }, { k: 's', l: 'Spot, $/oz', min: 1500, max: 6000, s: .01, v: 3700 }, { k: 'r', l: 'Swap rate, %', min: 0, max: 8, s: .01, v: 4.49 }, { k: 'd', l: 'Days', min: 7, max: 365, s: 1, v: 90 }], { ev: true, d: 'The central bank sells gold spot and buys it back forward. Economically this is a dollar loan secured on gold at the swap rate. The bank books it as a collateralised loan, and the central bank keeps the gold on its reserves.' });
    u.on(v => { const cash = v.oz * v.s, fwd = v.s * (1 + v.r / 100 * v.d / 360), rep = v.oz * fwd;
      u.out([[usd(cash), 'dollars received today'], [usd(fwd, 2), 'forward repurchase price'], [usd(rep), 'dollars repaid'], [usd(rep - cash), 'interest cost']]);
      u.verdict('Compare with a dollar repo on Treasuries: if the gold swap is cheaper, the central bank funds via gold. The dealer earns the spread between the swap rate and its own funding, and can on-lend the metal.'); });
  };

  W.location = (h, p) => {
    const u = build(h, 'Location swap and intra-group loan: Perth to London (G2)', [{ k: 'oz', l: 'Ounces', type: 'num', v: 50000 }, { k: 's', l: 'Loco London spot, $/oz', min: 1500, max: 6000, s: 1, v: 3700 }, { k: 'fr', l: 'Shipping avoided: freight, insurance, security, $/oz', min: 0, max: 8, s: .1, v: 2 }, { k: 'prem', l: 'Location premium received (Perth metal wanted in Asia), $/oz', min: -3, max: 5, s: .05, v: .5 }, { k: 'fee', l: 'Swap and admin fees, $/oz', min: 0, max: 1, s: .05, v: .1 }, { k: 'lr', l: 'Arm’s-length lease rate to the London affiliate, %', min: 0, max: 5, s: .05, v: .3 }, { k: 'd', l: 'Intra-group loan term, days', min: 30, max: 365, s: 1, v: 90 }], { ev: true, d: 'Bank Australia buys 50,000 oz loco Perth from a miner at $3,700 less $1.00. Its London affiliate, Meridian, needs loco London metal. Rather than fly the bars, Bank Australia swaps Perth metal for London metal with a counterparty that wants metal in Asia, then lends the London ounces intra-group at an arm’s-length lease rate. Same numbers as Film 1, scene 72.' });
    u.on(v => { const saving = (v.fr + v.prem - v.fee) * v.oz, feeOz = v.oz * v.lr / 100 * v.d / 360;
      u.out([[usd(v.oz * (v.s - 1)), 'purchase from the miner, loco Perth'], [usd(v.fr * v.oz), 'shipping cost avoided'], [usd(v.prem * v.oz), 'location premium received'], [usd(saving), 'net saving from swapping', saving > 0 ? 'up' : 'down'], [f(feeOz, 1) + ' oz', 'intra-group lease fee in ounces'], [usd(feeOz * v.s), 'lease fee in dollars']]);
      u.verdict('Booking: Bank Australia holds a metal receivable from Meridian, and Meridian has a metal liability that covers its short. Each entity must get right: transfer pricing (an arm’s-length lease rate), large-exposure limits to the affiliate, NSFR on each balance sheet, hedging while the bank owns the gold (sell GC or a London forward), and LBMA or ISDA documentation.'); });
  };

  W.carry = (h, p) => {
    const u = build(h, 'Cash and carry: implied financing rate (G4)', [{ k: 'oz', l: 'Ounces', type: 'num', v: 100000 }, { k: 's', l: 'Spot, $/oz', min: 1500, max: 6000, s: .1, v: 3700 }, { k: 'F', l: 'Futures, $/oz', min: 1500, max: 6200, s: .1, v: 3765 }, { k: 'd', l: 'Days to delivery', min: 10, max: 365, s: 1, v: 130 }, { k: 'fund', l: 'Bank funding rate, %', min: 0, max: 8, s: .01, v: 4.40 }, { k: 'stor', l: 'Storage and insurance, $/oz a year', min: 0, max: 5, s: .1, v: 0 }], { ev: true, d: 'Buy spot, sell futures, deliver at expiry. The implied financing rate (IFR) = (F ÷ S − 1) × 360 ÷ days. If IFR beats your funding rate, the trade locks in the spread. Default figures match running-book trade G4.' });
    u.on(v => { const ifr = (v.F / v.s - 1) * 360 / v.d * 100, cash = v.oz * v.s, gross = (v.F - v.s) * v.oz, fund = cash * v.fund / 100 * v.d / 360, st = v.stor * v.oz * v.d / 365, net = gross - fund - st;
      u.out([[f(ifr, 2) + '%', 'implied financing rate'], [usd(cash), 'cash outlay'], [usd(gross), 'locked-in basis'], [usd(fund), 'funding cost'], [usd(net), 'net profit', net > 0 ? 'up' : 'down'], [f((ifr - v.fund) * 100, 0) + ' bp', 'spread over funding']]);
      u.verdict('Dealers with cheap funding and vault space run this carry; it pins the futures curve close to dollar rates. A reverse cash and carry (sell borrowed spot, buy futures) works when the IFR drops below the cost of borrowing metal.'); });
  };

  W.consign = (h) => {
    const u = build(h, 'Consignment: metal for a jeweller (G5)', [{ k: 'oz', l: 'Ounces', type: 'num', v: 10000 }, { k: 'r', l: 'Consignment fee, % a year', min: .5, max: 6, s: .1, v: 2 }, { k: 'm', l: 'Months', min: 1, max: 12, s: 1, v: 6 }, { k: 's', l: 'Price, $/oz', min: 1500, max: 6000, s: 1, v: 3700 }], { d: 'The bank keeps title to the metal in the jeweller\'s vault. The jeweller "buys" it at the day\'s price only when it sells jewellery, so it never carries price risk on stock. The bank hedges, keeps title, and charges a fee in ounces or dollars.' });
    u.on(v => { const fo = v.oz * v.r / 100 * v.m / 12; u.out([[f(fo, 1) + ' oz', 'fee in ounces'], [usd(fo * v.s), 'fee in dollars'], [usd(v.oz * v.s), 'metal at risk if the jeweller fails']]); u.verdict('Key risks: fraud and double-pledging (check audits and stock counts), credit on the full metal value, and country risk (Indian import duty, Turkish rules).'); });
  };

  W.notes = (h, p) => {
    const T = { ppn: '100% capital protection with 60% participation', buf: 'Buffered note: first 15% loss absorbed, 1.4× upside to a 30% cap', brc: 'Barrier reverse convertible: 11% coupon, 70% barrier', auto: 'Autocall: 2.5% a quarter, 75% barrier (simplified to maturity)', tw: 'Twin-win: gain on both up and down moves while the 75% barrier holds', shark: 'Shark fin: 100% participation up to +30%, then rebate 2%', dig: 'Digital: 9% if gold is above its starting level at maturity, otherwise 0%' };
    const u = build(h, 'Gold-linked structured notes (G6)', [{ k: 't', l: 'Note type', type: 'sel', v: 'auto', o: Object.keys(T).map(k => [k, T[k]]) }, { k: 'x', l: 'Gold at maturity versus start, %', min: -50, max: 80, s: 1, v: 10 }, { k: 'min', l: 'Worst point during the life, %', min: -60, max: 0, s: 1, v: -12 }, { k: 'not', l: 'Notional, $m', min: 1, max: 100, s: 1, v: 25 }], { d: 'Underlyings are usually spot gold, the LBMA price, or GLD or IAU ETF units. The bank sells the note, hedges the embedded options in futures and OTC, and earns the structuring margin plus its funding spread.' });
    const pay = (t, x, mn) => { switch (t) { case 'ppn': return 100 + .6 * Math.max(0, x); case 'buf': return x >= 0 ? 100 + Math.min(30, 1.4 * x) : x >= -15 ? 100 : 100 + (x + 15); case 'brc': return 111 + (mn <= -30 && x < 0 ? x : 0); case 'auto': return x >= 0 ? 110 : (mn <= -25 ? 100 + x : 100); case 'tw': return mn > -25 ? 100 + Math.abs(x) : 100 + x; case 'shark': return x > 30 ? 102 : 100 + Math.max(0, x); case 'dig': return x > 0 ? 109 : 100; } };
    u.on(v => { const r = pay(v.t, v.x, Math.min(v.min, v.x)), pts = []; for (let x = -50; x <= 80; x += 1) pts.push([x, pay(v.t, x, Math.min(x, v.min))]);
      u.out([[f(r, 1) + '%', 'redemption per 100 invested'], [usd((r - 100) / 100 * v.not * 1e6), 'investor gain or loss', r < 100 ? 'down' : 'up']]);
      u.chart(plot({ h: 230, series: [{ pts, c: C().gold, wd: 2.5, l: 'Redemption' }, { pts: pts.map(q => [q[0], 100 + q[0]]), c: C().muted, dash: '4 3', l: 'Holding gold' }], dots: [[v.x, r, C().navy, 5]], legend: 1, xl: 'gold change at maturity, %', yl: 'redemption, %', alt: 'Note payoff' }));
      const why = { ppn: 'Built from a zero-coupon bond plus a call. High dollar rates make protection cheap, so participation is higher today than in 2021.', buf: 'Long gold, plus a put spread, minus an upside call.', brc: 'The investor sells a down-and-in put; the coupon is the put premium plus funding.', auto: 'Sells volatility and correlation to the bank; the 75% barrier is the knock-in put.', tw: 'Long a call plus a knock-out put that pays on falls until the barrier is hit.', shark: 'A knock-out call with a rebate. Cheap because gains vanish above the barrier.', dig: 'A binary call. The dealer hedges with a tight call spread and is exposed to pin risk near the strike at maturity.' };
      u.verdict(why[v.t] + ' The worst-point slider matters for barrier types: a breach at any time turns protection off.'); });
  };

  W.accum = (h, p) => {
    const u = build(h, 'Accumulator ("I kill you later") on gold (G7)', [{ k: 'q', l: 'Ounces a day', min: 10, max: 500, s: 10, v: 100 }, { k: 'k', l: 'Strike discount to spot, %', min: 1, max: 10, s: .5, v: 4 }, { k: 'ko', l: 'Knock-out, % above spot', min: 2, max: 10, s: .5, v: 5 }, { k: 'drift', l: 'Gold trend over 6 months, %', min: -30, max: 30, s: 1, v: -15 }, { k: 'seed', l: 'Path (seed)', min: 1, max: 30, s: 1, v: 2 }], { d: 'The client buys gold daily at a discount strike. If spot rises past the knock-out level the deal ends. If spot falls below the strike the client must buy double. Zero premium, asymmetric risk.' });
    u.on(v => { const r = rng(v.seed), S0 = p.px || 3700, K = S0 * (1 - v.k / 100), KO = S0 * (1 + v.ko / 100); let S = S0, oz = 0, cost = 0, path = [], day = 0, ko = false;
      for (day = 1; day <= 126; day++) { S *= Math.exp(v.drift / 100 / 126 + .012 * gauss(r)); path.push([day, S]); if (S >= KO) { ko = true; break; } const q = S < K ? 2 * v.q : v.q; oz += q; cost += q * K; }
      const mtm = oz * S - cost;
      u.out([[f(oz, 0) + ' oz', 'ounces accumulated'], [usd(K, 0), 'strike'], [usd(mtm), 'client mark-to-market', mtm < 0 ? 'down' : 'up'], [ko ? 'Knocked out day ' + day : 'Ran to maturity', 'outcome']]);
      u.chart(plot({ h: 220, series: [{ pts: path, c: C().text, wd: 1.6 }], hlines: [[K, 'strike'], [KO, 'knock-out']], xl: 'trading day', yl: '$/oz', alt: 'Accumulator path' }));
      u.verdict('Gains are capped by the knock-out, and losses double when gold falls. This is the 2008 Hong Kong lesson; suitability rules for private banks now restrict who can buy these.'); });
  };

  W.dcd = (h) => {
    const u = build(h, 'Dual-currency deposit on gold', [{ k: 'dep', l: 'Deposit, $', type: 'num', v: 1000000 }, { k: 's', l: 'Spot, $/oz', min: 1500, max: 6000, s: 1, v: 3663 }, { k: 'k', l: 'Conversion strike, % of spot', min: 85, max: 100, s: .5, v: 95 }, { k: 'y', l: 'Enhanced yield, % a year', min: 4, max: 25, s: .5, v: 14 }, { k: 'x', l: 'Gold at maturity (1 month), $/oz', min: 3000, max: 4300, s: 1, v: 3550 }], { d: 'The client deposits dollars and sells the bank a put on gold. If gold ends below the strike, the client is repaid in ounces at the strike price. The yield is deposit interest plus the put premium.' });
    u.on(v => { const K = v.s * v.k / 100, intr = v.dep * v.y / 100 / 12, conv = v.x < K, oz = (v.dep + intr) / K;
      u.out([[usd(intr), 'interest earned'], [conv ? f(oz, 1) + ' oz' : usd(v.dep + intr), 'repaid in'], [usd(conv ? oz * v.x - v.dep : intr), 'P&L versus the deposit', conv && oz * v.x < v.dep ? 'down' : 'up']]); });
  };

  /* ===================== STATIC VISUALS ===================== */
  V.map = () => {
    const c = C(), B = (x, y, w, t, s, col) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="8" fill="${col}" opacity=".95"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:12px">${t}</text><text x="${x + w / 2}" y="${y + 36}" text-anchor="middle" style="fill:#fff;font-size:10px">${s}</text>`;
    const A = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.gold}" stroke-width="2" marker-end="url(#ah)"/>`;
    return `<svg class="ch" viewBox="0 0 640 330" role="img" aria-label="Gold market map"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c.gold}"/></marker></defs>
      ${B(10, 10, 140, 'Mines', 'doré 60–90% gold', c.muted)}${B(10, 100, 140, 'Recycling', 'scrap jewellery', c.muted)}${A(150, 33, 200, 70)}${A(150, 123, 200, 90)}
      ${B(200, 55, 150, 'Refiners', 'Swiss, Perth, Rand', c.teal)}${A(350, 78, 400, 40)}${A(350, 78, 400, 130)}${A(350, 78, 400, 220)}
      ${B(400, 15, 230, 'London OTC', 'loco London, 400 oz, LBMA', c.navy)}${B(400, 105, 230, 'New York COMEX', 'GC, 100 oz and kilobars', c.blue)}${B(400, 195, 230, 'Shanghai SGE and SHFE', 'kilobars, Au99.99', c.bad)}
      ${B(10, 210, 170, 'Central banks', 'Bank of England vaults', c.gold)}${B(10, 270, 170, 'ETFs: GLD, IAU', 'allocated in London', c.gold)}${B(200, 270, 180, 'Jewellers, India and China', 'kilobars, consignment', c.mid)}
      ${A(180, 233, 400, 50)}${A(180, 293, 400, 40)}${A(380, 293, 400, 225)}
      <text x="515" y="270" text-anchor="middle">EFP links London to New York</text><text x="515" y="290" text-anchor="middle">Shanghai premium links London to Shanghai</text></svg>`;
  };
  V.chain = () => {
    const c = C(); const st = ['Ore 1–5 g/t', 'Mill and leach', 'Doré bar', 'Refinery 999.9', 'Good Delivery bar', 'Vault and clearing'];
    return `<svg class="ch" viewBox="0 0 640 140" role="img" aria-label="Physical chain">${st.map((s, i) => `<rect x="${6 + i * 106}" y="40" width="96" height="56" rx="8" fill="${i === 4 ? c.gold : c.navy}"/><text x="${54 + i * 106}" y="72" text-anchor="middle" style="fill:#fff;font-size:11px;font-weight:700">${s}</text>${i < 5 ? `<text x="${104 + i * 106}" y="72" style="fill:${c.gold};font-weight:800">›</text>` : ''}`).join('')}<text x="320" y="125" text-anchor="middle">About 1 tonne of ore yields one to five grams. A 400 oz bar holds roughly 3,000 to 12,000 tonnes of rock.</text></svg>`;
  };
  V.alloc = () => {
    const c = C(); return `<svg class="ch" viewBox="0 0 640 220" role="img" aria-label="Allocated versus unallocated">
      <rect x="10" y="10" width="300" height="200" rx="10" fill="none" stroke="${c.teal}" stroke-width="2"/><text x="160" y="34" text-anchor="middle" style="font-weight:700;fill:${c.teal};font-size:13px">Allocated</text>
      ${[0, 1, 2, 3].map(i => `<rect x="${40 + i * 62}" y="60" width="50" height="24" rx="3" fill="${c.gold}"/><text x="${65 + i * 62}" y="100" text-anchor="middle">bar #${4471 + i}</text>`).join('')}
      <text x="160" y="140" text-anchor="middle">Specific bars with serial numbers</text><text x="160" y="160" text-anchor="middle">Client owns them. Custodian fee is charged</text><text x="160" y="180" text-anchor="middle">Safe if the bank fails. Off balance sheet</text>
      <rect x="330" y="10" width="300" height="200" rx="10" fill="none" stroke="${c.bad}" stroke-width="2"/><text x="480" y="34" text-anchor="middle" style="font-weight:700;fill:${c.bad};font-size:13px">Unallocated</text>
      <rect x="380" y="55" width="200" height="34" rx="6" fill="${c.mid}" opacity=".7"/><text x="480" y="77" text-anchor="middle" style="fill:#fff">pooled metal account: 1,250.000 oz</text>
      <text x="480" y="140" text-anchor="middle">A claim on the bank for ounces</text><text x="480" y="160" text-anchor="middle">Cheap, liquid, settles in London clearing</text><text x="480" y="180" text-anchor="middle">Unsecured creditor if the bank fails</text></svg>`;
  };
  V.structure = () => {
    const c = C(), pts = [[0, 60], [1, 120], [2, 90], [3, 160], [4, 125], [5, 200], [6, 170], [7, 150], [8, 175], [9, 140], [10, 165], [11, 135], [12, 160]];
    const X = i => 30 + i * 48, Y = v => 230 - v;
    return `<svg class="ch" viewBox="0 0 640 250" role="img" aria-label="Market structure"><rect x="${X(6) - 10}" y="${Y(180)}" width="300" height="50" fill="${c.mid}" opacity=".15"/><text x="${X(9)}" y="${Y(185)}" text-anchor="middle">Range: fade the edges</text>
      <path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join('')}" stroke="${c.navy}" stroke-width="2.4" fill="none"/>
      ${[[1, 'HH'], [2, 'HL'], [3, 'HH'], [4, 'HL'], [5, 'HH']].map(q => `<text x="${X(q[0])}" y="${Y(pts[q[0]][1]) + (q[1] === 'HL' ? 18 : -8)}" text-anchor="middle" style="fill:${c.gold};font-weight:700">${q[1]}</text>`).join('')}
      <rect x="${X(0) - 10}" y="${Y(75)}" width="120" height="26" fill="${c.good}" opacity=".18"/><text x="${X(1)}" y="${Y(48)}" text-anchor="middle">Demand zone (weekly)</text>
      <text x="${X(2.5)}" y="${Y(215)}" text-anchor="middle" style="fill:${c.teal}">Impulse: higher highs (HH) and higher lows (HL)</text></svg>`;
  };
  V.lending = () => {
    const c = C(), B = (x, y, t, col) => `<rect x="${x}" y="${y}" width="140" height="40" rx="8" fill="${col}"/><text x="${x + 70}" y="${y + 25}" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:12px">${t}</text>`;
    return `<svg class="ch" viewBox="0 0 640 210" role="img" aria-label="Lending chain">${B(10, 20, 'Central bank', c.gold)}${B(250, 20, 'Bullion bank', c.navy)}${B(490, 20, 'Miner, refiner, jeweller', c.teal)}${B(250, 130, 'Market: sells spot', c.blue)}
      <text x="210" y="35" text-anchor="middle">lends gold</text><line x1="150" y1="40" x2="250" y2="40" stroke="${c.gold}" stroke-width="2"/><text x="445" y="35" text-anchor="middle">on-lends or consigns</text><line x1="390" y1="40" x2="490" y2="40" stroke="${c.gold}" stroke-width="2"/>
      <line x1="320" y1="60" x2="320" y2="130" stroke="${c.gold}" stroke-width="2"/><text x="330" y="100">or sells spot and buys forward to hedge</text><text x="320" y="200" text-anchor="middle">The lease rate is the rent on metal; the swap rate is the dollar rate minus that rent.</text></svg>`;
  };

  /* ===================== CRUDE OIL (Volume V, Chapter 1) ===================== */
  const BR = 84.78, WT = 77.52;
  W.units_oil = (h, p) => {
    const u = build(h, 'Energy unit converter', [
      { k: 'q', l: 'Quantity', type: 'num', v: 1000000 },
      { k: 'u', l: 'Unit', type: 'sel', v: 'bbl', o: [['bbl', 'Barrels'], ['m3', 'Cubic metres'], ['t', 'Tonnes of crude (7.33 bbl/t)'], ['gal', 'US gallons'], ['bd', 'Barrels a day for a year']] },
      { k: 'px', l: 'Price, $ a barrel', min: 20, max: 160, s: .01, v: BR }], { ev: true, d: 'One barrel is 42 US gallons or 158.987 litres. One cubic metre is 6.2898 barrels. A tonne of average crude is about 7.33 barrels (lighter crude has more barrels per tonne). A barrel of oil is about 5.8 million British thermal units (MMBtu).' });
    const B = { bbl: 1, m3: 6.2898, t: 7.33, gal: 1 / 42, bd: 365 };
    u.on(v => { const b = v.q * B[v.u];
      u.out([[f(b, 0), 'barrels'], [f(b / 6.2898, 0), 'cubic metres'], [f(b / 7.33, 0), 'tonnes (average crude)'], [f(b * 42, 0), 'US gallons'], [f(b * 5.8 / 1e6, 2) + 'm', 'MMBtu of energy'], [usd(b * v.px / 1e6, 1) + 'm', 'value at the price set'], [f(b / 2e6, 2), 'VLCC cargoes (2 mb each)'], [f(b / 1000, 0), 'CL or Brent futures (1,000 bbl)']]);
      u.verdict(`At $${f(v.px, 2)} a barrel, one tonne is worth about ${usd(v.px * 7.33)} and one MMBtu about ${usd(v.px / 5.8, 2)}. That last number is how oil is compared with gas.`); });
  };
  W.api = (h) => {
    const u = build(h, 'API gravity and barrels per tonne', [{ k: 'sg', l: 'Specific gravity at 60°F', min: .78, max: 1.02, s: .001, v: .827 }, { k: 's', l: 'Sulphur, % by weight', min: 0, max: 5, s: .01, v: .4 }], { ev: true, d: 'API = 141.5 ÷ specific gravity − 131.5. Above 31.1 is light, below 22.3 heavy; under 0.5% sulphur is sweet, above it sour. Barrels per tonne = 1 ÷ (specific gravity × 0.159).' });
    u.on(v => { const api = 141.5 / v.sg - 131.5, bpt = 1 / (v.sg * .158987); const cls = (api > 31.1 ? 'Light' : api < 22.3 ? 'Heavy' : 'Medium') + ', ' + (v.s < .5 ? 'sweet' : 'sour');
      const near = [['WTI', 40, .3], ['Brent', 38, .4], ['Murban', 40, .8], ['Dubai', 31, 2], ['Arab Light', 33, 1.8], ['Urals', 31, 1.7], ['Maya', 22, 3.4], ['WCS', 20.5, 3.5]].map(g => [g[0], Math.hypot((g[1] - api) / 10, g[2] - v.s)]).sort((a, b) => a[1] - b[1])[0][0];
      u.out([[f(api, 1) + '°', 'API gravity'], [cls, 'classification'], [f(bpt, 2), 'barrels per tonne'], [near, 'closest benchmark grade']]);
      u.verdict(api < 22.3 || v.s > 2 ? 'Heavy or sour: trades at a discount and needs a complex refinery with a coker and desulphurisation.' : 'Light and sweet: yields more gasoline and diesel from a simple refinery, so it earns a premium.'); });
  };
  W.formula = (h) => {
    const u = build(h, 'Cargo formula price', [{ k: 'fut', l: 'Brent futures, $ a barrel', min: 40, max: 150, s: .01, v: BR }, { k: 'dfl', l: 'Dated-to-frontline (physical premium), $', min: -3, max: 36, s: .01, v: 10.61 }, { k: 'diff', l: 'Grade differential, $', min: -10, max: 5, s: .05, v: .8 }, { k: 'kb', l: 'Cargo, thousand barrels', min: 100, max: 2000, s: 50, v: 600 }], { ev: true, d: 'Price = Dated Brent average over the pricing window + the agreed differential. Dated = futures + the DFL. On 8 December 2026 the DFL was $10.61, against a record $35.41 on 7 April. The seller only negotiates the differential; the benchmark does the rest.' });
    u.on(v => { const dated = v.fut + v.dfl, px = dated + v.diff, inv = px * v.kb * 1000;
      u.out([[usd(dated, 2), 'Dated Brent'], [usd(px, 2), 'cargo price a barrel'], [usd(inv / 1e6, 1) + 'm', 'invoice'], [usd(v.kb * 1000 * 1 / 1e6, 2) + 'm', 'value of $1 on the differential']]);
      u.verdict(`A $1 move in Dated across the five pricing days changes the invoice by ${usd(v.kb * 1000 / 1e6, 2)}m. That is why sellers hedge the pricing window with CFDs.`); });
  };
  W.oilcontract = (h) => {
    const u = build(h, 'CL and Brent contract and margin', [{ k: 'c', l: 'Contract', type: 'sel', v: 'cl', o: [['cl', 'NYMEX WTI (CL)'], ['b', 'ICE Brent (B)'], ['mcl', 'Micro WTI (MCL, 100 bbl)']] }, { k: 'n', l: 'Contracts', min: 1, max: 200, s: 1, v: 10 }, { k: 'px', l: 'Entry price, $', min: 40, max: 150, s: .01, v: WT }, { k: 'mv', l: 'Price move, $', min: -15, max: 15, s: .01, v: -1.5 }], { ev: true, d: 'CL and Brent are 1,000 barrels; a $0.01 tick is worth $10. Initial margin: CL about $9,248.80 (FrontMonth), Brent about $12,228 (ICE); maintenance is roughly 91% of initial.' });
    const M = { cl: [1000, 9248.8], b: [1000, 12228], mcl: [100, 924.88] };
    u.on(v => { const [q, im] = M[v.c], not = v.n * q * v.px, pl = v.n * q * v.mv, mm = im * .91, buf = (im - mm) / q;
      u.out([[usd(not), 'notional'], [usd(v.n * im), 'initial margin'], [f(not / (v.n * im), 1) + '×', 'leverage'], [usd(pl), 'variation margin today', pl < 0 ? 'down' : 'up'], [usd(buf, 2), 'adverse move before a margin call']]);
      u.verdict(-v.mv > buf ? `A ${usd(-v.mv, 2)} fall breaches maintenance: you must wire ${usd(-pl)} by the next morning to restore initial margin.` : 'Inside the buffer: no call yet. The cash still moves daily.'); });
  };
  W.balance_oil = (h) => {
    const u = build(h, 'Balance to stocks to curve', [{ k: 'sup', l: 'Supply, mb/d', min: 98, max: 112, s: .1, v: 106.9 }, { k: 'dem', l: 'Demand, mb/d', min: 98, max: 112, s: .1, v: 104.4 }, { k: 'q', l: 'Quarters', min: 1, max: 8, s: 1, v: 4 }, { k: 'stk', l: 'OECD stocks now, mb', min: 2600, max: 3200, s: 10, v: 2800 }], { ev: true, d: 'Surplus × days = stock build. Each 100 mb of OECD stocks above the five-year average has historically moved Brent M1–M12 roughly $2–3 toward contango (illustrative rule of thumb). The IEA sees a 2.5 mb/d surplus in 2027.' });
    u.on(v => { const bal = v.sup - v.dem, days = v.q * 91.25, bld = bal * days, ns = v.stk + bld, sp = 11.06 - bld / 100 * 2.5;
      u.out([[sgn(bal, 1) + ' mb/d', 'balance'], [sgn(bld, 0) + ' mb', 'stock change'], [f(ns, 0) + ' mb', 'stocks at the end'], [sgn(sp, 2), 'implied Brent M1–M12, $', sp < 0 ? 'down' : 'up']]);
      u.verdict(sp < 0 ? 'The curve flips into contango: storage pays, prompt barrels lose their premium and carry traders return.' : 'Backwardation survives: inventories stay tight enough to keep prompt barrels at a premium.'); });
  };
  W.crack = (h) => {
    const u = build(h, '3-2-1 crack spread', [{ k: 'c', l: 'WTI, $ a barrel', min: 40, max: 150, s: .01, v: WT }, { k: 'g', l: 'RBOB gasoline, $ a gallon', min: 1, max: 5, s: .0001, v: 2.3633 }, { k: 'ho', l: 'Heating oil, $ a gallon', min: 1, max: 6, s: .0001, v: 3.2269 }, { k: 'cost', l: 'Refinery cash cost, $ a barrel', min: 2, max: 10, s: .5, v: 5 }], { ev: true, d: 'Products are quoted in cents a gallon: multiply by 42 for a barrel. 3-2-1 = (2 × gasoline + 1 × diesel − 3 × crude) ÷ 3. On 11 December 2026 it was about $33.85 (Arc Research).' });
    u.on(v => { const g = v.g * 42, d = v.ho * 42, c321 = (2 * g + d - 3 * v.c) / 3;
      u.out([[usd(g - v.c, 2), 'gasoline crack'], [usd(d - v.c, 2), 'diesel crack'], [usd(c321, 2), '3-2-1 crack'], [usd(c321 - v.cost, 2), 'margin after cash cost'], [usd((c321 - v.cost) * 180000 * 365 / 1e9, 2) + 'bn', 'a year at 180 kb/d']]);
      u.verdict(c321 > 25 ? 'Very strong margins: refiners run flat out and bid for crude, which supports the crude price itself.' : c321 < 10 ? 'Weak margins: run cuts are coming, which is bearish for crude.' : 'Normal margins.'); });
  };
  W.carry_oil = (h) => {
    const u = build(h, 'Storage, carry and roll yield', [{ k: 'm1', l: 'Front month, $', min: 20, max: 150, s: .01, v: BR }, { k: 'sp', l: 'M1 − M6 spread, $ (+ is backwardation)', min: -20, max: 20, s: .01, v: 6.38 }, { k: 'st', l: 'Storage, $ a barrel a month', min: .2, max: 3, s: .05, v: .5 }, { k: 'r', l: 'Funding rate, %', min: 0, max: 8, s: .05, v: 4.4 }, { k: 'fr', l: 'Floating storage, $ a barrel a month', min: .5, max: 5, s: .1, v: 2.2 }], { ev: true, d: 'Full carry for five months = storage + funding. If the contango is wider than full carry, buy spot, store and sell forward. Brent M1–M6 was +$6.38 on 11 December 2026 (Crude Oracle): deep backwardation, so nobody is paid to store.' });
    u.on(v => { const m6 = v.m1 - v.sp, carry = 5 * v.st + v.m1 * v.r / 100 * 5 / 12, pnl = -v.sp - carry, pnlf = -v.sp - 5 * v.fr - v.m1 * v.r / 100 * 5 / 12, ry = v.sp / v.m1 * 12 / 5 * 100;
      u.out([[usd(m6, 2), 'sixth month'], [usd(carry, 2), 'full carry onshore, 5 months'], [usd(pnl, 2), 'cash-and-carry onshore', pnl > 0 ? 'up' : 'down'], [usd(pnlf, 2), 'cash-and-carry on a tanker', pnlf > 0 ? 'up' : 'down'], [sgn(ry, 1) + '%', 'annualised roll yield for a long']]);
      u.chart(plot({ h: 200, series: [{ pts: [0, 1, 2, 3, 4, 5].map(i => [i + 1, v.m1 - v.sp * i / 5]), c: C().navy, l: 'Futures curve' }, { pts: [0, 1, 2, 3, 4, 5].map(i => [i + 1, v.m1 + (v.st + v.m1 * v.r / 1200) * i]), c: C().gold, dash: '5 4', l: 'Full-carry line' }], legend: 1, xl: 'month', yf: x => '$' + f(x, 0), alt: 'Curve versus full carry' }));
      u.verdict(pnl > 0 ? 'Contango wider than full carry: storage arbitrage is open. Tanks fill first, then tankers.' : 'The curve pays a long to hold and a storer nothing. Inventories are drawn down.'); });
  };
  W.sizing_oil = (h) => {
    const u = build(h, 'Volatility-based position size', [{ k: 'lim', l: 'Daily risk limit, $', type: 'num', v: 100000 }, { k: 'vol', l: 'Implied volatility (OVX), %', min: 15, max: 120, s: .5, v: 40.11 }, { k: 'px', l: 'WTI, $', min: 20, max: 150, s: .01, v: WT }, { k: 'sd', l: 'Standard deviations accepted', min: 1, max: 3, s: .5, v: 2 }], { ev: true, d: 'Daily move = price × volatility ÷ √252. Contracts = limit ÷ (standard deviations × daily move × 1,000 barrels). OVX was 40.11 on 11 December 2026.' });
    u.on(v => { const dm = v.px * v.vol / 100 / Math.sqrt(252), n = v.lim / (v.sd * dm * 1000);
      u.out([[usd(dm, 2), 'typical daily move a barrel'], [f(n, 1), 'contracts allowed'], [f(n * 1000 / 1e3, 0) + ' kb', 'barrels'], [usd(n * 1000 * v.px / 1e6, 2) + 'm', 'notional']]);
      u.verdict(`If OVX doubles to ${f(v.vol * 2, 0)}, the same limit allows ${f(n / 2, 1)} contracts. Volatility, not conviction, sets the size.`); });
  };
  W.arb = (h) => {
    const u = build(h, 'US Gulf to Rotterdam arbitrage', [{ k: 'wti', l: 'WTI Houston, $', min: 40, max: 150, s: .01, v: WT + 1 }, { k: 'pipe', l: 'Pipeline and terminal from Cushing, $', min: 0, max: 3, s: .05, v: 0 }, { k: 'fr', l: 'Freight to Rotterdam, $ a barrel', min: 1, max: 15, s: .05, v: 4 }, { k: 'ins', l: 'Insurance, losses, finance, $', min: 0, max: 3, s: .05, v: .9 }, { k: 'dated', l: 'Dated Brent delivered, $', min: 40, max: 160, s: .01, v: 95.39 }, { k: 'q', l: 'Quality adjustment vs Brent, $', min: -3, max: 3, s: .05, v: 0 }], { ev: true, d: 'Arb = delivered value − (origin price + logistics). The window is open when the margin beats the risk premium a trader demands, usually $1 or more. Brent–WTI was $7.26 on 14 December 2026.' });
    u.on(v => { const cost = v.wti + v.pipe + v.fr + v.ins, val = v.dated + v.q, m = val - cost;
      u.out([[usd(cost, 2), 'delivered cost'], [usd(val, 2), 'delivered value'], [usd(m, 2), 'arbitrage margin', m > 0 ? 'up' : 'down'], [usd(m * 700000 / 1e6, 2) + 'm', 'on a 700 kb Aframax']]);
      u.verdict(m > 1 ? 'Open: US crude flows east. Watch WTI firm against Brent as cargoes are booked, which closes the window.' : 'Shut: barrels stay at home and US stocks build.'); });
  };
  W.freight = (h) => {
    const u = build(h, 'Worldscale to dollars a barrel', [{ k: 'ws', l: 'Worldscale points', min: 30, max: 1200, s: 5, v: 975 }, { k: 'flat', l: 'Flat rate, $ a tonne', min: 5, max: 40, s: .05, v: 19.6 }, { k: 'bpt', l: 'Barrels per tonne', min: 6.8, max: 7.8, s: .01, v: 7.33 }, { k: 'kb', l: 'Cargo, thousand barrels', min: 300, max: 2100, s: 50, v: 2000 }, { k: 'days', l: 'Voyage days', min: 10, max: 60, s: 1, v: 50 }], { ev: true, d: 'Freight $/t = flat rate × WS ÷ 100. Divide by barrels per tonne for $/bbl. TD3C (Gulf to China, VLCC) was WS975 on 11 December 2026, about $1.035m a day on time-charter-equivalent terms (Baltic Exchange).' });
    u.on(v => { const t = v.flat * v.ws / 100, b = t / v.bpt, tot = b * v.kb * 1000;
      u.out([[usd(t, 2), 'dollars a tonne'], [usd(b, 2), 'dollars a barrel'], [usd(tot / 1e6, 1) + 'm', 'freight for the cargo'], [usd(tot / v.days / 1e3, 0) + 'k', 'gross a day (before fuel and port costs)']]);
      u.verdict(b > 10 ? 'Freight is now a big share of the delivered price: arbitrage windows shut and Atlantic crude backs away from Asia.' : 'Freight is a normal cost and does not decide where barrels go.'); });
  };
  W.options_oil = (h, p) => {
    const u = build(h, 'Oil options: Black-76 pricer and payoffs', [{ k: 'st', l: 'Strategy', type: 'sel', v: 'sd', o: [['c', 'Long call'], ['p', 'Long put'], ['sd', 'Long at-the-money straddle'], ['cs', 'Call spread 90/110 (C4 airline)'], ['pp', 'Put at $65 (C5 sovereign)']] }, { k: 'F', l: 'Futures, $', min: 30, max: 150, s: .01, v: BR }, { k: 'v', l: 'Implied volatility, %', min: 15, max: 120, s: .5, v: 40 }, { k: 'd', l: 'Days to expiry', min: 5, max: 365, s: 1, v: 91 }], { ev: true, d: 'Black-76 prices options on futures. Straddle ≈ 0.8 × F × σ × √T. Oil skew is usually to puts for producers, but flips to calls in supply shocks such as 2026.' });
    const bs = (F, K, s, T, cp) => { const d1 = (Math.log(F / K) + s * s * T / 2) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T), df = Math.exp(-.043 * T); return cp > 0 ? df * (F * N(d1) - K * N(d2)) : df * (K * N(-d2) - F * N(-d1)); };
    u.on(v => { const T = v.d / 365, s = v.v / 100, F = v.F; let legs;
      if (v.st === 'c') legs = [[1, F, 1]]; else if (v.st === 'p') legs = [[-1, F, 1]]; else if (v.st === 'sd') legs = [[1, F, 1], [-1, F, 1]]; else if (v.st === 'cs') legs = [[1, 90, 1], [1, 110, -1]]; else legs = [[-1, 65, 1]];
      const prem = legs.reduce((a, l) => a + l[2] * bs(F, l[1], s, T, l[0]), 0);
      const pay = x => legs.reduce((a, l) => a + l[2] * Math.max(0, l[0] * (x - l[1])), 0) - prem;
      const pts = []; for (let x = F * .4; x <= F * 1.6; x += F / 60) pts.push([x, pay(x)]);
      u.out([[usd(prem, 2), 'premium a barrel'], [usd(prem * 1000, 0), 'per 1,000-barrel contract'], [usd(.8 * F * s * Math.sqrt(T), 2), 'straddle rule of thumb'], [usd(F * s * Math.sqrt(T), 2), 'one standard deviation to expiry']]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, l: 'Profit at expiry' }], vlines: [[F, 'futures']], xl: '$ a barrel at expiry', yf: x => '$' + f(x, 0), alt: 'Option payoff' }));
      u.verdict(v.st === 'pp' ? 'This is the Andina trade: a floor at $65 for the budget, paid upfront, with all the upside kept.' : v.st === 'cs' ? 'The airline caps fuel between $90 and $110 and pays less than for an outright call, but is exposed above $110.' : 'Premium buys convexity. Time decay is the rent.'); });
  };
  W.threeway = (h) => {
    const u = build(h, 'Producer three-way collar', [{ k: 'sp', l: 'Sold put, $', min: 30, max: 70, s: 1, v: 55 }, { k: 'bp', l: 'Bought put, $', min: 40, max: 80, s: 1, v: 65 }, { k: 'sc', l: 'Sold call, $', min: 60, max: 120, s: 1, v: 82 }, { k: 'x', l: 'WTI at settlement, $', min: 20, max: 140, s: .5, v: 48 }, { k: 'kb', l: 'Hedged, thousand barrels a month', min: 50, max: 1000, s: 10, v: 300 }], { ev: true, d: 'C1, Mesa Verde: buy a $65 put, sell a $55 put and an $82 call, for zero premium. Between $55 and $65 the floor works; below $55 the producer is unhedged again. That is the 2014–16 and 2020 trap.' });
    u.on(v => { const hp = x => Math.max(0, v.bp - x) - Math.max(0, v.sp - x) - Math.max(0, x - v.sc); const pts = []; for (let x = 20; x <= 140; x += 1) pts.push([x, x + hp(x)]);
      u.out([[usd(hp(v.x), 2), 'hedge pay-off a barrel', hp(v.x) >= 0 ? 'up' : 'down'], [usd(v.x + hp(v.x), 2), 'realised price'], [usd(hp(v.x) * v.kb * 1000 / 1e6, 2) + 'm', 'hedge cash a month']]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, l: 'Realised price' }, { pts: [[20, 20], [140, 140]], c: C().muted, dash: '4 4', l: 'Unhedged' }], legend: 1, vlines: [[v.x, 'settle']], xl: 'WTI, $', yf: x => '$' + f(x, 0), alt: 'Three-way payoff' }));
      u.verdict(v.x < v.sp ? `Below the sold put: protection is capped at ${usd(v.bp - v.sp)} a barrel, so the producer realises only ${usd(v.x + v.bp - v.sp, 2)}.` : v.x > v.sc ? 'Above the call: upside is given away.' : 'Inside the structure: the floor is doing its job.'); });
  };
  W.cot_oil = (h) => {
    const u = build(h, 'Positioning gauge (Brent and WTI)', [{ k: 'mm', l: 'Brent managed money net long, lots', min: -50000, max: 400000, s: 1000, v: 140012 }, { k: 'lo', l: '3-year low, lots', type: 'num', v: 100000 }, { k: 'hi', l: '3-year high, lots', type: 'num', v: 330000 }, { k: 'w', l: 'WTI managed money net, thousand lots', min: -100, max: 300, s: .5, v: -5.92 }], { ev: true, d: 'ICE Brent managed money net long was 140,012 lots, down from 175,264 (Entelera). WTI money managers were net short 5,920 lots (MetalPilot), mid-December 2026.' });
    u.on(v => { const pct = 100 * (v.mm - v.lo) / (v.hi - v.lo);
      u.out([[f(pct, 0) + '%', 'Brent position in its 3-year range'], [f(v.mm / 1000, 0) + ' mb', 'Brent net long in barrels'], [usd(v.mm * 1000 * BR / 1e9, 1) + 'bn', 'value of the net long'], [sgn(v.w, 1) + 'k', 'WTI net']]);
      u.chart(`<div class="gauge" style="height:.8rem;margin:1rem 0 .3rem"><i style="left:calc(${Math.max(0, Math.min(100, pct))}% - .1rem);height:1.3rem"></i></div><p class="tiny muted">Light on the left · crowded long on the right</p>`);
      u.verdict(pct < 25 ? 'Funds are light while prices are high: the war premium is held by physical players, not speculators. Short-covering risk is low and new buying is possible.' : pct > 80 ? 'Crowded: a ceasefire headline could trigger liquidation.' : 'Middle of the range.'); });
  };
  W.regress_oil = (h) => {
    const u = build(h, 'Fair value: spreads on inventories', [{ k: 'inv', l: 'OECD stocks vs five-year average, mb', min: -200, max: 300, s: 5, v: -60 }, { k: 'b', l: 'Slope, $ of M1–M12 per 100 mb', min: 1, max: 5, s: .1, v: 2.5 }, { k: 'act', l: 'Actual Brent M1–M12, $', min: -15, max: 25, s: .01, v: 11.06 }], { d: 'Regress the Brent 1–12 spread on the inventory gap to its five-year average. The residual is the risk premium the model cannot explain: in 2026 that is mostly the Hormuz war premium. Coefficients are illustrative.' });
    u.on(v => { const fv = -v.inv / 100 * v.b + 1, res = v.act - fv; const pts = []; for (let x = -200; x <= 300; x += 10) pts.push([x, -x / 100 * v.b + 1]);
      u.out([[sgn(fv, 2), 'model spread, $'], [sgn(res, 2), 'residual (risk premium), $', res > 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy, l: 'Model' }], dots: [[v.inv, v.act, C().gold, 5, 'today']], legend: 1, xl: 'stocks vs average, mb', yf: x => '$' + f(x, 0), alt: 'Spread regression' }));
      u.verdict(Math.abs(res) > 4 ? 'A large residual: the spread is pricing something stocks do not show, such as a supply risk. It can vanish fast if the risk fades.' : 'Spreads are close to what stocks justify.'); });
  };
  W.blend = (h) => {
    const u = build(h, 'Sulphur blending', [{ k: 'a', l: 'Component A sulphur, %', min: 0, max: 4, s: .01, v: .3 }, { k: 'b', l: 'Component B sulphur, %', min: 0, max: 4, s: .01, v: 2.5 }, { k: 'spec', l: 'Specification limit, %', min: .1, max: 3.5, s: .01, v: .5 }, { k: 'pa', l: 'A price, $', min: 40, max: 150, s: .1, v: 92 }, { k: 'pb', l: 'B price, $', min: 40, max: 150, s: .1, v: 82 }, { k: 'pr', l: 'Blend sale price, $', min: 40, max: 150, s: .1, v: 92.5 }], { d: 'Linear blend: sulphur of mix = share of B × S(B) + share of A × S(A). Maximise the cheap component until you touch the limit, never past it. Off-spec cargoes are rejected or heavily discounted.' });
    u.on(v => { const x = Math.max(0, Math.min(1, (v.spec - v.a) / (v.b - v.a || 1e-9))), cost = (1 - x) * v.pa + x * v.pb, m = v.pr - cost;
      u.out([[f(x * 100, 1) + '%', 'maximum share of B'], [usd(cost, 2), 'blend cost'], [usd(m, 2), 'margin a barrel', m > 0 ? 'up' : 'down'], [usd(m * 1e6 / 1e6, 2) + 'm', 'on a 1 mb cargo']]);
      u.verdict('Give away no quality: every 0.01% of sulphur under the limit is margin left on the table.'); });
  };
  W.var_oil = (h) => {
    const u = build(h, 'Oil book value at risk', [{ k: 'mb', l: 'Net position, million barrels', min: -10, max: 10, s: .1, v: 1 }, { k: 'px', l: 'WTI, $', min: 20, max: 150, s: .01, v: WT }, { k: 'vol', l: 'Volatility, %', min: 15, max: 120, s: .5, v: 40.11 }, { k: 'h', l: 'Holding period, days', min: 1, max: 10, s: 1, v: 1 }, { k: 'cl', l: 'Confidence', type: 'sel', v: '2.326', o: [['1.645', '95%'], ['2.326', '99%']] }], { ev: true, d: 'Parametric VaR = z × position × price × σ × √(days ÷ 252). On 1 mb of WTI at 40% volatility, one-day 99% VaR is about $4.6m. Stress: the 20 April 2020 front month fell $55.90 in a day, a 300-sigma event under normal assumptions.' });
    u.on(v => { const z = +v.cl, vr = z * Math.abs(v.mb) * 1e6 * v.px * v.vol / 100 * Math.sqrt(v.h / 252);
      u.out([[usd(vr / 1e6, 2) + 'm', 'VaR'], [usd(vr / z * 2.5 / 1e6 * 1.3, 2) + 'm', 'expected shortfall (approximate)'], [usd(Math.abs(v.mb) * 55.9, 1) + 'm', 'April 2020 one-day stress']]);
      u.verdict('VaR tells you a normal bad day. The stress line tells you the day that ends careers. Limit both.'); });
  };
  W.expiry = (h) => {
    const u = build(h, 'Expiry squeeze: April 2020', [{ k: 'cap', l: 'Spare Cushing storage, mb', min: 0, max: 30, s: .5, v: 4 }, { k: 'oi', l: 'Open long interest near expiry, mb', min: 0, max: 40, s: .5, v: 13 }, { k: 'days', l: 'Days to last trade', min: 0, max: 5, s: 1, v: 1 }], { ev: true, d: 'On 20 April 2020 the May WTI contract settled at −$37.63 with Cushing near full. Longs who could not take delivery had to pay someone to take their barrels. Bank of China\u2019s Yuan You Bao retail product was one of them.' });
    u.on(v => { const exc = Math.max(0, v.oi - v.cap), stress = exc / Math.max(1, v.days + 1), px = 18 - stress * 4.3;
      u.out([[f(exc, 1) + ' mb', 'barrels with nowhere to go'], [usd(px, 2), 'stylised settlement price', px < 0 ? 'down' : 'up'], [usd(Math.min(0, px - 18) * 1000, 0), 'loss a contract from $18']]);
      u.verdict(px < 0 ? 'Negative price: physical storage, not opinion, sets the final print. Never hold a physically settled contract into expiry without a tank.' : 'Enough storage: the contract converges to physical value.'); });
  };
  W.stackroll = (h) => {
    const u = build(h, 'Stack-and-roll cash drain', [{ k: 'mb', l: 'Stacked position, million barrels', min: 10, max: 200, s: 5, v: 160 }, { k: 'ct', l: 'Monthly contango per roll, $', min: 0, max: 2, s: .05, v: .5 }, { k: 'drop', l: 'Price fall, $', min: 0, max: 15, s: .5, v: 4 }, { k: 'cap', l: 'Funding lines, $m', min: 100, max: 3000, s: 50, v: 900 }], { ev: true, d: 'Metallgesellschaft (1993) sold ten-year fixed-price oil and hedged with front-month futures. When prices fell and the curve went into contango, futures lost cash every month while the matching gains sat in contracts years away. The board unwound at a loss of about $1.3bn.' });
    u.on(v => { const roll = v.mb * v.ct, vm = v.mb * v.drop, m = Math.ceil(Math.max(0, v.cap - vm) / Math.max(roll, 1e-9));
      u.out([[usd(roll, 0) + 'm', 'cash lost on each monthly roll'], [usd(vm, 0) + 'm', 'variation margin from the price fall'], [isFinite(m) ? f(m, 0) + ' months' : '–', 'until funding runs out']]);
      u.verdict(vm > v.cap ? 'Funding is gone on day one: the hedge is economically sound and still bankrupts you. Hedge cash flow, not just value.' : 'Survivable for now, but every month of contango drains the lines.'); });
  };

  /* ===================== GOLD: fix auction, average-price swap, structure-based QIS ===================== */
  W.fixauction = (h) => {
    const u = build(h, 'LBMA Gold Price auction simulator', [{ k: 'b', l: 'Buy orders at the opening price, thousand oz', min: 20, max: 300, s: 1, v: 92 }, { k: 'sl', l: 'Sell orders at the opening price, thousand oz', min: 20, max: 300, s: 1, v: 61 }, { k: 'k', l: 'Order response, thousand oz per $1 move', min: 1, max: 20, s: .5, v: 6.5 }, { k: 'st', l: 'Chair\u2019s first price step, $', min: .25, max: 5, s: .25, v: 2 }, { k: 'tol', l: 'Imbalance tolerance, thousand oz', min: 2, max: 20, s: 1, v: 10 }, { k: 'dp', l: 'Direct participants', min: 3, max: 18, s: 1, v: 15 }, { k: 'p0', l: 'Opening price, $', min: 2000, max: 5000, s: .25, v: 3680 }],
      { ev: true, d: 'Each round lasts 30 seconds. If net buying or selling exceeds the tolerance (normally 10,000 oz), the price moves and a new round starts; otherwise the price is struck and the residual is shared equally among direct participants (IBA). Order response is illustrative: as the price rises, buyers cut and sellers add.' });
    u.on(v => { let p = v.p0, step = v.st, last = 0, rounds = []; for (let r = 1; r <= 25; r++) { const dlt = p - v.p0, B = Math.max(0, v.b - v.k / 2 * dlt), S = Math.max(0, v.sl + v.k / 2 * dlt), I = B - S; rounds.push([r, I, p, B, S]); if (Math.abs(I) <= v.tol) break; const sg = Math.sign(I); if (last && sg !== last) step = Math.max(.05, step / 2); last = sg; p += sg * step; }
      const fin = rounds[rounds.length - 1], ok = Math.abs(fin[1]) <= v.tol;
      u.out([[ok ? usd(fin[2], 2) : 'not struck', 'LBMA Gold Price', ok ? 'up' : 'down'], [f(rounds.length, 0), 'rounds'], [f(rounds.length * 30 / 60, 1) + ' min', 'auction length'], [sgn(fin[1], 1) + 'k oz', 'final imbalance'], [f(Math.abs(fin[1]) * 1000 / v.dp, 0) + ' oz', 'residual per direct participant'], [usd(Math.abs(fin[1]) * 1000 / v.dp * fin[2] / 1e6, 2) + 'm', 'metal per participant']]);
      u.chart(plot({ h: 220, series: [{ pts: rounds.map(r => [r[0], r[1]]), c: C().navy, l: 'Imbalance, thousand oz' }], bars: rounds.map(r => [r[0], r[1], Math.abs(r[1]) <= v.tol ? C().good : C().gold, 9]), hlines: [[v.tol, '+tolerance'], [-v.tol, '\u2212tolerance']], ys: [v.tol * 1.3, -v.tol * 1.3], xl: 'Round', xr: [.5, rounds.length + .5], xt: Math.min(10, rounds.length), yf: x => f(x, 0), alt: 'Auction imbalance by round' }) + `<div class="tblwrap"><table class="t"><thead><tr><th>Round</th><th>Price</th><th>Buy, k oz</th><th>Sell, k oz</th><th>Imbalance</th></tr></thead><tbody>${rounds.map(r => `<tr><td>${r[0]}</td><td>${usd(r[2], 2)}</td><td>${f(r[3], 1)}</td><td>${f(r[4], 1)}</td><td>${sgn(r[1], 1)}</td></tr>`).join('')}</tbody></table></div>`);
      u.verdict(!ok ? 'No clearing within 25 rounds: IBA would extend or suspend the auction. In practice a large one-sided order is what makes auctions run long.' : rounds.length > 8 ? 'A long auction: a large one-sided order, often an ETF or a central bank, is moving the price. Typical gold auctions take about 5 rounds in the morning and 6\u20137 in the afternoon.' : 'A normal auction. A client who traded at the fix got exactly this price, with no slippage against the benchmark.'); });
  };
  W.apswap = (h) => {
    const u = build(h, 'Average-price swap on the LBMA PM (G9)', [{ k: 'K', l: 'Fixed price, $/oz', min: 2500, max: 5000, s: 1, v: 3700 }, { k: 'oz', l: 'Ounces a month', min: 1000, max: 100000, s: 1000, v: 30000 }, { k: 'A', l: 'Monthly average of PM prices, $/oz', min: 2500, max: 5000, s: 1, v: 3785 }, { k: 'mo', l: 'Months', min: 1, max: 24, s: 1, v: 12 }, { k: 'm', l: 'Bank margin, $/oz', min: 0, max: 5, s: .1, v: 1.5 }, { k: 'bd', l: 'Business days in the month', min: 18, max: 23, s: 1, v: 21 }],
      { d: 'The client pays the fixed price and receives the monthly average of daily LBMA Gold Price PM prints, cash-settled. The bank hedges by trading a slice at every PM fix, so its hedge rolls off exactly as the average sets. Fictional client; realistic sizes.' });
    u.on(v => { const cf = (v.A - v.K) * v.oz; const pts = []; for (let a = v.K - 600; a <= v.K + 600; a += 20) pts.push([a, (a - v.K) * v.oz / 1e6]);
      u.out([[usd(cf / 1e6, 2) + 'm', cf >= 0 ? 'bank pays the client this month' : 'client pays the bank this month', cf >= 0 ? 'up' : 'down'], [usd(v.K, 0), 'jeweller\u2019s effective metal cost'], [f(v.oz / v.bd, 0) + ' oz', 'bank hedge traded at each PM fix'], [usd(v.m * v.oz * v.mo / 1e3, 0) + 'k', 'bank margin over the life'], [usd(v.oz * v.mo * v.K / 1e9, 2) + 'bn', 'total notional']]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, l: 'Monthly swap cash to client, $m' }], dots: [[v.A, cf / 1e6, C().gold, 5, 'this month']], vlines: [[v.K, 'fixed']], xl: 'Monthly average PM, $/oz', yf: x => '$' + f(x, 1) + 'm', alt: 'Average-price swap payoff' }));
      u.verdict('Swap plus physical purchases at the fix equals a fixed cost of ' + usd(v.K) + ' an ounce. If the jeweller\u2019s sales fall and it buys less metal than the swap covers, it becomes a speculator on the excess.'); });
  };
  W.session = (h) => {
    const u = build(h, 'Overnight versus day: is the edge tradeable?', [{ k: 'g', l: 'Average overnight gain, $/oz a night', min: -1, max: 3, s: .05, v: .9 }, { k: 'c', l: 'Round-trip cost, $/oz', min: 0, max: 3, s: .01, v: 1.47 }, { k: 'n', l: 'Nights a year', min: 50, max: 260, s: 1, v: 250 }, { k: 'sd', l: 'Night-to-night noise, $/oz', min: 5, max: 60, s: 1, v: 25 }, { k: 'm', l: 'Use', type: 'sel', v: 'sa', o: [['sa', 'Standalone strategy (pay costs)'], ['ov', 'Execution overlay (buying anyway)']] }],
      { ev: true, d: 'Long samples show gold rising overnight (Asian hours) and flat to falling in London and New York hours. A practitioner test for 2019\u201321 found about +$0.90 an ounce a night against $1.47 of costs. Noise path is simulated (seeded).' });
    u.on(v => { const cost = v.m === 'ov' ? 0 : v.c, r = rng(7); let a = 0, b = 0; const g = [[0, 0]], nn = [[0, 0]]; for (let i = 1; i <= v.n; i++) { const x = v.g + v.sd * gauss(r) / 6; a += x; b += x - cost; g.push([i, a]); nn.push([i, b]); }
      const gross = v.g * v.n, net = (v.g - cost) * v.n;
      u.out([[usd(gross, 0), 'expected gross a year, per oz'], [usd(cost * v.n, 0), 'costs a year, per oz'], [usd(net, 0), 'expected net a year, per oz', net > 0 ? 'up' : 'down'], [sgn(net / 3700 * 100, 1) + '%', 'net return on $3,700']]);
      u.chart(plot({ h: 210, series: [{ pts: g, c: C().gold, l: 'Gross' }, { pts: nn, c: C().navy, l: 'After costs' }], legend: 1, xl: 'Night', yf: x => '$' + f(x, 0), alt: 'Cumulative overnight P&L' }));
      u.verdict(v.m === 'ov' ? 'As an overlay the cost is already paid: moving a central bank\u2019s or an ETF\u2019s buying into the Asian morning captures the drift for free. That is how banks actually use it.' : net < 0 ? 'Costs eat the edge. That is why nobody sells this as a standalone index.' : 'Positive after costs, but check capacity: a large book moves the very Asian-hours price it is trying to capture.'); });
  };
  W.callwrite = (h) => {
    const u = build(h, 'Gold volatility premium: systematic call selling', [{ k: 'S', l: 'Gold, $/oz', min: 2000, max: 5000, s: 1, v: 3700 }, { k: 'K', l: 'Strike, % of spot', min: 100, max: 120, s: .5, v: 107 }, { k: 'd', l: 'Tenor, days', min: 1, max: 90, s: 1, v: 30 }, { k: 'iv', l: 'Implied volatility, %', min: 10, max: 60, s: .5, v: 25 }, { k: 'rv', l: 'Volatility that follows, %', min: 10, max: 60, s: .5, v: 20 }, { k: 'gap', l: 'Stress: gold gaps up, %', min: 0, max: 25, s: .5, v: 10 }],
      { d: 'Sell an out-of-the-money call, collect the premium, repeat. The edge is implied volatility above the volatility that follows (J.P. Morgan Gold Volatility Premium Index; BNP Paribas sells 107% COMEX gold calls daily). The risk is a breakout rally, when gold call skew is rich for a reason. Black-76, zero rates; illustrative.' });
    const bs = (F, K, s, T) => { const d1 = (Math.log(F / K) + s * s * T / 2) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T); return F * N(d1) - K * N(d2); };
    u.on(v => { const T = v.d / 365, K = v.S * v.K / 100, pi = bs(v.S, K, v.iv / 100, T), pr = bs(v.S, K, v.rv / 100, T), d2 = (Math.log(v.S / K) - (v.iv / 100) ** 2 * T / 2) / (v.iv / 100 * Math.sqrt(T)), loss = Math.max(0, v.S * (1 + v.gap / 100) - K) - pi;
      const pts = []; for (let x = v.S * .85; x <= v.S * 1.25; x += v.S / 200) pts.push([x, pi - Math.max(0, x - K)]);
      u.out([[usd(pi, 2), 'premium collected, $/oz'], [f(pi / v.S * 100, 2) + '%', 'of spot'], [f(N(d2) * 100, 0) + '%', 'chance of finishing in the money'], [usd(pi - pr, 2), 'expected edge, $/oz', pi > pr ? 'up' : 'down'], [usd(-loss, 0), 'P&L in the stress, $/oz', 'down'], [f(loss / Math.max(pi, 1e-6), 0) + '\u00d7', 'stress loss in premiums']]);
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, l: 'Short call P&L at expiry, $/oz' }], vlines: [[K, 'strike'], [v.S * (1 + v.gap / 100), 'stress', C().bad, 14]], xl: 'Gold at expiry, $/oz', yf: x => '$' + f(x, 0), alt: 'Short call payoff' }));
      u.verdict(pi > pr ? `The premium beats the expected payout by ${usd(pi - pr, 2)} an ounce, but one stress month costs about ${f(loss / Math.max(pi, 1e-6), 0)} premiums. Size so that a gap of ${v.gap}% does not wipe out the index.` : 'Implied is below the volatility that follows: selling calls has no edge. Systematic indices often add a filter that stops selling when the volatility premium turns negative.'); });
  };

  /* ---- Chokepoint maps, bypass and detour calculators, barrel explorer ---- */
  const CP_INFO = {
    malacca: ['Strait of Malacca', '23.2 mb/d (H1 2025), 29% of seaborne oil; 48% of China\u2019s crude imports.', 'Detours: Lombok\u2013Makassar (VLCC-capable), Sunda (shallow). Pipelines into China about 1.5 mb/d in total.', 'Watch: Asian freight, Dubai time spreads, Singapore cracks.'],
    hormuz: ['Strait of Hormuz', '20.9 mb/d before the war (14.7 crude, 6.1 products) plus 11.4 Bcf/d of LNG.', 'Bypass: East-West to Yanbu and ADCOP to Fujairah, about 2.6 mb/d of spare before the war.', 'Dec 2026: crude about 10.5 mb/d against 13.5 pre-war; freight above $30 a barrel.'],
    suez: ['Suez Canal and SUMED', '4.9 mb/d (H1 2025), 8.8 mb/d in 2023. SUMED pipeline 2.5 mb/d.', 'In 2026 Saudi crude from Yanbu goes north through SUMED and Suez to the Mediterranean.', 'Watch: Mediterranean differentials, Suezmax freight.'],
    bab: ['Bab el-Mandeb', '4.2 mb/d (H1 2025), 9.3 mb/d in 2023.', 'Houthi embargo and blockade of Saudi shipping since 19\u201320 July 2026; Mocha and Perim seized in September.', 'Bypass: the Cape, about 15 days extra to Europe.'],
    danish: ['Danish Straits', '4.9 mb/d, mainly Russian Baltic exports from Primorsk and Ust-Luga.', 'Kiel Canal bypass about 0.2 mb/d in small tankers.', 'Watch: shadow-fleet inspections, Urals discounts.'],
    turkish: ['Turkish Straits', 'Dardanelles 3.7, Bosporus 3.3 mb/d; less than 0.5 nautical miles wide at the narrowest.', 'Bypasses: BTC and Kirkuk\u2013Ceyhan to the Mediterranean.', 'Watch: queues, CPC Blend differentials.'],
    panama: ['Panama Canal', '2.3 mb/d, mostly products and LPG.', 'Trans-Panama pipeline 864 kb/d, about 0.4 used; Cape Horn adds up to 8,000 miles.', 'Risk is drought, not war.'],
    cape: ['Cape of Good Hope', '9.1 mb/d go the long way round Africa.', 'Gulf to Europe via the Cape adds about 15 days.', 'Watch: VLCC and Suezmax rates, tonne-miles.'],
    horn: ['Cape Horn and Magellan', 'The long way between the Atlantic and Pacific.', 'Adds up to 8,000 miles against Panama.', ''],
    sunda: ['Sunda Strait', 'Between Sumatra and Java.', 'Shallow with strong currents: not for laden VLCCs.', ''],
    lombok: ['Lombok Strait', 'Deep enough for VLCCs.', 'The main Malacca detour, with Makassar to the north.', ''],
    makassar: ['Makassar Strait', 'Between Borneo and Sulawesi.', 'Continues the Lombok detour to North Asia.', ''],
    petroline: ['East-West pipeline (Petroline)', 'Abqaiq to Yanbu: 5 mb/d design, 7 mb/d expanded; about 2 mb/d feeds Saudi refineries.', 'Yanbu terminals about 4.5\u20135 mb/d. Shut 11 Sep by drones, restarted 21\u201322 Sep; 5.8 mb/d on 6 Oct.', 'Plan: 10 mb/d in two to three years.'],
    adcop: ['ADCOP Habshan\u2013Fujairah', '380 km, 1.5\u20131.8 mb/d; ends outside Hormuz at Fujairah.', 'UAE exports reached 4.3 mb/d in early June 2026.', 'Fujairah tanker attacks, 4\u20136 Dec 2026.'],
    adcop2: ['Second UAE bypass line', 'Under construction to double capacity, due by 2027.', '', ''],
    jask: ['Goreh\u2013Jask', 'Iran\u2019s bypass to the Gulf of Oman, about 0.3 mb/d effective.', 'Iran is under a US naval blockade.', ''],
    kirkuk: ['Kirkuk\u2013Ceyhan', '1.5 mb/d nameplate. Restarted 17 Nov 2026 at 120 kb/d.', 'About 300 kb/d before a reported leak on 14 Dec (denied by the ministry).', ''],
    basra: ['Basra\u2013Syria/T\u00fcrkiye', 'Planned 2 mb/d route to the Mediterranean.', 'Years away.', ''],
    sumed: ['SUMED', 'Ain Sukhna to Sidi Kerir across Egypt, 2.5 mb/d.', 'Carries Saudi crude north in 2026.', ''],
    myanmar: ['Myanmar\u2013China pipeline', 'Kyaukphyu to Kunming, 442 kb/d design.', 'Used at under half in 2020; crude still sails to Myanmar.', ''],
    kra: ['Kra land bridge', 'Port-rail-pipe link across southern Thailand.', 'Shelved in August 2026 after a $31bn revival in April.', ''],
    espo: ['ESPO', 'Russian crude to Kozmino on the Pacific.', 'ESPO Blend is a key Chinese import grade.', ''], espo2: ['ESPO to Kozmino', 'Pacific export leg.', '', ''], espo_spur: ['ESPO spur to Daqing', 'About 0.6\u20130.7 mb/d into China.', '', ''],
    kazchina: ['Kazakhstan\u2013China', 'About 0.4 mb/d to Alashankou.', '', ''],
    btc: ['BTC', 'Baku\u2013Tbilisi\u2013Ceyhan, Azeri crude to the Mediterranean.', '', ''], cpc: ['CPC', 'Kazakh crude from Tengiz to Novorossiysk.', 'Exposed to Black Sea drone strikes.', ''],
    druzhba: ['Druzhba', 'Russia to central Europe; now mainly Hungary and Slovakia.', '', ''], druzhba_s: ['Druzhba southern leg', 'To Hungary and Slovakia.', '', ''],
    kiel: ['Kiel Canal', 'About 0.2 mb/d in small tankers.', '', ''], transpanama: ['Trans-Panama pipeline', '864 kb/d capacity, about 0.4 mb/d used.', '', '']
  };
  const CP_MAPS = [['world', 'World'], ['gulf', 'Hormuz'], ['redsea', 'Red Sea'], ['asia', 'Malacca'], ['europe', 'Europe'], ['americas', 'Americas']];
  W.chokemap = (h, p) => {
    let cur = p.map || 'world';
    h.innerHTML = `<h3><span>Interactive chokepoint map</span><span class="tag ev">From the primer</span></h3><p class="small muted">Tap a gate or a pipeline for its flow, bypass and what traders watch.</p>
      <div data-tabs style="display:flex;flex-wrap:wrap;gap:.35rem">${CP_MAPS.map(m => `<button class="btn ${m[0] === cur ? 'pri' : ''}" data-m="${m[0]}">${m[1]}</button>`).join('')}</div>
      <label class="small" style="display:inline-flex;gap:.4rem;align-items:center;margin:.4rem 0"><input type="checkbox" data-lanes checked> Show tanker lanes</label>
      <div data-map style="overflow:auto;border:1px solid var(--rule);border-radius:.5rem;background:var(--surface)"></div><div class="out" data-info style="margin-top:.5rem"></div>`;
    const box = h.querySelector('[data-map]'), info = h.querySelector('[data-info]');
    const show = id => { const d = CP_INFO[id]; if (!d) return; info.innerHTML = `<div style="grid-column:1/-1"><b>${esc(d[0])}</b><span>${esc(d[1])}</span></div>` + d.slice(2).filter(Boolean).map(t => `<div style="grid-column:1/-1"><span>${esc(t)}</span></div>`).join(''); };
    const load = m => { cur = m; h.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('pri', b.dataset.m === m));
      fetch(`https://sankhaghosh82.github.io/aol-media/cml-maps/map_${m}.svg`).then(r => r.text()).then(t => { box.innerHTML = t; const s = box.querySelector('svg'); if (s) { s.removeAttribute('width'); s.removeAttribute('height'); s.style.width = '100%'; s.style.height = 'auto'; s.style.minWidth = '520px'; s.style.display = 'block'; }
        box.querySelectorAll('[data-id]').forEach(e => { e.style.cursor = 'pointer'; e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); });
        lanes(); const first = { world: 'hormuz', gulf: 'petroline', redsea: 'bab', asia: 'malacca', europe: 'turkish', americas: 'panama' }[m]; show(first); })
      .catch(() => { box.innerHTML = `<img src="https://sankhaghosh82.github.io/aol-media/cml-maps/map_${m}.svg" alt="Chokepoint map" style="width:100%">`; }); };
    const lanes = () => { const on = h.querySelector('[data-lanes]').checked; box.querySelectorAll('.lane').forEach(e => e.style.display = on ? '' : 'none'); };
    h.querySelector('[data-tabs]').onclick = e => { const b = e.target.closest('[data-m]'); if (b) load(b.dataset.m); };
    h.querySelector('[data-lanes]').onchange = lanes;
    box.onclick = e => { const g = e.target.closest('[data-id]'); if (g) show(g.dataset.id); };
    box.onkeydown = e => { if (e.key === 'Enter') { const g = e.target.closest('[data-id]'); if (g) show(g.dataset.id); } };
    load(cur);
  };
  W.bypass = (h) => {
    const u = build(h, 'Hormuz shortfall calculator', [
      { k: 'flow', l: 'Normal Hormuz flow, mb/d', min: 10, max: 22, s: .1, v: 20.9 },
      { k: 'open', l: 'Share of the strait still open, %', min: 0, max: 100, s: 1, v: 15 },
      { k: 'ew', l: 'East-West pipe rate, mb/d', min: 0, max: 10, s: .1, v: 7 },
      { k: 'yb', l: 'Yanbu terminal limit, mb/d', min: 2, max: 7, s: .1, v: 4.75 },
      { k: 'dom', l: 'Saudi domestic use off the pipe, mb/d', min: 0, max: 3, s: .1, v: 2 },
      { k: 'pre', l: 'Pre-war Yanbu exports, mb/d', min: 0, max: 3, s: .05, v: 1 },
      { k: 'ad', l: 'Extra through ADCOP, mb/d', min: 0, max: 3, s: .1, v: .5 },
      { k: 'sto', l: 'Emergency stock release, mb/d', min: 0, max: 6, s: .1, v: 2.2 }], { ev: true, d: 'Extra bypass = min(pipe less domestic use, terminal) − pre-war flow. The gap is what stocks, demand cuts and price must close. Defaults follow EIA, IEA, Kpler and Reuters figures for 2026.' });
    u.on(v => { const lost = v.flow * (1 - v.open / 100), sa = Math.max(0, Math.min(v.ew - v.dom, v.yb) - v.pre), by = sa + v.ad, gap = Math.max(0, lost - by - v.sto);
      u.out([[f(lost, 1) + ' mb/d', 'barrels blocked'], [f(sa, 2) + ' mb/d', 'extra Saudi exports via Yanbu'], [f(by, 2) + ' mb/d', 'total extra bypass'], [f(by / Math.max(lost, .01) * 100, 0) + '%', 'of the loss replaced by pipes'], [f(v.sto, 1) + ' mb/d', 'from emergency stocks'], [f(gap, 1) + ' mb/d', 'left for demand destruction and price', gap > 0 ? 'down' : 'up']]);
      u.chart(plot({ h: 200, series: [{ pts: [[0, 0], [1, 0]], c: 'transparent' }], bars: [[.2, lost, C().bad, 30], [.5, by, C().gold, 30], [.8, gap, C().navy, 30]], xr: [0, 1], yr: [0, Math.max(lost, 1) * 1.1], xf: x => x === .2 ? '' : '', yf: x => f(x, 0), yl: 'mb/d', alt: 'Loss, bypass and gap' }) + '<p class="tiny muted">Red: barrels blocked. Gold: extra bypass. Navy: gap left after stocks.</p>');
      u.verdict(`Pipes replace about ${f(by / Math.max(lost, .01) * 100, 0)}% of the lost barrels. The terminal, not the pipe, binds when the Yanbu limit (${f(v.yb, 1)}) is below pipe capacity less domestic use (${f(v.ew - v.dom, 1)}). A ${f(gap, 1)} mb/d gap is roughly ${f(gap / 104.4 * 100, 1)}% of world demand: historically that takes a very large price move to close.`); });
  };
  W.detour = (h) => {
    const u = build(h, 'Suez versus the Cape: days and freight', [
      { k: 'sp', l: 'Speed, knots', min: 10, max: 16, s: .5, v: 13 },
      { k: 'hire', l: 'Suezmax hire, $ a day', min: 20000, max: 250000, s: 1000, v: 90000 },
      { k: 'fuel', l: 'Fuel use, tonnes a day', min: 30, max: 80, s: 1, v: 50 },
      { k: 'bp', l: 'VLSFO bunker price, $ a tonne', min: 400, max: 1200, s: 10, v: 650 },
      { k: 'toll', l: 'Suez toll, $ thousand', min: 0, max: 1000, s: 10, v: 450 },
      { k: 'war', l: 'Red Sea war-risk premium, % of hull ($80m)', min: 0, max: 3, s: .05, v: .7 },
      { k: 'kb', l: 'Cargo, thousand barrels', min: 500, max: 1000, s: 10, v: 1000 }], { d: 'Ras Tanura to Rotterdam: about 6,400 nautical miles via Suez and 11,200 via the Cape (rounded, illustrative). Freight cost = days × (hire + fuel × bunker price) + toll + war-risk insurance.' });
    u.on(v => { const dS = 6400 / (v.sp * 24), dC = 11200 / (v.sp * 24), day = v.hire + v.fuel * v.bp, cS = dS * day + v.toll * 1000 + v.war / 100 * 80e6, cC = dC * day, b = v.kb * 1000;
      u.out([[f(dS, 1), 'days via Suez'], [f(dC, 1), 'days via the Cape'], [usd(cS / b, 2), '$ a barrel via Suez'], [usd(cC / b, 2), '$ a barrel via the Cape'], [sgn((cC - cS) / b, 2), 'Cape minus Suez, $ a barrel', cC > cS ? 'down' : 'up'], [f((dC - dS) / dS * 100, 0) + '%', 'more ship-days per cargo']]);
      u.verdict(cC > cS ? `Suez is cheaper by ${usd((cC - cS) / b, 2)} a barrel, but only if the ship will go. Owners refusing the Red Sea push everyone to the Cape: ${f(dC - dS, 0)} extra days per voyage takes about ${f((dC - dS) / dS * 100, 0)}% more tanker capacity out of the market, which is why freight rises across all routes.` : `With this war-risk premium the Cape is cheaper by ${usd((cS - cC) / b, 2)} a barrel: owners divert even though the voyage is ${f(dC - dS, 0)} days longer.`); });
  };
  W.barrel = (h) => {
    const P = { simple: [['LPG', 3, 'gal'], ['Naphtha', 9, 'nap'], ['Gasoline', 22, 'gas'], ['Jet', 10, 'jet'], ['Diesel', 25, 'die'], ['Fuel oil', 31, 'fo']], cracking: [['LPG', 4, 'gal'], ['Naphtha', 5, 'nap'], ['Gasoline', 42, 'gas'], ['Jet', 10, 'jet'], ['Diesel', 28, 'die'], ['Fuel oil', 11, 'fo']], coking: [['LPG', 4, 'gal'], ['Naphtha', 4, 'nap'], ['Gasoline', 46, 'gas'], ['Jet', 11, 'jet'], ['Diesel', 31, 'die'], ['Fuel oil', 2, 'fo'], ['Coke', 5, 'coke']] };
    const u = build(h, 'Barrel explorer: products and their value', [
      { k: 'ref', l: 'Refinery type', type: 'sel', v: 'cracking', o: [['simple', 'Simple (hydroskimming)'], ['cracking', 'Cracking (FCC)'], ['coking', 'Coking (deep conversion)']] },
      { k: 'cr', l: 'Crude, $ a barrel', min: 40, max: 150, s: .5, v: BR },
      { k: 'die', l: 'Diesel crack, $ a barrel over crude', min: -5, max: 70, s: .5, v: 33 },
      { k: 'gas', l: 'Gasoline crack, $', min: -10, max: 50, s: .5, v: 15 },
      { k: 'jet', l: 'Jet crack, $', min: -5, max: 70, s: .5, v: 30 },
      { k: 'nap', l: 'Naphtha crack, $', min: -20, max: 20, s: .5, v: -6 },
      { k: 'fo', l: 'Fuel oil crack, $', min: -30, max: 10, s: .5, v: -10 }], { d: 'Illustrative yields by refinery type (percentages of a barrel). LPG is valued at crude minus $25 and coke at crude minus $70. Gross margin = value of products − crude, before running costs of about $4–8 a barrel.' });
    u.on(v => { const y = P[v.ref], cr = { gal: -25, coke: -70 }; let val = 0; const rows = y.map(([n, pc, k]) => { const px = v.cr + (k in cr ? cr[k] : v[k]); val += pc / 100 * px; return [n, pc, px]; });
      u.out(rows.map(r => [f(r[1], 0) + '%', `${r[0]} at ${usd(r[2], 1)}`]).concat([[usd(val, 2), 'value of one barrel of products'], [sgn(val - v.cr, 2), 'gross margin, $ a barrel', val > v.cr ? 'up' : 'down']]));
      u.chart(plot({ h: 190, series: [{ pts: [[0, 0], [rows.length + 1, 0]], c: 'transparent' }], bars: rows.map((r, i) => [i + 1, r[1], i === rows.findIndex(x => x[0] === 'Diesel') ? C().teal : C().navy, 14]), xr: [0, rows.length + 1], yr: [0, 50], xf: x => (rows[Math.round(x) - 1] || [''])[0], xt: rows.length + 1, yf: x => f(x, 0) + '%', alt: 'Product yields' }));
      u.verdict(`A ${v.ref === 'simple' ? 'simple refinery leaves about a third of the barrel as low-value fuel oil' : v.ref === 'coking' ? 'coking refinery turns almost all the residue into light products' : 'cracking refinery upgrades vacuum gasoil into petrol'}, so its margin is ${sgn(val - v.cr, 2)} a barrel. Diesel is set at ${f(v.die, 1)} over crude: in most years middle distillates carry the richest crack, which is why gasoil is the product traders watch first.`); });
  };

  /* ===================== QIS AND CTA ===================== */
  const ema = (a, n) => { const k = 2 / (n + 1), o = [a[0]]; for (let i = 1; i < a.length; i++) o.push(o[i - 1] + k * (a[i] - o[i - 1])); return o; };
  const sdv = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / Math.max(1, a.length - 1)); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  W.qis_decomp = (h) => {
    const u = build(h, 'Index return decomposition', [
      { k: 'sp', l: 'Spot price change, % a year', min: -20, max: 20, s: .5, v: 2 },
      { k: 'ry', l: 'Roll yield, % a year (backwardation +, contango −)', min: -20, max: 15, s: .5, v: -3 },
      { k: 'cy', l: 'Collateral (Treasury bill) yield, %', min: 0, max: 6, s: .1, v: 3.8 },
      { k: 'fee', l: 'Index fee and embedded costs, % a year', min: 0, max: 1.5, s: .05, v: .5 },
      { k: 'yr', l: 'Years held', min: 1, max: 20, s: 1, v: 10 }], { d: 'Total return = spot return + roll yield + collateral yield − fees. An <b>excess return</b> index omits collateral; a <b>total return</b> index includes it. Most of the long-run difference between commodity indices comes from roll yield, not spot.' });
    u.on(v => { const er = v.sp + v.ry - v.fee, tr = er + v.cy, cum = x => (Math.pow(1 + x / 100, v.yr) - 1) * 100;
      u.out([[sgn(v.sp, 1) + '%', 'spot'], [sgn(v.ry, 1) + '%', 'roll yield', v.ry >= 0 ? 'up' : 'down'], [sgn(er, 1) + '%', 'excess return a year'], [sgn(tr, 1) + '%', 'total return a year', tr >= 0 ? 'up' : 'down'], [sgn(cum(tr), 0) + '%', `cumulative over ${v.yr} years`], [sgn(cum(v.sp), 0) + '%', 'what a spot chart would have shown']]);
      const pts = k => Array.from({ length: v.yr + 1 }, (_, i) => [i, 100 * Math.pow(1 + k / 100, i)]);
      u.chart(plot({ h: 220, legend: true, series: [{ pts: pts(v.sp), c: C().muted, l: 'Spot' }, { pts: pts(er), c: C().gold, l: 'Excess return' }, { pts: pts(tr), c: C().navy, l: 'Total return', wd: 2.5 }], xl: 'Years', yf: x => f(x, 0), alt: 'Index level paths' }));
      u.verdict(Math.abs(v.ry) > Math.abs(v.sp) ? `Roll yield (${sgn(v.ry, 1)}%) dominates spot (${sgn(v.sp, 1)}%). This is why a buyer of a commodity index can lose money while the spot price rises, as happened to many long-only investors in natural gas and crude contango years.` : `Spot dominates here. Over long horizons, spot returns roughly track inflation; the premium investors earn mostly comes from roll yield and collateral.`); });
  };

  W.roll_front = (h) => {
    const u = build(h, 'Roll-window pressure simulator', [
      { k: 'aum', l: 'Passive money tracking the index, $bn', min: 10, max: 300, s: 5, v: 100 },
      { k: 'w', l: 'Index weight of this contract, %', min: 2, max: 30, s: 1, v: 15 },
      { k: 'oi', l: 'Open interest of the front contract, $bn', min: 5, max: 200, s: 5, v: 60 },
      { k: 'days', l: 'Roll window length, business days', min: 1, max: 15, s: 1, v: 5 },
      { k: 'pre', l: 'Front-runners start, days before the window', min: 0, max: 10, s: 1, v: 3 },
      { k: 'k', l: 'Spread impact, basis points per 1% of open interest a day', min: .5, max: 5, s: .1, v: 1.5 }], { d: 'S&amp;P GSCI rolls 20% a day over business days 5 to 9; BCOM rolls over days 6 to 10. Predictable selling of the front and buying of the next contract widens the calendar spread. Mou (CFTC) found a front-running strategy with a Sharpe ratio up to 4.39 between 2000 and 2010.', ev: true });
    u.on(v => { const tot = v.aum * v.w / 100, daily = tot / v.days, share = daily / v.oi * 100, imp = share * v.k;
      const T = v.days + v.pre + 6, pts = [], fr = [];
      let sp = 0; for (let d = 0; d <= T; d++) { const inW = d >= v.pre + 1 && d <= v.pre + v.days, inP = d >= 1 && d <= v.pre; sp += inW ? imp * .6 : inP ? imp * .4 * v.days / Math.max(1, v.pre) * .5 : -sp * .35; pts.push([d, sp]); }
      const cost = imp * v.days * .6, cost2 = cost * (v.pre ? .55 : 1);
      u.out([[`$${f(tot, 1)}bn`, 'rolled through this contract'], [f(share, 1) + '%', 'of open interest a day'], [f(imp, 1) + ' bp', 'spread pressure a day'], [f(cost, 0) + ' bp', 'spread widening the index pays for'], [f(cost * tot * 1e5 / 1e6, 0) + ' $m', 'transfer to liquidity providers each roll'], [f(cost * 12 / 100 * v.w / 100 * 100 / 100, 2) + '%', 'drag on the index a year if rolled monthly', 'down']]);
      u.chart(plot({ h: 220, series: [{ pts, c: C().navy, wd: 2.5 }], bands: [[v.pre + 1, v.pre + v.days, C().gold, .15], [1, Math.max(1, v.pre), C().bad, v.pre ? .08 : 0]], xl: 'Business days (red: front-runners, gold: index roll)', yl: 'Spread widening, bp', yf: x => f(x, 0), alt: 'Calendar spread path through the roll' }));
      u.verdict(`At ${f(share, 1)}% of open interest a day the index is a price-taker. Front-runners who sell the front ${v.pre} days early capture part of the ${f(cost, 0)} bp. Roll-select and deferred-roll indices exist to step out of this crowd.`); });
  };

  W.carry_lab = (h) => {
    const u = build(h, 'Carry lab: curve to signal', [
      { k: 's', l: 'Spot or front price', min: 20, max: 150, s: .5, v: 70 },
      { k: 'r', l: 'Interest rate, %', min: 0, max: 8, s: .1, v: 4 },
      { k: 'u', l: 'Storage cost, % a year', min: 0, max: 15, s: .5, v: 3 },
      { k: 'y', l: 'Convenience yield, % a year', min: 0, max: 40, s: .5, v: 12 },
      { k: 'm', l: 'Months between contracts', min: 1, max: 12, s: 1, v: 1 }], { d: 'Theory of storage: F(T) = S·e<sup>(r + u − y)T</sup>. Carry is the return from holding the futures if the spot does not move: (F<sub>near</sub> − F<sub>far</sub>) / F<sub>far</sub>, annualised. Koijen, Moskowitz, Pedersen and Vrugt define commodity carry this way.', ev: true });
    u.on(v => { const net = (v.r + v.u - v.y) / 100, F = t => v.s * Math.exp(net * t / 12), c = (F(0) - F(v.m)) / F(v.m) * 12 / v.m * 100;
      const pts = Array.from({ length: 25 }, (_, i) => [i, F(i)]);
      u.out([[f(F(v.m), 2), `price ${v.m} month${v.m > 1 ? 's' : ''} out`], [sgn(c, 1) + '%', 'annualised carry', c >= 0 ? 'up' : 'down'], [c > 0 ? 'Backwardation' : 'Contango', 'curve shape'], [sgn(v.y - v.u, 1) + '%', 'convenience yield less storage'], [c > 0 ? 'Long' : 'Short', 'carry signal'], [f((v.r + v.u), 1) + '%', 'full-carry contango limit']]);
      u.chart(plot({ h: 220, series: [{ pts, c: c > 0 ? C().teal : C().bad, wd: 2.5 }], dots: [[0, F(0), C().gold, 5, 'near'], [v.m, F(v.m), C().navy, 5, 'far']], xl: 'Months to expiry', yl: 'Futures price', alt: 'Futures curve' }));
      u.verdict(c > 0 ? `Convenience yield (${f(v.y, 1)}%) exceeds financing plus storage (${f(v.r + v.u, 1)}%): inventories are scarce, the curve is backwardated and a long position rolls up the curve, earning ${sgn(c, 1)}% a year if spot stays put.` : `Financing plus storage exceeds convenience yield: inventories are plentiful and a long position loses ${f(-c, 1)}% a year to the roll. Carry strategies go short here. Contango can never exceed the full-carry limit, otherwise traders buy spot, store it and sell forward.`); });
  };

  W.xsmom = (h) => {
    const names = ['Brent', 'WTI', 'Gasoil', 'Nat gas', 'Gold', 'Silver', 'Copper', 'Aluminium', 'Corn', 'Wheat', 'Soybeans', 'Sugar'];
    const u = build(h, 'Cross-sectional versus time-series momentum', [
      { k: 'mk', l: 'Common commodity move over the year, %', min: -30, max: 30, s: 1, v: 10 },
      { k: 'disp', l: 'Dispersion between commodities, %', min: 2, max: 30, s: 1, v: 15 },
      { k: 'q', l: 'Cross-sectional bucket (long top, short bottom)', min: 2, max: 6, s: 1, v: 4 },
      { k: 'seed', l: 'Scenario', min: 1, max: 30, s: 1, v: 5 }], { d: 'Cross-sectional momentum ranks commodities against each other and is roughly market-neutral. Time-series momentum takes each commodity long or short on its own past return, so it is directional. Moskowitz, Ooi and Pedersen document time-series momentum in 58 liquid instruments.', ev: true });
    u.on(v => { const r = rng(v.seed * 7919), ret = names.map(() => v.mk + v.disp * gauss(r)), ord = ret.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
      const xs = Array(12).fill(0); ord.slice(0, v.q).forEach(o => xs[o[1]] = 1 / v.q); ord.slice(-v.q).forEach(o => xs[o[1]] = -1 / v.q);
      const ts = ret.map(x => Math.sign(x) / 12), netx = xs.reduce((a, b) => a + b, 0), nett = ts.reduce((a, b) => a + b, 0);
      u.out([[sgn(netx * 100, 0) + '%', 'cross-sectional net exposure'], [sgn(nett * 100, 0) + '%', 'time-series net exposure', nett > 0 ? 'up' : 'down'], [ret.filter(x => x > 0).length + ' of 12', 'markets with a positive year'], [names[ord[0][1]], 'top-ranked'], [names[ord[11][1]], 'bottom-ranked']]);
      u.chart(plot({ h: 240, legend: true, series: [{ pts: [[0, 0], [13, 0]], c: 'transparent' }, { pts: [], c: C().navy, l: 'Cross-sectional weight' }, { pts: [], c: C().gold, l: 'Time-series weight' }], bars: xs.map((w, i) => [i + .82, w * 100, C().navy, 7]).concat(ts.map((w, i) => [i + 1.18, w * 100, C().gold, 7])), xr: [0, 13], yr: [-35, 35], xt: 13, xf: x => (names[Math.round(x) - 1] || '').slice(0, 5), yf: x => f(x, 0) + '%', alt: 'Weights by commodity' }));
      u.verdict(Math.abs(nett) > .3 ? `With a common move of ${sgn(v.mk, 0)}%, time-series momentum is ${sgn(nett * 100, 0)}% net ${nett > 0 ? 'long' : 'short'}: it carries market beta and will gain or lose with the whole complex. Cross-sectional momentum stays flat and only earns the spread between winners and losers.` : `With little common move, both approaches look alike: the profit comes from dispersion, not direction.`); });
  };

  W.blend = (h) => {
    const u = build(h, 'Multi-factor blend: correlation and Sharpe', [
      { k: 'a', l: 'Sharpe ratio of carry', min: 0, max: 1.2, s: .05, v: .5 },
      { k: 'b', l: 'Sharpe ratio of momentum', min: 0, max: 1.2, s: .05, v: .45 },
      { k: 'c', l: 'Sharpe ratio of value', min: 0, max: 1.2, s: .05, v: .3 },
      { k: 'rab', l: 'Correlation carry–momentum', min: -.8, max: .9, s: .05, v: .2 },
      { k: 'rbc', l: 'Correlation momentum–value', min: -.8, max: .9, s: .05, v: -.5 },
      { k: 'rac', l: 'Correlation carry–value', min: -.8, max: .9, s: .05, v: 0 }], { d: 'Each sleeve is scaled to the same risk. Blended Sharpe = sum of Sharpes / √(sum of all correlations). Negative correlation between value and momentum (Asness, Moskowitz and Pedersen) is the classic free lunch in factor investing.', ev: true });
    u.on(v => { const ok = 3 + 2 * (v.rab + v.rbc + v.rac), den = Math.sqrt(Math.max(ok, .05)), s3 = (v.a + v.b + v.c) / den;
      const best = Math.max(v.a, v.b, v.c), pair = (x, y, r) => (x + y) / Math.sqrt(2 + 2 * r);
      u.out([[f(s3, 2), 'equal-risk blend Sharpe', s3 > best ? 'up' : 'down'], [f(best, 2), 'best single factor'], [f(pair(v.a, v.b, v.rab), 2), 'carry plus momentum'], [f(pair(v.b, v.c, v.rbc), 2), 'momentum plus value'], [f(s3 / best, 2) + '×', 'improvement on best single']]);
      const pts = Array.from({ length: 41 }, (_, i) => { const r = -1 + i / 20 * .95; return [r, (v.a + v.b + v.c) / Math.sqrt(Math.max(3 + 6 * r, .05))]; }).filter(p => 3 + 6 * p[0] > .3);
      u.chart(plot({ h: 220, series: [{ pts, c: C().navy, wd: 2.5 }], dots: [[(v.rab + v.rbc + v.rac) / 3, s3, C().gold, 6, 'you']], xl: 'Average pairwise correlation', yl: 'Blend Sharpe', alt: 'Blend Sharpe against correlation' }));
      if (ok < .1) u.verdict('These correlations are not jointly possible (the matrix is not positive definite). Make them less negative.'); else u.verdict(`Diversification lifts the Sharpe from ${f(best, 2)} to ${f(s3, 2)}. The lesson: a bank QIS shelf sells blends because three modest premia with low correlation make a far better product than any one of them.`); });
  };

  W.value_lab = (h) => {
    const u = build(h, 'Value and momentum: the 50/50 blend', [
      { k: 'p', l: 'Current price', min: 20, max: 200, s: 1, v: 95 },
      { k: 'a', l: 'Average price 4.5 to 5.5 years ago', min: 20, max: 200, s: 1, v: 70 },
      { k: 'p12', l: 'Price 12 months ago', min: 20, max: 200, s: 1, v: 80 },
      { k: 'sv', l: 'Sharpe ratio of value', min: 0, max: 1, s: .05, v: .3 },
      { k: 'sm', l: 'Sharpe ratio of momentum', min: 0, max: 1, s: .05, v: .45 },
      { k: 'rho', l: 'Correlation value–momentum', min: -.9, max: .5, s: .05, v: -.5 }], { d: 'Asness, Moskowitz and Pedersen define commodity value as the log of the average spot price 4.5 to 5.5 years ago divided by today’s price. A high value score means the commodity is cheap relative to its own history.', ev: true });
    u.on(v => { const val = Math.log(v.a / v.p) * 100, mom = (v.p / v.p12 - 1) * 100, bl = (v.sv + v.sm) / Math.sqrt(2 + 2 * v.rho);
      const sig = x => x > 5 ? 'Long' : x < -5 ? 'Short' : 'Neutral';
      u.out([[sgn(val, 1), 'value score (log points)'], [sig(val), 'value signal', val > 0 ? 'up' : 'down'], [sgn(mom, 1) + '%', '12-month momentum'], [sig(mom), 'momentum signal', mom > 0 ? 'up' : 'down'], [f(bl, 2), 'Sharpe of the 50/50 blend'], [f(bl / Math.max(v.sv, v.sm), 2) + '×', 'versus the better factor']]);
      const r = rng(17), n = 240, pv = [[0, 100]], pm = [[0, 100]], pb = [[0, 100]]; let V = 100, M = 100, B = 100;
      for (let i = 1; i <= n; i++) { const z1 = gauss(r), z2 = v.rho * z1 + Math.sqrt(1 - v.rho * v.rho) * gauss(r), rv = v.sv * .1 / 12 + .1 / Math.sqrt(12) * z1, rm = v.sm * .1 / 12 + .1 / Math.sqrt(12) * z2; V *= 1 + rv; M *= 1 + rm; B *= 1 + (rv + rm) / 2 * Math.sqrt(2 / (2 + 2 * v.rho)); pv.push([i / 12, V]); pm.push([i / 12, M]); pb.push([i / 12, B]); }
      u.chart(plot({ h: 220, legend: true, series: [{ pts: pv, c: C().muted, l: 'Value' }, { pts: pm, c: C().gold, l: 'Momentum' }, { pts: pb, c: C().navy, l: 'Blend, same risk', wd: 2.5 }], xl: 'Years (simulated, 10% volatility each)', yf: x => f(x, 0), alt: 'Simulated cumulative returns' }));
      u.verdict(Math.sign(val) !== Math.sign(mom) ? `Value and momentum disagree here: the commodity has ${mom > 0 ? 'risen' : 'fallen'} but is ${val > 0 ? 'cheap' : 'expensive'} against its five-year history. That disagreement is exactly why the two are negatively correlated, and why the blend Sharpe (${f(bl, 2)}) beats either alone.` : `Both signals agree (${sig(val)}): a high-conviction position. Most of the time they disagree, which is what makes the blend smooth.`); });
  };

  W.vrp_lab = (h) => {
    const u = build(h, 'Short straddle P&L simulator', [
      { k: 'iv', l: 'Implied volatility sold, %', min: 10, max: 80, s: 1, v: 32 },
      { k: 'rv', l: 'Typical realised volatility, %', min: 8, max: 70, s: 1, v: 24 },
      { k: 'jp', l: 'Chance of a shock month, %', min: 0, max: 20, s: 1, v: 4 },
      { k: 'js', l: 'Shock size, times normal volatility', min: 1.5, max: 6, s: .1, v: 2.5 },
      { k: 'veg', l: 'Vega notional, $ thousand per volatility point', min: 10, max: 500, s: 10, v: 100 }], { d: 'Delta-hedged short straddle each month. P&amp;L ≈ vega × (implied² − realised²) / (2 × implied). Most months earn the premium; shock months lose many months of income. OptionSellers.com lost its clients’ capital this way in natural gas in November 2018.', ev: true });
    u.on(v => { const r = rng(42), pl = [], cum = [[0, 0]]; let c = 0;
      for (let i = 0; i < 240; i++) { let rv = v.rv * Math.exp(.25 * gauss(r) - .03); if (r() < v.jp / 100) rv *= v.js; const p = v.veg * (v.iv * v.iv - rv * rv) / (2 * v.iv) / 1000; pl.push(p); c += p; cum.push([(i + 1) / 12, c]); }
      const m = pl.reduce((a, b) => a + b, 0) / pl.length, s = sdv(pl), w = Math.min(...pl), win = pl.filter(x => x > 0).length / pl.length * 100, sk = pl.reduce((a, b) => a + Math.pow((b - m) / s, 3), 0) / pl.length;
      u.out([[usd(m * 12 * 1000, 0) + 'k', 'average P&L a year', m > 0 ? 'up' : 'down'], [f(win, 0) + '%', 'winning months'], [usd(w * 1000, 0) + 'k', 'worst month', 'down'], [m > 0 ? f(-w / m, 0) : 'n/a', 'months of income lost in the worst month'], [f(m / s * Math.sqrt(12), 2), 'Sharpe ratio'], [f(sk, 1), 'skew of monthly P&L', sk < 0 ? 'down' : 'up']]);
      u.chart(plot({ h: 220, series: [{ pts: cum, c: C().navy, wd: 2.5 }], xl: 'Years (simulated)', yl: 'Cumulative P&L, $m', yf: x => f(x, 1), alt: 'Cumulative short-volatility P&L' }));
      u.verdict(`The premium (${f(v.iv - v.rv, 0)} volatility points) wins ${f(win, 0)}% of months, but the skew is ${f(sk, 1)}: this is selling insurance. Size it so the worst month is survivable, cap the vega per commodity, and buy wings in markets where supply shocks are physical, such as natural gas.`); });
  };

  W.turtle = (h) => {
    const u = build(h, 'Turtle unit and stop calculator', [
      { k: 'eq', l: 'Account equity, $ million', min: 1, max: 100, s: 1, v: 10 },
      { k: 'px', l: 'Entry price (breakout)', min: 10, max: 5000, s: 1, v: 75 },
      { k: 'n', l: 'N: 20-day average true range, in price units', min: .1, max: 100, s: .1, v: 1.8 },
      { k: 'pv', l: 'Dollars per point per contract', min: 1, max: 1000, s: 1, v: 1000 },
      { k: 'risk', l: 'Risk per unit, % of equity per N', min: .25, max: 2, s: .05, v: 1 },
      { k: 'sys', l: 'System', type: 'sel', v: '1', o: [['1', 'System 1: 20-day entry, 10-day exit'], ['2', 'System 2: 55-day entry, 20-day exit']] }], { d: 'Original Turtle rules: one unit has a dollar volatility of 1% of equity per N. Add a unit every ½N in your favour up to four units; each stop sits 2N behind the latest entry, so total risk stays near 2% of equity.', ev: true });
    u.on(v => { const dv = v.n * v.pv, unit = Math.floor(v.eq * 1e6 * v.risk / 100 / dv), lv = [0, 1, 2, 3].map(i => v.px + i * v.n / 2), stop = lv[3] - 2 * v.n;
      const riskAll = lv.reduce((a, l) => a + (l - stop) * unit * v.pv, 0);
      u.out([[usd(dv, 0), 'dollar volatility per contract (N × $/point)'], [f(unit, 0), 'contracts per unit'], [lv.map(x => f(x, 2)).join(' / '), 'entry levels for units 1–4'], [f(v.px - 2 * v.n, 2), 'initial stop (2N)'], [f(stop, 2), 'stop after the fourth unit'], [f(riskAll / (v.eq * 1e6) * 100, 2) + '%', 'equity at risk with four units', 'down']]);
      const pts = []; for (let i = 0; i < 4; i++) { pts.push([i, lv[i]]); pts.push([i + 1, lv[i]]); }
      const st = []; for (let i = 0; i < 4; i++) { st.push([i, lv[i] - 2 * v.n]); st.push([i + 1, lv[i] - 2 * v.n]); }
      u.chart(plot({ h: 200, legend: true, series: [{ pts, c: C().teal, wd: 2.5, l: 'Entry level' }, { pts: st, c: C().bad, wd: 2, dash: '5 3', l: 'Stop for all units' }], xr: [0, 4], xt: 4, xf: x => x < 4 ? 'Unit ' + (x + 1) : '', alt: 'Pyramid entries and stops' }));
      u.verdict(`Exit is a ${v.sys === '1' ? '10' : '20'}-day low against the position, or the 2N stop, whichever comes first. Volatility sets the size: if N doubles, the unit halves, so every market contributes the same risk. This is the ancestor of every modern volatility-targeting rule.`); });
  };

  W.trend_lab = (h) => {
    const SP = { '2': [2, 8, 11.6], '4': [4, 16, 8.2], '8': [8, 32, 5.8], '16': [16, 64, 4.1], '32': [32, 128, 2.9], '64': [64, 256, 2.05] };
    const u = build(h, 'Trend lab: EWMAC speeds on a simulated market', [
      { k: 'sp', l: 'Speed (fast/slow EWMA, days)', type: 'sel', v: '16', o: Object.keys(SP).map(k => [k, `${SP[k][0]}/${SP[k][1]}`]).concat([['all', 'Blend of all six']]) },
      { k: 'tr', l: 'Trend strength in the market', min: 0, max: 1, s: .05, v: .5 },
      { k: 'len', l: 'Average trend length, days', min: 20, max: 300, s: 10, v: 120 },
      { k: 'tc', l: 'Trading cost, basis points per unit turnover', min: 0, max: 20, s: .5, v: 3 },
      { k: 'seed', l: 'Market path', min: 1, max: 40, s: 1, v: 7 }], { d: 'Forecast = (fast EWMA − slow EWMA) ÷ price volatility × forecast scalar, capped at ±20 with an average absolute value of 10 (Carver). Position = forecast ÷ 10 × target risk ÷ instrument risk. The simulated market switches between trends of random sign and length.', ev: true });
    u.on(v => { const r = rng(v.seed * 104729), n = 1500, p = [100], vol = .015; let dir = 0, left = 0;
      for (let i = 1; i < n; i++) { if (left <= 0) { dir = r() < .5 ? -1 : 1; left = Math.max(5, -Math.log(r()) * v.len); } left--; p.push(p[i - 1] * (1 + dir * v.tr * vol * .25 + vol * gauss(r))); }
      const sig = Array(n).fill(.015 * 100); for (let i = 1; i < n; i++) { const ret = p[i] - p[i - 1]; sig[i] = Math.sqrt(.94 * sig[i - 1] * sig[i - 1] + .06 * ret * ret); }
      const keys = v.sp === 'all' ? Object.keys(SP) : [v.sp], fc = Array(n).fill(0);
      keys.forEach(k => { const [a, b, sc] = SP[k], fa = ema(p, a), sb = ema(p, b); for (let i = 0; i < n; i++) fc[i] += clamp((fa[i] - sb[i]) / Math.max(sig[i], 1e-9) * sc, -20, 20) / keys.length; });
      if (keys.length > 1) for (let i = 0; i < n; i++) fc[i] = clamp(fc[i] * 1.3, -20, 20);
      const pnl = [[0, 0]], dr = []; let c = 0, peak = 0, dd = 0, turn = 0, prev = 0;
      for (let i = 1; i < n; i++) { const pos = fc[i - 1] / 10 * (.01 / (sig[i - 1] / p[i - 1])); const ret = pos * (p[i] / p[i - 1] - 1) - Math.abs(pos - prev) * v.tc / 1e4; turn += Math.abs(pos - prev); prev = pos; dr.push(ret); c += ret; peak = Math.max(peak, c); dd = Math.min(dd, c - peak); pnl.push([i, c * 100]); }
      const m = dr.reduce((a, b) => a + b, 0) / dr.length, s = sdv(dr), sh = m / s * Math.sqrt(256), absF = fc.reduce((a, b) => a + Math.abs(b), 0) / n;
      u.out([[f(sh, 2), 'Sharpe ratio', sh > 0 ? 'up' : 'down'], [sgn(m * 256 * 100, 1) + '%', 'return a year'], [f(s * 16 * 100, 1) + '%', 'volatility a year'], [f(dd * 100, 1) + '%', 'maximum drawdown', 'down'], [f(turn / n * 256, 0) + '×', 'turnover a year'], [f(absF, 1), 'average absolute forecast (target 10)']]);
      const step = 5, pp = p.filter((_, i) => i % step === 0).map((x, j) => [j * step, x]), fp = pnl.filter((_, i) => i % step === 0);
      u.chart(plot({ h: 170, series: [{ pts: pp, c: C().muted, wd: 1.5 }], xl: '', yl: 'Price', alt: 'Simulated price' }) + plot({ h: 190, series: [{ pts: fp, c: sh > 0 ? C().teal : C().bad, wd: 2.5 }], xl: 'Trading days', yl: 'Cumulative P&L, %', yf: x => f(x, 0), alt: 'Strategy P&L' }));
      u.verdict(`${v.sp === 'all' ? 'The blend' : 'Speed ' + SP[v.sp][0] + '/' + SP[v.sp][1]} earns a Sharpe of ${f(sh, 2)} with trends averaging ${v.len} days. Try short trends with slow speeds, then long trends with fast speeds: no single speed wins everywhere, so modern CTAs blend several and pay attention to costs, since fast speeds turn over ${v.sp === '2' || v.sp === '4' ? 'heavily' : 'more'}.`); });
  };

  W.vol_size = (h) => {
    const u = build(h, 'Volatility-targeted position sizing', [
      { k: 'cap', l: 'Capital, $ million', min: 1, max: 1000, s: 1, v: 100 },
      { k: 'tv', l: 'Target portfolio volatility, %', min: 2, max: 25, s: .5, v: 10 },
      { k: 'nm', l: 'Number of markets (equal risk)', min: 1, max: 100, s: 1, v: 40 },
      { k: 'idm', l: 'Diversification multiplier', min: 1, max: 2.5, s: .05, v: 1.8 },
      { k: 'iv', l: 'Instrument volatility, % a year', min: 5, max: 100, s: 1, v: 30 },
      { k: 'px', l: 'Futures price', min: 1, max: 5000, s: 1, v: 75 },
      { k: 'mult', l: 'Contract multiplier', min: 1, max: 5000, s: 1, v: 1000 },
      { k: 'fc', l: 'Forecast (−20 to +20)', min: -20, max: 20, s: 1, v: 10 }], { d: 'Contracts = (forecast ÷ 10) × capital × target volatility × diversification multiplier ÷ number of markets ÷ (price × multiplier × instrument volatility). Moskowitz, Ooi and Pedersen scale each market to 40% volatility; Carver uses the same logic with forecasts.', ev: true });
    u.on(v => { const cash = v.cap * 1e6 * v.tv / 100 * v.idm / v.nm, ccv = v.px * v.mult * v.iv / 100, n = v.fc / 10 * cash / ccv;
      u.out([[usd(cash / 1e3, 0) + 'k', 'risk budget per market a year'], [usd(ccv / 1e3, 1) + 'k', 'volatility of one contract a year'], [sgn(n, 1), 'contracts', n >= 0 ? 'up' : 'down'], [usd(Math.abs(n) * v.px * v.mult / 1e6, 1) + 'm', 'notional exposure'], [f(Math.abs(n) * v.px * v.mult / (v.cap * 1e6) * 100, 1) + '%', 'of capital as notional']]);
      const pts = Array.from({ length: 40 }, (_, i) => { const iv = 5 + i * 2.5; return [iv, v.fc / 10 * cash / (v.px * v.mult * iv / 100)]; });
      u.chart(plot({ h: 210, series: [{ pts, c: C().navy, wd: 2.5 }], dots: [[v.iv, n, C().gold, 6, 'now']], xl: 'Instrument volatility, %', yl: 'Contracts', yf: x => f(x, 0), alt: 'Contracts against volatility' }));
      u.verdict(`If volatility doubles from ${v.iv}% to ${v.iv * 2}%, the position halves to ${sgn(n / 2, 1)} contracts. That mechanical de-risking is why CTAs sell into volatility spikes, and why their flows can amplify a sell-off when volatility and price move together.`); });
  };

  W.trigger = (h) => {
    const u = build(h, 'CTA trigger-level model', [
      { k: 'reg', l: 'Price history', type: 'sel', v: 'up', o: [['up', 'Long uptrend'], ['rev', 'Uptrend that has stalled'], ['side', 'Sideways'], ['down', 'Downtrend']] },
      { k: 'aum', l: 'Trend-following assets in this market, $bn of risk-equivalent', min: 1, max: 40, s: 1, v: 12 },
      { k: 'mv', l: 'Hypothetical move from today, %', min: -20, max: 20, s: .5, v: -5 },
      { k: 'vs', l: 'Volatility response (1 = none, higher = cut harder in sell-offs)', min: 1, max: 3, s: .1, v: 1.5 }], { d: 'Positioning desks estimate CTA exposure by running standard signals (here 20, 60 and 120-day moving averages) on the price history. The price at which each signal flips is a trigger; crossing one forces mechanical selling or buying. Illustrative, following the method described by positioning providers.' });
    u.on(v => { const r = rng(24), p = [100], dr = { up: [.0022, .0022], rev: [.003, -.0025], side: [0, 0], down: [-.0022, -.0022] }[v.reg];
      for (let i = 1; i < 260; i++) p.push(p[i - 1] * (1 + (i < 200 ? dr[0] : dr[1]) + .009 * gauss(r)));
      const P0 = p[p.length - 1], ma = [20, 60, 120].map(n => p.slice(-n).reduce((a, b) => a + b, 0) / n), sd = .012 * Math.sqrt(256);
      const pos = P => { const d = (P / P0 - 1); const vf = d < 0 ? 1 / (1 + (v.vs - 1) * Math.min(1, -d * 8)) : 1; return ma.reduce((a, m) => a + Math.tanh((P - m) / (m * .03)), 0) / 3 * vf; };
      const grid = Array.from({ length: 81 }, (_, i) => { const P = P0 * (.8 + i * .005); return [P, pos(P) * v.aum]; });
      const now = pos(P0) * v.aum, aft = pos(P0 * (1 + v.mv / 100)) * v.aum;
      u.out([[f(P0, 2), 'price today'], [ma.map(x => f(x, 1)).join(' / '), 'trigger levels (20, 60, 120-day averages)'], [sgn(now, 1) + ' $bn', 'estimated position now'], [sgn(aft, 1) + ' $bn', `position after a ${sgn(v.mv, 1)}% move`], [sgn(aft - now, 1) + ' $bn', 'mechanical flow', aft >= now ? 'up' : 'down']]);
      u.chart(plot({ h: 230, series: [{ pts: grid, c: C().navy, wd: 2.5 }], vlines: ma.map((m, i) => [m, ['20d', '60d', '120d'][i], C().bad, i * 14]), dots: [[P0, now, C().gold, 6, 'today'], [P0 * (1 + v.mv / 100), aft, C().teal, 6, 'after move']], xl: 'Price', yl: 'CTA position, $bn', alt: 'CTA position against price' }));
      u.verdict(`A ${sgn(v.mv, 1)}% move ${Math.abs(aft - now) > v.aum * .3 ? 'crosses at least one trigger and' : ''} forces about ${usd(Math.abs(aft - now), 1)}bn of ${aft < now ? 'selling' : 'buying'}. Desks publish these levels because flows cluster around them: the closer the price sits to several averages, the larger the cliff.`); });
  };

  W.crisis_alpha = (h) => {
    const u = build(h, 'Trend convexity: the smile', [
      { k: 'lb', l: 'Trend lookback, months', min: 1, max: 12, s: 1, v: 3 },
      { k: 'phi', l: 'Persistence of monthly equity returns', min: -.2, max: .4, s: .02, v: .1 },
      { k: 'vol', l: 'Equity volatility, % a year', min: 8, max: 30, s: 1, v: 16 },
      { k: 'seed', l: 'History', min: 1, max: 30, s: 1, v: 3 }], { d: 'A trend follower on the equity index itself: long if the last <i>lookback</i> months were positive, short otherwise. Quarterly returns of the strategy plotted against the quarterly equity return trace a smile, the pay-off of a long straddle. Hurst, Ooi and Pedersen find trend positive in 8 of the 10 largest 60/40 drawdowns since 1880.', ev: true });
    u.on(v => { const r = rng(v.seed * 31337), n = 1200, s = v.vol / 100 / Math.sqrt(12), e = [0]; for (let i = 1; i < n; i++) e.push(v.phi * e[i - 1] + s * Math.sqrt(1 - v.phi * v.phi) * gauss(r) + .005);
      const t = e.map((_, i) => { if (i < v.lb + 1) return 0; let k = 0; for (let j = i - v.lb; j < i; j++) k += e[j]; return Math.sign(k) * e[i]; });
      const pts = []; for (let q = 4; q + 3 <= n; q += 3) { let a = 0, b = 0; for (let j = q; j < q + 3; j++) { a += e[j]; b += t[j]; } pts.push([a * 100, b * 100]); }
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = xs.reduce((a, b) => a + b, 0) / xs.length; let sxx = 0, sx4 = 0, sxy = 0, sx2y = 0, my = ys.reduce((a, b) => a + b, 0) / ys.length;
      pts.forEach(([x, y]) => { const d = x - mx; sxx += d * d; sx4 += d * d * d * d; sx2y += d * d * (y - my); });
      const c2 = sx2y / (sx4 - sxx * sxx / pts.length), worst = pts.slice().sort((a, b) => a[0] - b[0]).slice(0, Math.ceil(pts.length * .1)), wa = worst.reduce((a, p) => a + p[1], 0) / worst.length;
      const corr = (() => { let a = 0, b = 0, c = 0; pts.forEach(([x, y]) => { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; }); return a / Math.sqrt(b * c); })();
      const fit = Array.from({ length: 41 }, (_, i) => { const x = Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 40; return [x, my + c2 * ((x - mx) ** 2 - sxx / pts.length)]; });
      u.out([[f(c2, 3), 'convexity (curvature of the smile)', c2 > 0 ? 'up' : 'down'], [sgn(wa, 1) + '%', 'trend return in the worst 10% of equity quarters', wa > 0 ? 'up' : 'down'], [f(corr, 2), 'correlation with equities'], [f(pts.length, 0), 'quarters simulated']]);
      u.chart(plot({ h: 250, series: [{ pts: fit, c: C().gold, wd: 2.5 }], dots: pts.map(p => [p[0], p[1], C().teal, 2.5]), xl: 'Equity quarterly return, %', yl: 'Trend quarterly return, %', yf: x => f(x, 0), xf: x => f(x, 0), alt: 'Trend against equity quarterly returns' }));
      u.verdict(`Shorter lookbacks make the smile more pronounced over a quarter because the strategy can flip short inside a crash. Positive persistence (${f(v.phi, 2)}) helps; negative persistence (sharp V-shaped reversals, as in March 2020 or 2023) erodes it. Crisis alpha is a tendency, not a guarantee.`); });
  };

})();
