/* Silver desk widgets (ag*). Loaded after ../widgets.js and before ../engine.js. Defaults match the running book as of 15 December 2026; illustrative unless marked "". */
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
  const OZ_T = 32150.7466, OZ_KG = 32.1507466;

  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? '' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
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

  /* ---------- Prologue and Level 1 ---------- */
  W.agphys = (h) => {
    const u = build(h, 'Physical chain cost stack: mine to solar paste', [rg('s', 'Silver price, $/oz', 20, 120, .1, 42.6), rg('pay', 'Smelter payable, %', 85, 98, .5, 95), rg('rc', 'Refining charge, $/oz', 0, 1.5, .05, .4), rg('fr', 'Freight and insurance, $/oz', 0, 1, .05, .15), rg('vault', 'Storage, % a year', 0, .5, .01, .12), rg('prem', 'Shanghai premium, $/oz', -2, 10, .1, 1.2)], { d: 'Each hand-off takes a slice of the price: the smelter keeps unpaid metal, the refiner charges per ounce, freight and vaults cost money, and the last buyer pays the local premium.' });
    u.on(v => { const miner = v.s * v.pay / 100 - v.rc, store = v.s * v.vault / 100, user = v.s + v.fr + store + v.prem;
      u.out([[usd(miner, 2), 'miner nets per oz in concentrate'], [usd(v.s - miner, 2), 'kept by smelter and refiner'], [usd(store, 3), 'a year of storage per oz'], [usd(user, 2), 'paste maker pays per oz in Shanghai'], [pc((user / miner - 1) * 100, 1), 'mark-up from mine to cell']]);
      u.verdict('The chain is cheap in normal times and expensive only when a link jams: refinery backlogs, freight, export licences or an empty London free float. That is when premiums and lease rates jump.'); });
  };
  W.agmint = (h) => {
    const u = build(h, 'Bimetallic ratio and melt value', [rg('ratio', 'Legal mint ratio, oz silver per oz gold', 10, 20, .1, 15.5), rg('mkt', 'Market gold–silver ratio', 10, 120, .5, 87), rg('s', 'Silver price, $/oz', 5, 120, .1, 42.6), rg('fine', 'Coin silver content, troy oz', .1, 1, .001, .7734)], { d: 'Gresham\'s law: when the mint values silver above the market, people bring silver to the mint and hoard gold, and the reverse. The melt value of an old silver dollar is its silver content times spot.' });
    u.on(v => { const over = v.ratio > v.mkt; u.out([[f(v.ratio, 1), 'mint ratio'], [f(v.mkt, 1), 'market ratio'], [over ? 'silver' : 'gold', 'metal brought to the mint', over ? 'up' : 'down'], [usd(v.fine * v.s, 2), 'melt value of one coin']]);
      u.verdict(over ? 'The mint overvalues silver: gold is hoarded or exported and the country drifts to a silver standard.' : 'The mint undervalues silver: silver coins are melted or exported and the country drifts to gold, as Britain did after 1717 and the United States after 1834.'); });
  };
  W.agbyprod = (h) => {
    const u = build(h, 'By-product supply: who decides how much silver is mined', [rg('share', 'Silver share of mine revenue, %', 2, 80, 1, 15), rg('ag', 'Silver price change, %', -50, 150, 5, 50), rg('host', 'Host metal (zinc, copper) price change, %', -50, 50, 5, 0), rg('prim', 'Primary silver mines, % of supply', 10, 40, 1, 26)], { ev: true, d: 'About 74% of mine silver comes from lead–zinc, copper and gold mines. Their output follows the host metal, so supply hardly responds to the silver price.' });
    u.on(v => { const rev = v.share / 100 * v.ag + (1 - v.share / 100) * v.host, resp = v.prim / 100 * 0.3 * v.ag / 100 * 100;
      u.out([[sgn(rev, 1) + '%', 'change in mine revenue'], [sgn(resp, 1) + '%', 'rough supply response in two to three years'], [f(100 - v.prim, 0) + '%', 'supply that ignores the silver price']]);
      u.verdict(`A ${f(v.ag, 0)}% silver move changes this mine's revenue by only ${f(rev, 1)}%. Supply elasticity is low; price has to do the work of rationing demand.`); });
  };
  W.agbalance = (h) => {
    const u = build(h, 'Supply–demand balance builder (Moz)', [rg('mine', 'Mine supply', 700, 950, 5, 835), rg('rec', 'Recycling', 100, 300, 5, 194), rg('ind', 'Industrial demand', 500, 800, 5, 680), rg('jew', 'Jewellery and silverware', 150, 300, 5, 237), rg('bar', 'Bars and coins', 100, 400, 5, 188), rg('etp', 'ETF flows (+ buying)', -100, 300, 5, 0)], { ev: true, d: 'Defaults are close to Silver Institute estimates for 2025. A deficit is drawn from above-ground stocks; the question is whether the stocks are available to the market.' });
    u.on(v => { const sup = v.mine + v.rec, dem = v.ind + v.jew + v.bar + v.etp, bal = sup - dem;
      u.out([[f(sup) + ' Moz', 'total supply'], [f(dem) + ' Moz', 'total demand'], [sgn(bal) + ' Moz', bal < 0 ? 'deficit' : 'surplus', bal < 0 ? 'down' : 'up'], [f(bal / OZ_T * 1e6, 0) + ' t', 'in tonnes']]);
      u.chart(plot({ series: [], bars: [[1, sup, C().navy, 18], [2, dem, C().gold, 18], [3, bal, bal < 0 ? C().bad : C().good, 18]], xr: [0.3, 3.7], ys: [0, sup, dem, bal], xt: 3, xf: x => ['', 'Supply', 'Demand', 'Balance'][Math.round(x)] || '', h: 220, alt: 'Supply, demand and balance' }));
      u.verdict(bal < 0 ? 'Deficit years run down London and COMEX free float. Price can stay calm for years and then gap when the free float runs out, as in October 2025.' : 'A surplus rebuilds stocks; lease rates fall and the curve returns to full carry.'); });
  };
  W.agpv = (h) => {
    const u = build(h, 'Solar silver demand calculator', [rg('gw', 'New solar capacity, GW', 200, 1000, 10, 600), rg('mg', 'Silver loading, mg per watt', 3, 20, .1, 10), rg('cu', 'Share using copper metallisation, %', 0, 80, 1, 0)], { ev: true, d: 'Silver (tonnes) = GW × mg/W ÷ 1,000. Thrifting (thinner fingers, copper plating) cuts loadings every year; installations push the other way.' });
    u.on(v => { const t = v.gw * v.mg / 1000 * (1 - v.cu / 100), moz = t * OZ_T / 1e6;
      u.out([[f(t, 0) + ' t', 'silver used'], [f(moz, 0) + ' Moz', 'in million ounces'], [pc(moz / 1150 * 100, 0), 'of total demand near 1,150 Moz']]);
      u.verdict('Solar became the largest single industrial use after 2022. The risk to the bull case is thrifting and copper: a 20% fall in loadings removes as much demand as 120 GW of panels adds.'); });
  };
  W.agpayable = (h) => {
    const u = build(h, 'Concentrate payable calculator', [rg('g', 'Silver grade, g per tonne of concentrate', 100, 5000, 10, 800), rg('dmt', 'Dry tonnes of concentrate', 100, 20000, 100, 5000), rg('ded', 'Minimum deduction, g/t', 0, 100, 5, 50), rg('pay', 'Payable after deduction, %', 70, 98, 1, 95), rg('rc', 'Refining charge, $/payable oz', 0, 2, .05, .5), rg('s', 'Silver price, $/oz', 20, 120, .1, 42.6)], { ev: true, d: 'Smelters pay for a percentage of the silver content after a minimum deduction, minus a refining charge. The price is set over a quotational period (QP), which is what running-book trade S2 hedges.' });
    u.on(v => { const oz = v.dmt * Math.max(0, v.g - v.ded) * v.pay / 100 / 31.1035, val = oz * (v.s - v.rc), cont = v.dmt * v.g / 31.1035;
      u.out([[f(cont, 0) + ' oz', 'silver contained'], [f(oz, 0) + ' oz', 'payable silver'], [usd(val), 'paid to the miner'], [pc(oz / cont * 100, 1), 'effective payability']]);
      u.verdict('Low-grade concentrate loses most to the minimum deduction. The miner is exposed to the silver price over the QP; a bank average-price swap fixes it.'); });
  };
  W.agunits = (h) => {
    const u = build(h, 'Units, bars and local prices', [rg('s', 'Silver, $/oz', 20, 120, .01, 42.6), rg('fx', 'USD/INR', 70, 100, .01, 90.5), rg('cny', 'USD/CNY', 6.5, 7.5, .001, 7.05), rg('duty', 'India duty, %', 0, 20, .5, 15), rg('gst', 'India GST, %', 0, 5, .5, 3), rg('vat', 'China VAT, %', 0, 17, 1, 13)], { ev: true, d: 'One troy ounce is 31.1035 g; a kilogram is 32.1507 oz; a 1,000-ounce bar is about 31.1 kg. India quotes rupees per kg and China yuan per kg, both including taxes.' });
    u.on(v => { const kg = v.s * OZ_KG, inr = kg * v.fx * (1 + v.duty / 100) * (1 + v.gst / 100), cny = kg * v.cny * (1 + v.vat / 100);
      u.out([[usd(kg, 0), 'per kilogram'], [usd(v.s * 1000), 'per 1,000-oz bar'], ['₹' + f(inr, 0), 'per kg in India with duty and GST'], ['¥' + f(cny, 0), 'per kg in Shanghai with VAT'], [usd(v.s * OZ_T / 1e6, 2) + 'm', 'per tonne']]);
      u.verdict('To compare hubs, strip the taxes first, then convert currency, then compare with London plus freight. What is left is the true local premium.'); });
  };
  W.agalloc = (h) => {
    const u = build(h, 'Allocated or unallocated: what you own', [rg('oz', 'Holding, oz', 1000, 5e6, 1000, 100000), rg('s', 'Silver, $/oz', 20, 120, .1, 42.6), rg('fee', 'Allocated storage, % a year', 0, .5, .01, .15), rg('rec', 'Recovery in a bank failure, % (unallocated)', 0, 100, 5, 40)], { d: 'Allocated: specific bars, your property, held by a custodian. Unallocated: a claim on the bank for ounces, which makes you an unsecured creditor but costs almost nothing.' });
    u.on(v => { const val = v.oz * v.s; u.out([[usd(val), 'value'], [usd(val * v.fee / 100), 'allocated storage a year'], [usd(val * (1 - v.rec / 100)), 'loss if the bank fails (unallocated)', 'down'], [f(v.oz / 1000, 0), 'bars of about 1,000 oz']]);
      u.verdict('Most London silver is held unallocated; it is cheap and can be settled instantly. For a long-term store of value, allocate and check the bar list.'); });
  };
  W.agauction = (h) => {
    const u = build(h, 'LBMA Silver Price auction simulator', [rg('p0', 'Opening price, $/oz', 30, 60, .005, 42.6), rg('buy', 'Buy interest at the open, Moz', 0, 10, .1, 3.4), rg('sell', 'Sell interest at the open, Moz', 0, 10, .1, 2.1), rg('el', 'Interest change per cent of price, Moz', .1, 3, .1, .8), rg('tol', 'Tolerance, Moz', .1, 1, .1, .5)], { ev: true, d: 'Run electronically by ICE Benchmark Administration at 12:00 London. The chair moves the price in steps until buying and selling are within the tolerance; the imbalance is shared pro rata.' });
    u.on(v => { let p = v.p0, step = .05, rounds = [[0, v.buy - v.sell]], k = 0;
      const imb = q => (v.buy - v.el * (q - v.p0) / .01 * .1) - (v.sell + v.el * (q - v.p0) / .01 * .1);
      while (Math.abs(imb(p)) > v.tol && k < 40) { const d = imb(p); if (k > 0 && Math.sign(d) !== Math.sign(rounds[k][1])) step /= 2; p += Math.sign(d) * step; k++; rounds.push([k, imb(p)]); }
      u.out([[usd(p, 3), 'LBMA Silver Price'], [f(k, 0), 'rounds'], [sgn(imb(p), 2) + ' Moz', 'final imbalance, shared pro rata'], [sgn((p - v.p0) * 100, 1) + ' c', 'move from opening price']]);
      u.chart(plot({ series: [{ pts: rounds, c: C().navy }], hlines: [[v.tol, 'tolerance'], [-v.tol, '']], xl: 'Round', yl: 'Imbalance, Moz', h: 200, alt: 'Imbalance by round' }));
      u.verdict('Producers, ETFs and banks fill at one price. A large imbalance means more rounds; banks quote clients "at the fix" and hedge on the auction itself (running-book trade S9).'); });
  };
  W.aghubs = (h) => {
    const u = build(h, 'Shanghai and India premiums over London', [rg('lon', 'London spot, $/oz', 20, 120, .01, 42.6), rg('sge', 'SGE Ag(T+D), yuan per kg', 6000, 20000, 1, 10800), rg('cny', 'USD/CNY', 6.5, 7.5, .001, 7.05), rg('vat', 'China VAT, %', 0, 17, 1, 13), rg('mcx', 'MCX silver, rupees per kg', 80000, 250000, 100, 145000), rg('fx', 'USD/INR', 70, 100, .01, 90.5), rg('duty', 'India duty plus GST, %', 0, 25, .5, 18.45)], { ev: true, d: 'Local prices include taxes. Strip VAT (China) or duty and GST (India), convert to dollars per ounce and subtract London. A positive premium pulls metal east.' });
    u.on(v => { const sg = v.sge / (1 + v.vat / 100) / v.cny / OZ_KG, mc = v.mcx / (1 + v.duty / 100) / v.fx / OZ_KG;
      u.out([[usd(sg, 2), 'Shanghai ex-VAT, $/oz'], [sgn(sg - v.lon, 2), 'Shanghai premium, $/oz', sg > v.lon ? 'up' : 'down'], [usd(mc, 2), 'India ex-duty, $/oz'], [sgn(mc - v.lon, 2), 'India premium, $/oz', mc > v.lon ? 'up' : 'down']]);
      u.verdict('Premiums above freight and finance (about $0.30 to $0.60) mean importers profit by shipping metal from London; discounts mean metal flows back. Licences and quotas can keep a premium open for months.'); });
  };
  W.agetf = (h) => {
    const u = build(h, 'ETF creation, NAV and premium', [rg('nav', 'Silver per share, oz', .8, 1, .001, .865), rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('px', 'Share price, $', 20, 110, .01, 36.9), rg('cr', 'Creation size, Moz', 1, 20, .5, 5), rg('fee', 'Expense ratio, %', 0, 1, .05, .5)], { ev: true, d: 'Authorised participants create shares by delivering metal to the trust and redeem by taking it back. Arbitrage keeps the share price close to the net asset value (NAV) per share.' });
    u.on(v => { const nav = v.nav * v.s, prem = (v.px / nav - 1) * 100;
      u.out([[usd(nav, 2), 'NAV per share'], [sgn(prem, 2) + '%', 'premium to NAV', Math.abs(prem) > .5 ? 'down' : ''], [f(v.cr * 1e6 / v.nav / 1e6, 2) + 'm', 'shares created'], [usd(v.cr * 1e6 * v.s / 1e6, 1) + 'm', 'metal bought for the creation'], [f(v.nav * Math.pow(1 - v.fee / 100, 10), 3) + ' oz', 'silver per share after ten years of fees']]);
      u.verdict(prem > .5 ? 'A premium: authorised participants buy metal, create shares and sell them. If London metal is scarce, creations slow and the premium persists.' : prem < -.5 ? 'A discount: authorised participants buy shares, redeem them and sell the metal.' : 'Inside the arbitrage band.'); });
  };
  W.agcontract = (h) => {
    const K = { SI: [5000, .005, 19482], SIL: [1000, .005, 3896], QI: [2500, .0125, 9741], SIC: [100, .005, 390] };
    const u = build(h, 'SI, SIL, QI and SIC contract and margin calculator', [sel('c', 'Contract', 'SI', [['SI', 'SI: 5,000 oz'], ['SIL', 'SIL: 1,000 oz'], ['QI', 'QI E-mini: 2,500 oz'], ['SIC', 'SIC micro: 100 oz']]), rg('n', 'Lots', 1, 200, 1, 10), rg('px', 'Price, $/oz', 20, 120, .005, 42.6), rg('mv', 'Move, $/oz', -10, 10, .05, -1.5), rg('im', 'Initial margin as % of maintenance', 100, 120, 1, 110)], { ev: true, d: 'Tick value = tick × ounces. Variation margin is paid daily; a margin call restores the account to initial margin, not maintenance. Margin figures approximate CME levels in December 2026.' });
    u.on(v => { const [oz, tk, mm] = K[v.c], not = oz * v.n * v.px, pl = oz * v.n * v.mv, m = mm * v.n, im = m * v.im / 100;
      u.out([[usd(not), 'notional'], [usd(tk * oz, 2), 'per tick'], [usd(oz, 0), 'per $1 move per lot'], [usd(pl), 'profit or loss', pl >= 0 ? 'up' : 'down'], [usd(m), 'maintenance margin'], [f(not / m, 1) + '×', 'leverage on maintenance'], [usd((im - m) / (oz * v.n), 2), 'adverse move before a call, $/oz']]);
      u.verdict('Silver margins are percentage-based since 2025 and rise with volatility. In January 2026 margin increases forced longs out on the way down: leverage is a regime choice by the exchange.'); });
  };
  W.agclock = (h) => {
    const u = build(h, 'The 24-hour silver clock', [rg('t', 'London time, hours', 0, 23.5, .5, 12)], { d: 'Silver trades around the clock: Asia (Shanghai day and night sessions, India in the afternoon), London (the noon auction), and New York (COMEX liquidity peaks 13:30 to 17:30 London).' });
    const S = [['Shanghai day session', 1.5, 7.5], ['Shanghai night session', 13, 18.5], ['India (MCX) evening', 4, 18], ['London OTC', 7, 17], ['LBMA Silver Price auction', 12, 12.5], ['COMEX core hours', 13.3, 18.5], ['COMEX settlement', 18.4, 18.6]];
    u.on(v => { const on = S.filter(s => v.t >= s[1] && v.t < s[2]).map(s => s[0]);
      u.out([[on.length ? on.length + '' : '0', 'venues open'], [on.join(', ') || 'Thin Asian open', 'active now']]);
      u.chart(plot({ series: S.map((s, i) => ({ pts: [[s[1], i + 1], [s[2], i + 1]], c: i % 2 ? C().teal : C().navy, wd: 8 })), vlines: [[v.t, 'now']], xr: [0, 24], yr: [0, S.length + 1], xl: 'London time', yf: y => (S[Math.round(y) - 1] || [''])[0].split(' ')[0], h: 240, alt: 'Session map' }));
      u.verdict('Liquidity is deepest in the London–New York overlap. Thin hours (late New York, the Asian open) are where stop runs and gaps happen.'); });
  };

  /* ---------- Level 2 ---------- */
  W.agbeta = (h) => {
    const u = build(h, 'Half gold, half copper: decomposing a silver move', [rg('bg', 'Beta to gold', 0, 2.5, .05, 1.4), rg('bc', 'Beta to copper', 0, 1.5, .05, .3), rg('g', 'Gold move, %', -10, 10, .1, 2), rg('c', 'Copper move, %', -10, 10, .1, 1), rg('ag', 'Actual silver move, %', -20, 20, .1, 4)], { ev: true, d: 'Regress daily silver returns on gold and copper returns. The fitted part is the macro move; the residual is silver-specific: supply, positioning, the free float.' });
    u.on(v => { const fit = v.bg * v.g + v.bc * v.c, res = v.ag - fit;
      u.out([[sgn(fit, 2) + '%', 'explained by gold and copper'], [sgn(res, 2) + '%', 'silver-specific residual', Math.abs(res) > 2 ? 'down' : ''], [pc(Math.abs(fit) / (Math.abs(fit) + Math.abs(res) + 1e-9) * 100, 0), 'share explained']]);
      u.verdict(Math.abs(res) > 2 ? 'A large residual: look for a silver-only story such as a London squeeze, ETF flows, Indian imports or a margin change.' : 'Silver is moving as levered gold. Trade it with gold drivers: real yields and the dollar.'); });
  };
  W.agpolicy = (h) => {
    const u = build(h, 'Policy shock lab', [sel('p', 'Shock', 'india', [['india', 'India raises import duty'], ['china', 'China export licensing'], ['us', 'US tariff threat on bars'], ['fed', 'Fed cuts 50 basis points']]), rg('sz', 'Size of shock (1 = as in 2025–26)', 0, 2, .1, 1)], { ev: true, d: 'Policy moves silver through location spreads and flows, not only through the outright price.' });
    const E = { india: [-1.5, -3, 1.0, 'Indian premium falls and imports slow; London gets metal back.'], china: [2.5, 4, .2, 'Exports from China fall; Shanghai premium can flip negative while London tightens.'], us: [3, 2, 1.5, 'Metal moves into COMEX vaults; EFP widens to dollars; London free float drains (2025).'], fed: [4, 0, -.2, 'Real yields fall; silver rallies with gold beta of about 1.4.'] };
    u.on(v => { const e = E[v.p]; u.out([[sgn(e[0] * v.sz, 1) + '%', 'outright price'], [sgn(e[1] * v.sz, 1) + '$', 'location spread change, $/oz'], [sgn(e[2] * v.sz, 1) + ' pt', 'lease rate change']]); u.verdict(e[3]); });
  };
  W.agseason = (h) => {
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], A = [2.1, .4, -.6, .3, -.8, -1.1, 1.4, 1.2, -.9, .2, -.3, .6];
    const u = build(h, 'The silver calendar', [rg('m', 'Month', 1, 12, 1, 12)], { d: 'Illustrative average monthly returns with wide error bars: Chinese New Year restocking, Indian festival demand (Akshaya Tritiya, Diwali), COMEX delivery months (March, May, July, September, December) and options expiries.' });
    u.on(v => { u.out([[M[v.m - 1], 'month'], [sgn(A[v.m - 1], 1) + '%', 'average return (illustrative)']]);
      u.chart(plot({ series: [], bars: A.map((a, i) => [i + 1, a, i + 1 === v.m ? C().gold : C().navy, 10]), xr: [.3, 12.7], ys: A.concat([0]), xt: 12, xf: x => M[Math.round(x) - 1] || '', h: 200, alt: 'Seasonality' }));
      u.verdict('Seasonality is weak against macro and positioning. Use it as a tie-breaker, never as a signal on its own.'); });
  };
  W.agatr = (h) => {
    const u = build(h, 'ATR, implied vol and the expected daily range', [rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('iv', 'VXSLV implied volatility, %', 15, 120, .5, 55), rg('atr', 'Fourteen-day ATR, $/oz', .2, 8, .05, 1.6)], { ev: true, d: 'One-day move = spot × implied vol ÷ √252. Compare with the average true range (ATR) to see whether options are rich or cheap against realised ranges.' });
    u.on(v => { const d = v.s * v.iv / 100 / Math.sqrt(252); u.out([[usd(d, 2), 'implied one-day move'], [usd(v.atr, 2), 'ATR'], [f(v.atr / d, 2) + '×', 'ATR to implied move'], [usd(d * Math.sqrt(5), 2), 'one-week move']]);
      u.verdict(v.atr / d > 1.25 ? 'Realised ranges exceed implied: options look cheap; buying gamma has paid.' : v.atr / d < .8 ? 'Implied is rich against realised: sellers of options have the edge, until an event.' : 'Implied and realised agree.'); });
  };
  W.agsizing = (h) => {
    const u = build(h, 'Position sizer for silver', [num('eq', 'Account equity, $', 1000000), rg('risk', 'Risk per trade, %', .1, 3, .05, .5), rg('atr', 'ATR, $/oz', .2, 8, .05, 1.6), rg('m', 'Stop in ATR multiples', .5, 5, .1, 2), sel('c', 'Contract', '5000', [['5000', 'SI (5,000 oz)'], ['1000', 'SIL (1,000 oz)'], ['100', 'SIC (100 oz)']])], { ev: true, d: 'Contracts = (equity × risk %) ÷ (stop distance × ounces per contract). Silver ATR is about twice gold\'s in percentage terms, so the same risk buys about half the exposure.' });
    u.on(v => { const r = v.eq * v.risk / 100, st = v.atr * v.m, n = r / (st * +v.c);
      u.out([[usd(r), 'risk budget'], [usd(st, 2), 'stop distance, $/oz'], [f(Math.floor(n), 0), 'contracts'], [f(Math.floor(n) * +v.c, 0) + ' oz', 'exposure'], [usd(Math.floor(n) * +v.c * st), 'actual risk']]);
      u.verdict(n < 1 ? 'The stop is too wide for this account: use smaller contracts or options.' : 'Size from the stop, not from conviction. Expect gaps through stops on fix days and margin days.'); });
  };
  W.agconc = (h) => {
    const u = build(h, 'Concentration, correlation and drawdown', [rg('ws', 'Silver weight, %', 0, 100, 1, 40), rg('wg', 'Gold weight, %', 0, 100, 1, 40), rg('vs', 'Silver vol, %', 15, 100, 1, 45), rg('vg', 'Gold vol, %', 8, 40, 1, 18), rg('rho', 'Correlation', -1, 1, .05, .8)], { d: 'Silver and gold are about 0.8 correlated. A book that holds both is not diversified: risk adds almost linearly.' });
    u.on(v => { const a = v.ws / 100 * v.vs, b = v.wg / 100 * v.vg, vol = Math.sqrt(a * a + b * b + 2 * v.rho * a * b), cs = (a * a + v.rho * a * b) / (vol * vol) * 100;
      u.out([[pc(vol, 1), 'portfolio volatility'], [pc(cs, 0), 'risk from silver'], [pc(vol * 2.33 / Math.sqrt(252), 2), 'one-day 99% VaR, % of capital']]);
      u.verdict(cs > 70 ? 'Silver dominates the risk even at equal weight. Cut it or hedge with the ratio.' : 'Risk is shared between the metals.'); });
  };

  /* ---------- Level 3 ---------- */
  W.agforward = (h) => {
    const u = build(h, 'Forward and lease-rate calculator', [rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('r', 'Dollar rate, %', 0, 8, .05, 4.4), rg('l', 'Lease rate, %', -2, 40, .05, .3), rg('d', 'Days', 7, 730, 1, 365)], { ev: true, d: 'Forward = spot × (1 + (r − lease) × days ÷ 360). The forward rate (r − lease) is the carry. When lease rates spike, the curve flattens or inverts: backwardation is a sign of scarce metal.' });
    u.on(v => { const F = v.s * (1 + (v.r - v.l) / 100 * v.d / 360); const pts = [7, 30, 90, 180, 365, 730].map(d => [d, v.s * (1 + (v.r - v.l) / 100 * d / 360)]);
      u.out([[usd(F, 2), 'forward'], [sgn(F - v.s, 2), 'forward points, $/oz'], [pc(v.r - v.l, 2), 'carry'], [v.l > v.r ? 'backwardation' : 'contango', 'curve shape', v.l > v.r ? 'down' : 'up']]);
      u.chart(plot({ series: [{ pts, c: C().navy }], xl: 'Days', yl: '$/oz', h: 200, alt: 'Forward curve' }));
      u.verdict(v.l > 10 ? 'Lease rates this high mean London is short of lendable metal: shorts pay to borrow, and the forward trades below spot (October 2025).' : 'Normal carry: banks lend metal cheaply and the curve slopes up at roughly the dollar rate.'); });
  };
  W.agefp = (h) => {
    const u = build(h, 'EFP and the London–New York spread', [rg('s', 'London spot, $/oz', 20, 120, .01, 42.6), rg('fut', 'COMEX front futures, $/oz', 20, 125, .01, 42.95), rg('d', 'Days to futures delivery', 5, 120, 1, 60), rg('r', 'Dollar rate, %', 0, 8, .05, 4.4), rg('l', 'Lease rate, %', -2, 40, .05, .3), rg('ship', 'Cost to move metal to New York, $/oz', 0, 2, .05, .25)], { ev: true, d: 'EFP = futures − spot. Fair EFP is the carry to delivery. A wider EFP pays anyone who can buy London, ship and deliver into COMEX.' });
    u.on(v => { const efp = v.fut - v.s, fair = v.s * (v.r - v.l) / 100 * v.d / 360, ex = efp - fair;
      u.out([[sgn(efp, 3), 'EFP, $/oz'], [sgn(fair, 3), 'fair carry, $/oz'], [sgn(ex, 3), 'excess over carry', ex > v.ship ? 'up' : ''], [pc(efp / v.s * 360 / v.d * 100, 2), 'implied financing rate']]);
      u.verdict(ex > v.ship ? 'The excess pays for shipping: banks fly or truck kilobars and 1,000-oz bars to New York (tariff fear, 2025).' : ex < -.1 ? 'Futures below carry: New York has too much metal or London is tight. Implied rates fall below dollar rates, as in running-book trade S5.' : 'Inside the arbitrage band.'); });
  };
  W.agcot = (h) => {
    const u = build(h, 'Commitments of Traders reader', [rg('mm', 'Managed money net, lots', -60000, 80000, 100, -3400), rg('pm', 'Producer and merchant net, lots', -100000, 20000, 100, -30000), rg('sd', 'Swap dealer net, lots', -60000, 40000, 100, 9000), rg('oi', 'Open interest, lots', 80000, 250000, 1000, 140000)], { ev: true, d: 'Weekly CFTC data, as of Tuesday. Managed money (funds) drives the swings; producers and merchants are structurally short as hedgers; swap dealers carry bank OTC books.' });
    u.on(v => { const pct = v.mm / v.oi * 100, oz = v.mm * 5000 / 1e6;
      u.out([[sgn(v.mm), 'managed money, lots'], [sgn(oz, 1) + ' Moz', 'in ounces'], [sgn(pct, 1) + '%', 'of open interest'], [pct < -5 ? 'short' : pct > 25 ? 'crowded long' : 'neutral', 'positioning', pct > 25 ? 'down' : pct < -5 ? 'up' : '']]);
      u.verdict(pct < -5 ? 'Funds are net short: fuel for a short-covering rally if a squeeze starts.' : pct > 25 ? 'Crowded longs: a margin rise or bad macro can trigger a liquidation cascade (2011, January 2026).' : 'No positioning edge.'); });
  };
  W.agvault = (h) => {
    const u = build(h, 'Free float and inventory lab', [rg('lon', 'London vaults, Moz', 500, 1300, 5, 900), rg('etf', 'Of which held by ETFs, Moz', 300, 1000, 5, 680), rg('reg', 'COMEX registered, Moz', 20, 300, 1, 71.4), rg('use', 'Monthly London demand for physical, Moz', 5, 100, 1, 30)], { ev: true, d: 'Most London silver is owned by ETFs and long-term holders. The free float is what is left to lend or deliver. When it shrinks, lease rates rise and the curve inverts.' });
    u.on(v => { const ff = v.lon - v.etf; u.out([[f(ff, 0) + ' Moz', 'London free float'], [f(ff / v.use, 1), 'months of cover'], [f(v.reg, 1) + ' Moz', 'COMEX registered'], [ff < 150 ? 'tight' : 'ample', 'state', ff < 150 ? 'down' : 'up']]);
      u.verdict(ff < 150 ? 'Tight: one large Indian order or an ETF creation can push lease rates to double digits, as in October 2025 when one-month rates hit about 35%.' : 'Ample: lease rates stay near zero and backwardation is unlikely.'); });
  };
  W.aggsr = (h) => {
    const u = build(h, 'Gold–silver ratio trade lab', [rg('g', 'Gold, $/oz', 1500, 6000, 1, 3705), rg('s', 'Silver, $/oz', 15, 120, .01, 42.6), rg('tgt', 'Target ratio', 40, 120, .5, 75), rg('oz', 'Gold ounces switched', 100, 100000, 100, 10000)], { ev: true, d: 'Ratio = gold ÷ silver. A ratio switch (running-book trade S10) sells gold and buys silver of equal value when the ratio is high, betting on mean reversion.' });
    u.on(v => { const r = v.g / v.s, so = v.oz * r, gBack = so / v.tgt; u.out([[f(r, 1), 'gold–silver ratio'], [f(so, 0) + ' oz', 'silver bought'], [f(gBack, 0) + ' oz', 'gold back at the target ratio'], [sgn((gBack / v.oz - 1) * 100, 1) + '%', 'gain in gold ounces', gBack > v.oz ? 'up' : 'down']]);
      u.verdict('The long-run range is roughly 40 to 100, with spikes above 120 in crises (March 2020). The trade is long silver beta: in a sell-off silver usually falls faster, so the ratio rises first.'); });
  };
  W.agsurface = (h) => {
    const u = build(h, 'Silver volatility smile and skew', [rg('atm', 'At-the-money vol, %', 15, 120, .5, 55), rg('rr', '25-delta risk reversal, vol points (+ calls over)', -15, 25, .5, 6), rg('fly', '25-delta butterfly, vol points', 0, 10, .25, 2.5)], { ev: true, d: 'Silver often shows call skew: upside calls are bid because squeezes go up. Vol at strike ≈ ATM + RR × x + fly × x², where x is −1 at the 25-delta put and +1 at the 25-delta call.' });
    u.on(v => { const pts = []; for (let x = -1.5; x <= 1.51; x += .1) pts.push([x, v.atm + v.rr / 2 * x + v.fly * x * x]);
      u.out([[pc(v.atm - v.rr / 2 + v.fly, 1), '25-delta put vol'], [pc(v.atm, 1), 'at the money'], [pc(v.atm + v.rr / 2 + v.fly, 1), '25-delta call vol']]);
      u.chart(plot({ series: [{ pts, c: C().navy }], xl: 'Moneyness (−1 = 25-delta put, +1 = 25-delta call)', yl: 'Vol %', xf: x => f(x, 1), h: 200, alt: 'Smile' }));
      u.verdict(v.rr > 0 ? 'Call skew: the market pays for squeeze protection. Producers selling calls in collars (running-book trade S1) are paid well for them.' : 'Put skew: crash protection is in demand after a blow-off, as after 30 January 2026.'); });
  };
  W.agoptions = (h) => {
    const u = build(h, 'Black-76 option pricer and Greeks', [rg('F', 'Forward, $/oz', 15, 120, .01, 44.35), rg('K', 'Strike, $/oz', 15, 140, .5, 45), rg('T', 'Years to expiry', .02, 2, .01, 1), rg('v', 'Volatility, %', 10, 120, .5, 45), rg('r', 'Discount rate, %', 0, 8, .05, 4.4), sel('cp', 'Type', '1', [['1', 'Call'], ['-1', 'Put']]), rg('oz', 'Ounces', 1000, 1e7, 1000, 100000)], { ev: true, d: 'Black-76 prices options on the forward. Running-book defaults: one-year forward $44.35, implied volatility 45%.' });
    u.on(v => { const o = b76(v.F, v.K, v.T, v.v / 100, v.r / 100, +v.cp); const pts = []; for (let F = v.F * .6; F <= v.F * 1.4; F += v.F * .02) pts.push([F, b76(F, v.K, v.T, v.v / 100, v.r / 100, +v.cp).p]);
      u.out([[usd(o.p, 3), 'premium per oz'], [usd(o.p * v.oz), 'premium for the position'], [f(o.d, 3), 'delta'], [f(o.g, 4), 'gamma'], [usd(o.ve, 3), 'vega per vol point'], [usd(o.th, 4), 'theta per day']]);
      u.chart(plot({ series: [{ pts, c: C().navy }], vlines: [[v.K, 'strike']], xl: 'Forward, $/oz', yl: 'Value, $/oz', h: 200, alt: 'Option value' }));
      u.verdict('Around fixes, CPI and Fed days, gamma and vega dominate. A dealer short options before an event must re-hedge delta into the move.'); });
  };

  /* ---------- Level 4 ---------- */
  W.agdom = (h) => {
    const u = build(h, 'Depth of market and spoofing', [rg('bid', 'Visible bid depth, lots', 10, 2000, 10, 300), rg('ask', 'Visible ask depth, lots', 10, 2000, 10, 300), rg('spoof', 'Fake (spoof) bids added, lots', 0, 2000, 10, 0), rg('ice', 'Hidden iceberg on the ask, lots', 0, 1000, 10, 0)], { ev: true, d: 'Order-book imbalance = (bid − ask) ÷ (bid + ask). Spoofing places large orders it intends to cancel to move that imbalance. JPMorgan paid $920m in 2020 for precious-metals spoofing.' });
    u.on(v => { const b = v.bid + v.spoof, a = v.ask, imb = (b - a) / (b + a), tru = (v.bid - v.ask - v.ice) / (v.bid + v.ask + v.ice);
      u.out([[sgn(imb, 2), 'visible imbalance'], [sgn(tru, 2), 'true imbalance'], [imb - tru > .2 ? 'misleading' : 'fair', 'book signal', imb - tru > .2 ? 'down' : '']]);
      u.verdict(v.spoof > 0 ? 'Spoof bids make the book look strong; algorithms lift offers, the spoofer sells into them and cancels. Surveillance looks for large orders cancelled within seconds, many times.' : 'Icebergs hide real size: the visible book understates selling pressure.'); });
  };
  W.agvprofile = (h) => {
    const u = build(h, 'Volume profile and cumulative delta', [rg('seed', 'Session (seed)', 1, 30, 1, 7), rg('trend', 'Trend bias', -1, 1, .1, .2)], { d: 'The point of control (POC) is the price with the most volume; the value area holds 70% of volume. Cumulative delta adds buyer-initiated minus seller-initiated volume.' });
    u.on(v => { const r = rng(v.seed), bins = {}; let p = 42.6, cd = 0; const cdp = [];
      for (let i = 0; i < 400; i++) { const d = (gauss(r) + v.trend * .3) * .03; p += d; const b = Math.round(p * 20) / 20, vol = 1 + r() * 5; bins[b] = (bins[b] || 0) + vol; cd += d > 0 ? vol : -vol; cdp.push([i, cd]); }
      const ks = Object.keys(bins).map(Number).sort((a, b) => a - b), poc = ks.reduce((a, k) => bins[k] > bins[a] ? k : a, ks[0]), tot = ks.reduce((a, k) => a + bins[k], 0);
      let lo = ks.indexOf(poc), hi = lo, acc = bins[poc]; while (acc < .7 * tot && (lo > 0 || hi < ks.length - 1)) { const L = lo > 0 ? bins[ks[lo - 1]] : -1, H = hi < ks.length - 1 ? bins[ks[hi + 1]] : -1; if (H >= L) { hi++; acc += H; } else { lo--; acc += L; } }
      u.out([[usd(poc, 2), 'point of control'], [usd(ks[lo], 2) + '–' + usd(ks[hi], 2), 'value area'], [sgn(cd, 0), 'cumulative delta', cd > 0 ? 'up' : 'down']]);
      u.chart(plot({ series: [], bars: ks.map(k => [k, bins[k], k === poc ? C().gold : C().navy, 3]), xr: [ks[0] - .05, ks[ks.length - 1] + .05], yr: [0, bins[poc] * 1.08], xl: '$/oz', yl: 'Volume', xf: x => f(x, 2), h: 200, alt: 'Volume profile' }));
      u.verdict('Acceptance above the value area with rising delta is a trend day; a probe that fails back into value is a range day.'); });
  };
  W.aggamma = (h) => {
    const u = build(h, 'Dealer gamma map', [rg('s', 'Spot, $/oz', 30, 60, .1, 42.6), rg('k1', 'Big SLV-equivalent strike, $/oz', 30, 60, .5, 45), rg('oi', 'Open interest at the strike, Moz', 1, 100, 1, 30), sel('side', 'Dealers are', 'short', [['short', 'Short gamma (clients bought)'], ['long', 'Long gamma (clients sold)']]), rg('T', 'Days to expiry', 1, 30, 1, 5), rg('v', 'Vol, %', 15, 100, 1, 45)], { d: 'Dealers short gamma buy as price rises and sell as it falls, amplifying moves; long gamma dampens them. The effect peaks near big strikes close to expiry.' });
    u.on(v => { const sg = v.side === 'short' ? -1 : 1, pts = []; for (let S = v.s * .85; S <= v.s * 1.15; S += v.s * .01) pts.push([S, sg * b76(S, v.k1, v.T / 365, v.v / 100, 0, 1).g * v.oi * 1e6 * S * S / 100 / 1e6]);
      const g0 = sg * b76(v.s, v.k1, v.T / 365, v.v / 100, 0, 1).g * v.oi * 1e6;
      u.out([[sgn(g0 * v.s * v.s / 100 / 1e6, 1) + ' $m', 'dealer gamma per 1% move'], [f(Math.abs(g0 * v.s * .01) / 1e6, 2) + ' Moz', 'ounces to re-hedge per 1% move']]);
      u.chart(plot({ series: [{ pts, c: sg < 0 ? C().bad : C().good }], vlines: [[v.s, 'spot'], [v.k1, 'strike', null, 14]], xl: '$/oz', yl: '$m per 1%', h: 200, alt: 'Gamma' }));
      u.verdict(sg < 0 ? 'Short gamma near a big strike: expect accelerating moves and pinning failures. This fed the January 2026 upside.' : 'Long gamma: dealers sell rallies and buy dips; price tends to pin to the strike into expiry.'); });
  };
  W.agfair = (h) => {
    const u = build(h, 'Fair value: gold beta plus an industrial residual', [rg('g', 'Gold, $/oz', 1500, 6000, 5, 3705), rg('a', 'Model constant (log)', -8, 0, .01, -4.45), rg('b', 'Log beta to gold', .5, 2, .01, 1.0), rg('ind', 'Industrial factor (PMI minus 50)', -10, 10, .5, 1), rg('ci', 'Industrial coefficient, % per point', 0, 3, .1, .8), rg('s', 'Actual silver, $/oz', 15, 120, .01, 42.6)], { d: 'ln(silver) = a + b × ln(gold) + c × industrial factor. The residual says whether silver is rich or cheap to its drivers; it mean-reverts slowly and can trend in squeezes.' });
    u.on(v => { const fv = Math.exp(v.a + v.b * Math.log(v.g) + v.ci / 100 * v.ind), res = (v.s / fv - 1) * 100;
      u.out([[usd(fv, 2), 'fair value'], [sgn(res, 1) + '%', 'residual', res > 0 ? 'down' : 'up'], [f(v.g / fv, 1), 'implied gold–silver ratio']]);
      u.verdict(Math.abs(res) > 10 ? 'More than 10% from fair value: fade it only if positioning and lease rates are not driving it.' : 'Close to fair value: no relative-value signal.'); });
  };
  W.agpairs = (h) => {
    const u = build(h, 'Systematic strategy lab: trend, carry and ratio', [sel('st', 'Strategy', 'trend', [['trend', 'Trend (60-day momentum)'], ['carry', 'Carry (front-spread)'], ['ratio', 'Ratio mean reversion']]), rg('seed', 'Market history (seed)', 1, 30, 1, 4), rg('vt', 'Volatility target, %', 5, 30, 1, 15), rg('cost', 'Cost per turn, bp', 0, 20, .5, 4)], { d: 'Synthetic history with silver-like volatility (about 30% a year) and occasional squeezes. Positions are scaled to a volatility target.' });
    u.on(v => { const r = rng(v.seed), T = 1500, px = [100], ratio = [80]; for (let t = 1; t < T; t++) { const sq = r() < .004 ? 0.06 * (r() < .5 ? 1 : -1) : 0; px.push(px[t - 1] * Math.exp(.0002 + .019 * gauss(r) + sq + (Math.floor(t / 300) % 2 ? .0006 : -.0003))); ratio.push(ratio[t - 1] + .02 * (80 - ratio[t - 1]) + 1.2 * gauss(r)); }
      let eq = 1, pos = 0; const curve = [], R = [];
      for (let t = 61; t < T; t++) { let sig; if (v.st === 'trend') sig = px[t - 1] > px[t - 61] ? 1 : -1; else if (v.st === 'carry') sig = Math.sin(t / 90) > 0 ? 1 : -1; else sig = (ratio[t - 1] - 80) / 10;
        const np = Math.max(-2, Math.min(2, sig * v.vt / 30)), rr = (v.st === 'ratio' ? -np * (ratio[t] - ratio[t - 1]) / ratio[t - 1] : np * Math.log(px[t] / px[t - 1])) - Math.abs(np - pos) * v.cost / 1e4; pos = np; eq *= Math.exp(rr); R.push(rr); curve.push([t, eq]); }
      const mu = R.reduce((a, b) => a + b, 0) / R.length, sd = Math.sqrt(R.reduce((a, b) => a + (b - mu) ** 2, 0) / R.length); let pk = 1, dd = 0; curve.forEach(p => { pk = Math.max(pk, p[1]); dd = Math.max(dd, 1 - p[1] / pk); });
      u.out([[f(mu / sd * Math.sqrt(252), 2), 'Sharpe ratio'], [pc((Math.pow(eq, 252 / R.length) - 1) * 100, 1), 'annual return'], [pc(dd * 100, 1), 'maximum drawdown', 'down']]);
      u.chart(plot({ series: [{ pts: curve, c: C().navy }], xl: 'Day', yl: 'Equity', h: 200, alt: 'Equity curve' }));
      u.verdict('Change the seed: a strategy that only works on one history is overfitted. Silver squeezes hurt carry and ratio books and help trend.'); });
  };
  W.agexec = (h) => {
    const u = build(h, 'Backtest and execution cost lab', [rg('oz', 'Order size, Moz', .1, 20, .1, 2), rg('adv', 'Average daily volume, Moz', 50, 800, 10, 300), rg('spr', 'Bid–offer, cents', .1, 5, .1, .5), rg('vol', 'Daily vol, %', 1, 8, .1, 2.9), rg('k', 'Impact coefficient', .1, 1.5, .05, .6), rg('s', 'Spot, $/oz', 20, 120, .01, 42.6)], { d: 'Square-root impact: cost ≈ half-spread + k × daily vol × √(order ÷ ADV). Backtests that ignore impact overstate returns for large silver books.' });
    u.on(v => { const hs = v.spr / 2 / 100, imp = v.k * v.vol / 100 * v.s * Math.sqrt(v.oz / v.adv), c = (hs + imp) * v.oz * 1e6;
      u.out([[usd((hs + imp) * 100, 2) + 'c', 'cost per oz'], [usd(c), 'total cost'], [f((hs + imp) / v.s * 1e4, 1) + ' bp', 'in basis points'], [pc(v.oz / v.adv * 100, 1), 'of daily volume']]);
      u.verdict(v.oz / v.adv > .05 ? 'Above 5% of daily volume: split the order, use the auction (S9), or trade an EFP with a bank.' : 'Small enough to work through the book with limited impact.'); });
  };
  W.aglease = (h) => {
    const u = build(h, 'Lease and consignment pricer (S4)', [rg('t', 'Tonnes leased', .5, 50, .5, 5), rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('l', 'Lease rate to client, % a year', 0, 40, .05, 3.5), rg('c', 'Bank cost of metal, % a year', 0, 40, .05, 1.6), rg('d', 'Days', 7, 365, 1, 90)], { ev: true, d: 'Lease fee = ounces × spot × lease rate × days ÷ 360. Running-book S4: 5 t to an Indian fabricator (Kaveri) at 3.5% for 90 days.' });
    u.on(v => { const oz = v.t * OZ_T, val = oz * v.s, fee = val * v.l / 100 * v.d / 360, cost = val * v.c / 100 * v.d / 360;
      u.out([[f(oz, 0) + ' oz', 'ounces'], [usd(val / 1e6, 2) + 'm', 'metal value'], [usd(fee), 'lease fee'], [usd(fee - cost), 'bank margin', 'up'], [usd(val), 'credit exposure to the client']]);
      u.verdict('The credit risk is the whole metal value, not the fee. Banks take collateral, audit stock and cap tenor; a fraud or double-pledge loses the ounces.'); });
  };
  W.agnsfr = (h) => {
    const u = build(h, 'NSFR and capital for a silver book', [rg('phys', 'Physical silver held, $m', 0, 500, 5, 50), rg('lease', 'Metal leased to clients, $m', 0, 500, 5, 30), rg('fwd', 'Net open forwards, $m', 0, 300, 5, 20), rg('rw', 'FRTB risk weight on silver, %', 10, 30, 1, 20), rg('car', 'Capital ratio, %', 8, 16, .5, 12)], { ev: true, d: 'Physical precious metals need 85% stable funding under Basel NSFR. Market risk on silver uses a 20% risk weight in the FRTB standardised approach. These turned silver inventory from free collateral into expensive balance sheet.' });
    u.on(v => { const nsfr = (v.phys + v.lease) * .85, mr = v.fwd * v.rw / 100, cap = mr * 12.5 * v.car / 100;
      u.out([[usd(nsfr, 1) + 'm', 'stable funding required'], [usd(mr, 2) + 'm', 'market risk charge'], [usd(cap, 2) + 'm', 'equity needed at the capital ratio'], [usd(nsfr * .015, 2) + 'm', 'funding cost a year at 150 bp term spread']]);
      u.verdict('Balance-sheet cost explains why banks lend less metal than before 2021 and why London lease rates spike faster in a squeeze.'); });
  };
  W.agsqueeze = (h) => {
    const u = build(h, 'Squeeze and tail-risk simulator', [rg('ff', 'Free float, Moz', 20, 400, 5, 120), rg('dem', 'Sudden physical demand, Moz', 0, 300, 5, 100), rg('short', 'Short positions that must deliver, Moz', 0, 300, 5, 80), rg('el', 'Price needed to free 10 Moz, %', .5, 10, .5, 2)], { ev: true, d: 'When demand plus forced delivery exceeds free float, price and lease rates must rise until holders release metal. October 2025: London free float near zero, one-month lease rates about 35%.' });
    u.on(v => { const gap = Math.max(0, v.dem + v.short * .5 - v.ff), dp = gap / 10 * v.el, lease = Math.min(100, .3 + gap * .3);
      u.out([[f(gap, 0) + ' Moz', 'shortfall'], [sgn(dp, 1) + '%', 'price rise to clear', dp > 10 ? 'down' : ''], [pc(lease, 1), 'one-month lease rate (illustrative)']]);
      u.verdict(gap > 0 ? 'A squeeze: shorts pay up, metal is flown in from New York and China, and backwardation appears. Banks cut credit lines; the exchange may raise margins.' : 'Free float covers the demand. No squeeze.'); });
  };

  /* ---------- Bank book ---------- */
  W.agcollar = (h) => {
    const u = build(h, 'Zero-cost collar solver (S1)', [rg('F', 'Forward, $/oz', 20, 120, .01, 44.35), rg('K1', 'Put strike, $/oz', 15, 60, .5, 38), rg('T', 'Years', .1, 2, .05, 1), rg('vp', 'Put vol, %', 15, 100, .5, 43), rg('vc', 'Call vol, %', 15, 100, .5, 49), rg('oz', 'Ounces a month', 10000, 2e6, 10000, 500000)], { ev: true, d: 'The producer buys a put and sells a call; the call strike is solved so the premiums net to zero. Call skew (call vol above put vol) moves the call strike down: the producer gives up more upside.' });
    u.on(v => { const P = b76(v.F, v.K1, v.T, v.vp / 100, .044, -1).p; let lo = v.F, hi = v.F * 3; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; b76(v.F, m, v.T, v.vc / 100, .044, 1).p > P ? lo = m : hi = m; }
      u.out([[usd(P, 3), 'put premium per oz'], [usd((lo + hi) / 2, 2), 'zero-cost call strike'], [usd(P * v.oz * 12 / 1e6, 2) + 'm', 'premium financed a year'], [usd(v.K1 * v.oz * 12 / 1e6, 1) + 'm', 'minimum revenue a year']]);
      u.verdict('Running-book S1 uses put $38, call $52 on 500,000 oz a month for 2027. The bank sells the client a call it can recycle to investors who want upside, and hedges the residual delta and vega.'); });
  };
  W.agaps = (h) => {
    const u = build(h, 'Average-price swap and Asian option (S3)', [rg('F', 'Average of monthly forwards, $/oz', 20, 120, .01, 43.62), rg('oz', 'Ounces a month', 10000, 1e6, 5000, 150000), rg('m', 'Months', 1, 24, 1, 12), rg('avg', 'Realised monthly average, $/oz', 20, 120, .01, 48), rg('v', 'Vol, %', 15, 100, .5, 45)], { ev: true, d: 'The solar manufacturer pays a fixed price and receives the monthly average LBMA Silver Price on each month\'s ounces. Running-book S3 (Helios): 150,000 oz a month at $43.62.' });
    u.on(v => { const set = (v.avg - v.F) * v.oz, va = v.v / Math.sqrt(3), cap = b76(v.F, v.F * 1.1, v.m / 24, va / 100, .044, 1).p;
      u.out([[usd(set), 'monthly settlement to the client', set >= 0 ? 'up' : 'down'], [usd(set * v.m / 1e6, 2) + 'm', 'over the hedge'], [pc(va, 1), 'approximate Asian vol (σ ÷ √3)'], [usd(cap, 3), 'cost of a 110% Asian cap per oz instead of a swap']]);
      u.verdict('Averaging cuts volatility, so Asian options are cheaper than vanilla. The bank hedges with forwards across the curve and earns a spread of a few cents an ounce.'); });
  };
  W.agcarry = (h) => {
    const u = build(h, 'Cash-and-carry and reverse carry (S5)', [rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('F', 'Futures, $/oz', 20, 125, .01, 42.95), rg('d', 'Days', 10, 365, 1, 90), rg('r', 'Bank funding, %', 0, 8, .05, 4.4), rg('l', 'Cost to borrow metal, %', -2, 40, .05, .3), rg('oz', 'Ounces', 10000, 1e7, 10000, 1e6)], { ev: true, d: 'Implied financing rate = (F ÷ S − 1) × 360 ÷ days. Above funding: buy spot, sell futures. Below funding plus lease: borrow metal, sell spot, invest cash, buy futures (reverse carry).' });
    u.on(v => { const ifr = (v.F / v.s - 1) * 360 / v.d * 100, cc = (ifr - v.r) / 100 * v.s * v.oz * v.d / 360, rc = (v.r - v.l - ifr) / 100 * v.s * v.oz * v.d / 360;
      u.out([[pc(ifr, 2), 'implied financing rate'], [usd(cc), 'cash-and-carry profit', cc > 0 ? 'up' : 'down'], [usd(rc), 'reverse-carry profit', rc > 0 ? 'up' : 'down']]);
      u.verdict('Running-book S5 found an implied rate of 3.29% against funding of 4.4%: reverse carry paid. The risks are recall of borrowed metal and delivery into the wrong vault.'); });
  };
  W.agnote = (h) => {
    const u = build(h, 'Structured note builder (S6, S7)', [sel('t', 'Note', 'auto', [['auto', 'S6: SLV autocall, 9% a year, 70% barrier'], ['ppn', 'S7: 100% protected, 34% participation']]), rg('x', 'SLV at maturity versus start, %', -60, 120, 1, 10), rg('min', 'Worst point during the life, %', -70, 0, 1, -15), rg('n', 'Notional, $m', 1, 100, 1, 20)], { ev: true, d: 'S6: $20m autocall that calls at par plus coupon if SLV is at or above start on an observation date; capital at risk if the 70% barrier breaks. S7: $30m principal-protected note: zero-coupon bond plus a call spread giving 34% participation up to a cap.' });
    u.on(v => { let r; if (v.t === 'auto') r = v.x >= 0 ? 9 : (v.min <= -30 ? v.x : 0); else r = Math.max(0, Math.min(.34 * v.x, .34 * 70));
      u.out([[sgn(r, 1) + '%', 'investor return'], [usd(v.n * (1 + r / 100), 2) + 'm', 'repaid'], [v.t === 'auto' ? (v.x >= 0 ? 'called' : v.min <= -30 ? 'barrier broken' : 'protected') : 'protected', 'outcome', r < 0 ? 'down' : 'up']]);
      u.verdict(v.t === 'auto' ? 'The investor is short a down-and-in put; the bank is long it and short silver vol at the barrier. Gap risk below the barrier is the desk\'s main tail.' : 'The bank buys the call spread and hedges with SLV options and futures; the zero-coupon bond is funded at the bank\'s own spread.'); });
  };
  W.agstream = (h) => {
    const u = build(h, 'Prepay and stream IRR (S8)', [rg('up', 'Upfront payment, $m', 20, 800, 10, 400), rg('oz', 'Ounces delivered a year, Moz', .5, 10, .1, 3), rg('pay', 'Ongoing payment, $/oz', 0, 20, .5, 6), rg('s', 'Silver price assumed, $/oz', 20, 120, .5, 42.6), rg('yrs', 'Life of mine, years', 5, 30, 1, 20)], { ev: true, d: 'A streamer pays upfront for a share of future silver at a fixed low price. Running-book S8: a $400m stream with IRR of 11.1% at flat prices and 14.9% with a rising price deck.' });
    u.on(v => { const cf = [-v.up]; for (let y = 1; y <= v.yrs; y++) cf.push(v.oz * (v.s - v.pay)); let lo = -.5, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, npv = cf.reduce((a, c, t) => a + c / Math.pow(1 + m, t), 0); npv > 0 ? lo = m : hi = m; }
      u.out([[pc(lo * 100, 1), 'IRR'], [usd(v.oz * (v.s - v.pay), 1) + 'm', 'net cash flow a year'], [f(v.up / (v.oz * (v.s - v.pay)), 1) + ' years', 'payback']]);
      u.verdict('The miner gets cash without equity dilution; the streamer is long silver and long mine risk. A prepay is a loan repaid in ounces, which a trading house hedges forward.'); });
  };
  W.agvar = (h) => {
    const u = build(h, 'VaR and stress for a silver book', [rg('oz', 'Net position, Moz', -10, 10, .1, 1), rg('s', 'Spot, $/oz', 20, 120, .01, 42.6), rg('vol', 'Annual vol, %', 15, 120, 1, 45), rg('z', 'Confidence', 1.65, 2.58, .01, 2.33), rg('sh', 'Stress move, %', -50, 50, 1, -31)], { ev: true, d: 'One-day VaR = position × spot × vol ÷ √252 × z. Stress uses a historical move, such as −31% on 30 January 2026.' });
    u.on(v => { const val = v.oz * 1e6 * v.s, va = Math.abs(val) * v.vol / 100 / Math.sqrt(252) * v.z, st = val * v.sh / 100;
      u.out([[usd(val / 1e6, 1) + 'm', 'position value'], [usd(va / 1e6, 2) + 'm', 'one-day VaR'], [usd(va * Math.sqrt(10) / 1e6, 2) + 'm', 'ten-day VaR'], [usd(st / 1e6, 1) + 'm', 'stress loss', st < 0 ? 'down' : 'up']]);
      u.verdict('A silver stress loss is many times VaR. Risk limits for silver books are set on stress and gap, not on VaR alone.'); });
  };

  /* ---------- Crises ---------- */
  W.aghunt = (h) => {
    const u = build(h, 'The Hunt corner replay, 1979–80', [rg('moz', 'Hunt holdings, Moz', 50, 250, 5, 200), rg('m', 'Margin required, %', 5, 100, 5, 10), rg('p', 'Silver price, $/oz', 5, 50, .5, 35)], { ev: true, d: 'The Hunts and allies held about 200 Moz in futures and bullion, funded on margin. COMEX adopted Silver Rule 7 (liquidation only) in January 1980; silver fell from about $50 in January to $10.80 on Silver Thursday, 27 March 1980.' });
    u.on(v => { const val = v.moz * 1e6 * v.p, mg = val * v.m / 100, call = v.moz * 1e6 * (50 - v.p) * (1 - v.m / 100);
      u.out([[usd(val / 1e9, 2) + 'bn', 'position value'], [usd(mg / 1e9, 2) + 'bn', 'margin posted'], [usd(Math.max(0, call) / 1e9, 2) + 'bn', 'loss from the $50 peak']]);
      u.verdict('Leverage, constraint and gap: borrowed money, an exchange rule that stopped new buying, and a price gap through every stop.'); });
  };
  W.agmargin = (h) => {
    const u = build(h, 'Margin cascade simulator', [rg('lev', 'Starting leverage', 2, 20, .5, 10), rg('hike', 'Margin increase, %', 0, 100, 5, 30), rg('drop', 'First price fall, %', 0, 20, .5, 8), rg('el', 'Price impact of forced selling, % per 10% of longs', .5, 5, .5, 2)], { ev: true, d: 'In 2011 CME raised silver margins five times between 25 April and 9 May, by 84% in total; in January 2026 margins rose again during a blow-off. Each increase forces leveraged longs to sell, which lowers prices and triggers more calls.' });
    u.on(v => { let p = 100 * (1 - v.drop / 100), lng = 100, path = [[0, 100], [1, p]]; for (let i = 2; i < 12; i++) { const eq = 1 - (1 - p / 100) * v.lev, need = (1 + v.hike / 100) / v.lev; const sell = Math.max(0, Math.min(lng, (need - Math.max(0, eq)) * 40)); lng -= sell; p *= 1 - sell / 10 * v.el / 100; path.push([i, p]); }
      u.out([[sgn(p - 100, 1) + '%', 'total fall', 'down'], [f(100 - lng, 0) + '%', 'of leveraged longs liquidated']]);
      u.chart(plot({ series: [{ pts: path, c: C().bad }], xl: 'Round of margin calls', yl: 'Price (start = 100)', h: 200, alt: 'Margin cascade' }));
      u.verdict('On 30 January 2026 silver fell about 31% in a day after a record of $121.67. The cascade is mechanical: size for the gap, not for the average day.'); });
  };
})();
